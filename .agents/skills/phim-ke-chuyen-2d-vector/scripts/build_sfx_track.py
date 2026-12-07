#!/usr/bin/env python3
"""Build warm, cinema-grade, zero-harshness SFX track (`sfx_track.wav`) for phim-ke-chuyen-2d-vector.

Priority order for every SFX cue:
1. Real recorded Foley/CC0 audio files in `assets/sfx/<name>.wav` (or `.mp3`) if present.
2. Warm, velvet-filtered fallback synthesis using ONLY low-passed noise, warm sub-thuds (< 450Hz),
   and gentle airy swells (< 700Hz) — STRICTLY NO harsh 1kHz-3.5kHz sine tones!

Finally runs the mandatory FFmpeg Anti-Harshness chain (`lowpass=4800`, `-5.5dB` cut at `2.4kHz`,
`-3.5dB` cut at `1.2kHz`, soft compressor & `-6dB` peak limiter) so SFX NEVER pierce ears.

Input cues.json format:
{
  "totalDuration": 56.23,
  "cues": [
    {"time": 4.9, "type": "sub_boom", "gain": 0.65},
    {"time": 37.5, "type": "impact_thud", "gain": 0.70},
    {"time": 44.1, "type": "dawn_swell", "gain": 0.45}
  ]
}
"""

from __future__ import annotations

import argparse
import json
import os
import subprocess
import numpy as np
import soundfile as sf

SR = 48000
DEFAULT_ASSETS_DIR = r"C:\Users\ASUS\Downloads\Train Skill Youtube\assets\sfx"


def lowpass_1pole(x: np.ndarray, cutoff_hz: float) -> np.ndarray:
    """Smooth 1-pole lowpass filter (zero ringing, warm analog rolloff)."""
    rc = 1.0 / (2.0 * np.pi * cutoff_hz)
    dt = 1.0 / SR
    alpha = dt / (rc + dt)
    out = np.empty_like(x, dtype=np.float32)
    y = 0.0
    for i in range(len(x)):
        y += alpha * (float(x[i]) - y)
        out[i] = y
    return out


def warm_noise(dur: float, cutoff_hz: float, seed: int = 1) -> np.ndarray:
    rng = np.random.default_rng(seed)
    n = int(SR * dur)
    raw = rng.normal(0.0, 1.0, n).astype(np.float32)
    # 2-pass lowpass for silky brown/velvet noise with zero metallic grit
    f = lowpass_1pole(lowpass_1pole(raw, cutoff_hz), cutoff_hz)
    pk = float(np.max(np.abs(f))) or 1.0
    return (f / pk).astype(np.float32)


def synth_sub_boom(dur: float = 1.3) -> np.ndarray:
    """Deep cinematic chest-thump boom (90Hz -> 34Hz, warm & round)."""
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    freq = 86.0 * (32.0 / 86.0) ** (t / dur)
    phase = 2 * np.pi * np.cumsum(freq) / SR
    env = np.exp(-3.2 * t) * (1.0 - np.exp(-65.0 * t))
    air = warm_noise(dur, 260.0, seed=11) * np.exp(-4.5 * t) * 0.25
    return (np.sin(phase) * env * 0.80 + air).astype(np.float32)


def synth_whoosh_soft(dur: float = 0.65) -> np.ndarray:
    """Silky airy wind/weapon whoosh (filtered noise only, zero shrill tone)."""
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    env = (np.sin(np.pi * t / dur) ** 1.8)
    bed = warm_noise(dur, 520.0, seed=22)
    sub = warm_noise(dur, 180.0, seed=23) * 0.6
    return ((bed * 0.55 + sub * 0.45) * env * 0.65).astype(np.float32)


def synth_impact_thud(dur: float = 0.95) -> np.ndarray:
    """Heavy cinema impact (deep bass punch + warm crunch < 650Hz, ZERO piercing 1-3kHz rings!)."""
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    punch = synth_sub_boom(dur) * 0.85
    crunch = warm_noise(dur, 620.0, seed=33) * np.exp(-11.0 * t) * 0.60
    body_hit = np.sin(2 * np.pi * 140.0 * t) * np.exp(-16.0 * t) * 0.35
    return np.clip(punch + crunch + body_hit, -0.95, 0.95).astype(np.float32)


