"""Original eight-bar loop plus cue-driven Foley. Leave dialogue separate."""
import json
import subprocess
import numpy as np
from scipy.signal import butter,sosfilt
import soundfile as sf
SR=48000

def note(dst,start,midi,vol,length,style='wood',bend=0):
    pos=round(start*SR)
    if pos<0 or pos>=len(dst):return
    samples=dst[pos:pos+round(length*SR)]
    t=np.arange(len(samples))/SR
    hz=440*2**((midi-69)/12)
    phase=2*np.pi*hz*(t+bend*t*t/length/2)+.027*np.sin(t*34)
    env=np.minimum(1,(len(t)-np.arange(len(t)))/800)
    if style=='flute':
        env*=np.minimum(1,t*32)*np.exp(-1.45*t)
        wave=np.sin(phase)+.19*np.sin(2*phase)+.046*np.sin(3*phase)
    else:
        env*=np.minimum(t*360,1)*np.exp(-5.8*t/length)
        wave=np.sin(phase)+.38*np.sin(phase*2.008)*np.exp(-8*t)+.15*np.sin(phase*3.98)*np.exp(-16*t)
    samples+=wave*env*vol

def score(seconds):
    # 8 bars in 6/8. Render a second pass so reverb overlaps the loop seam.
    step=.4
    period=round(step*48*SR)
    buf=np.zeros(period*2,dtype='float32')
    bars=[(50,57,[74,77,81,79]),(46,53,[77,74,72,69]),
          (43,50,[70,74,79,77]),(45,52,[76,73,69,None]),
          (50,57,[74,77,81,84]),(48,55,[83,79,76,74]),
          (46,53,[77,74,70,67]),(45,52,[69,73,76,None])]
    for k,(bass,fifth,notes) in enumerate(bars*2):
        base=k*6*step
        note(buf,base,bass,.042,1.43)
        note(buf,base+3*step,fifth,.03,1.22)
        for offset,pitch in zip([0,1,2,3.5],notes):
            if pitch:
                note(buf,base+offset*step,pitch,.031,.74 if offset<3 else .85,
                     'wood' if offset in (1,2) else 'flute')
        for offset in [1.5,4.5]:
            note(buf,base+offset*step,fifth+12,.018,.69)
    for d,g in [(.137,.17),(.247,.12),(.327,.08)]:
        shift=int(d*SR)
        buf[shift:]+=g*buf[:-shift]
    return np.resize(buf[period:],round(seconds*SR))

def foley_track(data):
    effects=np.zeros(round(data['seconds']*SR),dtype='float32')
    rng=np.random.default_rng(12)
    def swish(t,length,gain,low,high):
        start=round(max(t,0)*SR)
        dest=effects[start:start+int(length*SR)]
        if not len(dest):return
        wave=sosfilt(butter(2,[low,high],'bandpass',fs=SR,output='sos'),rng.normal(size=len(dest)))
        dest+=wave*gain*np.hanning(len(dest))
    for l in data['lines']:
        start,h=l['start'],l['hit']
        prop=l['prop']
        if l.get('sfx')=='none':continue
        if l.get('lamp')=='ignite' or l.get('sfx')=='click':
            note(effects,h,76,.055,.095,bend=-.09)
            swish(h,.045,.11,720,3900)
        if l.get('train')=='depart':
            swish(h,min(2.3,l['end']-h),.13,85,620)
            for pitch in (59,66):note(effects,h+.08,pitch,.024,.71,'flute',-.05)
        if l.get('action') in ('run','sprint','chase','walk') or l.get('leadAction')=='walk':
            stop=h if l.get('afterActor') or l.get('afterAction') else l['end']
            step=.47 if 'walk' in (l.get('action'),l.get('leadAction')) else .315
            for t in np.arange(start,stop-.13,step):
                note(effects,t,41,.072,.19,bend=-.38)
                swish(t,.082,.063,190,1400)
        if l.get('tone')=='suspense' and not l.get('train') and l.get('mood')!='reveal':swish(h-.26,.32,.041,190,1350)
        if prop=='clock':
            for t in np.arange(start if l.get('fx')=='freeze' else h,h if l.get('fx')=='freeze' else l['end'],.46):
                note(effects,t,76,.04,.084)
                note(effects,t,66,.053,.126)
        if prop=='phone' or l.get('before')=='phone':
            for dt,n in [(0,77),(.12,81)]:note(effects,start+dt,n,.044,.37)
        if prop=='bus':
            for n in (52,56):note(effects,start+.08,n,.046,.31,'flute')
            swish(start,.94,.098,75,485)
        if prop=='box':note(effects,h,54,.068,.34,bend=-.18)
        if prop in ('key','crumbs','glow') or l.get('fx')=='open':
            for j,n in enumerate([81,88,93]):
                note(effects,h+.086*j,n,.049,.77)
        if l.get('fx')=='reverse':swish(h,.38,.083,400,2400)
    return effects

def compose(work,data):
    voice,sr=sf.read(work/'paced.wav',dtype='float32')
    assert sr==SR
    music=score(data['seconds'])+foley_track(data)
    music[:2400]*=np.linspace(0,1,2400)
    music[-48000:]*=np.linspace(1,0,48000)
    sf.write(work/'mix.wav',voice+music,SR,subtype='FLOAT')

def mix(work,data):
    compose(work,data)
    return encode_mix(work,data['seconds'],work/'mix.wav')

def encode_mix(work,seconds,source,filename='candidate.mp4'):
    src=str(source)
    loud='loudnorm=I=-14:TP=-2.1:LRA=6'
    cmd=['ffmpeg','-hide_banner','-nostats','-i',src,'-af',loud+':print_format=json','-f','null','-']
    raw=subprocess.run(cmd,stderr=subprocess.PIPE,check=True).stderr.decode(errors='replace')
    m=json.loads(raw[raw.rfind('{'):raw.rfind('}')+1])
    adj=''.join(':measured_'+k+'='+m['input_'+k] for k in ['i','tp','lra','thresh'])
    # Dynamic mode can miss the target when peaks rule out linear gain.
    # Use the measured residual with a headroom reserve for AAC.
    correction=0.0
    if float(m['input_tp'])-14-float(m['input_i'])>-2.1:
        correction=np.clip(float(m['target_offset'])*1.20,-1.4,1.4)
    af=(loud+adj+':linear=true:offset='+m['target_offset']+
        f',aresample=48000,volume={correction:.4f}dB,alimiter=limit=0.765:level=false:latency=true,apad')
    out=work/filename
    subprocess.run(['ffmpeg','-v','error','-y','-i',str(work/'visual.mp4'),'-i',src,
        '-map','0:v','-map','1:a','-c:v','copy','-bsf:v',
        'h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1',
        '-af',af,'-c:a','aac','-b:a','192k','-t',str(seconds),
        '-movflags','+faststart',str(out)],check=True)
    return out
