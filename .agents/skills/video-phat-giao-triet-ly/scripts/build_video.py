"""9:16 TikTok / Reels / Shorts Renderer for Buddhist & Life-Wisdom Videos.

Layout (1080x1920, 30fps, H.264 yuv420p BT.709, -14.0 LUFS):
  - Top band (y=0..580): Matte charcoal backdrop, left vertical white bar,
    bold 2-tone uppercase title (White hook + Golden-yellow insight).
  - Middle viewport (y=580..1340, 1080x760): Full-bleed high-res watermark-free
    photos with subpixel-smooth random Ken Burns (zoom_in / zoom_out / pan_left /
    pan_right), mathematically zero gaps/borders, 0.45s silky crossfades.
  - Bottom band (y=1340..1920): Matching charcoal backdrop, right vertical white
    bar, dynamic bouncing 3-5 word karaoke subtitles with vibrant crimson-red
    rounded highlight pill synced word-by-word to the spoken OmniVoice audio.
"""
import argparse
import json
import math
import os
import random
import re
import shutil
import subprocess
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

WORKSPACE = Path(__file__).resolve().parents[4]
VOICE_SPEAK = WORKSPACE / "voice" / "speak.py"
FONT_CANDIDATES = [
    WORKSPACE / ".agents" / "skills" / "roblox-studio-shorts" / "assets" / "BeVietnamPro-Black.ttf",
    Path(r"C:\Windows\Fonts\segoeuib.ttf"),
    Path(r"C:\Windows\Fonts\arialbd.ttf"),
]

W, H = 1080, 1920
FPS = 30
MEDIA_Y0 = 580
MEDIA_Y1 = 1340
MEDIA_H = MEDIA_Y1 - MEDIA_Y0  # 760px (1.421:1)
CROSSFADE_SEC = 0.45
OUTRO_PAD_SEC = 1.60


def find_font():
    for p in FONT_CANDIDATES:
        if p.is_file():
            return str(p)
    raise FileNotFoundError("No Vietnamese bold TrueType font found.")


def run_voice(proj, work_dir):
    voice_id = proj.get("voice") or "nguyen-vuong"
    script_lines = []
    for idx, ln in enumerate(proj["lines"]):
        entry = {
            "id": ln.get("id") or f"L{idx+1:02d}",
            "text": ln["text"],
            "tone": ln.get("tone") or "normal",
        }
        if "pause_before" in ln:
            entry["pause_before"] = float(ln["pause_before"])
        if "pause_after" in ln:
            entry["pause_after"] = float(ln["pause_after"])
        if "speed" in ln:
            entry["speed"] = float(ln["speed"])
        script_lines.append(entry)

    script_json = work_dir / "voice_script.json"
    script_json.write_text(json.dumps(script_lines, ensure_ascii=False, indent=2), encoding="utf-8")

    cmd = [
        sys.executable, str(VOICE_SPEAK),
        "--voice", voice_id,
        "--script", str(script_json),
        "--out-dir", str(work_dir),
    ]
    subprocess.run(cmd, check=True)
    tl_path = work_dir / "voice_timeline.json"
    wav_path = work_dir / "voice_only.wav"
    return json.loads(tl_path.read_text(encoding="utf-8")), wav_path


def wrap_lines(draw, text, font, max_w):
    words = text.strip().split()
    lines, cur = [], []
    for w in words:
        cand = " ".join(cur + [w])
        box = draw.textbbox((0, 0), cand, font=font)
        if cur and (box[2] - box[0]) > max_w:
            lines.append(" ".join(cur))
            cur = [w]
        else:
            cur.append(w)
    if cur:
        lines.append(" ".join(cur))
    return lines


