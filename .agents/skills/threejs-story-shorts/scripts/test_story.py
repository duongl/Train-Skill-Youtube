"""Run python -B -m unittest discover -s .agents/skills/threejs-story-shorts/scripts."""
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
import numpy as np
import soundfile as sf

from story import validate
from mood_mix import SKILL, SR, events, compose
from timing import read


def line(key, start, mood, **fields):
    return dict(id=key,start=start,hit=start+.4,end=start+.75,mood=mood,
                prop=fields.pop('prop','none'), **fields)


class StoryTests(unittest.TestCase):
    def test_sample_and_bad_edits(self):
        spec=read(SKILL/'assets/den-san-ga.json')
        validate(spec)
        for edit in [dict(cue='missing'),dict(actor='ghost'),dict(mood='typo'),
                     dict(lamp='lit'),dict(set='road'),dict(speaker='ghost')]:
            with self.subTest(edit=edit),self.assertRaises(ValueError):
                validate(dict(spec,lines=[dict(spec['lines'][0],**edit)]))

    def test_cut_keeps_music(self):
        seq=[line('a',0,'curious'),line('b',1,'curious'),line('c',2,'tense')]
        self.assertEqual(events(seq,3),[('a',0,'curious',.4),('c',2.4,'tense',2.4)])
        for bad in [[],[line('a',0,'unknown')],[line('a',3,'warm')]]:
            with self.assertRaises(ValueError):
                events(bad,3)

    def test_reveal_and_stems(self):
        seq=[line('a',0,'curious'),line('b',1,'playful'),line('c',2,'tense'),
             line('d',3,'reveal',prop='lantern',lamp='ignite'),
             line('e',4,'sad'),line('f',5,'warm')]
        with TemporaryDirectory() as tmp:
            work=Path(tmp)
            voice=np.zeros(7*SR,dtype='float32')
            sf.write(work/'paced.wav',voice,SR)
            out=compose(work,dict(seconds=7,lines=seq))
            bg=sf.read(work/'mood_bgm.wav')[0]
            fx=sf.read(work/'mood_foley.wav')[0]
            self.assertEqual(len(bg),7*SR)
            self.assertFalse(bg[round(3.1*SR):round(4.4*SR)].any())
            self.assertEqual(np.flatnonzero(fx)[0],round(3.4*SR)+1)
            for start in (0,1.5,2.5,4.5,5.5):
                self.assertTrue(bg[int(start*SR):int((start+.5)*SR)].any())
            np.testing.assert_allclose(sf.read(out)[0],bg+fx,atol=1e-6)
            sf.write(work/'paced.wav',voice+.2,SR)
            compose(work,dict(seconds=7,lines=seq))
            quiet=sf.read(work/'mood_bgm.wav')[0]
            self.assertLess(np.linalg.norm(quiet),.6*np.linalg.norm(bg))
            np.testing.assert_array_equal(sf.read(work/'mood_foley.wav')[0],fx)


if __name__=='__main__':
    unittest.main()
