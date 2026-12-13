#!/usr/bin/env python3
"""Upgraded Cinema Storytelling SFX (22+ Foley/SFX Cues) + Multi-Chapter Adaptive BGM Engine
for `phim-ke-chuyen-2d-vector v3.0`.

SFX Priority Order:
1. Local recorded Foley/CC0 audio files in `assets/sfx/<type>.wav` (or `.mp3`/`.ogg`/`.flac`).
2. Official EDITORNGHIEPDU SFX Library API (via local `sfx-mcp` bridge when user token is connected).
3. Warm, velvet-filtered procedural synthesis (22+ storytelling cues — strictly NO harsh 1.2–3.5kHz sine tones!).

Always runs the Anti-Harshness mastering filter (`lowpass=4800`, `-3.0dB @ 1.3kHz`, `-5.0dB @ 2.5kHz`, soft limiter)
so storytelling SFX feels warm, cinematic, and never pierces ears.

Also exports `build_chapter_bgm(chapters, total_dur, out_wav)` to synthesize cohesive multi-chapter
cinematic underscores (`folktale_warm`, `mystery`, `epic_battle`, `horror_drone`, `true_crime_pulse`, `emotional_outro`)
that crossfade smoothly between chapters!
"""
from __future__ import annotations

import argparse
import json
import os
import subprocess
import sys
import numpy as np
import soundfile as sf

SR = 48000
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", ".."))
DEFAULT_ASSETS_DIR = os.path.join(ROOT, "assets", "sfx")

# Try importing our shared EDITORNGHIEPDU MCP client bridge
SOCIAL_SCRIPTS = os.path.join(ROOT, ".agents", "skills", "edit-video-social", "scripts")
if os.path.isdir(SOCIAL_SCRIPTS) and SOCIAL_SCRIPTS not in sys.path:
    sys.path.insert(0, SOCIAL_SCRIPTS)

MCP_STORY_QUERIES = {
    "sub_boom":        {"query": "cinematic deep sub boom impact",       "durationMax": 2.0},
    "whoosh_soft":     {"query": "soft smooth wind whoosh transition",   "durationMax": 1.2},
    "whip_whoosh":     {"query": "fast whip swoosh pan transition",      "durationMax": 0.8},
    "pop_soft":        {"query": "soft pop ui appear",                   "durationMax": 0.6},
    "page_flip":       {"query": "paper page turn document flip",        "durationMax": 1.2},
    "clock_tick":      {"query": "antique clock tick suspense",          "durationMax": 1.5},
    "heartbeat":       {"query": "deep heartbeat thump suspense",        "durationMax": 1.8},
    "impact_thud":     {"query": "heavy cinematic punch impact thud",    "durationMax": 1.5},
    "sword_clash":     {"query": "sword blade metallic clash fight",     "durationMax": 1.5},
    "spear_swish":     {"query": "weapon spear staff air swish",         "durationMax": 1.0},
    "forge_hammer":    {"query": "blacksmith hammer anvil iron clang",   "durationMax": 1.5},
    "fire_burst":      {"query": "flame fire whoosh burst",              "durationMax": 1.8},
    "magic_cast":      {"query": "mystic magic spell shimmer swell",     "durationMax": 2.0},
    "thunder_distant": {"query": "distant thunder rumble storm",         "durationMax": 3.0},
    "door_creak":      {"query": "old wooden door eerie creak",          "durationMax": 2.0},
    "taoist_bell":     {"query": "temple brass bell chime resonance",    "durationMax": 2.5},
    "ghost_whisper":   {"query": "eerie wind ghost whisper horror",      "durationMax": 2.5},
    "monster_low":     {"query": "deep monster growl low rumble",        "durationMax": 2.5},
    "talisman_burn":   {"query": "paper ignite fire sizzle burn",        "durationMax": 1.5},
    "camera_shutter":  {"query": "camera shutter click evidence photo",  "durationMax": 0.8},
    "footstep_gravel": {"query": "footstep walking gravel dirt",         "durationMax": 1.0},
    "wind_howl":       {"query": "cold night wind howl atmosphere",      "durationMax": 3.0},
    "dawn_swell":      {"query": "warm cinematic sunrise pad swell",     "durationMax": 3.0},
    "wolf_howl":       {"query": "distant wolf howl forest night",       "durationMax": 3.5},
    "owl_hoot":        {"query": "forest owl hoot night bird",           "durationMax": 2.5},
    "crow_caw":        {"query": "crow raven caw forest",                "durationMax": 2.0},
    "wind_whistle":    {"query": "whistling wind mountain forest trees", "durationMax": 3.5},
    "ocean_waves":     {"query": "ocean waves crashing rocky shore",     "durationMax": 4.0},
    "river_flow":      {"query": "flowing forest river stream water",    "durationMax": 4.0},
    "lightning_crack": {"query": "close lightning strike thunder crack", "durationMax": 3.2},
    "forest_ambience": {"query": "forest wind leaves rustling ambience", "durationMax": 4.0},
}


