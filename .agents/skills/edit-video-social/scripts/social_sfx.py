"""Pro Anti-Harshness Social Commercial SFX & Upbeat Lifestyle Beat BGM Generator.
Generates crisp, warm, ear-friendly social editing SFX (whoosh, bubble pop, check tick,
price slash swish, warm sub-drop, celebratory chime, coupon flutter, CTA click) + modern chill beat BGM!"""
import json
import math
import os
import subprocess
import wave
import numpy as np

SR = 48000


def load_real_sfx(path, max_sec=1.6, target_peak=0.32):
    """Decode any real SFX audio file (WAV/MP3/OGG/FLAC) from EDITORNGHIEPDU into clean 48kHz mono float32."""
    p = subprocess.run(
        ["ffmpeg", "-hide_banner", "-loglevel", "error", "-i", path,
         "-t", f"{max_sec:.2f}",
         "-af", "highpass=f=45,lowpass=f=6200,afade=t=out:st=" + f"{max(0.1, max_sec - 0.12):.2f}:d=0.12",
         "-ar", str(SR), "-ac", "1", "-f", "f32le", "-"],
        capture_output=True, check=True,
    )
    arr = np.frombuffer(p.stdout, dtype=np.float32).copy()
    if len(arr) == 0:
        return None
    pk = float(np.max(np.abs(arr)))
    if pk > 1e-6:
        arr *= (target_peak / pk)
    return arr


def lowpass_1pole(x, fc, sr=SR):
    a = 1.0 - math.exp(-2.0 * math.pi * fc / sr)
    y = np.empty_like(x, dtype=np.float32)
    cur = 0.0
    for i in range(len(x)):
        cur += a * (float(x[i]) - cur)
        y[i] = cur
    return y


def sfx_whoosh(dur=0.28, amp=0.22):
    n = int(dur * SR)
    rng = np.random.default_rng(101)
    t = np.arange(n, dtype=np.float32) / SR
    noise = rng.standard_normal(n).astype(np.float32)
    env = np.sin(np.pi * t / dur) ** 1.6
    # Warm filtered air swish (< 1.8 kHz, never harsh)
    return (lowpass_1pole(noise, 1450.0) * env * amp).astype(np.float32)


def sfx_pop(dur=0.11, f0=360.0, f1=640.0, amp=0.26):
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    f = f0 + (f1 - f0) * (1.0 - np.exp(-t * 36.0))
    ph = 2.0 * np.pi * np.cumsum(f) / SR
    env = np.exp(-t * 28.0) * (1.0 - np.exp(-t * 420.0))
    return (np.sin(ph) * env * amp).astype(np.float32)


def sfx_tick(dur=0.09, amp=0.24):
    return sfx_pop(dur=dur, f0=520.0, f1=980.0, amp=amp)


def sfx_slash(dur=0.24, amp=0.26):
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    rng = np.random.default_rng(202)
    noise = lowpass_1pole(rng.standard_normal(n).astype(np.float32), 2100.0)
    f = 950.0 * np.exp(-t * 9.5) + 180.0
    sweep = np.sin(2.0 * np.pi * np.cumsum(f) / SR)
    env = np.exp(-t * 10.0) * (1.0 - np.exp(-t * 180.0))
    return ((0.65 * noise + 0.35 * sweep) * env * amp).astype(np.float32)


def sfx_sub_drop(dur=0.45, amp=0.34):
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    f = 135.0 * np.exp(-t * 7.5) + 48.0
    ph = 2.0 * np.pi * np.cumsum(f) / SR
    env = np.exp(-t * 5.2) * (1.0 - np.exp(-t * 250.0))
    return (np.sin(ph) * env * amp).astype(np.float32)


def sfx_chime(dur=0.52, amp=0.22):
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    env = np.exp(-t * 5.5) * (1.0 - np.exp(-t * 240.0))
    # Warm major triad bell (C5 + E5 + G5 — clean, pleasant, under 1.2 kHz!)
    sig = 0.55 * np.sin(2 * np.pi * 523.25 * t) + 0.30 * np.sin(2 * np.pi * 659.25 * t) + 0.15 * np.sin(2 * np.pi * 783.99 * t)
    return (sig * env * amp).astype(np.float32)


