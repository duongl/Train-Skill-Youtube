#!/usr/bin/env python3
"""One-Command 2D Vector Storytelling v3.0 Cinema Renderer (`render_2d.py`).
Pipeline:
  storyboard.json -> voice/speak.py (voice_only.wav + voice_timeline.json) ->
  30fps Lip-Sync RMS Extractor + Director 1-to-1 Voice Lock & 4.5s Anti-Static Subdivision ->
  4-Worker Parallel Edge GPU JPEG-94 Render (~60 fps, 16:9 or 9:16 native) ->
  23-Cue Storytelling SFX (Local / EDITORNGHIEPDU MCP / Warm Synth) + Multi-Chapter BGM ->
  Gentle Sidechain Mix + 2-Pass Exact EBU R128 (-14.0 LUFS, Peak <= -1.5 dBFS) ->
  Strictly ONE .mp4 in output/<Ten-Phim>/<Ten-Phim>.mp4 + 100% auto cleanup of _work_tmp!

Usage:
  python .agents/skills/phim-ke-chuyen-2d-vector/scripts/render_2d.py --storyboard path/to/storyboard.json [--preview-only] [--workers 4]
"""
from __future__ import annotations

import argparse
import functools
import http.server
import json
import os
import re
import subprocess
import sys
import threading
import time
import urllib.parse
from concurrent.futures import ThreadPoolExecutor

import numpy as np
import soundfile as sf

SKILL_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RESOURCES_DIR = os.path.join(SKILL_DIR, "resources")
ROOT = os.path.abspath(os.path.join(SKILL_DIR, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "scripts"))
from video_qc import check_video, check_work, publish

SPEAK_PY = os.path.join(ROOT, "voice", "speak.py")

sys.path.insert(0, os.path.join(SKILL_DIR, "scripts"))
from build_sfx_track import build_sfx_track, build_chapter_bgm
from fetch_real_media import resolve_real_photo


class _DualRootHandler(http.server.SimpleHTTPRequestHandler):
    """Serves engine resources from RESOURCES_DIR and real photos `/media/*` from work/media/."""
    media_dir = ""

    def log_message(self, format, *args):
        pass

    def translate_path(self, path):
        clean = path.split("?", 1)[0].split("#", 1)[0]
        if clean.startswith("/media/") and self.media_dir:
            rel = urllib.parse.unquote(clean[len("/media/"):]).lstrip("/\\")
            return os.path.join(self.media_dir, rel)
        return super().translate_path(path)


def start_local_server(directory: str, html_file: str = "vuive_2d_engine.html", media_dir: str = ""):
    class _H(_DualRootHandler):
        pass
    _H.media_dir = media_dir
    handler = functools.partial(_H, directory=directory)
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    port = srv.server_address[1]
    th = threading.Thread(target=srv.serve_forever, daemon=True)
    th.start()
    return srv, f"http://127.0.0.1:{port}/{html_file}"


def extract_rms_envelope(wav_path: str, fps: int = 30) -> list[float]:
    if not wav_path or not os.path.isfile(wav_path):
        return []
    data, sr = sf.read(wav_path, dtype="float32")
    if data.ndim > 1:
        data = data.mean(axis=1)
    hop = max(1, int(round(sr / fps)))
    n_frames = int(np.ceil(len(data) / hop))
    rms = []
    for i in range(n_frames):
        seg = data[i * hop : (i + 1) * hop]
        val = float(np.sqrt(np.mean(seg * seg))) if len(seg) else 0.0
        rms.append(val)
    peak = max(rms) if rms else 1.0
    norm = peak if peak > 1e-5 else 1.0
    return [round(min(1.0, v / norm), 4) for v in rms]


def phrase_time(line: dict, keyword: str | None) -> float:
    t0 = float(line["start"])
    t1 = float(line["end"])
    dur = max(0.25, t1 - t0)
    if not keyword:
        return t0
    txt = str(line.get("text", "")).lower()
    idx = txt.find(str(keyword).lower())
    if idx < 0:
        raise ValueError(f"Missing cue {keyword!r} in {line['id']}")
    frac = idx / len(txt)
    return round(max(t0, t0 + dur * frac - 0.12), 3)


def find_line_for_keyword(tl_lines: list[dict], s_i: int, e_i: int, keyword: str | None, line_offset: int | None = None) -> dict:
    if line_offset is not None:
        if not 0 <= int(line_offset) <= e_i - s_i:
            raise ValueError(f"Invalid line_offset {line_offset} in shot at {s_i}")
        return tl_lines[s_i + int(line_offset)]
    if keyword:
        kw = str(keyword).lower()
        for li in range(s_i, e_i + 1):
            if kw in str(tl_lines[li].get("text", "")).lower():
                return tl_lines[li]
    return tl_lines[s_i]