def lowpass_1pole(x: np.ndarray, cutoff_hz: float) -> np.ndarray:
    rc = 1.0 / (2.0 * np.pi * max(20.0, cutoff_hz))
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
    raw = rng.normal(0.0, 1.0, max(1, int(SR * dur))).astype(np.float32)
    f = lowpass_1pole(lowpass_1pole(raw, cutoff_hz), cutoff_hz)
    pk = float(np.max(np.abs(f))) or 1.0
    return (f / pk).astype(np.float32)


def synth_sub_boom(dur: float = 1.25) -> np.ndarray:
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    freq = 88.0 * (32.0 / 88.0) ** (t / dur)
    phase = 2 * np.pi * np.cumsum(freq) / SR
    env = np.exp(-3.2 * t) * (1.0 - np.exp(-70.0 * t))
    air = warm_noise(dur, 240.0, 11) * np.exp(-4.8 * t) * 0.24
    return (np.sin(phase) * env * 0.82 + air).astype(np.float32)


def synth_whoosh_soft(dur: float = 0.58) -> np.ndarray:
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    env = np.sin(np.pi * t / dur) ** 1.8
    return ((warm_noise(dur, 540.0, 22) * 0.55 + warm_noise(dur, 190.0, 23) * 0.45) * env * 0.62).astype(np.float32)


def synth_whip_whoosh(dur: float = 0.28) -> np.ndarray:
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    env = np.sin(np.pi * t / dur) ** 1.3
    return (warm_noise(dur, 920.0, 24) * env * 0.60).astype(np.float32)


def synth_pop_soft(dur: float = 0.14) -> np.ndarray:
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    freq = 280.0 + 360.0 * np.exp(-26.0 * t)
    env = np.exp(-24.0 * t) * (1.0 - np.exp(-240.0 * t))
    return (np.sin(2 * np.pi * np.cumsum(freq) / SR) * env * 0.58).astype(np.float32)


def synth_page_flip(dur: float = 0.34) -> np.ndarray:
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    env = (np.sin(np.pi * t / dur) ** 1.5) * (0.65 + 0.35 * np.sin(2 * np.pi * 12 * t))
    return (warm_noise(dur, 1100.0, 27) * env * 0.46).astype(np.float32)


def synth_clock_tick(dur: float = 0.22) -> np.ndarray:
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    click = (np.sin(2 * np.pi * 680.0 * t) * 0.5 + warm_noise(dur, 980.0, 29) * 0.5) * np.exp(-42.0 * t)
    return (click * 0.52).astype(np.float32)


def synth_heartbeat(dur: float = 0.85) -> np.ndarray:
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    b1 = np.sin(2 * np.pi * 58.0 * t) * np.exp(-14.0 * t) * (1.0 - np.exp(-90.0 * t))
    t2 = np.maximum(0.0, t - 0.24)
    b2 = (t >= 0.24) * np.sin(2 * np.pi * 50.0 * t2) * np.exp(-16.0 * t2) * 0.72
    return ((b1 + b2) * 0.85).astype(np.float32)


def synth_impact_thud(dur: float = 0.88) -> np.ndarray:
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    punch = synth_sub_boom(dur) * 0.85
    crunch = warm_noise(dur, 600.0, 33) * np.exp(-11.5 * t) * 0.58
    body = np.sin(2 * np.pi * 135.0 * t) * np.exp(-16.0 * t) * 0.32
    return np.clip(punch + crunch + body, -0.95, 0.95).astype(np.float32)


