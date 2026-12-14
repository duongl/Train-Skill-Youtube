"""Universal Voice Library & Dynamic Pacing Runner for Train Skill Youtube.
Call ANY registered voice character in voice/ by ID across all skills.
Supports per-line adaptive storytelling tones (`normal`, `banter`, `joke`, `punchline`, `serious`, `suspense`, `chapter_title`)
that automatically adjust speaking speed + comedic/dramatic pause_before & pause_after!

Examples:
  python voice/speak.py --list
  python voice/speak.py --show-persona vui-ve
  python voice/speak.py --voice vui-ve --tone punchline --text "Thì hóa ra là cả nhà tưởng mình chết nên đem đi chôn từ chiều rồi!" --out test.wav
  python voice/speak.py --voice vui-ve --script script.json --out-dir _work_tmp/my-film
"""
import argparse
import asyncio
import json
import os
import re
import subprocess
import sys
import tempfile


def normalize_spoken_vi(text):
    """Normalize symbols so Vietnamese TTS always pronounces '&' as 'và', '%' as 'phần trăm', etc."""
    s = str(text or "")
    s = re.sub(r"\s*&\s*", " và ", s)
    s = re.sub(r"(\d+)\s*%", r"\1 phần trăm", s)
    s = re.sub(r"\s*/\s*", " ", s)
    s = re.sub(r"\s*\+\s*", " cộng ", s)
    s = re.sub(r"\s+", " ", s).strip()
    return s

WORKSPACE_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOICE_ROOT = os.path.join(WORKSPACE_ROOT, "voice")
OMNIVOICE_PYTHON = os.path.join(WORKSPACE_ROOT, "tools", "OmniVoice", ".venv", "Scripts", "python.exe")

DEFAULT_EQ = (
    "highpass=f=80,equalizer=f=145:t=q:w=1.1:g=2.0,equalizer=f=3200:t=q:w=1.4:g=1.4,"
    "acompressor=threshold=-16dB:ratio=2.4:attack=10:release=140,loudnorm=I=-15:TP=-1.5:LRA=6"
)

DEFAULT_TONES = {
    "normal":        {"speed": 1.00, "edge_rate": "+6%",  "pause_before": 0.00, "pause_after": 0.45},
    "banter":        {"speed": 1.04, "edge_rate": "+10%", "pause_before": 0.00, "pause_after": 0.30},
    "joke":          {"speed": 1.03, "edge_rate": "+9%",  "pause_before": 0.08, "pause_after": 0.25},
    "punchline":     {"speed": 0.98, "edge_rate": "+5%",  "pause_before": 0.22, "pause_after": 0.72},
    "serious":       {"speed": 0.94, "edge_rate": "+3%",  "pause_before": 0.15, "pause_after": 0.80},
    "suspense":      {"speed": 0.92, "edge_rate": "+1%",  "pause_before": 0.22, "pause_after": 0.95},
    "chapter_title": {"speed": 0.96, "edge_rate": "+4%",  "pause_before": 0.95, "pause_after": 0.55},
}


def load_registry():
    voices = {}
    for entry in sorted(os.listdir(VOICE_ROOT)):
        p = os.path.join(VOICE_ROOT, entry, "profile.json")
        if os.path.isfile(p):
            with open(p, "r", encoding="utf-8") as f:
                prof = json.load(f)
            prof["_dir"] = os.path.join(VOICE_ROOT, entry)
            voices[prof["id"]] = prof
    return voices


def tone_cfg(prof, tone_name):
    presets = {**DEFAULT_TONES, **prof.get("tone_presets", {})}
    return presets.get(tone_name or "normal", presets["normal"])


def get_duration(path):
    r = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", path],
        capture_output=True, text=True, check=True,
    )
    return float(r.stdout.strip())


def apply_broadcast_eq(in_wav, out_wav, eq_filter=DEFAULT_EQ):
    subprocess.run(
        ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", in_wav,
         "-af", eq_filter, "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le", out_wav],
        check=True,
    )


async def _edge_synth_one(text, edge_voice, rate, out_mp3):
    import edge_tts
    for attempt in range(6):
        try:
            comm = edge_tts.Communicate(text, voice=edge_voice, rate=rate)
            await comm.save(out_mp3)
            if os.path.isfile(out_mp3) and os.path.getsize(out_mp3) > 512:
                return
        except Exception:
            if attempt == 5:
                raise
        await asyncio.sleep(1.5 * (attempt + 1))


