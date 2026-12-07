#!/usr/bin/env python3
"""Build a 4-column labeled Contact Sheet from preview shot images or a rendered video.

Usage:
  # From a folder of PNG/JPG shot frames (s001.png, s002.png, ...):
  python build_contact_sheet.py --shots-dir du-an/bovesom-t1/preview-shots --out du-an/bovesom-t1/contact-sheet.jpg

  # Or directly sample evenly from a rendered MP4 (e.g. 16 frames):
  python build_contact_sheet.py --video du-an/bovesom-t1/xem-truoc.mp4 --count 16 --out du-an/bovesom-t1/contact-sheet.jpg
"""

from __future__ import annotations

import argparse
import glob
import math
import os
import subprocess
import tempfile


def ffprobe_duration(path: str) -> float:
    out = subprocess.check_output(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            path,
        ],
        text=True,
    ).strip()
    return float(out)


def build_from_video(video: str, count: int, cols: int, tile_w: int, out_path: str) -> None:
    dur = ffprobe_duration(video)
    rows = math.ceil(count / cols)
    vf = (
        f"fps={count / max(dur, 0.5):.6f},"
        f"scale={tile_w}:-1,"
        f"drawtext=text='%{{pts\\:hms}}':x=8:y=8:fontsize=20:fontcolor=white:box=1:boxcolor=black@0.65,"
        f"tile={cols}x{rows}:padding=6:margin=8:color=0x111111"
    )
    subprocess.run(
        ["ffmpeg", "-y", "-i", video, "-frames:v", "1", "-vf", vf, "-q:v", "3", out_path],
        check=True,
    )


def build_from_shots_dir(shots_dir: str, cols: int, tile_w: int, out_path: str) -> None:
    imgs = sorted(
        glob.glob(os.path.join(shots_dir, "*.png"))
        + glob.glob(os.path.join(shots_dir, "*.jpg"))
        + glob.glob(os.path.join(shots_dir, "*.jpeg"))
    )
    if not imgs:
        raise FileNotFoundError(f"No PNG/JPG images found in {shots_dir}")

    rows = math.ceil(len(imgs) / cols)
    with tempfile.TemporaryDirectory() as tmp:
        labeled: list[str] = []
        for idx, img in enumerate(imgs):
            name = os.path.splitext(os.path.basename(img))[0]
            safe_name = name.replace(":", "\\:").replace("'", "")
            dst = os.path.join(tmp, f"frame_{idx:04d}.png")
            vf = (
                f"scale={tile_w}:-1,"
                f"drawtext=text='{safe_name}':x=8:y=h-28:fontsize=18:fontcolor=white:"
                f"box=1:boxcolor=black@0.75:boxborderw=4"
            )
            subprocess.run(["ffmpeg", "-y", "-i", img, "-vf", vf, dst], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            labeled.append(dst)

        pattern = os.path.join(tmp, "frame_%04d.png")
        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-framerate",
                "1",
                "-i",
                pattern,
                "-frames:v",
                "1",
                "-vf",
                f"tile={cols}x{rows}:padding=6:margin=8:color=0x111111",
                "-q:v",
                "3",
                out_path,
            ],
            check=True,
        )


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--shots-dir", help="Folder of individual shot PNG/JPG frames")
    ap.add_argument("--video", help="Rendered MP4 to sample into contact sheet")
    ap.add_argument("--count", type=int, default=16, help="Number of frames when using --video")
    ap.add_argument("--cols", type=int, default=4, help="Columns in contact sheet")
    ap.add_argument("--tile-width", type=int, default=420, help="Width of each tile in pixels")
    ap.add_argument("--out", required=True, help="Output contact sheet JPG path")
    args = ap.parse_args()

    os.makedirs(os.path.dirname(os.path.abspath(args.out)), exist_ok=True)
    if args.shots_dir:
        build_from_shots_dir(args.shots_dir, args.cols, args.tile_width, args.out)
    elif args.video:
        build_from_video(args.video, args.count, args.cols, args.tile_width, args.out)
    else:
        print("Provide either --shots-dir or --video")
        return 2

    print(f"OK: Wrote contact sheet to {args.out}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