def synth_sword_clash(dur: float = 0.72) -> np.ndarray:
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    # Warm steel shimmer kept below piercing zone + crisp transient scrape
    ring = (
        0.42 * np.sin(2 * np.pi * 587.0 * t) * np.exp(-5.5 * t)
        + 0.34 * np.sin(2 * np.pi * 880.0 * t) * np.exp(-7.2 * t)
        + 0.24 * np.sin(2 * np.pi * 1175.0 * t) * np.exp(-9.5 * t)
    )
    scrape = warm_noise(dur, 1250.0, 36) * np.exp(-18.0 * t) * 0.55
    thump = np.sin(2 * np.pi * 145.0 * t) * np.exp(-22.0 * t) * 0.40
    return np.clip((ring * 0.52 + scrape + thump) * 0.78, -0.92, 0.92).astype(np.float32)


def synth_spear_swish(dur: float = 0.36) -> np.ndarray:
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    env = np.sin(np.pi * t / dur) ** 1.4
    tone = np.sin(2 * np.pi * (240.0 + 180.0 * (1 - t / dur)) * t) * 0.18
    return ((warm_noise(dur, 780.0, 38) * 0.75 + tone) * env * 0.65).astype(np.float32)


def synth_forge_hammer(dur: float = 0.95) -> np.ndarray:
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    anvil = (
        0.50 * np.sin(2 * np.pi * 440.0 * t) * np.exp(-4.2 * t)
        + 0.35 * np.sin(2 * np.pi * 659.0 * t) * np.exp(-5.4 * t)
        + 0.25 * np.sin(2 * np.pi * 987.0 * t) * np.exp(-7.8 * t)
    )
    hit = np.sin(2 * np.pi * 120.0 * t) * np.exp(-20.0 * t) * 0.55 + warm_noise(dur, 850.0, 40) * np.exp(-24.0 * t) * 0.45
    return np.clip((anvil * 0.55 + hit) * 0.76, -0.92, 0.92).astype(np.float32)


def synth_fire_burst(dur: float = 1.05) -> np.ndarray:
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    env = (1.0 - np.exp(-18.0 * t)) * np.exp(-2.8 * t)
    roar = warm_noise(dur, 420.0, 42) * 0.75 + warm_noise(dur, 160.0, 43) * 0.45
    return (roar * env * 0.74).astype(np.float32)


def synth_magic_cast(dur: float = 1.35) -> np.ndarray:
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    env = np.sin(np.pi * t / dur) ** 1.5
    chord = (
        0.38 * np.sin(2 * np.pi * 392.0 * t)
        + 0.32 * np.sin(2 * np.pi * 523.25 * t)
        + 0.22 * np.sin(2 * np.pi * 659.25 * t)
        + 0.14 * np.sin(2 * np.pi * 784.0 * t)
    )
    shimmer = warm_noise(dur, 900.0, 46) * 0.22
    return ((chord * 0.55 + shimmer) * env * 0.62).astype(np.float32)


def synth_thunder_distant(dur: float = 2.4) -> np.ndarray:
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    env = (1.0 - np.exp(-8.0 * t)) * np.exp(-1.15 * t) * (0.7 + 0.3 * np.sin(2 * np.pi * 2.4 * t))
    rumble = warm_noise(dur, 180.0, 48) * 0.8 + warm_noise(dur, 75.0, 49) * 0.5
    return (rumble * env * 0.75).astype(np.float32)


def synth_door_creak(dur: float = 1.1) -> np.ndarray:
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    env = np.sin(np.pi * t / dur) ** 1.3
    freq = 210.0 + 75.0 * np.sin(2 * np.pi * 2.1 * t) + 18.0 * np.sin(2 * np.pi * 17.0 * t)
    wood = np.sin(2 * np.pi * np.cumsum(freq) / SR) * 0.45 + warm_noise(dur, 520.0, 51) * 0.25
    return (wood * env * 0.52).astype(np.float32)


def synth_taoist_bell(dur: float = 1.8) -> np.ndarray:
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    bell = (
        0.52 * np.sin(2 * np.pi * 493.88 * t) * np.exp(-2.1 * t)
        + 0.30 * np.sin(2 * np.pi * 740.0 * t) * np.exp(-3.1 * t)
        + 0.18 * np.sin(2 * np.pi * 987.77 * t) * np.exp(-4.5 * t)
    )
    return (bell * 0.58).astype(np.float32)


