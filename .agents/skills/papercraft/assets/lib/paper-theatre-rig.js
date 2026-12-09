// papercraft / lib / paper-theatre-rig.js
// Watercolor Cut-Paper Theatre & Articulated Z-Relief Puppet Kit
// Distilled from 4 reference papercraft films (Rùa và Thỏ, 1747 Scorbut, Ếch Ngồi Đáy Giếng, Thầy Bói Xem Voi).
// Provides cold-pressed watercolor cardstock printing, multi-depth Z-stacked cut-paper puppets with swappable
// facial relief parts & articulated arms, stick-mounted signboards, title plaques, scalloped imagination clouds,
// comic spiral-paper brawl dust clouds, paper rain/ripples, and layered watercolor storybook sky backdrops.
import * as THREE from 'three';
import { paperMaterial } from './paperkit-3d.js';

const INK = '#2b1e14';
const CREAM = '#f6eedb';

export function mulberry32(seed) {
  let a = (seed >>> 0) || 1;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hexToRgb(hex) {
  const c = new THREE.Color(hex);
  return [Math.round(c.r * 255), Math.round(c.g * 255), Math.round(c.b * 255)];
}

/**
 * Paint authentic cold-pressed watercolor cardstock texture (organic pigment blotches, subtle dry-brush mottling,
 * warm cotton fibers & soft radial granulation — NEVER a flat sterile vector fill!).
 */
export function paintWatercolorWash(ctx, w, h, baseHex, seed = 7, { blotch = 0.16, fibers = 160, vignette = 0.14 } = {}) {
  const rng = mulberry32(seed);
  const [r, g, b] = hexToRgb(baseHex);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, w, h);

  // Soft organic watercolor pigment blooms (warm highlights + deeper pigment pools)
  const nBlooms = 26;
  for (let i = 0; i < nBlooms; i++) {
    const cx = rng() * w;
    const cy = rng() * h;
    const rad = (0.14 + rng() * 0.34) * Math.max(w, h);
    const bright = rng() > 0.45 ? 1 : -1;
    const delta = Math.round(28 * blotch * 5 * (0.4 + rng() * 0.6));
    const nr = Math.max(0, Math.min(255, r + bright * delta + (bright > 0 ? 6 : -4)));
    const ng = Math.max(0, Math.min(255, g + bright * delta));
    const nb = Math.max(0, Math.min(255, b + bright * delta - (bright > 0 ? 4 : -6)));
    const grd = ctx.createRadialGradient(cx, cy, rad * 0.05, cx, cy, rad);
    grd.addColorStop(0, `rgba(${nr},${ng},${nb},${(0.16 + rng() * 0.16).toFixed(3)})`);
    grd.addColorStop(0.65, `rgba(${nr},${ng},${nb},${(0.06 + rng() * 0.06).toFixed(3)})`);
    grd.addColorStop(1, `rgba(${nr},${ng},${nb},0)`);
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, w, h);
  }

  // Fine tactile cotton paper grain speckles + micro fibers
  for (let i = 0; i < fibers; i++) {
    const x = rng() * w;
    const y = rng() * h;
    const len = 3 + rng() * 14;
    const ang = rng() * Math.PI * 2;
    ctx.strokeStyle = rng() > 0.5 ? 'rgba(255,248,232,0.16)' : 'rgba(48,32,18,0.09)';
    ctx.lineWidth = 0.8 + rng() * 1.1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    ctx.stroke();
  }

  // Soft watercolor edge pooling (subtle pigment darkening near edges)
  if (vignette > 0) {
    const vg = ctx.createRadialGradient(w * 0.5, h * 0.46, Math.min(w, h) * 0.25, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, `rgba(42,26,12,${vignette.toFixed(3)})`);
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, w, h);
  }
}

/** Generate a closed oval/rounded-blob polygon in local units centered at (cx, cy). */
export function ovalPts(rx, ry, n = 28, cx = 0, cy = 0, wobble = 0, seed = 1) {
  const rng = mulberry32(seed);
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const w = 1 + (wobble ? (rng() * 2 - 1) * wobble : 0);
    pts.push([cx + Math.cos(a) * rx * w, cy + Math.sin(a) * ry * w]);
  }
  return pts;
}

/** Generate a smooth curved smile crescent polygon (warm joyful storybook grin curving up toward cheeks!). */
export function smileArcPts(w = 0.62, dip = 0.16, thick = 0.065, segs = 14) {
  const top = [];
  const bot = [];
  for (let i = 0; i <= segs; i++) {
    const u = (i / segs) * 2 - 1; // -1 .. +1
    const x = u * (w * 0.5);
    const y = (u * u - 1) * dip; // curves cleanly upward at both ends!
    const t = thick * (0.65 + 0.35 * (1 - u * u));
    top.push([x, y + t * 0.5]);
    bot.push([x, y - t * 0.5]);
  }
  return [...top, ...bot.reverse()];
}

/** Generate a smooth scalloped puffy bush polygon (organic Ref 1 hand-cut lobes, ZERO sharp low-poly edges!). */
export function scallopedBushPts(rx = 1.65, ry = 1.45, lobes = 7, seed = 1) {
  const rng = mulberry32(seed);
  const pts = [[-rx, 0]];
  const n = 54;
  for (let i = 0; i <= n; i++) {
    const a = Math.PI - (i / n) * Math.PI; // PI -> 0 (left to right over arch)
    const puff = 0.88 + 0.16 * Math.abs(Math.sin((i / n) * lobes * Math.PI)) + (rng() - 0.5) * 0.025;
    pts.push([Math.cos(a) * rx * puff, Math.max(0.02, Math.sin(a) * ry * puff)]);
  }
  pts.push([rx, 0]);
  return pts;
}

