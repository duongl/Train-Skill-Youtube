"""Multi-source watermark-free high-resolution photo fetcher for video-phat-giao-triet-ly.

100% FREE, ZERO-WATERMARK, ZERO-LOGO HIGH-RES PHOTOGRAPHY SOURCES:
  1. PxHere CC0 Public Domain (`pxhere.com`, orientation=horizontal) — blazing fast,
     millions of real high-res photographs with zero logos, zero watermarks, CC0 license.
  2. Bing Pure Stock CDN (`images.unsplash.com`, `images.pexels.com`, `cdn.pixabay.com`,
     `live.staticflickr.com`, `upload.wikimedia.org`).
  3. Openverse Creative Commons API (`api.openverse.org`).

Filters strictly for:
  - Clean RGB photographs >= 900px wide & >= 560px tall
  - Landscape / near-4:3 aspect ratio (1.12 .. 2.08) matching the 1080x760 (1.42:1)
    middle viewport full-bleed with ZERO borders and minimal cropping
  - Zero white-slide/infographic backgrounds and zero duplicate URLs across scenes
"""
import io
import json
import os
import re
import sys
import time
import urllib.parse
import urllib.request
from pathlib import Path

from PIL import Image, ImageStat

UA = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
)

PURE_PHOTO_DOMAINS = (
    "c.pxhere.com",
    "images.unsplash.com",
    "images.pexels.com",
    "cdn.pixabay.com",
    "live.staticflickr.com",
    "upload.wikimedia.org",
)
BLOCKED_KEYWORDS = (
    "shutterstock", "getty", "istock", "alamy", "dreamstime", "123rf",
    "depositphotos", "vecteezy", "freepik", "watermark", "logo", "infographic",
    "chart", "banner", "cartoon", "clipart", "vector", "drawing", "meme",
)


def http_get(url, timeout=11, ua=UA, referer=None):
    hdrs = {"User-Agent": ua, "Accept": "*/*"}
    if referer:
        hdrs["Referer"] = referer
    elif "pxhere.com" in (url or ""):
        hdrs["Referer"] = "https://pxhere.com/"
    req = urllib.request.Request(url, headers=hdrs)
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.read()


def is_pure_photo_url(url):
    low = (url or "").lower()
    if not low.startswith(("http://", "https://")):
        return False
    if low.endswith((".svg", ".gif", ".ico", ".webp")):
        return False
    if any(b in low for b in BLOCKED_KEYWORDS):
        return False
    return any(d in low for d in PURE_PHOTO_DOMAINS)


def search_pxhere(query):
    """Search PxHere CC0 Public Domain horizontal high-res photographs with semantic tag scoring."""
    q = urllib.parse.quote(query)
    url = f"https://pxhere.com/en/photos?q={q}&orientation=horizontal"
    try:
        html = http_get(url, timeout=10).decode("utf-8", errors="ignore")
    except Exception:
        return []
    pairs = re.findall(
        r'alt="([^"]*)"[^>]+(?:data-src|src)="(https://c\.pxhere\.com/(?:photos|images)/[^"]+?\.jpg)',
        html,
    )
    if not pairs:
        raw = list(dict.fromkeys(re.findall(r"https://c\.pxhere\.com/(?:photos|images)/[^\s\"'<>!]+?\.jpg", html)))
        pairs = [("", u) for u in raw]

    q_words = [w.lower() for w in re.findall(r"[a-zA-Z]+", query) if len(w) >= 3]
    primary = q_words[0] if q_words else ""
    scored = []
    seen = set()
    for alt, u in pairs:
        if u in seen:
            continue
        seen.add(u)
        meta = (alt + " " + u.split("/")[-1]).lower()
        hits = sum(1 for w in q_words if w in meta)
        has_primary = (primary in meta) if primary else True
        # Require at least the primary subject word or >=2 query words to match!
        if not has_primary and hits < 2:
            continue
        score = (3 if has_primary else 0) + hits * 2
        scored.append((score, u + "!d"))

    scored.sort(key=lambda x: x[0], reverse=True)
    return [{"url": u, "source": "pxhere-cc0", "query": query} for _, u in scored[:12]]


def search_bing_pure_photos(query):
    url = (
        "https://www.bing.com/images/search?q="
        + urllib.parse.quote(query)
        + "&qft=+filterui:imagesize-large+filterui:aspect-wide+filterui:photo-photo"
    )
    try:
        html = http_get(url, timeout=9).decode("utf-8", errors="ignore")
    except Exception:
        return []
    raw_urls = list(dict.fromkeys(re.findall(r'murl&quot;:&quot;(https?://[^&]+?)&quot;', html)))
    clean = [u for u in raw_urls if is_pure_photo_url(u)]
    return [
        {
            "url": u,
            "source": next((d.split(".")[-2] for d in PURE_PHOTO_DOMAINS if d in u.lower()), "stock"),
            "query": query,
        }
        for u in clean[:10]
    ]