def synth_ghost_whisper(dur: float = 1.8) -> np.ndarray:
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    env = (np.sin(np.pi * t / dur) ** 1.6) * (0.65 + 0.35 * np.sin(2 * np.pi * 3.1 * t))
    airy = warm_noise(dur, 640.0, 54) - warm_noise(dur, 240.0, 54) * 0.65
    return (airy * env * 0.52).astype(np.float32)


def synth_monster_low(dur: float = 2.0) -> np.ndarray:
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    env = np.sin(np.pi * t / dur) ** 1.4
    rumble = np.sin(2 * np.pi * (54.0 + 9.0 * np.sin(2 * np.pi * 1.6 * t)) * t)
    breath = warm_noise(dur, 260.0, 44)
    return ((rumble * 0.45 + breath * 0.55) * env * 0.58).astype(np.float32)


def synth_talisman_burn(dur: float = 0.9) -> np.ndarray:
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    env = (1.0 - np.exp(-24.0 * t)) * np.exp(-3.5 * t)
    return ((warm_noise(dur, 980.0, 57) * 0.6 + warm_noise(dur, 300.0, 58) * 0.4) * env * 0.62).astype(np.float32)


def synth_camera_shutter(dur: float = 0.18) -> np.ndarray:
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    c1 = warm_noise(dur, 1200.0, 61) * np.exp(-55.0 * t)
    t2 = np.maximum(0.0, t - 0.055)
    c2 = (t >= 0.055) * warm_noise(dur, 1050.0, 62) * np.exp(-62.0 * t2) * 0.8
    return ((c1 + c2) * 0.62).astype(np.float32)


def synth_footstep_gravel(dur: float = 0.24) -> np.ndarray:
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    thud = np.sin(2 * np.pi * 92.0 * t) * np.exp(-26.0 * t) * 0.45
    grit = warm_noise(dur, 720.0, 64) * np.exp(-18.0 * t) * 0.55
    return ((thud + grit) * 0.55).astype(np.float32)


def synth_wind_howl(dur: float = 2.4) -> np.ndarray:
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    env = np.sin(np.pi * t / dur) ** 1.5
    w = warm_noise(dur, 420.0, 66) * 0.72 + np.sin(2 * np.pi * (185.0 + 35.0 * np.sin(2 * np.pi * 0.55 * t)) * t) * 0.14
    return (w * env * 0.50).astype(np.float32)


def synth_dawn_swell(dur: float = 2.6) -> np.ndarray:
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    env = np.sin(np.pi * t / dur) ** 1.6
    pad = (
        0.42 * np.sin(2 * np.pi * 146.83 * t)
        + 0.30 * np.sin(2 * np.pi * 220.00 * t)
        + 0.18 * np.sin(2 * np.pi * 293.66 * t)
        + 0.10 * np.sin(2 * np.pi * 369.99 * t)
    )
    breeze = warm_noise(dur, 460.0, 55) * 0.22
    return ((pad * 0.45 + breeze) * env * 0.55).astype(np.float32)


def synth_wolf_howl(dur: float = 2.9) -> np.ndarray:
    """Distant atmospheric forest wolf howl (smooth vocal formant sweep 280 -> 430 -> 310Hz, warm & eerie)."""
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    u = t / dur
    env = (np.sin(np.pi * u) ** 1.35) * (1.0 - np.exp(-6.0 * t))
    f = 275.0 + 160.0 * np.sin(np.pi * np.clip((u - 0.05) / 0.85, 0, 1)) ** 1.2 + 6.5 * np.sin(2 * np.pi * 5.2 * t)
    ph = 2 * np.pi * np.cumsum(f) / SR
    voice = 0.65 * np.sin(ph) + 0.25 * np.sin(2 * ph) + 0.10 * np.sin(3 * ph)
    breath = warm_noise(dur, 580.0, 71) * 0.18
    return ((voice * 0.65 + breath) * env * 0.46).astype(np.float32)


