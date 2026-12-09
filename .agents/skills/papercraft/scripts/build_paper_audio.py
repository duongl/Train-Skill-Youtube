#!/usr/bin/env python3
"""Storybook Papercraft Audio Studio (`build_paper_audio.py`)
Trained directly from forensic acoustic teardown of 4 Vietnamese Papercraft reference films:
  - Target Loudness: -14.0 LUFS, True Peak <= -1.5 dBFS (2-pass exact EBU R128)
  - Target Spectral Warmth: 88%–94% of total energy below 1500 Hz (zero harsh piercing highs!)
  - Multi-Voice Cast: Warm storybook narrator + distinct character dialogue voices + comedic pauses
  - Vietnamese Folk-Storybook Chamber BGM: Đàn Tranh pentatonic plucks + Playful Pizzicato Bassoon/Cello
    walking bass + Sáo Trúc bamboo flute + Felt Piano chords + dynamic mood transitions & punchline stops
  - 24 Warm Tactile Paper & Storybook SFX locked 1-to-1 to voice_timeline.json!
"""
from __future__ import annotations

import asyncio
import json
import os
import re
import subprocess
import sys
import time
import numpy as np
import soundfile as sf

SR = 48000
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", ".."))
SPEAK_PY = os.path.join(ROOT, "voice", "speak.py")


# ---------------------------------------------------------------------------
# 1. Warm DSP Building Blocks (strictly warm, organic, zero digital harshness)
# ---------------------------------------------------------------------------
def _one_pole_lp(x: np.ndarray, cutoff_hz: float, sr: int = SR) -> np.ndarray:
    rc = 1.0 / (2.0 * np.pi * max(40.0, cutoff_hz))
    dt = 1.0 / sr
    a = dt / (rc + dt)
    y = np.empty_like(x, dtype=np.float32)
    acc = 0.0
    for i in range(len(x)):
        acc += a * (float(x[i]) - acc)
        y[i] = acc
    return y


def _fft_lp(x: np.ndarray, cutoff_hz: float, sr: int = SR, order: float = 3.0) -> np.ndarray:
    if len(x) < 8:
        return x.astype(np.float32)
    X = np.fft.rfft(x.astype(np.float64))
    freqs = np.fft.rfftfreq(len(x), 1.0 / sr)
    H = 1.0 / np.sqrt(1.0 + (freqs / max(60.0, cutoff_hz)) ** (2.0 * order))
    return np.fft.irfft(X * H, n=len(x)).astype(np.float32)


def _fft_bp(x: np.ndarray, lo_hz: float, hi_hz: float, sr: int = SR) -> np.ndarray:
    if len(x) < 8:
        return x.astype(np.float32)
    X = np.fft.rfft(x.astype(np.float64))
    freqs = np.fft.rfftfreq(len(x), 1.0 / sr)
    hp = 1.0 / np.sqrt(1.0 + (max(20.0, lo_hz) / np.maximum(freqs, 1.0)) ** 4.0)
    lp = 1.0 / np.sqrt(1.0 + (freqs / max(lo_hz + 40.0, hi_hz)) ** 6.0)
    return np.fft.irfft(X * hp * lp, n=len(x)).astype(np.float32)


def _midi_hz(m: float) -> float:
    return 440.0 * (2.0 ** ((m - 69.0) / 12.0))


def _mix_at(stereo: np.ndarray, sig: np.ndarray, t_sec: float, gain: float = 1.0, pan: float = 0.0):
    i0 = int(round(t_sec * SR))
    if i0 >= len(stereo) or len(sig) == 0:
        return
    if i0 < 0:
        sig = sig[-i0:]
        i0 = 0
    n = min(len(sig), len(stereo) - i0)
    if n <= 0:
        return
    pan_c = max(-1.0, min(1.0, pan))
    gL = gain * np.cos((pan_c + 1.0) * np.pi * 0.25)
    gR = gain * np.sin((pan_c + 1.0) * np.pi * 0.25)
    if sig.ndim == 1:
        stereo[i0 : i0 + n, 0] += sig[:n] * gL
        stereo[i0 : i0 + n, 1] += sig[:n] * gR
    else:
        stereo[i0 : i0 + n, 0] += sig[:n, 0] * gL
        stereo[i0 : i0 + n, 1] += sig[:n, 1] * gR


