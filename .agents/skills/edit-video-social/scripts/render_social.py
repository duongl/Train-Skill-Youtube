"""One-Command Client Social Commercial Video Renderer (Edit video social).
Reads a client brief.json -> builds script.json -> synthesizes cloned voice (social-tu-van) ->
locks every beat & sub-row 1-to-1 to voice_timeline.json -> generates pro SFX & BGM ->
renders deterministic 1080x1920 (9:16) or 1920x1080 (16:9) frames via Playwright Edge ->
mixes & masters via 2-pass exact EBU R128 (-14.0 LUFS, Peak <= -1.5 dBFS) ->
exports strictly ONE .mp4 into output/<project_name>/<project_name>.mp4!

Usage:
  python .agents/skills/edit-video-social/scripts/render_social.py --brief path/to/brief.json [--preview-only]
"""
import argparse
import base64
import json
import mimetypes
import os
import re
import subprocess
import sys
import time

SKILL_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROOT = os.path.abspath(os.path.join(SKILL_DIR, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "scripts"))
from video_qc import check_video, check_work, publish

ENGINE_HTML = os.path.join(SKILL_DIR, "resources", "social_engine.html")
SPEAK_PY = os.path.join(ROOT, "voice", "speak.py")

sys.path.insert(0, os.path.join(SKILL_DIR, "scripts"))
from social_sfx import build_social_audio


def file_to_data_uri(path):
    if not path or not os.path.isfile(path):
        return None
    mime, _ = mimetypes.guess_type(path)
    mime = mime or "image/jpeg"
    with open(path, "rb") as f:
        b64 = base64.b64encode(f.read()).decode("ascii")
    return f"data:{mime};base64,{b64}"