def compile_director_timeline(story: dict, tl_lines: list[dict], shot_line_map: list[tuple[int, int]], total_dur: float):
    """Lock 100% of shots, props, actions, and SFX to voice_timeline.json + enforce <= 4.5s Anti-Static Director Rule!"""
    compiled_shots = []
    sfx_cues = []
    chapters = []

    raw_shots = story.get("shots", [])
    for si, sh in enumerate(raw_shots):
        s_i, e_i = shot_line_map[si]
        t0 = 0.0 if si == 0 else float(tl_lines[s_i]["start"])
        if si < len(raw_shots) - 1:
            ns_i, _ = shot_line_map[si + 1]
            t1 = float(tl_lines[ns_i]["start"])
        else:
            t1 = total_dur

        shot = json.loads(json.dumps(sh))
        shot["t0"] = round(t0, 3)
        shot["t1"] = round(t1, 3)
        dur = max(0.3, t1 - t0)

        def cue(item):
            keyword = item.get("cue_keyword")
            line = find_line_for_keyword(tl_lines, s_i, e_i, keyword, item.get("line_offset"))
            return phrase_time(line, keyword)

        # Resolve scene events and camera moves from the same timeline as the cast.
        for event in shot.get("events", []):
            event["t"] = cue(event)
        if shot.get("camera_cue"):
            shot["camera_start"] = cue(shot["camera_cue"])
        for i in range(s_i, e_i + 1):
            ln = tl_lines[i]
            source = sh["voice_lines"][i-s_i] if sh.get("voice_lines") else {}
            ln["tone"] = source.get("tone", "normal")
            if ln["tone"] == "punchline":
                shot.setdefault("music_breaks", []).append([ln["start"] - .2, ln["end"] + .22])

        # Resolve prop keyword timings 1-to-1 across ALL voice lines in the shot!
        for p in shot.get("props", []):
            line_obj = find_line_for_keyword(tl_lines, s_i, e_i, p.get("cue_keyword"), p.get("line_offset"))
            t_show = phrase_time(line_obj, p.get("cue_keyword"))
            p["t_show"] = t_show
            p["t_hide"] = round(min(t1, t_show + float(p.get("duration", max(3.6, t1 - t_show)))), 3)
            if p.get("sfx", "pop_soft"):
                sfx_cues.append({"time": t_show, "type": p.get("sfx", "pop_soft"), "gain": 0.45})

        # Resolve character keyframe pose/expression switches 1-to-1 across ALL voice lines in the shot!
        for c in shot.get("characters", []):
            if c.get("cue_keyword") or "line_offset" in c:
                c["enter_at"] = cue(c)
            for kf in c.get("keyframes", []):
                line_obj = find_line_for_keyword(tl_lines, s_i, e_i, kf.get("cue_keyword"), kf.get("line_offset"))
                kt = phrase_time(line_obj, kf.get("cue_keyword"))
                kf["t"] = kt
                if kf.get("pose") == "attack":
                    kf["action_start"] = kt

            keys = c.get("keyframes", [])
            keys.sort(key=lambda k: k["t"])
            for ki, key in enumerate(keys):
                end = keys[ki+1]["t"] if ki+1 < len(keys) else t1
                key["dur"] = min(float(key.get("dur", .62)), max(.08, end - key["t"]))

        # Resolve explicit shot SFX cues across ALL voice lines in the shot!
        for sc in shot.get("sfx", []):
            line_obj = find_line_for_keyword(tl_lines, s_i, e_i, sc.get("cue_keyword"), sc.get("line_offset"))
            st_t = phrase_time(line_obj, sc.get("cue_keyword")) + float(sc.get("offset", 0.0))
            sfx_cues.append({"time": round(max(0.0, st_t), 3), "type": sc["type"], "gain": float(sc.get("gain", 0.58))})
            if sc.get("shake"):
                shot["shake_at"] = round(max(0.0, st_t), 3)

        # Transition whoosh between distinct environments
        if si > 0 and shot.get("env") != raw_shots[si - 1].get("env"):
            sfx_cues.append({"time": max(0.0, round(t0 - 0.08, 3)), "type": shot.get("transition_sfx", "whoosh_soft"), "gain": 0.42})

        # Multi-chapter BGM tracking
        mood = shot.get("bgm_mood") or story.get("default_bgm_mood", "folktale_warm")
        if chapters and chapters[-1]["mood"] == mood:
            chapters[-1]["t1"] = round(t1, 3)
        else:
            chapters.append({"t0": round(t0, 3), "t1": round(t1, 3), "mood": mood})

        if shot.get("music_breaks"):
            chapters[-1].setdefault("breaks", []).extend(shot["music_breaks"])

        # AUTOMATIC ANTI-STATIC DIRECTOR RULE: no shot sits completely static > 4.5s!
        cam_from = shot.get("cam_from") or shot.get("cam") or "wide"
        cam_to = shot.get("cam_to") or cam_from
        if dur > 4.5 and cam_from == cam_to and not shot.get("cam_end"):
            # Upgrade into smooth cinematic push-in / reframing automatically!
            upgrade_map = {"wide": "medium", "medium": "closeup", "closeup": "medium", "lookup": "wide", "lookdown": "wide"}
            shot["cam_from"] = cam_from
            shot["cam_to"] = upgrade_map.get(cam_from, "medium")
            print(f"[DIRECTOR] Auto-animated >4.5s shot #{si} ({dur:.1f}s): {cam_from} -> {shot['cam_to']}", flush=True)

        compiled_shots.append(shot)

    return compiled_shots, sfx_cues, chapters