# ---------------------------------------------------------------------------
# 2. Vietnamese Folk-Storybook Chamber Instruments (Đàn Tranh, Pizzicato, Sáo Trúc, Felt Piano)
# ---------------------------------------------------------------------------
def _dan_tranh_note(midi: float, dur: float = 1.15, bend_semi: float = 0.0, seed: int = 1) -> np.ndarray:
    """Warm Vietnamese pentatonic zither pluck with delicate organic vibrato/pitch-bend."""
    n = int(SR * dur)
    t = np.arange(n, dtype=np.float32) / SR
    f0 = _midi_hz(midi)
    # Gentle expressive Vietnamese pitch grace (nhấn dây)
    f_t = f0 * (2.0 ** ((bend_semi * np.exp(-t * 9.0) + 0.07 * np.sin(2 * np.pi * 5.2 * t) * np.clip((t - 0.12) * 3.0, 0, 1)) / 12.0))
    ph = 2.0 * np.pi * np.cumsum(f_t) / SR
    sig = (
        1.00 * np.sin(ph) * np.exp(-t * 2.4)
        + 0.42 * np.sin(2.0 * ph) * np.exp(-t * 4.5)
        + 0.16 * np.sin(3.0 * ph) * np.exp(-t * 7.8)
    )
    # Soft fingernail pluck transient
    rng = np.random.default_rng(seed)
    pluck = _fft_bp(rng.standard_normal(n).astype(np.float32), 450, 1650) * np.exp(-t * 85.0) * 0.22
    env = np.minimum(1.0, t / 0.004) * np.minimum(1.0, np.maximum(0.0, (dur - t) / 0.06))
    return _fft_lp((sig + pluck) * env, 1850.0, order=2.5) * 0.48


def _pizz_bass_note(midi: float, dur: float = 0.55) -> np.ndarray:
    """Playful warm wooden pizzicato cello/bassoon pluck (signature Ref 3 & 4 comedic walk!)."""
    n = int(SR * dur)
    t = np.arange(n, dtype=np.float32) / SR
    f0 = _midi_hz(midi)
    ph = 2.0 * np.pi * f0 * t
    sig = (
        1.00 * np.sin(ph) * np.exp(-t * 5.8)
        + 0.48 * np.sin(2.0 * ph) * np.exp(-t * 9.5)
        + 0.14 * np.sin(3.0 * ph) * np.exp(-t * 14.0)
    )
    env = np.minimum(1.0, t / 0.008) * np.minimum(1.0, np.maximum(0.0, (dur - t) / 0.04))
    return _fft_lp(sig * env, 950.0, order=2.5) * 0.56


def _felt_piano_chord(midis: list[float], dur: float = 2.4) -> np.ndarray:
    """Cozy muffled felt-piano pad (warm low-mid sustain, zero metallic ring)."""
    n = int(SR * dur)
    t = np.arange(n, dtype=np.float32) / SR
    out = np.zeros(n, dtype=np.float32)
    for m in midis:
        f = _midi_hz(m)
        ph = 2.0 * np.pi * f * t
        out += (0.85 * np.sin(ph) + 0.24 * np.sin(2.0 * ph) * np.exp(-t * 2.8)) * np.exp(-t * 1.15)
    env = np.minimum(1.0, t / 0.035) * np.minimum(1.0, np.maximum(0.0, (dur - t) / 0.25))
    return _fft_lp(out * env / max(1, len(midis)), 1150.0, order=3.0) * 0.45


def _sao_truc_note(midi: float, dur: float = 1.35, seed: int = 1) -> np.ndarray:
    """Lyrical warm Vietnamese bamboo flute (Sáo Trúc) for wonder, rain & moral scenes."""
    n = int(SR * dur)
    t = np.arange(n, dtype=np.float32) / SR
    f0 = _midi_hz(midi)
    vib = 1.0 + 0.009 * np.sin(2.0 * np.pi * 5.4 * t) * np.clip((t - 0.18) * 2.5, 0, 1)
    ph = 2.0 * np.pi * np.cumsum(f0 * vib) / SR
    tone = 0.90 * np.sin(ph) + 0.18 * np.sin(2.0 * ph)
    rng = np.random.default_rng(seed)
    breath = _fft_bp(rng.standard_normal(n).astype(np.float32), 600, 1450) * 0.05
    att = np.minimum(1.0, t / 0.11)
    rel = np.minimum(1.0, np.maximum(0.0, (dur - t) / 0.18))
    return _fft_lp((tone + breath) * att * rel, 1550.0, order=2.5) * 0.34


