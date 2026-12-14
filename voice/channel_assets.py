"""Resolve a channel's named cast for speech, animation and offline storyboards."""
from pathlib import Path
import hashlib
import json
import re
import shutil
import wave

ROOT = Path(__file__).resolve().parents[1]
LIBRARY = ROOT / "channel-assets"


def read(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))


def slug(value):
    if not isinstance(value, str) or not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", value):
        raise ValueError(f"Invalid asset ID {value!r}")
    return value


def resolve(spec):
    name = slug(spec["channel"])
    folder = (LIBRARY / name).resolve()
    if folder.parent != LIBRARY:
        raise ValueError(name)
    channel = read(folder / "kenh.json")
    if channel["id"] != name:
        raise ValueError("Channel ID mismatch")
    cast = {}
    for who, rel in channel["cast"].items():
        path = (folder / rel).resolve()
        if path.parent.parent != folder or path.name != slug(who):
            raise ValueError(f"Unexpected cast path {rel}")
        info = read(path / "nhan-vat.json")
        profile = ROOT / "voice" / slug(info["voice"])
        if info["id"] != who or read(profile / "profile.json")["id"] != info["voice"]:
            raise ValueError(f"Incorrect identity for {who}")
        if not (path / "cach-noi.md").is_file() or not (profile / "persona.md").is_file():
            raise ValueError(f"Missing persona for {who}")
        cast[who] = info
    narrator = channel["narrator"]
    if narrator not in cast:
        raise ValueError("Unknown narrator")
    seen = set()
    for line in spec["lines"]:
        if line["id"] in seen:
            raise ValueError("Duplicate line ID " + line["id"])
        seen.add(line["id"])
        speaker = line.setdefault("speaker", narrator)
        actor = line["actor"]
        action = line["action"]
        crowd = line.get("crowd", [])
        foreground = {actor, line.get("afterActor", actor)}
        if action in cast:
            foreground.add(action)
        elif action not in (
            "look", "point", "wave", "reach", "run", "shake", "sit", "hide",
            "walk", "sprint", "inspect", "pickup", "knock", "shock", "think",
            "explain", "sneak", "cheer", "chase",
        ):
            raise ValueError("Unknown action " + action)
        for who in [speaker, *foreground, *crowd]:
            if who not in cast:
                raise ValueError(f"Unknown cast member {who} at {line['id']}")
        if len(crowd) != len(set(crowd)) or foreground.intersection(crowd):
            raise ValueError("Duplicate cast member at " + line["id"])
        vid = cast[speaker]["voice"]
        if line.setdefault("voice_id", vid) != vid:
            raise ValueError(f"Wrong voice for {speaker}")
    return folder, channel, cast


def dialogue(spec, library, generate):
    """Keep reusable dry lines, grouped by channel and person. Synthesize misses together."""
    folder, channel, cast = resolve(spec)
    fingerprints, missing, paths = {}, {}, []
    for line in spec["lines"]:
        who = line["speaker"]
        vid = cast[who]["voice"]
        profile = library[vid]
        if profile["engine"] != "omnivoice":
            raise ValueError(f"Expected OmniVoice profile for {vid}")
        if vid not in fingerprints:
            path = Path(profile["_dir"])
            digest = hashlib.sha256((path / "profile.json").read_bytes())
            digest.update((path / profile["voice_prompt_pt"]).read_bytes())
            fingerprints[vid] = digest.hexdigest()
        key = [1, vid, fingerprints[vid], line["text"], line.get("tone", "normal"), line.get("speed")]
        token = hashlib.sha256(json.dumps(key,ensure_ascii=False).encode()).hexdigest()[:20]
        path = folder / channel["cast"][who] / "loi-thoai" / f"{who}-{token}.wav"
        paths.append(path)
        if not path.is_file():
            missing[path] = line
    if missing:
        clips = generate(list(missing.values()))
        for path, clip in zip(missing, clips, strict=True):
            with wave.open(str(clip), "rb") as wav:
                if not wav.getnframes() or wav.getframerate()!=24000 or wav.getnchannels()!=1:
                    raise ValueError(f"Invalid synthesis for {path.name}")
            path.parent.mkdir(exist_ok=True)
            shutil.copyfile(clip,path)
    print(f"Dialogue: {len(paths)-len(missing)} reused, {len(missing)} generated")
    return [str(p) for p in paths]
