"""Mix an original mood motif from a prepared Three.js shots.json."""
import argparse
import json
from pathlib import Path
import sys
import numpy as np
import soundfile as sf

SKILL = Path(__file__).resolve().parents[1]
ROOT = SKILL.parents[2]
sys.path[:0] = [str(SKILL.parent / 'roblox-studio-shorts' / 'scripts'), str(ROOT / 'scripts')]
from soundtrack import note, SR, foley_track, encode_mix
from video_qc import check_video, check_work

MOODS = {'curious': (62, 65, 69), 'playful': (69, 74, 77), 'tense': (50, 53, 57),
         'reveal': (), 'sad': (69, 65, 62), 'warm': (65, 69, 74)}

def events(lines, seconds):
    out = []
    for line in lines:
        mood = line.get('mood')
        if not mood:
            continue
        if mood not in MOODS:
            raise ValueError(f"Unknown mood: {mood}")
        start, hit, end = (float(line[k]) for k in ('start','hit','end'))
        if not 0 <= start <= hit <= end <= seconds:
            raise ValueError(f"Invalid timing: {line['id']}")
        if out and out[-1][2] == mood:
            continue
        t = start if not out else (max(start, hit - .30) if mood == 'reveal' else hit)
        if out and t <= out[-1][1]:
            raise ValueError('Mood cues must be strictly ordered')
        out.append((line['id'], t, mood, hit))
    if not out:
        raise ValueError('No mood cues; add mood to storyboard lines before rendering')
    return out

def compose(work, data):
    seconds = data['seconds']
    n = round(seconds * SR)
    voice, sr = sf.read(work / 'paced.wav', dtype='float32')
    if sr != SR or voice.ndim != 1 or abs(len(voice) - n) > 2:
        raise ValueError('Expected mono 48 kHz paced.wav matching video duration')
    voice = np.pad(voice, (0, max(0, n-len(voice))))[:n]
    bg, foley = np.zeros(n, 'float32'), foley_track(data)
    cues = events(data['lines'], seconds)
    for i, (_, begin, mood, hit) in enumerate(cues):
        end = cues[i+1][1] if i+1 < len(cues) else seconds
        if mood == 'reveal':
            # Let the visible object's Foley carry the reveal.
            continue
        pitches = MOODS[mood]
        # Use the same three-note rhythm in all moods, with different voicing and density.
        # Don't let a short intervening cue leak an older bed into a reveal.
        tail = cues[i+2][1] if i+2<len(cues) else seconds
        silence_next=i+1<len(cues) and cues[i+1][2]=='reveal'
        # Stop at the exact PCM sample even when the float time rounds upward.
        stop=end if silence_next else min(tail,end+.48)
        a,b = round(begin*SR), min(n,round(stop*SR))
        track = np.zeros(b-a, 'float32')
        step = {'curious':1.76, 'playful':1.36, 'tense':2.04, 'sad':2.84, 'warm':2.20}[mood]
        for bar,t0 in enumerate(np.arange(0, end-begin, step)):
            # Keep the contour but answer every other bar with a different cadence.
            turn = (0,-2,0,3)[bar % 4]
            # Low sustained fifths bind the short notes into a continuous bed.
            for interval in (0,7):
                root=pitches[0]+turn-(0 if mood=='tense' else 12)
                note(track,t0,root+interval,.016,step+0.22,'flute')
                note(track,t0+step*.52,root+interval,.011,step*.65,'flute')
            for j, pitch in enumerate(pitches):
                onset = (0,.27,.70)[j] * step/1.76
                note(track,t0+onset,pitch+turn,.026 if mood in ('tense','sad') else .038,
                     .92 if mood in ('warm','sad') else .54,
                     'wood' if mood in ('curious','playful') else 'flute')
            if mood=='playful':
                for beat in (.5,.75):
                    note(track,t0+beat*step,57+turn,.023,.22,bend=-.08)
            elif mood != 'curious':
                note(track, t0, pitches[0]+turn-12, .034, min(step, 1.85), 'flute')
            if mood=='tense':
                note(track,t0+step/2,38+turn,.033,.56)
            elif mood=='warm':
                note(track,t0+.7,pitches[0]+turn,.021,1.32,'flute')
            elif mood=='curious' and bar%2==0:
                note(track,t0+1.14,81+turn,.013,.45)
        if b <= a: continue
        t = np.arange(b-a)/SR+begin
        enter = np.clip((t-begin)/(.32 if mood!='curious' else .13),0,1)
        if silence_next:
            leave = np.clip((end-t)/.18,0,1)
        elif i+1 == len(cues):
            leave = np.clip((end-t)/.65,0,1)
        else:
            leave = np.clip((end+.48-t)/.48,0,1)
        if b<n and i+2<len(cues) and tail<end+.48:
            leave*=np.clip((tail-t)/.05,0,1)
        bg[a:b] += (track*enter*leave).astype('float32')
    # Envelope under dialogue, measurable against a separate voice track.
    win = 480
    env = np.sqrt(np.mean(voice[:n//win*win].reshape(-1,win)**2, axis=1))
    smooth = np.convolve(np.pad(env,8,mode='edge'), np.ones(17)/17, 'valid')
    # Avoid whole-episode float64 time arrays on longer Shorts.
    gain = 1 - .54*np.clip(smooth/.10,0,1)
    for a in range(0,n,SR):
        b=min(n,a+SR)
        bg[a:b]*=np.interp(np.arange(a,b)/win,np.arange(len(gain)),gain)
    sf.write(work/'mood_bgm.wav', bg, SR, subtype='FLOAT')
    sf.write(work/'mood_foley.wav', foley, SR, subtype='FLOAT')
    sf.write(work/'mood_mix.wav', voice+bg+foley, SR, subtype='FLOAT')
    for id,t,mood,hit in cues:
        print(f'{id}: {mood:7} {t:.3f}s (line cue {hit:.3f}s)')
    return work/'mood_mix.wav'

def master(work, seconds, src):
    out=encode_mix(work,seconds,src,'training.mp4')
    check_video(out,(1080,1920),seconds)
    return out

if __name__ == '__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('work', type=Path)
    work=check_work(p.parse_args().work)
    data=json.loads((work/'shots.json').read_text(encoding='utf-8'))
    master(work,data['seconds'],compose(work,data))