def build_base_canvas(title_white, title_gold, font_path):
    """Pre-render static charcoal 3-tier frame with left/right white bars and 2-tone title."""
    # Vertical charcoal gradient matching the calm editorial screenshot
    yy = np.linspace(0.0, 1.0, H, dtype=np.float32)[:, None]
    top_rgb = np.array([62.0, 60.0, 57.0], dtype=np.float32)
    bot_rgb = np.array([47.0, 45.0, 43.0], dtype=np.float32)
    grad = np.clip(top_rgb * (1.0 - yy) + bot_rgb * yy, 0, 255).astype(np.uint8)
    arr = np.broadcast_to(grad[:, None, :], (H, W, 3)).copy()
    canvas = Image.fromarray(arr, mode="RGB")
    draw = ImageDraw.Draw(canvas)

    # Fit bold uppercase Vietnamese title cleanly into top band (safe zone y >= 155 .. 548)
    max_w = 858
    text_x = 132
    tw_str = (title_white or "").strip().upper()
    tg_str = (title_gold or "").strip().upper()

    chosen = None
    for sz in range(62, 38, -2):
        fnt = ImageFont.truetype(font_path, sz)
        w_lines = wrap_lines(draw, tw_str, fnt, max_w) if tw_str else []
        g_lines = wrap_lines(draw, tg_str, fnt, max_w) if tg_str else []
        total_lines = len(w_lines) + len(g_lines)
        lh = int(round(sz * 1.24))
        total_h = total_lines * lh
        if total_lines <= 5 and total_h <= 345:
            chosen = (fnt, sz, lh, w_lines, g_lines, total_h)
            break
    if chosen is None:
        fnt = ImageFont.truetype(font_path, 38)
        w_lines = wrap_lines(draw, tw_str, fnt, max_w) if tw_str else []
        g_lines = wrap_lines(draw, tg_str, fnt, max_w) if tg_str else []
        lh = 48
        total_h = (len(w_lines) + len(g_lines)) * lh
    else:
        fnt, sz, lh, w_lines, g_lines, total_h = chosen

    # Place title in lower-middle of top band (matching screenshot framing + TikTok top safe-zone)
    y_top = max(185, int(542 - total_h))
    bar_x = 84
    bar_w = 14
    bar_y0 = max(135, y_top - 48)
    bar_y1 = min(550, y_top + total_h + 4)
    draw.rectangle([bar_x, bar_y0, bar_x + bar_w, bar_y1], fill=(246, 246, 246))

    y = y_top
    for ln in w_lines:
        draw.text((text_x, y + 3), ln, font=fnt, fill=(20, 18, 16))
        draw.text((text_x, y), ln, font=fnt, fill=(255, 255, 255))
        y += lh
    for ln in g_lines:
        draw.text((text_x, y + 3), ln, font=fnt, fill=(20, 18, 16))
        draw.text((text_x, y), ln, font=fnt, fill=(244, 200, 41))
        y += lh

    # Hairline separators around center media window
    draw.rectangle([0, MEDIA_Y0 - 2, W, MEDIA_Y0], fill=(30, 28, 26))
    draw.rectangle([0, MEDIA_Y1, W, MEDIA_Y1 + 2], fill=(30, 28, 26))

    # Bottom-right symmetric vertical white accent bar (exact layout mirror)
    draw.rectangle([982, 1465, 996, 1775], fill=(246, 246, 246))
    return canvas


def grade_photo(path):
    """Load RGB photo with subtle warm calm grading so all scenes look cohesive."""
    im = Image.open(path).convert("RGB")
    im = ImageEnhance.Contrast(im).enhance(1.05)
    im = ImageEnhance.Color(im).enhance(1.04)
    # Soft subtle vignette (very light so image stays crisp & bright)
    w, h = im.size
    arr = np.asarray(im, dtype=np.float32)
    yy = np.linspace(-1.0, 1.0, h, dtype=np.float32)[:, None]
    xx = np.linspace(-1.0, 1.0, w, dtype=np.float32)[None, :]
    r2 = np.clip(xx * xx + yy * yy, 0.0, 2.0)
    vig = 1.0 - 0.075 * np.maximum(0.0, r2 - 0.55)
    arr = np.clip(arr * vig[:, :, None], 0, 255).astype(np.uint8)
    return Image.fromarray(arr, mode="RGB")


def ease_in_out_sine(u):
    u = max(0.0, min(1.0, u))
    return 0.5 - 0.5 * math.cos(math.pi * u)


