#!/usr/bin/env python3
"""One-Command 2D Vector Storytelling v3.0 Cinema Renderer (`render_2d.py`).
Pipeline:
  storyboard.json -> voice/speak.py (voice_only.wav + voice_timeline.json) ->
  30fps Lip-Sync RMS Extractor + Director 1-to-1 Voice Lock & 4.5s Anti-Static Subdivision ->
  4-Worker Parallel Edge GPU JPEG-94 Render (~60 fps, 16:9 or 9:16 native) ->
  23-Cue Storytelling SFX (Local / EDITORNGHIEPDU MCP / Warm Synth) + Multi-Chapter BGM ->
  Gentle Sidechain Mix + 2-Pass Exact EBU R128 (-14.0 LUFS, Peak <= -1.5 dBFS) ->
  Strictly ONE .mp4 in output/<Ten-Phim>/<Ten-Phim>.mp4 + 100% auto cleanup of _work_tmp!

Usage:
  python .agents/skills/phim-ke-chuyen-2d-vector/scripts/render_2d.py --storyboard path/to/storyboard.json [--preview-only] [--workers 4]
"""
from __future__ import annotations

import argparse
import functools
import http.server
import json
import os
import re
import shutil
import subprocess
import sys
import threading
import time
import urllib.parse
from concurrent.futures import ThreadPoolExecutor

import numpy as np
import soundfile as sf

SKILL_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RESOURCES_DIR = os.path.join(SKILL_DIR, "resources")
ROOT = os.path.abspath(os.path.join(SKILL_DIR, "..", "..", ".."))
SPEAK_PY = os.path.join(ROOT, "voice", "speak.py")

sys.path.insert(0, os.path.join(SKILL_DIR, "scripts"))
from build_sfx_track import build_sfx_track, build_chapter_bgm
from fetch_real_media import resolve_real_photo


class _DualRootHandler(http.server.SimpleHTTPRequestHandler):
    """Serves engine resources from RESOURCES_DIR and real photos `/media/*` from work/media/."""
    media_dir = ""

    def log_message(self, format, *args):
        pass

    def translate_path(self, path):
        clean = path.split("?", 1)[0].split("#", 1)[0]
        if clean.startswith("/media/") and self.media_dir:
            rel = urllib.parse.unquote(clean[len("/media/"):]).lstrip("/\\")
            return os.path.join(self.media_dir, rel)
        return super().translate_path(path)


def start_local_server(directory: str, html_file: str = "vuive_2d_engine.html", media_dir: str = ""):
    class _H(_DualRootHandler):
        pass
    _H.media_dir = media_dir
    handler = functools.partial(_H, directory=directory)
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    port = srv.server_address[1]
    th = threading.Thread(target=srv.serve_forever, daemon=True)
    th.start()
    return srv, f"http://127.0.0.1:{port}/{html_file}"


def extract_rms_envelope(wav_path: str, fps: int = 30) -> list[float]:
    if not wav_path or not os.path.isfile(wav_path):
        return []
    data, sr = sf.read(wav_path, dtype="float32")
    if data.ndim > 1:
        data = data.mean(axis=1)
    hop = max(1, int(round(sr / fps)))
    n_frames = int(np.ceil(len(data) / hop))
    rms = []
    for i in range(n_frames):
        seg = data[i * hop : (i + 1) * hop]
        val = float(np.sqrt(np.mean(seg * seg))) if len(seg) else 0.0
        rms.append(val)
    peak = max(rms) if rms else 1.0
    norm = peak if peak > 1e-5 else 1.0
    return [round(min(1.0, v / norm), 4) for v in rms]


def phrase_time(line: dict, keyword: str | None) -> float:
    t0 = float(line["start"])
    t1 = float(line["end"])
    dur = max(0.25, t1 - t0)
    if not keyword:
        return t0
    txt = str(line.get("text", "")).lower()
    idx = txt.find(str(keyword).lower())
    frac = (idx / max(1, len(txt))) if idx >= 0 else 0.25
    return round(max(t0, t0 + dur * frac - 0.12), 3)