def synth_owl_hoot(dur: float = 1.9) -> np.ndarray:
    """Two-syllable distant forest owl hoot ('hoo... hoo-hoo') kept soft & woody."""
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    def pulse(t0, d, f0, f1):
        u = np.clip((t - t0) / d, 0, 1)
        m = ((t >= t0) & (t <= t0 + d)).astype(np.float32)
        f = f0 + (f1 - f0) * u
        return m * (np.sin(np.pi * u) ** 1.5) * np.sin(2 * np.pi * np.cumsum(f) / SR)
    h1 = pulse(0.10, 0.42, 415.0, 385.0) * 0.85
    h2 = pulse(0.75, 0.26, 425.0, 410.0) * 0.72
    h3 = pulse(1.06, 0.52, 410.0, 360.0) * 0.90
    return ((h1 + h2 + h3) * 0.44).astype(np.float32)


def synth_crow_caw(dur: float = 1.35) -> np.ndarray:
    """Distant raspy crow caw (band-limited warm vocal rasp, never shrill)."""
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    out = np.zeros_like(t, dtype=np.float32)
    for t0, d in [(0.08, 0.34), (0.58, 0.42)]:
        m = (t >= t0) & (t <= t0 + d)
        u = np.clip((t - t0) / d, 0, 1)
        env = m * (np.sin(np.pi * u) ** 1.2)
        f = 540.0 - 95.0 * u + 28.0 * np.sin(2 * np.pi * 42.0 * t)
        rasp = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.55 + warm_noise(dur, 880.0, 74) * 0.45
        out += rasp * env
    return (out * 0.38).astype(np.float32)


def synth_wind_whistle(dur: float = 3.2) -> np.ndarray:
    """Mountain & forest whistling wind sweeping smoothly through trees."""
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    env = np.sin(np.pi * t / dur) ** 1.4
    gust = 0.62 + 0.38 * np.sin(2 * np.pi * 0.45 * t)
    f = 340.0 + 135.0 * np.sin(2 * np.pi * 0.38 * t)
    whistle = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.16
    air = warm_noise(dur, 620.0, 77) * 0.65 + warm_noise(dur, 240.0, 78) * 0.45
    return ((air + whistle) * env * gust * 0.48).astype(np.float32)


def synth_ocean_waves(dur: float = 3.8) -> np.ndarray:
    """Rolling ocean swell + foaming wave crash against coastal rocks + gentle receding wash."""
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    u = t / dur
    swell = np.exp(-((u - 0.36) / 0.22) ** 2)
    crash = np.exp(-((u - 0.44) / 0.09) ** 2)
    recede = np.exp(-((u - 0.68) / 0.24) ** 2) * 0.65
    surf = warm_noise(dur, 920.0, 81) * (swell * 0.55 + crash * 0.95 + recede * 0.50)
    sub = warm_noise(dur, 180.0, 82) * (swell * 0.70 + crash * 0.85)
    return np.clip((surf * 0.65 + sub * 0.55) * 0.68, -0.92, 0.92).astype(np.float32)


def synth_river_flow(dur: float = 3.6) -> np.ndarray:
    """Natural babbling forest river & meandering water ripples (organic non-repetitive modulation)."""
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    env = np.sin(np.pi * t / dur) ** 1.15
    bed = warm_noise(dur, 720.0, 85) * 0.58 + warm_noise(dur, 280.0, 86) * 0.42
    babble = (0.72 + 0.28 * np.sin(2 * np.pi * 2.7 * t) * np.cos(2 * np.pi * 1.1 * t))
    return (bed * babble * env * 0.46).astype(np.float32)


def synth_lightning_crack(dur: float = 2.8) -> np.ndarray:
    """Sharp branching lightning crack followed by rolling deep valley thunder!"""
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    crack = warm_noise(dur, 1800.0, 88) * np.exp(-26.0 * t) * 0.95
    boom = synth_sub_boom(min(1.6, dur))
    boom_pad = np.pad(boom, (0, max(0, len(t) - len(boom))))[: len(t)]
    roll = warm_noise(dur, 190.0, 89) * (1.0 - np.exp(-9.0 * t)) * np.exp(-1.1 * t) * (0.7 + 0.3 * np.sin(2 * np.pi * 3.2 * t))
    return np.clip(crack + boom_pad * 0.75 + roll * 0.78, -0.95, 0.95).astype(np.float32)


def synth_forest_ambience(dur: float = 3.8) -> np.ndarray:
    """Soft forest canopy breeze & rustling falling leaves."""
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    env = np.sin(np.pi * t / dur) ** 1.1
    rustle = warm_noise(dur, 880.0, 92) * (0.65 + 0.35 * np.sin(2 * np.pi * 0.7 * t))
    low = warm_noise(dur, 210.0, 93) * 0.35
    return ((rustle * 0.55 + low) * env * 0.38).astype(np.float32)


