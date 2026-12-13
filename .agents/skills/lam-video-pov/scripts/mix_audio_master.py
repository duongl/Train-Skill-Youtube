#!/usr/bin/env python3
"""Assemble multi-voice POV episode audio with PAUSE beats, night ambience, and -14 LUFS mastering.

Supports:
- Batch DGT naming: 1.mp3..N.mp3 paired with 02-VOICE-MAP-*.txt
- Manual naming: V001.mp3..V###.mp3 paired with 02-VOICE-*.txt

Outputs:
- <out-dir>/master-audio.wav (-14 LUFS stereo 48kHz)
- <out-dir>/timeline.json (exact start/end timestamps per voice block + intro/outro markers)
"""

from __future__ import annotations

import argparse
import glob
import json
import os
import re
import subprocess
import sys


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


def read_lines(path: str) -> list[str]:
    with open(path, encoding="utf-8-sig") as f:
        return [l.strip() for l in f if l.strip()]


def find_voice_main(script_dir: str) -> str:
    for p in sorted(glob.glob(os.path.join(script_dir, "02-VOICE-*.txt"))):
        base = os.path.basename(p)
        if not any(tag in base for tag in ("-DGT-", "-MAP-", "-TRON-")):
            return p
    raise FileNotFoundError(f"Could not find 02-VOICE-<slug>-tX.txt in {script_dir}")


def parse_pause_map(script_dir: str) -> dict[str, float]:
    matches = sorted(glob.glob(os.path.join(script_dir, "PAUSE-*.txt")))
    if not matches:
        return {}
    raw = ",".join(read_lines(matches[0]))
    out: dict[str, float] = {}
    for tok in raw.split(","):
        tok = tok.strip()
        m = re.fullmatch(r"(V\d{3}):(\d+(?:\.\d+)?)", tok)
        if m:
            out[m.group(1)] = float(m.group(2))
    return out


def resolve_audio_file(voice_dir: str, index_num: int, vid: str) -> str:
    candidates = [
        os.path.join(voice_dir, f"{vid}.mp3"),
        os.path.join(voice_dir, f"{vid}.wav"),
        os.path.join(voice_dir, f"{index_num}.mp3"),
        os.path.join(voice_dir, f"{index_num}.wav"),
        os.path.join(voice_dir, f"{index_num:02d}.mp3"),
        os.path.join(voice_dir, f"{index_num:03d}.mp3"),
    ]
    for c in candidates:
        if os.path.isfile(c):
            return c
    raise FileNotFoundError(f"Missing audio file for {vid} (#{index_num}) in {voice_dir}")


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--script-dir", required=True, help="Path to kich-ban/<slug>-tX")
    ap.add_argument("--voice-dir", required=True, help="Directory with V001.mp3 or 1.mp3 files")
    ap.add_argument("--out-dir", required=True, help="Output directory for master-audio.wav & timeline.json")
    ap.add_argument("--intro-seconds", type=float, default=0.0, help="Opening silence (use 6.0 for Part >= 2)")
    ap.add_argument("--choice-seconds", type=float, default=4.0, help="Ending interactive choice card duration")
    ap.add_argument("--default-gap", type=float, default=0.35, help="Default gap between lines when not in PAUSE")
    ap.add_argument("--no-ambience", action="store_true", help="Disable procedural dark rain + sub-drone bed")
    args = ap.parse_args()

    os.makedirs(args.out_dir, exist_ok=True)
    voice_main = find_voice_main(args.script_dir)
    pause_map = parse_pause_map(args.script_dir)

    lines: list[dict] = []
    cursor = args.intro_seconds

    for idx, raw in enumerate(read_lines(voice_main), 1):
        parts = [p.strip() for p in raw.split("|", 2)]
        if len(parts) != 3:
            raise ValueError(f"Invalid line in {voice_main}: {raw}")
        vid, role, text = parts
        audio_path = resolve_audio_file(args.voice_dir, idx, vid)
        dur = ffprobe_duration(audio_path)
        gap = pause_map.get(vid, args.default_gap)
        entry = {
            "index": idx,
            "id": vid,
            "role": role,
            "text": text,
            "file": os.path.abspath(audio_path),
            "start": round(cursor, 3),
            "end": round(cursor + dur, 3),
            "duration": round(dur, 3),
            "pauseAfter": round(gap, 3),
        }
        lines.append(entry)
        cursor += dur + gap

    choice_start = round(cursor, 3)
    total_duration = round(cursor + args.choice_seconds, 3)

    timeline = {
        "introSeconds": args.intro_seconds,
        "choiceStart": choice_start,
        "choiceSeconds": args.choice_seconds,
        "totalDuration": total_duration,
        "lines": lines,
    }
    timeline_path = os.path.join(args.out_dir, "timeline.json")
    with open(timeline_path, "w", encoding="utf-8") as f:
        json.dump(timeline, f, ensure_ascii=False, indent=2)

    # Build FFmpeg filter_complex to place every voice line at exact millisecond offset
    cmd = ["ffmpeg", "-y"]
    for item in lines:
        cmd += ["-i", item["file"]]

    filter_parts: list[str] = []
    mix_labels: list[str] = []

    for i, item in enumerate(lines):
        delay_ms = int(round(item["start"] * 1000))
        extra = ""
        role_upper = item["role"].upper()
        if role_upper in ("BO_PHONE", "PHONE"):
            extra = ",highpass=f=350,lowpass=f=3200,acompressor=threshold=-18dB:ratio=3"
        elif role_upper in ("QUY", "IMPOSTOR", "MA"):
            extra = ",lowpass=f=2600,aecho=0.8:0.55:35:0.22"
        filter_parts.append(
            f"[{i}:a]aformat=sample_rates=48000:channel_layouts=stereo{extra},adelay={delay_ms}|{delay_ms}[v{i}]"
        )
        mix_labels.append(f"[v{i}]")

    # Base silence track of exact total_duration
    filter_parts.append(f"anullsrc=r=48000:cl=stereo:d={total_duration}[base]")
    mix_labels.insert(0, "[base]")  # duration=first must follow the full episode.

    if not args.no_ambience:
        filter_parts.append(
            f"anoisesrc=color=pink:r=48000:d={total_duration},bandpass=f=1200:width_type=h:w=1800,volume=0.035[rain]"
        )
        filter_parts.append(
            f"sine=frequency=52:sample_rate=48000:duration={total_duration}[s1];"
            f"sine=frequency=55:sample_rate=48000:duration={total_duration}[s2];"
            f"[s1][s2]amix=inputs=2:normalize=0,lowpass=f=120,volume=0.055[drone]"
        )
        mix_labels.extend(["[rain]", "[drone]"])

    all_inputs = "".join(mix_labels)
    filter_parts.append(
        f"{all_inputs}amix=inputs={len(mix_labels)}:duration=first:normalize=0,"
        f"loudnorm=I=-14:TP=-1.5:LRA=11[out]"
    )

    out_wav = os.path.join(args.out_dir, "master-audio.wav")
    cmd += [
        "-filter_complex",
        ";".join(filter_parts),
        "-map",
        "[out]",
        "-ar",
        "48000",
        "-ac",
        "2",
        "-t",
        str(total_duration),
        out_wav,
    ]
    subprocess.run(cmd, check=True)
    if abs(ffprobe_duration(out_wav) - total_duration) > 0.025:
        raise RuntimeError("Premature end of POV mix")
    print(f"OK: Wrote {out_wav} ({total_duration:.2f}s, -14 LUFS) and {timeline_path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