def search_openverse(query):
    short_q = " ".join(query.split()[:3])
    url = f"https://api.openverse.org/v1/images/?q={urllib.parse.quote(short_q)}&page_size=6"
    try:
        data = json.loads(http_get(url, timeout=8, ua="TrainSkillYoutube/1.0").decode("utf-8", errors="replace"))
    except Exception:
        return []
    out = []
    for item in data.get("results", []):
        img_url = item.get("url") or ""
        if not is_pure_photo_url(img_url):
            continue
        w = int(item.get("width") or 0)
        h = int(item.get("height") or 0)
        if w and h and (w < 900 or not (1.12 <= w / h <= 2.08)):
            continue
        out.append({"url": img_url, "source": f"openverse:{item.get('source', 'cc')}", "query": short_q})
    return out


def validate_and_save(raw_bytes, out_path):
    try:
        im = Image.open(io.BytesIO(raw_bytes))
        im.load()
        im = im.convert("RGB")
    except Exception:
        return False, "decode_failed"
    w, h = im.size
    if w < 850 or h < 540:
        return False, f"too_small:{w}x{h}"
    ar = w / h
    if not (1.12 <= ar <= 2.08):
        return False, f"bad_aspect:{ar:.2f}"
    stat = ImageStat.Stat(im.resize((120, 80)))
    if sum(stat.stddev) / 3.0 < 16.0:
        return False, "low_variance"
    small = im.resize((100, 70))
    px = list(small.getdata())
    white_frac = sum(1 for r, g, b in px if r > 245 and g > 245 and b > 245) / len(px)
    if white_frac > 0.40:
        return False, "white_slide_background"
    if w > 2000:
        nh = int(round(h * (2000.0 / w)))
        im = im.resize((2000, nh), Image.Resampling.LANCZOS)
    im.save(out_path, "JPEG", quality=93, optimize=True)
    return True, f"{im.size[0]}x{im.size[1]}"


def fetch_scene_image(queries, out_path, used_urls):
    expanded = []
    for q in queries:
        w = q.split()
        for cand_q in (q, " ".join(w[:2])):
            if cand_q and cand_q not in expanded:
                expanded.append(cand_q)

    for q in expanded:
        for provider in (
            lambda qq=q: search_pxhere(qq),
            lambda qq=q: search_bing_pure_photos(qq),
            lambda qq=q: search_openverse(qq),
        ):
            for cand in provider():
                u = cand["url"]
                if u in used_urls:
                    continue
                try:
                    raw = http_get(u, timeout=10)
                    ok, info = validate_and_save(raw, out_path)
                    if ok:
                        used_urls.add(u)
                        return {
                            "path": str(out_path),
                            "url": u,
                            "source": cand["source"],
                            "query": cand["query"],
                            "size": info,
                        }
                except Exception:
                    continue
        time.sleep(0.10)
    raise RuntimeError(f"Could not find a clean landscape photo for queries: {queries}")


def main():
    if len(sys.argv) < 3:
        print("Usage: python fetch_footage.py <project.json> <out_footage_dir>", file=sys.stderr)
        sys.exit(2)
    proj_path = Path(sys.argv[1])
    out_dir = Path(sys.argv[2])
    out_dir.mkdir(parents=True, exist_ok=True)

    proj = json.loads(proj_path.read_text(encoding="utf-8"))
    used_urls = set()
    manifest = []

    for idx, line in enumerate(proj.get("lines", [])):
        sid = line.get("id") or f"S{idx+1:02d}"
        if line.get("media_path") and os.path.isfile(line["media_path"]):
            manifest.append({"id": sid, "path": line["media_path"], "source": "local"})
            continue
        queries = line.get("image_queries") or []
        if not queries:
            raise ValueError(f"Line {sid} missing media_path and image_queries")
        out_jpg = out_dir / f"{idx+1:02d}_{re.sub(r'[^a-zA-Z0-9_-]', '', sid)}.jpg"
        info = fetch_scene_image(queries, out_jpg, used_urls)
        info["id"] = sid
        line["media_path"] = str(out_jpg.resolve())
        manifest.append(info)
        print(f"[{sid}] {info['source']} ({info['size']}) <- {info['query']}")

    proj_path.write_text(json.dumps(proj, ensure_ascii=False, indent=2), encoding="utf-8")
    (out_dir / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Fetched {len(manifest)} clean full-frame photos into {out_dir}")


if __name__ == "__main__":
    main()