/** Generate a charming 5-petal curved paper flower silhouette on a leafy stem (100% non-self-intersecting CCW contour!). */
export function paperFlowerPts(petals = 5, headR = 0.44, stemH = 0.88) {
  const pts = [];
  // Right side of stem bottom -> right leaf -> stem top-right
  pts.push([0.075, 0], [0.075, stemH * 0.34], [0.36, stemH * 0.48], [0.34, stemH * 0.62], [0.075, stemH * 0.56], [0.075, stemH]);
  // Smooth 5-petal blossom strictly CCW around center (0, stemH + headR * 0.86)
  const cy = stemH + headR * 0.86;
  const n = 56;
  for (let i = 0; i <= n; i++) {
    const a = -Math.PI * 0.40 + (i / n) * (Math.PI * 1.80);
    const r = headR * (0.68 + 0.34 * Math.abs(Math.sin((a + Math.PI * 0.5) * petals * 0.5)));
    pts.push([Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  // Left side of stem top-left -> left leaf -> bottom-left
  pts.push([-0.075, stemH], [-0.075, stemH * 0.56], [-0.34, stemH * 0.62], [-0.36, stemH * 0.48], [-0.075, stemH * 0.34], [-0.075, 0]);
  return pts;
}

/**
 * Reusable lush Vietnamese watercolor bamboo cluster with segmented culms AND pointed lanceolate leaf fans!
 */
export function createWatercolorBamboo({ paper = null, stalks = 4, height = 5.4, seed = 400 } = {}) {
  const g = new THREE.Group();
  const rng = mulberry32(seed);
  for (let i = 0; i < stalks; i++) {
    const h = height * (0.78 + rng() * 0.36);
    const bx = (i - (stalks - 1) * 0.5) * 0.56;
    const tilt = (i - (stalks - 1) * 0.5) * 0.055;
    const stG = new THREE.Group();
    const stalk = makeCutoutMesh(roundedRectPts(0.24, h, 0.05, 0, h * 0.5), (ctx, { toPx, cw }) => {
      ctx.strokeStyle = '#33521e';
      ctx.lineWidth = 4.5;
      for (let ny = 0.85; ny < h; ny += 0.92) {
        const [, py] = toPx(0, ny);
        ctx.beginPath(); ctx.moveTo(0, py); ctx.lineTo(cw, py); ctx.stroke();
      }
    }, { paper, baseColor: i % 2 === 0 ? '#78a242' : '#658f36', thickness: 0.07, seed: seed + i, contactDark: 0.20 });
    stG.add(stalk);

    // Add lush curved bamboo leaf fans sprouting from upper nodes!
    for (let li = 0; li < 3; li++) {
      const ly = h * (0.46 + li * 0.22);
      const side = (li + i) % 2 === 0 ? 1 : -1;
      const leafPts = [[0, 0], [side * 0.42, 0.28], [side * 1.15, 0.34], [side * 0.68, 0.06], [side * 1.25, -0.14], [side * 0.54, -0.12], [0, -0.06]];
      const lm = makeCutoutMesh(leafPts, null, {
        paper, baseColor: li % 2 === 0 ? '#5c8a32' : '#7ba846', thickness: 0.045, seed: seed + 50 + i * 5 + li, inkWidth: 0.035,
      });
      lm.position.set(side * 0.08, ly, 0.06 + (li % 2) * 0.04);
      stG.add(lm);
    }
    stG.position.set(bx, 0, (i % 2) * 0.14);
    stG.rotation.z = tilt;
    g.add(stG);
  }
  return g;
}

/** Generate a rounded rectangle polygon in local units centered at (cx, cy). */
export function roundedRectPts(w, h, r = 0.2, cx = 0, cy = 0) {
  const hw = w / 2, hh = h / 2;
  const rr = Math.min(r, hw * 0.9, hh * 0.9);
  const pts = [];
  const corners = [
    [cx + hw - rr, cy + hh - rr, 0, Math.PI * 0.5],
    [cx - hw + rr, cy + hh - rr, Math.PI * 0.5, Math.PI],
    [cx - hw + rr, cy - hh + rr, Math.PI, Math.PI * 1.5],
    [cx + hw - rr, cy - hh + rr, Math.PI * 1.5, Math.PI * 2],
  ];
  for (const [ox, oy, a0, a1] of corners) {
    for (let i = 0; i <= 5; i++) {
      const a = a0 + (i / 5) * (a1 - a0);
      pts.push([ox + Math.cos(a) * rr, oy + Math.sin(a) * rr]);
    }
  }
  return pts;
}

/**
 * Build a true 3D extruded watercolor cut-paper relief mesh from a closed 2D outline `pts` ([[x,y], ...]).
 * Automatically paints cold-pressed watercolor base + custom artwork + thin pale-cream cut edge + crisp sepia ink rim!
 * Returns a THREE.Mesh standing in XY plane facing +Z, casting and receiving soft warm shadows.
 */
export function makeCutoutMesh(pts, paintFn, {
  paper = null,
  baseColor = '#f4ead4',
  thickness = 0.08,
  pxPerUnit = 96,
  seed = 7,
  inkColor = INK,
  inkWidth = 0.055,
  creamLip = true,
  edgeColor = null,
  castShadow = true,
  receiveShadow = true,
  contactDark = 0.0,
} = {}) {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const [x, y] of pts) {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  const spanX = Math.max(0.05, maxX - minX);
  const spanY = Math.max(0.05, maxY - minY);
  const pad = Math.max(0.04, inkWidth * 1.4);
  const bx0 = minX - pad, by0 = minY - pad;
  const bw = spanX + pad * 2, bh = spanY + pad * 2;

  const cw = Math.max(64, Math.min(1024, Math.round(bw * pxPerUnit)));
  const ch = Math.max(64, Math.min(1024, Math.round(bh * pxPerUnit)));
  const canvas = document.createElement('canvas');
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext('2d');

  // Map local world (x, y) to canvas pixels (y-up -> canvas y-down)
  const toPx = (x, y) => [((x - bx0) / bw) * cw, (1 - (y - by0) / bh) * ch];
  const traceOutline = () => {
    ctx.beginPath();
    pts.forEach(([x, y], i) => {
      const [px, py] = toPx(x, y);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
  };

  // Paint watercolor base + custom illustration cleanly inside silhouette
  ctx.save();
  traceOutline();
  ctx.clip();
  paintWatercolorWash(ctx, cw, ch, baseColor, seed);
  if (paintFn) {
    paintFn(ctx, { toPx, cw, ch, bw, bh, minX, maxX, minY, maxY, spanX, spanY, pxPerUnit: cw / bw });
  }
  if (contactDark > 0) {
    const cg = ctx.createLinearGradient(0, ch, 0, ch * 0.72);
    cg.addColorStop(0, `rgba(42,24,10,${contactDark.toFixed(3)})`);
    cg.addColorStop(1, 'rgba(42,24,10,0)');
    ctx.fillStyle = cg;
    ctx.fillRect(0, ch * 0.7, cw, ch * 0.3);
  }
  // Signature Reference Craft: subtle pale raw-cardstock inner cut lip + crisp warm dark-sepia contour!
  if (creamLip && inkWidth > 0) {
    traceOutline();
    ctx.strokeStyle = 'rgba(255,248,232,0.58)';
    ctx.lineWidth = Math.max(2.2, (inkWidth * 1.85) * (cw / bw));
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
  if (inkWidth > 0) {
    traceOutline();
    ctx.strokeStyle = inkColor;
    ctx.lineWidth = Math.max(1.8, (inkWidth * 1.05) * (cw / bw));
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  // Build 3D extruded cardstock geometry with exact normalized UVs matching (bx0..bx0+bw, by0..by0+bh)
  const shape = new THREE.Shape();
  pts.forEach(([x, y], i) => (i === 0 ? shape.moveTo(x, y) : shape.lineTo(x, y)));
  shape.closePath();

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: false,
    curveSegments: 8,
  });
  // Normalize front/back face UVs to [0..1] over canvas bounds
  const pos = geom.attributes.position;
  const uv = geom.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i), py = pos.getY(i);
    uv.setXY(i, (px - bx0) / bw, (py - by0) / bh);
  }
  uv.needsUpdate = true;

  const frontMat = paperMaterial({
    color: '#ffffff',
    map: tex,
    normalMap: paper?.normalMap || null,
    normalScale: 0.36,
  });
  const sideCol = edgeColor || new THREE.Color(baseColor).lerp(new THREE.Color('#2b1e14'), 0.42).getStyle();
  const sideMat = paperMaterial({
    color: sideCol,
    normalMap: paper?.normalMap || null,
    normalScale: 0.25,
  });

  const mesh = new THREE.Mesh(geom, [frontMat, sideMat]);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = receiveShadow;
  return mesh;
}

/**
 * Create a spring-hinged group that folds upright cleanly from flat (rotation.x = -PI/2 -> 0)
 * with classic papercraft 12% overshoot & 2-cycle damped quiver!
 */
export function makePopHinge(child, { startFlat = true } = {}) {
  const g = new THREE.Group();
  g.add(child);
  g.rotation.x = startFlat ? -Math.PI * 0.5 : 0;
  return {
    group: g,
    setOpenAt(t, tOpen, dur = 0.72) {
      if (t < tOpen) {
        g.rotation.x = -Math.PI * 0.5;
        g.visible = false;
        return;
      }
      g.visible = true;
      const dt = t - tOpen;
      if (dt >= dur * 1.4) {
        g.rotation.x = 0;
        return;
      }
      const u = Math.min(1, dt / dur);
      const spring = 1 - Math.exp(-6.2 * u) * Math.cos(u * Math.PI * 2.5);
      g.rotation.x = -Math.PI * 0.5 * (1 - spring);
    },
  };
}

/**
 * Create an articulated, multi-layer Z-relief Storybook Paper Puppet (Ref 1/3/4 craft!)
 * Species presets: 'toad' (Cóc), 'crab' (Cua Đỏ), 'bee' (Ong Vàng), 'bear' (Gấu Nâu), 'thunder_god' (Thiên Lôi)
 * Every character has:
 *  - Separate watercolor cardstock body + raised belly/outfit relief plate
 *  - Pivoting head with Z-stacked eyes, movable upper eyelids, rosy oval cheeks, furrowed brows & swappable mouths
 *  - Shoulder-hinged articulated left & right arms (gesture, point, wave, cheer, drum!)
 *  - Live RMS lip-sync (`update(t, { expr, pose, mouth, walk, facing })`) — ONLY active speaker opens mouth!
 */
export function createStorybookPuppet(species, { paper = null, scale = 1.0, seed = 11 } = {}) {
  const root = new THREE.Group();
  const bodyWrap = new THREE.Group();
  root.add(bodyWrap);
  bodyWrap.scale.setScalar(scale);

  const pal = {
    toad:        { body: '#6e9b3a', belly: '#e4e0a8', accent: '#c9873c', cheek: '#e68c82', brow: '#2d4518', arm: '#628d32', hasCrown: false },
    crab:        { body: '#d85538', belly: '#f4c794', accent: '#b83c24', cheek: '#f29e8a', brow: '#5c190c', arm: '#d85538', isCrab: true },
    bee:         { body: '#eab338', belly: '#3a2b1c', accent: '#fdf7e3', cheek: '#ef9a8a', brow: '#2b1e14', arm: '#3a2b1c', isBee: true },
    bear:        { body: '#8c5a36', belly: '#d8b48c', accent: '#6b4225', cheek: '#d88272', brow: '#3a2110', arm: '#7d4f2e', isBear: true },
    thunder_god: { body: '#39557a', belly: '#d99e36', accent: '#b83a2c', cheek: '#e8a288', brow: '#1a2232', arm: '#39557a', isGod: true },
  }[species] || { body: '#6e9b3a', belly: '#e4e0a8', accent: '#c9873c', cheek: '#e68c82', brow: '#2d4518', arm: '#628d32' };

  // 1. Feet / Legs (waddle or hop cleanly!)
  const legL = new THREE.Group();
  const legR = new THREE.Group();
  if (!pal.isBee) {
    const legPts = pal.isBear ? ovalPts(0.36, 0.42, 18, 0, 0.36) : ovalPts(0.32, 0.24, 18, 0, 0.22);
    const lMesh = makeCutoutMesh(legPts, null, { paper, baseColor: pal.accent, thickness: 0.08, seed: seed + 1, contactDark: 0.22 });
    const rMesh = makeCutoutMesh(legPts, null, { paper, baseColor: pal.accent, thickness: 0.08, seed: seed + 2, contactDark: 0.22 });
    legL.position.set(pal.isBear ? -0.52 : -0.45, 0, -0.02);
    legR.position.set(pal.isBear ? 0.52 : 0.45, 0, -0.02);
    legL.add(lMesh);
    legR.add(rMesh);
    bodyWrap.add(legL, legR);
  }

  // 2. Torso Base Layer (z = 0) + Stacked Belly/Armor Relief Layer (z = +0.085)
  const torsoPts = pal.isCrab
    ? ovalPts(0.95, 0.68, 28, 0, 0.95)
    : pal.isBee
      ? ovalPts(0.68, 0.82, 28, 0, 1.45)
      : pal.isBear
        ? ovalPts(1.05, 1.18, 30, 0, 1.55)
        : pal.isGod
          ? roundedRectPts(1.65, 1.85, 0.42, 0, 1.42)
          : ovalPts(0.88, 0.85, 28, 0, 1.05);

  const torsoMesh = makeCutoutMesh(torsoPts, (ctx, { toPx, cw, ch }) => {
    if (pal.isBee) {
      // Bold painted watercolor stripes across bee abdomen!
      ctx.fillStyle = '#332418';
      for (const sy of [1.12, 1.48, 1.84]) {
        const [, py] = toPx(0, sy);
        ctx.fillRect(0, py - ch * 0.07, cw, ch * 0.14);
      }
    } else if (pal.isGod) {
      // Cloud-patterned imperial armor trim + belt
      const [, pyB] = toPx(0, 1.15);
      ctx.fillStyle = '#c83b2b';
      ctx.fillRect(0, pyB - ch * 0.07, cw, ch * 0.14);
      const [cx, cy] = toPx(0, 1.15);
      ctx.fillStyle = '#eab742';
      ctx.beginPath(); ctx.arc(cx, cy, cw * 0.09, 0, Math.PI * 2); ctx.fill();
    } else if (species === 'toad') {
      // Organic watercolor moss spots on toad back
      ctx.fillStyle = 'rgba(45,78,24,0.28)';
      for (const [sx, sy, sr] of [[-0.42, 1.25, 0.14], [0.46, 1.18, 0.16], [-0.36, 0.72, 0.12], [0.4, 0.75, 0.13]]) {
        const [px, py] = toPx(sx, sy);
        ctx.beginPath(); ctx.arc(px, py, sr * (cw / 2), 0, Math.PI * 2); ctx.fill();
      }
    }
  }, { paper, baseColor: pal.body, thickness: 0.09, seed: seed + 3, contactDark: 0.16 });
  bodyWrap.add(torsoMesh);

  if (!pal.isBee) {
    const bellyPts = pal.isBear
      ? ovalPts(0.62, 0.78, 24, 0, 1.46)
      : pal.isGod
        ? roundedRectPts(0.92, 0.96, 0.24, 0, 1.72)
        : ovalPts(0.54, 0.56, 24, 0, 0.96);
    const bellyMesh = makeCutoutMesh(bellyPts, null, {
      paper, baseColor: pal.belly, thickness: 0.055, seed: seed + 4, inkWidth: 0.04,
    });
    bellyMesh.position.z = 0.088;
    bodyWrap.add(bellyMesh);
  }

  // Bee translucent-matte fluttering paper wings behind body
  let wingL = null, wingR = null;
  if (pal.isBee) {
    const wPts = ovalPts(0.68, 0.34, 20, 0.52, 0);
    wingL = new THREE.Group();
    wingR = new THREE.Group();
    const wmL = makeCutoutMesh(wPts, null, { paper, baseColor: '#f7f3e3', thickness: 0.04, seed: seed + 5, inkWidth: 0.04 });
    const wmR = makeCutoutMesh(wPts, null, { paper, baseColor: '#f7f3e3', thickness: 0.04, seed: seed + 6, inkWidth: 0.04 });
    wmL.scale.x = -1;
    wingL.position.set(-0.28, 1.85, -0.06);
    wingR.position.set(0.28, 1.85, -0.06);
    wingL.add(wmL);
    wingR.add(wmR);
    bodyWrap.add(wingL, wingR);
  }

  // 3. Articulated Shoulder-Hinged Arms / Claws (z = +0.09)
  const armL = new THREE.Group();
  const armR = new THREE.Group();
  const armPivotY = pal.isBear ? 2.15 : pal.isGod ? 2.02 : pal.isCrab ? 1.25 : 1.42;
  const armOffX = pal.isBear ? 0.92 : pal.isGod ? 0.78 : pal.isCrab ? 0.82 : 0.72;
  armL.position.set(-armOffX, armPivotY, 0.09);
  armR.position.set(armOffX, armPivotY, 0.09);

  const armPts = pal.isCrab
    ? [[0, -0.14], [0.55, 0.08], [0.95, 0.42], [0.68, 0.52], [0.56, 0.25], [0.46, 0.58], [0.22, 0.36], [0, 0.14]]
    : roundedRectPts(0.95, 0.34, 0.15, 0.42, 0);
  const aMeshR = makeCutoutMesh(armPts, null, { paper, baseColor: pal.arm, thickness: 0.06, seed: seed + 7, inkWidth: 0.045 });
  const aMeshL = makeCutoutMesh(armPts.map(([x, y]) => [-x, y]), null, { paper, baseColor: pal.arm, thickness: 0.06, seed: seed + 8, inkWidth: 0.045 });
  armL.add(aMeshL);
  armR.add(aMeshR);
  bodyWrap.add(armL, armR);

  // Optional handheld lightning hammer prop for Heaven Thunder God!
  if (pal.isGod) {
    const hammerPts = [[-0.08, 0], [0.08, 0], [0.08, 1.15], [0.52, 1.15], [0.52, 1.65], [-0.52, 1.65], [-0.52, 1.15], [-0.08, 1.15]];
    const hMesh = makeCutoutMesh(hammerPts, null, { paper, baseColor: '#eab338', thickness: 0.07, seed: seed + 19, inkWidth: 0.045 });
    hMesh.position.set(0.82, 0.02, 0.07);
    hMesh.rotation.z = -0.35;
    armR.add(hMesh);
  }

  // 4. Separate Pivoting Head Group with TRUE Z-Stacked Facial Relief Parts!
  const headG = new THREE.Group();
  const headY = pal.isBear ? 2.95 : pal.isGod ? 2.86 : pal.isBee ? 2.48 : pal.isCrab ? 1.56 : 2.02;
  headG.position.set(0, headY, 0.11);
  bodyWrap.add(headG);

  const headRx = pal.isBear ? 0.88 : pal.isGod ? 0.78 : pal.isBee ? 0.62 : pal.isCrab ? 0.66 : 0.88;
  const headRy = pal.isBear ? 0.78 : pal.isGod ? 0.76 : pal.isBee ? 0.56 : pal.isCrab ? 0.42 : 0.62;
  const headBaseCol = pal.isGod ? '#f2d3b3' : pal.body;

  // Bear round ears / Bee antennae / Thunder God golden crown-helmet behind head
  if (pal.isBear) {
    for (const sx of [-1, 1]) {
      const ear = makeCutoutMesh(ovalPts(0.28, 0.28, 16, 0, 0), null, { paper, baseColor: pal.accent, thickness: 0.06, seed: seed + 9 });
      ear.position.set(sx * 0.68, 0.62, -0.04);
      headG.add(ear);
    }
  } else if (pal.isBee) {
    for (const sx of [-1, 1]) {
      const ant = makeCutoutMesh([[-0.04, 0], [0.04, 0], [sx * 0.22, 0.48], [sx * 0.14, 0.52]], null, { paper, baseColor: '#2b1e14', thickness: 0.04, seed: seed + 9 });
      ant.position.set(sx * 0.22, 0.46, -0.02);
      headG.add(ant);
    }
  } else if (pal.isGod) {
    const crownPts = [[-0.68, 0], [-0.76, 0.58], [-0.3, 0.34], [0, 0.78], [0.3, 0.34], [0.76, 0.58], [0.68, 0]];
    const cr = makeCutoutMesh(crownPts, (ctx, { toPx, cw }) => {
      const [cx, cy] = toPx(0, 0.32);
      ctx.fillStyle = '#d93829';
      ctx.beginPath(); ctx.arc(cx, cy, cw * 0.11, 0, Math.PI * 2); ctx.fill();
    }, { paper, baseColor: '#eab738', thickness: 0.065, seed: seed + 10 });
    cr.position.set(0, 0.56, 0.04);
    headG.add(cr);
  }

  // Head main cutout (skip extra head oval for crab whose eyes sit on stalks above shell)
  if (!pal.isCrab) {
    const hPts = ovalPts(headRx, headRy, 28, 0, 0);
    const hMesh = makeCutoutMesh(hPts, (ctx, { toPx, cw }) => {
      if (pal.isBear) {
        // Raised snout watercolor highlight
        const [sx, sy] = toPx(0, -0.14);
        ctx.fillStyle = '#e6c8a4';
        ctx.beginPath(); ctx.ellipse(sx, sy, cw * 0.24, cw * 0.17, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#2b1e14';
        ctx.beginPath(); ctx.ellipse(sx, sy - cw * 0.06, cw * 0.09, cw * 0.06, 0, 0, Math.PI * 2); ctx.fill();
      } else if (species === 'toad') {
        // Two cute tiny nostril dots
        ctx.fillStyle = '#264212';
        for (const nx of [-0.1, 0.1]) {
          const [px, py] = toPx(nx, 0.02);
          ctx.beginPath(); ctx.arc(px, py, cw * 0.018, 0, Math.PI * 2); ctx.fill();
        }
      }
    }, { paper, baseColor: headBaseCol, thickness: 0.085, seed: seed + 11, inkWidth: 0.05 });
    headG.add(hMesh);
  }

  // Z-STACKED EYES + MOVABLE UPPER EYELIDS (Ref 3 Frog signature!)
  const eyeY = pal.isCrab ? 0.22 : (species === 'toad' ? 0.42 : 0.18);
  const eyeX = pal.isCrab ? 0.36 : (species === 'toad' ? 0.44 : 0.30);
  const eyeR = species === 'toad' ? 0.26 : pal.isCrab ? 0.20 : 0.18;
  const eyesNormalG = new THREE.Group();
  const eyesDizzyG = new THREE.Group();
  const eyelids = [];
  const brows = [];

  for (const sx of [-1, 1]) {
    // White sclera disc (z = +0.09) + golden-black pupil disc (z = +0.135)
    const sclera = makeCutoutMesh(ovalPts(eyeR, eyeR * 1.04, 20), (ctx, { toPx, cw }) => {
      const [cx, cy] = toPx(0, 0);
      ctx.fillStyle = '#e5a828';
      ctx.beginPath(); ctx.arc(cx, cy, cw * 0.29, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#181412';
      ctx.beginPath(); ctx.arc(cx, cy, cw * 0.22, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff9eb';
      ctx.beginPath(); ctx.arc(cx + cw * 0.08, cy - cw * 0.09, cw * 0.075, 0, Math.PI * 2); ctx.fill();
    }, { paper, baseColor: '#fbf7eb', thickness: 0.05, seed: seed + 12 + sx, inkWidth: 0.04 });
    sclera.position.set(sx * eyeX, eyeY, 0.09);
    eyesNormalG.add(sclera);

    // Movable cardstock eyelid covering top of eye ONLY when blinking or smug (hidden cleanly when wide open!)
    const lid = makeCutoutMesh(ovalPts(eyeR * 1.05, eyeR * 0.62, 16, 0, eyeR * 0.35), null, {
      paper, baseColor: headBaseCol, thickness: 0.045, seed: seed + 14 + sx, inkWidth: 0.035,
    });
    lid.position.set(sx * eyeX, eyeY + eyeR * 0.18, 0.145);
    lid.visible = false;
    eyesNormalG.add(lid);
    eyelids.push(lid);

    // Separate raised brow cutout for anger/curiosity (gracefully curved!)
    const brow = makeCutoutMesh(roundedRectPts(eyeR * 1.65, 0.085, 0.04, 0, 0), null, {
      paper, baseColor: pal.brow, thickness: 0.04, seed: seed + 16 + sx, inkWidth: 0.02,
    });
    brow.position.set(sx * eyeX, eyeY + eyeR + 0.13, 0.16);
    if (pal.isCrab) brow.visible = false;
    headG.add(brow);
    brows.push({ mesh: brow, sx, baseY: eyeY + eyeR + 0.13 });

    // Dizzy "X" eye card (Ref 3 flattened frog!)
    const xEye = makeCutoutMesh(ovalPts(eyeR, eyeR, 18), (ctx, { cw, ch }) => {
      ctx.strokeStyle = INK;
      ctx.lineWidth = cw * 0.12;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cw * 0.28, ch * 0.28); ctx.lineTo(cw * 0.72, ch * 0.72);
      ctx.moveTo(cw * 0.72, ch * 0.28); ctx.lineTo(cw * 0.28, ch * 0.72);
      ctx.stroke();
    }, { paper, baseColor: '#fbf7eb', thickness: 0.05, seed: seed + 18 + sx, inkWidth: 0.04 });
    xEye.position.set(sx * eyeX, eyeY, 0.095);
    eyesDizzyG.add(xEye);
  }
  eyesDizzyG.visible = false;
  headG.add(eyesNormalG, eyesDizzyG);

  // Z-STACKED ROSY OVAL CHEEKS (Ref 1/3/4 signature!)
  if (!pal.isCrab) {
    for (const sx of [-1, 1]) {
      const ck = makeCutoutMesh(ovalPts(0.18, 0.11, 16), null, {
        paper, baseColor: pal.cheek, thickness: 0.035, seed: seed + 21 + sx, inkWidth: 0.025,
      });
      ck.position.set(sx * (headRx * 0.62), -0.10, 0.095);
      headG.add(ck);
    }
  }

  // Z-STACKED SWAPPABLE MOUTHS (Warm Curved Storybook Smile, Open Red O for active speaking/shock, Curved Frown!)
  const mouthY = pal.isCrab ? -0.10 : (species === 'toad' ? -0.14 : -0.22);
  const smileW = species === 'toad' ? 0.88 : (pal.isBear ? 0.56 : 0.52);
  const smileDip = species === 'toad' ? 0.18 : 0.12;
  const mouthSmile = makeCutoutMesh(smileArcPts(smileW, smileDip, 0.062, 16), null, {
    paper, baseColor: '#2b1e14', thickness: 0.032, seed: seed + 25, inkWidth: 0.014, creamLip: false,
  });
  mouthSmile.position.set(0, mouthY, 0.098);

  const mouthTalkO = makeCutoutMesh(ovalPts(0.20, 0.23, 20), (ctx, { toPx, cw }) => {
    const [cx, cy] = toPx(0, -0.06);
    ctx.fillStyle = '#cf5248';
    ctx.beginPath(); ctx.ellipse(cx, cy, cw * 0.26, cw * 0.18, 0, 0, Math.PI * 2); ctx.fill();
  }, { paper, baseColor: '#781d1a', thickness: 0.05, seed: seed + 26, inkWidth: 0.04 });
  mouthTalkO.position.set(0, mouthY - 0.04, 0.098);
  mouthTalkO.visible = false;

  const mouthFrown = makeCutoutMesh(smileArcPts(smileW * 0.78, -0.14, 0.062, 14), null, {
    paper, baseColor: '#2b1e14', thickness: 0.032, seed: seed + 27, inkWidth: 0.014, creamLip: false,
  });
  mouthFrown.position.set(0, mouthY - 0.12, 0.096);
  mouthFrown.visible = false;

  headG.add(mouthSmile, mouthTalkO, mouthFrown);

  // Optional golden crown pop-in slot on top of head
  let crownMesh = null;
  if (species === 'toad') {
    const cPts = [[-0.36, 0], [-0.42, 0.36], [-0.16, 0.20], [0, 0.46], [0.16, 0.20], [0.42, 0.36], [0.36, 0]];
    crownMesh = makeCutoutMesh(cPts, (ctx, { toPx, cw }) => {
      const [cx, cy] = toPx(0, 0.16);
      ctx.fillStyle = '#d93a2b';
      ctx.beginPath(); ctx.arc(cx, cy, cw * 0.10, 0, Math.PI * 2); ctx.fill();
    }, { paper, baseColor: '#f0be3c', thickness: 0.055, seed: seed + 30 });
    crownMesh.position.set(0, 0.62, 0.05);
    crownMesh.visible = false;
    headG.add(crownMesh);
  }

  return {
    root,
    bodyWrap,
    headG,
    armL,
    armR,
    crownMesh,
    update(t, { expr = 'calm', pose = 'idle', mouth = 0, walk = 0, facing = 1, hopAmp = 0.28, crown = false } = {}) {
      // Smooth facing yaw (never edge-on knife sliver: turn gently +/- 22 deg)
      bodyWrap.rotation.y = facing < 0 ? -0.32 : (facing > 0 ? 0.22 : 0);
      if (crownMesh) crownMesh.visible = Boolean(crown);

      // Walk hop / waddle physics
      if (walk > 0.01) {
        const wFreq = species === 'toad' ? 9.5 : 7.5;
        const bounce = Math.abs(Math.sin(t * wFreq)) * hopAmp * walk;
        bodyWrap.position.y = bounce;
        bodyWrap.rotation.z = Math.sin(t * wFreq) * 0.09 * walk;
        legL.rotation.z = Math.sin(t * wFreq) * 0.35 * walk;
        legR.rotation.z = -Math.sin(t * wFreq) * 0.35 * walk;
      } else {
        bodyWrap.position.y = pal.isBee ? (0.45 + Math.sin(t * 5.8) * 0.24) : (mouth > 0.15 ? Math.abs(Math.sin(t * 10)) * 0.08 : 0);
        bodyWrap.rotation.z = Math.sin(t * 1.9 + seed) * 0.028;
        legL.rotation.z = 0;
        legR.rotation.z = 0;
      }

      if (wingL && wingR) {
        const fl = Math.sin(t * 36) * 0.45;
        wingL.rotation.z = 0.2 + fl;
        wingR.rotation.z = -0.2 - fl;
      }

      // Expressive head bob/tilt/shake
      headG.rotation.z = expr === 'anger'
        ? Math.sin(t * 28) * 0.06
        : Math.sin(t * (mouth > 0.15 ? 8.5 : 1.8) + seed) * (mouth > 0.15 ? 0.08 : 0.035);

      // Articulated shoulder-hinged arm gestures!
      const talkW = mouth > 0.12 ? Math.sin(t * 12) * 0.35 : 0;
      if (pose === 'cheer') {
        armL.rotation.z = -0.85 + Math.sin(t * 11) * 0.25;
        armR.rotation.z = 0.85 - Math.sin(t * 11) * 0.25;
      } else if (pose === 'point') {
        armL.rotation.z = 0.35;
        armR.rotation.z = 0.22 + Math.sin(t * 9) * 0.18;
      } else if (pose === 'argue') {
        armL.rotation.z = -0.45 + Math.sin(t * 15) * 0.35;
        armR.rotation.z = 0.45 + Math.cos(t * 15) * 0.35;
      } else if (pose === 'drum') {
        armL.rotation.z = -0.2 + Math.sin(t * 18) * 0.55;
        armR.rotation.z = 0.2 - Math.sin(t * 18) * 0.55;
      } else if (pose === 'wave') {
        armL.rotation.z = 0.45;
        armR.rotation.z = 0.95 + Math.sin(t * 12) * 0.32;
      } else {
        armL.rotation.z = 0.52 - talkW * 0.6;
        armR.rotation.z = -0.52 + talkW * 0.8;
      }

      // Natural blinking + expression eyelids/brows
      const blinkCycle = (t + (seed * 0.37)) % 3.7;
      const isBlink = blinkCycle > 3.55 && blinkCycle < 3.67;
      eyesNormalG.visible = expr !== 'dizzy';
      eyesDizzyG.visible = expr === 'dizzy';

      for (const lid of eyelids) {
        if (isBlink) { lid.visible = true; lid.scale.y = 1.65; }
        else if (expr === 'smug') { lid.visible = true; lid.scale.y = 0.85; }
        else { lid.visible = false; }
      }
      for (const b of brows) {
        if (expr === 'anger') {
          b.mesh.rotation.z = -b.sx * 0.36;
          b.mesh.position.y = b.baseY - 0.06;
        } else if (expr === 'shock') {
          b.mesh.rotation.z = b.sx * 0.18;
          b.mesh.position.y = b.baseY + 0.08;
        } else {
          b.mesh.rotation.z = b.sx * 0.08;
          b.mesh.position.y = b.baseY;
        }
      }

      // STRICT SPEAKER-LOCKED LIP-SYNC (mouth > 0.14 ONLY when this character is speaking!)
      if (mouth > 0.14 || expr === 'shock') {
        mouthSmile.visible = false;
        mouthFrown.visible = false;
        mouthTalkO.visible = true;
        const sy = expr === 'shock' ? 1.15 : (0.55 + Math.min(1, mouth) * 0.72);
        mouthTalkO.scale.set(0.85 + Math.min(1, mouth) * 0.25, sy, 1);
      } else if (expr === 'anger' || expr === 'sad') {
        mouthSmile.visible = false;
        mouthTalkO.visible = false;
        mouthFrown.visible = true;
      } else {
        mouthFrown.visible = false;
        mouthTalkO.visible = false;
        mouthSmile.visible = true;
      }
    },
  };
}

/** Ref 1 Signature: Rounded cream watercolor cardstock title plaque dropping cleanly at opening! */
export function createTitlePlaque(title, subtitle = '', { paper = null, width = 7.4, height = 2.4 } = {}) {
  const pts = roundedRectPts(width, height, 0.24, 0, 0);
  const mesh = makeCutoutMesh(pts, (ctx, { cw, ch }) => {
    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `900 ${Math.round(ch * 0.34)}px "Be Vietnam Pro", "Segoe UI", sans-serif`;
    ctx.fillText(title, cw * 0.5, subtitle ? ch * 0.40 : ch * 0.52);
    if (subtitle) {
      ctx.fillStyle = '#6b4f36';
      ctx.font = `700 ${Math.round(ch * 0.17)}px "Be Vietnam Pro", "Segoe UI", sans-serif`;
      ctx.fillText(subtitle, cw * 0.5, ch * 0.73);
    }
  }, { paper, baseColor: '#f8f1df', thickness: 0.09, pxPerUnit: 110, seed: 41, inkWidth: 0.065 });
  return mesh;
}

/** Ref 2 Signature: Wooden-stick mounted pop-up paper signboard rising straight out of the diorama! */
export function createStickSignboard(text, { paper = null, bgColor = '#f2d04e', textColor = INK, width = 5.4, height = 1.45, stickHeight = 3.2 } = {}) {
  const g = new THREE.Group();
  const stick = makeCutoutMesh(roundedRectPts(0.22, stickHeight, 0.05, 0, stickHeight * 0.5), null, {
    paper, baseColor: '#7a4f2b', thickness: 0.08, seed: 42, inkWidth: 0.035,
  });
  const board = makeCutoutMesh(roundedRectPts(width, height, 0.16, 0, 0), (ctx, { cw, ch }) => {
    ctx.fillStyle = textColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    let fs = Math.round(ch * 0.46);
    ctx.font = `900 ${fs}px "Be Vietnam Pro", "Segoe UI", sans-serif`;
    while (ctx.measureText(text).width > cw * 0.86 && fs > 14) {
      fs -= 2;
      ctx.font = `900 ${fs}px "Be Vietnam Pro", "Segoe UI", sans-serif`;
    }
    ctx.fillText(text, cw * 0.5, ch * 0.52);
  }, { paper, baseColor: bgColor, thickness: 0.09, pxPerUnit: 115, seed: 43, inkWidth: 0.06 });
  board.position.set(0, stickHeight + height * 0.42, 0.06);
  g.add(stick, board);
  return g;
}

/** Ref 4 Signature: Scalloped watercolor imagination cloud medallion popping up behind a character! */
export function createImaginationCloud(drawIconFn, { paper = null, tint = '#dceaf7', radius = 1.85, seed = 55 } = {}) {
  const pts = [];
  const lobes = 10;
  const n = 60;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const r = radius * (0.86 + 0.16 * Math.abs(Math.sin(a * lobes * 0.5)));
    pts.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  const mesh = makeCutoutMesh(pts, (ctx, env) => {
    if (drawIconFn) drawIconFn(ctx, env);
  }, { paper, baseColor: tint, thickness: 0.08, pxPerUnit: 105, seed, inkWidth: 0.055 });
  return mesh;
}

/** Ref 4 Signature: Layered spinning cream-watercolor spiral paper brawl dust cloud + popping stars! */
export function createComicDustCloud({ paper = null, seed = 77 } = {}) {
  const g = new THREE.Group();
  const puffs = [];
  const stars = [];
  const rng = mulberry32(seed);

  for (let i = 0; i < 9; i++) {
    const r = 0.85 + rng() * 0.72;
    const pts = [];
    for (let k = 0; k < 36; k++) {
      const a = (k / 36) * Math.PI * 2;
      const rr = r * (0.85 + 0.18 * Math.abs(Math.sin(a * 4)));
      pts.push([Math.cos(a) * rr, Math.sin(a) * rr]);
    }
    const pm = makeCutoutMesh(pts, (ctx, { cw, ch }) => {
      // Spiral comic paper swirl printed inside puff!
      ctx.strokeStyle = 'rgba(130,96,62,0.42)';
      ctx.lineWidth = cw * 0.032;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let t = 0; t < 30; t++) {
        const ang = t * 0.42;
        const rad = (t / 30) * cw * 0.30;
        const px = cw * 0.5 + Math.cos(ang) * rad;
        const py = ch * 0.5 + Math.sin(ang) * rad;
        if (t === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }, { paper, baseColor: '#f3ebd4', thickness: 0.075, seed: seed + i, inkWidth: 0.05 });
    const ang = (i / 9) * Math.PI * 2;
    const rad = i === 0 ? 0 : 1.15 + rng() * 0.85;
    pm.position.set(Math.cos(ang) * rad, 1.3 + Math.sin(ang) * rad * 0.65, (i % 3) * 0.14);
    g.add(pm);
    puffs.push({ mesh: pm, bx: pm.position.x, by: pm.position.y, spd: (i % 2 ? 1 : -1) * (2.6 + rng() * 2.2), ph: rng() * 6.28 });
  }

  // Popping yellow & crimson comic paper stars!
  const starPts = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI * 0.5 + (i / 10) * Math.PI * 2;
    const r = i % 2 === 0 ? 0.42 : 0.18;
    starPts.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  for (let i = 0; i < 5; i++) {
    const sm = makeCutoutMesh(starPts, null, {
      paper, baseColor: i % 2 === 0 ? '#f4cb42' : '#df523c', thickness: 0.06, seed: seed + 30 + i, inkWidth: 0.04,
    });
    g.add(sm);
    stars.push({ mesh: sm, ang: (i / 5) * Math.PI * 2 + 0.4, ph: i * 1.1 });
  }

  g.visible = false;
  return {
    group: g,
    update(t, t0, t1) {
      if (t < t0 || t > t1) { g.visible = false; return; }
      g.visible = true;
      const enter = Math.min(1, (t - t0) / 0.25);
      const exit = Math.min(1, (t1 - t) / 0.30);
      const sc = Math.min(enter, exit);
      g.scale.setScalar(0.2 + 0.8 * sc);
      for (const p of puffs) {
        p.mesh.rotation.z = t * p.spd;
        p.mesh.position.x = p.bx + Math.cos(t * 7 + p.ph) * 0.24;
        p.mesh.position.y = p.by + Math.sin(t * 8 + p.ph) * 0.20;
      }
      for (const s of stars) {
        const cyc = ((t * 2.4 + s.ph) % 1);
        const rad = 1.4 + cyc * 1.8;
        s.mesh.position.set(Math.cos(s.ang + t * 1.2) * rad, 1.5 + Math.sin(s.ang + t * 1.2) * rad * 0.72, 0.55);
        s.mesh.rotation.z = t * 5.2;
        s.mesh.scale.setScalar(Math.sin(cyc * Math.PI) * 1.15);
      }
    },
  };
}

/** Ref 3 Signature: Falling cut-paper rain streaks + expanding concentric paper water ripples! */
export function createPaperRainSystem({ x0 = -24, x1 = 36, z0 = -10, z1 = 10, height = 22, count = 130 } = {}) {
  const g = new THREE.Group();
  const rng = mulberry32(909);
  const geo = new THREE.PlaneGeometry(0.036, 0.84);
  const mat = new THREE.MeshBasicMaterial({ color: '#eef7fc', transparent: true, opacity: 0.78, side: THREE.DoubleSide });
  const drops = [];
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(geo, mat);
    const x = x0 + rng() * (x1 - x0);
    const z = z0 + rng() * (z1 - z0);
    const y0 = rng() * height;
    const spd = 16 + rng() * 9;
    m.position.set(x, y0, z);
    m.rotation.z = -0.10;
    g.add(m);
    drops.push({ m, y0, spd });
  }
  g.visible = false;
  return {
    group: g,
    update(t, activeAmt = 0) {
      g.visible = activeAmt > 0.02;
      if (!g.visible) return;
      mat.opacity = 0.78 * Math.min(1, activeAmt);
      for (const d of drops) {
        const y = height - ((d.y0 + t * d.spd) % height);
        d.m.position.y = y;
      }
    },
  };
}

/**
 * Ref 1/3/4 Signature: Painted Watercolor Paper Sky Backdrop + Receding Cut-Paper Hills +
 * Spinning Cut-Paper Rayed Sun + Drifting Layered Cut-Paper Clouds!
 */
export function createStorybookSkyBackdrop({ paper = null, zSky = -26, width = 235, height = 115 } = {}) {
  const g = new THREE.Group();

  // 1. Giant painted watercolor paper sky plane (rich pastel aqua-blue Ref 3/4 sky!)
  const skyCanvas = document.createElement('canvas');
  skyCanvas.width = 1024;
  skyCanvas.height = 512;
  const sctx = skyCanvas.getContext('2d');
  const grd = sctx.createLinearGradient(0, 0, 0, 512);
  grd.addColorStop(0, '#6bb8d6');
  grd.addColorStop(0.50, '#a8d9e6');
  grd.addColorStop(0.85, '#dceee8');
  grd.addColorStop(1, '#f3eedc');
  sctx.fillStyle = grd;
  sctx.fillRect(0, 0, 1024, 512);
  paintWatercolorWash(sctx, 1024, 512, 'rgba(255,255,255,0)', 303, { blotch: 0.07, fibers: 220, vignette: 0.05 });
  // Soft painterly watercolor sky streaks
  sctx.fillStyle = 'rgba(255,252,242,0.28)';
  for (let i = 0; i < 8; i++) {
    sctx.beginPath();
    sctx.ellipse(120 + i * 135, 110 + (i % 3) * 65, 165, 36, -0.05, 0, Math.PI * 2);
    sctx.fill();
  }
  const skyTex = new THREE.CanvasTexture(skyCanvas);
  skyTex.colorSpace = THREE.SRGBColorSpace;
  const skyMat = new THREE.MeshBasicMaterial({ map: skyTex, color: '#ffffff' });
  const skyPlane = new THREE.Mesh(new THREE.PlaneGeometry(width, height), skyMat);
  skyPlane.position.set(12, height * 0.44, zSky);
  g.add(skyPlane);

  // 2. Spinning cut-paper golden Sun with triangular rays positioned visibly in upper frame (Ref 3/4!)
  const sunG = new THREE.Group();
  const rayPts = [];
  const nRays = 14;
  for (let i = 0; i < nRays * 2; i++) {
    const a = (i / (nRays * 2)) * Math.PI * 2;
    const r = i % 2 === 0 ? 2.75 : 1.72;
    rayPts.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  const sunRays = makeCutoutMesh(rayPts, null, { paper, baseColor: '#ebb738', thickness: 0.08, seed: 80, castShadow: false, receiveShadow: false });
  const sunCore = makeCutoutMesh(ovalPts(1.55, 1.55, 28), null, { paper, baseColor: '#f7df79', thickness: 0.09, seed: 81, castShadow: false, receiveShadow: false });
  sunCore.position.z = 0.09;
  sunG.add(sunRays, sunCore);
  sunG.position.set(-7.5, 9.6, zSky + 3.2);
  g.add(sunG);

  // 3. Smooth high-resolution rolling watercolor cut-paper hills (90 smooth curve points, ZERO jagged lines!)
  const makeHill = (yAmp, baseH, baseCol, zPos, seedOff) => {
    const pts = [[-72, -1]];
    for (let x = -72; x <= 88; x += 2.0) {
      const h = baseH + yAmp * (0.52 + 0.48 * Math.sin(x * 0.085 + seedOff) + 0.24 * Math.cos(x * 0.16 - seedOff));
      pts.push([x, h]);
    }
    pts.push([88, -1]);
    const hm = makeCutoutMesh(pts, null, { paper, baseColor: baseCol, thickness: 0.10, pxPerUnit: 12, seed: 85 + seedOff, inkWidth: 0.07, castShadow: false, receiveShadow: false });
    hm.position.set(0, -0.4, zPos);
    return hm;
  };
  const farHill = makeHill(3.6, 2.2, '#b9d4c4', zSky + 5.0, 1.2);
  const midHill = makeHill(2.2, 1.4, '#9cc28c', zSky + 7.5, 3.8);
  g.add(farHill, midHill);

  // 4. Drifting layered puffy cut-paper clouds clearly visible in upper sky (y = 7.2..13.5)!
  const clouds = [];
  for (let i = 0; i < 10; i++) {
    const cw = 2.6 + (i % 3) * 0.85;
    const ch = 1.05 + (i % 2) * 0.28;
    const pts = [];
    for (let k = 0; k < 48; k++) {
      const a = (k / 48) * Math.PI * 2;
      const bump = 0.86 + 0.18 * Math.abs(Math.sin(a * 3.5));
      pts.push([Math.cos(a) * cw * bump, Math.sin(a) * ch * bump]);
    }
    const cm = makeCutoutMesh(pts, null, { paper, baseColor: '#f8f5ec', thickness: 0.08, pxPerUnit: 48, seed: 100 + i, inkWidth: 0.055, castShadow: false, receiveShadow: false });
    const bx = -36 + i * 11.5;
    const by = 7.4 + (i % 3) * 2.4;
    cm.position.set(bx, by, zSky + 4.2 + (i % 2) * 1.6);
    g.add(cm);
    clouds.push({ mesh: cm, bx, by, spd: 0.28 + (i % 3) * 0.14 });
  }

  return {
    group: g,
    skyMat,
    sunG,
    update(t, { skyTint = '#ffffff', sunScale = 1.0 } = {}) {
      skyMat.color.set(skyTint);
      sunRays.rotation.z = t * 0.22;
      sunG.scale.setScalar(sunScale);
      for (const c of clouds) {
        c.mesh.position.x = c.bx + Math.sin(t * 0.18 * c.spd + c.bx) * 2.8 + t * c.spd * 0.45;
      }
    },
  };
}