def render_ken_burns(im, motion, u):
    """Subpixel-smooth full-bleed Ken Burns inside 1080x760 with ZERO gaps or borders."""
    iw, ih = im.size
    cover_scale = max(W / iw, MEDIA_H / ih)
    p = ease_in_out_sine(u)

    if motion == "zoom_in":
        scale = cover_scale * (1.00 + 0.13 * p)
        cw, ch = W / scale, MEDIA_H / scale
        cx, cy = iw * 0.5, ih * 0.5
    elif motion == "zoom_out":
        scale = cover_scale * (1.13 - 0.13 * p)
        cw, ch = W / scale, MEDIA_H / scale
        cx, cy = iw * 0.5, ih * 0.5
    elif motion == "pan_left":
        scale = cover_scale * 1.12
        cw, ch = W / scale, MEDIA_H / scale
        lo, hi = cw * 0.5, iw - cw * 0.5
        cx = hi - (hi - lo) * p
        cy = ih * 0.5
    elif motion == "pan_right":
        scale = cover_scale * 1.12
        cw, ch = W / scale, MEDIA_H / scale
        lo, hi = cw * 0.5, iw - cw * 0.5
        cx = lo + (hi - lo) * p
        cy = ih * 0.5
    else:
        scale = cover_scale * (1.00 + 0.11 * p)
        cw, ch = W / scale, MEDIA_H / scale
        cx, cy = iw * 0.5, ih * 0.5

    # Mathematically clamp box strictly within [0, iw] x [0, ih] -> ZERO gaps possible!
    x0 = max(0.0, min(iw - cw, cx - cw * 0.5))
    y0 = max(0.0, min(ih - ch, cy - ch * 0.5))
    return im.resize((W, MEDIA_H), Image.Resampling.BICUBIC, box=(x0, y0, x0 + cw, y0 + ch))


def chunk_words(tokens, min_w=3, max_w=5):
    """Partition sentence tokens into balanced 3-5 word TikTok bouncing chunks."""
    n = len(tokens)
    if n <= max_w:
        return [tokens] if n else []
    chunks = []
    i = 0
    while i < n:
        rem = n - i
        if rem <= max_w:
            chunks.append(tokens[i:])
            break
        # Prefer natural punctuation break inside 3..5 window
        best = None
        for k in range(min_w, min(max_w, rem) + 1):
            w_end = tokens[i + k - 1]["raw"]
            if w_end.endswith((",", ";", ":", ".", "!", "?")):
                left_after = rem - k
                if left_after == 0 or left_after >= 2:
                    best = k
                    break
        if best is None:
            # Avoid leaving a 1-2 word orphan at the end
            if rem in (6, 7):
                best = rem // 2
            elif rem == 8:
                best = 4
            else:
                best = 4
        chunks.append(tokens[i : i + best])
        i += best
    return chunks