FALLBACK_MAP = {
    "sub_boom":        synth_sub_boom,
    "whoosh_soft":     synth_whoosh_soft,
    "whip_whoosh":     synth_whip_whoosh,
    "pop_soft":        synth_pop_soft,
    "page_flip":       synth_page_flip,
    "clock_tick":      synth_clock_tick,
    "heartbeat":       synth_heartbeat,
    "impact_thud":     synth_impact_thud,
    "sword_clash":     synth_sword_clash,
    "spear_swish":     synth_spear_swish,
    "forge_hammer":    synth_forge_hammer,
    "fire_burst":      synth_fire_burst,
    "magic_cast":      synth_magic_cast,
    "thunder_distant": synth_thunder_distant,
    "door_creak":      synth_door_creak,
    "taoist_bell":     synth_taoist_bell,
    "ghost_whisper":   synth_ghost_whisper,
    "monster_low":     synth_monster_low,
    "talisman_burn":   synth_talisman_burn,
    "camera_shutter":  synth_camera_shutter,
    "footstep_gravel": synth_footstep_gravel,
    "wind_howl":       synth_wind_howl,
    "dawn_swell":      synth_dawn_swell,
    "wolf_howl":       synth_wolf_howl,
    "owl_hoot":        synth_owl_hoot,
    "crow_caw":        synth_crow_caw,
    "wind_whistle":    synth_wind_whistle,
    "ocean_waves":     synth_ocean_waves,
    "river_flow":      synth_river_flow,
    "lightning_crack": synth_lightning_crack,
    "forest_ambience": synth_forest_ambience,
}


def decode_audio_mono(path: str) -> np.ndarray:
    tmp_wav = path + ".tmp48k.wav"
    subprocess.run(
        ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", path, "-ar", str(SR), "-ac", "1", tmp_wav],
        check=True,
    )
    data, _ = sf.read(tmp_wav, dtype="float32")
    os.remove(tmp_wav)
    return data.astype(np.float32)


def fetch_mcp_story_pack(needed_types: list[str]) -> dict[str, str]:
    """Optional bridge to EDITORNGHIEPDU SFX MCP API when connected."""
    try:
        from editornghiepdu_sfx import EditorNghiepDuSFX
    except Exception:
        return {}
    found = {}
    try:
        with EditorNghiepDuSFX() as cli:
            ok, _ = cli.check_ready()
            if not ok:
                return {}
            ids = {}
            for sfx_t in set(needed_types):
                q = MCP_STORY_QUERIES.get(sfx_t, {"query": sfx_t.replace("_", " "), "durationMax": 2.0})
                res = cli.call_tool("sfx_search", {"query": q["query"], "durationMax": q["durationMax"], "limit": 2})
                items = (res or {}).get("items") or (res or {}).get("results") or []
                if items:
                    sid = items[0].get("id") or items[0].get("sfxId")
                    if sid:
                        ids[sfx_t] = sid
            if ids:
                r = cli.call_tool("sfx_resolve", {"ids": list(ids.values())})
                by_id = {}
                for it in (r or {}).get("items") or (r or {}).get("resolved") or []:
                    p = it.get("path") or it.get("localPath") or it.get("filePath")
                    if p and os.path.isfile(p):
                        by_id[it.get("id") or it.get("sfxId")] = p
                for k, sid in ids.items():
                    if sid in by_id:
                        found[k] = by_id[sid]
    except Exception:
        pass
    return found


def load_real_or_fallback(sfx_type: str, assets_dir: str, mcp_pack: dict[str, str]) -> np.ndarray:
    # 1. Local Foley asset
    if os.path.isdir(assets_dir):
        for ext in (".wav", ".mp3", ".ogg", ".flac"):
            cand = os.path.join(assets_dir, f"{sfx_type}{ext}")
            if os.path.isfile(cand):
                return decode_audio_mono(cand)
    # 2. EDITORNGHIEPDU real SFX API
    if sfx_type in mcp_pack and os.path.isfile(mcp_pack[sfx_type]):
        return decode_audio_mono(mcp_pack[sfx_type])
    # 3. Warm anti-harshness fallback synth
    fn = FALLBACK_MAP.get(sfx_type, synth_whoosh_soft)
    return fn()