def build_social_audio(beats, total_dur, out_sfx_wav, out_bgm_wav, use_api=True):
    n_tot = int(math.ceil((total_dur + 0.5) * SR))
    sL = np.zeros(n_tot, dtype=np.float32)
    sR = np.zeros(n_tot, dtype=np.float32)

    # Pull real studio SFX from EDITORNGHIEPDU SFX API when connected!
    real_clips = {}
    if use_api:
        try:
            from editornghiepdu_sfx import EditorNghiepDuSFX
            with EditorNghiepDuSFX() as cli:
                pack, _ = cli.fetch_role_pack()
            for role, fp in pack.items():
                clip = load_real_sfx(fp, max_sec=1.5, target_peak=0.32)
                if clip is not None:
                    real_clips[role] = clip
            if real_clips:
                print(f"[EDITORNGHIEPDU API] Loaded {len(real_clips)} real SFX roles: {sorted(real_clips.keys())}")
        except Exception as e:
            print(f"[INFO] EDITORNGHIEPDU API unavailable ({e}); using built-in warm SFX fallback.")

    def get_clip(role, fallback_arr):
        return real_clips.get(role, fallback_arr)

    def place(bufL, bufR, sec, arr, pan=0.0):
        idx = int(max(0.0, sec) * SR)
        if idx >= len(bufL):
            return
        end = min(len(bufL), idx + len(arr))
        seg = arr[: end - idx]
        bufL[idx:end] += seg * math.sqrt(0.5 * (1.0 - pan))
        bufR[idx:end] += seg * math.sqrt(0.5 * (1.0 + pan))

    # 1. Place beat-synchronized SFX (real EDITORNGHIEPDU files first, fallback to warm synth)!
    for i, b in enumerate(beats):
        t0 = float(b["t0"])
        dur = max(0.4, float(b["t1"]) - t0)
        tp = b["type"]
        if i > 0:
            place(sL, sR, max(0.0, t0 - 0.06), get_clip("whoosh", sfx_whoosh(0.24, 0.22)), 0.0)
        if tp == "hook":
            place(sL, sR, t0 + 0.02, get_clip("sub_drop", sfx_sub_drop(0.38, 0.28)), 0.0)
            place(sL, sR, t0 + min(1.2, dur * 0.35), get_clip("pop", sfx_pop(0.11, 380, 720, 0.24)), 0.0)
        elif tp == "bridge":
            place(sL, sR, t0 + 0.02, get_clip("pop", sfx_pop(0.12, 420, 820, 0.26)), 0.0)
        elif tp == "retail_anchor":
            for j, st in enumerate(b.get("item_times", [])):
                place(sL, sR, t0 + st, get_clip("pop", sfx_pop(0.11, 340 + j * 45, 620 + j * 60, 0.25)), -0.15 if j % 2 == 0 else 0.15)
            t_tot = t0 + b.get("total_time", dur * 0.68)
            place(sL, sR, t_tot, get_clip("sub_drop", sfx_sub_drop(0.42, 0.30)), 0.0)
            place(sL, sR, t_tot + 0.06, get_clip("chime", sfx_chime(0.45, 0.18)), 0.0)
        elif tp == "combo_hero":
            place(sL, sR, t0 + 0.35, get_clip("sub_drop", sfx_sub_drop(0.48, 0.34)), 0.0)
            place(sL, sR, t0 + 0.40, get_clip("chime", sfx_chime(0.55, 0.22)), 0.0)
            items = b.get("items", [])
            for j, st in enumerate(b.get("item_times", [])):
                if j < len(items) and items[j].get("gift"):
                    place(sL, sR, t0 + st, get_clip("chime", sfx_chime(0.48, 0.24)), 0.1)
                else:
                    place(sL, sR, t0 + st, get_clip("tick", sfx_tick(0.09, 0.24)), 0.0)
        elif tp == "price_slash":
            t_sl = t0 + b.get("slash_time", dur * 0.24)
            t_sv = t0 + b.get("save_time", dur * 0.50)
            place(sL, sR, t_sl, get_clip("slash", sfx_slash(0.24, 0.28)), 0.0)
            place(sL, sR, t_sv, get_clip("sub_drop", sfx_sub_drop(0.42, 0.30)), 0.0)
            place(sL, sR, t_sv + 0.05, get_clip("chime", sfx_chime(0.55, 0.24)), 0.0)
        elif tp == "bonus_coupons":
            for j in range(b.get("coupon_count", 3)):
                place(sL, sR, t0 + 0.25 + j * 0.20, get_clip("coupon", sfx_pop(0.10, 440 + j * 65, 760 + j * 80, 0.23)), (j - 1) * 0.25)
            place(sL, sR, t0 + b.get("val_time", dur * 0.42), get_clip("chime", sfx_chime(0.52, 0.24)), 0.0)
        elif tp == "scarcity":
            place(sL, sR, t0 + 0.05, get_clip("sub_drop", sfx_sub_drop(0.40, 0.30)), 0.0)
            place(sL, sR, t0 + b.get("deadline_time", dur * 0.42), get_clip("tick", sfx_tick(0.10, 0.25)), 0.0)
        elif tp == "cta_geo":
            place(sL, sR, t0 + b.get("cta_time", dur * 0.28), get_clip("cta", sfx_chime(0.55, 0.24)), 0.0)

    def write_wav(path, L, R, norm_peak=0.72):
        pk = max(float(np.max(np.abs(L))), float(np.max(np.abs(R))), 1e-6)
        g = min(1.0, norm_peak / pk)
        pcm = np.clip(np.stack([L * g, R * g], axis=1) * 32767.0, -32768, 32767).astype(np.int16)
        with wave.open(path, "wb") as wf:
            wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(SR); wf.writeframes(pcm.tobytes())

    write_wav(out_sfx_wav, sL, sR, norm_peak=0.75)

    # 2. Modern upbeat automotive/commercial chill-beat BGM (112 BPM, warm chords + clean pulse!)
    bL = np.zeros(n_tot, dtype=np.float32)
    bR = np.zeros(n_tot, dtype=np.float32)
    bpm = 112.0
    step_s = 60.0 / bpm / 2.0  # eighth note (~0.268s)
    chords = [
        [220.00, 261.63, 329.63],  # Am
        [174.61, 220.00, 261.63],  # F
        [261.63, 329.63, 392.00],  # C
        [196.00, 246.94, 293.66],  # G
    ]
    n_steps = int(total_dur / step_s)
    for st in range(n_steps):
        sec = st * step_s
        ch = chords[(st // 8) % len(chords)]
        # Soft warm kick on beats 0, 4, 6
        if st % 8 in (0, 4, 6):
            place(bL, bR, sec, sfx_sub_drop(0.18, 0.22), 0.0)
        # Warm Rhodes-like chord pluck on beat 0 & 3
        if st % 8 in (0, 3):
            dur_c = step_s * 3.2
            nc = int(dur_c * SR)
            tc = np.arange(nc, dtype=np.float32) / SR
            env = np.exp(-tc * 3.2) * (1.0 - np.exp(-tc * 120.0))
            sig = sum(np.sin(2 * np.pi * f * tc) for f in ch) * (0.065 * env)
            place(bL, bR, sec, sig.astype(np.float32), -0.15 if st % 8 == 0 else 0.15)
        # Subtle warm hi-hat pulse
        if st % 2 == 1:
            nh = int(0.035 * SR)
            rng = np.random.default_rng(st + 500)
            th = np.arange(nh, dtype=np.float32) / SR
            hat = lowpass_1pole(rng.standard_normal(nh).astype(np.float32), 3800.0) * np.exp(-th * 85.0) * 0.045
            place(bL, bR, sec, hat.astype(np.float32), 0.18)

    # Smooth fade-out last 1.8s
    fo = min(n_tot, int(1.8 * SR))
    bL[-fo:] *= np.linspace(1, 0, fo, dtype=np.float32)
    bR[-fo:] *= np.linspace(1, 0, fo, dtype=np.float32)
    write_wav(out_bgm_wav, bL, bR, norm_peak=0.65)
    print(f"Generated SFX ({out_sfx_wav}) + BGM ({out_bgm_wav})")


if __name__ == "__main__":
    import sys
    with open(sys.argv[1], "r", encoding="utf-8") as f:
        data = json.load(f)
    build_social_audio(data["beats"], float(data["total_duration"]), sys.argv[2], sys.argv[3])