def synth_monster_low(dur: float = 2.2) -> np.ndarray:
    """Deep ominous beast rumble (45-75Hz + filtered low breath, zero harshness)."""
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    env = np.sin(np.pi * t / dur) ** 1.4
    rumble = np.sin(2 * np.pi * (54.0 + 9.0 * np.sin(2 * np.pi * 1.6 * t)) * t)
    breath = warm_noise(dur, 280.0, seed=44)
    return ((rumble * 0.45 + breath * 0.55) * env * 0.58).astype(np.float32)


def synth_dawn_swell(dur: float = 2.8) -> np.ndarray:
    """Warm velvety sunrise/dissolve air swell (< 520Hz warm chord + soft breeze, ZERO piercing chimes!)."""
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    env = (np.sin(np.pi * t / dur) ** 1.6)
    # Warm low-mid major triad (D3=146.8, A3=220, D4=293.7, F#4=370) — soft & soothing!
    pad = (
        0.42 * np.sin(2 * np.pi * 146.83 * t)
        + 0.30 * np.sin(2 * np.pi * 220.00 * t)
        + 0.18 * np.sin(2 * np.pi * 293.66 * t)
        + 0.10 * np.sin(2 * np.pi * 369.99 * t)
    )
    breeze = warm_noise(dur, 480.0, seed=55) * 0.22
    return ((pad * 0.45 + breeze) * env * 0.55).astype(np.float32)


FALLBACK_MAP = {
    "sub_boom": synth_sub_boom,
    "whoosh_soft": synth_whoosh_soft,
    "impact_thud": synth_impact_thud,
    "monster_low": synth_monster_low,
    "dawn_swell": synth_dawn_swell,
}


def load_real_or_fallback(sfx_type: str, assets_dir: str) -> np.ndarray:
    for ext in (".wav", ".mp3", ".ogg", ".flac"):
        cand = os.path.join(assets_dir, f"{sfx_type}{ext}")
        if os.path.isfile(cand):
            tmp_wav = cand + ".tmp48k.wav"
            subprocess.run(
                ["ffmpeg", "-y", "-i", cand, "-ar", str(SR), "-ac", "1", tmp_wav],
                check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
            )
            data, _ = sf.read(tmp_wav, dtype="float32")
            os.remove(tmp_wav)
            return data.flatten()
    fn = FALLBACK_MAP.get(sfx_type, synth_whoosh_soft)
    return fn()


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--cues", required=True, help="Path to sfx_cues.json")
    ap.add_argument("--out", required=True, help="Output polished sfx_track.wav path")
    ap.add_argument("--assets-dir", default=DEFAULT_ASSETS_DIR, help="Optional folder of real Foley WAV/MP3 files")
    args = ap.parse_args()

    with open(args.cues, encoding="utf-8-sig") as f:
        cfg = json.load(f)

    total_dur = float(cfg["totalDuration"])
    buf = np.zeros(int(round(total_dur * SR)), dtype=np.float32)

    for cue in cfg.get("cues", []):
        clip = load_real_or_fallback(cue["type"], args.assets_dir)
        gain = float(cue.get("gain", 0.55))
        start_idx = int(round(float(cue["time"]) * SR))
        if 0 <= start_idx < len(buf):
            end_idx = min(len(buf), start_idx + len(clip))
            buf[start_idx:end_idx] += clip[: end_idx - start_idx] * gain

    os.makedirs(os.path.dirname(os.path.abspath(args.out)), exist_ok=True)
    raw_out = args.out + ".raw.wav"
    sf.write(raw_out, np.clip(buf, -0.95, 0.95), SR)

    # Mandatory Anti-Harshness Mastering Chain (smooths ear-fatiguing 1.2-3.5kHz frequencies!)
    subprocess.run(
        [
            "ffmpeg", "-y", "-i", raw_out,
            "-af",
            "highpass=f=40,lowpass=f=4800,"
            "equalizer=f=1200:width_type=h:width=800:g=-3.5,"
            "equalizer=f=2400:width_type=h:width=1600:g=-5.5,"
            "acompressor=threshold=-20dB:ratio=3:attack=5:release=140,"
            "alimiter=limit=-6dB",
            "-ar", str(SR), "-ac", "1", args.out,
        ],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    os.remove(raw_out)
    print(f"OK: Warm de-harshed SFX stem -> {args.out}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
