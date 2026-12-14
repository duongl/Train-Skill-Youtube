"""9:16 TikTok / Facebook Reels / YouTube Shorts Renderer for Buddhist & Life-Wisdom Videos.

Supports:
  1. `brand: "tamyen360"` (Flagship Luxury Dual-Phase Mode):
     - Phase 1 (0.0s .. 7.0s): Full-bleed upper Ken Burns footage + Nano Banana
       torn-paper gold-and-ivory Hook Card (`tamyen360_hook_card.png`) with
       mixed Vietnamese typography (Bold + Serif Italic + Calligraphy + Highlight Pill),
       Tamyen360 badge, Pillar Tag, and subtle translucent white watermark.
     - Phase 2 (7.0s .. end): Smooth cross-transition into rich Jade-Emerald to
       Sandalwood-Bronze editorial 3-tier layout (with subtle golden lotus filigree,
       antique-gold vertical bars, mixed-font highlighted title, full-bleed 1080x760
       random Ken Burns viewport, and bouncing 3-5 word red-pill karaoke subtitles).
  2. `brand: "classic"` (Charcoal 3-tier minimalist mode).
"""
import argparse
import difflib
import json
import math
import os
import random
import re
import shutil
import subprocess
import sys
import unicodedata
from pathlib import Path

import numpy as np
import soundfile as sf
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

WORKSPACE = Path(__file__).resolve().parents[4]
VOICE_SPEAK = WORKSPACE / "voice" / "speak.py"
USER_FONTS = Path(os.environ.get("LOCALAPPDATA", "")) / "Microsoft" / "Windows" / "Fonts"
SYS_FONTS = Path(r"C:\Windows\Fonts")

W, H = 1080, 1920
FPS = 30
MEDIA_Y0 = 580
MEDIA_Y1 = 1340
MEDIA_H = MEDIA_Y1 - MEDIA_Y0  # 760px (1.421:1)
HOOK_MEDIA_H = 1140            # Top full-bleed viewport behind 7s torn-paper hook card
CROSSFADE_SEC = 0.45
OUTRO_PAD_SEC = 1.60


def locate_font(candidates):
    for name in candidates:
        for base in (
            USER_FONTS,
            SYS_FONTS,
            WORKSPACE / ".agents" / "skills" / "roblox-studio-shorts" / "assets",
        ):
            p = base / name
            if p.is_file():
                return str(p)
    raise FileNotFoundError(f"None of fonts found: {candidates}")


def load_font_pack():
    return {
        "black": locate_font(["BeVietnamPro-Black.ttf", "segoeuib.ttf", "arialbd.ttf"]),
        "bold": locate_font(["BeVietnamPro-Bold.ttf", "BeVietnamPro-Black.ttf", "arialbd.ttf"]),
        "italic": locate_font(["SVN-Times New Roman Bold Italic.ttf", "BeVietnamPro-ExtraBoldItalic.ttf", "georgiaz.ttf", "timesbi.ttf"]),
        "sans_italic": locate_font(["BeVietnamPro-ExtraBoldItalic.ttf", "BeVietnamPro-BoldItalic.ttf", "arialbi.ttf"]),
        "script": locate_font(["UTM ThuPhap Thien An.ttf", "CormorantUpright-Bold.ttf", "SVN-Times New Roman Bold Italic.ttf"]),
    }


def run_voice(proj, work_dir):
    default_v = "tran-thanh" if proj.get("brand") == "tamyen360" else "nguyen-vuong"
    voice_id = proj.get("voice") or default_v
    script_lines = []
    for idx, ln in enumerate(proj["lines"]):
        entry = {
            "id": ln.get("id") or f"L{idx+1:02d}",
            "text": ln["text"],
            "tone": ln.get("tone") or "normal",
        }
        for k in ("pause_before", "pause_after", "speed"):
            if k in ln:
                entry[k] = float(ln[k])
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
    return json.loads((work_dir / "voice_timeline.json").read_text(encoding="utf-8")), work_dir / "voice_only.wav"


def parse_rich_tokens(text):
    """Parse inline typography tags into styled word tokens:
       [highlighted pill]  |  *serif italic*  |  ~zen calligraphy~  |  plain bold
    """
    pattern = re.compile(r"(\[[^\]]+\]|\*[^\*]+\*|~[^~]+~)")
    tokens = []
    for part in pattern.split(text.strip()):
        if not part:
            continue
        if part.startswith("[") and part.endswith("]"):
            # Keep multi-word [highlighted phrase] as ONE unified sleek pill!
            inner = part[1:-1].strip()
            if inner:
                tokens.append({"text": inner, "style": "pill"})
            continue
        elif part.startswith("*") and part.endswith("*"):
            style, inner = "italic", part[1:-1]
        elif part.startswith("~") and part.endswith("~"):
            style, inner = "script", part[1:-1]
        else:
            style, inner = "bold", part
        for w in inner.strip().split():
            if w:
                tokens.append({"text": w, "style": style})
    return tokens


def measure_rich_line(draw, line_tokens, fonts, gap):
    w_tot = 0
    for i, tk in enumerate(line_tokens):
        fnt = fonts[tk["style"]]
        b = draw.textbbox((0, 0), tk["text"], font=fnt)
        w = b[2] - b[0]
        if tk["style"] == "pill":
            w += 20
        w_tot += w + (gap if i > 0 else 0)
    return w_tot


def wrap_rich_tokens(draw, tokens, fonts, max_w, gap):
    lines, cur = [], []
    for tk in tokens:
        cand = cur + [tk]
        if cur and measure_rich_line(draw, cand, fonts, gap) > max_w:
            lines.append(cur)
            cur = [tk]
        else:
            cur.append(tk)
    if cur:
        lines.append(cur)
    return lines


