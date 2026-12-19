"""Run with python -m unittest discover -s .agents/skills/roblox-studio-shorts/scripts."""
from pathlib import Path
import re
import unicodedata
import unittest
from timing import read, neutral

ASSETS=Path(__file__).resolve().parents[1]/'assets'
CAST=ASSETS.parents[3]/'channel-assets/ro-toc-bac'


class FilmChecks(unittest.TestCase):
    def test_dialogue(self):
        for words in ['Rô, cậu nhìn kìa!', 'Hai đứa đi chơi.', 'Hôm nay trời đẹp.']:
            neutral(words)
        for words in ['@test', 'Hây Hô', 'RÔ TỚI CHƠI', 'Rô tóc bạc']:
            with self.assertRaises(ValueError):
                neutral(unicodedata.normalize('NFD',words))

    def test_defaults(self):
        for path in [ASSETS/'demonstration.json',CAST/'storyboard/thi-tran-cam-noi-doi.json']:
            for line in read(path)['lines']:
                neutral(line['text'])
                for key in ['move','reveal']:
                    if key in line:
                        self.assertIn(line[key],('pan','pull','push','track','arc','punch','crane'))
        for value in read(CAST/'kenh.json')['signs'].values():
            neutral(value)

    def test_costumes(self):
        code=(ASSETS/'cast.js').read_text(encoding='utf8')
        self.assertNotRegex(code[code.index('function styleCharacter'):],r'\blabel\s*\(')
        self.assertIn('BeVietnamPro-Black.ttf',code)
        self.assertTrue((ASSETS/'BeVietnamPro-Black.ttf').is_file())
        for path in ASSETS.glob('*.js'):
            self.assertIsNone(re.search(r'hây\s*hô',path.read_text(encoding='utf8'),re.I))