def phrase_offset(line, keyword):
    dur = max(0.25, float(line["end"]) - float(line["start"]))
    if not keyword:
        return 0.0
    txt = str(line.get("text", "")).lower()
    idx = txt.find(str(keyword).lower())
    if idx < 0:
        raise ValueError(f"Missing cue {keyword!r} in {line['id']}")
    frac = idx / len(txt)
    return max(0.0, dur * frac - 0.10)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--brief", required=True, help="Path to client brief.json")
    ap.add_argument("--work-dir", help="Temp working directory (defaults to _work_tmp/<project_name>)")
    ap.add_argument("--fps", type=int, default=30)
    ap.add_argument("--preview-only", action="store_true", help="Only render 9-beat QC contact sheet without full MP4")
    ap.add_argument("--skip-voice", action="store_true", help="Use mock uniform timings (only for visual template QC)")
    ap.add_argument("--reuse-voice", action="store_true", help="Reuse existing voice_only.wav & voice_timeline.json in work-dir")
    ap.add_argument("--workers", type=int, default=4, help="Parallel Playwright Edge render workers (default: 4)")
    ap.add_argument("--keep-tmp", action="store_true", help="Keep _work_tmp files (default: delete after QC after MP4 export)")
    args = ap.parse_args()
    if args.skip_voice and not args.preview_only:
        ap.error("--skip-voice requires --preview-only")

    with open(args.brief, "r", encoding="utf-8") as f:
        brief = json.load(f)

    proj = brief.get("project_name", "Social-Promo")
    work = args.work_dir or os.path.join(ROOT, "_work_tmp", proj)
    check_work(work)
    os.makedirs(work, exist_ok=True)

    # 1. Build script.json from brief beats (each beat carries voice_lines: [{text, tone}])
    lines = []
    beat_line_map = []
    for bi, b in enumerate(brief["beats"]):
        start_idx = len(lines)
        for li, ln in enumerate(b.get("voice_lines", [])):
            lines.append({
                "id": f"B{bi:02d}_L{li:02d}",
                "tone": ln.get("tone", "normal"),
                "text": ln["text"],
                **({k: ln[k] for k in ("speed", "pause_before", "pause_after") if k in ln}),
            })
        beat_line_map.append((start_idx, len(lines) - 1))

    script_json = os.path.join(work, "script.json")
    with open(script_json, "w", encoding="utf-8") as f:
        json.dump({"lines": lines}, f, ensure_ascii=False, indent=2)

    voice_wav = os.path.join(work, "voice_only.wav")
    tl_json = os.path.join(work, "voice_timeline.json")

    if args.skip_voice:
        # Mock timeline (~4.5s per line) strictly for visual layout QC
        cur = 0.0
        tl_lines = []
        for ln in lines:
            d = 4.2
            tl_lines.append({"id": ln["id"], "start": cur, "end": cur + d, "text": ln["text"]})
            cur += d + 0.35
        tl = {"total_duration": cur, "lines": tl_lines}
    elif args.reuse_voice and os.path.isfile(voice_wav) and os.path.isfile(tl_json):
        print(f"[REUSE] Using existing {voice_wav} + {tl_json}", flush=True)
        with open(tl_json, "r", encoding="utf-8") as f:
            tl = json.load(f)
    else:
        voice_id = brief.get("voice", "social-tu-van")
        subprocess.run([sys.executable, SPEAK_PY, "--voice", voice_id, "--script", script_json, "--out-dir", work], check=True)
        with open(tl_json, "r", encoding="utf-8") as f:
            tl = json.load(f)

    total_dur = float(tl["total_duration"]) + 0.4
    tl_lines = tl["lines"]

    # 2. Lock EVERY beat & sub-element 1-to-1 to voice_timeline.json!
    synced_beats = []
    for bi, b in enumerate(brief["beats"]):
        s_i, e_i = beat_line_map[bi]
        t0 = 0.0 if bi == 0 else float(tl_lines[s_i]["start"])
        if bi < len(brief["beats"]) - 1:
            ns_i, _ = beat_line_map[bi + 1]
            t1 = float(tl_lines[ns_i]["start"])
        else:
            t1 = total_dur
        sb = dict(b)
        sb["t0"] = round(t0, 3)
        sb["t1"] = round(t1, 3)
        # Lock sub-row timings directly to individual voice lines inside multi-line beats!
        if b["type"] == "retail_anchor" and (e_i - s_i) >= 1:
            n_items = len(b.get("items", []))
            sb["item_times"] = [round(max(0.0, float(tl_lines[min(e_i, s_i + k)]["start"]) - t0), 3) for k in range(n_items)]
            tot_idx = min(e_i, s_i + n_items)
            sb["total_time"] = round(max(0.2, float(tl_lines[tot_idx]["start"]) - t0), 3)
        elif b["type"] == "combo_hero" and (e_i - s_i) >= 1:
            chk_line = tl_lines[min(e_i, s_i + 1)]
            base = float(chk_line["start"]) - t0
            sb["item_times"] = [round(base + phrase_offset(chk_line, it.get("cue_keyword", "")), 3) for it in b.get("items", [])]
        synced_beats.append(sb)

    # Convert media file paths & optional transparent PNG brand_logo to embedded data URIs
    brief_dir = os.path.dirname(os.path.abspath(args.brief))
    media_uris = []
    for mp in brief.get("media", []):
        p = mp if os.path.isabs(mp) else os.path.join(brief_dir, mp)
        uri = file_to_data_uri(p)
        if uri:
            media_uris.append(uri)

    brand_logo_uri = None
    if brief.get("brand_logo"):
        lp = brief["brand_logo"]
        lp_abs = lp if os.path.isabs(lp) else os.path.join(brief_dir, lp)
        brand_logo_uri = file_to_data_uri(lp_abs)
        if not brand_logo_uri:
            print(f"[WARN] brand_logo not found: {lp_abs}", flush=True)

    render_payload = {
        **brief,
        "media": media_uris,
        "brand_logo": brand_logo_uri,
        "beats": synced_beats,
        "total_duration": round(total_dur, 3),
    }
    payload_path = os.path.join(work, "synced_brief.json")
    with open(payload_path, "w", encoding="utf-8") as f:
        json.dump(render_payload, f, ensure_ascii=False, indent=2)

    # 3. Render via Playwright (msedge GPU)
    aspect = brief.get("aspect", "9:16")
    W, H = (1080, 1920) if aspect == "9:16" else (1920, 1080)

    from playwright.sync_api import sync_playwright

    with sync_playwright() as pw:
        browser = None
        for ch in ("msedge", "chrome", None):
            try:
                browser = pw.chromium.launch(headless=True, channel=ch, args=["--use-angle=d3d11"]) if ch else pw.chromium.launch(headless=True)
                break
            except Exception:
                continue
        page = browser.new_page(viewport={"width": W, "height": H}, device_scale_factor=1)
        page.goto("file:///" + ENGINE_HTML.replace("\\", "/"), wait_until="load")
        page.evaluate("(cfg) => window.__social.init(cfg)", render_payload)
        page.wait_for_timeout(300)

        if args.preview_only:
            from PIL import Image
            shot_paths = []
            for bi, sb in enumerate(synced_beats):
                t_mid = sb["t0"] + (sb["t1"] - sb["t0"]) * 0.72
                page.evaluate("(t) => window.__social.seek(t)", t_mid)
                sp = os.path.join(work, f"qc_beat_{bi:02d}.png")
                page.screenshot(path=sp)
                shot_paths.append(sp)
            browser.close()
            # Stitch 3-column contact sheet
            cols = min(5, len(shot_paths))
            rows = (len(shot_paths) + cols - 1) // cols
            tw, th = (360, 640) if aspect == "9:16" else (640, 360)
            sheet = Image.new("RGB", (cols * tw, rows * th), (10, 14, 22))
            for i, sp in enumerate(shot_paths):
                im = Image.open(sp).resize((tw, th), Image.LANCZOS)
                r, c = divmod(i, cols)
                sheet.paste(im, (c * tw, r * th))
            out_qc = os.path.join(work, "qc_sheet.jpg")
            sheet.save(out_qc, quality=90)
            print(f"PREVIEW QC SHEET SAVED: {out_qc}")
            return

        # Ultra-fast 4-worker parallel GPU JPEG-95 chunk rendering (~12-20x faster than single-thread PNG!)
        browser.close()

    from concurrent.futures import ThreadPoolExecutor

    fps = args.fps
    n_frames = int(round(total_dur * fps))
    n_workers = max(1, min(args.workers, 6))
    chunk_size = (n_frames + n_workers - 1) // n_workers
    chunk_mp4s = []

    def render_chunk(wi, f0, f1):
        c_mp4 = os.path.join(work, f"chunk_{wi:02d}.mp4")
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
            pg.goto("file:///" + ENGINE_HTML.replace("\\", "/"), wait_until="load")
            pg.evaluate("(cfg) => window.__social.init(cfg)", render_payload)
            pg.wait_for_timeout(150)
            ff = subprocess.Popen(
                ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
                 "-f", "image2pipe", "-vcodec", "mjpeg", "-r", str(fps), "-i", "-",
                 "-c:v", "libx264", "-preset", "veryfast", "-crf", "17",
                 "-vf", "scale=in_range=full:out_range=tv:out_color_matrix=bt709",
                 "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-pix_fmt", "yuv420p", c_mp4],
                stdin=subprocess.PIPE,
            )
            for fi in range(f0, f1):
                pg.evaluate("(t) => window.__social.seek(t)", fi / fps)
                ff.stdin.write(pg.screenshot(type="jpeg", quality=94))
            ff.stdin.close()
            ff.wait()
            br.close()
            if ff.returncode != 0:
                raise RuntimeError(f"Chunk {wi} ffmpeg failed!")
        print(f"Chunk {wi} ({f0}..{f1}, {f1-f0} frames) done in {time.time()-t_s:.1f}s ({(f1-f0)/(time.time()-t_s):.1f} fps)", flush=True)
        return c_mp4

    t_all = time.time()
    tasks = []
    with ThreadPoolExecutor(max_workers=n_workers) as ex:
        for wi in range(n_workers):
            f0 = wi * chunk_size
            f1 = min(n_frames, f0 + chunk_size)
            if f0 < f1:
                tasks.append(ex.submit(render_chunk, wi, f0, f1))
        chunk_mp4s = [fut.result() for fut in tasks]

    raw_vid = os.path.join(work, "video_only.mp4")
    c_list = os.path.join(work, "chunks.txt")
    with open(c_list, "w", encoding="utf-8") as f:
        for cp in chunk_mp4s:
            f.write(f"file '{os.path.abspath(cp).replace(chr(92), '/')}'\n")
    subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
                    "-f", "concat", "-safe", "0", "-i", c_list, "-c", "copy", raw_vid], check=True)
    print(f"All {n_frames} frames stitched in {time.time()-t_all:.1f}s ({n_frames/(time.time()-t_all):.1f} effective fps)!", flush=True)

    # 4. Generate refined SFX + prepare client custom BGM (or fallback BGM), Mix at 20-30% BGM with sidechain ducking & 2-Pass -14.0 LUFS!
    sfx_wav = os.path.join(work, "sfx_track.wav")
    bgm_wav = os.path.join(work, "bgm_track.wav")
    custom_bgm = brief.get("bgm_file")
    if custom_bgm:
        bgm_src = custom_bgm if os.path.isabs(custom_bgm) else os.path.join(brief_dir, custom_bgm)
        if not os.path.isfile(bgm_src):
            raise SystemExit(f"Custom bgm_file not found: {bgm_src}")
        build_social_audio(synced_beats, total_dur, sfx_wav, out_bgm_wav=None)
        # Normalize client MP3/WAV to consistent -16 LUFS + trim/loop to exact duration + smooth fade-in/out
        fade_st = max(0.5, total_dur - 2.2)
        subprocess.run(
            ["ffmpeg", "-y", "-hide_banner", "-loglevel", "warning",
             "-stream_loop", "-1", "-i", bgm_src, "-t", f"{total_dur + 0.3:.3f}",
             "-af", f"loudnorm=I=-16:TP=-2:LRA=7,afade=t=in:d=0.8,afade=t=out:st={fade_st:.3f}:d=2.2",
             "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", bgm_wav],
            check=True,
        )
        print(f"[CLIENT BGM] Loaded & balanced: {bgm_src}", flush=True)
    else:
        build_social_audio(synced_beats, total_dur, sfx_wav, out_bgm_wav=bgm_wav)

    bgm_vol = float(brief.get("bgm_volume", 0.25))
    sfx_vol = float(brief.get("sfx_volume", 0.42))
    premix = os.path.join(work, "premix.wav")
    fc = (
        "[0:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=1.0,asplit=2[v_m][v_sc];"
        f"[1:a]aformat=sample_rates=48000:channel_layouts=stereo,volume={sfx_vol:.3f}[sfx];"
        f"[2:a]aformat=sample_rates=48000:channel_layouts=stereo,volume={bgm_vol:.3f}[bgm_r];"
        "[bgm_r][v_sc]sidechaincompress=threshold=0.08:ratio=1.7:attack=25:release=260:makeup=1[bgm_d];"
        "[v_m][sfx][bgm_d]amix=inputs=3:duration=first:dropout_transition=2:normalize=0,alimiter=limit=0.90[mix]"
    )
    subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "warning",
                    "-i", voice_wav, "-i", sfx_wav, "-i", bgm_wav,
                    "-filter_complex", fc, "-map", "[mix]", "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", premix], check=True)

    p1 = subprocess.run(["ffmpeg", "-hide_banner", "-i", premix,
                         "-af", "loudnorm=I=-14:TP=-2.1:LRA=5:print_format=json", "-f", "null", "-"],
                        capture_output=True, text=True, check=True)
    m = re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", p1.stderr, re.S)
    st = json.loads(m.group(0))
    ln2 = (f"loudnorm=I=-14:TP=-2.1:LRA=5:linear=true:measured_I={st['input_i']}:measured_TP={st['input_tp']}:"
           f"measured_LRA={st['input_lra']}:measured_thresh={st['input_thresh']}:offset={st['target_offset']}")
    master_wav = os.path.join(work, "master_audio.wav")
    subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "warning",
                    "-i", premix, "-af", ln2, "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", master_wav], check=True)

    if aspect == "9:16" and not proj.endswith("-9x16"):
        proj += "-9x16"
    out_dir = os.path.join(ROOT, "output", proj)
    os.makedirs(out_dir, exist_ok=True)
    out_mp4 = os.path.join(out_dir, f"{proj}.mp4")
    temp = os.path.join(work, "candidate.mp4")
    subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
                    "-i", raw_vid, "-i", master_wav, "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
                    "-af", "apad", "-bsf:v", "h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1",
                    "-movflags", "+faststart", "-shortest", temp], check=True)
    check_video(temp, (W, H), total_dur)
    publish([(temp, out_mp4)], work, args.keep_tmp)


if __name__ == "__main__":
    main()