def synth_edge(lines, prof, tmp_dir):
    edge_voice = prof.get("edge_voice") or prof.get("fallback_edge_voice", "vi-VN-NamMinhNeural")
    base_rate = prof.get("edge_rate") or prof.get("fallback_edge_rate", "+6%")

    async def run_all():
        sem = asyncio.Semaphore(1)
        async def job(idx, ln):
            async with sem:
                tcfg = tone_cfg(prof, ln.get("tone", "normal"))
                rate = ln.get("edge_rate") or tcfg.get("edge_rate", base_rate)
                mp3 = os.path.join(tmp_dir, f"line_{idx:03d}.mp3")
                wav = os.path.join(tmp_dir, f"line_{idx:03d}.wav")
                await _edge_synth_one(normalize_spoken_vi(ln["text"]), edge_voice, rate, mp3)
                await asyncio.sleep(0.22)
                subprocess.run(
                    ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", mp3,
                     "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le", wav],
                    check=True,
                )
                return wav
        return await asyncio.gather(*[job(i, ln) for i, ln in enumerate(lines)])

    return asyncio.run(run_all())


def synth_omnivoice(lines, prof, tmp_dir):
    """Run zero-shot voice cloning via OmniVoice GPU venv with per-line tone speed control."""
    if not os.path.isfile(OMNIVOICE_PYTHON):
        print(f"[WARN] OmniVoice venv not found at {OMNIVOICE_PYTHON}; falling back to Edge-TTS.", file=sys.stderr)
        return synth_edge(lines, prof, tmp_dir)

    # Resolve voice IDs from the local library, never paths supplied by a script.
    reg = load_registry() if any("voice_id" in ln for ln in lines) else {}
    profiles, enriched = {}, []
    for ln in lines:
        speaker = reg[ln["voice_id"]] if "voice_id" in ln else prof
        if speaker["engine"] != "omnivoice":
            raise ValueError("An OmniVoice batch requires OmniVoice profiles")
        vid = speaker["id"]
        folder = speaker["_dir"]
        params = speaker.get("omnivoice_params", {})
        profiles[vid] = {
            "pt_path": os.path.join(folder, speaker.get("voice_prompt_pt", "voice_prompt.pt")),
            "ref_wav": os.path.join(folder, speaker.get("ref_audio", "ref_clean.wav")),
            "ref_text": speaker.get("ref_text", ""),
            "preserve_short_syllables": speaker.get("preserve_short_syllables", False),
            "strip_leading_breath": speaker.get("strip_leading_breath", False),
            "num_step": int(params.get("num_step", 32)),
            "guidance_scale": float(params.get("guidance_scale", 2.0)),
        }
        cfg = tone_cfg(speaker, ln.get("tone", "normal"))
        speed = ln.get("speed", cfg.get("speed", params.get("speed", 1.0)))
        enriched.append(dict(text=normalize_spoken_vi(ln["text"]), speed=float(speed), voice_id=vid))
    job_json = os.path.join(tmp_dir, "omni_job.json")
    with open(job_json, "w", encoding="utf-8") as f:
        json.dump(dict(profiles=profiles, lines=enriched, tmp_dir=tmp_dir), f, ensure_ascii=False)

    worker_code = r"""
import json, os, sys, numpy as np, torch, soundfile as sf
from omnivoice import OmniVoice, VoiceClonePrompt

def clean_omnivoice_clip(wav_np, sr=24000):
    x = np.asarray(wav_np, dtype=np.float32).flatten()
    if len(x) < int(0.3 * sr):
        return x
    # Remove DC offset
    x = x - float(np.mean(x))
    # 1. Strip leaked OmniVoice prompt-boundary phantom glottal blip (<220ms burst followed by >=80ms silence in first 0.55s)
    hop = int(0.01 * sr)  # 10ms frames
    n_fr = len(x) // hop
    rms = np.array([float(np.sqrt(np.mean(x[i*hop:(i+1)*hop]**2))) for i in range(n_fr)])
    zcr = np.array([float(np.mean(np.abs(np.diff(np.signbit(x[i*hop:(i+1)*hop]))))) for i in range(n_fr)])
    peak = max(float(np.max(rms)), 1e-6)
    thr = max(0.012, peak * 0.055)
    preserve = cfg.get("preserve_short_syllables", False)
    strip_breath = cfg.get("strip_leading_breath", False)
    active = rms > (max(.003, peak * .012) if preserve else thr)
    # Find speech runs (start_frame, end_frame)
    runs = []
    i = 0
    while i < n_fr:
        if active[i]:
            j = i
            while j < n_fr and active[j]:
                j += 1
            runs.append((i, j))
            i = j
        else:
            i += 1
    start_fr = 0
    end_fr = n_fr
    if runs:
        # Drop any isolated leading breath/inhale or artifact burst before real speech!
        max_lead_len = 34 if strip_breath else 22
        min_gap = 4 if strip_breath else 7
        while not preserve and len(runs) >= 2 and runs[0][0] < 65 and (runs[0][1] - runs[0][0]) <= max_lead_len and (runs[1][0] - runs[0][1]) >= min_gap:
            r0, r1 = runs[0]
            seg_rms = float(np.mean(rms[r0:r1]))
            seg_zcr = float(np.mean(zcr[r0:r1]))
            # Drop if tiny artifact (<=220ms & >=70ms gap) OR breath-like (lower energy / higher hiss)
            if ((r1 - r0) <= 22 and (runs[1][0] - r1) >= 7) or (strip_breath and (seg_rms < peak * 0.24 or seg_zcr > 0.11)):
                runs.pop(0)
            else:
                break
        # Drop any tiny isolated trailing artifact pop (<= 160ms) separated by >= 80ms quiet gap after real speech!
        while not preserve and len(runs) >= 2 and (runs[-1][1] - runs[-1][0]) <= 16 and (runs[-1][0] - runs[-2][1]) >= 8:
            runs.pop()
        s_fr = runs[0][0]
        if strip_breath:
            # Trim attached leading unvoiced breath/inhale frames right before first voiced syllable
            limit = min(runs[0][1] - 4, s_fr + 38)
            while s_fr < limit and rms[s_fr] < peak * 0.20 and zcr[s_fr] > 0.115:
                s_fr += 1
            start_fr = max(0, s_fr - 1)
        else:
            start_fr = max(0, s_fr - (5 if preserve else 2))
        # Preserve soft Vietnamese stop-consonant endings (-c, -t, -p, -ch) with softer tail gate + 120ms margin
        tail_active = rms > max(0.004, peak * 0.018)
        last_tail = runs[-1][1]
        for k in range(n_fr - 1, runs[-1][0], -1):
            if tail_active[k]:
                last_tail = max(last_tail, k + 1)
                break
        end_fr = min(n_fr, last_tail + 12)
    x = x[start_fr * hop : end_fr * hop].copy()
    if strip_breath and len(x) > int(0.4 * sr):
        # Gently attenuate soft high-ZCR mid-sentence inhale hiss inside quiet pauses (-20dB)
        n2 = len(x) // hop
        gain = np.ones(n2, dtype=np.float32)
        for k in range(n2):
            seg = x[k*hop:(k+1)*hop]
            r_k = float(np.sqrt(np.mean(seg*seg)))
            z_k = float(np.mean(np.abs(np.diff(np.signbit(seg)))))
            if r_k < peak * 0.11 and z_k > 0.135:
                gain[k] = 0.10
        # Smooth gain curve across 30ms to prevent any gating click
        kern = np.ones(3, dtype=np.float32) / 3.0
        gain = np.convolve(gain, kern, mode="same")
        g_samp = np.interp(np.arange(len(x)), np.arange(n2) * hop + hop * 0.5, gain).astype(np.float32)
        x *= g_samp
    # 2. Apply silky micro fade-in (22ms) and fade-out (35ms) to eliminate hard splice clicks/chokes!
    fi = min(len(x) // 4, int((0.024 if strip_breath else 0.018) * sr))
    fo = min(len(x) // 3, int(0.035 * sr))
    if fi > 1:
        x[:fi] *= np.linspace(0.0, 1.0, fi, dtype=np.float32)
    if fo > 1:
        x[-fo:] *= np.linspace(1.0, 0.0, fo, dtype=np.float32)
    return x

with open(sys.argv[1], "r", encoding="utf-8") as f:
    job = json.load(f)

device = "cuda:0" if torch.cuda.is_available() else "cpu"
dtype = torch.float16 if torch.cuda.is_available() else torch.float32
model = OmniVoice.from_pretrained("k2-fsa/OmniVoice", device_map=device, dtype=dtype, use_kernels=False)

prompts = {}
for i, ln in enumerate(job["lines"]):
    cfg = job["profiles"][ln["voice_id"]]
    pt_path = cfg["pt_path"]
    if pt_path not in prompts:
        if os.path.isfile(pt_path):
            prompts[pt_path] = VoiceClonePrompt.load(pt_path)
        else:
            prompt = model.create_voice_clone_prompt(ref_audio=cfg["ref_wav"], ref_text=cfg["ref_text"])
            prompt.save(pt_path)
            prompts[pt_path] = prompt
    prompt = prompts[pt_path]
    audio = model.generate(
        text=ln["text"],
        voice_clone_prompt=prompt,
        speed=ln["speed"],
        num_step=cfg["num_step"],
        guidance_scale=cfg["guidance_scale"],
    )
    raw = audio[0].detach().cpu().numpy() if hasattr(audio[0], "detach") else audio[0]
    cleaned = clean_omnivoice_clip(raw, sr=24000)
    out_wav = os.path.join(job["tmp_dir"], f"line_{i:03d}.wav")
    sf.write(out_wav, cleaned, 24000)
"""
    worker_py = os.path.join(tmp_dir, "omni_worker.py")
    with open(worker_py, "w", encoding="utf-8") as f:
        f.write(worker_code)

    subprocess.run([OMNIVOICE_PYTHON, worker_py, job_json], check=True)
    return [os.path.join(tmp_dir, f"line_{i:03d}.wav") for i in range(len(lines))]


