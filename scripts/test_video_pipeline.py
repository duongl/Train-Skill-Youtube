"""Run with python scripts/test_video_pipeline.py from the workspace."""
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
import wave

from PIL import Image
import numpy as np
from video_qc import ROOT, TEMP, check_work, publish

SKILLS = ROOT / ".agents/skills"
STORY = SKILLS / "phim-ke-chuyen-2d-vector"
sys.path.insert(0, str(STORY / "scripts"))
from render_2d import compile_director_timeline, phrase_time
from fetch_real_media import resolve_real_photo


class VideoTests(unittest.TestCase):
    def setUp(self):
        TEMP.mkdir(exist_ok=True)
        tmp = tempfile.TemporaryDirectory(dir=TEMP)
        self.addCleanup(tmp.cleanup)
        self.work = Path(tmp.name)

    def test_episode_has_last_line_and_choice_tail(self):
        for i in [1, 2]:
            with wave.open(str(self.work/f"V00{i}.wav"), "wb") as f:
                f.setparams((1, 2, 48000, 0, "NONE", ""))
                t = np.arange(96000)/48000
                f.writeframes((np.sin(2*np.pi*440*i*t)*5000).astype("<i2").tobytes())
        (self.work/"02-VOICE-test.txt").write_text("V001 | A | One\nV002 | B | Two\n")
        (self.work/"PAUSE-test.txt").write_text("V001:1,V002:0")
        subprocess.run([sys.executable, SKILLS/"lam-video-pov/scripts/mix_audio_master.py",
                        "--script-dir", self.work, "--voice-dir", self.work, "--out-dir", self.work,
                        "--no-ambience"], capture_output=True, check=True)
        import soundfile
        audio, sr = soundfile.read(self.work/"master-audio.wav")
        self.assertAlmostEqual(len(audio)/sr, 9, places=2)
        self.assertGreater(audio[3*sr:5*sr].std(), .01)
        self.assertLess(audio[6*sr:].std(), .001)

    def test_cue_bindings(self):
        line = dict(id="A", text="The water rises", start=1.2, end=3.)
        key = dict(cue_keyword="water")
        shot = dict(events=[key], props=[key], sfx=[dict(key, type="river_flow")],
                    camera_cue=key, characters=[dict(keyframes=[key])])
        shots, cues, _ = compile_director_timeline({"shots":[shot]}, [line], [(0,0)], 3.2)
        out = shots[0]
        self.assertEqual({out["props"][0]["t_show"], out["events"][0]["t"], out["camera_start"],
                          out["characters"][0]["keyframes"][0]["t"], cues[1]["time"]},
                         {phrase_time(line,"water")})
        with self.assertRaises(ValueError):
            phrase_time(line, "typo")

    def test_reject_unreadable_or_blank_photos(self):
        for filename in ["empty.jpg", "broken.jpg"]:
            file = self.work / filename
            if filename.startswith("empty"):
                Image.new("RGB", (640,480), "white").save(file)
            else:
                file.write_bytes(b"broken")
            self.assertIsNone(resolve_real_photo(str(file), str(self.work/"media")))

    def test_preflight_preserves_candidates_and_unrelated_files(self):
        for unsafe in (ROOT, TEMP, ROOT/"output"):
            with self.assertRaises(ValueError):
                check_work(unsafe)
        src = self.work / "candidate.mp4"
        src.write_bytes(b"test")
        with self.assertRaises(ValueError):
            publish([(src, ROOT/"bad.mp4")], self.work, False)
        self.assertTrue(src.exists())

    def test_paper_camera(self):
        lib = SKILLS / "papercraft/assets/lib/paper-camera-3d.js"
        three = STORY / "resources/vendor/three.module.min.js"
        test = self.work / "camera.mjs"
        test.write_text(lib.read_text(encoding="utf8").replace("'three'", json.dumps(three.as_uri())) + """
import assert from 'node:assert/strict';
const lines = [{id:'L1', text:'river water', start:1, end:4}];
const cue = {lineId:'L1',keyword:'water'};
assert.equal(buildContinuousTimeline(lines,[cue],5)[0].t, phraseTime(lines[0],'water',.08));
assert.throws(()=>buildContinuousTimeline(lines,[{lineId:'bad'}],5));
assert.throws(()=>buildContinuousTimeline(lines,[{lineId:'L1',keyword:'bad'}],5));
""", encoding="utf8")
        subprocess.run(["node", test], check=True)


if __name__ == "__main__":
    unittest.main()