def build_sfx_track(cues: list[dict], total_dur: float, out_wav: str, assets_dir: str = DEFAULT_ASSETS_DIR) -> None:
    """Render full stereo SFX track with mandatory Anti-Harshness mastering chain."""
    n_total = max(SR, int(round((total_dur + 0.5) * SR)))
    mix = np.zeros(n_total, dtype=np.float32)

    mcp_pack = fetch_mcp_story_pack([c.get("type", "whoosh_soft") for c in cues])
    cache: dict[str, np.ndarray] = {}

    for c in cues:
        t0 = float(c.get("time", 0.0))
        sfx_type = str(c.get("type", "whoosh_soft"))
        gain = float(c.get("gain", 0.58))
        if sfx_type not in cache:
            cache[sfx_type] = load_real_or_fallback(sfx_type, assets_dir, mcp_pack)
        clip = cache[sfx_type] * gain
        i0 = max(0, int(round(t0 * SR)))
        i1 = min(n_total, i0 + len(clip))
        if i1 > i0:
            mix[i0:i1] += clip[: i1 - i0]

    raw_wav = out_wav + ".raw.wav"
    sf.write(raw_wav, np.clip(mix, -0.98, 0.98), SR, subtype="PCM_16")

    # Mandatory Anti-Harshness Cinema Filter Chain
    af = (
        "highpass=f=32,lowpass=f=4800,"
        "equalizer=f=1300:t=q:w=1.3:g=-3.0,"
        "equalizer=f=2500:t=q:w=1.4:g=-5.0,"
        "acompressor=threshold=-16dB:ratio=2.4:attack=6:release=140,"
        "alimiter=limit=0.52"
    )
    subprocess.run(
        ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", raw_wav,
         "-af", af, "-ar", str(SR), "-ac", "2", "-c:a", "pcm_s16le", out_wav],
        check=True,
    )
    os.remove(raw_wav)


