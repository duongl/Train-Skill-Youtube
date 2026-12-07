#!/usr/bin/env python3
"""Default official narration generator for phim-ke-chuyen-2d-vector.

Uses Microsoft Neural Vietnamese Male voice (`vi-VN-NamMinhNeural`) via `edge-tts`
with concurrent chunk synthesis, broadcast warmth EQ + tight compression, and
strictly outputs a 100% clean voice-only stem (ZERO SFX) + 30fps lip-sync RMS envelope.

Input script.json format:
[
  {"id": "L001", "scene": "hook_q", "expr": "calm", "text": "...", "pauseAfter": 0.35}
]
"""

from __future__ import annotations

import argparse
import asyncio
import json
import os
import subprocess
import numpy as np
import soundfile as sf
import edge_tts

SR = 48000
DEFAULT_VOICE = "vi-VN-NamMinhNeural"
DEFAULT_RATE = "+8%"


async def synth_all(lines: list[dict], chunks_dir: str, voice: str, rate: str) -> None:
    sem = asyncio.Semaphore(2)

    async def one(item: dict) -> None:
        mp3 = os.path.join(chunks_dir, f"{item['id']}.mp3")
        async with sem:
            for attempt in range(4):
                try:
                    comm = edge_tts.Communicate(item["text"], voice=voice, rate=rate)
                    await comm.save(mp3)
                    return
                except Exception:
                    if attempt == 3:
                        raise
                    await asyncio.sleep(0.6 * (attempt + 1))

    await asyncio.gather(*(one(it) for it in lines))


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--script", required=True, help="Path to script.json")
    ap.add_argument("--out-dir", required=True, help="Temp work folder (e.g. _work_tmp/<Ten-Phim>)")
    ap.add_argument("--voice", default=DEFAULT_VOICE, help=f"edge-tts voice ID (default: {DEFAULT_VOICE})")
    ap.add_argument("--rate", default=DEFAULT_RATE, help=f"Speaking rate (default: {DEFAULT_RATE})")
    args = ap.parse_args()

    os.makedirs(args.out_dir, exist_ok=True)
    chunks_dir = os.path.join(args.out_dir, "voice_chunks")
    os.makedirs(chunks_dir, exist_ok=True)

    with open(args.script, encoding="utf-8-sig") as f:
        lines = json.load(f)

    asyncio.run(synth_all(lines, chunks_dir, args.voice, args.rate))

    full_pcm: list[np.ndarray] = []
    tl_lines: list[dict] = []
    cursor = 0.0

    for idx, item in enumerate(lines, 1):
        lid = item.get("id", f"L{idx:03d}")
        mp3 = os.path.join(chunks_dir, f"{lid}.mp3")
        wav = os.path.join(chunks_dir, f"{lid}.wav")
        subprocess.run(
            ["ffmpeg", "-y", "-i", mp3, "-ar", str(SR), "-ac", "1", wav],
            check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
        )
        data, _ = sf.read(wav, dtype="float32")
        nz = np.where(np.abs(data) > 0.01)[0]
        if len(nz) > 0:
            data = data[max(0, int(nz[0]) - int(0.02 * SR)) : min(len(data), int(nz[-1]) + int(0.04 * SR))]
        dur = len(data) / SR
        pause = float(item.get("pauseAfter", 0.25))
        full_pcm.append(data)
        if pause > 0:
            full_pcm.append(np.zeros(int(round(pause * SR)), dtype=np.float32))
        tl_lines.append({
            "id": lid,
            "scene": item.get("scene", f"s{idx:02d}"),
            "expr": item.get("expr", "calm"),
            "text": item["text"],
            "start": round(cursor, 3),
            "end": round(cursor + dur, 3),
            "duration": round(dur, 3),
            "pauseAfter": round(pause, 3),
        })
        cursor += dur + pause

    raw_wav = os.path.join(args.out_dir, "voice_raw.wav")
    voice_only = os.path.join(args.out_dir, "voice_only.wav")
    sf.write(raw_wav, np.concatenate(full_pcm), SR)

    # Official broadcast voice polish (warm bass + crisp diction + tight LRA, ZERO SFX)
    subprocess.run(
        [
            "ffmpeg", "-y", "-i", raw_wav,
            "-af",
            "highpass=f=75,equalizer=f=145:width_type=h:width=120:g=2.5,"
            "equalizer=f=3400:width_type=h:width=1200:g=2.0,"
            "acompressor=threshold=-18dB:ratio=3.2:attack=8:release=110,"
            "loudnorm=I=-15:TP=-1.5:LRA=4",
            "-ar", str(SR), "-ac", "1", voice_only,
        ],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    os.remove(raw_wav)

    pol, sr_p = sf.read(voice_only, dtype="float32")
    hop = int(round(sr_p / 30))
    n_frames = int(np.ceil(len(pol) / hop))
    rms = [
        float(np.sqrt(np.mean(pol[i * hop : (i + 1) * hop] ** 2))) if len(pol[i * hop : (i + 1) * hop]) else 0.0
        for i in range(n_frames)
    ]
    pk = max(rms) or 1.0
    rms_norm = [round(min(1.0, v / pk), 3) for v in rms]

    out_tl = {
        "fps": 30,
        "voiceEngine": "edge-tts",
        "voiceId": args.voice,
        "rate": args.rate,
        "totalDuration": round(len(pol) / sr_p, 3),
        "voiceFile": os.path.abspath(voice_only),
        "lines": tl_lines,
        "lipSyncRms30fps": rms_norm,
    }
    tl_path = os.path.join(args.out_dir, "voice_timeline.json")
    with open(tl_path, "w", encoding="utf-8") as f:
        json.dump(out_tl, f, ensure_ascii=False, indent=2)

    print(f"OK: {args.voice} ({args.rate}) -> {voice_only} ({out_tl['totalDuration']:.2f}s, {n_frames} frames)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
