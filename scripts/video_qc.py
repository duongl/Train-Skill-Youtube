"""Validate decoded MP4s before publishing them or releasing temporary assets."""
from fractions import Fraction
from pathlib import Path
import argparse
import json
import re
import shutil
import subprocess

ROOT = Path(__file__).resolve().parents[1]
TEMP = (ROOT / "_work_tmp").resolve()


def check_work(work):
    folder = Path(work).resolve()
    if TEMP not in folder.parents or TEMP.parent != ROOT:
        raise ValueError(f"Expected a project subdirectory of {TEMP}, got {folder}")
    return folder


def check_video(path, size, expected_duration, paper=False):
    info = json.loads(subprocess.check_output([
        "ffprobe", "-v", "error", "-show_streams", "-of", "json", str(path)]))
    video, = [s for s in info["streams"] if s["codec_type"] == "video"]
    audio, = [s for s in info["streams"] if s["codec_type"] == "audio"]
    required = dict(width=size[0], height=size[1], codec_name="h264", pix_fmt="yuv420p",
                    color_space="bt709", color_transfer="bt709", color_primaries="bt709")
    errors = [f"{k}={video.get(k)} (expected {v})" for k, v in required.items() if video.get(k) != v]
    if Fraction(video["r_frame_rate"]) != 30 or abs(float(Fraction(video["avg_frame_rate"])) - 30) > .02:
        errors.append("Expected 30 fps")
    vd, ad = float(video["duration"]), float(audio["duration"])
    if abs(vd - ad) > .055 or abs(vd - expected_duration) > .055:
        errors.append(f"Duration mismatch {vd=} {ad=} target={expected_duration}")
    cmd = ["ffmpeg", "-nostats", "-hide_banner", "-xerror", "-i", str(path),
           "-af", "ebur128=peak=true:framelog=verbose"]
    if paper:
        cmd += ["-vf", "select='gt(scene,0.35)',showinfo"]
    report = subprocess.run(cmd + ["-f", "null", "-"], stderr=subprocess.PIPE,
                            encoding="utf8", errors="replace", check=True).stderr
    summary = report.rsplit("Summary:", 1)[-1]
    loud = float(re.search(r"I:\s*([-\d.]+) LUFS", summary)[1])
    peak = float(re.search(r"Peak:\s*([-\d.]+) dBFS", summary)[1])
    if not -14.4 <= loud <= -13.6 or peak > -1.5:
        errors.append(f"Audio outside tolerance {loud} LUFS, {peak} dBTP")
    if paper:
        count = len(re.findall(r"Parsed_showinfo[^\n]*\bn:\s*\d+\s+pts:", report))
        print(f"HARD_CUTS_COUNT = {count}")
        if count:
            errors.append("Discontinuous papercraft camera")
    if errors:
        raise ValueError(f"{path}: " + ", ".join(errors))
    print(f"[QC] {path} {size} 30fps yuv420p bt709 {vd:.3f}s {loud} LUFS {peak} dBTP", flush=True)


def publish(files, work, keep):
    """All candidates must pass first. A failed check preserves the previous release."""
    folder = check_work(work)
    pairs = []
    for src, dst in files:
        src, dst = Path(src).resolve(), Path(dst).resolve()
        if folder not in src.parents or dst.suffix.lower() != ".mp4" or not src.is_file():
            raise ValueError(f"Unexpected candidate {src} or destination {dst}")
        if TEMP in dst.parents:
            if not keep and folder in dst.parents:
                raise ValueError("Intermediate MP4 inside work requires --keep-tmp")
        else:
            if dst.parent.parent != ROOT / "output" or dst.stem != dst.parent.name:
                raise ValueError(f"Invalid output path {dst}")
            if dst.parent.exists() and any(p != dst for p in dst.parent.iterdir()):
                raise ValueError(f"Unexpected files in {dst.parent}")
        pairs.append((src, dst))
    for src, dst in pairs:
        dst.parent.mkdir(exist_ok=True, parents=True)
        src.replace(dst)
        print(f"Published {dst}")
    if not keep and pairs:
        shutil.rmtree(folder)


if __name__ == "__main__":
    cli = argparse.ArgumentParser()
    cli.add_argument("file")
    cli.add_argument("--duration", type=float, required=True)
    cli.add_argument("--portrait", action="store_true")
    cli.add_argument("--paper", action="store_true")
    args = cli.parse_args()
    check_video(args.file, (1080, 1920) if args.portrait else (1920, 1080), args.duration, args.paper)
