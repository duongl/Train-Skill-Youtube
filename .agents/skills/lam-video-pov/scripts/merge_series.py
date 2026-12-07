#!/usr/bin/env python3
"""Merge multiple POV episode MP4 files into one full-length compilation ("Trọn Bộ")
and generate YouTube chapter timestamps.

Automatically trims duplicate opening viewer-comment/poll intros on parts >= 2
when --trim-intro-after-first > 0 (e.g. 6.0 seconds).
"""

from __future__ import annotations

import argparse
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


def fmt_ts(sec: float) -> str:
    total = int(round(sec))
    h, rem = divmod(total, 3600)
    m, s = divmod(rem, 60)
    if h > 0:
        return f"{h:d}:{m:02d}:{s:02d}"
    return f"{m:02d}:{s:02d}"


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--inputs", nargs="+", required=True, help="Ordered list of episode MP4 files")
    ap.add_argument("--titles", nargs="*", help="Optional chapter titles matching --inputs")
    ap.add_argument(
        "--trim-intro-after-first",
        type=float,
        default=6.0,
        help="Seconds to trim from start of Part 2..N (default 6.0s to avoid duplicate comment/poll intros)",
    )
    ap.add_argument(
        "--trim-choice-before-last",
        type=float,
        default=0.0,
        help="Optional seconds to trim from end of Part 1..(N-1) if removing choice cards",
    )
    ap.add_argument("--out", required=True, help="Output merged MP4 path")
    ap.add_argument("--chapters-out", default=None, help="Optional chapters TXT path (omitted by default to keep output MP4-only)")
    args = ap.parse_args()

    os.makedirs(os.path.dirname(os.path.abspath(args.out)), exist_ok=True)
    if args.chapters_out:
        os.makedirs(os.path.dirname(os.path.abspath(args.chapters_out)), exist_ok=True)

    chapters: list[str] = []
    cursor = 0.0

    with tempfile.TemporaryDirectory() as tmp:
        segment_paths: list[str] = []
        n = len(args.inputs)
        for idx, inp in enumerate(args.inputs):
            dur = ffprobe_duration(inp)
            start_cut = args.trim_intro_after_first if idx > 0 else 0.0
            end_cut = args.trim_choice_before_last if idx < n - 1 else 0.0
            keep_dur = max(0.5, dur - start_cut - end_cut)

            title = (
                args.titles[idx]
                if args.titles and idx < len(args.titles)
                else f"Phần {idx + 1}"
            )
            chapters.append(f"{fmt_ts(cursor)} {title}")

            seg = os.path.join(tmp, f"seg_{idx:02d}.mp4")
            subprocess.run(
                [
                    "ffmpeg",
                    "-y",
                    "-ss",
                    f"{start_cut:.3f}",
                    "-i",
                    inp,
                    "-t",
                    f"{keep_dur:.3f}",
                    "-c:v",
                    "libx264",
                    "-crf",
                    "18",
                    "-pix_fmt",
                    "yuv420p",
                    "-r",
                    "30",
                    "-c:a",
                    "aac",
                    "-ar",
                    "48000",
                    "-ac",
                    "2",
                    "-b:a",
                    "192k",
                    seg,
                ],
                check=True,
            )
            segment_paths.append(seg)
            cursor += keep_dur

        concat_txt = os.path.join(tmp, "concat.txt")
        with open(concat_txt, "w", encoding="utf-8") as f:
            for sp in segment_paths:
                escaped = sp.replace("\\", "/").replace("'", "'\\''")
                f.write(f"file '{escaped}'\n")

        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-f",
                "concat",
                "-safe",
                "0",
                "-i",
                concat_txt,
                "-c",
                "copy",
                "-movflags",
                "+faststart",
                args.out,
            ],
            check=True,
        )

    print(f"OK: Merged {len(args.inputs)} parts -> {args.out} ({fmt_ts(cursor)})")
    print("--- YouTube Chapters ---")
    print("\n".join(chapters))
    if args.chapters_out:
        with open(args.chapters_out, "w", encoding="utf-8") as f:
            f.write("\n".join(chapters) + "\n")
        print(f"OK: Chapters saved to {args.chapters_out}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
