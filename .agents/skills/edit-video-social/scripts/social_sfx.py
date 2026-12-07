"""Refined, Silky-Smooth Social Commercial SFX & Optional Fallback BGM Generator (Edit video social v2).
Designed for natural, non-stiff, non-spammy commercial sound design:
  - swoosh       : Silky resonant bandpass air sweep on scene / card transitions
  - pop          : Soft, warm, organic bubble-pop on bullet rows & coupon cards
  - counter_rise : Ascending pitch & volume whoosh/tick crescendo as price counters roll up!
  - cash_coin    : Tasteful, delicate metallic coin/cash sparkle ONLY on key total/combo/savings moments (never spammed!)
  - bling        : Crystalline 3-note shimmer sparkle on GIFT badge, 3 Coupons & CTA keyword button
  - slash        : Crisp silky air-cut swipe when crossing out old retail price

Automatically pulls real studio SFX from EDITORNGHIEPDU API when connected, seamlessly falling back to
these refined studio-shaped curves when offline/no token.
"""
import json
import math
import os
import subprocess
import wave
import numpy as np

SR = 48000


def _biquad_bandpass(x, f0, q=1.4, sr=SR):
    w0 = 2.0 * math.pi * f0 / sr
    alpha = math.sin(w0) / (2.0 * q)
    b0 = alpha
    b2 = -alpha
    a0 = 1.0 + alpha
    a1 = -2.0 * math.cos(w0)
    a2 = 1.0 - alpha
    b0 /= a0; b2 /= a0; a1 /= a0; a2 /= a0
    y = np.zeros_like(x, dtype=np.float32)
    x1 = x2 = y1 = y2 = 0.0
    for i in range(len(x)):
        xi = float(x[i])
        yi = b0 * xi + b2 * x2 - a1 * y1 - a2 * y2
        y[i] = yi
        x2 = x1; x1 = xi; y2 = y1; y1 = yi
    return y


def lowpass_1pole(x, fc, sr=SR):
    a = 1.0 - math.exp(-2.0 * math.pi * fc / sr)
    y = np.empty_like(x, dtype=np.float32)
    cur = 0.0
    for i in range(len(x)):
        cur += a * (float(x[i]) - cur)
        y[i] = cur
    return y