def _default_char_voice_profile(speaker: str, explicit_voice: str | None = None, explicit_pitch: float | None = None):
    sp = (speaker or "").lower()
    female_keys = ("my_nuong", "mn", "au_co", "ac", "mau_lieu_hanh", "mlh", "ba_chua_kho", "bck", "tien_dung", "td", "nu", "female", "hoai-my")
    elder_keys = ("vua_hung", "vh", "thai_bach", "tb", "than_tru_troi", "ttt", "tran_hung_dao", "thd", "huyen_thien", "ht", "vua", "king")
    rival_keys = ("thuy_tinh", "tt", "ong_tao", "ot", "rival")
    child_keys = ("thanh_giong", "tg", "child", "be")

    if explicit_voice in ("hoai-my", "vi-VN-HoaiMyNeural") or any(k == sp or k in sp for k in female_keys):
        edge_v, pitch, spd = "vi-VN-HoaiMyNeural", 0.0, 1.04
    elif any(k == sp or k in sp for k in child_keys):
        edge_v, pitch, spd = "vi-VN-HoaiMyNeural", 1.5, 1.06
    elif any(k == sp or k in sp for k in elder_keys):
        edge_v, pitch, spd = "vi-VN-NamMinhNeural", -1.8, 0.96
    elif any(k == sp or k in sp for k in rival_keys):
        edge_v, pitch, spd = "vi-VN-NamMinhNeural", 1.6, 1.08
    else:
        edge_v, pitch, spd = "vi-VN-NamMinhNeural", -0.4, 1.04

    if explicit_voice and explicit_voice.startswith("vi-VN-"):
        edge_v = explicit_voice
    if explicit_pitch is not None:
        pitch = float(explicit_pitch)
    return edge_v, pitch, spd


def _render_edge_dialogue_wav(text: str, edge_voice: str, speed_mult: float, pitch_semi: float, out_wav: str):
    import asyncio
    import edge_tts

    # Sanitize double punctuation like "?!" that can trigger Edge-TTS NoAudioReceived on vi-VN voices
    clean_text = re.sub(r"[?!]{2,}", "!", text).strip()
    raw_mp3 = out_wav + ".raw.mp3"

    async def _gen():
        last_err = None
        for attempt in range(6):
            try:
                comm = edge_tts.Communicate(text=clean_text, voice=edge_voice)
                await comm.save(raw_mp3)
                if os.path.isfile(raw_mp3) and os.path.getsize(raw_mp3) > 512:
                    return True
            except Exception as e:
                last_err = e
            await asyncio.sleep(1.0 + attempt * 0.9)
        print(f"[VOICE WARN] Edge-TTS failed ({last_err}); falling back to local GPU voice for: {clean_text[:40]}", flush=True)
        return False

    ok = asyncio.run(_gen())
    src_audio = raw_mp3
    if not ok:
        # Match gender on offline fallback so male characters never switch to a female voice!
        fb_voice = "social-tu-van" if "HoaiMy" in edge_voice else "vui-ve"
        fb_wav = out_wav + ".fb.wav"
        subprocess.run(
            [sys.executable, SPEAK_PY, "--voice", fb_voice, "--text", clean_text, "--out", fb_wav],
            check=True,
        )
        src_audio = fb_wav

    af_parts = [
        "aresample=48000",
        "silenceremove=start_periods=1:start_silence=0.04:start_threshold=-45dB",
        "areverse,silenceremove=start_periods=1:start_silence=0.05:start_threshold=-45dB,areverse",
    ]
    fac = 2.0 ** (pitch_semi / 12.0)
    eff_tempo = max(0.55, min(1.85, float(speed_mult) / fac))
    if abs(pitch_semi) > 0.08:
        af_parts.append(f"asetrate=48000*{fac:.5f},aresample=48000,atempo={eff_tempo:.5f}")
    elif abs(speed_mult - 1.0) > 0.02:
        af_parts.append(f"atempo={max(0.55, min(1.85, float(speed_mult))):.5f}")
    af_parts.append("loudnorm=I=-16:TP=-1.5:LRA=5")
    subprocess.run(
        ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
         "-i", src_audio, "-ar", "48000", "-ac", "1", "-af", ",".join(af_parts),
         "-c:a", "pcm_s16le", out_wav],
        check=True,
    )
    for tmpf in (raw_mp3, out_wav + ".fb.wav"):
        if os.path.isfile(tmpf):
            os.remove(tmpf)


