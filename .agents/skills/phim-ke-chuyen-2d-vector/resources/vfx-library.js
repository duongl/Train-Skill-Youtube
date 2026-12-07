/**
 * Deterministic 30fps 2D Vector Cinematic VFX Library (HCN Studio Style)
 * Zero dependencies, pure SVG helpers driven solely by timestamp `t` (no Math.random in render loop).
 *
 * Includes:
 * 1. Multi-Layer Parallax Fog & Smoke Curtain Reveal (4 depth layers + God-Rays)
 * 2. Particle Disintegration Dissolve (Athena-style alpha erosion + glowing dust wind)
 * 3. Ash Cloud Burst & Wind-Blown Ash Stream
 * 4. Flame-to-Smoke Extinguish (Ares-style flickering fire -> rising gray smoke)
 * 5. Spectral Spirit Aura & Full-Screen Shockwave Ring
 * 6. Sky Rift (3-layer glowing jagged crack)
 * 7. 360° Fire/Ice Chain Whirlwind Spin
 * 8. Combat Clash Flash, Weapon Smear Arc, Debris Explosion & Damped Camera Shake
 * 9. Undulating Dark Shadow Column
 * 10. Animated Red Dashed Map Trajectory Arc
 */

const SVG_NS = 'http://www.w3.org/2000/svg';

function el(tag, attrs = {}, parent = null) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  if (parent) parent.appendChild(node);
  return node;
}

function clamp01(x) {
  return x < 0 ? 0 : x > 1 ? 1 : x;
}