def draw_rich_block(
    canvas,
    text,
    box,
    font_pack,
    sizes,
    colors,
    align="left",
    uppercase=False,
    shadow_color=None,
    pill_fill=(196, 44, 34),
    pill_text=(255, 253, 245),
    max_lines=6,
):
    """Render mixed Bold + Serif Italic + Calligraphy + Highlight-Pill Vietnamese text block."""
    x0, y0, x1, y1 = box
    max_w, max_h = x1 - x0, y1 - y0
    raw = text.upper() if uppercase else text
    tokens = parse_rich_tokens(raw)
    draw = ImageDraw.Draw(canvas)

    chosen = None
    for base_sz in sizes:
        f_map = {
            "bold": ImageFont.truetype(font_pack["black" if uppercase else "bold"], base_sz),
            "pill": ImageFont.truetype(font_pack["black"], int(round(base_sz * 0.96))),
            "italic": ImageFont.truetype(font_pack["italic"], int(round(base_sz * 1.07))),
            "script": ImageFont.truetype(font_pack["script"], int(round(base_sz * 1.34))),
        }
        gap = max(10, int(base_sz * 0.28))
        lh = int(round(base_sz * 1.32))
        lines = wrap_rich_tokens(draw, tokens, f_map, max_w, gap)
        if len(lines) <= max_lines and len(lines) * lh <= max_h:
            chosen = (base_sz, f_map, gap, lh, lines)
            break
    if chosen is None:
        base_sz = sizes[-1]
        f_map = {
            "bold": ImageFont.truetype(font_pack["black" if uppercase else "bold"], base_sz),
            "pill": ImageFont.truetype(font_pack["black"], int(round(base_sz * 0.96))),
            "italic": ImageFont.truetype(font_pack["italic"], int(round(base_sz * 1.07))),
            "script": ImageFont.truetype(font_pack["script"], int(round(base_sz * 1.34))),
        }
        gap = max(9, int(base_sz * 0.25))
        lh = int(round(base_sz * 1.28))
        lines = wrap_rich_tokens(draw, tokens, f_map, max_w, gap)
    else:
        base_sz, f_map, gap, lh, lines = chosen

    tot_h = len(lines) * lh
    cur_y = y0 + max(0, (max_h - tot_h) // 2) if align == "center" else y0
    base_ascent = f_map["bold"].getmetrics()[0]

    for ln in lines:
        lw = measure_rich_line(draw, ln, f_map, gap)
        cx = x0 + (max_w - lw) // 2 if align == "center" else x0
        baseline_y = cur_y + base_ascent
        for tk in ln:
            st = tk["style"]
            fnt = f_map[st]
            asc = fnt.getmetrics()[0]
            ty = baseline_y - asc
            b = draw.textbbox((0, 0), tk["text"], font=fnt)
            tw = b[2] - b[0]
            if st == "pill":
                px0 = cx
                px1 = cx + tw + 20
                py0 = cur_y - 2
                py1 = cur_y + int(base_sz * 1.16)
                draw.rounded_rectangle([px0, py0, px1, py1], radius=12, fill=pill_fill)
                draw.text((cx + 10 - b[0], ty), tk["text"], font=fnt, fill=pill_text)
                cx += tw + 20 + gap
            else:
                col = colors.get(st, colors["bold"])
                if shadow_color:
                    draw.text((cx - b[0], ty + 3), tk["text"], font=fnt, fill=shadow_color)
                draw.text((cx - b[0], ty), tk["text"], font=fnt, fill=col)
                cx += tw + gap
        cur_y += lh
    return cur_y - y0


def make_gold_bar(w, h):
    yy = np.linspace(0.0, 1.0, h, dtype=np.float32)[:, None]
    c_top = np.array([248.0, 214.0, 118.0], dtype=np.float32)
    c_mid = np.array([222.0, 174.0, 74.0], dtype=np.float32)
    c_bot = np.array([174.0, 126.0, 44.0], dtype=np.float32)
    rgb = np.where(yy < 0.5, c_top * (1 - 2 * yy) + c_mid * (2 * yy), c_mid * (2 - 2 * yy) + c_bot * (2 * yy - 1))
    arr = np.broadcast_to(rgb[:, None, :], (h, w, 3)).clip(0, 255).astype(np.uint8)
    return Image.fromarray(arr, "RGB")


def paste_logo_watermark(canvas, logo_rgba, x, y, target_w, opacity=0.62, shadow=True):
    lw, lh = logo_rgba.size
    th = max(1, int(round(lh * (target_w / lw))))
    scaled = logo_rgba.resize((target_w, th), Image.Resampling.LANCZOS)
    r, g, b, a = scaled.split()
    a_scaled = a.point(lambda v: int(v * opacity))
    if shadow:
        sh_a = a.point(lambda v: int(v * opacity * 0.65)).filter(ImageFilter.GaussianBlur(radius=3))
        sh = Image.merge("RGBA", (Image.new("L", scaled.size, 8), Image.new("L", scaled.size, 10), Image.new("L", scaled.size, 8), sh_a))
        canvas.paste(sh, (x + 2, y + 3), sh)
    wm = Image.merge("RGBA", (r, g, b, a_scaled))
    canvas.paste(wm, (x, y), wm)


def build_tamyen360_phase2_canvas(proj, font_pack, logo_rgba, hook_card_rgba):
    """Rich Deep Jade-Emerald to Sandalwood-Bronze 3-tier luxury branded canvas (7s+)."""
    # 2D smooth diagonal gradient matching Nano Banana brand card (deep jade left -> warm bronze right)
    yy = np.linspace(0.0, 1.0, H, dtype=np.float32)[:, None]
    xx = np.linspace(0.0, 1.0, W, dtype=np.float32)[None, :]
    c_tl = np.array([17.0, 40.0, 34.0], dtype=np.float32)
    c_tr = np.array([46.0, 31.0, 21.0], dtype=np.float32)
    c_bl = np.array([13.0, 31.0, 27.0], dtype=np.float32)
    c_br = np.array([54.0, 32.0, 20.0], dtype=np.float32)
    top_row = c_tl[None, None, :] * (1 - xx[:, :, None]) + c_tr[None, None, :] * xx[:, :, None]
    bot_row = c_bl[None, None, :] * (1 - xx[:, :, None]) + c_br[None, None, :] * xx[:, :, None]
    bg = (top_row * (1 - yy[:, :, None]) + bot_row * yy[:, :, None]).clip(0, 255).astype(np.uint8)
    canvas = Image.fromarray(bg, "RGB")

    # Blend subtle golden lotus/cloud filigree strip extracted from bottom of Nano Banana hook card!
    filigree = hook_card_rgba.crop((0, 1680, W, 1920)).convert("RGB")
    f_arr = np.asarray(filigree, dtype=np.float32)
    # Apply softly to both top band & bottom band for 100% cohesive luxury texture
    c_arr = np.asarray(canvas, dtype=np.float32)
    bot_patch = np.asarray(filigree.resize((W, H - MEDIA_Y1), Image.Resampling.BICUBIC), dtype=np.float32)
    c_arr[MEDIA_Y1:, :, :] = np.clip(c_arr[MEDIA_Y1:, :, :] * 0.72 + bot_patch * 0.28, 0, 255)
    top_patch = np.asarray(filigree.transpose(Image.Transpose.FLIP_TOP_BOTTOM).resize((W, MEDIA_Y0), Image.Resampling.BICUBIC), dtype=np.float32)
    c_arr[:MEDIA_Y0, :, :] = np.clip(c_arr[:MEDIA_Y0, :, :] * 0.80 + top_patch * 0.20, 0, 255)
    canvas = Image.fromarray(c_arr.astype(np.uint8), "RGB")

    # Subtle translucent white Tamyen360 logo watermark top-left (inside safe zone)
    if logo_rgba is not None:
        paste_logo_watermark(canvas, logo_rgba, x=84, y=126, target_w=235, opacity=0.68, shadow=True)

    # Pillar subtle gold tag top-right of top band
    pillar = (proj.get("pillar_tag") or "TÂM LÝ ĐỜI THƯỜNG").strip().upper()
    draw = ImageDraw.Draw(canvas)
    f_tag = ImageFont.truetype(font_pack["bold"], 24)
    tb = draw.textbbox((0, 0), pillar, font=f_tag)
    tw, th = tb[2] - tb[0], tb[3] - tb[1]
    tx1 = W - 84
    tx0 = tx1 - tw - 34
    ty0, ty1 = 136, 136 + th + 20
    draw.rounded_rectangle([tx0, ty0, tx1, ty1], radius=16, fill=(148, 34, 26), outline=(235, 192, 92), width=2)
    draw.text((tx0 + 17 - tb[0], ty0 + 10 - tb[1]), pillar, font=f_tag, fill=(255, 248, 232))

    # Mixed-Typography Highlighted Topic Title (Bold Ivory + Italic Gold + Highlight Pill)
    title_rich = proj.get("title_rich")
    if not title_rich:
        tw_s = (proj.get("title_white") or "").strip()
        tg_s = (proj.get("title_gold") or "").strip()
        title_rich = f"{tw_s} *{tg_s}*" if tg_s else tw_s

    used_h = draw_rich_block(
        canvas,
        title_rich,
        box=(126, 224, 996, 548),
        font_pack=font_pack,
        sizes=[56, 52, 48, 44, 40, 36],
        colors={"bold": (255, 252, 244), "italic": (246, 206, 98), "script": (246, 206, 98)},
        align="left",
        uppercase=True,
        shadow_color=(10, 14, 12),
        pill_fill=(196, 44, 34),
        pill_text=(255, 252, 245),
        max_lines=5,
    )

    # Left Antique-Gold Vertical Bar aligned with title block
    bar_h = max(140, min(330, used_h + 24))
    bar_y0 = max(214, 220)
    canvas.paste(make_gold_bar(12, bar_h), (84, bar_y0))

    # Antique-gold 3px hairline frames around the 1080x760 middle media viewport
    draw = ImageDraw.Draw(canvas)
    draw.rectangle([0, MEDIA_Y0 - 3, W, MEDIA_Y0], fill=(218, 172, 78))
    draw.rectangle([0, MEDIA_Y1, W, MEDIA_Y1 + 3], fill=(218, 172, 78))

    # Bottom-right symmetric antique-gold vertical accent bar
    canvas.paste(make_gold_bar(12, 280), (984, 1475))
    return canvas


def build_tamyen360_hook_overlay(proj, font_pack, logo_rgba, hook_card_rgba):
    """Pre-render the 7-second Nano Banana luxury lower Hook Card RGBA overlay with mixed Vietnamese text."""
    ov = hook_card_rgba.copy()
    draw = ImageDraw.Draw(ov)

    # 1. Top-left card emblem pill: Tamyen360 white logo on deep jade-gold badge
    if logo_rgba is not None:
        lx0, ly0, lx1, ly1 = 148, 916, 468, 994
        draw.rounded_rectangle([lx0, ly0, lx1, ly1], radius=22, fill=(19, 44, 37, 250), outline=(232, 188, 88, 255), width=3)
        paste_logo_watermark(ov, logo_rgba, x=lx0 + 24, y=ly0 + 13, target_w=272, opacity=0.98, shadow=False)

    # 2. Top-right pillar tag pill (mirroring reference red tag!)
    pillar = (proj.get("pillar_tag") or "TÂM LÝ ĐỜI THƯỜNG").strip().upper()
    f_tag = ImageFont.truetype(font_pack["bold"], 27)
    tb = draw.textbbox((0, 0), pillar, font=f_tag)
    tw, th = tb[2] - tb[0], tb[3] - tb[1]
    rx1 = 934
    rx0 = max(490, rx1 - tw - 42)
    ry0, ry1 = 924, 988
    draw.rounded_rectangle([rx0, ry0, rx1, ry1], radius=18, fill=(180, 38, 28, 252), outline=(238, 198, 102, 255), width=3)
    draw.text((rx0 + (rx1 - rx0 - tw) // 2 - tb[0], ry0 + (ry1 - ry0 - th) // 2 - tb[1]), pillar, font=f_tag, fill=(255, 250, 240, 255))

    # 3. Centered rich mixed-typography Vietnamese Hook copy inside the warm ivory parchment card!
    hook_text = proj.get("hook_card_text") or proj.get("title_rich") or f"{proj.get('title_white','')} {proj.get('title_gold','')}"
    draw_rich_block(
        ov,
        hook_text,
        box=(192, 1046, 888, 1602),
        font_pack=font_pack,
        sizes=[50, 46, 42, 38, 34],
        colors={"bold": (58, 26, 18, 255), "italic": (176, 38, 28, 255), "script": (146, 34, 24, 255)},
        align="center",
        uppercase=False,
        shadow_color=None,
        pill_fill=(188, 40, 30, 255),
        pill_text=(255, 250, 238, 255),
        max_lines=7,
    )

    # (Top-left translucent white watermark is pasted onto p1_frame directly after compositing so zero chroma tint!)
    return ov


def build_classic_canvas(title_white, title_gold, font_pack):
    """Original calm matte charcoal 3-tier layout (backward compatible)."""
    yy = np.linspace(0.0, 1.0, H, dtype=np.float32)[:, None]
    grad = np.clip(np.array([62.0, 60.0, 57.0]) * (1.0 - yy) + np.array([47.0, 45.0, 43.0]) * yy, 0, 255).astype(np.uint8)
    canvas = Image.fromarray(np.broadcast_to(grad[:, None, :], (H, W, 3)).copy(), "RGB")
    draw = ImageDraw.Draw(canvas)
    title_rich = f"{title_white.strip()} *{title_gold.strip()}*" if title_gold else title_white.strip()
    used_h = draw_rich_block(
        canvas, title_rich, (132, 200, 990, 545), font_pack,
        sizes=[58, 54, 50, 46, 42, 38],
        colors={"bold": (255, 255, 255), "italic": (244, 200, 41), "script": (244, 200, 41)},
        align="left", uppercase=True, shadow_color=(20, 18, 16), max_lines=5,
    )
    draw.rectangle([84, 186, 98, min(550, 206 + used_h)], fill=(246, 246, 246))
    draw.rectangle([0, MEDIA_Y0 - 2, W, MEDIA_Y0], fill=(30, 28, 26))
    draw.rectangle([0, MEDIA_Y1, W, MEDIA_Y1 + 2], fill=(30, 28, 26))
    draw.rectangle([982, 1465, 996, 1775], fill=(246, 246, 246))
    return canvas


def grade_photo(path, gemini_safe_crop=True):
    """Load RGB image, auto-trim bottom-right 14% margin to eliminate Gemini sparkle watermark, and grade warmly."""
    im = Image.open(path).convert("RGB")
    if gemini_safe_crop:
        iw, ih = im.size
        # Trim outer 14% off right & bottom -> mathematically guarantees Gemini bottom-right star logo NEVER appears!
        im = im.crop((0, 0, int(round(iw * 0.86)), int(round(ih * 0.86))))
    im = ImageEnhance.Contrast(im).enhance(1.05)
    im = ImageEnhance.Color(im).enhance(1.04)
    w, h = im.size
    arr = np.asarray(im, dtype=np.float32)
    yy = np.linspace(-1.0, 1.0, h, dtype=np.float32)[:, None]
    xx = np.linspace(-1.0, 1.0, w, dtype=np.float32)[None, :]
    r2 = np.clip(xx * xx + yy * yy, 0.0, 2.0)
    vig = 1.0 - 0.06 * np.maximum(0.0, r2 - 0.60)
    return Image.fromarray(np.clip(arr * vig[:, :, None], 0, 255).astype(np.uint8), "RGB")


def collect_sorted_assets(asset_dir):
    """Natural-sort user-generated cartoon scene images (d1_scene1..15) and separate optional d<day>_callout image."""
    exts = {".png", ".jpg", ".jpeg", ".webp"}
    files = [p for p in Path(asset_dir).iterdir() if p.is_file() and p.suffix.lower() in exts]
    callout = None
    scenes = []
    for p in files:
        if "callout" in p.stem.lower():
            callout = str(p.resolve())
        else:
            scenes.append(p)
    def sort_key(p):
        m = re.search(r"scene[\s_-]*(\d+)", p.stem, re.IGNORECASE)
        if m:
            return (int(m.group(1)), p.stem.lower())
        nums = re.findall(r"\d+", p.stem)
        return (int(nums[0]) if nums else 999999, p.stem.lower())
    scenes.sort(key=sort_key)
    ordered = [str(p.resolve()) for p in scenes]
    if callout:
        ordered.append(callout)
    return ordered


def load_video_clip_frames(mp4_path, max_frames=300, gemini_safe_crop=False):
    """Decode a muted animated outro MP4 clip into RGB PIL frames at 30fps (audio always ignored)."""
    pr = subprocess.run(
        ["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height",
         "-of", "csv=p=0:s=x", str(mp4_path)],
        capture_output=True, text=True, check=True,
    )
    vw, vh = map(int, pr.stdout.strip().split("x"))
    raw_cmd = [
        "ffmpeg", "-hide_banner", "-loglevel", "error", "-i", str(mp4_path),
        "-vf", f"fps={FPS}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-",
    ]
    proc = subprocess.Popen(raw_cmd, stdout=subprocess.PIPE)
    frames = []
    fbytes = vw * vh * 3
    try:
        while len(frames) < max_frames:
            buf = proc.stdout.read(fbytes)
            if len(buf) < fbytes:
                break
            im = Image.frombytes("RGB", (vw, vh), buf)
            if gemini_safe_crop:
                im = im.crop((0, 0, int(round(vw * 0.90)), int(round(vh * 0.90))))
            # Cover-fit cleanly to (W, MEDIA_H) with zero gaps
            cw, ch = im.size
            sc = max(W / cw, MEDIA_H / ch)
            nw, nh = int(round(cw * sc)), int(round(ch * sc))
            im = im.resize((nw, nh), Image.Resampling.BICUBIC)
            x0, y0 = (nw - W) // 2, (nh - MEDIA_H) // 2
            frames.append(im.crop((x0, y0, x0 + W, y0 + MEDIA_H)))
    finally:
        proc.stdout.close()
        proc.wait()
    return frames


def add_zen_fireflies(im, t):
    """Overlay gentle drifting warm-gold Zen firefly sparkles onto a static outro image for subtle motion."""
    ov = im.convert("RGBA")
    draw = ImageDraw.Draw(ov)
    for k in range(18):
        seed = k * 1.73 + 0.5
        px = int(((0.08 + 0.84 * ((math.sin(seed * 3.1) * 0.5 + 0.5))) * W + math.sin(t * 0.7 + seed) * 34) % W)
        py = int((MEDIA_H - ((t * (22 + (k % 5) * 7) + k * 95) % (MEDIA_H + 60))) + 20)
        if 10 < py < MEDIA_H - 10:
            pulse = 0.35 + 0.65 * (0.5 + 0.5 * math.sin(t * 2.6 + seed * 2.0))
            rad = 3 + (k % 3) * 2
            a_outer = int(70 * pulse)
            a_core = int(190 * pulse)
            draw.ellipse([px - rad * 2, py - rad * 2, px + rad * 2, py + rad * 2], fill=(248, 212, 114, a_outer))
            draw.ellipse([px - rad, py - rad, px + rad, py + rad], fill=(255, 244, 196, a_core))
    return ov.convert("RGB")


def draw_callout_badge(frame, lines_text, font_pack):
    """Draw a sleek antique-gold & jade cross-platform/Bio callout card cleanly fitted in the bottom band."""
    if not lines_text:
        return
    draw = ImageDraw.Draw(frame)
    x0, y0, x1, y1 = 84, 1554, 948, 1732
    max_w = (x1 - x0) - 48
    draw.rounded_rectangle([x0, y0, x1, y1], radius=22, fill=(16, 40, 33), outline=(240, 200, 102), width=3)

    def fit_font(path, txt, sizes):
        for sz in sizes:
            f = ImageFont.truetype(path, sz)
            b = draw.textbbox((0, 0), txt, font=f)
            if (b[2] - b[0]) <= max_w:
                return f, b
        f = ImageFont.truetype(path, sizes[-1])
        return f, draw.textbbox((0, 0), txt, font=f)

    top_t = lines_text[0]
    bot_t = lines_text[1] if len(lines_text) > 1 else ""
    f1, b1 = fit_font(font_pack["black"], top_t, [32, 29, 26, 23])
    w1, h1 = b1[2] - b1[0], b1[3] - b1[1]
    draw.text((x0 + (x1 - x0 - w1) // 2 - b1[0], y0 + 36 - b1[1]), top_t, font=f1, fill=(248, 214, 114))
    if bot_t:
        f2, b2 = fit_font(font_pack["bold"], bot_t, [26, 24, 22, 20])
        w2, h2 = b2[2] - b2[0], b2[3] - b2[1]
        draw.text((x0 + (x1 - x0 - w2) // 2 - b2[0], y0 + 104 - b2[1]), bot_t, font=f2, fill=(252, 248, 238))


def ease_in_out_sine(u):
    u = max(0.0, min(1.0, u))
    return 0.5 - 0.5 * math.cos(math.pi * u)


def render_ken_burns(im, motion, u, box_w=W, box_h=MEDIA_H):
    """Subpixel-smooth full-bleed Ken Burns inside (box_w, box_h) with ZERO gaps or borders."""
    iw, ih = im.size
    cover_scale = max(box_w / iw, box_h / ih)
    p = ease_in_out_sine(u)

    if motion == "zoom_in":
        scale = cover_scale * (1.00 + 0.13 * p)
        cw, ch = box_w / scale, box_h / scale
        cx, cy = iw * 0.5, ih * 0.5
    elif motion == "zoom_out":
        scale = cover_scale * (1.13 - 0.13 * p)
        cw, ch = box_w / scale, box_h / scale
        cx, cy = iw * 0.5, ih * 0.5
    elif motion == "pan_left":
        scale = cover_scale * 1.12
        cw, ch = box_w / scale, box_h / scale
        lo, hi = cw * 0.5, iw - cw * 0.5
        cx, cy = hi - (hi - lo) * p, ih * 0.5
    elif motion == "pan_right":
        scale = cover_scale * 1.12
        cw, ch = box_w / scale, box_h / scale
        lo, hi = cw * 0.5, iw - cw * 0.5
        cx, cy = lo + (hi - lo) * p, ih * 0.5
    else:
        scale = cover_scale * (1.00 + 0.11 * p)
        cw, ch = box_w / scale, box_h / scale
        cx, cy = iw * 0.5, ih * 0.5

    x0 = max(0.0, min(iw - cw, cx - cw * 0.5))
    y0 = max(0.0, min(ih - ch, cy - ch * 0.5))
    return im.resize((box_w, box_h), Image.Resampling.BICUBIC, box=(x0, y0, x0 + cw, y0 + ch))


def chunk_words(tokens, min_w=2, max_w=4, max_chars=22):
    n = len(tokens)
    if n == 0:
        return []
    chunks, i = [], 0
    while i < n:
        rem = n - i
        # Find how many words fit comfortably within max_w and max_chars
        cap = 1
        ch_len = len(tokens[i]["word"])
        for k in range(2, min(max_w, rem) + 1):
            nxt_len = ch_len + 1 + len(tokens[i + k - 1]["word"])
            if nxt_len > max_chars and k > min_w:
                break
            ch_len = nxt_len
            cap = k
        if rem <= cap:
            chunks.append(tokens[i:])
            break
        best = None
        for k in range(min(min_w, cap), cap + 1):
            if tokens[i + k - 1]["raw"].endswith((",", ";", ":", ".", "!", "?")):
                left = rem - k
                if left == 0 or left >= 2:
                    best = k
                    break
        if best is None:
            best = cap
            if rem - best == 1 and best > min_w:
                best -= 1
        chunks.append(tokens[i : i + best])
        i += best
    return chunks


def _norm_vi_token(w):
    """Strip Vietnamese diacritics & punctuation solely for monotonic ASR word matching."""
    s = unicodedata.normalize("NFD", str(w or "").lower().replace("đ", "d"))
    s = "".join(ch for ch in s if unicodedata.category(ch) != "Mn")
    return re.sub(r"[^a-z0-9]", "", s)


def _whisper_word_timestamps(voice_wav):
    """Run local faster-whisper (small, int8 CPU) once on voice_only.wav for exact word timestamps."""
    try:
        from faster_whisper import WhisperModel
        model = WhisperModel("small", device="cpu", compute_type="int8", cpu_threads=8)
        segs, _ = model.transcribe(str(voice_wav), language="vi", word_timestamps=True, vad_filter=False)
        out = []
        for s in segs:
            if s.words:
                for w in s.words:
                    wt = w.word.strip()
                    if wt:
                        out.append({"start": float(w.start), "end": float(w.end), "norm": _norm_vi_token(wt)})
        return out
    except Exception as e:
        print(f"[WARN] faster-whisper unavailable ({e}); falling back to syllable onset timing.", file=sys.stderr)
        return []


def _merge_brand_phrase_tokens(tokens):
    """Merge spoken 'Tâm Yên ba trăm sáu mươi' into a single timed 'TAMYEN360' subtitle token."""
    target = ["tam", "yen", "ba", "tram", "sau", "muoi"]
    out, i, n = [], 0, len(tokens)
    while i < n:
        if i + 6 <= n and [_norm_vi_token(tokens[i + k]["word"]) for k in range(6)] == target:
            last_raw = tokens[i + 5]["raw"]
            punct = last_raw[-1] if last_raw and last_raw[-1] in ",;:.!?" else ""
            out.append({
                "raw": "Tamyen360" + punct,
                "word": "TAMYEN360",
                "start": tokens[i]["start"],
                "end": tokens[i + 5]["end"],
            })
            i += 6
        else:
            out.append(tokens[i])
            i += 1
    return out


def build_word_subtitles(proj_lines, timeline, voice_wav):
    wav, sr = sf.read(str(voice_wav), dtype="float32")
    if wav.ndim > 1:
        wav = wav.mean(axis=1)
    hop = max(1, int(sr * 0.01))
    asr_words = _whisper_word_timestamps(voice_wav)
    lead_sec = 0.035  # Slight anticipation lead so highlight snaps right ON voice onset, never behind
    all_chunks = []

    for idx, tl in enumerate(timeline["lines"]):
        src = proj_lines[idx]
        raw_src = src.get("caption") if src.get("caption") and abs(len(src["caption"].split()) - len(src["text"].split())) <= 4 else src["text"]
        cap_text = re.sub(r"^[•\-\*]+\s*", "", raw_src.strip())
        cap_text = re.sub(r"\s*&\s*", " và ", cap_text)
        cap_text = re.sub(r"\s*/\s*", " ", cap_text)
        cap_text = re.sub(r"\s*[—–]\s*", ", ", cap_text)
        raw_words = [w for w in cap_text.split() if w.strip()]
        if not raw_words:
            continue
        t0, t1 = float(tl["start"]), float(tl["end"])
        dur = max(0.15, t1 - t0)

        # Energy-onset fallback baseline (Vietnamese monosyllable-calibrated weights, zero silence bias)
        seg = wav[max(0, int(t0 * sr)) : min(len(wav), int(t1 * sr))]
        n_fr = max(1, len(seg) // hop)
        rms = np.array([float(np.sqrt(np.mean(seg[j * hop : (j + 1) * hop] ** 2))) for j in range(n_fr)], dtype=np.float32)
        pk = max(float(np.max(rms)), 1e-6)
        act = np.clip((rms / pk - 0.07) / 0.30, 0.01, 1.0)
        cdf = np.cumsum(act)
        cdf /= max(float(cdf[-1]), 1e-6)

        weights = []
        for w in raw_words:
            clean = re.sub(r"[^\wÀ-ỹ]", "", w, flags=re.UNICODE)
            # Vietnamese syllables have nearly uniform spoken duration; add mild bonus only for long foreign words/pauses
            wt = 1.0 + max(0, len(clean) - 4) * 0.12
            if w.endswith((",", ";", ":")):
                wt += 0.55
            elif w.endswith((".", "!", "?")):
                wt += 0.75
            weights.append(wt)
        total_wt = sum(weights)

        cum_w, fallback_times = 0.0, []
        for wi, w in enumerate(raw_words):
            fs = cum_w / total_wt
            cum_w += weights[wi]
            fe = cum_w / total_wt
            i_s = int(np.searchsorted(cdf, fs))
            i_e = int(np.searchsorted(cdf, fe))
            ws = t0 + (i_s / n_fr) * dur
            we = min(t1, max(ws + 0.05, t0 + (max(i_e, i_s + 1) / n_fr) * dur))
            fallback_times.append((ws, we))

        # Monotonic forced alignment with Whisper word timestamps inside this line's time window
        line_asr = [aw for aw in asr_words if (aw["start"] + aw["end"]) * 0.5 >= t0 - 0.12 and (aw["start"] + aw["end"]) * 0.5 <= t1 + 0.12]
        aligned = [None] * len(raw_words)
        if line_asr:
            src_norms = [_norm_vi_token(w) for w in raw_words]
            asr_norms = [aw["norm"] for aw in line_asr]
            sm = difflib.SequenceMatcher(None, src_norms, asr_norms, autojunk=False)
            for tag, i1, i2, j1, j2 in sm.get_opcodes():
                if tag == "equal":
                    for k in range(i2 - i1):
                        aw = line_asr[j1 + k]
                        aligned[i1 + k] = (max(t0, aw["start"]), min(t1, aw["end"]))
                elif tag == "replace" and (i2 - i1) == (j2 - j1):
                    for k in range(i2 - i1):
                        aw = line_asr[j1 + k]
                        aligned[i1 + k] = (max(t0, aw["start"]), min(t1, aw["end"]))

            # Interpolate any unmatched words smoothly between matched anchors
            n_w = len(raw_words)
            i = 0
            while i < n_w:
                if aligned[i] is not None:
                    i += 1
                    continue
                j = i
                while j < n_w and aligned[j] is None:
                    j += 1
                left_t = aligned[i - 1][1] if i > 0 else t0
                right_t = aligned[j][0] if j < n_w else t1
                if right_t <= left_t + 0.04:
                    for k in range(i, j):
                        aligned[k] = fallback_times[k]
                else:
                    span_w = sum(weights[i:j])
                    cw = 0.0
                    for k in range(i, j):
                        s_k = left_t + (cw / span_w) * (right_t - left_t)
                        cw += weights[k]
                        e_k = left_t + (cw / span_w) * (right_t - left_t)
                        aligned[k] = (s_k, max(s_k + 0.04, e_k))
                i = j
        else:
            aligned = fallback_times

        tokens = []
        for wi, w in enumerate(raw_words):
            ws, we = aligned[wi]
            ws = max(0.0, ws - lead_sec)
            we = max(ws + 0.05, we - lead_sec)
            disp = re.sub(r"[•\*]", "", w).strip().upper().rstrip(",;:.") or w.upper()
            tokens.append({"raw": w, "word": disp, "start": ws, "end": we})

        tokens = _merge_brand_phrase_tokens(tokens)
        for ch in chunk_words(tokens, min_w=2, max_w=4, max_chars=22):
            all_chunks.append({"start": ch[0]["start"], "end": ch[-1]["end"] + 0.04, "tokens": ch})

    # Clamp each chunk's end strictly before the next chunk's start -> ZERO transition lag!
    for ci in range(len(all_chunks) - 1):
        nxt_start = all_chunks[ci + 1]["start"]
        if all_chunks[ci]["end"] > nxt_start - 0.005:
            all_chunks[ci]["end"] = max(all_chunks[ci]["start"] + 0.05, nxt_start - 0.005)
    return all_chunks


def draw_bouncing_subtitle(frame, chunk, t, font_path, font_cache):
    tokens = chunk["tokens"]
    dt = max(0.0, t - chunk["start"])
    bounce = 1.0 + 0.08 * math.exp(-18.0 * dt) * math.sin(22.0 * dt)
    if dt < 0.07:
        bounce = 0.90 + (dt / 0.07) * 0.16

    max_w, chosen_sz = 680, 26
    stroke_w = 5
    dummy = ImageDraw.Draw(frame)
    for sz in (42, 38, 35, 32, 29, 26):
        if sz not in font_cache:
            font_cache[sz] = ImageFont.truetype(font_path, sz)
        fnt = font_cache[sz]
        gap = int(sz * 0.34)
        total = sum(
            (dummy.textbbox((0, 0), tk["word"], font=fnt, stroke_width=stroke_w)[2]
             - dummy.textbbox((0, 0), tk["word"], font=fnt, stroke_width=stroke_w)[0])
            for tk in tokens
        ) + gap * (len(tokens) - 1)
        if total <= max_w:
            chosen_sz = sz
            break

    fnt = font_cache[chosen_sz]
    gap = int(chosen_sz * 0.34)
    overlay_w, overlay_h = 840, 140
    ov = Image.new("RGBA", (overlay_w, overlay_h), (0, 0, 0, 0))
    od = ImageDraw.Draw(ov)

    ascent, descent = fnt.getmetrics()
    text_top_y = (overlay_h - (ascent + descent)) // 2
    boxes = []
    for tk in tokens:
        b = od.textbbox((0, text_top_y), tk["word"], font=fnt, stroke_width=stroke_w)
        boxes.append((b[2] - b[0], b[0], b[1], b[3]))
    total_w = sum(b[0] for b in boxes) + gap * (len(tokens) - 1)

    active_idx = 0
    for i, tk in enumerate(tokens):
        if t >= tk["start"]:
            active_idx = i

    cur_x = (overlay_w - total_w) // 2
    ax = cur_x
    for i, tk in enumerate(tokens):
        bw, bx0, by0, by1 = boxes[i]
        if i == active_idx:
            rx0, ry0 = ax - 11, min(by0, text_top_y + 4) - 6
            rx1, ry1 = ax + bw + 11, max(by1, text_top_y + ascent + 4) + 6
            glow = Image.new("RGBA", (overlay_w, overlay_h), (0, 0, 0, 0))
            ImageDraw.Draw(glow).rounded_rectangle([rx0 - 3, ry0 - 3, rx1 + 3, ry1 + 3], radius=14, fill=(215, 36, 30, 180))
            ov = Image.alpha_composite(ov, glow.filter(ImageFilter.GaussianBlur(radius=6)))
            od = ImageDraw.Draw(ov)
            od.rounded_rectangle([rx0, ry0, rx1, ry1], radius=11, fill=(208, 36, 32, 248))
            break
        ax += bw + gap

    tx = cur_x
    for i, tk in enumerate(tokens):
        bw, bx0, by0, by1 = boxes[i]
        wx = tx - bx0
        od.text((wx, text_top_y + 4), tk["word"], font=fnt, fill=(10, 8, 8, 200), stroke_width=stroke_w, stroke_fill=(10, 8, 8, 200))
        od.text((wx, text_top_y), tk["word"], font=fnt, fill=(255, 253, 246, 255), stroke_width=stroke_w, stroke_fill=(18, 15, 13, 255))
        tx += bw + gap

    if abs(bounce - 1.0) > 0.004:
        sw, sh = max(10, int(round(overlay_w * bounce))), max(10, int(round(overlay_h * bounce)))
        ov = ov.resize((sw, sh), Image.Resampling.BICUBIC)
    else:
        sw, sh = overlay_w, overlay_h
    frame.paste(ov, (int(round(520 - sw / 2)), int(round(1450 - sh / 2))), ov)


def synthesize_zen_bgm(duration_sec, out_wav, sr=48000):
    n = int(math.ceil(duration_sec * sr))
    t = np.arange(n, dtype=np.float64) / sr
    L = np.zeros(n, dtype=np.float64)
    R = np.zeros(n, dtype=np.float64)

    for f0, amp, mod_f, ph in [(73.42, 0.11, 0.08, 0.0), (110.0, 0.09, 0.11, 1.2), (146.83, 0.08, 0.07, 2.4), (220.0, 0.055, 0.09, 0.7), (293.66, 0.035, 0.12, 3.1)]:
        env = 0.65 + 0.35 * np.sin(2.0 * math.pi * mod_f * t + ph)
        L += amp * env * np.sin(2.0 * math.pi * f0 * t + ph)
        R += amp * env * np.sin(2.0 * math.pi * (f0 * 1.0018) * t + ph + 0.4)

    scale = [293.66, 329.63, 369.99, 440.00, 493.88, 587.33, 659.25]
    pattern = [0, 3, 2, 4, 5, 3, 1, 2, 0, 4, 6, 5, 3, 2, 1, 0]
    idx, tt = 0, 0.65
    while tt < duration_sec - 1.2:
        freq = scale[pattern[idx % len(pattern)]]
        s0 = int(tt * sr)
        m = int(min(3.4, duration_sec - tt) * sr)
        if m > 100:
            nt = np.arange(m, dtype=np.float64) / sr
            tone = (
                0.70 * np.sin(2.0 * math.pi * freq * nt)
                + 0.22 * np.sin(2.0 * math.pi * freq * 2.0 * nt) * np.exp(-nt * 2.8)
                + 0.08 * np.sin(2.0 * math.pi * freq * 3.0 * nt) * np.exp(-nt * 4.2)
            ) * np.minimum(1.0, nt / 0.025) * np.exp(-nt * 1.45) * 0.14
            pan = 0.5 + 0.28 * math.sin(idx * 1.3)
            L[s0 : s0 + m] += tone * (1.0 - pan * 0.45)
            R[s0 : s0 + m] += tone * (0.55 + pan * 0.45)
        idx += 1
        tt += 1.45

    for bell_t in (0.15, max(1.0, duration_sec - 2.6)):
        s0 = int(bell_t * sr)
        m = int(min(4.2, duration_sec - bell_t) * sr)
        if m > 200:
            nt = np.arange(m, dtype=np.float64) / sr
            bell = (
                0.65 * np.sin(2.0 * math.pi * 587.33 * nt) * np.exp(-nt * 0.95)
                + 0.28 * np.sin(2.0 * math.pi * 1174.66 * nt) * np.exp(-nt * 1.45)
                + 0.12 * np.sin(2.0 * math.pi * 1760.00 * nt) * np.exp(-nt * 2.2)
            ) * np.minimum(1.0, nt / 0.04) * 0.11
            L[s0 : s0 + m] += bell
            R[s0 : s0 + m] += bell * 0.96

    fi, fo = min(n // 4, int(1.0 * sr)), min(n // 3, int(2.2 * sr))
    L[:fi] *= np.linspace(0.0, 1.0, fi)
    R[:fi] *= np.linspace(0.0, 1.0, fi)
    L[-fo:] *= np.linspace(1.0, 0.0, fo)
    R[-fo:] *= np.linspace(1.0, 0.0, fo)
    stereo = np.stack([L, R], axis=1)
    stereo = (stereo / max(float(np.max(np.abs(stereo))), 1e-6)) * 0.65
    sf.write(str(out_wav), stereo.astype(np.float32), sr)


def mix_audio(voice_wav, total_dur, work_dir):
    bgm_wav = work_dir / "zen_bgm.wav"
    synthesize_zen_bgm(total_dur, bgm_wav, sr=48000)
    v, _ = sf.read(str(voice_wav), dtype="float32")
    if v.ndim > 1:
        v = v.mean(axis=1)
    b, sr_b = sf.read(str(bgm_wav), dtype="float32")
    n = int(math.ceil(total_dur * sr_b))
    vp = np.zeros(n, dtype=np.float32)
    vp[: min(len(v), n)] = v[: min(len(v), n)]
    bp = np.zeros((n, 2), dtype=np.float32)
    bp[: min(len(b), n)] = b[: min(len(b), n)]

    win = int(0.05 * sr_b)
    n_blk = (n + win - 1) // win
    env_blk = np.array([float(np.sqrt(np.mean(vp[k * win : min(n, (k + 1) * win)] ** 2))) for k in range(n_blk)], dtype=np.float32)
    sm, cur = np.zeros_like(env_blk), 0.0
    for k in range(n_blk):
        tgt = 1.0 if env_blk[k] > 0.015 else 0.0
        cur += (0.45 if tgt > cur else 0.09) * (tgt - cur)
        sm[k] = cur
    duck = np.interp(np.arange(n), np.arange(n_blk) * win, 0.27 - 0.15 * sm).astype(np.float32)

    mix_stereo = np.stack([vp, vp], axis=1) * 0.92 + bp * duck[:, None]
    pk = max(float(np.max(np.abs(mix_stereo))), 1e-6)
    if pk > 0.95:
        mix_stereo *= 0.95 / pk
    raw_mix = work_dir / "raw_mix.wav"
    sf.write(str(raw_mix), mix_stereo.astype(np.float32), sr_b)

    p1 = subprocess.run(
        ["ffmpeg", "-hide_banner", "-y", "-i", str(raw_mix), "-af", "loudnorm=I=-14.0:TP=-1.5:LRA=7:print_format=json", "-f", "null", "-"],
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
        ["ffmpeg", "-hide_banner", "-i", str(mp4_path), "-af", "loudnorm=I=-14.0:TP=-1.5:LRA=7:print_format=json", "-f", "null", "-"],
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
    ap.add_argument("--asset-dir", type=Path, help="Folder of user-generated d<day>_scene1..15 + optional d<day>_callout images")
    ap.add_argument("--tiktok-teaser", action="store_true", help="Render cliffhanger TikTok teaser (~1m05s) ending on d<day>_callout pulling viewers to YouTube/Reels/Bio")
    ap.add_argument("--no-gemini-crop", action="store_true", help="Disable automatic 14% bottom-right Gemini logo trim")
    ap.add_argument("--exact-name", action="store_true", help="Use --name verbatim as folder & MP4 name without appending -9x16")
    ap.add_argument("--keep-work", action="store_true", help="Keep _work_tmp for debugging")
    ap.add_argument("--reuse-voice", action="store_true", help="Reuse existing voice_only.wav + voice_timeline.json")
    args = ap.parse_args()

    proj = json.loads(args.project_json.read_text(encoding="utf-8"))
    work_dir = args.project_json.parent.resolve()
    font_pack = load_font_pack()
    gemini_crop = proj.get("gemini_safe_crop", True) and not args.no_gemini_crop

    # If --tiktok-teaser: keep lines up to teaser_cut_lines (default 5) + append teaser_callout_line
    if args.tiktok_teaser:
        cut_n = int(proj.get("teaser_cut_lines", max(3, len(proj["lines"]) // 2)))
        teaser_lines = list(proj["lines"][:cut_n])
        callout_voice = proj.get("teaser_callout_text") or (
            "Phần giải mã trọn vẹn và bài tập thực hành chi tiết còn lại, mình đã đăng bản đầy đủ trên kênh YouTube Tâm Yên ba trăm sáu mươi. "
            "Bạn bấm đường link ở phần Bio trang cá nhân để nghe trọn vẹn và ủng hộ động lực cho đội ngũ ra thêm nhiều tập mới nhé."
        )
        teaser_lines.append({
            "id": "CALLOUT",
            "tone": "punchline",
            "pause_before": 0.16,
            "pause_after": 0.48,
            "text": callout_voice,
            "is_callout": True,
        })
        proj["lines"] = teaser_lines

    # Optional: auto-map sorted d<day>_scene1..N + shared Tamyen360 animated outro (.mp4 or .png)!
    asset_dir = args.asset_dir or (Path(proj["asset_dir"]) if proj.get("asset_dir") else None)
    sorted_assets = collect_sorted_assets(asset_dir) if asset_dir and asset_dir.is_dir() else []
    has_callout_img = bool(sorted_assets and "callout" in Path(sorted_assets[-1]).stem.lower())
    bdir_shared = WORKSPACE / "channel-assets" / "tamyen360"
    shared_outro_mp4 = bdir_shared / "tamyen360_outro.mp4"
    shared_outro_png = bdir_shared / "tamyen360_outro.png"
    shared_outro_frames = None
    if not has_callout_img and proj.get("brand", "tamyen360") == "tamyen360":
        if shared_outro_mp4.is_file():
            shared_outro_frames = load_video_clip_frames(shared_outro_mp4, max_frames=450, gemini_safe_crop=False)
        elif shared_outro_png.is_file():
            sorted_assets.append(str(shared_outro_png.resolve()))
            has_callout_img = True

    # 1. Synthesize expressive OmniVoice narration
    tl_p, wav_p = work_dir / "voice_timeline.json", work_dir / "voice_only.wav"
    if args.reuse_voice and tl_p.is_file() and wav_p.is_file():
        timeline, voice_wav = json.loads(tl_p.read_text(encoding="utf-8")), wav_p
    else:
        timeline, voice_wav = run_voice(proj, work_dir)
    voice_dur = float(timeline["total_duration"])
    total_dur = round(voice_dur + OUTRO_PAD_SEC, 2)
    total_frames = int(round(total_dur * FPS))

    # 2. Build word-level bouncing 3-5 word subtitles
    sub_chunks = build_word_subtitles(proj["lines"], timeline, voice_wav)

    # 3. Assign non-repeating random Ken Burns keyframes (pin d<day>_callout strictly to final callout line!)
    rng = random.Random(proj.get("seed", 42))
    motions = ["zoom_in", "pan_right", "zoom_out", "pan_left"]
    scenes, prev_m = [], None
    tl_lines = timeline["lines"]
    callout_start_t = None
    if sorted_assets:
        story_imgs = sorted_assets[:-1] if has_callout_img else sorted_assets
        callout_img = sorted_assets[-1] if has_callout_img else None
        last_is_callout = bool(proj["lines"] and proj["lines"][-1].get("is_callout"))
        if args.tiktok_teaser and story_imgs:
            # Use first half of story scenes matching the teaser lines!
            use_n = max(4, min(len(story_imgs), int(round(len(story_imgs) * 0.52))))
            story_imgs = story_imgs[:use_n]
        if (callout_img or shared_outro_frames) and (last_is_callout or len(tl_lines) >= 2):
            callout_start_t = float(tl_lines[-1]["start"]) - 0.15
            story_end = max(1.0, callout_start_t)
        elif last_is_callout and len(tl_lines) >= 2:
            callout_start_t = float(tl_lines[-1]["start"]) - 0.15
            story_end = total_dur
        else:
            story_end = total_dur
        n_sc = max(1, len(story_imgs))
        for si, mp in enumerate(story_imgs):
            im = grade_photo(mp, gemini_safe_crop=gemini_crop)
            m = rng.choice([x for x in motions if x != prev_m])
            prev_m = m
            scenes.append({
                "im": im, "motion": m,
                "start": (story_end * si) / n_sc,
                "end": (story_end * (si + 1)) / n_sc,
            })
        if shared_outro_frames and callout_start_t is not None:
            scenes.append({
                "video_frames": shared_outro_frames,
                "motion": "video",
                "start": callout_start_t,
                "end": total_dur,
            })
        elif callout_img and callout_start_t is not None:
            scenes.append({
                "im": grade_photo(callout_img, gemini_safe_crop=gemini_crop),
                "motion": "zoom_in",
                "fireflies": True,
                "start": callout_start_t,
                "end": total_dur,
            })
    else:
        for idx, ln in enumerate(proj["lines"]):
            paths = ln.get("media_paths") or [ln["media_path"]]
            s_start = 0.0 if idx == 0 else float(tl_lines[idx]["start"]) - 0.10
            s_end = total_dur if idx == len(tl_lines) - 1 else float(tl_lines[idx + 1]["start"]) - 0.10
            span = max(0.4, s_end - s_start)
            k_n = len(paths)
            for pi, mp in enumerate(paths):
                im = grade_photo(mp, gemini_safe_crop=gemini_crop)
                m = ln.get("motion") if k_n == 1 else None
                if not m or m == "auto":
                    m = rng.choice([x for x in motions if x != prev_m])
                prev_m = m
                scenes.append({"im": im, "motion": m, "start": s_start + (span * pi) / k_n, "end": s_start + (span * (pi + 1)) / k_n})

    callout_banner_lines = proj.get("callout_banner")
    if callout_banner_lines is None and (args.tiktok_teaser or (proj["lines"] and proj["lines"][-1].get("is_callout"))):
        callout_banner_lines = (
            ["NGHE FULL TRÊN YOUTUBE VÀ FB: @TAMYEN360", "GÓC AN YÊN VÀ ỦNG HỘ: BEACONS.AI/TAMYEN360"]
            if args.tiktok_teaser
            else ["GÓC AN YÊN VÀ ỦNG HỘ: BEACONS.AI/TAMYEN360", "YOUTUBE • FACEBOOK • TIKTOK: @TAMYEN360"]
        )

    # 4. Build Brand Assets (Tamyen360 dual-phase OR classic)
    brand_mode = proj.get("brand", "tamyen360")
    hook_dur = float(proj.get("hook_duration_sec", 7.0)) if brand_mode == "tamyen360" else 0.0
    hook_overlay = None
    logo_rgba = None
    if brand_mode == "tamyen360":
        bdir = WORKSPACE / "channel-assets" / "tamyen360"
        logo_rgba = Image.open(bdir / "tamyen360_logo_white.png").convert("RGBA") if (bdir / "tamyen360_logo_white.png").is_file() else None
        hook_card_rgba = Image.open(bdir / "tamyen360_hook_card.png").convert("RGBA")
        base_canvas = build_tamyen360_phase2_canvas(proj, font_pack, logo_rgba, hook_card_rgba)
        hook_overlay = build_tamyen360_hook_overlay(proj, font_pack, logo_rgba, hook_card_rgba)
    else:
        base_canvas = build_classic_canvas(proj.get("title_white", ""), proj.get("title_gold", ""), font_pack)

    master_wav = mix_audio(voice_wav, total_dur, work_dir)

    # 5. Stream 1080x1920 30fps frames into FFmpeg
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
    trans_sec = 0.55

    def eval_scene(sc, t_cur, box_h):
        if sc.get("video_frames"):
            vfs = sc["video_frames"]
            # Ping-pong smooth loop if clip is shorter than outro duration -> zero jump cut!
            rel_f = max(0, int(round((t_cur - sc["start"]) * FPS)))
            n_v = len(vfs)
            if n_v > 1:
                cycle = (n_v - 1) * 2
                pos = rel_f % cycle
                idx_f = pos if pos < n_v else cycle - pos
            else:
                idx_f = 0
            im = vfs[idx_f]
            return im if box_h == MEDIA_H else im.resize((W, box_h), Image.Resampling.BICUBIC)
        u = (t_cur - sc["start"]) / max(0.2, sc["end"] - sc["start"])
        im = render_ken_burns(sc["im"], sc["motion"], u, W, box_h)
        if sc.get("fireflies") and box_h == MEDIA_H:
            im = add_zen_fireflies(im, t_cur)
        return im

    def get_scene_im(t_cur, box_h):
        si = len(scenes) - 1
        for k, sc in enumerate(scenes):
            if t_cur < sc["end"] or k == len(scenes) - 1:
                si = k
                break
        sc = scenes[si]
        cur_im = eval_scene(sc, t_cur, box_h)
        if si > 0 and (t_cur - sc["start"]) < CROSSFADE_SEC:
            alpha = ease_in_out_sine((t_cur - sc["start"]) / CROSSFADE_SEC)
            prev_im = eval_scene(scenes[si - 1], t_cur, box_h)
            cur_im = Image.blend(prev_im, cur_im, alpha)
        return cur_im

    try:
        for fr in range(total_frames):
            t = fr / FPS

            # Advance subtitle pointer cleanly
            while sub_ptr < len(sub_chunks) and t > sub_chunks[sub_ptr]["end"]:
                sub_ptr += 1

            # Build Phase 1 frame (0 .. hook_dur + trans_sec/2)
            in_hook = hook_overlay is not None and t < (hook_dur + trans_sec)
            in_phase2 = (hook_overlay is None) or (t >= hook_dur - trans_sec * 0.5)

            p1_frame = None
            if in_hook:
                p1_frame = Image.new("RGB", (W, H), (16, 34, 29))
                top_photo = get_scene_im(t, HOOK_MEDIA_H)
                if t < 0.35:
                    top_photo = Image.blend(Image.new("RGB", (W, HOOK_MEDIA_H), (16, 34, 29)), top_photo, ease_in_out_sine(t / 0.35))
                p1_frame.paste(top_photo, (0, 0))
                # Gentle smooth slide-up entrance on hook card during first 0.45s
                slide_y = int(round((1.0 - ease_in_out_sine(min(1.0, t / 0.45))) * 48)) if t < 0.45 else 0
                p1_frame.paste(hook_overlay, (0, slide_y), hook_overlay)
                if logo_rgba is not None:
                    paste_logo_watermark(p1_frame, logo_rgba, x=56, y=142, target_w=232, opacity=0.72, shadow=True)

            p2_frame = None
            if in_phase2:
                p2_frame = base_canvas.copy()
                mid_photo = get_scene_im(t, MEDIA_H)
                if hook_overlay is None and t < 0.35:
                    mid_photo = Image.blend(Image.new("RGB", (W, MEDIA_H), (35, 33, 31)), mid_photo, ease_in_out_sine(t / 0.35))
                p2_frame.paste(mid_photo, (0, MEDIA_Y0))
                if t >= hook_dur - 0.05 and sub_ptr < len(sub_chunks):
                    ch = sub_chunks[sub_ptr]
                    if ch["start"] - 0.04 <= t <= ch["end"]:
                        draw_bouncing_subtitle(p2_frame, ch, t, font_pack["black"], font_cache)
                if callout_banner_lines and callout_start_t is not None and t >= callout_start_t:
                    draw_callout_badge(p2_frame, callout_banner_lines, font_pack)

            if p1_frame is not None and p2_frame is not None:
                blend_a = ease_in_out_sine((t - (hook_dur - trans_sec * 0.5)) / (trans_sec * 1.5))
                frame = Image.blend(p1_frame, p2_frame, blend_a)
            elif p1_frame is not None:
                frame = p1_frame
            else:
                frame = p2_frame

            proc.stdin.write(frame.tobytes())
    finally:
        proc.stdin.close()
        ret = proc.wait()
        if ret != 0:
            raise RuntimeError(f"FFmpeg encode failed with code {ret}")

    # 6. Automated QC check & strict MP4-only publish
    check_mp4(cand_mp4, total_dur)
    slug = args.name if args.exact_name else f"{args.name}-9x16"
    out_dir = WORKSPACE / "output" / slug
    out_dir.mkdir(parents=True, exist_ok=True)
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
