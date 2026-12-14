"""Record just a Studio Play performance. No keyboard, mouse or desktop recording."""
import argparse
import json
import subprocess
import time
from pathlib import Path
import cv2 as cv
import numpy as np
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[4]/'scripts'))
from video_qc import check_work

def marker(f,cal):
    x,y,step=cal
    # Three slate colours surround the film gate. Reject frames while Studio reloads.
    if f[y,x,2]<200 or f[y,x,1]>50 or f[y,x,0]<120: return None
    if f[round(y+step*17),x,1]<200: return None
    return sum(1<<(i-1) for i in range(1,17) if f[round(y+step*i),x,1]>127)

def gate(f):
    def candidates(lo,hi):
        return [list(map(int,r[:4])) for r in cv.connectedComponentsWithStats(cv.inRange(f[:,:,:3],lo,hi))[2][1:] if r[4]>90]
    pink=candidates((160,0,230),(210,22,255))
    cyan=candidates((165,230,0),(230,255,22))
    for x,y,w,h in pink:
        for i,j,u,v in cyan:
            if abs(x-i)>3 or j-y<200:continue
            for a,b,_,_ in cyan:
                if a-x<700 or abs(b-y)>3:continue
                scale=(j-y)/306
                left=round(x+26*scale)
                width=round((a-left-8*scale)/2)*2
                height=round(width*9/32)*2
                if left+width>f.shape[1] or y+height>f.shape[0]:continue
                return (x+w//2,y+h//2,(j-y)/17),(left,y,width,height)
    return None

def main():
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('work',type=Path)
    cli.add_argument('hwnd',type=int)
    cli.add_argument('mode',choices=['proof','film'])
    cli.add_argument('--region',nargs=4,type=int,default=[364,272,1320,760])
    cli.add_argument('--take',default='take')
    args=cli.parse_args()
    work=check_work(args.work)
    proof=args.mode=='proof'
    data=json.loads((work/'timing.json').read_text(encoding='utf8'))
    count=len(data['starts']) if proof else int(data['seconds']*30)
    folder=work/args.take
    if folder.parent.resolve()!=work.resolve(): raise ValueError('Bad take name')
    folder.mkdir(exist_ok=False)
    x,y,width,height=args.region
    cmd=['ffmpeg','-v','error','-filter_complex',f'gfxcapture=hwnd={args.hwnd}:capture_cursor=0:max_framerate=60,hwdownload,format=bgra,crop={width}:{height}:{x}:{y}',
         '-fps_mode','passthrough','-pix_fmt','bgra','-f','rawvideo','pipe:1']
    size=width*height*4
    cal=None
    start=time.monotonic()
    deadline=start+80
    seen=set()
    last=0
    print("Waiting for slate",flush=True)
    with subprocess.Popen(cmd,stdout=subprocess.PIPE,bufsize=size*2) as rec:
        try:
            while time.monotonic()<deadline:
                raw=rec.stdout.read(size)
                if len(raw)!=size:break
                frame=np.frombuffer(raw,np.uint8).reshape(height,width,4)
                if cal is None:
                    g=gate(frame)
                    if g is None:continue
                    cal,(left,top,w,h)=g
                    print('Studio gate',left,top,w,h,flush=True)
                k=marker(frame,cal)
                if not k:continue
                if k==65535:
                    if last:break
                    continue
                if not last and k>3: continue
                if k<=last or k>count:continue
                if not last:deadline=time.monotonic()+(count*.32 if proof else count/30)+27
                last=k
                img=cv.rotate(frame[top:top+h,left:left+w],cv.ROTATE_90_COUNTERCLOCKWISE)
                if not cv.imwrite(str(folder/f'{k:05}.jpg'),img,[cv.IMWRITE_JPEG_QUALITY,97]):raise IOError(folder)
                seen.add(k)
                if k%300==0 or k==1:print('Frame',k,'of',count,flush=True)
                if k==count:break
        finally:
            rec.terminate()
            rec.wait()
    missing=sorted(set(range(1,count+1))-seen)
    print('Recorded',len(seen),'of',count,'missing',missing[:20])
    if proof and seen:
        sheet=np.zeros((320*((count+6)//7),1260,3),np.uint8)
        for k in seen:
            j,i=divmod(k-1,7)
            sheet[j*320:j*320+320,i*180:i*180+180]=cv.resize(cv.imread(str(folder/f'{k:05}.jpg')),(180,320),interpolation=cv.INTER_AREA)
        cv.imwrite(str(folder/'board.jpg'),sheet)
    if last!=count:raise RuntimeError('Interrupted recording')
if __name__=='__main__':main()
