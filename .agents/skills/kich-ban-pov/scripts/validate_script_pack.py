#!/usr/bin/env python3
"""Validate consistency across a kich-ban-pov episode folder.

Checks:
1. Required files exist.
2. Exact line count parity across 02-VOICE, 02-VOICE-DGT, 02-VOICE-MAP, and combined 02-VOICE-TRON-* files.
3. Exact word-for-word text match for every V### line across all voice files.
4. PAUSE file syntax and valid V### references.
"""

from __future__ import annotations

import glob
import os
import re
import sys


def read_nonempty_lines(path: str) -> list[str]:
    with open(path, encoding="utf-8-sig") as f:
        return [line.strip() for line in f if line.strip()]


def find_single(folder: str, pattern: str) -> str | None:
    matches = sorted(glob.glob(os.path.join(folder, pattern)))
    return matches[0] if matches else None


def normalize_text(s: str) -> str:
    return re.sub(r"\s+", " ", s.strip())


def main() -> int:
    if len(sys.argv) < 2:
        print("Usage: python validate_script_pack.py <episode_script_folder>")
        return 2

    folder = sys.argv[1]
    if not os.path.isdir(folder):
        print(f"FAIL: Directory not found: {folder}")
        return 1

    errors: list[str] = []

    required_patterns = [
        "01-SCRIPT-*.txt",
        "02-GIONG-*.txt",
        "02-VOICE-*.txt",
        "02-VOICE-DGT-*.txt",
        "02-VOICE-MAP-*.txt",
        "03-HINH-*.md",
        "04-THUMB-*.txt",
        "05-TIEU-DE-*.txt",
        "PAUSE-*.txt",
    ]

    voice_main = None
    for p in sorted(glob.glob(os.path.join(folder, "02-VOICE-*.txt"))):
        base = os.path.basename(p)
        if not any(tag in base for tag in ("-DGT-", "-MAP-", "-TRON-")):
            voice_main = p
            break

    voice_dgt = find_single(folder, "02-VOICE-DGT-*.txt")
    voice_map = find_single(folder, "02-VOICE-MAP-*.txt")
    pause_file = find_single(folder, "PAUSE-*.txt")

    for pat in required_patterns:
        if pat == "02-VOICE-*.txt":
            if not voice_main:
                errors.append("Missing main voice file (02-VOICE-<slug>-tX.txt)")
        elif not find_single(folder, pat):
            errors.append(f"Missing required file matching: {pat}")

    if errors:
        for e in errors:
            print(f"FAIL: {e}")
        return 1

    # Parse 02-VOICE main: "V001 | ROLE | Text"
    main_entries: list[tuple[str, str, str]] = []
    for idx, line in enumerate(read_nonempty_lines(voice_main), 1):
        parts = [p.strip() for p in line.split("|", 2)]
        if len(parts) != 3 or not re.fullmatch(r"V\d{3}", parts[0]):
            errors.append(f"{os.path.basename(voice_main)} line {idx}: invalid format -> {line}")
            continue
        main_entries.append((parts[0], parts[1], normalize_text(parts[2])))

    # Parse 02-VOICE-DGT: "#1 Text"
    dgt_entries: list[tuple[str, str]] = []
    for idx, line in enumerate(read_nonempty_lines(voice_dgt), 1):
        m = re.match(r"^(#\d+)\s+(.+)$", line)
        if not m:
            errors.append(f"{os.path.basename(voice_dgt)} line {idx}: invalid format -> {line}")
            continue
        dgt_entries.append((m.group(1), normalize_text(m.group(2))))

    # Parse 02-VOICE-MAP: "1 | V001 | ROLE | #1"
    map_entries: list[tuple[int, str, str, str]] = []
    for idx, line in enumerate(read_nonempty_lines(voice_map), 1):
        parts = [p.strip() for p in line.split("|")]
        if len(parts) != 4 or not parts[0].isdigit():
            errors.append(f"{os.path.basename(voice_map)} line {idx}: invalid format -> {line}")
            continue
        map_entries.append((int(parts[0]), parts[1], parts[2], parts[3]))

    n = len(main_entries)
    if len(dgt_entries) != n:
        errors.append(f"Line count mismatch: 02-VOICE has {n}, 02-VOICE-DGT has {len(dgt_entries)}")
    if len(map_entries) != n:
        errors.append(f"Line count mismatch: 02-VOICE has {n}, 02-VOICE-MAP has {len(map_entries)}")

    # Compare line by line
    for i in range(min(n, len(dgt_entries), len(map_entries))):
        vid, role, text = main_entries[i]
        dgt_id, dgt_text = dgt_entries[i]
        map_num, map_vid, map_role, map_gid = map_entries[i]
        if map_num != i + 1 or map_vid != vid:
            errors.append(f"MAP mismatch at line {i+1}: expected ({i+1}, {vid}), got ({map_num}, {map_vid})")
        if map_role != role:
            errors.append(f"Role mismatch at {vid}: VOICE={role}, MAP={map_role}")
        if map_gid != dgt_id:
            errors.append(f"Voice ID mismatch at {vid}: DGT={dgt_id}, MAP={map_gid}")
        if text != dgt_text:
            errors.append(f"Text mismatch at {vid}:\n  VOICE: {text}\n  DGT  : {dgt_text}")

    # Parse 02-VOICE-TRON-* per role (excluding KICHBAN)
    tron_files = sorted(glob.glob(os.path.join(folder, "02-VOICE-TRON-*.txt")))
    role_trons = [p for p in tron_files if not os.path.basename(p).upper().endswith("-KICHBAN.TXT")]
    if not role_trons:
        errors.append("Missing per-role 02-VOICE-TRON-<slug>-tX-<ROLE>.txt files")
    else:
        tron_map: dict[str, str] = {}
        for tf in role_trons:
            for idx, line in enumerate(read_nonempty_lines(tf), 1):
                m = re.match(r"^(V\d{3})\s*[:|]\s*(.+)$", line)
                if not m:
                    errors.append(f"{os.path.basename(tf)} line {idx}: invalid format -> {line}")
                    continue
                vid, txt = m.group(1), normalize_text(m.group(2))
                if vid in tron_map:
                    errors.append(f"Duplicate {vid} across 02-VOICE-TRON role files")
                tron_map[vid] = txt
        main_dict = {vid: text for vid, _, text in main_entries}
        if set(tron_map.keys()) != set(main_dict.keys()):
            missing = sorted(set(main_dict.keys()) - set(tron_map.keys()))
            extra = sorted(set(tron_map.keys()) - set(main_dict.keys()))
            errors.append(f"TRON keys mismatch: missing={missing}, extra={extra}")
        else:
            for vid, text in main_dict.items():
                if tron_map[vid] != text:
                    errors.append(f"Text mismatch in TRON for {vid}:\n  VOICE: {text}\n  TRON : {tron_map[vid]}")

    # Parse PAUSE
    valid_vids = {vid for vid, _, _ in main_entries}
    pause_lines = read_nonempty_lines(pause_file)
    if pause_lines:
        raw_pause = ",".join(pause_lines)
        for token in [t.strip() for t in raw_pause.split(",") if t.strip()]:
            m = re.fullmatch(r"(V\d{3}):(\d+(?:\.\d+)?)", token)
            if not m:
                errors.append(f"Invalid PAUSE token: {token}")
            elif m.group(1) not in valid_vids:
                errors.append(f"PAUSE references unknown voice ID: {m.group(1)}")

    if errors:
        print(f"FAIL ({len(errors)} issues):")
        for e in errors:
            print(f"  - {e}")
        return 1

    total_words = sum(len(text.split()) for _, _, text in main_entries)
    print(f"PASS: {n} voice blocks, {total_words} words, all VOICE/DGT/MAP/TRON/PAUSE files match 100%.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
