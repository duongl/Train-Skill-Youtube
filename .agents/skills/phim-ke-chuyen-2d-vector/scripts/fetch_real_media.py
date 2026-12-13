#!/usr/bin/env python3
"""Real-World Photo & Historical Artwork Fetcher for Phim Kể Chuyện 2D (@VuiVe Style).

Fetches clean, watermark-free real photographs, historical paintings, maps, and artifacts
from Wikimedia Commons / Vietnamese & English Wikipedia (or copies local user-supplied images)
into a temporary `_work_tmp/<project>/media/` directory for hybrid 2D-chibi + real-photo videos.

Supports:
  - Local file path (`src: "path/to/photo.jpg"`)
  - Exact Wikipedia article lookup (`wiki_title: "Núi Ba Vì"`, `lang: "vi"`)
  - Wikimedia Commons search (`query: "Ba Vi mountain Vietnam"`)
"""
from __future__ import annotations

import hashlib
import io
import json
import os
import re
from PIL import ImageStat, ImageOps
import urllib.parse
import urllib.request
from PIL import Image

USER_AGENT = "TrainSkillYoutube-VuiVe2D/1.0 (https://github.com/duongl/Train-Skill-Youtube; educational video renderer)"
BAD_EXTS = (".svg", ".ogv", ".webm", ".pdf", ".tif", ".tiff", ".gif", ".djvu")
BAD_TITLE_HINTS = ("map_locator", "flag_of", "coat_of_arms", "logo", "icon", "stub", "blank", "diagram")


def _http_json(url: str, timeout: int = 18) -> dict:
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT, "Accept": "application/json"})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8", errors="replace"))


def _validate(im):
    im.load()
    if im.width < 320 or im.height < 220 or max(ImageStat.Stat(im.convert("RGB")).stddev) < 2:
        raise ValueError("Photo too small or blank")


def _download_and_save_jpg(img_url: str, out_path: str, max_w: int = 1600, timeout: int = 25) -> bool:
    try:
        req = urllib.request.Request(img_url, headers={"User-Agent": USER_AGENT})
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            raw = resp.read()
        im = Image.open(io.BytesIO(raw))
        _validate(im)
        im = ImageOps.exif_transpose(im)
        if im.mode in ("RGBA", "LA", "P"):
            bg = Image.new("RGB", im.size, (255, 255, 255))
            if im.mode == "P":
                im = im.convert("RGBA")
            bg.paste(im, mask=im.split()[-1] if im.mode in ("RGBA", "LA") else None)
            im = bg
        else:
            im = im.convert("RGB")
        if im.width > max_w:
            nh = max(1, int(round(im.height * (max_w / im.width))))
            im = im.resize((max_w, nh), Image.LANCZOS)
        os.makedirs(os.path.dirname(out_path), exist_ok=True)
        im.save(out_path, "JPEG", quality=92, optimize=True)
        return True
    except Exception as e:
        print(f"[MEDIA] Download failed for {img_url[:80]}: {e}", flush=True)
        return False


def _wiki_article_lead_image(title: str, lang: str = "vi") -> str | None:
    """Fetch high-resolution lead real photograph from a Vietnamese or English Wikipedia page."""
    params = urllib.parse.urlencode({
        "action": "query",
        "titles": title,
        "prop": "pageimages",
        "piprop": "original|thumbnail",
        "pithumbsize": 1400,
        "redirects": 1,
        "format": "json",
    })
    url = f"https://{lang}.wikipedia.org/w/api.php?{params}"
    try:
        data = _http_json(url)
        pages = data.get("query", {}).get("pages", {})
        for _, pg in pages.items():
            for key in ("thumbnail", "original"):
                src = pg.get(key, {}).get("source")
                if src and not src.lower().endswith(BAD_EXTS):
                    return src
    except Exception as e:
        print(f"[MEDIA] Wikipedia lookup failed ({lang}:{title}): {e}", flush=True)
    return None


def _commons_search_image(query: str, prefer_landscape: bool = True) -> str | None:
    """Search Wikimedia Commons for a clean, real, high-resolution photograph/artwork."""
    params = urllib.parse.urlencode({
        "action": "query",
        "generator": "search",
        "gsrsearch": f"filetype:bitmap {query}",
        "gsrnamespace": 6,
        "gsrlimit": 12,
        "prop": "imageinfo",
        "iiprop": "url|size|mime",
        "iiurlwidth": 1400,
        "format": "json",
    })
    url = f"https://commons.wikimedia.org/w/api.php?{params}"
    try:
        data = _http_json(url)
        pages = list(data.get("query", {}).get("pages", {}).values())
        scored = []
        for pg in pages:
            title_l = str(pg.get("title", "")).lower()
            if title_l.endswith(BAD_EXTS) or any(h in title_l for h in BAD_TITLE_HINTS):
                continue
            infos = pg.get("imageinfo") or []
            if not infos:
                continue
            info = infos[0]
            mime = str(info.get("mime", ""))
            if not mime.startswith("image/jpeg") and not mime.startswith("image/png"):
                continue
            w = int(info.get("width") or 0)
            h = int(info.get("height") or 0)
            if w < 550 or h < 350:
                continue
            ratio = w / max(1, h)
            score = min(w, 2000) / 1000.0
            if prefer_landscape and 1.15 <= ratio <= 2.3:
                score += 2.0
            elif not prefer_landscape and 0.65 <= ratio <= 1.65:
                score += 1.5
            img_url = info.get("thumburl") or info.get("url")
            if img_url:
                scored.append((score, img_url))
        scored.sort(key=lambda x: x[0], reverse=True)
        return scored[0][1] if scored else None
    except Exception as e:
        print(f"[MEDIA] Commons search failed ({query}): {e}", flush=True)
    return None