def find_line_for_keyword(tl_lines: list[dict], s_i: int, e_i: int, keyword: str | None, line_offset: int | None = None) -> dict:
    if line_offset is not None:
        return tl_lines[min(e_i, s_i + int(line_offset))]
    if keyword:
        kw = str(keyword).lower()
        for li in range(s_i, e_i + 1):
            if kw in str(tl_lines[li].get("text", "")).lower():
                return tl_lines[li]
    return tl_lines[s_i]


def compile_director_timeline(story: dict, tl_lines: list[dict], shot_line_map: list[tuple[int, int]], total_dur: float):
    """Lock 100% of shots, props, actions, and SFX to voice_timeline.json + enforce <= 4.5s Anti-Static Director Rule!"""
    compiled_shots = []
    sfx_cues = []
    chapters = []

    raw_shots = story.get("shots", [])
    for si, sh in enumerate(raw_shots):
        s_i, e_i = shot_line_map[si]
        t0 = 0.0 if si == 0 else float(tl_lines[s_i]["start"])
        if si < len(raw_shots) - 1:
            ns_i, _ = shot_line_map[si + 1]
            t1 = float(tl_lines[ns_i]["start"])
        else:
            t1 = total_dur

        shot = json.loads(json.dumps(sh))
        shot["t0"] = round(t0, 3)
        shot["t1"] = round(t1, 3)
        dur = max(0.3, t1 - t0)

        # Resolve prop keyword timings 1-to-1 across ALL voice lines in the shot!
        for p in shot.get("props", []):
            line_obj = find_line_for_keyword(tl_lines, s_i, e_i, p.get("cue_keyword"), p.get("line_offset"))
            t_show = phrase_time(line_obj, p.get("cue_keyword"))
            p["t_show"] = t_show
            p["t_hide"] = round(min(t1, t_show + float(p.get("duration", max(3.6, t1 - t_show)))), 3)
            if p.get("sfx", "pop_soft"):
                sfx_cues.append({"time": t_show, "type": p.get("sfx", "pop_soft"), "gain": 0.45})

        # Resolve character keyframe pose/expression switches 1-to-1 across ALL voice lines in the shot!
        for c in shot.get("characters", []):
            for kf in c.get("keyframes", []):
                line_obj = find_line_for_keyword(tl_lines, s_i, e_i, kf.get("cue_keyword"), kf.get("line_offset"))
                kt = phrase_time(line_obj, kf.get("cue_keyword"))
                kf["t"] = kt
                if kf.get("pose") == "attack":
                    kf["action_start"] = kt

        # Resolve explicit shot SFX cues across ALL voice lines in the shot!
        for sc in shot.get("sfx", []):
            line_obj = find_line_for_keyword(tl_lines, s_i, e_i, sc.get("cue_keyword"), sc.get("line_offset"))
            st_t = phrase_time(line_obj, sc.get("cue_keyword")) + float(sc.get("offset", 0.0))
            sfx_cues.append({"time": round(max(0.0, st_t), 3), "type": sc["type"], "gain": float(sc.get("gain", 0.58))})
            if sc.get("shake"):
                shot["shake_at"] = round(max(0.0, st_t), 3)

        # Transition whoosh between distinct environments
        if si > 0 and shot.get("env") != raw_shots[si - 1].get("env"):
            sfx_cues.append({"time": max(0.0, round(t0 - 0.08, 3)), "type": shot.get("transition_sfx", "whoosh_soft"), "gain": 0.42})

        # Multi-chapter BGM tracking
        mood = shot.get("bgm_mood") or story.get("default_bgm_mood", "folktale_warm")
        if chapters and chapters[-1]["mood"] == mood:
            chapters[-1]["t1"] = round(t1, 3)
        else:
            chapters.append({"t0": round(t0, 3), "t1": round(t1, 3), "mood": mood})

        # AUTOMATIC ANTI-STATIC DIRECTOR RULE: no shot sits completely static > 4.5s!
        cam_from = shot.get("cam_from") or shot.get("cam") or "wide"
        cam_to = shot.get("cam_to") or cam_from
        if dur > 4.5 and cam_from == cam_to and not shot.get("cam_end"):
            # Upgrade into smooth cinematic push-in / reframing automatically!
            upgrade_map = {"wide": "medium", "medium": "closeup", "closeup": "medium", "lookup": "wide", "lookdown": "wide"}
            shot["cam_from"] = cam_from
            shot["cam_to"] = upgrade_map.get(cam_from, "medium")
            print(f"[DIRECTOR] Auto-animated >4.5s shot #{si} ({dur:.1f}s): {cam_from} -> {shot['cam_to']}", flush=True)

        compiled_shots.append(shot)

    return compiled_shots, sfx_cues, chapters


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--storyboard", required=True, help="Path to storyboard.json")
    ap.add_argument("--work-dir", help="Temp working directory (defaults to _work_tmp/<project_name>)")
    ap.add_argument("--fps", type=int, default=30)
    ap.add_argument("--preview-only", action="store_true", help="Render QC contact sheet of every shot without full MP4")
    ap.add_argument("--skip-voice", action="store_true", help="Mock uniform timings strictly for visual layout QC")
    ap.add_argument("--reuse-voice", action="store_true", help="Reuse existing voice_only.wav & voice_timeline.json")
    ap.add_argument("--workers", type=int, default=4, help="Parallel Edge GPU render workers (default: 4)")
    ap.add_argument("--out-mp4", help="Optional custom output MP4 path (for multi-chapter assembly inside _work_tmp)")
    ap.add_argument("--keep-tmp", action="store_true", help="Keep _work_tmp folder (default: auto-delete 100%)")
    args = ap.parse_args()

    with open(args.storyboard, "r", encoding="utf-8") as f:
        story = json.load(f)

    proj = story.get("project_name", "Story-2D")
    aspect = story.get("aspect", "16:9")
    out_folder_name = f"{proj}-9x16" if (aspect == "9:16" and not proj.endswith("-9x16")) else proj
    work = args.work_dir or os.path.join(ROOT, "_work_tmp", out_folder_name)
    os.makedirs(work, exist_ok=True)

    # 1. Build script.json from shots[].voice_lines and synthesize via unified voice/speak.py
    lines = []
    shot_line_map = []
    for si, sh in enumerate(story.get("shots", [])):
        s_idx = len(lines)
        for li, ln in enumerate(sh.get("voice_lines", [])):
            lines.append({
                "id": f"S{si:02d}_L{li:02d}",
                "tone": ln.get("tone", "normal"),
                "text": ln["text"],
                **({k: ln[k] for k in ("speed", "pause_before", "pause_after") if k in ln}),
            })
        if len(lines) == s_idx:
            # Silent visual shot fallback
            lines.append({"id": f"S{si:02d}_L00", "tone": "normal", "text": "..."})
        shot_line_map.append((s_idx, len(lines) - 1))

    script_json = os.path.join(work, "script.json")
    with open(script_json, "w", encoding="utf-8") as f:
        json.dump({"lines": lines}, f, ensure_ascii=False, indent=2)

    voice_wav = os.path.join(work, "voice_only.wav")
    tl_json = os.path.join(work, "voice_timeline.json")

    if args.skip_voice:
        cur = 0.0
        tl_lines = []
        for ln in lines:
            d = 3.8
            tl_lines.append({"id": ln["id"], "start": cur, "end": cur + d, "text": ln["text"]})
            cur += d + 0.35
        tl = {"total_duration": cur, "lines": tl_lines}
        with open(tl_json, "w", encoding="utf-8") as f:
            json.dump(tl, f, ensure_ascii=False, indent=2)
    elif args.reuse_voice and os.path.isfile(voice_wav) and os.path.isfile(tl_json):
        print(f"[REUSE] Using existing {voice_wav} + {tl_json}", flush=True)
        with open(tl_json, "r", encoding="utf-8") as f:
            tl = json.load(f)
    else:
        voice_id = story.get("voice", "nam-minh-mac-dinh")
        subprocess.run([sys.executable, SPEAK_PY, "--voice", voice_id, "--script", script_json, "--out-dir", work], check=True)
        with open(tl_json, "r", encoding="utf-8") as f:
            tl = json.load(f)

    total_dur = float(tl["total_duration"]) + 0.5
    fps = args.fps
    voice_rms = [] if args.skip_voice else extract_rms_envelope(voice_wav, fps=fps)

    # 2. Compile Director Timeline (100% locked to voice_timeline.json + anti-static <= 4.5s)
    compiled_shots, sfx_cues, chapters = compile_director_timeline(story, tl["lines"], shot_line_map, total_dur)

    # 2b. Resolve Real-World Photos / Historical Artwork (local files, Wikipedia, or Wikimedia Commons)
    media_dir = os.path.join(work, "media")
    preload_images = []
    for sh in compiled_shots:
        bg_spec = sh.get("bg_photo")
        if bg_spec:
            u = resolve_real_photo(bg_spec, media_dir, root_dir=ROOT, prefer_landscape=True)
            if u:
                sh["resolved_bg_photo"] = u
                if u not in preload_images:
                    preload_images.append(u)
        for p in sh.get("props", []):
            if p.get("type") == "photo_card":
                p_spec = {
                    "src": p.get("src") or p.get("photo"),
                    "wiki_title": p.get("wiki_title"),
                    "lang": p.get("lang", "vi"),
                    "query": p.get("query") or p.get("photo_query"),
                }
                prefer_land = float(p.get("width", 560)) >= float(p.get("height", 360))
                u = resolve_real_photo(p_spec, media_dir, root_dir=ROOT, prefer_landscape=prefer_land)
                if u:
                    p["resolved_src"] = u
                    if u not in preload_images:
                        preload_images.append(u)

    render_payload = {
        "project_name": proj,
        "aspect": aspect,
        "fps": fps,
        "total_duration": round(total_dur, 3),
        "shots": compiled_shots,
        "voice_rms": voice_rms,
        "preload_images": preload_images,
    }
    with open(os.path.join(work, "compiled_payload.json"), "w", encoding="utf-8") as f:
        json.dump(render_payload, f, ensure_ascii=False, indent=2)

    # 3. Serve resources/ + work/media/ via ephemeral localhost HTTP server (defaults 100% to @VuiVe 2D!)
    eng = story.get("engine", "vuive2d")
    engine_html = "story3d_v4.html" if eng == "threejs" else ("story2d_v3.html" if eng == "svg_legacy" else "vuive_2d_engine.html")
    srv, engine_url = start_local_server(RESOURCES_DIR, engine_html, media_dir=media_dir)
    W, H = (1080, 1920) if aspect == "9:16" else (1920, 1080)

    from playwright.sync_api import sync_playwright

    try:
        if args.preview_only:
            from PIL import Image
            with sync_playwright() as pw:
                br = None
                for ch in ("msedge", "chrome", None):
                    try:
                        br = pw.chromium.launch(headless=True, channel=ch, args=["--use-angle=d3d11"]) if ch else pw.chromium.launch(headless=True)
                        break
                    except Exception:
                        continue
                pg = br.new_page(viewport={"width": W, "height": H}, device_scale_factor=1)
                pg.goto(engine_url, wait_until="load")
                pg.wait_for_function("() => Boolean(window.__story2d)")
                pg.evaluate("async (cfg) => await window.__story2d.init(cfg)", render_payload)
                pg.wait_for_timeout(200)

                shot_paths = []
                for si, sh in enumerate(compiled_shots):
                    t_mid = sh["t0"] + (sh["t1"] - sh["t0"]) * 0.58
                    pg.evaluate("(t) => window.__story2d.seek(t)", t_mid)
                    sp = os.path.join(work, f"qc_shot_{si:02d}.png")
                    pg.screenshot(path=sp)
                    shot_paths.append(sp)
                br.close()

            cols = min(3, len(shot_paths))
            rows = (len(shot_paths) + cols - 1) // cols
            tw, th = (360, 640) if aspect == "9:16" else (640, 360)
            sheet = Image.new("RGB", (cols * tw, rows * th), (8, 10, 16))
            for i, sp in enumerate(shot_paths):
                im = Image.open(sp).resize((tw, th), Image.LANCZOS)
                r, c = divmod(i, cols)
                sheet.paste(im, (c * tw, r * th))
            qc_out = os.path.join(work, "qc_sheet.jpg")
            sheet.save(qc_out, quality=92)
            print(f"PREVIEW QC SHEET SAVED: {qc_out}")
            return

        # 4-Worker Parallel GPU JPEG-94 Render (~55-65 effective fps!)
        n_frames = int(round(total_dur * fps))
        n_workers = max(1, min(args.workers, 6))
        chunk_size = (n_frames + n_workers - 1) // n_workers

        def render_chunk(wi, f0, f1):
            c_mp4 = os.path.join(work, f"chunk_{wi:02d}.mp4")
            time.sleep(wi * 1.8)  # Stagger WebGL PBR texture init cleanly across GPU workers
            t_s = time.time()
            with sync_playwright() as pw_w:
                br = None
                for ch in ("msedge", "chrome", None):
                    try:
                        br = pw_w.chromium.launch(headless=True, channel=ch, args=["--use-angle=d3d11"]) if ch else pw_w.chromium.launch(headless=True)
                        break
                    except Exception:
                        continue
                pg = br.new_page(viewport={"width": W, "height": H}, device_scale_factor=1)
                pg.goto(engine_url, wait_until="load", timeout=90000)
                pg.wait_for_function("() => Boolean(window.__story2d)", timeout=90000)
                pg.evaluate("async (cfg) => await window.__story2d.init(cfg)", render_payload)
                pg.wait_for_timeout(180)
                ff = subprocess.Popen(
                    ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
                     "-f", "image2pipe", "-vcodec", "mjpeg", "-r", str(fps), "-i", "-",
                     "-c:v", "libx264", "-preset", "veryfast", "-crf", "17", "-pix_fmt", "yuv420p", c_mp4],
                    stdin=subprocess.PIPE,
                )
                for fi in range(f0, f1):
                    pg.evaluate("(t) => window.__story2d.seek(t)", fi / fps)
                    ff.stdin.write(pg.screenshot(type="jpeg", quality=94))
                ff.stdin.close()
                ff.wait()
                br.close()
                if ff.returncode != 0:
                    raise RuntimeError(f"Chunk {wi} ffmpeg failed!")
            dt = max(0.01, time.time() - t_s)
            print(f"Chunk {wi} ({f0}..{f1}, {f1-f0}f) done in {dt:.1f}s ({(f1-f0)/dt:.1f} fps)", flush=True)
            return c_mp4

        t_all = time.time()
        with ThreadPoolExecutor(max_workers=n_workers) as ex:
            futs = []
            for wi in range(n_workers):
                f0 = wi * chunk_size
                f1 = min(n_frames, f0 + chunk_size)
                if f0 < f1:
                    futs.append(ex.submit(render_chunk, wi, f0, f1))
            chunk_mp4s = [f.result() for f in futs]

        raw_vid = os.path.join(work, "video_only.mp4")
        c_list = os.path.join(work, "chunks.txt")
        with open(c_list, "w", encoding="utf-8") as f:
            for cp in chunk_mp4s:
                f.write(f"file '{os.path.abspath(cp).replace(chr(92), '/')}'\n")
        subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
                        "-f", "concat", "-safe", "0", "-i", c_list, "-c", "copy", raw_vid], check=True)
        print(f"All {n_frames} frames stitched in {time.time()-t_all:.1f}s ({n_frames/max(0.1, time.time()-t_all):.1f} effective fps)!", flush=True)
    finally:
        srv.shutdown()

    # 4. Build Storytelling SFX + Multi-Chapter Adaptive BGM (or custom bgm_file) & Master 2-Pass -14.0 LUFS
    sfx_wav = os.path.join(work, "sfx_track.wav")
    bgm_wav = os.path.join(work, "bgm_track.wav")
    build_sfx_track(sfx_cues, total_dur, sfx_wav)

    custom_bgm = story.get("bgm_file")
    if custom_bgm and os.path.isfile(custom_bgm):
        fade_st = max(0.5, total_dur - 2.0)
        subprocess.run(
            ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
             "-stream_loop", "-1", "-i", custom_bgm, "-t", f"{total_dur + 0.3:.3f}",
             "-af", f"loudnorm=I=-18:TP=-2:LRA=6,afade=t=in:d=0.9,afade=t=out:st={fade_st:.3f}:d=2.0",
             "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", bgm_wav],
            check=True,
        )
    else:
        build_chapter_bgm(chapters, total_dur, bgm_wav)

    sfx_vol = float(story.get("sfx_volume", 0.38))
    bgm_vol = float(story.get("bgm_volume", 0.24))
    premix = os.path.join(work, "premix.wav")
    fc = (
        "[0:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=1.0,asplit=2[v_m][v_sc];"
        f"[1:a]aformat=sample_rates=48000:channel_layouts=stereo,volume={sfx_vol:.3f}[sfx];"
        f"[2:a]aformat=sample_rates=48000:channel_layouts=stereo,volume={bgm_vol:.3f}[bgm_r];"
        "[bgm_r][v_sc]sidechaincompress=threshold=0.08:ratio=1.8:attack=25:release=260:makeup=1[bgm_d];"
        "[v_m][sfx][bgm_d]amix=inputs=3:duration=first:dropout_transition=2:normalize=0,alimiter=limit=0.90[mix]"
    )
    subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
                    "-i", voice_wav, "-i", sfx_wav, "-i", bgm_wav,
                    "-filter_complex", fc, "-map", "[mix]", "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", premix], check=True)

    p1 = subprocess.run(["ffmpeg", "-hide_banner", "-i", premix,
                         "-af", "loudnorm=I=-14:TP=-1.5:LRA=5:print_format=json", "-f", "null", "-"],
                        capture_output=True, text=True, check=True)
    m = re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", p1.stderr, re.S)
    st = json.loads(m.group(0))
    ln2 = (f"loudnorm=I=-14:TP=-1.5:LRA=5:linear=true:measured_I={st['input_i']}:measured_TP={st['input_tp']}:"
           f"measured_LRA={st['input_lra']}:measured_thresh={st['input_thresh']}:offset={st['target_offset']}")
    master_wav = os.path.join(work, "master_audio.wav")
    subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
                    "-i", premix, "-af", ln2, "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", master_wav], check=True)

    # 5. Export strictly ONE .mp4 into output/<Ten-Phim>/<Ten-Phim>.mp4 (or --out-mp4) & clean 100% of _work_tmp!
    if args.out_mp4:
        out_mp4 = os.path.abspath(args.out_mp4)
        os.makedirs(os.path.dirname(out_mp4), exist_ok=True)
    else:
        out_dir = os.path.join(ROOT, "output", out_folder_name)
        os.makedirs(out_dir, exist_ok=True)
        out_mp4 = os.path.join(out_dir, f"{out_folder_name}.mp4")
    subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
                    "-i", raw_vid, "-i", master_wav, "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
                    "-movflags", "+faststart", "-shortest", out_mp4], check=True)
    print(f"DONE! Final MP4 exported to: {out_mp4}", flush=True)

    if not args.keep_tmp and os.path.isdir(work):
        shutil.rmtree(work, ignore_errors=True)
        print(f"CLEANED 100% temporary folder: {work}", flush=True)


if __name__ == "__main__":
    main()