def build_chapter_bgm(chapters: list[dict], total_dur: float, out_wav: str) -> None:
    """Synthesize warm, non-fatiguing multi-chapter cinematic BGM that adapts mood per chapter!
    chapters: [{ "t0": 0.0, "t1": 12.0, "mood": "folktale_warm"|"mystery"|"epic_battle"|"horror_drone"|"true_crime_pulse"|"emotional_outro" }]
    """
    n_total = max(SR, int(round((total_dur + 0.5) * SR)))
    t_all = np.linspace(0, n_total / SR, n_total, endpoint=False)
    mix_l = np.zeros(n_total, dtype=np.float32)
    mix_r = np.zeros(n_total, dtype=np.float32)

    if not chapters:
        chapters = [{"t0": 0.0, "t1": total_dur, "mood": "folktale_warm"}]

    MOOD_CHORDS = {
        "folktale_warm":    ([146.83, 220.00, 293.66, 329.63], 0.35, False),  # D sus2 pentatonic warm
        "mystery":          ([110.00, 164.81, 196.00, 261.63], 0.45, True),   # Am7 moody
        "epic_battle":      ([98.00,  146.83, 196.00, 233.08], 1.15, True),   # Gm driving war pulse
        "horror_drone":     ([73.42,  110.00, 155.56, 220.00], 0.25, False),  # D diminished eerie drone
        "true_crime_pulse": ([82.41,  123.47, 164.81, 196.00], 1.35, True),   # Em investigative pulse
        "emotional_outro":  ([130.81, 196.00, 246.94, 293.66], 0.30, False),  # Cmaj9 heartfelt
    }

    MOOD_CHORDS["battle_epic"] = MOOD_CHORDS["epic_battle"]
    MOOD_CHORDS["playful_intro"] = ([196., 246.94, 293.66, 392.], .9, True)
    for ch in chapters:
        t0 = max(0.0, float(ch.get("t0", 0.0)))
        t1 = min(total_dur + 0.4, float(ch.get("t1", total_dur)))
        if t1 <= t0 + 0.1:
            continue
        mood = str(ch.get("mood", "folktale_warm"))
        freqs, pulse_hz, use_beat = MOOD_CHORDS.get(mood, MOOD_CHORDS["folktale_warm"])

        # Overlap adjacent pads so the music does not drop to zero at every change.
        t0 = max(0., t0 - .40)
        t1 = min(total_dur, t1 + .40)
        i0 = int(round(t0 * SR))
        i1 = min(n_total, int(round(t1 * SR)))
        t = t_all[i0:i1] - t0
        dur = max(0.2, (i1 - i0) / SR)

        # Warm breathing stereo pad
        pad_l = np.zeros_like(t, dtype=np.float32)
        pad_r = np.zeros_like(t, dtype=np.float32)
        for fi, f0 in enumerate(freqs):
            w = [0.42, 0.28, 0.18, 0.12][fi]
            sw = 0.72 + 0.28 * np.sin(2 * np.pi * (0.14 + fi * 0.05) * t)
            pad_l += (w * sw * np.sin(2 * np.pi * f0 * t)).astype(np.float32)
            pad_r += (w * sw * np.sin(2 * np.pi * (f0 * 1.003) * t + 0.4)).astype(np.float32)

        if mood in ("playful_intro", "folktale_warm", "emotional_outro"):
            # Short pentatonic plucks with alternating stereo placement.
            step = .34 if mood == "playful_intro" else .53
            for j, start in enumerate(np.arange(0, dur, step)):
                degree = (0, 2, 4, 7, 9, 7, 4, 2, 0, 4, 2, 7)[j % 12]
                freq = 2 * freqs[0] * 2**(degree/12)
                k = int(start*SR)
                tau = t[k:k+SR] - t[k] if k < len(t) else np.array([])
                phase = 2*np.pi*freq*tau
                note = (.28 * (1-np.exp(-350*tau)) * np.exp(-7*tau)
                        * (np.sin(phase) + .22*np.sin(2*phase)))
                pad_l[k:k+len(note)] += note * (.78 if j%2 else 1)
                pad_r[k:k+len(note)] += note * (1 if j%2 else .78)

        # Gentle rhythmic low pulse for epic/crime/mystery chapters
        if use_beat:
            beat_env = np.exp(-8.5 * ((t * pulse_hz) % 1.0))
            sub = (np.sin(2 * np.pi * freqs[0] * 0.5 * t) * beat_env * 0.32).astype(np.float32)
            pad_l += sub
            pad_r += sub

        # Smooth crossfade envelope at chapter boundaries (1.2s in/out)
        xf = min(1.2, dur * 0.35)
        env = np.minimum(1.0, t / xf) * np.minimum(1.0, (dur - t) / xf)
        mix_l[i0:i1] += pad_l * env * 0.32
        mix_r[i0:i1] += pad_r * env * 0.32

    for ch in chapters:
        for start, stop in ch.get("breaks", []):
            distance = np.maximum(start - t_all, t_all - stop)
            gain = .06 + .94 * np.clip(distance / .19, 0, 1)
            mix_l *= gain
            mix_r *= gain
    stereo = np.stack([mix_l, mix_r], axis=1)
    raw = out_wav + ".raw.wav"
    sf.write(raw, np.clip(stereo, -0.92, 0.92), SR, subtype="PCM_16")
    fade_st = max(0.5, total_dur - 1.8)
    subprocess.run(
        ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", raw,
         "-af", f"lowpass=f=2400,loudnorm=I=-18:TP=-2:LRA=5,afade=t=in:d=0.9,afade=t=out:st={fade_st:.3f}:d=1.8",
         "-ar", str(SR), "-ac", "2", "-c:a", "pcm_s16le", out_wav],
        check=True,
    )
    os.remove(raw)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--cues", required=True, help="Path to cues.json")
    ap.add_argument("--out", required=True, help="Output sfx_track.wav")
    ap.add_argument("--bgm-out", help="Optional output bgm_track.wav (multi-chapter adaptive)")
    ap.add_argument("--assets-dir", default=DEFAULT_ASSETS_DIR)
    args = ap.parse_args()

    with open(args.cues, "r", encoding="utf-8") as f:
        data = json.load(f)

    total_dur = float(data["totalDuration"])
    build_sfx_track(data.get("cues", []), total_dur, args.out, args.assets_dir)
    print(f"Built storytelling SFX track -> {args.out}")
    if args.bgm_out:
        build_chapter_bgm(data.get("chapters", []), total_dur, args.bgm_out)
        print(f"Built multi-chapter BGM track -> {args.bgm_out}")


if __name__ == "__main__":
    main()
