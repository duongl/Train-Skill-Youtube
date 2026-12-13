#!/usr/bin/env python3
"""Dual-Format Continuous One-Take Papercraft Renderer (`render_paper_dual.py`)
Automatically renders BOTH:
  - 16:9 YouTube (`1920x1080`)      -> output/<ProjectName>/<ProjectName>.mp4
  - 9:16 TikTok/Shorts (`1080x1920`) -> output/<ProjectName>-9x16/<ProjectName>-9x16.mp4
from the EXACT same 3D scene & mastered audio (`nam-minh-mac-dinh` default), using automatic
zero-crop 3D portrait camera reframing in `paper-camera-3d.js` (NOT a center crop!).

Usage:
  python .agents/skills/papercraft/scripts/render_paper_dual.py --work-dir _work_tmp/MyFilm --project-name MyFilm --preview-only
  python .agents/skills/papercraft/scripts/render_paper_dual.py --work-dir _work_tmp/MyFilm --project-name MyFilm --workers 2
"""
from __future__ import annotations

import argparse
import functools
import http.server
import json
import os
import sys
import subprocess
import threading
import time
import urllib.parse
from concurrent.futures import ThreadPoolExecutor

from PIL import Image
from playwright.sync_api import sync_playwright

SKILL_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAPER_ASSETS = os.path.join(SKILL_DIR, "assets")
ROOT = os.path.abspath(os.path.join(SKILL_DIR, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "scripts"))
from video_qc import check_video, check_work, publish



class _DualAssetHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass

    def translate_path(self, path):
        clean = path.split("?", 1)[0].split("#", 1)[0]
        if clean.startswith("/papercraft_assets/"):
            rel = urllib.parse.unquote(clean[len("/papercraft_assets/"):]).lstrip("/\\")
            return os.path.join(PAPER_ASSETS, rel)
        return super().translate_path(path)


def _start_srv(work_dir: str):
    h = functools.partial(_DualAssetHandler, directory=work_dir)
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), h)
    port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, port


def _launch_browser(pw):
    for ch in ("msedge", "chrome", None):
        try:
            return pw.chromium.launch(headless=True, channel=ch, args=["--use-angle=d3d11"]) if ch else pw.chromium.launch(headless=True)
        except Exception:
            continue
    raise RuntimeError("No Chromium/Edge browser available")


def _capture_preview(port: int, work_dir: str, dur: float, aspect_tag: str, w: int, h: int):
    url = f"http://127.0.0.1:{port}/index.html?capture&size={w}x{h}&aspect_mode={aspect_tag}"
    paths = []
    errs = []
    with sync_playwright() as pw:
        br = _launch_browser(pw)
        pg = br.new_page(viewport={"width": w, "height": h}, device_scale_factor=1)
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.goto(url, wait_until="load")
        pg.wait_for_function("() => Boolean(window.__paperDemo && window.__papercraft && window.__papercraft.ready)", timeout=60000)
        pg.wait_for_timeout(200)
        for i in range(12):
            t = min(dur - 0.15, (i + 0.35) * (dur / 12.0))
            pg.evaluate("(t) => window.__paperDemo.seek(t)", t)
            p = os.path.join(work_dir, f"qc_{aspect_tag}_{i:02d}.jpg")
            pg.screenshot(path=p, type="jpeg", quality=92)
            paths.append(p)
        br.close()

    tw, th = (270, 480) if h > w else (480, 270)
    cols, rows = 4, 3
    sheet = Image.new("RGB", (cols * tw, rows * th), (16, 14, 12))
    for i, p in enumerate(paths):
        im = Image.open(p).resize((tw, th), Image.LANCZOS)
        r, c = divmod(i, cols)
        sheet.paste(im, (c * tw, r * th))
    sp = os.path.join(work_dir, f"qc_{aspect_tag}_sheet.jpg")
    sheet.save(sp, quality=92)
    print(f"[QC {aspect_tag}] Saved {sp} ({len(errs)} page errors)", flush=True)
    if errs:
        print(f"[QC {aspect_tag} ERRORS]:", errs, flush=True)


