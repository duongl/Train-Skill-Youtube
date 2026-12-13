"""Check every frame of a compiled Hây Hô scene before deleting --keep-tmp assets."""
import argparse
import json
from pathlib import Path

from playwright.sync_api import sync_playwright

from render_2d import RESOURCES_DIR, start_local_server

AUDIT = r"""
cfg => {
  const errors = new Set(), seen = new Set();
  const total = Math.round(cfg.total_duration * cfg.fps);
  const vertical = cfg.aspect === '9:16';
  for (let i=0; i<total; ++i) {
    const t = i/cfg.fps;
    window.__story2d.seek(t);
    const line = cfg.voice_lines.find(l => l.start <= t && t <= l.end);
    const shot = cfg.shots.find(s => t >= s.t0 && t < s.t1);
    const speaking = [...document.querySelectorAll('.vv-char[data-speaking="true"]')];
    const speaker = line?.speaker || 'hayho';
    const host = ['hayho','host_main','host','narrator'].includes(speaker);
    if (speaking.length > 1) errors.add('multiple mouths at ' + t);
    for (const elem of speaking) {
      const id = elem.dataset.role;
      const role = shot?.characters?.find(c => c.id === id)?.archetype;
      if (!line || !(host ? ['hayho','host_main','host_vuive'].includes(role) :
                     (speaker === id || speaker === role))) errors.add('mouth ' + id + ' at ' + t);
      if (line && elem.style.display !== 'none') seen.add(line.id);
    }
    const bubble = document.querySelector('#layer-dialogue-bubbles text');
    if ((bubble?.textContent || '').replace(/\s+/g,'') !==
        (host ? '' : (line?.bubble || '')).replace(/\s+/g,'')) errors.add('bubble at ' + t);
    for (const el of document.querySelectorAll('#layer-hud text,#layer-props text,#layer-dialogue-bubbles text,#vv-sub,#vv-title,#vv-editor-note')) {
      if (!el.textContent || el.closest('[opacity="0"]') || el.style.opacity === '0') continue;
      const rect = el.getBoundingClientRect();
      const right = innerWidth * (vertical ? .83 : 1);
      const bottom = innerHeight * (vertical ? .80 : 1);
      if (rect.left < -1 || rect.right > right+1 || rect.top < -1 || rect.bottom > bottom+1)
        errors.add('unsafe text: ' + el.textContent);
    }
  }
  for(const line of cfg.voice_lines) {
    if (line.bubble && !seen.has(line.id)) errors.add('missing speaker ' + line.id);
  }
  return {total, seen:[...seen], errors:[...errors]};
}
"""


def audit(folder):
    data = json.loads((folder/"compiled_payload.json").read_text(encoding="utf8"))
    w, h = (1080,1920) if data["aspect"] == "9:16" else (1920,1080)
    srv, url = start_local_server(RESOURCES_DIR, media_dir=str(folder/"media"))
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch(channel="msedge", headless=True)
            page = browser.new_page(viewport={"width":w, "height":h})
            page.goto(url)
            page.evaluate("cfg => window.__story2d.init(cfg)", data)
            result = page.evaluate(AUDIT, data)
            browser.close()
        print(data["aspect"], result)
        return not result["errors"]
    finally:
        srv.shutdown()
        srv.server_close()


if __name__ == "__main__":
    cli = argparse.ArgumentParser()
    cli.add_argument("project", type=Path, nargs="+")
    raise SystemExit(0 if all([audit(p) for p in cli.parse_args().project]) else 1)
