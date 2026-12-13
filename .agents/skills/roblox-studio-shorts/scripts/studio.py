"""Build a LocalScript inside an importable Roblox Studio model, no cloud calls."""
import json
from pathlib import Path
from xml.etree import ElementTree as ET

def export(work,data,browser_job):
    root=ET.Element('roblox',version='4')
    def item(parent,kind,name):
        el=ET.SubElement(parent,'Item',{'class':kind,'referent':'RBX'+str(len(list(root.iter('Item'))))})
        fields=ET.SubElement(el,'Properties')
        ET.SubElement(fields,'string',name='Name').text=name
        return el,fields
    player,props=item(root,'LocalScript','HayHoStoryboard')
    src=Path(__file__).resolve().parents[1]/'assets/player.luau'
    ET.SubElement(props,'ProtectedString',name='Source').text=src.read_text(encoding='utf8')
    def save(name,payload):
        _,fields=item(player,'StringValue',name)
        ET.SubElement(fields,'string',name='Value').text=json.dumps(payload,ensure_ascii=False,separators=(',',':'),allow_nan=False)
    lines=data['lines']
    starts=sorted({v for l in lines for v in ([l['start'],l['hit']] if l.get('cue') else [l['start']])})
    save('Timing',dict(starts=starts,seconds=data['seconds'],subs=[s for l in lines for s in l['captions']]))
    def run(page):
        for idx,(a,b) in enumerate(zip(starts,starts[1:]+[data['seconds']]),1):
            first,last=page.evaluate('t=>t.map(window.layout)',[a+.001,b-.001])
            end={row[0]:row[4] for row in last['parts']}
            for part in first['parts']:
                if part[0] in end and part[4]!=end[part[0]]:
                    part.append(end[part[0]])
            first['finish']=last['cam']
            save(str(idx),first)
    browser_job(work,run)
    out=work/'HayHoStoryboard.rbxmx'
    ET.ElementTree(root).write(out,encoding='utf-8',xml_declaration=True)
    assert len(ET.parse(out).findall('.//Item[@class="StringValue"]'))==len(starts)+1
    print(out,len(starts),'Studio shots')