def make_silence(path, sec):
    subprocess.run(
        ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
         "-f", "lavfi", "-i", "anullsrc=r=48000:cl=mono", "-t", f"{sec:.3f}",
         "-c:a", "pcm_s16le", path],
        check=True,
    )


def main():
    ap = argparse.ArgumentParser(description="Workspace Voice Library & Dynamic Pacing Synthesizer")
    ap.add_argument("--list", action="store_true", help="List all registered voices")
    ap.add_argument("--show-persona", metavar="VOICE_ID", help="Print storytelling persona & comedic timing guide")
    ap.add_argument("--voice", help="Voice character ID from voice/")
    ap.add_argument("--tone", default="normal", help="Tone preset for --text mode (normal|banter|joke|punchline|serious|suspense|chapter_title)")
    ap.add_argument("--engine", choices=["auto", "omnivoice", "edge-tts"], default="auto")
    ap.add_argument("--text", help="Single line of Vietnamese text to synthesize")
    ap.add_argument("--out", help="Output WAV file path (when using --text)")
    ap.add_argument("--script", help="Path to script.json containing list of {id, text, tone, pause_before, pause_after}")
    ap.add_argument("--out-dir", help="Output directory for voice_only.wav + voice_timeline.json (when using --script)")
    ap.add_argument("--no-eq", action="store_true", help="Skip broadcast EQ post-processing")
    args = ap.parse_args()

    reg = load_registry()
    if args.list:
        print("Available voices in voice/:")
        for vid, prof in reg.items():
            pt_ok = os.path.isfile(os.path.join(prof["_dir"], prof.get("voice_prompt_pt", "voice_prompt.pt")))
            persona_ok = os.path.isfile(os.path.join(prof["_dir"], prof.get("persona_file", "persona.md")))
            print(f"  - {vid:20s} | engine={prof.get('engine'):10s} | pt={'YES' if pt_ok else 'NO ':3s} | persona={'YES' if persona_ok else 'NO ':3s} | {prof.get('display_name')}")
        return

    if args.show_persona:
        if args.show_persona not in reg:
            raise SystemExit(f"Voice '{args.show_persona}' not found! Available: {', '.join(reg.keys())}")
        pfile = os.path.join(reg[args.show_persona]["_dir"], reg[args.show_persona].get("persona_file", "persona.md"))
        if not os.path.isfile(pfile):
            raise SystemExit(f"No persona.md found at {pfile}")
        sys.stdout.reconfigure(encoding="utf-8")
        print(open(pfile, "r", encoding="utf-8").read())
        return

    channel_script = False
    if args.script:
        with open(args.script, encoding="utf-8-sig") as f:
            data = json.load(f)
        channel_script = isinstance(data, dict) and "channel" in data
        if channel_script:
            from channel_assets import resolve, dialogue
            _, channel, cast = resolve(data)
            narrator = cast[channel["narrator"]]["voice"]
            if args.voice and args.voice != narrator:
                raise SystemExit("Use the narrator selected in kenh.json")
            args.voice = narrator
    args.voice = args.voice or "nam-minh-mac-dinh"
    if args.voice not in reg:
        raise SystemExit(f"Voice '{args.voice}' not found! Available: {', '.join(reg.keys())}")

    prof = reg[args.voice]
    engine = prof.get("engine", "edge-tts") if args.engine == "auto" else args.engine
    eq_filter = prof.get("broadcast_eq", DEFAULT_EQ)

    with tempfile.TemporaryDirectory() as tmp_dir:
        if args.text:
            if not args.out:
                raise SystemExit("--out is required when using --text")
            lines = [{"id": "L001", "text": args.text, "tone": args.tone}]
            raw_files = synth_omnivoice(lines, prof, tmp_dir) if engine == "omnivoice" else synth_edge(lines, prof, tmp_dir)
            os.makedirs(os.path.dirname(os.path.abspath(args.out)), exist_ok=True)
            if args.no_eq:
                subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", raw_files[0],
                                "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le", args.out], check=True)
            else:
                apply_broadcast_eq(raw_files[0], args.out, eq_filter)
            print(f"Synthesized ({args.voice} [{args.tone}] via {engine}): {args.out} ({get_duration(args.out):.2f}s)")
            return

        if args.script:
            if not args.out_dir:
                raise SystemExit("--out-dir is required when using --script")
            os.makedirs(args.out_dir, exist_ok=True)
            lines = data["lines"] if isinstance(data, dict) and "lines" in data else data
            multiple = any("voice_id" in ln for ln in lines)
            if channel_script:
                if engine != "omnivoice":
                    raise SystemExit("Channel scripts require OmniVoice")
                def generate(todo):
                    if not os.path.isfile(OMNIVOICE_PYTHON):
                        raise SystemExit("Missing OmniVoice runtime for new dialogue")
                    return synth_omnivoice(todo, prof, tmp_dir)
                raw_files = dialogue(data, reg, generate)
            else:
                if multiple and (engine != "omnivoice" or not os.path.isfile(OMNIVOICE_PYTHON)):
                    raise SystemExit("Multi-voice script requires the OmniVoice runtime")
                raw_files = synth_omnivoice(lines, prof, tmp_dir) if engine == "omnivoice" else synth_edge(lines, prof, tmp_dir)

            concat_list = []
            timeline = []
            cursor = 0.0
            for i, (ln, wav) in enumerate(zip(lines, raw_files)):
                tone = ln.get("tone", "normal")
                tcfg = tone_cfg(reg[ln.get("voice_id", args.voice)], tone)
                p_before = float(ln["pause_before"]) if "pause_before" in ln else float(tcfg.get("pause_before", 0.0))
                p_after = float(ln["pause_after"]) if "pause_after" in ln else float(tcfg.get("pause_after", 0.45))

                if i > 0 and p_before > 0:
                    sil_b = os.path.join(tmp_dir, f"sil_b_{i:03d}.wav")
                    make_silence(sil_b, p_before)
                    concat_list.append(sil_b)
                    cursor += p_before

                norm_wav = os.path.join(tmp_dir, f"norm_{i:03d}.wav")
                subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", wav,
                                "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le", norm_wav], check=True)
                dur = get_duration(norm_wav)
                timeline.append({
                    "id": ln.get("id", f"L{i+1:03d}"),
                    **({"voice_id": ln.get("voice_id", args.voice)} if multiple else {}),
                    **({"speaker": ln["speaker"]} if channel_script else {}),
                    "tone": tone,
                    "start": round(cursor, 3),
                    "end": round(cursor + dur, 3),
                    "duration": round(dur, 3),
                    "text": ln["text"],
                })
                concat_list.append(norm_wav)
                cursor += dur

                if p_after > 0:
                    sil_a = os.path.join(tmp_dir, f"sil_a_{i:03d}.wav")
                    make_silence(sil_a, p_after)
                    concat_list.append(sil_a)
                    cursor += p_after

            list_txt = os.path.join(tmp_dir, "concat.txt")
            with open(list_txt, "w", encoding="utf-8") as f:
                for p in concat_list:
                    f.write(f"file '{p.replace(chr(92), '/')}'\n")

            merged_raw = os.path.join(tmp_dir, "merged_raw.wav")
            subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
                            "-f", "concat", "-safe", "0", "-i", list_txt, "-c", "copy", merged_raw], check=True)

            out_wav = os.path.join(args.out_dir, "voice_only.wav")
            if args.no_eq:
                subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", merged_raw,
                                "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le", out_wav], check=True)
            else:
                apply_broadcast_eq(merged_raw, out_wav, eq_filter)

            tl_path = os.path.join(args.out_dir, "voice_timeline.json")
            with open(tl_path, "w", encoding="utf-8") as f:
                json.dump({"voice": args.voice, "engine": engine, "total_duration": round(get_duration(out_wav), 3), "lines": timeline}, f, ensure_ascii=False, indent=2)
            print(f"Generated voice_only.wav ({get_duration(out_wav):.2f}s) + voice_timeline.json in {args.out_dir}")
            return

    ap.print_help()


if __name__ == "__main__":
    main()
