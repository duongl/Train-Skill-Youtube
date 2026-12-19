"""Build a Three.js Short from a measured voice track. Run from the repository root."""
import argparse
import json
import re
from pathlib import Path

from mood_mix import MOODS, ROOT, compose, master
from render import stage_web, preview, render
from timing import read
from video_qc import check_video, check_work, publish

STYLES = 'hero bob elder bun cap long driver twins'.split()
ACTIONS = 'look point wave reach run shake sit hide walk sprint inspect pickup knock shock think explain sneak cheer chase'.split()
MOVES = 'pan pull push track arc punch crane dutch tiltUp tiltDown'.split()
PROPS = 'none bus box tag dated pile clock phone key bread meal crumbs glow fridge ruleboard ticket lantern'.split()


def validate(spec):
    if not spec.get('title'):
        raise ValueError('Missing title')
    if 'channel' in spec and 'cast' in spec:
        raise ValueError('Use channel or inline cast, not both')
    cast = spec.get('cast', {})
    if 'cast' in spec and not cast:
        raise ValueError('Empty cast')
    for role, look in cast.items():
        if role in ACTIONS or look.get('style') not in STYLES:
            raise ValueError('Invalid role or style: '+role)
        for key in ('hair','skin','coat','pants'):
            if not re.fullmatch('#[a-fA-F0-9]{6}', look.get(key,'')):
                raise ValueError(f'Expected #RRGGBB for {role}.{key}')
    available = cast or {'boy','kid','driver','gran','young'}
    seen = set()
    for row in spec['lines']:
        key = row['id']
        if key in seen:
            raise ValueError('Duplicate line '+key)
        seen.add(key)
        for field in ('tone','set','light','actor','action','face','prop','text'):
            if not row.get(field):
                raise ValueError(f'{key}: missing {field}')
        if 'channel' not in spec:
            roles = [row['actor'], *row.get('crowd',[])]
            if row['action'] not in ACTIONS:
                roles.append(row['action'])
            if len(set(roles)) != len(roles) or row.get('afterActor') in row.get('crowd',[]):
                raise ValueError(f'{key}: repeated actor')
            for role in roles + [row.get(k) for k in ('speaker','afterActor') if row.get(k)]:
                if role not in available:
                    raise ValueError(f'{key}: unknown role {role}')
        for field, choices in [('move',MOVES),('reveal',MOVES),('mood',MOODS),('prop',PROPS),('before',PROPS),
                ('shot',('wide','detail','close','table')),('sfx',('none','click')),
                ('lamp',('off','on','ignite')),('train',('parked','depart')),
                ('tone','normal banter joke punchline serious suspense chapter_title'.split()),
                ('set',('station','road','shop','stop','inside')),
                ('light',('sun','night','memory')),('face',('calm','grin','wow','sad'))]:
            if field in row and row[field] not in choices:
                raise ValueError(f'{key}: invalid {field} {row[field]}')
        cue = row.get('cue')
        if cue and (row['text'].count(cue)!=1 or not re.search(r'(?<!\w)'+re.escape(cue)+r'(?!\w)',row['text'])):
            raise ValueError(f'{key}: cue must occur once in text')
        if 'lamp' in row and row['prop']!='lantern':
            raise ValueError(f'{key}: lamp requires lantern')
        if 'train' in row and row['set']!='station':
            raise ValueError(f'{key}: train requires station')
        if not cue and (row.get('lamp')=='ignite' or row.get('train')=='depart'):
            raise ValueError(f'{key}: missing activation cue')
        if not cue and any(k.startswith('after') or k in ('before','reveal','cueOffset') for k in row):
            raise ValueError(f'{key}: missing cut cue')
    if not seen or not any('mood' in line for line in spec['lines']):
        raise ValueError('Set mood on at least one line')


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('spec', type=Path)
    cli.add_argument('work', type=Path)
    cli.add_argument('--jobs',type=int,choices=range(1,5),default=2)
    mode = cli.add_mutually_exclusive_group()
    mode.add_argument('--render',action='store_true')
    mode.add_argument('--publish',metavar='TITLE')
    mode.add_argument('--validate',action='store_true')
    args = cli.parse_args()
    spec = read(args.spec)
    validate(spec)
    if args.validate:
        print('Storyboard OK')
        return
    work = check_work(args.work)
    if args.publish:
        if not re.fullmatch(r'[\w-]+',args.publish) or args.publish.endswith('-9x16'):
            cli.error('Use a simple title without the -9x16 suffix')
        name = args.publish+'-9x16'
        out = work/'training.mp4'
        target = ROOT/'output'/name/(name+'.mp4')
        if target.exists():
            raise FileExistsError(target)
        if read(work/'rendered.json') != dict(spec=spec,voice=read(work/'voice_timeline.json')):
            raise ValueError('Storyboard or voice changed since render')
        check_video(out,(1080,1920),read(work/'shots.json')['seconds'])
        publish([(out,target)],work,True)
        return
    voice = read(work/'voice_timeline.json')
    for a,b in zip(spec['lines'],voice['lines'],strict=True):
        if a['tone']!=b['tone']:
            raise ValueError('Regenerate speech for '+a['id'])
    # Store the input before channel resolution adds defaults.
    source = json.dumps(dict(spec=spec,voice=voice),ensure_ascii=False)
    if args.render:
        (work/'rendered.json').unlink(missing_ok=True)
    data = stage_web(spec,work)
    audio = compose(work,data)
    if args.render:
        render(work,data,args.jobs)
        master(work,data['seconds'],audio)
        (work/'rendered.json').write_text(source,encoding='utf8')
    else:
        preview(work,data)


if __name__=='__main__':
    main()
