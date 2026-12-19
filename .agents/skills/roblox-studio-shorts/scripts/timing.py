"""Map cue phrases to the recorded line, fitting syllable boundaries to audio dips."""
import json
from pathlib import Path
import re
import unicodedata
import subprocess
import numpy as np
import soundfile as sf

def read(path):
    return json.loads(Path(path).read_text(encoding='utf-8-sig'))

def boundaries(words, audio):
    # Vietnamese white-space units are usually syllables. Global dynamic
    # programming fits a monotone path, penalizing very short/long units.
    n = len(audio)//480
    e = np.sqrt(np.mean(audio[:n*480].reshape(n,480)**2,axis=1))
    e = np.convolve(e, [.2,.6,.2], 'same')
    e /= max(.0001, np.percentile(e,80))
    voiced = np.flatnonzero(e > .08)
    if not len(voiced) or n < len(words)*4:
        raise ValueError('Check silent or very short narration')
    lo,hi = max(0,voiced[0]-2), min(n-1,voiced[-1]+2)
    weights = np.array([.73+.08*min(6,len(w.strip('.,!?'))) + .46*bool(re.search('[.,?!]$',w)) for w in words])
    durations = weights * ((hi-lo)/weights.sum())
    dist = np.arange(n)[:,None]-np.arange(n)
    cost = np.full(n,np.inf)
    cost[lo]=0
    trace=[]
    for want in durations:
        score = cost[None,:]+((dist-want)/(.51*want))**2
        score[dist<4]=np.inf
        trace.append(score.argmin(axis=1))
        cost=score.min(axis=1)+np.minimum(e,1.2)*1.55
    times=[hi]
    for ix in trace[::-1]:
        times.append(int(ix[times[-1]]))
    return np.array(times[::-1])*.01

def neutral(value):
    normalized=unicodedata.normalize('NFC',value.lower())
    # Keep character names such as Rô in natural conversation. The channel
    # identifier, handles and old brand are never diegetic text.
    if '@' in normalized or re.search(
        r'(?<!\w)(?:hây[\W_]*hô|hayho|rô[\W_]*tới[\W_]*chơi|rô[\W_]*tóc[\W_]*bạc|rotoichoi|rotocbac)(?!\w)',
        normalized
    ):
        raise ValueError('Remove channel branding from dialogue/signage: '+value)


def prepare(spec,work):
    channel_data={}
    for row in spec['lines']:
        neutral(row['text'])
    if 'channel' in spec:
        import sys
        sys.path.insert(0,str(Path(__file__).resolve().parents[4]/'voice'))
        from channel_assets import resolve
        _, channel, cast=resolve(spec)
        merged_signs={**channel.get('signs',{}), **spec.get('signs',{})}
        for sign in merged_signs.values(): neutral(sign)
        channel_data=dict(cast=cast,signs=merged_signs,channel=channel['id'])
    elif 'cast' in spec or 'signs' in spec:
        for sign in spec.get('signs',{}).values(): neutral(sign)
        channel_data=dict(cast=spec.get('cast'),signs=spec.get('signs',{}))
    voice=read(work/'voice_timeline.json')
    x,sr=sf.read(work/'voice_only.wav',dtype='float32')
    if sr!=48000 or x.ndim!=1:
        raise ValueError('Use voice/speak.py mono 48 kHz')
    seconds=spec.get('seconds',round(len(x)/sr+.26,4))
    ratio=(seconds-.26)/(len(x)/sr)
    if not .86<=ratio<=1.18:
        raise ValueError('Rewrite or adjust speech tempo before fitting to target')
    subprocess.run(['ffmpeg','-y','-v','error','-i',str(work/'voice_only.wav'),'-af',
                    f'atempo={1/ratio},apad,atrim=end={seconds}',str(work/'paced.wav')],check=True)
    result=[]
    for j,(a,b) in enumerate(zip(spec['lines'],voice['lines'],strict=True)):
        if (a['id'],a['text'])!=(b['id'],b['text']):
            raise ValueError('Voice and storyboard differ at '+a['id'])
        if 'channel' in spec and (b.get('voice_id')!=a['voice_id'] or b.get('tone')!=a['tone']):
            raise ValueError("Stale voice or tone at "+a['id'])
        words=a['text'].split()
        t=boundaries(words,x[round(b['start']*sr):round(b['end']*sr)])
        stamps=np.round((b['start']+t)*ratio,4).tolist()
        cue=a.get('cue','')
        idx=len(a['text'][:a['text'].index(cue)].split()) if cue else 0
        if cue and ' '.join(words[idx:])[:len(cue)]!=cue:
            raise ValueError('Cue must start on a word')
        if 'cueOffset' in a:
            # Seconds relative to the original dry line, before tempo fitting.
            offset=float(a['cueOffset'])
            if not cue or not 0 <= offset < b['end']-b['start']:
                raise ValueError('Invalid cueOffset at '+a['id'])
            fixed=round((b['start']+offset)*ratio,4)
            if (idx and fixed<=stamps[idx-1]) or fixed>=stamps[idx+1]:
                raise ValueError('cueOffset crosses another syllable at '+a['id'])
            stamps[idx]=fixed
        captions=[]
        i=0
        while i<len(words):
            k=i+1
            while k<len(words) and k!=idx and k-i<3 and not words[k-1].endswith(('.','?','!',',')):
                if len(' '.join(words[i:k+1]))>17: break
                k+=1
            captions.append([stamps[i], ' '.join(words[i:k]).strip('.,!?'),i==idx and bool(idx)])
            i=k
        if a.get('speaker'):
            # Open the mouth only on voiced intervals in this speaker's line.
            clip=x[round(b['start']*sr):round(b['end']*sr)]
            windows=clip[:len(clip)//960*960].reshape(-1,960)
            rms=np.sqrt(np.mean(windows**2,axis=1))
            a['mouth']=(rms>max(.008,np.quantile(rms,.55))).astype(int).tolist()
            a['mouthStep']=.02*ratio
        result.append(dict(a,start=round(b['start']*ratio,4),end=round(b['end']*ratio,4),
                           captions=captions,hit=stamps[idx],index=j))
    data=dict(lines=result,seconds=seconds,title=spec['title'],**channel_data)
    (work/'shots.json').write_text(json.dumps(data,ensure_ascii=False),encoding='utf8')
    print(len(result),'lines,',sum(1+bool(l.get('cue')) for l in result),'shots, tempo',round(1/ratio,4))
    return data
