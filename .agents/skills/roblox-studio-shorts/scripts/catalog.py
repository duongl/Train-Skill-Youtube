"""Build the offline channel directory from the exact production rigs and shots."""
from pathlib import Path
from io import BytesIO
import base64
import hashlib
import json
import sys
from PIL import Image
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(HERE.parents[2] / 'voice'))
from channel_assets import resolve, read, slug, dialogue


def output_image(page, expr, arg):
    png = base64.b64decode(page.evaluate(expr, arg))
    return Image.open(BytesIO(png))


def digest(*items):
    h = hashlib.sha256()
    for value in items:
        h.update(value.read_bytes() if isinstance(value, Path) else json.dumps(value, sort_keys=True).encode())
    return h.hexdigest()


def build(spec_path, work, data, browser_job):
    spec = read(spec_path)
    folder, channel, cast = resolve(spec)
    def require_clips(todo):
        raise ValueError("Generate the dialogue first with voice/speak.py")
    voices = {}
    for person in cast.values():
        vid = person['voice']
        profile = HERE.parents[2] / 'voice' / vid / 'profile.json'
        voices[vid] = dict(read(profile), _dir=str(profile.parent))
    clips = dialogue(spec, voices, require_clips)
    stem = slug(spec_path.stem)
    if spec_path.resolve().parent != folder / 'storyboard':
        raise ValueError('Save the named script under the channel storyboard/ first')
    web = work / 'web'
    index = web / 'index.html'
    film = index.read_text(encoding='utf8')
    media = folder / 'storyboard' / stem
    media.mkdir(exist_ok=True)
    cache = folder / 'dau-van-tay.json'
    state = read(cache) if cache.exists() else {}
    signatures = {}
    people = []
    for who, info in cast.items():
        rel = channel['cast'][who]
        path = folder / rel
        thumb = path / (who+'.png')
        faces = path / (who+'-bieu-cam.png')
        key = digest(web/'three.module.min.js',web/'cast.js',web/'portraits.js',info)
        if state.get(who)!=key or not thumb.exists() or not faces.exists():
            signatures[who]=(thumb,faces,key)
        sample=next((Path(clip).relative_to(folder).as_posix()
                     for l,clip in zip(spec['lines'],clips) if l['speaker']==who),
                    '../../voice/'+info['voice']+'/ref_clean.wav')
        people.append(dict(info,folder=rel,image=rel+'/'+thumb.name,faces=rel+'/'+faces.name,
                           voiceSample=sample))

    def portraits(page):
        for who,(thumb,faces,key) in signatures.items():
            output_image(page,'x=>portrait(x)',[who,0]).save(thumb,optimize=True)
            panel=Image.new('RGBA',(4*360,360))
            for k in range(4):
                im=output_image(page,'x=>portrait(x)',[who,k+1])
                panel.paste(im.resize((360,360),Image.Resampling.LANCZOS),(k*360,0))
            panel.save(faces,optimize=True)
            state[who]=key
    if signatures:
        try:
            index.write_text(film.replace('film.js','portraits.js'),encoding='utf8')
            browser_job(work,portraits)
        finally:
            index.write_text(film,encoding='utf8')
    print(f"Portraits: {len(cast)-len(signatures)} reused, {len(signatures)} generated")
    src = digest(web/'BeVietnamPro-Black.ttf',web/'camera.js',web/'market.js',web/'film.js',web/'sets.js',web/'cast.js',web/'three.module.min.js',cast,data['signs'])
    records = []
    missing = []
    for i,line in enumerate(data['lines']):
        a,b=line['start'],line['end']
        cuts=[a,line['hit'],b] if line.get('cue') else [a,b]
        for j,(start,end) in enumerate(zip(cuts,cuts[1:])):
            filename=f"{i+1:02d}-{j+1}-{line['actor']}.jpg"
            path=media/filename
            rel=path.relative_to(folder).as_posix()
            key=digest(src,line,start,end)
            if state.get(rel)!=key or not path.is_file():
                missing.append((rel,path,key,(start+end)/2))
            records.append(dict(audio=Path(clips[i]).relative_to(folder).as_posix(),img=rel,start=round(start,2),end=round(end,2),
                                who=line['speaker'],actor=line.get('afterActor',line['actor']) if j else line['actor'],
                                text=line['text'],tone=line['tone'],scene=line['set'] if not j else line.get('afterSet',line['set']),
                                cue=line.get('cue') if j else '',line=line['id']))
    def shots(page):
        for rel,path,key,t in missing:
            im=output_image(page,'t=>cleanShot(t)',t)
            im.resize((360,640),Image.Resampling.LANCZOS).save(path,quality=90)
            state[rel]=key
    if missing:
        browser_job(work,shots)
    print(f"Frames: {len(records)-len(missing)} reused, {len(missing)} generated")
    cache.write_text(json.dumps(state,indent=2,sort_keys=True)+'\n',encoding='utf8')
    library=folder/'storyboard'/'danh-sach.json'
    stories=read(library) if library.exists() else {}
    stories[stem]=dict(title=data['title'],seconds=data['seconds'],shots=records)
    library.write_text(json.dumps(stories,indent=2,ensure_ascii=False)+'\n',encoding='utf8')
    payload=json.dumps(dict(name=channel['name'],cast=people,episodes=stories,
                             guide=(folder/channel['guide']).read_text(encoding='utf8')),
                       ensure_ascii=False).replace('<',r'\u003c')
    template=(HERE/'assets/catalog.html').read_text(encoding='utf8')
    page_file=folder/'index.html'
    page_file.write_text(template.replace('/*DATA*/',payload),encoding='utf8')
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel='msedge',headless=True)
        page=browser.new_page(viewport={'width':1440,'height':1000})
        page.goto(page_file.as_uri())
        page.evaluate('Promise.all([...document.images].map(im=>im.decode()))')
        page.locator('#people').screenshot(path=str(folder/'dan-nhan-vat.jpg'),quality=95)
        page.select_option('select',stem)
        page.evaluate('Promise.all([...document.images].map(im=>im.decode()))')
        page.locator('#board').screenshot(path=str(media/'storyboard.jpg'),quality=94)
        page.locator('.person button').first.click()
        page.wait_for_function('!document.querySelector("audio").paused')
        page.get_by_role('button',name='Quần chúng',exact=True).click()
        assert page.locator('.person:visible').count()==sum(p['folder'].startswith('quan-chung/') for p in people)
        page.locator('#scenes button').first.click()
        page.wait_for_function('!document.querySelector("audio").paused')
        page.set_viewport_size({'width':390,'height':844})
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        browser.close()
    print(page_file)