def resolve_real_photo(
    spec: dict | str,
    media_dir: str,
    root_dir: str = ".",
    prefer_landscape: bool = True,
) -> str | None:
    """Resolve a photo spec into a local JPEG inside `media_dir` and return its web URL `/media/<file>`.

    `spec` can be:
      - A string local path or HTTP(S) URL
      - A dict with keys: `src`, `wiki_title`, `lang` ("vi"|"en"), `query`
    """
    os.makedirs(media_dir, exist_ok=True)
    if isinstance(spec, str):
        spec = {"src": spec}

    src = spec.get("src") or spec.get("photo")
    wiki_title = spec.get("wiki_title")
    lang = spec.get("lang", "vi")
    query = spec.get("query") or spec.get("photo_query")

    local = os.path.join(root_dir, src) if src else None
    stamp = os.stat(local).st_mtime_ns if local and not src.startswith(("http:", "https:")) and os.path.isfile(local) else None
    sig_raw = json.dumps([stamp, src, wiki_title, lang, query, prefer_landscape], ensure_ascii=False)
    h = hashlib.md5(sig_raw.encode("utf-8")).hexdigest()[:10]
    slug = re.sub(r"[^a-zA-Z0-9_-]+", "_", str(wiki_title or query or os.path.basename(str(src or "img"))))[:28].strip("_")
    fname = f"{slug}_{h}.jpg" if slug else f"photo_{h}.jpg"
    out_path = os.path.join(media_dir, fname)

    if os.path.isfile(out_path) and os.path.getsize(out_path) > 4096:
        try:
            with Image.open(out_path) as cached:
                _validate(cached)
            return f"/media/{fname}"
        except (OSError, ValueError):
            os.remove(out_path)

    # 1. Local file path
    if src and not str(src).startswith(("http://", "https://", "/media/")):
        cand = src if os.path.isabs(src) else os.path.join(root_dir, src)
        if os.path.isfile(cand):
            try:
                im = ImageOps.exif_transpose(Image.open(cand)).convert("RGB")
                _validate(im)
                if im.width > 1600:
                    im = im.resize((1600, max(1, int(im.height * 1600 / im.width))), Image.LANCZOS)
                im.save(out_path, "JPEG", quality=92)
                return f"/media/{fname}"
            except (ValueError, OSError) as exc:
                print(f"[MEDIA] {cand}: {exc}")

    # 2. Direct remote URL
    if src and str(src).startswith(("http://", "https://")):
        if _download_and_save_jpg(src, out_path):
            return f"/media/{fname}"

    # 3. Exact Wikipedia page lead image (vi first, then en fallback)
    if wiki_title:
        for try_lang in ([lang, "en"] if lang != "en" else ["en", "vi"]):
            u = _wiki_article_lead_image(wiki_title, try_lang)
            if u and _download_and_save_jpg(u, out_path):
                print(f"[MEDIA] Resolved Wikipedia ({try_lang}:{wiki_title}) -> /media/{fname}", flush=True)
                return f"/media/{fname}"

    # 4. Wikimedia Commons bitmap search
    if query:
        u = _commons_search_image(query, prefer_landscape=prefer_landscape)
        if u and _download_and_save_jpg(u, out_path):
            print(f"[MEDIA] Resolved Commons ({query}) -> /media/{fname}", flush=True)
            return f"/media/{fname}"

    # Fallback: try query as Wikipedia title if Commons had no hits
    if query and not wiki_title:
        for try_lang in ("vi", "en"):
            u = _wiki_article_lead_image(query, try_lang)
            if u and _download_and_save_jpg(u, out_path):
                print(f"[MEDIA] Resolved Wiki fallback ({try_lang}:{query}) -> /media/{fname}", flush=True)
                return f"/media/{fname}"

    print(f"[MEDIA] WARNING: Could not resolve real photo for spec={spec}", flush=True)
    return None


if __name__ == "__main__":
    import sys
    out_d = sys.argv[1] if len(sys.argv) > 1 else "_work_tmp/test_media"
    tests = [
        {"wiki_title": "Núi Ba Vì", "lang": "vi"},
        {"wiki_title": "Trống đồng Ngọc Lũ", "lang": "vi"},
        {"wiki_title": "Đền Hùng", "lang": "vi"},
        {"wiki_title": "Sông Hồng", "lang": "vi"},
        {"wiki_title": "Lĩnh Nam chích quái", "lang": "vi"},
    ]
    for t in tests:
        print(t, "=>", resolve_real_photo(t, out_d))
