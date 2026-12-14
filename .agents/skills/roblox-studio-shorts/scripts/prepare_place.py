"""Rebuild the Studio runtime and caption timing from a local editable place."""
from pathlib import Path
import json
import argparse
from xml.etree import ElementTree as ET

HERE = Path(__file__).resolve().parents[1]

def prepare(source, dest, work):
    project = ET.parse(source)
    player = project.find('.//Item[@class="LocalScript"]')
    assert player.find('./Properties/string[@name="Name"]').text == "ShortsPlayer"
    player.find('./Properties/ProtectedString').text = (HERE/'assets/player.luau').read_text(encoding='utf8')
    timing = next(item for item in player.findall('./Item') if item.find('./Properties/string').text == 'Timing')
    data = json.loads(''.join(v.text for v in timing.findall('.//string[@name="Value"]')))
    work.mkdir(parents=True,exist_ok=True)
    (work/'timing.json').write_text(json.dumps(data,ensure_ascii=False),encoding='utf8')
    for p in project.findall('.//Item[@class="Part"]/Properties'):
        for side in ['TopSurface','BottomSurface']:
            if p.find(f'./token[@name="{side}"]') is None:
                ET.SubElement(p,'token',name=side).text='0'
    if source.resolve()==dest.resolve() or Path(str(dest)+'.lock').exists():
        raise ValueError("Use a new place path or close the destination first")
    project.write(dest,encoding='utf-8',xml_declaration=True)
    print(dest,len(data['starts']),data['seconds'])

if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('source',type=Path)
    cli.add_argument('dest',type=Path)
    cli.add_argument('work',type=Path)
    args=cli.parse_args()
    prepare(args.source,args.dest,args.work)