def synthesize_multivoice(lines: list[dict], default_voice: str, work: str, voice_wav: str, tl_json: str) -> dict:
    """Synthesize Narrator (Hayho via voice/speak.py) + Distinct Multi-Character Dialogue Voices seamlessly!"""
    narr_tags = ("", "hayho", "narrator", "host", "host_main")
    has_dialogue = any((ln.get("speaker") or "hayho").lower() not in narr_tags for ln in lines)

    if not has_dialogue:
        script_json = os.path.join(work, "script.json")
        subprocess.run([sys.executable, SPEAK_PY, "--voice", default_voice, "--script", script_json, "--out-dir", work], check=True)
        with open(tl_json, "r", encoding="utf-8") as f:
            tl = json.load(f)
        meta_by_id = {ln["id"]: ln for ln in lines}
        for tln in tl["lines"]:
            m = meta_by_id.get(tln["id"], {})
            tln["speaker"] = m.get("speaker", "hayho")
            if m.get("bubble"):
                tln["bubble"] = m["bubble"]
        with open(tl_json, "w", encoding="utf-8") as f:
            json.dump(tl, f, ensure_ascii=False, indent=2)
        return tl

    print(f"[VOICE] Multi-speaker mode active! Batching Hayho narrator ({default_voice}) + character voices...", flush=True)
    seg_dir = os.path.join(work, "_voice_segs")
    os.makedirs(seg_dir, exist_ok=True)
    seg_paths = {}

    # 1. Batch ALL narrator lines into ONE call to voice/speak.py (OmniVoice GPU loads only once, with smart cache reuse!)
    narr_lines = [ln for ln in lines if (ln.get("speaker") or "hayho").lower() in narr_tags]
    if narr_lines:
        n_dir = os.path.join(seg_dir, "narrator_batch")
        os.makedirs(n_dir, exist_ok=True)
        n_script = os.path.join(n_dir, "script.json")
        n_wav = os.path.join(n_dir, "voice_only.wav")
        n_tl_path = os.path.join(n_dir, "voice_timeline.json")
        need_narr = True
        if os.path.isfile(n_script) and os.path.isfile(n_wav) and os.path.isfile(n_tl_path):
            try:
                old_lines = json.load(open(n_script, encoding="utf-8")).get("lines", [])
                if old_lines == narr_lines and json.load(open(n_tl_path, encoding="utf8")).get("voice") == default_voice:
                    need_narr = False
                    print("[VOICE] Reusing matching cached Hayho narrator_batch!", flush=True)
            except Exception:
                pass
        if need_narr:
            with open(n_script, "w", encoding="utf-8") as f:
                json.dump({"lines": narr_lines}, f, ensure_ascii=False, indent=2)
            subprocess.run([sys.executable, SPEAK_PY, "--voice", default_voice, "--script", n_script, "--out-dir", n_dir], check=True)
        n_tl = json.load(open(n_tl_path, encoding="utf-8"))
        for nl in n_tl["lines"]:
            out_s = os.path.join(seg_dir, f"{nl['id']}.wav")
            st_s = max(0.0, float(nl["start"]))
            dur_s = max(0.15, float(nl["end"]) - st_s)
            subprocess.run(
                ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
                 "-ss", f"{st_s:.3f}", "-t", f"{dur_s:.3f}", "-i", n_wav,
                 "-ar", "48000", "-ac", "1", "-af", "loudnorm=I=-16:TP=-1.5:LRA=5",
                 "-c:a", "pcm_s16le", out_s],
                check=True,
            )
            seg_paths[nl["id"]] = out_s

    # 2. Synthesize distinct character dialogue clips cleanly via Edge-TTS (+ automatic offline local fallback!)
    for ln in lines:
        sp = (ln.get("speaker") or "hayho").lower()
        if sp in narr_tags:
            continue
        out_s = os.path.join(seg_dir, f"{ln['id']}.wav")
        ev, pitch, spd = _default_char_voice_profile(sp, ln.get("voice"), ln.get("pitch"))
        _render_edge_dialogue_wav(ln["text"], ev, spd, pitch, out_s)
        seg_paths[ln["id"]] = out_s
        time.sleep(0.35)

    # 3. Stitch all narrator + character clips into unified 48kHz voice_only.wav + voice_timeline.json!
    sr = 48000
    chunks = []
    tl_lines = []
    cur_t = 0.0
    prev_sp = None
    for ln in lines:
        sp = (ln.get("speaker") or "hayho").lower()
        data, d_sr = sf.read(seg_paths[ln["id"]], dtype="float32")
        if data.ndim > 1:
            data = data.mean(axis=1)
        if d_sr != sr:
            raise RuntimeError(f"Unexpected SR {d_sr}")
        # Natural conversational pacing (snappy 0.16s turn-taking when characters argue/reply!)
        if prev_sp is None:
            p_before = float(ln.get("pause_before", 0.0))
        elif sp != prev_sp and sp not in narr_tags and prev_sp not in narr_tags:
            p_before = float(ln.get("pause_before", 0.16))
        elif ln.get("tone") == "chapter_title":
            p_before = float(ln.get("pause_before", 0.65))
        else:
            p_before = float(ln.get("pause_before", 0.24))

        if p_before > 0:
            chunks.append(np.zeros(int(round(p_before * sr)), dtype=np.float32))
            cur_t += p_before

        t_start = round(cur_t, 3)
        chunks.append(data)
        cur_t += len(data) / sr
        t_end = round(cur_t, 3)

        entry = {"id": ln["id"], "start": t_start, "end": t_end, "speaker": sp, "text": ln["text"]}
        if ln.get("bubble"):
            entry["bubble"] = ln["bubble"]
        tl_lines.append(entry)

        p_after = float(ln.get("pause_after", 0.08))
        if p_after > 0:
            chunks.append(np.zeros(int(round(p_after * sr)), dtype=np.float32))
            cur_t += p_after
        prev_sp = sp

    full_audio = np.concatenate(chunks) if chunks else np.zeros(sr, dtype=np.float32)
    sf.write(voice_wav, full_audio, sr, subtype="PCM_16")
    tl = {"total_duration": round(cur_t, 3), "lines": tl_lines}
    with open(tl_json, "w", encoding="utf-8") as f:
        json.dump(tl, f, ensure_ascii=False, indent=2)
    print(f"[VOICE] Multi-speaker voice_only.wav ({cur_t:.2f}s, {len(tl_lines)} lines) built cleanly!", flush=True)
    return tl


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--storyboard", required=True, help="Path to storyboard.json")
    ap.add_argument("--work-dir", help="Temp working directory (defaults to _work_tmp/<project_name>)")
    ap.add_argument("--fps", type=int, default=30)
    ap.add_argument("--preview-only", action="store_true", help="Render QC contact sheet of every shot without full MP4")
    ap.add_argument("--skip-voice", action="store_true", help="Mock uniform timings strictly for visual layout QC")
    ap.add_argument("--reuse-voice", action="store_true", help="Reuse existing voice_only.wav & voice_timeline.json")
    ap.add_argument("--workers", type=int, default=4, help="Parallel Edge GPU render workers (default: 4)")
    ap.add_argument("--out-mp4", help="Optional custom output MP4 path (for multi-chapter assembly inside _work_tmp)")
    ap.add_argument("--keep-tmp", action="store_true", help="Keep _work_tmp folder (default: delete after QC)")
    args = ap.parse_args()
    if args.skip_voice and not args.preview_only:
        ap.error("--skip-voice requires --preview-only")

    with open(args.storyboard, "r", encoding="utf-8") as f:
        story = json.load(f)

    proj = story.get("project_name", "Story-2D")
    aspect = story.get("aspect", "16:9")
    out_folder_name = f"{proj}-9x16" if (aspect == "9:16" and not proj.endswith("-9x16")) else proj
    work = args.work_dir or os.path.join(ROOT, "_work_tmp", out_folder_name)
    check_work(work)
    os.makedirs(work, exist_ok=True)

    # 1. Build script.json from shots[].voice_lines and synthesize via unified voice/speak.py
    lines = []
    shot_line_map = []
    for si, sh in enumerate(story.get("shots", [])):
        s_idx = len(lines)
        for li, ln in enumerate(sh.get("voice_lines", [])):
            lines.append({
                "id": f"S{si:02d}_L{li:02d}",
                "tone": ln.get("tone", "normal"),
                "speaker": ln.get("speaker", "hayho"),
                "text": ln["text"],
                **({k: ln[k] for k in ("speed", "pause_before", "pause_after", "voice", "pitch", "bubble") if k in ln}),
            })
        if len(lines) == s_idx:
            # Silent visual shot fallback
            lines.append({"id": f"S{si:02d}_L00", "tone": "normal", "speaker": "hayho", "text": "..."})
        shot_line_map.append((s_idx, len(lines) - 1))

    script_json = os.path.join(work, "script.json")
    with open(script_json, "w", encoding="utf-8") as f:
        json.dump({"lines": lines}, f, ensure_ascii=False, indent=2)

    voice_wav = os.path.join(work, "voice_only.wav")
    tl_json = os.path.join(work, "voice_timeline.json")

    if args.skip_voice:
        cur = 0.0
        tl_lines = []
        for ln in lines:
            d = 3.8
            entry = {"id": ln["id"], "start": cur, "end": cur + d, "speaker": ln.get("speaker", "hayho"), "text": ln["text"]}
            if ln.get("bubble"):
                entry["bubble"] = ln["bubble"]
            tl_lines.append(entry)
            cur += d + 0.35
        tl = {"total_duration": cur, "lines": tl_lines}
    elif args.reuse_voice and os.path.isfile(voice_wav) and os.path.isfile(tl_json):
        print(f"[REUSE] Using existing {voice_wav} + {tl_json}", flush=True)
        with open(tl_json, "r", encoding="utf-8") as f:
            tl = json.load(f)
    else:
        voice_id = story.get("voice", "vui-ve")
        tl = synthesize_multivoice(lines, voice_id, work, voice_wav, tl_json)

    if len(lines) != len(tl["lines"]) or any(
        (a["id"], a["text"], a["speaker"]) != (b["id"], b["text"], b.get("speaker", "hayho"))
        for a, b in zip(lines, tl["lines"])
    ):
        raise ValueError("Voice timeline does not match current storyboard")
    total_dur = float(tl["total_duration"]) + 0.5
    fps = args.fps
    voice_rms = [] if args.skip_voice else extract_rms_envelope(voice_wav, fps=fps)

    # 2. Compile Director Timeline (100% locked to voice_timeline.json + anti-static <= 4.5s)
    compiled_shots, sfx_cues, chapters = compile_director_timeline(story, tl["lines"], shot_line_map, total_dur)

    # 2b. Resolve Real-World Photos / Historical Artwork (local files, Wikipedia, or Wikimedia Commons)
    media_dir = os.path.join(work, "media")
    preload_images = []
    for sh in compiled_shots:
        bg_spec = sh.get("bg_photo")
        if bg_spec:
            u = resolve_real_photo(bg_spec, media_dir, root_dir=ROOT, prefer_landscape=True)
            if not u:
                raise ValueError(f"Cannot decode photo {bg_spec}")
            sh["resolved_bg_photo"] = u
            if u not in preload_images:
                preload_images.append(u)
        for p in sh.get("props", []):
            if p.get("type") == "photo_card":
                p_spec = {
                    "src": p.get("src") or p.get("photo"),
                    "wiki_title": p.get("wiki_title"),
                    "lang": p.get("lang", "vi"),
                    "query": p.get("query") or p.get("photo_query"),
                }
                prefer_land = float(p.get("width", 560)) >= float(p.get("height", 360))
                u = resolve_real_photo(p_spec, media_dir, root_dir=ROOT, prefer_landscape=prefer_land)
                if not u:
                    raise ValueError(f"Invalid photo_card {p_spec}")
                p["resolved_src"] = u
                if u not in preload_images:
                    preload_images.append(u)

    render_payload = {
        "project_name": proj,
        "aspect": aspect,
        "subtitles": story.get("subtitles", aspect == "9:16"),
        "fps": fps,
        "total_duration": round(total_dur, 3),
        "shots": compiled_shots,
        "voice_rms": voice_rms,
        "voice_lines": tl["lines"],
        "preload_images": preload_images,
    }
    with open(os.path.join(work, "compiled_payload.json"), "w", encoding="utf-8") as f:
        json.dump(render_payload, f, ensure_ascii=False, indent=2)

    # 3. Serve resources/ + work/media/ via ephemeral localhost HTTP server (defaults 100% to @VuiVe 2D!)
    eng = story.get("engine", "vuive2d")
    if eng not in ("vuive2d", "svg_legacy"):
        raise ValueError("Choose a 2D engine")
    engine_html = "story2d_v3.html" if eng == "svg_legacy" else "vuive_2d_engine.html"
    srv, engine_url = start_local_server(RESOURCES_DIR, engine_html, media_dir=media_dir)
    W, H = (1080, 1920) if aspect == "9:16" else (1920, 1080)

    from playwright.sync_api import sync_playwright

    try:
        if args.preview_only:
            from PIL import Image
            with sync_playwright() as pw:
                br = None
                for ch in ("msedge", "chrome", None):
                    try:
                        br = pw.chromium.launch(headless=True, channel=ch, args=["--use-angle=d3d11"]) if ch else pw.chromium.launch(headless=True)
                        break
                    except Exception:
                        continue
                pg = br.new_page(viewport={"width": W, "height": H}, device_scale_factor=1)
                pg.goto(engine_url, wait_until="load")
                pg.wait_for_function("() => Boolean(window.__story2d)")
                pg.evaluate("async (cfg) => await window.__story2d.init(cfg)", render_payload)
                pg.wait_for_timeout(200)

                shot_paths = []
                for si, sh in enumerate(compiled_shots):
                    t_mid = sh["t0"] + (sh["t1"] - sh["t0"]) * 0.58
                    pg.evaluate("(t) => window.__story2d.seek(t)", t_mid)
                    sp = os.path.join(work, f"qc_shot_{si:02d}.png")
                    pg.screenshot(path=sp)
                    shot_paths.append(sp)
                br.close()

            cols = min(3, len(shot_paths))
            rows = (len(shot_paths) + cols - 1) // cols
            tw, th = (360, 640) if aspect == "9:16" else (640, 360)
            sheet = Image.new("RGB", (cols * tw, rows * th), (8, 10, 16))
            for i, sp in enumerate(shot_paths):
                im = Image.open(sp).resize((tw, th), Image.LANCZOS)
                r, c = divmod(i, cols)
                sheet.paste(im, (c * tw, r * th))
            qc_out = os.path.join(work, "qc_sheet.jpg")
            sheet.save(qc_out, quality=92)
            print(f"PREVIEW QC SHEET SAVED: {qc_out}")
            return

        # 4-Worker Parallel GPU JPEG-94 Render (~55-65 effective fps!)
        n_frames = int(round(total_dur * fps))
        n_workers = max(1, min(args.workers, 6))
        chunk_size = (n_frames + n_workers - 1) // n_workers

        def render_chunk(wi, f0, f1):
            c_mp4 = os.path.join(work, f"chunk_{wi:02d}.mp4")
            time.sleep(wi * 1.8)  # Stagger WebGL PBR texture init cleanly across GPU workers
            t_s = time.time()
            with sync_playwright() as pw_w:
                br = None
                for ch in ("msedge", "chrome", None):
                    try:
                        br = pw_w.chromium.launch(headless=True, channel=ch, args=["--use-angle=d3d11"]) if ch else pw_w.chromium.launch(headless=True)
                        break
                    except Exception:
                        continue
                pg = br.new_page(viewport={"width": W, "height": H}, device_scale_factor=1)
                pg.goto(engine_url, wait_until="load", timeout=90000)
                pg.wait_for_function("() => Boolean(window.__story2d)", timeout=90000)
                pg.evaluate("async (cfg) => await window.__story2d.init(cfg)", render_payload)
                pg.wait_for_timeout(180)
                ff = subprocess.Popen(
                    ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
                     "-f", "image2pipe", "-vcodec", "mjpeg", "-r", str(fps), "-i", "-",
                     "-vf", "scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p",
                     "-c:v", "libx264", "-preset", "veryfast", "-crf", "19", "-maxrate", "10M", "-bufsize", "20M",
                     "-pix_fmt", "yuv420p", "-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
                     c_mp4],
                    stdin=subprocess.PIPE,
                )
                for fi in range(f0, f1):
                    pg.evaluate("(t) => window.__story2d.seek(t)", fi / fps)
                    ff.stdin.write(pg.screenshot(type="jpeg", quality=94))
                ff.stdin.close()
                ff.wait()
                br.close()
                if ff.returncode != 0:
                    raise RuntimeError(f"Chunk {wi} ffmpeg failed!")
            dt = max(0.01, time.time() - t_s)
            print(f"Chunk {wi} ({f0}..{f1}, {f1-f0}f) done in {dt:.1f}s ({(f1-f0)/dt:.1f} fps)", flush=True)
            return c_mp4

        t_all = time.time()
        with ThreadPoolExecutor(max_workers=n_workers) as ex:
            futs = []
            for wi in range(n_workers):
                f0 = wi * chunk_size
                f1 = min(n_frames, f0 + chunk_size)
                if f0 < f1:
                    futs.append(ex.submit(render_chunk, wi, f0, f1))
            chunk_mp4s = [f.result() for f in futs]

        raw_vid = os.path.join(work, "video_only.mp4")
        c_list = os.path.join(work, "chunks.txt")
        with open(c_list, "w", encoding="utf-8") as f:
            for cp in chunk_mp4s:
                f.write(f"file '{os.path.abspath(cp).replace(chr(92), '/')}'\n")
        subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
                        "-f", "concat", "-safe", "0", "-i", c_list, "-c", "copy", raw_vid], check=True)
        print(f"All {n_frames} frames stitched in {time.time()-t_all:.1f}s ({n_frames/max(0.1, time.time()-t_all):.1f} effective fps)!", flush=True)
    finally:
        srv.shutdown()

    # 4. Build Storytelling SFX + Multi-Chapter Adaptive BGM (or custom bgm_file) & Master 2-Pass -14.0 LUFS
    sfx_wav = os.path.join(work, "sfx_track.wav")
    bgm_wav = os.path.join(work, "bgm_track.wav")
    build_sfx_track(sfx_cues, total_dur, sfx_wav)

    custom_bgm = story.get("bgm_file")
    if custom_bgm and os.path.isfile(custom_bgm):
        fade_st = max(0.5, total_dur - 2.0)
        subprocess.run(
            ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
             "-stream_loop", "-1", "-i", custom_bgm, "-t", f"{total_dur + 0.3:.3f}",
             "-af", f"loudnorm=I=-18:TP=-2:LRA=6,afade=t=in:d=0.9,afade=t=out:st={fade_st:.3f}:d=2.0",
             "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", bgm_wav],
            check=True,
        )
    else:
        build_chapter_bgm(chapters, total_dur, bgm_wav)

    sfx_vol = float(story.get("sfx_volume", 0.38))
    bgm_vol = float(story.get("bgm_volume", 0.24))
    premix = os.path.join(work, "premix.wav")
    fc = (
        "[0:a]aformat=sample_rates=48000:channel_layouts=stereo,apad=pad_dur=0.5,asplit=2[v_m][v_sc];"
        f"[1:a]aformat=sample_rates=48000:channel_layouts=stereo,volume={sfx_vol:.3f}[sfx];"
        f"[2:a]aformat=sample_rates=48000:channel_layouts=stereo,volume={bgm_vol:.3f}[bgm_r];"
        "[bgm_r][v_sc]sidechaincompress=threshold=0.08:ratio=1.8:attack=25:release=260:makeup=1[bgm_d];"
        "[v_m][sfx][bgm_d]amix=inputs=3:duration=first:dropout_transition=2:normalize=0,alimiter=limit=0.90:latency=1[mix]"
    )
    subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
                    "-i", voice_wav, "-i", sfx_wav, "-i", bgm_wav,
                    "-filter_complex", fc, "-map", "[mix]", "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", premix], check=True)

    p1 = subprocess.run(["ffmpeg", "-hide_banner", "-i", premix,
                         "-af", "loudnorm=I=-14:TP=-2.1:LRA=5:print_format=json", "-f", "null", "-"],
                        capture_output=True, text=True, check=True)
    m = re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", p1.stderr, re.S)
    st = json.loads(m.group(0))
    ln2 = (f"loudnorm=I=-14:TP=-2.1:LRA=5:linear=true:measured_I={st['input_i']}:measured_TP={st['input_tp']}:"
           f"measured_LRA={st['input_lra']}:measured_thresh={st['input_thresh']}:offset={st['target_offset']}")
    master_wav = os.path.join(work, "master_audio.wav")
    subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
                    "-i", premix, "-af", ln2, "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", master_wav], check=True)

    # 5. Export strictly ONE .mp4 into output/<Ten-Phim>/<Ten-Phim>.mp4 (or --out-mp4) & clean 100% of _work_tmp!
    if args.out_mp4:
        out_mp4 = os.path.abspath(args.out_mp4)
        os.makedirs(os.path.dirname(out_mp4), exist_ok=True)
    else:
        out_dir = os.path.join(ROOT, "output", out_folder_name)
        os.makedirs(out_dir, exist_ok=True)
        out_mp4 = os.path.join(out_dir, f"{out_folder_name}.mp4")
    temp = os.path.join(work, "candidate.mp4")
    subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
                    "-i", raw_vid, "-i", master_wav, "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
                    "-af", "apad", "-bsf:v", "h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1",
                    "-movflags", "+faststart", "-shortest", temp], check=True)
    check_video(temp, (W, H), total_dur)
    publish([(temp, out_mp4)], work, args.keep_tmp)


if __name__ == "__main__":
    main()
