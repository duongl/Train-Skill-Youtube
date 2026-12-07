#!/usr/bin/env python3
"""Generate clean narration stem (voice_only.wav) + 30fps lip-sync RMS envelope (voice_timeline.json)
using k2-fsa/OmniVoice.

Strictly outputs ONLY clean speech (NO SFX, NO BGM) so character mouth visemes sync 100% accurately
to narration syllables and SFX/BGM remain independently controllable stems.

Input script.json format:
[
  {"id": "L001", "text": "Phải giết bao nhiêu vị thần mới đủ xoa dịu một nỗi hận?", "pauseAfter": 0.35},
  {"id": "L002", "text": "Với Kratos, câu trả lời là: giết tất cả.", "pauseAfter": 1.4}
]
"""

from __future__ import annotations

import argparse
import json
import os
import subprocess
import sys

import numpy as np
import soundfile as sf


def compute_rms_30fps(samples: np.ndarray, sr: int, fps: int = 30) -> list[float]:
    hop = max(1, int(round(sr / fps)))
    n_frames = max(1, int(np.ceil(len(samples) / hop)))
    env: list[float] = []
    for i in range(n_frames):
        seg = samples[i * hop : (i + 1) * hop]
        rms = float(np.sqrt(np.mean(seg * seg))) if len(seg) else 0.0
        env.append(rms)
    peak = max(env) if env else 1.0
    if peak < 1e-6:
        peak = 1.0
    return [round(min(1.0, v / peak), 3) for v in env]


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--script", required=True, help="Path to script.json")
    ap.add_argument("--out-dir", required=True, help="Temp output directory (e.g. _work_tmp/<Ten-Phim>)")
    ap.add_argument("--ref-audio", default=None, help="Path to your 3-10s clean reference WAV for voice cloning")
    ap.add_argument("--ref-text", default=None, help="Exact transcript of --ref-audio")
    ap.add_argument("--voice-prompt-cache", default=None, help="Optional .pt path to cache/reuse encoded voice prompt")
    ap.add_argument("--instruct", default=None, help="Optional OmniVoice Voice Design prompt (e.g. 'male, low pitch')")
    ap.add_argument("--speed", type=float, default=1.08, help="Narration speed factor (default 1.08 for crisp storytelling)")
    ap.add_argument("--num-step", type=int, default=24, help="OmniVoice diffusion steps (16-32)")
    ap.add_argument("--device", default="auto", help="cuda:0 | cpu | auto")
    args = ap.parse_args()

    import torch
    from omnivoice import OmniVoice, VoiceClonePrompt

    device = ("cuda:0" if torch.cuda.is_available() else "cpu") if args.device == "auto" else args.device
    dtype = torch.float16 if device.startswith("cuda") else torch.float32

    os.makedirs(args.out_dir, exist_ok=True)
    with open(args.script, encoding="utf-8-sig") as f:
        lines = json.load(f)

    print(f"Loading OmniVoice on {device} ({dtype}) ...")
    model = OmniVoice.from_pretrained("k2-fsa/OmniVoice", device_map=device, dtype=dtype)

    clone_prompt = None
    if args.voice_prompt_cache and os.path.isfile(args.voice_prompt_cache):
        print(f"Loading cached VoiceClonePrompt from {args.voice_prompt_cache}")
        clone_prompt = VoiceClonePrompt.load(args.voice_prompt_cache)
    elif args.ref_audio:
        print(f"Encoding reference voice from {args.ref_audio} ...")
        kwargs = {"ref_audio": args.ref_audio}
        if args.ref_text:
            kwargs["ref_text"] = args.ref_text
        clone_prompt = model.create_voice_clone_prompt(**kwargs)
        if args.voice_prompt_cache:
            clone_prompt.save(args.voice_prompt_cache)
            print(f"Saved reusable VoiceClonePrompt -> {args.voice_prompt_cache}")

    sr = 24000
    full_chunks: list[np.ndarray] = []
    timeline_lines: list[dict] = []
    cursor = 0.0

    for idx, item in enumerate(lines, 1):
        lid = item.get("id", f"L{idx:03d}")
        text = item["text"].strip()
        pause_after = float(item.get("pauseAfter", 0.20))

        gen_kwargs = {
            "text": text,
            "speed": args.speed,
            "num_step": args.num_step,
        }
        if clone_prompt is not None:
            gen_kwargs["voice_clone_prompt"] = clone_prompt
        elif args.instruct:
            gen_kwargs["instruct"] = args.instruct

        wav_list = model.generate(**gen_kwargs)
        wav = np.asarray(wav_list[0], dtype=np.float32).flatten()

        # Trim tiny leading/trailing digital silence so timing stays punchy
        abs_w = np.abs(wav)
        nz = np.where(abs_w > 0.008)[0]
        if len(nz) > 0:
            s_i = max(0, int(nz[0]) - int(0.02 * sr))
            e_i = min(len(wav), int(nz[-1]) + int(0.03 * sr))
            wav = wav[s_i:e_i]

        dur = len(wav) / sr
        full_chunks.append(wav)
        if pause_after > 0:
            full_chunks.append(np.zeros(int(round(pause_after * sr)), dtype=np.float32))

        timeline_lines.append(
            {
                "id": lid,
                "text": text,
                "start": round(cursor, 3),
                "end": round(cursor + dur, 3),
                "duration": round(dur, 3),
                "pauseAfter": round(pause_after, 3),
            }
        )
        cursor += dur + pause_after
        print(f"[{idx}/{len(lines)}] {lid}: {dur:.2f}s (+{pause_after:.2f}s pause)")

    full_audio = np.concatenate(full_chunks) if full_chunks else np.zeros(sr, dtype=np.float32)
    raw_wav = os.path.join(args.out_dir, "voice_raw.wav")
    voice_only = os.path.join(args.out_dir, "voice_only.wav")
    sf.write(raw_wav, full_audio, sr)

    # Apply broadcast voice polish (warmth + tight compression, ZERO SFX)
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-i",
            raw_wav,
            "-af",
            "highpass=f=75,equalizer=f=150:width_type=h:width=120:g=2.5,"
            "equalizer=f=3500:width_type=h:width=1200:g=2.0,"
            "acompressor=threshold=-18dB:ratio=3.2:attack=8:release=110,"
            "loudnorm=I=-15:TP=-1.5:LRA=4",
            "-ar",
            "48000",
            "-ac",
            "1",
            voice_only,
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    os.remove(raw_wav)

    # Compute 30fps normalized amplitude envelope for accurate viseme lip-sync
    polished, sr_pol = sf.read(voice_only, dtype="float32")
    rms_30fps = compute_rms_30fps(polished, sr_pol, fps=30)

    out_timeline = {
        "fps": 30,
        "totalDuration": round(len(polished) / sr_pol, 3),
        "voiceFile": os.path.abspath(voice_only),
        "lines": timeline_lines,
        "lipSyncRms30fps": rms_30fps,
    }
    tl_path = os.path.join(args.out_dir, "voice_timeline.json")
    with open(tl_path, "w", encoding="utf-8") as f:
        json.dump(out_timeline, f, ensure_ascii=False, indent=2)

    print(f"OK: Clean voice stem -> {voice_only} ({out_timeline['totalDuration']:.2f}s)")
    print(f"OK: Lip-sync timeline -> {tl_path} ({len(rms_30fps)} frames)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