function hash(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

/** Inject shared SVG <defs> filters and gradients needed by all VFX modules. */
export function installVfxDefs(svgEl) {
  let defs = svgEl.querySelector('defs');
  if (!defs) defs = el('defs', {}, svgEl);

  const mkBlur = (id, std) => {
    if (svgEl.getElementById(id)) return;
    const f = el('filter', { id, x: '-40%', y: '-40%', width: '180%', height: '180%' }, defs);
    el('feGaussianBlur', { stdDeviation: std }, f);
  };
  mkBlur('vfx-blur-soft', 8);
  mkBlur('vfx-blur-smoke', 16);
  mkBlur('vfx-blur-fog-mid', 26);
  mkBlur('vfx-blur-fog-fg', 38);
  mkBlur('vfx-blur-rift', 14);

  if (!svgEl.getElementById('vfx-grad-godray')) {
    const g = el('linearGradient', { id: 'vfx-grad-godray', x1: '0%', y1: '0%', x2: '0%', y2: '100%' }, defs);
    el('stop', { offset: '0%', 'stop-color': '#fffbeb', 'stop-opacity': '0.26' }, g);
    el('stop', { offset: '70%', 'stop-color': '#fef3c7', 'stop-opacity': '0.09' }, g);
    el('stop', { offset: '100%', 'stop-color': '#fef3c7', 'stop-opacity': '0' }, g);
  }
  if (!svgEl.getElementById('vfx-grad-spirit')) {
    const g = el('radialGradient', { id: 'vfx-grad-spirit' }, defs);
    el('stop', { offset: '0%', 'stop-color': '#ffffff', 'stop-opacity': '0.95' }, g);
    el('stop', { offset: '45%', 'stop-color': '#7dd3fc', 'stop-opacity': '0.50' }, g);
    el('stop', { offset: '100%', 'stop-color': '#38bdf8', 'stop-opacity': '0' }, g);
  }
  if (!svgEl.getElementById('vfx-grad-clash')) {
    const g = el('radialGradient', { id: 'vfx-grad-clash' }, defs);
    el('stop', { offset: '0%', 'stop-color': '#ffffff', 'stop-opacity': '1' }, g);
    el('stop', { offset: '38%', 'stop-color': '#fde047', 'stop-opacity': '0.88' }, g);
    el('stop', { offset: '100%', 'stop-color': '#f97316', 'stop-opacity': '0' }, g);
  }
}

/** 1. MULTI-LAYER PARALLAX FOG & SMOKE CURTAIN REVEAL */
export function createMultiLayerFog(midParent, fgParent, {
  midColor = '#cbd5e1',
  fgColor = '#e2e8f0',
  midCount = 10,
  godRays = true,
} = {}) {
  const midGroup = el('g', { filter: 'url(#vfx-blur-fog-mid)' }, midParent);
  const fgGroup = el('g', {}, fgParent);

  const midPuffs = Array.from({ length: midCount }, (_, i) => {
    const rx = 180 + hash(i + 1) * 190;
    const ry = 85 + hash(i + 20) * 85;
    const x0 = hash(i + 40) * 2400 - 240;
    const y0 = 360 + hash(i + 60) * 560;
    const speed = 18 + hash(i + 80) * 20;
    const baseOp = 0.24 + hash(i + 100) * 0.24;
    const node = el('ellipse', { cx: x0, cy: y0, rx, ry, fill: midColor, opacity: baseOp }, midGroup);
    return { node, x0, y0, speed, baseOp };
  });

  // Reveal curtain (two large smoke banks that part sideways)
  const curtainGroup = el('g', { filter: 'url(#vfx-blur-fog-mid)' }, fgGroup);
  const curtainL = el('ellipse', { cx: 740, cy: 640, rx: 460, ry: 320, fill: midColor, opacity: 0 }, curtainGroup);
  const curtainR = el('ellipse', { cx: 1180, cy: 620, rx: 460, ry: 320, fill: midColor, opacity: 0 }, curtainGroup);

  // Foreground fast haze along bottom edge
  const fgHazeGroup = el('g', { filter: 'url(#vfx-blur-fog-fg)' }, fgGroup);
  const fgPuffs = [0, 1, 2].map((i) => {
    const x0 = i * 820;
    const node = el('ellipse', { cx: x0, cy: 1030, rx: 420, ry: 150, fill: fgColor, opacity: 0.22 }, fgHazeGroup);
    return { node, x0, speed: 58 + i * 14 };
  });

  // Slanted Soft Atmospheric God-Ray Beams (blurred so never harsh stripes!)
  const rayGroup = el('g', { filter: 'url(#vfx-blur-smoke)' }, fgGroup);
  const rays = godRays ? [280, 900, 1480].map((x, i) =>
    el('polygon', {
      points: `${x},-40 ${x + 190 + i * 28},-40 ${x - 220},1120 ${x - 450},1120`,
      fill: 'url(#vfx-grad-godray)',
      opacity: 0.65,
    }, rayGroup)
  ) : [];

  return {
    render(t, { density = 1.0, curtainClearStart = -1, curtainDuration = 1.8 } = {}) {
      for (const p of midPuffs) {
        const x = ((p.x0 + t * p.speed) % 2400) - 240;
        p.node.setAttribute('cx', x.toFixed(1));
        p.node.setAttribute('opacity', (p.baseOp * density).toFixed(3));
      }
      for (const p of fgPuffs) {
        const x = ((p.x0 + t * p.speed) % 2600) - 340;
        p.node.setAttribute('cx', x.toFixed(1));
        p.node.setAttribute('opacity', (0.22 * density).toFixed(3));
      }
      rays.forEach((r, i) => {
        const pulse = 0.72 + Math.sin(t * 1.4 + i) * 0.14;
        r.setAttribute('opacity', (pulse * density).toFixed(3));
      });
      if (curtainClearStart >= 0) {
        const p = clamp01((t - curtainClearStart) / curtainDuration);
        const op = (1 - p) * 0.80 * density;
        curtainL.setAttribute('cx', (740 - p * 340).toFixed(1));
        curtainR.setAttribute('cx', (1180 + p * 340).toFixed(1));
        curtainL.setAttribute('opacity', op.toFixed(3));
        curtainR.setAttribute('opacity', op.toFixed(3));
      } else {
        curtainL.setAttribute('opacity', '0');
        curtainR.setAttribute('opacity', '0');
      }
    },
  };
}

/** 2. PARTICLE DISINTEGRATION DISSOLVE (Athena-style glowing dust wind) */
export function createParticleDissolve(parent, { cx = 960, cy = 620, width = 220, height = 340, count = 64, color = '#e0f2fe' } = {}) {
  const g = el('g', {}, parent);
  const particles = Array.from({ length: count }, (_, i) => {
    const px = cx + (hash(i + 1) - 0.5) * width;
    const py = cy + (hash(i + 200) - 0.5) * height;
    const delay = hash(i + 400) * 0.55;
    const vx = 55 + hash(i + 600) * 85;
    const vy = -25 - hash(i + 800) * 65;
    const size = 2.5 + hash(i + 900) * 4.0;
    const node = el('rect', { x: px, y: py, width: size, height: size, rx: 1, fill: color, opacity: 0 }, g);
    return { node, px, py, delay, vx, vy, phase: hash(i + 1000) * 6.28 };
  });

  return {
    render(t, targetEl, startTime, duration = 2.0) {
      if (t < startTime) {
        if (targetEl) targetEl.setAttribute('opacity', '1');
        g.style.display = 'none';
        return;
      }
      g.style.display = '';
      const p = clamp01((t - startTime) / duration);
      if (targetEl) targetEl.setAttribute('opacity', Math.max(0, 1 - p * 1.25).toFixed(3));
      for (const pt of particles) {
        const lt = (t - startTime) - pt.delay * duration;
        if (lt <= 0 || lt > 1.4) {
          pt.node.setAttribute('opacity', '0');
          continue;
        }
        const lp = lt / 1.4;
        const x = pt.px + pt.vx * lt;
        const y = pt.py + pt.vy * lt + Math.sin(lt * 4.5 + pt.phase) * 14;
        pt.node.setAttribute('x', x.toFixed(1));
        pt.node.setAttribute('y', y.toFixed(1));
        pt.node.setAttribute('opacity', (Math.sin(lp * Math.PI) * 0.95).toFixed(3));
      }
    },
  };
}

/** 3. ASH CLOUD BURST (Curse ash coating / dust cloud reveal) */
export function createAshBurst(parent, { cx = 960, cy = 600, color = '#e2ddd0' } = {}) {
  const g = el('g', { filter: 'url(#vfx-blur-smoke)' }, parent);
  const puffs = Array.from({ length: 9 }, (_, i) => {
    const ang = (i / 9) * Math.PI * 2;
    const dist = 35 + hash(i + 5) * 85;
    const r = 55 + hash(i + 25) * 55;
    const node = el('circle', { cx, cy, r, fill: color, opacity: 0 }, g);
    return { node, ang, dist, r };
  });

  return {
    render(t, startTime, duration = 1.3) {
      const dt = t - startTime;
      if (dt < 0 || dt > duration) {
        g.style.display = 'none';
        return;
      }
      g.style.display = '';
      const p = dt / duration;
      const op = Math.sin(p * Math.PI) * 0.88;
      for (const pf of puffs) {
        const spread = 0.25 + p * 1.45;
        pf.node.setAttribute('cx', (cx + Math.cos(pf.ang) * pf.dist * spread).toFixed(1));
        pf.node.setAttribute('cy', (cy + Math.sin(pf.ang) * pf.dist * spread - p * 35).toFixed(1));
        pf.node.setAttribute('r', (pf.r * (0.5 + p * 0.9)).toFixed(1));
        pf.node.setAttribute('opacity', op.toFixed(3));
      }
    },
  };
}

/** 4. FULL-SCREEN SHOCKWAVE ENERGY RING (Hope / Spirit Burst) */
export function createShockwave(parent, { cx = 960, cy = 540, color = '#ffffff' } = {}) {
  const g = el('g', {}, parent);
  const orb = el('circle', { cx, cy, r: 10, fill: 'url(#vfx-grad-spirit)', opacity: 0 }, g);
  const ring = el('circle', { cx, cy, r: 10, fill: 'none', stroke: color, 'stroke-width': 20, opacity: 0 }, g);

  return {
    render(t, chargeStart, burstTime) {
      if (t < chargeStart || t > burstTime + 0.65) {
        g.style.display = 'none';
        return;
      }
      g.style.display = '';
      if (t < burstTime) {
        const p = clamp01((t - chargeStart) / Math.max(0.05, burstTime - chargeStart));
        orb.setAttribute('r', (20 + p * 115).toFixed(1));
        orb.setAttribute('opacity', (0.2 + p * 0.8).toFixed(3));
        ring.setAttribute('opacity', '0');
      } else {
        const p = clamp01((t - burstTime) / 0.55);
        orb.setAttribute('opacity', (1 - p).toFixed(3));
        ring.setAttribute('r', (120 + p * 1250).toFixed(1));
        ring.setAttribute('stroke-width', (22 * (1 - p * 0.88)).toFixed(1));
        ring.setAttribute('opacity', (1 - p).toFixed(3));
      }
    },
  };
}

/** 5. SKY RIFT (3-Layer Jagged Fire Crack across Sky) */
export function createSkyRift(parent, points = '0,140 340,120 760,165 1240,115 1620,150 1920,130') {
  const g = el('g', {}, parent);
  const outer = el('polyline', { points, fill: 'none', stroke: '#ea580c', 'stroke-width': 44, filter: 'url(#vfx-blur-rift)', opacity: 0 }, g);
  const mid = el('polyline', { points, fill: 'none', stroke: '#fb923c', 'stroke-width': 18, opacity: 0 }, g);
  const core = el('polyline', { points, fill: 'none', stroke: '#fef9c3', 'stroke-width': 7, opacity: 0 }, g);
  return {
    render(t, startTime, endTime) {
      if (t < startTime || t > endTime) { g.style.display = 'none'; return; }
      g.style.display = '';
      const fadeIn = clamp01((t - startTime) / 0.35);
      const fadeOut = clamp01((endTime - t) / 0.4);
      const flicker = 0.88 + Math.sin(t * 28) * 0.12;
      const op = Math.min(fadeIn, fadeOut) * flicker;
      outer.setAttribute('opacity', (op * 0.85).toFixed(3));
      mid.setAttribute('opacity', op.toFixed(3));
      core.setAttribute('opacity', op.toFixed(3));
    },
  };
}

/** 6. 360° FIRE WHIRLWIND SPIN SKILL */
export function createFireWhirlwind(parent, { cx = 960, cy = 640 } = {}) {
  const g = el('g', {}, parent);
  const rings = [-8, 6].map((rot, idx) => {
    const rg = el('g', { transform: `translate(${cx}, ${cy}) rotate(${rot})` }, g);
    const glow = el('ellipse', { cx: 0, cy: 0, rx: 310 - idx * 35, ry: 28, fill: 'none', stroke: '#f97316', 'stroke-width': 16, filter: 'url(#vfx-blur-soft)', 'stroke-dasharray': '220 90' }, rg);
    const core = el('ellipse', { cx: 0, cy: 0, rx: 310 - idx * 35, ry: 28, fill: 'none', stroke: '#fef08a', 'stroke-width': 5, 'stroke-dasharray': '190 120' }, rg);
    return { glow, core, dir: idx === 0 ? 1 : -1 };
  });
  return {
    render(t, startTime, endTime) {
      if (t < startTime || t > endTime) { g.style.display = 'none'; return; }
      g.style.display = '';
      const env = Math.min(clamp01((t - startTime) / 0.15), clamp01((endTime - t) / 0.2));
      g.setAttribute('opacity', env.toFixed(3));
      rings.forEach((r) => {
        const off = (t * 1400 * r.dir).toFixed(1);
        r.glow.setAttribute('stroke-dashoffset', off);
        r.core.setAttribute('stroke-dashoffset', off);
      });
    },
  };
}

/** 7. SMASH DEBRIS EXPLOSION (Cloud Burst + Gravity-Driven Wood/Stone Shards) */
export function createSmashExplosion(parent, { cx = 960, cy = 720, debrisColor = '#6b4c35', count = 18 } = {}) {
  const g = el('g', {}, parent);
  const smokeG = el('g', { filter: 'url(#vfx-blur-smoke)' }, g);
  const clouds = Array.from({ length: 6 }, (_, i) => {
    const dx = (hash(i + 2) - 0.5) * 190;
    const dy = (hash(i + 12) - 0.5) * 110;
    const r = 75 + hash(i + 22) * 70;
    const node = el('circle', { cx: cx + dx, cy: cy + dy, r, fill: '#9ca3af', opacity: 0 }, smokeG);
    return { node, dx, dy, r };
  });
  const shards = Array.from({ length: count }, (_, i) => {
    const vx = (hash(i + 50) - 0.5) * 900;
    const vy = -380 - hash(i + 80) * 620;
    const vrot = (hash(i + 110) - 0.5) * 720;
    const w = 14 + hash(i + 140) * 26;
    const h = 6 + hash(i + 170) * 10;
    const node = el('rect', { x: -w / 2, y: -h / 2, width: w, height: h, fill: debrisColor, opacity: 0 }, g);
    return { node, vx, vy, vrot };
  });

  return {
    render(t, impactTime, duration = 1.4) {
      const dt = t - impactTime;
      if (dt < 0 || dt > duration) { g.style.display = 'none'; return; }
      g.style.display = '';
      const p = dt / duration;
      const cScale = 0.25 + Math.min(1, dt / 0.28) * 1.1 + p * 0.25;
      const cOp = (1 - p) * 0.78;
      for (const c of clouds) {
        c.node.setAttribute('cx', (cx + c.dx * cScale).toFixed(1));
        c.node.setAttribute('cy', (cy + c.dy * cScale - p * 40).toFixed(1));
        c.node.setAttribute('r', (c.r * cScale).toFixed(1));
        c.node.setAttribute('opacity', cOp.toFixed(3));
      }
      for (const s of shards) {
        const x = cx + s.vx * dt;
        const y = cy + s.vy * dt + 0.5 * 980 * dt * dt;
        const rot = s.vrot * dt;
        s.node.setAttribute('transform', `translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${rot.toFixed(1)})`);
        s.node.setAttribute('opacity', Math.max(0, 1 - p * 1.1).toFixed(3));
      }
    },
  };
}

/** 8. DAMPED CAMERA SHAKE HELPER */
export function computeCameraShake(t, impactTime, amp = 14, duration = 0.32) {
  const dt = t - impactTime;
  if (dt < 0 || dt > duration) return { sx: 0, sy: 0 };
  const decay = Math.exp(-11 * dt);
  return {
    sx: amp * decay * Math.sin(64 * dt),
    sy: amp * 0.7 * decay * Math.cos(52 * dt),
  };
}

/** 9. MULTI-GENRE VISUAL PRESETS (Mythology, Folktale, Urban Legend, Asian Horror, True Crime, History) */
export const GENRE_PRESETS = {
  'mythology-epic': {
    bg: '#592817', fogMid: '#b8a99a', fogFg: '#d6ccc2', rim: '#ff922b',
    accent: '#f97316', blueprintBg: '#ebd9a7', blueprintBorder: '#c9b47e',
    fogDensity: 0.85, vignette: 0.48, speed: 1.08,
  },
  'folktale-world': {
    bg: '#2c4a2e', fogMid: '#f1f5f9', fogFg: '#fef9c3', rim: '#fde047',
    accent: '#eab308', blueprintBg: '#f3e5bd', blueprintBorder: '#caa96b',
    fogDensity: 0.65, vignette: 0.35, speed: 1.02,
  },
  'urban-legend': {
    bg: '#111827', fogMid: '#94a3b8', fogFg: '#cbd5e1', rim: '#60a5fa',
    accent: '#dc2626', blueprintBg: '#1e293b', blueprintBorder: '#475569',
    fogDensity: 1.15, vignette: 0.68, speed: 0.98,
  },
  'asian-horror': {
    bg: '#0c2419', fogMid: '#86efac', fogFg: '#bbf7d0', rim: '#4ade80',
    accent: '#facc15', blueprintBg: '#f5deb3', blueprintBorder: '#b45309',
    fogDensity: 1.10, vignette: 0.65, speed: 0.98,
  },
  'true-crime': {
    bg: '#0f172a', fogMid: '#64748b', fogFg: '#94a3b8', rim: '#38bdf8',
    accent: '#dc2626', blueprintBg: '#d6c7a9', blueprintBorder: '#8c7a5b',
    fogDensity: 0.55, vignette: 0.55, speed: 1.04,
  },
  'history-biography': {
    bg: '#1e293b', fogMid: '#cbd5e1', fogFg: '#e2e8f0', rim: '#f59e0b',
    accent: '#b91c1c', blueprintBg: '#ebd9a7', blueprintBorder: '#c9b47e',
    fogDensity: 0.60, vignette: 0.42, speed: 1.05,
  },
};

/** 10. ANIMATED DASHED RED CONNECTION ARC / EVIDENCE BOARD / MAP ROUTE */
export function createDashedRouteArc(parent, {
  d = 'M 320 680 Q 960 320 1580 650',
  color = '#b91c1c',
  strokeWidth = 7,
  dash = '14 10',
  nodes = [],
} = {}) {
  const g = el('g', {}, parent);
  const path = el('path', {
    d, fill: 'none', stroke: color, 'stroke-width': strokeWidth,
    'stroke-dasharray': dash, 'stroke-linecap': 'round',
  }, g);
  const nodeEls = nodes.map((n, i) => {
    const ng = el('g', { opacity: 0 }, g);
    el('circle', { cx: 0, cy: 0, r: 22, fill: color, stroke: '#fffdf7', 'stroke-width': 3.5 }, ng);
    const txt = el('text', { x: 0, y: 8, 'text-anchor': 'middle', fill: '#fff', 'font-size': 23, 'font-weight': 800, 'font-family': "'Trebuchet MS', 'Segoe UI', sans-serif" }, ng);
    txt.textContent = String(n.label ?? (i + 1));
    return { ng, at: n.at ?? (i / Math.max(1, nodes.length)) };
  });

  // Snap EVERY node mathematically onto the exact Bezier path coordinate!
  function snapNodesToPath() {
    if (!path.getTotalLength || !path.getPointAtLength) return;
    const total = path.getTotalLength();
    for (const n of nodeEls) {
      const pt = path.getPointAtLength(total * clamp01(n.at));
      n.ng.setAttribute('transform', `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`);
    }
  }
  snapNodesToPath();

  return {
    render(t, startTime, duration = 1.6) {
      if (t < startTime) { g.style.display = 'none'; return; }
      g.style.display = '';
      snapNodesToPath();
      const p = clamp01((t - startTime) / duration);
      const total = path.getTotalLength ? path.getTotalLength() : 1600;
      path.setAttribute('stroke-dasharray', `${(total * p).toFixed(1)} ${total.toFixed(1)}`);
      for (const n of nodeEls) {
        n.ng.setAttribute('opacity', p >= n.at ? '1' : '0');
      }
    },
  };
}

/** 11. TALISMAN SEAL / BAGUA RUNE FLASH (Asian Horror, Jiangshi & Folktale Magic) */
export function createTalismanSealBurst(parent, { cx = 960, cy = 540, color = '#facc15' } = {}) {
  const g = el('g', {}, parent);
  const outerRing = el('circle', {
    cx, cy, r: 120, fill: 'none', stroke: color, 'stroke-width': 8,
    'stroke-dasharray': '24 12', filter: 'url(#vfx-blur-soft)', opacity: 0,
  }, g);
  const innerRing = el('circle', {
    cx, cy, r: 85, fill: 'none', stroke: '#fef08a', 'stroke-width': 4,
    'stroke-dasharray': '12 8', opacity: 0,
  }, g);
  const talisman = el('g', { transform: `translate(${cx}, ${cy})`, opacity: 0 }, g);
  el('rect', { x: -24, y: -62, width: 48, height: 124, rx: 4, fill: '#facc15', stroke: '#b45309', 'stroke-width': 3 }, talisman);
  el('path', { d: 'M -10 -42 L 10 -42 M 0 -42 L 0 42 M -12 -14 L 12 -14 M -14 14 L 14 14', fill: 'none', stroke: '#dc2626', 'stroke-width': 4, 'stroke-linecap': 'round' }, talisman);

  return {
    render(t, hitTime, duration = 1.2) {
      const dt = t - hitTime;
      if (dt < 0 || dt > duration) { g.style.display = 'none'; return; }
      g.style.display = '';
      const p = dt / duration;
      const op = Math.sin(p * Math.PI);
      const r = 90 + p * 180;
      outerRing.setAttribute('r', r.toFixed(1));
      outerRing.setAttribute('opacity', (op * 0.9).toFixed(3));
      outerRing.setAttribute('transform', `rotate(${(dt * 120).toFixed(1)} ${cx} ${cy})`);
      innerRing.setAttribute('r', (r * 0.72).toFixed(1));
      innerRing.setAttribute('opacity', (op * 0.95).toFixed(3));
      innerRing.setAttribute('transform', `rotate(${(-dt * 180).toFixed(1)} ${cx} ${cy})`);
      talisman.setAttribute('opacity', Math.min(1, dt / 0.12).toFixed(3));
    },
  };
}

/** 12. LAYERED DRIFTING VECTOR CLOUDS (Soft 2D stylized clouds with warm/cool tinting) */
export function createDriftingClouds(parent, {
  count = 6,
  yMin = 70,
  yMax = 300,
  fillTop = '#fff7ed',
  fillShadow = '#fed7aa',
  opacity = 0.85,
} = {}) {
  const g = el('g', {}, parent);
  const clouds = Array.from({ length: count }, (_, i) => {
    const x0 = hash(i + 11) * 2300 - 200;
    const y0 = yMin + hash(i + 31) * (yMax - yMin);
    const scale = 0.65 + hash(i + 51) * 0.75;
    const speed = 10 + hash(i + 71) * 16;
    const cg = el('g', { opacity }, g);
    // Soft shadow underside
    el('ellipse', { cx: 0, cy: 14, rx: 108, ry: 26, fill: fillShadow, opacity: 0.75 }, cg);
    // Fluffy 2D cloud puffs
    el('ellipse', { cx: -56, cy: 2, rx: 52, ry: 30, fill: fillTop }, cg);
    el('ellipse', { cx: 0, cy: -14, rx: 68, ry: 40, fill: fillTop }, cg);
    el('ellipse', { cx: 58, cy: 4, rx: 48, ry: 27, fill: fillTop }, cg);
    el('rect', { x: -82, y: 2, width: 164, height: 22, rx: 11, fill: fillTop }, cg);
    return { cg, x0, y0, scale, speed };
  });
  return {
    setColors(topColor, shadowColor) {
      for (const c of clouds) {
        const ch = c.cg.children;
        ch[0].setAttribute('fill', shadowColor);
        for (let j = 1; j < ch.length; j++) ch[j].setAttribute('fill', topColor);
      }
    },
    render(t, visOpacity = 1.0) {
      g.style.display = visOpacity <= 0.01 ? 'none' : '';
      g.setAttribute('opacity', visOpacity.toFixed(3));
      for (const c of clouds) {
        const x = ((c.x0 + t * c.speed) % 2400) - 240;
        c.cg.setAttribute('transform', `translate(${x.toFixed(1)}, ${c.y0.toFixed(1)}) scale(${c.scale.toFixed(2)})`);
      }
    },
  };
}

/** 13. REALISTIC 2D ANIMATED WATER (Layered waves + shimmering broken sunlight reflections) */
export function createAnimatedWater(parent, {
  yTop = 790,
  height = 290,
  deepColor = '#0c4a6e',
  midColor = '#0284c7',
  crestColor = '#bae6fd',
  sunColor = '#fef08a',
  sunX = 960,
} = {}) {
  const g = el('g', {}, parent);
  const gradId = `water-grad-${Math.floor(yTop)}`;
  const svgRoot = parent.ownerSVGElement;
  if (svgRoot && !svgRoot.getElementById(gradId)) {
    const defs = svgRoot.querySelector('defs') || el('defs', {}, svgRoot);
    const lg = el('linearGradient', { id: gradId, x1: '0%', y1: '0%', x2: '0%', y2: '100%' }, defs);
    el('stop', { offset: '0%', 'stop-color': midColor }, lg);
    el('stop', { offset: '55%', 'stop-color': deepColor }, lg);
    el('stop', { offset: '100%', 'stop-color': '#082f49' }, lg);
  }
  const baseRect = el('rect', { x: -60, y: yTop, width: 2040, height: height + 40, fill: `url(#${gradId})` }, g);

  // 4 layered undulating wave bands
  const bands = [0, 1, 2, 3].map((i) => {
    const p = el('path', {
      fill: i % 2 === 0 ? midColor : crestColor,
      opacity: (0.20 - i * 0.03).toFixed(2),
    }, g);
    return { p, y: yTop + 18 + i * 58, amp: 7 + i * 2.5, freq: 0.009 - i * 0.001, speed: 1.6 + i * 0.55 };
  });

  // Broken sparkling horizontal reflection streaks under sun/moon column
  const sparkles = Array.from({ length: 18 }, (_, i) => {
    const frac = i / 17;
    const y = yTop + 12 + frac * (height - 45);
    const baseW = (180 - frac * 90) * (0.65 + hash(i + 7) * 0.6);
    const r = el('rect', {
      x: sunX - baseW / 2, y, width: baseW, height: 4 + frac * 5, rx: 4,
      fill: sunColor, opacity: (0.68 - frac * 0.35).toFixed(2),
    }, g);
    return { r, y, baseW, phase: hash(i + 99) * 6.28, frac };
  });

  return {
    setTheme(topCol, deepCol, glintCol) {
      const lg = svgRoot?.getElementById(gradId);
      if (lg) {
        lg.children[0].setAttribute('stop-color', topCol);
        lg.children[1].setAttribute('stop-color', deepCol);
      }
      for (const s of sparkles) s.r.setAttribute('fill', glintCol);
    },
    render(t, { sunCenterX = sunX, glintStrength = 1.0 } = {}) {
      for (const b of bands) {
        let d = `M -60 ${b.y}`;
        for (let x = 0; x <= 2040; x += 120) {
          const wy = b.y + Math.sin(x * b.freq + t * b.speed) * b.amp;
          d += ` Q ${x - 60} ${(wy - b.amp * 0.7).toFixed(1)} ${x} ${wy.toFixed(1)}`;
        }
        d += ` L 2040 ${b.y + 42} L -60 ${b.y + 42} Z`;
        b.p.setAttribute('d', d);
      }
      for (const s of sparkles) {
        const wobbleX = Math.sin(t * (2.4 + s.frac * 2.0) + s.phase) * (24 + s.frac * 32);
        const w = s.baseW * (0.78 + 0.25 * Math.sin(t * 3.8 + s.phase));
        s.r.setAttribute('x', (sunCenterX + wobbleX - w / 2).toFixed(1));
        s.r.setAttribute('width', w.toFixed(1));
        s.r.setAttribute('opacity', ((0.65 - s.frac * 0.35) * glintStrength).toFixed(3));
      }
    },
  };
}