def load_real_sfx(path, max_sec=1.5, target_peak=0.28):
    """Decode any real SFX audio file from EDITORNGHIEPDU into clean 48kHz mono float32."""
    p = subprocess.run(
        ["ffmpeg", "-hide_banner", "-loglevel", "error", "-i", path,
         "-t", f"{max_sec:.2f}",
         "-af", f"highpass=f=50,lowpass=f=6800,afade=t=in:d=0.008,afade=t=out:st={max(0.08, max_sec - 0.14):.2f}:d=0.14",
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


def sfx_swoosh(dur=0.34, amp=0.20):
    """Silky, airy transition swoosh (soft warm breathy sweep — never stiff or harsh!)."""
    n = int(dur * SR)
    rng = np.random.default_rng(101)
    t = np.arange(n, dtype=np.float32) / SR
    noise = rng.standard_normal(n).astype(np.float32)
    # Dual-band silky air blend: low body (420 Hz) + airy sheen (1350 Hz) fading smoothly
    lo = _biquad_bandpass(noise, 440.0, q=1.1)
    hi = _biquad_bandpass(noise, 1320.0, q=1.3)
    u = t / dur
    env = (np.sin(np.pi * u) ** 1.8)
    mix = lo * (1.0 - 0.35 * u) + hi * (0.55 * np.sin(np.pi * u))
    pk = max(float(np.max(np.abs(mix * env))), 1e-6)
    return ((mix * env) * (amp / pk)).astype(np.float32)


def sfx_pop(dur=0.10, f0=290.0, f1=640.0, amp=0.22):
    """Soft, round, organic UI bubble-pop for bullets & cards (smooth rounded attack, zero click)."""
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    # Smooth pitch rise mimicking a real mouth/bubble pop
    f = f0 + (f1 - f0) * (1.0 - np.exp(-t * 42.0))
    ph = 2.0 * np.pi * np.cumsum(f) / SR
    env = np.exp(-t * 32.0) * (1.0 - np.exp(-t * 320.0))
    sig = 0.82 * np.sin(ph) + 0.18 * np.sin(2.0 * ph) * np.exp(-t * 50.0)
    return (sig * env * amp).astype(np.float32)


def sfx_counter_rise(dur=0.46, amp=0.20):
    """Ascending volume & pitch vút sweep matching rolling price numbers (0 -> target price)!"""
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    u = t / dur
    # Smooth rising airy whoosh + soft ascending marimba-like micro-ticks that crescendo cleanly!
    rng = np.random.default_rng(303)
    air = _biquad_bandpass(rng.standard_normal(n).astype(np.float32), 950.0, q=1.5)
    air_env = (u ** 1.6) * np.exp(-np.maximum(0, u - 0.85) * 18.0) * 0.45
    out = air * air_env
    # 7 ultra-soft ascending micro-pops increasing in pitch & volume
    for k in range(7):
        pos = int((k / 7.5) * dur * 0.82 * SR)
        g = 0.28 + 0.72 * (k / 6.0)
        p = sfx_pop(dur=0.055, f0=360.0 + k * 65.0, f1=620.0 + k * 105.0, amp=amp * 0.72 * g)
        end = min(n, pos + len(p))
        out[pos:end] += p[: end - pos]
    pk = max(float(np.max(np.abs(out))), 1e-6)
    return (out * (amp / pk)).astype(np.float32)


def sfx_cash_coin(dur=0.42, amp=0.18):
    """Tasteful, subtle metallic coin / cash-register sparkle (clean & light — never loud or spammy!)."""
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    # Double gentle coin clink (t=0 and t=0.065s) in pleasant crystalline bell register
    def coin_ping(t_arr, f_base, decay):
        e = np.exp(-t_arr * decay) * (1.0 - np.exp(-t_arr * 500.0))
        return (0.62 * np.sin(2 * np.pi * f_base * t_arr)
                + 0.26 * np.sin(2 * np.pi * (f_base * 1.502) * t_arr) * np.exp(-t_arr * 8.0)
                + 0.12 * np.sin(2 * np.pi * (f_base * 2.008) * t_arr) * np.exp(-t_arr * 14.0)) * e
    sig = coin_ping(t, 1760.0, 11.5) * 0.65
    off = int(0.068 * SR)
    if off < n:
        t2 = np.arange(n - off, dtype=np.float32) / SR
        sig[off:] += coin_ping(t2, 2349.3, 8.5) * 0.90  # D7 bright ring!
    pk = max(float(np.max(np.abs(sig))), 1e-6)
    return (sig * (amp / pk)).astype(np.float32)


def sfx_bling(dur=0.52, amp=0.19):
    """Sparkling 'bling / blind' crystalline shimmer for GIFT badge, Coupons & glowing CTA button!"""
    n = int(dur * SR)
    out = np.zeros(n, dtype=np.float32)
    notes = [(0.00, 1046.50, 0.70), (0.045, 1318.51, 0.85), (0.095, 1567.98, 0.90), (0.145, 2093.00, 1.00)]
    for delay, freq, gain in notes:
        st = int(delay * SR)
        if st >= n:
            continue
        t = np.arange(n - st, dtype=np.float32) / SR
        env = np.exp(-t * 8.2) * (1.0 - np.exp(-t * 360.0))
        tone = (0.78 * np.sin(2 * np.pi * freq * t) + 0.22 * np.sin(2 * np.pi * freq * 2.0 * t) * np.exp(-t * 14.0))
        out[st:] += tone * env * gain
    pk = max(float(np.max(np.abs(out))), 1e-6)
    return (out * (amp / pk)).astype(np.float32)


def sfx_slash(dur=0.22, amp=0.20):
    """Silky quick air-cut swish for diagonal price slash."""
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    rng = np.random.default_rng(202)
    noise = _biquad_bandpass(rng.standard_normal(n).astype(np.float32), 1650.0, q=1.2)
    f = 820.0 * np.exp(-t * 11.0) + 210.0
    sweep = np.sin(2.0 * np.pi * np.cumsum(f) / SR) * 0.25
    env = np.sin(np.pi * (t / dur)) ** 1.4 * np.exp(-t * 4.5)
    mix = (0.78 * noise + sweep) * env
    pk = max(float(np.max(np.abs(mix))), 1e-6)
    return (mix * (amp / pk)).astype(np.float32)


def build_social_audio(beats, total_dur, out_sfx_wav, out_bgm_wav=None, use_api=True):
    n_tot = int(math.ceil((total_dur + 0.6) * SR))
    sL = np.zeros(n_tot, dtype=np.float32)
    sR = np.zeros(n_tot, dtype=np.float32)

    # Pull real studio SFX from EDITORNGHIEPDU SFX API when connected!
    real_clips = {}
    if use_api:
        try:
            from editornghiepdu_sfx import EditorNghiepDuSFX
            with EditorNghiepDuSFX() as cli:
                pack, _ = cli.fetch_role_pack(["whoosh", "pop", "counter_rise", "cash_coin", "bling", "slash"])
            for role, fp in pack.items():
                clip = load_real_sfx(fp, max_sec=1.3, target_peak=0.24)
                if clip is not None:
                    real_clips[role] = clip
            if real_clips:
                print(f"[EDITORNGHIEPDU API] Loaded {len(real_clips)} real SFX roles: {sorted(real_clips.keys())}")
        except Exception as e:
            print(f"[INFO] EDITORNGHIEPDU API unavailable ({e}); using silky studio SFX fallback.")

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

    # 1. Refined, musical, non-spammy beat-synchronized SFX placement!
    for i, b in enumerate(beats):
        t0 = float(b["t0"])
        dur = max(0.4, float(b["t1"]) - t0)
        tp = b["type"]
        # Soft swoosh on every scene / card transition!
        if i > 0:
            place(sL, sR, max(0.0, t0 - 0.08), get_clip("whoosh", sfx_swoosh(0.32, 0.20)), 0.0)

        if tp == "hook":
            place(sL, sR, t0 + 0.02, get_clip("whoosh", sfx_swoosh(0.30, 0.18)), 0.0)
            place(sL, sR, t0 + min(1.2, dur * 0.35), get_clip("pop", sfx_pop(0.10, 320, 680, 0.22)), 0.0)
        elif tp == "bridge":
            place(sL, sR, t0 + 0.02, get_clip("pop", sfx_pop(0.10, 360, 740, 0.22)), 0.0)
        elif tp == "retail_anchor":
            # Crisp soft POP on every bullet row!
            for j, st in enumerate(b.get("item_times", [])):
                place(sL, sR, t0 + st, get_clip("pop", sfx_pop(0.095, 310 + j * 45, 620 + j * 55, 0.22)), -0.14 if j % 2 == 0 else 0.14)
            # Ascending counter rise + tasteful cash coin ONLY on Total!
            t_tot = t0 + b.get("total_time", dur * 0.68)
            place(sL, sR, t_tot, get_clip("counter_rise", sfx_counter_rise(0.45, 0.19)), 0.0)
            place(sL, sR, t_tot + 0.40, get_clip("cash_coin", sfx_cash_coin(0.38, 0.17)), 0.0)
        elif tp == "combo_hero":
            # Ascending counter rise -> tasteful cash coin on Hero Combo Price!
            place(sL, sR, t0 + 0.32, get_clip("counter_rise", sfx_counter_rise(0.46, 0.20)), 0.0)
            place(sL, sR, t0 + 0.74, get_clip("cash_coin", sfx_cash_coin(0.40, 0.18)), 0.0)
            # Soft POP on normal checklist bullets, sparkling BLING on GIFT badge!
            items = b.get("items", [])
            for j, st in enumerate(b.get("item_times", [])):
                if j < len(items) and items[j].get("gift"):
                    place(sL, sR, t0 + st, get_clip("bling", sfx_bling(0.48, 0.20)), 0.12)
                else:
                    place(sL, sR, t0 + st, get_clip("pop", sfx_pop(0.09, 360 + j * 55, 700 + j * 65, 0.21)), 0.0)
        elif tp == "price_slash":
            t_sl = t0 + b.get("slash_time", dur * 0.24)
            t_sv = t0 + b.get("save_time", dur * 0.50)
            place(sL, sR, t_sl, get_clip("slash", sfx_slash(0.22, 0.20)), 0.0)
            place(sL, sR, t_sv, get_clip("counter_rise", sfx_counter_rise(0.44, 0.20)), 0.0)
            place(sL, sR, t_sv + 0.40, get_clip("cash_coin", sfx_cash_coin(0.42, 0.19)), 0.0)
        elif tp == "bonus_coupons":
            # Soft POP on each of the 3 coupon cards + sparkling BLING on 300K total!
            for j in range(b.get("coupon_count", 3)):
                place(sL, sR, t0 + 0.25 + j * 0.20, get_clip("pop", sfx_pop(0.09, 380 + j * 60, 740 + j * 70, 0.20)), (j - 1) * 0.24)
            place(sL, sR, t0 + b.get("val_time", dur * 0.42), get_clip("bling", sfx_bling(0.52, 0.21)), 0.0)
        elif tp == "scarcity":
            place(sL, sR, t0 + b.get("deadline_time", dur * 0.42), get_clip("pop", sfx_pop(0.10, 380, 760, 0.20)), 0.0)
        elif tp == "cta_geo":
            # Sparkling BLING right as the glowing CTA keyword button pops!
            place(sL, sR, t0 + b.get("cta_time", dur * 0.28), get_clip("bling", sfx_bling(0.52, 0.20)), 0.0)

    def write_wav(path, L, R, norm_peak=0.72):
        pk = max(float(np.max(np.abs(L))), float(np.max(np.abs(R))), 1e-6)
        g = min(1.0, norm_peak / pk)
        pcm = np.clip(np.stack([L * g, R * g], axis=1) * 32767.0, -32768, 32767).astype(np.int16)
        with wave.open(path, "wb") as wf:
            wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(SR); wf.writeframes(pcm.tobytes())

    write_wav(out_sfx_wav, sL, sR, norm_peak=0.70)

    # 2. Optional fallback chill beat BGM only if caller did not supply a custom client bgm_file
    if out_bgm_wav:
        bL = np.zeros(n_tot, dtype=np.float32)
        bR = np.zeros(n_tot, dtype=np.float32)
        bpm = 112.0
        step_s = 60.0 / bpm / 2.0
        chords = [[220.00, 261.63, 329.63], [174.61, 220.00, 261.63], [261.63, 329.63, 392.00], [196.00, 246.94, 293.66]]
        for st in range(int(total_dur / step_s)):
            sec = st * step_s
            ch = chords[(st // 8) % len(chords)]
            if st % 8 in (0, 3):
                dur_c = step_s * 3.2
                tc = np.arange(int(dur_c * SR), dtype=np.float32) / SR
                env = np.exp(-tc * 3.2) * (1.0 - np.exp(-tc * 120.0))
                sig = sum(np.sin(2 * np.pi * f * tc) for f in ch) * (0.065 * env)
                place(bL, bR, sec, sig.astype(np.float32), -0.15 if st % 8 == 0 else 0.15)
        fo = min(n_tot, int(1.8 * SR))
        bL[-fo:] *= np.linspace(1, 0, fo, dtype=np.float32)
        bR[-fo:] *= np.linspace(1, 0, fo, dtype=np.float32)
        write_wav(out_bgm_wav, bL, bR, norm_peak=0.60)
    print(f"Generated refined SFX ({out_sfx_wav})")


if __name__ == "__main__":
    import sys
    with open(sys.argv[1], "r", encoding="utf-8") as f:
        data = json.load(f)
    build_social_audio(data["beats"], float(data["total_duration"]), sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else None)
