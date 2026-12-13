"""Author a local Roblox Studio place with editable opening set and a timed player."""
from pathlib import Path
from xml.etree import ElementTree as ET
from itertools import count
import json

def export(work,data,browser_job):
    root=ET.Element('roblox',version='4')
    ids=count()
    def item(parent,kind,name):
        el=ET.SubElement(parent,'Item',{'class':kind,'referent':'RBX'+str(next(ids))})
        fields=ET.SubElement(el,'Properties')
        ET.SubElement(fields,'string',name='Name').text=name
        return el,fields
    world,worldprops=item(root,'Workspace','Workspace')
    opening,_=item(world,'Model','OpeningSet')
    cam,camprops=item(world,'Camera','Camera')
    ET.SubElement(worldprops,'Ref',name='CurrentCamera').text=cam.get('referent')
    starter,_=item(root,'StarterPlayer','StarterPlayer')
    scripts,_=item(starter,'StarterPlayerScripts','StarterPlayerScripts')
    player,props=item(scripts,'LocalScript','ShortsPlayer')
    src=Path(__file__).resolve().parents[1]/'assets/player.luau'
    ET.SubElement(props,'ProtectedString',name='Source').text=src.read_text(encoding='utf8')
    def save(name,payload):
        raw=json.dumps(payload,ensure_ascii=False,separators=(',',':'),allow_nan=False)
        container,_=item(player,'Folder',str(name))
        for i in range(0,len(raw),64000):
            _,fields=item(container,'StringValue',str(1+i//64000))
            ET.SubElement(fields,'string',name='Value').text=raw[i:i+64000]
    def vector(el,key,v):
        cf=ET.SubElement(el,'CoordinateFrame' if len(v)==12 else 'Vector3',name=key)
        for n,x in zip('X Y Z R00 R01 R02 R10 R11 R12 R20 R21 R22'.split(),v):
            ET.SubElement(cf,n).text=str(x)
    def still(first):
        vector(camprops,'CFrame',first['frames'][0][1])
        ET.SubElement(camprops,'float',name='FieldOfView').text=str(first['frames'][0][2])
        for uid,shape,color,size,cf,label,face,surface,ink in first['parts']:
            if face: continue
            _,p=item(opening,'Part','Prop'+uid)
            vector(p,'CFrame',cf)
            vector(p,'size',size)
            ET.SubElement(p,'token',name='shape').text=str(['Ball','Block','Cylinder','Wedge'].index(shape))
            ET.SubElement(p,'Color3uint8',name='Color3uint8').text=str(int(color.lstrip('#'),16)+0xff000000)
            ET.SubElement(p,'bool',name='Anchored').text='true'
    lines=data['lines']
    starts=sorted({v for l in lines for v in ([l['start'],l['hit']] if l.get('cue') else [l['start']])})
    subs=sorted([s for l in lines for s in l['captions']]+[[l['end']+.04,'',False] for l in lines])
    save('Timing',dict(starts=starts,seconds=data['seconds'],subs=subs))
    def run(page):
        for i,(a,b) in enumerate(zip(starts,starts[1:]+[data['seconds']]),1):
            shot=page.evaluate('t=>window.take(t)',[a,b])
            if i==1: still(shot)
            assert all(len(f[1])==12 and 1<f[2]<120 for f in shot['frames'])
            assert all(len(p[4])==12 and min(p[3])>0 for p in shot['parts'])
            save(i,shot)
    browser_job(work,run)
    out=work/'Shorts.rbxlx'
    ET.ElementTree(root).write(out,encoding='utf-8',xml_declaration=True)
    project=ET.parse(out)
    folders=project.findall('.//Item[@class="Folder"]')
    assert len(folders)==len(starts)+1
    for folder in folders:
        json.loads(''.join(node.text for node in folder.findall('.//string[@name="Value"]')))
    print(out,len(starts),'Studio shots')