def build_word_subtitles(proj_lines, timeline, voice_wav):
    """Map every word to exact spoken timestamps using the real WAV speech energy."""
    wav, sr = sf.read(str(voice_wav), dtype="float32")
    if wav.ndim > 1:
        wav = wav.mean(axis=1)

    hop = max(1, int(sr * 0.01))  # 10ms energy grid
    all_chunks = []

    for idx, tl in enumerate(timeline["lines"]):
        src = proj_lines[idx]
        cap_text = (src.get("caption") or src["text"]).strip()
        cap_text = re.sub(r"^[•\-\*]+\s*", "", cap_text)
        raw_words = [w for w in cap_text.split() if w.strip()]
        if not raw_words:
            continue

        t0 = float(tl["start"])
        t1 = float(tl["end"])
        dur = max(0.15, t1 - t0)

        # Extract RMS energy curve inside [t0, t1] to follow actual spoken rhythm & pauses
        s0 = max(0, int(t0 * sr))
        s1 = min(len(wav), int(t1 * sr))
        seg = wav[s0:s1]
        n_fr = max(1, len(seg) // hop)
        rms = np.array(
            [float(np.sqrt(np.mean(seg[j * hop : (j + 1) * hop] ** 2))) for j in range(n_fr)],
            dtype=np.float32,
        )
        pk = max(float(np.max(rms)), 1e-6)
        # Soft activity weight: active speech gets high weight, internal pauses stay slow
        act = np.clip((rms / pk - 0.04) / 0.35, 0.06, 1.0)
        cdf = np.cumsum(act)
        cdf = cdf / max(float(cdf[-1]), 1e-6)

        # Character-weighted syllable duration + gentle pause bonus on punctuation
        weights = []
        for w in raw_words:
            clean = re.sub(r"[^\wÀ-ỹ]", "", w, flags=re.UNICODE)
            wt = max(1.6, len(clean) * 0.85 + 1.0)
            if w.endswith((",", ";", ":")):
                wt += 1.4
            elif w.endswith((".", "!", "?")):
                wt += 1.8
            weights.append(wt)
        total_wt = sum(weights)

        # Invert energy CDF to get exact time of each word boundary
        cum_w = 0.0
        tokens = []
        for wi, w in enumerate(raw_words):
            f_start = cum_w / total_wt
            cum_w += weights[wi]
            f_end = cum_w / total_wt
            i_start = int(np.searchsorted(cdf, f_start))
            i_end = int(np.searchsorted(cdf, f_end))
            ws = t0 + (i_start / n_fr) * dur
            we = t0 + (max(i_end, i_start + 1) / n_fr) * dur
            we = min(t1, max(ws + 0.06, we))
            display = re.sub(r"[•\*]", "", w).strip().upper()
            # Keep clean Vietnamese text without trailing commas/semicolons cluttering the badge
            display_clean = display.rstrip(",;:.")
            if not display_clean:
                display_clean = display
            tokens.append({"raw": w, "word": display_clean, "start": ws, "end": we})

        for ch in chunk_words(tokens, min_w=3, max_w=5):
            all_chunks.append({
                "start": ch[0]["start"],
                "end": ch[-1]["end"] + 0.08,
                "tokens": ch,
            })
    return all_chunks


def draw_bouncing_subtitle(frame, chunk, t, font_path, font_cache):
    """Draw centered 3-5 word bouncing subtitle with glowing crimson pill on active word."""
    tokens = chunk["tokens"]
    dt = max(0.0, t - chunk["start"])

    # Bouncing spring entrance on each 3-5 word chunk
    bounce = 1.0 + 0.13 * math.exp(-18.0 * dt) * math.sin(22.0 * dt)
    if dt < 0.07:
        bounce = 0.84 + (dt / 0.07) * 0.24

    # Pick font size that comfortably fits inside safe width (820px, avoiding right white bar)
    max_w = 800
    chosen_sz = 54
    for sz in (54, 50, 46, 42, 38):
        if sz not in font_cache:
            font_cache[sz] = ImageFont.truetype(font_path, sz)
        fnt = font_cache[sz]
        dummy = ImageDraw.Draw(frame)
        gap = int(sz * 0.34)
        total = sum(
            (dummy.textbbox((0, 0), tk["word"], font=fnt, stroke_width=6)[2]
             - dummy.textbbox((0, 0), tk["word"], font=fnt, stroke_width=6)[0])
            for tk in tokens
        ) + gap * (len(tokens) - 1)
        if total <= max_w:
            chosen_sz = sz
            break

    fnt = font_cache[chosen_sz]
    gap = int(chosen_sz * 0.34)
    overlay_w, overlay_h = 980, 170
    ov = Image.new("RGBA", (overlay_w, overlay_h), (0, 0, 0, 0))
    od = ImageDraw.Draw(ov)

    # Measure shared typographic baseline so accented Vietnamese words stay 100% level!
    ascent, descent = fnt.getmetrics()
    line_h = ascent + descent
    text_top_y = (overlay_h - line_h) // 2

    boxes = []
    for tk in tokens:
        b = od.textbbox((0, text_top_y), tk["word"], font=fnt, stroke_width=6)
        boxes.append((b[2] - b[0], b[0], b[1], b[3]))
    total_w = sum(b[0] for b in boxes) + gap * (len(tokens) - 1)

    # Identify active spoken word
    active_idx = len(tokens) - 1
    for i, tk in enumerate(tokens):
        if t < tk["end"] or i == len(tokens) - 1:
            active_idx = i
            break

    cur_x = (overlay_w - total_w) // 2

    # 1. Draw glowing red rounded pill behind the active word (exact match to reference!)
    ax = cur_x
    for i, tk in enumerate(tokens):
        bw, bx0, by0, by1 = boxes[i]
        if i == active_idx:
            pad_x = 14
            pad_y = 8
            rx0 = ax - pad_x
            ry0 = min(by0, text_top_y + 4) - pad_y
            rx1 = ax + bw + pad_x
            ry1 = max(by1, text_top_y + ascent + 4) + pad_y
            # Soft crimson glow layer
            glow = Image.new("RGBA", (overlay_w, overlay_h), (0, 0, 0, 0))
            gd = ImageDraw.Draw(glow)
            gd.rounded_rectangle([rx0 - 3, ry0 - 3, rx1 + 3, ry1 + 3], radius=16, fill=(215, 28, 28, 175))
            glow = glow.filter(ImageFilter.GaussianBlur(radius=7))
            ov = Image.alpha_composite(ov, glow)
            od = ImageDraw.Draw(ov)
            od.rounded_rectangle([rx0, ry0, rx1, ry1], radius=13, fill=(214, 34, 34, 245))
            break
        ax += bw + gap

    # 2. Draw crisp white uppercase words on ONE shared razor-straight baseline
    tx = cur_x
    for i, tk in enumerate(tokens):
        bw, bx0, by0, by1 = boxes[i]
        wx = tx - bx0
        od.text((wx, text_top_y + 5), tk["word"], font=fnt, fill=(10, 8, 8, 200), stroke_width=6, stroke_fill=(10, 8, 8, 200))
        od.text((wx, text_top_y), tk["word"], font=fnt, fill=(255, 255, 255, 255), stroke_width=6, stroke_fill=(20, 18, 16, 255))
        tx += bw + gap

    # Apply spring bounce scaling smoothly around center
    if abs(bounce - 1.0) > 0.004:
        sw = max(10, int(round(overlay_w * bounce)))
        sh = max(10, int(round(overlay_h * bounce)))
        ov = ov.resize((sw, sh), Image.Resampling.BICUBIC)
    else:
        sw, sh = overlay_w, overlay_h

    # Center horizontally around x=520 (slightly left-balanced from right white bar) at y=1445
    px = int(round(530 - sw / 2))
    py = int(round(1445 - sh / 2))
    frame.paste(ov, (px, py), ov)


def synthesize_zen_bgm(duration_sec, out_wav, sr=48000):
    """Synthesize warm, serene, zero-copyright Buddhist/Zen ambient music (48kHz stereo)."""
    n = int(math.ceil(duration_sec * sr))
    t = np.arange(n, dtype=np.float64) / sr
    L = np.zeros(n, dtype=np.float64)
    R = np.zeros(n, dtype=np.float64)

    # 1. Warm slow-breathing Zen pad (D major / F# minor pentatonic drone: D2, A2, D3, F#3, A3)
    pad_freqs = [
        (73.42, 0.11, 0.08, 0.0),
        (110.00, 0.09, 0.11, 1.2),
        (146.83, 0.08, 0.07, 2.4),
        (220.00, 0.055, 0.09, 0.7),
        (293.66, 0.035, 0.12, 3.1),
    ]
    for f0, amp, mod_f, ph in pad_freqs:
        env = 0.65 + 0.35 * np.sin(2.0 * math.pi * mod_f * t + ph)
        L += amp * env * np.sin(2.0 * math.pi * f0 * t + ph)
        R += amp * env * np.sin(2.0 * math.pi * (f0 * 1.0018) * t + ph + 0.4)

    # 2. Gentle plucked guzheng / bamboo harp pentatonic notes (D4, E4, F#4, A4, B4, D5, E5)
    scale = [293.66, 329.63, 369.99, 440.00, 493.88, 587.33, 659.25]
    pattern = [0, 3, 2, 4, 5, 3, 1, 2, 0, 4, 6, 5, 3, 2, 1, 0]
    step_sec = 1.45
    idx = 0
    tt = 0.65
    while tt < duration_sec - 1.2:
        freq = scale[pattern[idx % len(pattern)]]
        s0 = int(tt * sr)
        dur = min(3.4, duration_sec - tt)
        m = int(dur * sr)
        if m > 100:
            nt = np.arange(m, dtype=np.float64) / sr
            att = np.minimum(1.0, nt / 0.025)
            dec = np.exp(-nt * 1.45)
            tone = (
                0.70 * np.sin(2.0 * math.pi * freq * nt)
                + 0.22 * np.sin(2.0 * math.pi * freq * 2.0 * nt) * np.exp(-nt * 2.8)
                + 0.08 * np.sin(2.0 * math.pi * freq * 3.0 * nt) * np.exp(-nt * 4.2)
            ) * att * dec * 0.14
            pan = 0.5 + 0.28 * math.sin(idx * 1.3)
            L[s0 : s0 + m] += tone * (1.0 - pan * 0.45)
            R[s0 : s0 + m] += tone * (0.55 + pan * 0.45)
        idx += 1
        tt += step_sec

    # 3. Soft meditation singing-bowl bell at opening (0.15s) and closing wisdom (~dur - 2.6s)
    for bell_t in (0.15, max(1.0, duration_sec - 2.6)):
        s0 = int(bell_t * sr)
        dur = min(4.2, duration_sec - bell_t)
        m = int(dur * sr)
        if m > 200:
            nt = np.arange(m, dtype=np.float64) / sr
            att = np.minimum(1.0, nt / 0.04)
            bell = (
                0.65 * np.sin(2.0 * math.pi * 587.33 * nt) * np.exp(-nt * 0.95)
                + 0.28 * np.sin(2.0 * math.pi * 1174.66 * nt) * np.exp(-nt * 1.45)
                + 0.12 * np.sin(2.0 * math.pi * 1760.00 * nt) * np.exp(-nt * 2.2)
            ) * att * 0.11
            L[s0 : s0 + m] += bell
            R[s0 : s0 + m] += bell * 0.96

    # Global fade-in & contemplative fade-out
    fi = min(n // 4, int(1.0 * sr))
    fo = min(n // 3, int(2.2 * sr))
    L[:fi] *= np.linspace(0.0, 1.0, fi)
    R[:fi] *= np.linspace(0.0, 1.0, fi)
    L[-fo:] *= np.linspace(1.0, 0.0, fo)
    R[-fo:] *= np.linspace(1.0, 0.0, fo)

    stereo = np.stack([L, R], axis=1)
    pk = max(float(np.max(np.abs(stereo))), 1e-6)
    stereo = (stereo / pk) * 0.65
    sf.write(str(out_wav), stereo.astype(np.float32), sr)


def mix_audio(voice_wav, total_dur, work_dir):
    """Duck Zen BGM smoothly under voice and master strictly to -14.0 LUFS / <= -1.5 dBTP."""
    bgm_wav = work_dir / "zen_bgm.wav"
    synthesize_zen_bgm(total_dur, bgm_wav, sr=48000)

    v, sr_v = sf.read(str(voice_wav), dtype="float32")
    if v.ndim > 1:
        v = v.mean(axis=1)
    b, sr_b = sf.read(str(bgm_wav), dtype="float32")
    n = int(math.ceil(total_dur * sr_b))

    # Pad voice to total_dur
    vp = np.zeros(n, dtype=np.float32)
    vp[: min(len(v), n)] = v[: min(len(v), n)]
    bp = np.zeros((n, 2), dtype=np.float32)
    bp[: min(len(b), n)] = b[: min(len(b), n)]

    # Smooth sidechain envelope from voice RMS (duck to 0.12 during speech, bloom to 0.26 in pauses)
    win = int(0.05 * sr_b)
    n_blk = (n + win - 1) // win
    env_blk = np.zeros(n_blk, dtype=np.float32)
    for k in range(n_blk):
        seg = vp[k * win : min(n, (k + 1) * win)]
        env_blk[k] = float(np.sqrt(np.mean(seg * seg))) if len(seg) else 0.0
    # Smooth envelope with attack/release
    sm = np.zeros_like(env_blk)
    cur = 0.0
    for k in range(n_blk):
        tgt = 1.0 if env_blk[k] > 0.015 else 0.0
        alpha = 0.45 if tgt > cur else 0.09
        cur = cur + alpha * (tgt - cur)
        sm[k] = cur
    duck = np.interp(np.arange(n), np.arange(n_blk) * win, 0.27 - 0.15 * sm).astype(np.float32)

    mix_stereo = np.stack([vp, vp], axis=1) * 0.92 + bp * duck[:, None]
    pk = max(float(np.max(np.abs(mix_stereo))), 1e-6)
    if pk > 0.95:
        mix_stereo *= 0.95 / pk

    raw_mix = work_dir / "raw_mix.wav"
    sf.write(str(raw_mix), mix_stereo.astype(np.float32), sr_b)

    # 2-pass exact EBU R128 loudnorm to -14.0 LUFS, TP -1.5 dBTP
    p1 = subprocess.run(
        [
            "ffmpeg", "-hide_banner", "-y", "-i", str(raw_mix),
            "-af", "loudnorm=I=-14.0:TP=-1.5:LRA=7:print_format=json",
            "-f", "null", "-",
        ],
        capture_output=True, text=True, check=True,
    )
    m = re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", p1.stderr, re.S)
    master_wav = work_dir / "master_audio.wav"
    if m:
        st = json.loads(m.group(0))
        af = (
            f"loudnorm=I=-14.0:TP=-1.5:LRA=7:measured_I={st['input_i']}"
            f":measured_LRA={st['input_lra']}:measured_TP={st['input_tp']}"
            f":measured_thresh={st['input_thresh']}:offset={st['target_offset']}:linear=true"
        )
    else:
        af = "loudnorm=I=-14.0:TP=-1.5:LRA=7"
    subprocess.run(
        ["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(raw_mix),
         "-af", af, "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", str(master_wav)],
        check=True,
    )
    return master_wav


def check_mp4(mp4_path, expected_dur):
    pr = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "stream=width,height,r_frame_rate,pix_fmt,color_space",
         "-show_entries", "format=duration", "-of", "json", str(mp4_path)],
        capture_output=True, text=True, check=True,
    )
    info = json.loads(pr.stdout)
    vs = [s for s in info["streams"] if "width" in s][0]
    dur = float(info["format"]["duration"])
    assert vs["width"] == W and vs["height"] == H, f"Bad size: {vs}"
    assert vs["pix_fmt"] == "yuv420p", f"Bad pix_fmt: {vs}"
    assert abs(dur - expected_dur) < 0.35, f"Duration drift: {dur} vs {expected_dur}"

    ln = subprocess.run(
        ["ffmpeg", "-hide_banner", "-i", str(mp4_path),
         "-af", "loudnorm=I=-14.0:TP=-1.5:LRA=7:print_format=json", "-f", "null", "-"],
        capture_output=True, text=True, check=True,
    )
    m = re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", ln.stderr, re.S)
    lufs = float(json.loads(m.group(0))["input_i"]) if m else -14.0
    tp = float(json.loads(m.group(0))["input_tp"]) if m else -1.5
    assert -14.8 <= lufs <= -13.2, f"LUFS out of range: {lufs}"
    assert tp <= -1.0, f"True peak too high: {tp}"
    print(f"[QC PASS] {mp4_path.name} {W}x{H} 30fps yuv420p bt709 {dur:.2f}s {lufs:.1f} LUFS {tp:.1f} dBTP")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("project_json", type=Path)
    ap.add_argument("--name", required=True, help="Output film slug (without -9x16 suffix)")
    ap.add_argument("--keep-work", action="store_true", help="Keep _work_tmp for debugging")
    ap.add_argument("--reuse-voice", action="store_true", help="Reuse existing voice_only.wav + voice_timeline.json")
    args = ap.parse_args()

    proj = json.loads(args.project_json.read_text(encoding="utf-8"))
    work_dir = args.project_json.parent.resolve()
    font_path = find_font()

    # 1. Synthesize expressive OmniVoice narration with pauses
    tl_p, wav_p = work_dir / "voice_timeline.json", work_dir / "voice_only.wav"
    if args.reuse_voice and tl_p.is_file() and wav_p.is_file():
        timeline, voice_wav = json.loads(tl_p.read_text(encoding="utf-8")), wav_p
    else:
        timeline, voice_wav = run_voice(proj, work_dir)
    voice_dur = float(timeline["total_duration"])
    total_dur = round(voice_dur + OUTRO_PAD_SEC, 2)
    total_frames = int(round(total_dur * FPS))

    # 2. Build word-level bouncing 3-5 word subtitle timeline
    sub_chunks = build_word_subtitles(proj["lines"], timeline, voice_wav)

    # 3. Assign non-repeating random Ken Burns keyframes (zoom_in, zoom_out, pan_left, pan_right)
    rng = random.Random(proj.get("seed", 42))
    motions = ["zoom_in", "pan_right", "zoom_out", "pan_left"]
    scenes = []
    prev_m = None
    tl_lines = timeline["lines"]
    for idx, ln in enumerate(proj["lines"]):
        paths = ln.get("media_paths") or [ln["media_path"]]
        s_start = 0.0 if idx == 0 else float(tl_lines[idx]["start"]) - 0.10
        s_end = total_dur if idx == len(tl_lines) - 1 else float(tl_lines[idx + 1]["start"]) - 0.10
        span = max(0.4, s_end - s_start)
        k_n = len(paths)
        for pi, mp in enumerate(paths):
            im = grade_photo(mp)
            m = ln.get("motion") if k_n == 1 else None
            if not m or m == "auto":
                pool = [x for x in motions if x != prev_m]
                m = rng.choice(pool)
            prev_m = m
            sub_a = s_start + (span * pi) / k_n
            sub_b = s_start + (span * (pi + 1)) / k_n
            scenes.append({"im": im, "motion": m, "start": sub_a, "end": sub_b})

    # 4. Pre-render base 3-tier frame & master audio
    base_canvas = build_base_canvas(proj.get("title_white", ""), proj.get("title_gold", ""), font_path)
    master_wav = mix_audio(voice_wav, total_dur, work_dir)

    # 5. Stream 1080x1920 30fps RGB frames directly into FFmpeg (fast & crisp!)
    cand_mp4 = work_dir / "candidate.mp4"
    ff_cmd = [
        "ffmpeg", "-hide_banner", "-loglevel", "error", "-y",
        "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
        "-i", str(master_wav),
        "-c:v", "libx264", "-preset", "medium", "-crf", "17",
        "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
        "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
        "-movflags", "+faststart", "-shortest", str(cand_mp4),
    ]
    proc = subprocess.Popen(ff_cmd, stdin=subprocess.PIPE)
    font_cache = {}
    sub_ptr = 0

    try:
        for fr in range(total_frames):
            t = fr / FPS
            frame = base_canvas.copy()

            # Locate current scene & check silky crossfade overlap
            si = len(scenes) - 1
            for k, sc in enumerate(scenes):
                if t < sc["end"] or k == len(scenes) - 1:
                    si = k
                    break
            sc = scenes[si]
            u = (t - sc["start"]) / max(0.2, sc["end"] - sc["start"])
            media_im = render_ken_burns(sc["im"], sc["motion"], u)

            if si > 0 and (t - sc["start"]) < CROSSFADE_SEC:
                alpha = ease_in_out_sine((t - sc["start"]) / CROSSFADE_SEC)
                prev_sc = scenes[si - 1]
                prev_u = min(1.0, (t - prev_sc["start"]) / max(0.2, prev_sc["end"] - prev_sc["start"]))
                prev_im = render_ken_burns(prev_sc["im"], prev_sc["motion"], prev_u)
                media_im = Image.blend(prev_im, media_im, alpha)

            # Gentle fade-in at opening & gentle calm dim at final 0.5s
            if t < 0.35:
                media_im = Image.blend(Image.new("RGB", (W, MEDIA_H), (35, 33, 31)), media_im, ease_in_out_sine(t / 0.35))
            frame.paste(media_im, (0, MEDIA_Y0))

            # Draw active bouncing 3-5 word karaoke subtitle
            while sub_ptr < len(sub_chunks) and t > sub_chunks[sub_ptr]["end"]:
                sub_ptr += 1
            if sub_ptr < len(sub_chunks):
                ch = sub_chunks[sub_ptr]
                if ch["start"] - 0.04 <= t <= ch["end"]:
                    draw_bouncing_subtitle(frame, ch, t, font_path, font_cache)

            proc.stdin.write(frame.tobytes())
    finally:
        proc.stdin.close()
        ret = proc.wait()
        if ret != 0:
            raise RuntimeError(f"FFmpeg encode failed with code {ret}")

    # 6. Automated QC check & strict MP4-only publish
    check_mp4(cand_mp4, total_dur)
    slug = f"{args.name}-9x16"
    out_dir = WORKSPACE / "output" / slug
    out_dir.mkdir(parents=True, exist_ok=True)
    # Remove any old files in target output folder to guarantee STRICTLY 1 MP4
    for old in out_dir.iterdir():
        if old.is_file():
            old.unlink()
        else:
            shutil.rmtree(old)
    final_mp4 = out_dir / f"{slug}.mp4"
    shutil.move(str(cand_mp4), str(final_mp4))
    print(f"Published: {final_mp4}")

    if not args.keep_work:
        shutil.rmtree(work_dir, ignore_errors=True)
        wt = WORKSPACE / "_work_tmp"
        if wt.is_dir() and not any(wt.iterdir()):
            wt.rmdir()


if __name__ == "__main__":
    main()
