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
import shutil
import subprocess
import sys
import time

SKILL_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROOT = os.path.abspath(os.path.join(SKILL_DIR, "..", "..", ".."))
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
    frac = (idx / max(1, len(txt))) if idx >= 0 else 0.3
    return max(0.0, dur * frac - 0.10)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--brief", required=True, help="Path to client brief.json")
    ap.add_argument("--work-dir", help="Temp working directory (defaults to _work_tmp/<project_name>)")
    ap.add_argument("--fps", type=int, default=30)
    ap.add_argument("--preview-only", action="store_true", help="Only render 9-beat QC contact sheet without full MP4")
    ap.add_argument("--skip-voice", action="store_true", help="Use mock uniform timings (only for visual template QC)")
    ap.add_argument("--keep-tmp", action="store_true", help="Keep _work_tmp files (default: auto-delete 100% after MP4 export)")
    args = ap.parse_args()

    with open(args.brief, "r", encoding="utf-8") as f:
        brief = json.load(f)

    proj = brief.get("project_name", "Social-Promo")
    work = args.work_dir or os.path.join(ROOT, "_work_tmp", proj)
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
        with open(tl_json, "w", encoding="utf-8") as f:
            json.dump(tl, f, ensure_ascii=False, indent=2)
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

    # Convert media file paths to embedded data URIs so headless browser loads them instantaneously
    brief_dir = os.path.dirname(os.path.abspath(args.brief))
    media_uris = []
    for mp in brief.get("media", []):
        p = mp if os.path.isabs(mp) else os.path.join(brief_dir, mp)
        uri = file_to_data_uri(p)
        if uri:
            media_uris.append(uri)

    render_payload = {
        **brief,
        "media": media_uris,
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

        # Full deterministic frame-by-frame pipe directly into ffmpeg H.264 (zero disk PNG bloat!)
        fps = args.fps
        n_frames = int(round(total_dur * fps))
        raw_vid = os.path.join(work, "video_only.mp4")
        ff = subprocess.Popen(
            ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
             "-f", "image2pipe", "-vcodec", "png", "-r", str(fps), "-i", "-",
             "-c:v", "libx264", "-preset", "fast", "-crf", "17", "-pix_fmt", "yuv420p", raw_vid],
            stdin=subprocess.PIPE,
        )
        t_start = time.time()
        for fi in range(n_frames):
            t_cur = fi / fps
            page.evaluate("(t) => window.__social.seek(t)", t_cur)
            png_bytes = page.screenshot(type="png")
            ff.stdin.write(png_bytes)
            if (fi + 1) % 150 == 0 or fi == n_frames - 1:
                print(f"Rendered {fi+1}/{n_frames} frames ({(fi+1)/(time.time()-t_start):.1f} fps)", flush=True)
        ff.stdin.close()
        ff.wait()
        browser.close()
        if ff.returncode != 0:
            raise SystemExit("ffmpeg video pipe failed!")

    # 4. Generate SFX + BGM, Mix with Sidechain Ducking & 2-Pass Master to -14.0 LUFS!
    sfx_wav = os.path.join(work, "sfx_track.wav")
    bgm_wav = os.path.join(work, "bgm_track.wav")
    build_social_audio(synced_beats, total_dur, sfx_wav, bgm_wav)

    premix = os.path.join(work, "premix.wav")
    fc = (
        "[0:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=1.0,asplit=2[v_m][v_sc];"
        "[1:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=0.45[sfx];"
        "[2:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=0.22[bgm_r];"
        "[bgm_r][v_sc]sidechaincompress=threshold=0.025:ratio=4.5:attack=12:release=220:makeup=1[bgm_d];"
        "[v_m][sfx][bgm_d]amix=inputs=3:duration=first:dropout_transition=2:normalize=0,alimiter=limit=0.90[mix]"
    )
    subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "warning",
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
    subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "warning",
                    "-i", premix, "-af", ln2, "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", master_wav], check=True)

    out_dir = os.path.join(ROOT, "output", proj)
    os.makedirs(out_dir, exist_ok=True)
    out_mp4 = os.path.join(out_dir, f"{proj}.mp4")
    subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "warning",
                    "-i", raw_vid, "-i", master_wav, "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
                    "-movflags", "+faststart", "-shortest", out_mp4], check=True)
    print(f"DONE! Final MP4 exported to: {out_mp4}")

    # 5. Strictly clean 100% of temporary working assets after final MP4 export (AGENTS.md Rule #3!)
    if not args.keep_tmp and os.path.isdir(work):
        shutil.rmtree(work, ignore_errors=True)
        print(f"CLEANED 100% temporary folder: {work}")


if __name__ == "__main__":
    main()