def _render_variant(port: int, work_dir: str, audio_wav: str, dur: float, fps: int, aspect_tag: str, w: int, h: int, out_mp4: str, workers: int):
    n_frames = int(round(dur * fps))
    fr_dir = os.path.join(work_dir, f"frames_{aspect_tag}")
    os.makedirs(fr_dir, exist_ok=True)
    url = f"http://127.0.0.1:{port}/index.html?capture&size={w}x{h}&aspect_mode={aspect_tag}"
    n_w = max(1, min(workers, 3))
    chunk = (n_frames + n_w - 1) // n_w
    t0 = time.time()

    def worker(wi: int):
        f0 = wi * chunk
        f1 = min(n_frames, f0 + chunk)
        if f0 >= f1:
            return
        ts = time.time()
        with sync_playwright() as pw:
            br = _launch_browser(pw)
            pg = br.new_page(viewport={"width": w, "height": h}, device_scale_factor=1)
            pg.goto(url, wait_until="load")
            pg.wait_for_function("() => Boolean(window.__paperDemo && window.__papercraft && window.__papercraft.ready)", timeout=60000)
            for f in range(f0, f1):
                fp = os.path.join(fr_dir, f"f_{f:05d}.jpg")
                pg.evaluate("(t) => window.__paperDemo.seek(t)", f / fps)
                pg.screenshot(path=fp, type="jpeg", quality=94)
            br.close()
        el = time.time() - ts
        print(f"[{aspect_tag}] Worker {wi} ({f0}..{f1}, {f1 - f0}f) done in {el:.1f}s ({(f1 - f0) / max(0.1, el):.1f} fps)", flush=True)

    with ThreadPoolExecutor(max_workers=n_w) as ex:
        list(ex.map(worker, range(n_w)))

    os.makedirs(os.path.dirname(os.path.abspath(out_mp4)), exist_ok=True)
    subprocess.run([
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
        "-framerate", str(fps), "-i", os.path.join(fr_dir, "f_%05d.jpg"),
        "-i", audio_wav, "-frames:v", str(n_frames),
        "-vf", "scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p",
        "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p",
        "-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
        "-c:a", "aac", "-b:a", "192k", "-shortest", "-bsf:v", "h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1",
        "-movflags", "+faststart",
        out_mp4,
    ], check=True)
    el = time.time() - t0
    print(f"[{aspect_tag}] EXPORTED {out_mp4} ({n_frames}f) in {el:.1f}s ({n_frames / max(0.1, el):.1f} eff fps)!", flush=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--work-dir", required=True, help="Working directory with index.html, scene.js, audio_meta.json, master_audio.wav")
    ap.add_argument("--project-name", required=True, help="Output folder & base MP4 name")
    ap.add_argument("--formats", default="both", choices=["both", "16x9", "9x16"], help="Default: both (YouTube 16:9 + TikTok 9:16)")
    ap.add_argument("--preview-only", action="store_true")
    ap.add_argument("--workers", type=int, default=2)
    ap.add_argument("--keep-tmp", action="store_true")
    args = ap.parse_args()

    work = os.path.abspath(args.work_dir)
    check_work(work)
    meta = json.load(open(os.path.join(work, "audio_meta.json"), encoding="utf-8"))
    dur = float(meta["total_duration"])
    fps = int(meta.get("fps", 30))
    audio_wav = os.path.join(work, "master_audio.wav")

    targets = []
    if args.formats in ("both", "16x9"):
        targets.append(("16x9", 1920, 1080, os.path.join(ROOT, "output", args.project_name, f"{args.project_name}.mp4")))
    if args.formats in ("both", "9x16"):
        p9 = f"{args.project_name}-9x16"
        targets.append(("9x16", 1080, 1920, os.path.join(ROOT, "output", p9, f"{p9}.mp4")))

    srv, port = _start_srv(work)
    try:
        if args.preview_only:
            for tag, w, h, _ in targets:
                _capture_preview(port, work, dur, tag, w, h)
            return

        candidates = []
        for tag, w, h, out_mp4 in targets:
            temp = os.path.join(work, f"candidate-{tag}.mp4")
            _render_variant(port, work, audio_wav, dur, fps, tag, w, h, temp, args.workers)
            check_video(temp, (w, h), dur, paper=True)
            candidates.append((temp, out_mp4))
    finally:
        srv.shutdown()
    publish(candidates, work, args.keep_tmp)


if __name__ == "__main__":
    main()
