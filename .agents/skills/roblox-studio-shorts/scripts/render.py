"""Render a vertical story using the voice library's measured timeline."""
import argparse, base64, concurrent.futures, functools, io, os, shutil, subprocess, sys, threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright
from timing import prepare,read

HERE=Path(__file__).resolve().parents[1]
ROOT=HERE.parents[2]
sys.path.insert(0,str(ROOT/'scripts'))
from video_qc import check_work, check_video, publish

def browser_job(work, callback, encoder=None):
    class Server(SimpleHTTPRequestHandler):
        protocol_version='HTTP/1.1'
        def log_message(self,*args): pass
        def do_POST(self):
            if not encoder or self.path!='/frame' or self.headers.get('Origin')!=url:
                self.send_error(403)
                return
            encoder.stdin.write(self.rfile.read(int(self.headers['Content-Length'])))
            self.send_response(204)
            self.end_headers()
    server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Server,directory=str(work/'web')))
    url=f'http://127.0.0.1:{server.server_port}'
    threading.Thread(target=server.serve_forever,daemon=True).start()
    try:
        with sync_playwright() as pw:
            browser=pw.chromium.launch(channel='msedge',headless=True,args=[
                '--use-angle=d3d11','--ignore-gpu-blocklist','--disable-background-timer-throttling'])
            page=browser.new_page()
            page.on('pageerror',lambda e:print(e,flush=True))
            page.on('console',lambda m:print(m.text[:500]) if m.type=='error' else None)
            page.goto(url+'/index.html')
            page.wait_for_function('window.ready===true',timeout=30000)
            graphics=page.evaluate('window.graphics')
            if graphics:
                print('Three.js r'+graphics['three'],graphics['api'],flush=True)
            callback(page)
            browser.close()
    finally:
        server.shutdown()
        server.server_close()

def preview(work,data):
    def capture(page):
        times=[]
        for l in data['lines']:
            start,end=l['start'],l['end']
            if l.get('cue'):
                times.extend([(start+l['hit'])/2,(end+l['hit'])/2])
            else: times.append((start+end)/2)
        for j in range(0,len(times),28):
            count=min(28,len(times)-j)
            montage=Image.new('RGB',(180*min(7,count),320*((count+6)//7)))
            for k,t in enumerate(times[j:j+28]):
                buf=base64.b64decode(page.evaluate('t=>frame(t)',t))
                im=Image.open(io.BytesIO(buf))
                montage.paste(im.resize((180,320),Image.Resampling.LANCZOS),(k%7*180,k//7*320))
            montage.save(work/f'sheet-{j//28}.jpg',quality=93)
    browser_job(work,capture)

def render(work,data,jobs):
    def chunk(k):
        a,b=edges[k:k+2]
        cmd=['ffmpeg','-v','error','-y','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-',
             '-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p',
             '-c:v','libx264','-preset','veryfast','-threads','4','-crf','18','-maxrate','10M','-bufsize','20M',
             '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-video_track_timescale','30000',
             str(work/f'segment{k}.mp4')]
        with subprocess.Popen(cmd,stdin=subprocess.PIPE) as enc:
            try:
                browser_job(work, lambda p:p.evaluate('args=>batch(args)',[a,b]),enc)
            finally:
                enc.stdin.close()
            if enc.wait():raise RuntimeError('Encoding failed')
        print('Frames',a,b,flush=True)
    count=round(30*data['seconds'])
    edges=[count*i//jobs for i in range(jobs+1)]
    with concurrent.futures.ThreadPoolExecutor(jobs) as pool:
        list(pool.map(chunk,range(jobs)))
    (work/'concat.txt').write_text(''.join(f"file 'segment{i}.mp4'\n" for i in range(jobs)))
    subprocess.run(['ffmpeg','-y','-v','error','-f','concat','-i',str(work/'concat.txt'),'-c','copy',str(work/'visual.mp4')],check=True)

def stage_web(spec, work):
    os.environ['TMP']=os.environ['TEMP']=str(work)
    web=work/'web'
    web.mkdir(exist_ok=True,parents=True)
    for f in (HERE/'assets').glob('*.js'):shutil.copy(f,web)
    shutil.copy(HERE/'assets/BeVietnamPro-Black.ttf',web)
    shutil.copy(HERE.parent/'phim-ke-chuyen-2d-vector/resources/vendor/three.module.min.js',web)
    (web/'index.html').write_text('<meta charset=utf-8><link rel=icon href="data:,"><script type=module src="film.js"></script>')
    data=prepare(spec,work)
    shutil.copy(work/'shots.json',web)
    return data

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('spec',type=Path)
    parser.add_argument('work',type=Path)
    parser.add_argument('--jobs',type=int,default=2,choices=range(1,5))
    parser.add_argument('--name')
    mode=parser.add_mutually_exclusive_group()
    for flag in ['preview-only','video-only','mix-only','studio','library']:
        mode.add_argument('--'+flag,action='store_true')
    args=parser.parse_args()
    work=check_work(args.work)
    data=stage_web(read(args.spec),work)
    if args.library:
        from catalog import build
        build(args.spec,work,data,browser_job)
        return
    if args.preview_only:
        preview(work,data)
        return
    if args.studio:
        from studio import export
        export(work,data,browser_job)
        return
    if not args.mix_only: render(work,data,args.jobs)
    if args.video_only:return
    from soundtrack import mix
    out=mix(work,data)
    check_video(out,(1080,1920),data['seconds'])
    if args.name:
        if Path(args.name).name!=args.name: raise ValueError('Expected a simple title slug')
        name=args.name+'-9x16'
        publish([(out,ROOT/'output'/name/(name+'.mp4'))],work,True)
        if data.get('channel'):
            ch_dir=ROOT/'channel-assets'/data['channel']
            for wav in ch_dir.rglob('loi-thoai/*.wav'):
                wav.unlink(missing_ok=True)

if __name__=='__main__':main()