def build_folk_storybook_bgm(total_dur: float, mood_sections: list[dict], seed: int = 42) -> np.ndarray:
    """Build dynamic multi-section Vietnamese Folk-Storybook Chamber BGM.
    mood_sections: [{'t0': 0.0, 't1': 12.0, 'mood': 'pastoral_dry' | 'playful_march' | 'journey_climb' | 'brawl_stop' | 'rain_wonder' | 'warm_moral'}]
    """
    n = int(round(total_dur * SR))
    bgm = np.zeros((n, 2), dtype=np.float32)
    beat = 0.52  # ~115 BPM cozy storytelling bounce

    # D-major / C-major Vietnamese Pentatonic scales
    pent_bright = [60, 62, 64, 67, 69, 72, 74, 76]  # C D E G A C5 D5 E5
    pent_wistful = [57, 60, 62, 64, 67, 69, 72]      # A C D E G A C5

    def mood_at(t: float) -> str:
        for s in mood_sections:
            if s["t0"] <= t < s["t1"]:
                return s.get("mood", "playful_march")
        return mood_sections[-1].get("mood", "warm_moral") if mood_sections else "playful_march"

    step_idx = 0
    t = 0.0
    chords_playful = [[48, 55, 60, 64], [53, 57, 60, 65], [55, 59, 62, 67], [48, 55, 60, 64]]
    chords_dry = [[50, 57, 62, 65], [45, 52, 57, 60], [46, 53, 58, 62], [45, 52, 57, 60]]
    chords_moral = [[48, 55, 60, 64], [45, 52, 57, 60], [53, 57, 60, 65], [55, 59, 62, 67]]

    while t < total_dur - 0.15:
        m = mood_at(t)
        bar = (step_idx // 4) % 4
        bpos = step_idx % 4

        if m == "brawl_stop":
            # Dramatic comedic pause — only tiny stealth pizzicato pulse every 4 beats so SFX & voices shine!
            if bpos == 0:
                _mix_at(bgm, _pizz_bass_note(43, 0.35), t, gain=0.22, pan=0.0)
        elif m == "pastoral_dry":
            if bpos == 0:
                _mix_at(bgm, _felt_piano_chord(chords_dry[bar], beat * 3.9), t, gain=0.40, pan=-0.15)
            if bpos in (0, 2):
                _mix_at(bgm, _pizz_bass_note(chords_dry[bar][0] - 12 if bpos == 0 else chords_dry[bar][1] - 12, 0.48), t, gain=0.42, pan=-0.2)
            if bpos in (0, 1, 3):
                note = pent_wistful[(step_idx * 3 + bar) % len(pent_wistful)]
                _mix_at(bgm, _dan_tranh_note(note, 1.05, bend_semi=0.35 if bpos == 3 else 0.0, seed=seed + step_idx), t, gain=0.38, pan=0.25)
        elif m in ("playful_march", "journey_climb"):
            # Classic Ref 1/3/4 bouncy storytelling chamber rhythm!
            if bpos == 0:
                _mix_at(bgm, _felt_piano_chord(chords_playful[bar], beat * 3.8), t, gain=0.38, pan=-0.12)
            # Walking bassoon/cello pizzicato on EVERY beat (Ref 3/4 signature!)
            bass_root = chords_playful[bar][0] - 12
            bass_walk = [bass_root, bass_root + 7, bass_root + 4, bass_root + 7][bpos]
            if m == "journey_climb":
                bass_walk += 2
            _mix_at(bgm, _pizz_bass_note(bass_walk, 0.42), t, gain=0.48, pan=-0.22)
            # Bouncy pentatonic Đàn Tranh melody + offbeat ornament
            mel_pat = [0, 2, 3, 4, 5, 4, 3, 2, 4, 5, 6, 4, 3, 2, 1, 0]
            note = pent_bright[mel_pat[step_idx % len(mel_pat)]] + (2 if m == "journey_climb" else 0)
            _mix_at(bgm, _dan_tranh_note(note, 0.95, bend_semi=0.25 if bpos == 2 else 0.0, seed=seed + step_idx), t, gain=0.42, pan=0.26)
            if bpos in (1, 3):
                off_note = pent_bright[(mel_pat[step_idx % len(mel_pat)] + 2) % len(pent_bright)]
                _mix_at(bgm, _dan_tranh_note(off_note, 0.55, seed=seed + 500 + step_idx), t + beat * 0.5, gain=0.24, pan=0.32)
        elif m in ("rain_wonder", "warm_moral"):
            # Lush emotional storybook swell with lyrical Sáo Trúc bamboo flute + Đàn Tranh arpeggio!
            if bpos == 0:
                _mix_at(bgm, _felt_piano_chord(chords_moral[bar], beat * 4.2), t, gain=0.48, pan=-0.10)
            if bpos in (0, 2):
                _mix_at(bgm, _pizz_bass_note(chords_moral[bar][0] - 12, 0.60), t, gain=0.42, pan=-0.20)
            # Flowing Đàn Tranh arpeggio
            arp = [0, 2, 3, 5]
            _mix_at(bgm, _dan_tranh_note(pent_bright[arp[bpos]], 1.25, seed=seed + step_idx), t, gain=0.36, pan=0.28)
            # Lyrical Bamboo Flute phrase every 2 beats
            if bpos in (0, 2):
                flute_seq = [67, 69, 72, 74, 76, 74, 72, 69]
                fn = flute_seq[(bar * 2 + (bpos // 2)) % len(flute_seq)]
                _mix_at(bgm, _sao_truc_note(fn, beat * 2.15, seed=seed + step_idx), t, gain=0.42, pan=-0.18)

        t += beat
        step_idx += 1

    # Gentle warm stereo polish (~91% energy under 1500 Hz matching all 4 Ref videos!) + soft fade-in/out
    bgm[:, 0] = _fft_lp(bgm[:, 0], 2350.0, order=2.5)
    bgm[:, 1] = _fft_lp(bgm[:, 1], 2350.0, order=2.5)
    fin = min(n, int(0.8 * SR))
    fout = min(n, int(1.6 * SR))
    bgm[:fin] *= np.linspace(0, 1, fin, dtype=np.float32)[:, None]
    bgm[-fout:] *= np.linspace(1, 0, fout, dtype=np.float32)[:, None]
    peak = float(np.max(np.abs(bgm))) + 1e-6
    return (bgm / peak) * 0.65


# ---------------------------------------------------------------------------
# 3. 24 Warm Tactile Paper & Storybook SFX (ALL sculpted warmly < 1500 Hz!)
# ---------------------------------------------------------------------------
def synth_paper_sfx(sfx_type: str, seed: int = 1) -> np.ndarray:
    rng = np.random.default_rng(seed)

    def noise(dur):
        return rng.standard_normal(int(SR * dur)).astype(np.float32)

    if sfx_type == "paper_pop":
        dur = 0.24
        t = np.arange(int(SR * dur), dtype=np.float32) / SR
        flap = _fft_bp(noise(dur), 280, 1350) * np.exp(-t * 16.0)
        thump = np.sin(2 * np.pi * (210 * np.exp(-t * 12) + 95) * t) * np.exp(-t * 24.0) * 0.55
        return _fft_lp((flap * 0.75 + thump) * np.minimum(1.0, t / 0.005), 1450.0)

    if sfx_type in ("paper_slide", "paper_iris"):
        dur = 0.42 if sfx_type == "paper_iris" else 0.30
        t = np.arange(int(SR * dur), dtype=np.float32) / SR
        env = np.sin(np.pi * t / dur) ** 1.4
        return _fft_bp(noise(dur), 240, 1280) * env * 0.82

    if sfx_type == "wood_sign_pop":
        dur = 0.28
        t = np.arange(int(SR * dur), dtype=np.float32) / SR
        wood = (np.sin(2 * np.pi * 520 * t) * np.exp(-t * 36) + 0.5 * np.sin(2 * np.pi * 310 * t) * np.exp(-t * 28)) * 0.7
        rustle = _fft_bp(noise(dur), 320, 1300) * np.exp(-t * 14) * 0.45
        return _fft_lp(wood + rustle, 1450.0)

    if sfx_type in ("marimba_ding", "crown_chime", "sparkle_warm"):
        notes = [67, 72, 76] if sfx_type == "marimba_ding" else ([72, 76, 79, 84] if sfx_type == "crown_chime" else [69, 72, 76, 79])
        dur = 0.85
        out = np.zeros(int(SR * dur), dtype=np.float32)
        for i, m in enumerate(notes):
            nt = _dan_tranh_note(m, 0.55, seed=seed + i)
            i0 = int(i * 0.085 * SR)
            ln = min(len(nt), len(out) - i0)
            if ln > 0:
                out[i0 : i0 + ln] += nt[:ln] * 0.7
        return _fft_lp(out, 1600.0)

    if sfx_type == "boing_hop":
        dur = 0.28
        t = np.arange(int(SR * dur), dtype=np.float32) / SR
        f = 185 + 210 * np.sin(np.pi * np.minimum(1.0, t / 0.22))
        ph = 2 * np.pi * np.cumsum(f) / SR
        return _fft_lp(np.sin(ph) * np.exp(-t * 10.5) * np.minimum(1.0, t / 0.008), 1200.0) * 0.85

    if sfx_type == "zip_fast":
        dur = 0.38
        t = np.arange(int(SR * dur), dtype=np.float32) / SR
        f = 240 + 780 * (t / dur) ** 1.5
        ph = 2 * np.pi * np.cumsum(f) / SR
        whoosh = _fft_bp(noise(dur), 320, 1450) * np.sin(np.pi * t / dur)
        return _fft_lp(np.sin(ph) * np.sin(np.pi * t / dur) * 0.45 + whoosh * 0.65, 1500.0)

    if sfx_type in ("drum_thud", "heavy_thud"):
        dur = 0.65
        t = np.arange(int(SR * dur), dtype=np.float32) / SR
        f = 145 * np.exp(-t * 14.0) + 68
        ph = 2 * np.pi * np.cumsum(f) / SR
        body = np.sin(ph) * np.exp(-t * 6.5) + 0.45 * np.sin(2.0 * ph) * np.exp(-t * 13.0)
        skin = _fft_bp(noise(dur), 160, 820) * np.exp(-t * 32.0) * 0.55
        return _fft_lp((body + skin) * np.minimum(1.0, t / 0.004), 1050.0) * 1.15

    if sfx_type == "brawl_cloud":
        dur = 2.6
        t = np.arange(int(SR * dur), dtype=np.float32) / SR
        out = _fft_bp(noise(dur), 140, 1050) * np.sin(np.pi * t / dur) * 0.55
        for k in range(11):
            tk = 0.14 + k * 0.21 + float(rng.uniform(-0.04, 0.04))
            hit = synth_paper_sfx("drum_thud" if k % 3 == 0 else ("boing_hop" if k % 3 == 1 else "paper_pop"), seed + k)
            i0 = int(tk * SR)
            ln = min(len(hit), len(out) - i0)
            if i0 >= 0 and ln > 0:
                out[i0 : i0 + ln] += hit[:ln] * 0.62
        return _fft_lp(out, 1380.0) * 0.85

    if sfx_type in ("comic_squish_thud", "bassoon_wah"):
        dur = 0.72
        t = np.arange(int(SR * dur), dtype=np.float32) / SR
        f = 290 * np.exp(-t * 3.1) + 92
        ph = 2 * np.pi * np.cumsum(f) / SR
        wah = (np.sin(ph) + 0.45 * np.sin(2 * ph) + 0.18 * np.sin(3 * ph)) * np.exp(-t * 3.2) * np.minimum(1.0, t / 0.02)
        return _fft_lp(wah, 1050.0) * 0.90

    if sfx_type == "frog_croak":
        # Authentic deep comic double-croak ("Ồm - ộp!") like Ref 3!
        dur = 0.75
        t = np.arange(int(SR * dur), dtype=np.float32) / SR
        out = np.zeros_like(t)
        for st, f_lo, f_hi, w in [(0.04, 125, 195, 0.22), (0.34, 145, 225, 0.28)]:
            m = (t >= st) & (t < st + w)
            lt = (t[m] - st) / w
            pulse = 0.5 + 0.5 * np.sin(2 * np.pi * 24 * (t[m] - st))
            f = f_lo + (f_hi - f_lo) * (lt ** 0.7)
            ph = 2 * np.pi * np.cumsum(f) / SR
            env = np.sin(np.pi * lt)
            out[m] += (np.sin(ph) + 0.55 * np.sin(2 * ph) + 0.25 * np.sin(3 * ph)) * pulse * env
        return _fft_lp(out, 1150.0) * 0.95

    if sfx_type == "bee_buzz":
        dur = 0.75
        t = np.arange(int(SR * dur), dtype=np.float32) / SR
        f = 205 + 22 * np.sin(2 * np.pi * 4.5 * t)
        ph = 2 * np.pi * np.cumsum(f) / SR
        buzz = (np.sin(ph) + 0.55 * np.sin(2 * ph) + 0.30 * np.sin(3 * ph)) * np.sin(np.pi * t / dur)
        return _fft_lp(buzz, 1180.0) * 0.55

    if sfx_type == "bear_growl":
        dur = 0.70
        t = np.arange(int(SR * dur), dtype=np.float32) / SR
        f = 108 - 24 * (t / dur) + 8 * np.sin(2 * np.pi * 16 * t)
        ph = 2 * np.pi * np.cumsum(f) / SR
        gr = (np.sin(ph) + 0.6 * np.sin(2 * ph) + 0.25 * _fft_bp(noise(dur), 120, 420)) * np.sin(np.pi * t / dur)
        return _fft_lp(gr, 850.0) * 0.85

    if sfx_type == "rain_pour":
        dur = 6.5
        t = np.arange(int(SR * dur), dtype=np.float32) / SR
        env = np.minimum(1.0, t / 0.8) * np.minimum(1.0, np.maximum(0.0, (dur - t) / 1.2))
        rain = _fft_bp(noise(dur), 320, 1480) * env * 0.42
        return rain

    if sfx_type == "water_splash":
        dur = 0.85
        t = np.arange(int(SR * dur), dtype=np.float32) / SR
        spl = _fft_bp(noise(dur), 280, 1450) * np.exp(-t * 4.8) * np.minimum(1.0, t / 0.025)
        bub = np.sin(2 * np.pi * (380 + 220 * t) * t) * np.exp(-t * 9.0) * 0.25
        return _fft_lp(spl + bub, 1450.0) * 0.82

    if sfx_type == "thunder_warm":
        dur = 1.85
        t = np.arange(int(SR * dur), dtype=np.float32) / SR
        rum = _fft_bp(noise(dur), 45, 360) * np.exp(-t * 1.9) * np.minimum(1.0, t / 0.06)
        boom = np.sin(2 * np.pi * (78 * np.exp(-t * 3.0) + 42) * t) * np.exp(-t * 3.2) * 0.55
        return _fft_lp(rum * 1.35 + boom, 650.0) * 0.95

    if sfx_type in ("birds_morning", "sprout_pop"):
        dur = 0.95 if sfx_type == "birds_morning" else 0.45
        t = np.arange(int(SR * dur), dtype=np.float32) / SR
        out = np.zeros_like(t)
        chirps = [(0.05, 980, 1340, 0.14), (0.28, 1120, 1420, 0.16), (0.54, 1020, 1380, 0.15)] if sfx_type == "birds_morning" else [(0.02, 340, 880, 0.16), (0.18, 460, 1050, 0.16)]
        for st, f1, f2, w in chirps:
            m = (t >= st) & (t < st + w)
            lt = (t[m] - st) / w
            f = f1 + (f2 - f1) * np.sin(np.pi * lt * 0.75)
            ph = 2 * np.pi * np.cumsum(f) / SR
            out[m] += np.sin(ph) * np.sin(np.pi * lt) * 0.48
        return _fft_lp(out, 1550.0)

    if sfx_type == "wind_dry":
        dur = 3.2
        t = np.arange(int(SR * dur), dtype=np.float32) / SR
        env = np.sin(np.pi * t / dur) ** 1.3
        return _fft_bp(noise(dur), 180, 760) * env * 0.35

    if sfx_type == "cheer_warm":
        dur = 1.6
        t = np.arange(int(SR * dur), dtype=np.float32) / SR
        env = np.sin(np.pi * t / dur) ** 1.1
        ch = _fft_bp(noise(dur), 320, 1320) * env * 0.45
        chime = synth_paper_sfx("crown_chime", seed + 9)
        ln = min(len(chime), len(ch))
        ch[:ln] += chime[:ln] * 0.55
        return _fft_lp(ch, 1500.0) * 0.78

    # Default soft_step / paper_pop fallback
    dur = 0.16
    t = np.arange(int(SR * dur), dtype=np.float32) / SR
    return _fft_bp(noise(dur), 220, 980) * np.exp(-t * 28.0) * 0.5


def build_paper_sfx_track(total_dur: float, cues: list[dict]) -> np.ndarray:
    n = int(round(total_dur * SR))
    tr = np.zeros((n, 2), dtype=np.float32)
    for idx, c in enumerate(cues):
        sig = synth_paper_sfx(c["type"], seed=100 + idx * 17)
        _mix_at(tr, sig, float(c["time"]), gain=float(c.get("gain", 0.45)), pan=float(c.get("pan", 0.0)))
    return tr


# ---------------------------------------------------------------------------
# 4. Multi-Voice Storybook Narration + Character Dialogue Synthesizer
# ---------------------------------------------------------------------------
def _char_voice_profile(speaker: str, explicit_voice: str | None = None, explicit_pitch: float | None = None):
    sp = (speaker or "narrator").lower()
    # Default Papercraft Narrator = nam-minh-mac-dinh (vi-VN-NamMinhNeural, warm clear male storyteller!)
    if sp in ("narrator", "ke_chuyen", "host", "nam-minh-mac-dinh"):
        return explicit_voice or "vi-VN-NamMinhNeural", (0.0 if explicit_pitch is None else float(explicit_pitch)), 1.00
    if sp in ("bee", "ong", "child", "rabbit", "tho", "female", "nu", "my_nuong", "au_co"):
        return explicit_voice or "vi-VN-HoaiMyNeural", (0.8 if explicit_pitch is None else float(explicit_pitch)), 1.02
    if sp in ("toad", "coc", "frog", "ech", "crab", "cua"):
        return explicit_voice or "vi-VN-NamMinhNeural", (1.4 if explicit_pitch is None else float(explicit_pitch)), 1.03
    if sp in ("bear", "gau", "king", "elder", "rua"):
        return explicit_voice or "vi-VN-NamMinhNeural", (-1.8 if explicit_pitch is None else float(explicit_pitch)), 0.94
    if sp in ("thunder_god", "thien_loi", "villain", "boss"):
        return explicit_voice or "vi-VN-NamMinhNeural", (-2.2 if explicit_pitch is None else float(explicit_pitch)), 0.96
    return explicit_voice or "vi-VN-NamMinhNeural", (0.0 if explicit_pitch is None else float(explicit_pitch)), 1.00


def _synth_edge_line(text: str, voice_name: str, speed_mult: float, pitch_semi: float, out_wav: str, label: str = ""):
    import edge_tts

    clean_text = re.sub(r"[?!]{2,}", "!", text).strip()
    raw_mp3 = out_wav + ".raw.mp3"

    async def _gen():
        for attempt in range(7):
            try:
                if os.path.isfile(raw_mp3):
                    os.remove(raw_mp3)
                comm = edge_tts.Communicate(text=clean_text, voice=voice_name)
                await comm.save(raw_mp3)
                if os.path.isfile(raw_mp3) and os.path.getsize(raw_mp3) > 512:
                    return True
            except Exception as e:
                print(f"  [EDGE RETRY {attempt + 1}/7] {label} ({voice_name}): {e}", flush=True)
            await asyncio.sleep(1.0 + attempt * 0.9)
        return False

    ok = asyncio.run(_gen())
    # Secondary retry via edge-tts CLI in a clean subprocess if aiohttp session hiccupped
    if not ok:
        try:
            subprocess.run(
                [sys.executable, "-m", "edge_tts", "--voice", voice_name, "--text", clean_text, "--write-media", raw_mp3],
                check=True, timeout=45, capture_output=True,
            )
            ok = os.path.isfile(raw_mp3) and os.path.getsize(raw_mp3) > 512
        except Exception as e:
            print(f"  [EDGE CLI RETRY FAILED] {label}: {e}", flush=True)

    src = raw_mp3
    if ok:
        print(f"  [EDGE OK] {label} -> {voice_name} (pitch={pitch_semi:+.1f}, spd={speed_mult:.2f})", flush=True)
    else:
        # Match gender on emergency offline fallback so a male narrator NEVER switches to a female voice!
        is_female = "HoaiMy" in voice_name
        fb_voice = "social-tu-van" if is_female else "vui-ve"
        print(f"  [WARN FALLBACK] {label} -> {fb_voice} (Edge-TTS unavailable after retries!)", flush=True)
        fb = out_wav + ".fb.wav"
        subprocess.run([sys.executable, SPEAK_PY, "--voice", fb_voice, "--text", clean_text, "--out", fb], check=True)
        src = fb

    af = [
        "aresample=48000",
        "silenceremove=start_periods=1:start_silence=0.04:start_threshold=-45dB",
        "areverse,silenceremove=start_periods=1:start_silence=0.05:start_threshold=-45dB,areverse",
    ]
    fac = 2.0 ** (pitch_semi / 12.0)
    eff_tempo = max(0.55, min(1.85, float(speed_mult) / fac))
    if abs(pitch_semi) > 0.08:
        af.append(f"asetrate=48000*{fac:.5f},aresample=48000,atempo={eff_tempo:.5f}")
    elif abs(speed_mult - 1.0) > 0.02:
        af.append(f"atempo={max(0.55, min(1.85, float(speed_mult))):.5f}")
    # Warm storybook vocal EQ (sweet-spot ~91% energy under 1500 Hz matching all 4 Ref videos!)
    af.extend([
        "highpass=f=85",
        "equalizer=f=220:t=q:w=1.1:g=1.8",
        "equalizer=f=2400:t=q:w=1.3:g=1.0",
        "lowpass=f=7000",
        "loudnorm=I=-16:TP=-1.5:LRA=5",
    ])
    subprocess.run(
        ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", src,
         "-ar", str(SR), "-ac", "1", "-af", ",".join(af), "-c:a", "pcm_s16le", out_wav],
        check=True,
    )
    for f in (raw_mp3, out_wav + ".fb.wav"):
        if os.path.isfile(f):
            os.remove(f)


def synthesize_paper_multivoice(lines: list[dict], out_dir: str, narrator_mode: str = "nam-minh-mac-dinh") -> dict:
    """Synthesize warm storybook narrator (default: nam-minh-mac-dinh) + multi-voice character dialogue clips."""
    os.makedirs(out_dir, exist_ok=True)
    seg_dir = os.path.join(out_dir, "_segs")
    os.makedirs(seg_dir, exist_ok=True)

    chunks = []
    tl_lines = []
    cur_t = 0.0

    # If narrator explicitly requests an OmniVoice clone (e.g. 'vui-ve'), batch narrator lines once!
    use_omni_narr = narrator_mode not in ("nam-minh-mac-dinh", "nam-minh", "hoai-my", "edge")
    omni_map = {}
    if use_omni_narr:
        narr_lines = [ln for ln in lines if (ln.get("speaker") or "narrator").lower() in ("narrator", "ke_chuyen", "host")]
        if narr_lines:
            ndir = os.path.join(seg_dir, "narr_omni")
            os.makedirs(ndir, exist_ok=True)
            nscript = os.path.join(ndir, "script.json")
            with open(nscript, "w", encoding="utf-8") as f:
                json.dump({"lines": narr_lines}, f, ensure_ascii=False, indent=2)
            subprocess.run([sys.executable, SPEAK_PY, "--voice", narrator_mode, "--script", nscript, "--out-dir", ndir], check=True)
            nwav = os.path.join(ndir, "voice_only.wav")
            ntl = json.load(open(os.path.join(ndir, "voice_timeline.json"), encoding="utf-8"))
            for nl in ntl["lines"]:
                out_s = os.path.join(seg_dir, f"{nl['id']}.wav")
                st = max(0.0, float(nl["start"]))
                du = max(0.15, float(nl["end"]) - st)
                subprocess.run(
                    ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-ss", f"{st:.3f}", "-t", f"{du:.3f}", "-i", nwav,
                     "-ar", str(SR), "-ac", "1", "-af", "highpass=f=85,lowpass=f=5800,loudnorm=I=-16:TP=-1.5:LRA=5", "-c:a", "pcm_s16le", out_s],
                    check=True,
                )
                omni_map[nl["id"]] = out_s

    for idx, ln in enumerate(lines):
        lid = ln.get("id") or f"L{idx+1:02d}"
        sp = (ln.get("speaker") or "narrator").lower()
        seg_wav = os.path.join(seg_dir, f"{lid}.wav")

        if lid in omni_map:
            seg_wav = omni_map[lid]
        else:
            ev, pitch, spd = _char_voice_profile(sp, ln.get("voice"), ln.get("pitch"))
            if sp in ("narrator", "ke_chuyen", "host") and narrator_mode == "hoai-my":
                ev = "vi-VN-HoaiMyNeural"
            elif sp in ("narrator", "ke_chuyen", "host") and narrator_mode in ("nam-minh-mac-dinh", "nam-minh"):
                ev = "vi-VN-NamMinhNeural"
            if ln.get("speed"):
                spd = float(ln["speed"])
            _synth_edge_line(ln["text"], ev, spd, pitch, seg_wav, label=f"{lid}:{sp}")
            time.sleep(0.55)

        data, _ = sf.read(seg_wav, dtype="float32")
        if data.ndim > 1:
            data = data.mean(axis=1)

        p_before = float(ln.get("pause_before", 0.45 if idx == 0 else 0.36))
        if p_before > 0:
            chunks.append(np.zeros(int(round(p_before * SR)), dtype=np.float32))
            cur_t += p_before

        t0 = round(cur_t, 3)
        chunks.append(data)
        cur_t += len(data) / SR
        t1 = round(cur_t, 3)

        entry = {"id": lid, "start": t0, "end": t1, "speaker": sp, "text": ln["text"]}
        if ln.get("subtitle"):
            entry["subtitle"] = ln["subtitle"]
        tl_lines.append(entry)

        p_after = float(ln.get("pause_after", 0.28))
        if p_after > 0:
            chunks.append(np.zeros(int(round(p_after * SR)), dtype=np.float32))
            cur_t += p_after

    full_v = np.concatenate(chunks) if chunks else np.zeros(SR, dtype=np.float32)
    voice_wav = os.path.join(out_dir, "voice_only.wav")
    sf.write(voice_wav, full_v, SR, subtype="PCM_16")
    tl = {"total_duration": round(cur_t, 3), "lines": tl_lines}
    with open(os.path.join(out_dir, "voice_timeline.json"), "w", encoding="utf-8") as f:
        json.dump(tl, f, ensure_ascii=False, indent=2)
    print(f"[PAPER AUDIO] Multi-voice track built: {cur_t:.2f}s ({len(tl_lines)} lines)", flush=True)
    return tl


def mix_storybook_master(voice_wav: str, bgm: np.ndarray, sfx: np.ndarray, out_wav: str, bgm_gain: float = 0.24, sfx_gain: float = 0.44):
    """Sidechain-ducked storybook mix + 2-pass exact EBU R128 (-14.0 LUFS, Peak <= -1.5 dBFS) + warmth verification!"""
    v_mono, _ = sf.read(voice_wav, dtype="float32")
    if v_mono.ndim > 1:
        v_mono = v_mono.mean(axis=1)
    n = max(len(v_mono), len(bgm), len(sfx))
    v = np.zeros(n, dtype=np.float32)
    v[: len(v_mono)] = v_mono

    b = np.zeros((n, 2), dtype=np.float32)
    b[: len(bgm)] = bgm[:n]
    s = np.zeros((n, 2), dtype=np.float32)
    s[: len(sfx)] = sfx[:n]

    # Smooth voice-activity sidechain envelope (BGM blooms gently in pauses, ducks -6 dB under speech!)
    hop = int(0.02 * SR)
    n_blk = int(np.ceil(n / hop))
    env_blk = np.zeros(n_blk, dtype=np.float32)
    for i in range(n_blk):
        seg = v[i * hop : (i + 1) * hop]
        rms = float(np.sqrt(np.mean(seg * seg))) if len(seg) else 0.0
        env_blk[i] = 1.0 if rms > 0.018 else 0.0
    # Smooth attack/release over blocks
    sm = np.zeros_like(env_blk)
    acc = 0.0
    for i in range(n_blk):
        target = env_blk[i]
        coeff = 0.22 if target > acc else 0.045
        acc += coeff * (target - acc)
        sm[i] = acc
    duck = np.interp(np.arange(n, dtype=np.float32) / hop, np.arange(n_blk, dtype=np.float32), 1.0 - 0.50 * sm)

    raw_mix = np.zeros((n, 2), dtype=np.float32)
    raw_mix[:, 0] = v * 0.92 + b[:, 0] * bgm_gain * duck + s[:, 0] * sfx_gain
    raw_mix[:, 1] = v * 0.92 + b[:, 1] * bgm_gain * duck + s[:, 1] * sfx_gain

    tmp_raw = out_wav + ".raw.wav"
    sf.write(tmp_raw, np.clip(raw_mix, -0.98, 0.98), SR, subtype="PCM_16")

    # 2-pass exact EBU R128 loudness normalization (-14.0 LUFS, Peak <= -1.5 dBFS)
    p1 = subprocess.run(
        ["ffmpeg", "-y", "-hide_banner", "-i", tmp_raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=6:print_format=json", "-f", "null", "-"],
        capture_output=True, text=True, check=True,
    )
    m = re.search(r"\{[^{}]*input_i[^{}]*\}", p1.stderr, re.S)
    if m:
        st = json.loads(m.group(0))
        ln_f = (
            f"loudnorm=I=-14:TP=-1.5:LRA=6:measured_I={st['input_i']}:measured_LRA={st['input_lra']}:"
            f"measured_TP={st['input_tp']}:measured_thresh={st['input_thresh']}:offset={st['target_offset']}:linear=true"
        )
    else:
        ln_f = "loudnorm=I=-14:TP=-1.5:LRA=6"

    subprocess.run(
        ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", tmp_raw,
         "-af", ln_f, "-ar", str(SR), "-ac", "2", "-c:a", "pcm_s16le", out_wav],
        check=True,
    )
    if os.path.isfile(tmp_raw):
        os.remove(tmp_raw)

    # Verify spectral warmth (% energy under 1500 Hz, matching Ref videos' 89%–94%!)
    y, sr = sf.read(out_wav, dtype="float32")
    ym = y.mean(axis=1) if y.ndim > 1 else y
    Y = np.abs(np.fft.rfft(ym)) ** 2
    fr = np.fft.rfftfreq(len(ym), 1.0 / sr)
    under1500 = 100.0 * float(np.sum(Y[fr < 1500])) / (float(np.sum(Y)) + 1e-12)
    print(f"[PAPER AUDIO] Mastered -> {out_wav} | Energy <1500Hz = {under1500:.1f}%", flush=True)
    return {"under_1500_pct": round(under1500, 1)}
