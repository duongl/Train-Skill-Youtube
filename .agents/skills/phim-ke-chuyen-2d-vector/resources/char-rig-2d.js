/**
 * Phim Kể Chuyện 2D Vector v3.0 — Expressive Cel-Shaded 2-Bone IK Character Rigging Library
 * Pure deterministic SVG + JS (driven solely by timestamp `t`, zero Math.random in render loop).
 *
 * Upgrades over v2 primitive <rect> rigs:
 * - Anatomical tapered Bezier torso, curved limbs, 2-tone cel shading & rim highlights
 * - Real 2-Bone Soft IK for arms (shoulder->elbow->hand) & legs (hip->knee->foot)
 * - Secondary motion: swaying hair, cape/cloak/tassel physics, breathing chest, walk cycle
 * - 3 head facings ('front', 'three_quarter', 'profile'), gaze tracking, natural blinking
 * - 7 micro-expressions ('calm', 'anger', 'shock', 'smirk', 'sad', 'fear', 'determined')
 * - Smoothed 6-shape viseme lip-sync + speech emphasis head nods (zero mouth chatter)
 * - 8 built-in genre archetypes + 10 detailed hand props
 */

const SVG_NS = 'http://www.w3.org/2000/svg';

function mk(tag, attrs = {}, parent = null) {
  const n = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
  if (parent) parent.appendChild(n);
  return n;
}

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
function lerp(a, b, t) { return a + (b - a) * t; }

/** Analytic 2-bone IK solver in 2D SVG coordinates (+Y is down). */
export function solveIK2(ax, ay, tx, ty, L1, L2, bendDir = 1) {
  const dx = tx - ax;
  const dy = ty - ay;
  const maxReach = (L1 + L2) * 0.992;
  const minReach = Math.abs(L1 - L2) + 1.5;
  const rawD = Math.hypot(dx, dy) || 0.001;
  const d = clamp(rawD, minReach, maxReach);
  const cosA = clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1);
  const baseAng = Math.atan2(dy, dx);
  const elbowAng = baseAng + bendDir * Math.acos(cosA);
  const ex = ax + Math.cos(elbowAng) * L1;
  const ey = ay + Math.sin(elbowAng) * L1;
  const scale = rawD > maxReach ? maxReach / rawD : 1;
  const fx = ax + dx * scale;
  const fy = ay + dy * scale;
  const foreAng = Math.atan2(fy - ey, fx - ex);
  return { ex, ey, fx, fy, upperDeg: elbowAng * 180 / Math.PI, foreDeg: foreAng * 180 / Math.PI };
}

/** Genre & Cultural Archetype Palettes */
export const ARCHETYPES = {
  vn_peasant: {
    skin: '#e8c29e', skinShade: '#cc9c72', hair: '#1c1917',
    tunic: '#6b4423', tunicShade: '#4a2e16', trim: '#92400e',
    pants: '#292524', belt: '#78350f', cloak: null,
    headgear: 'khan_dong', scale: 1.0, ink: '#1c1512',
  },
  vn_woman: {
    skin: '#f1cfb0', skinShade: '#d5a882', hair: '#181414',
    tunic: '#8c3b2b', tunicShade: '#642419', trim: '#d97706',
    pants: '#1f2937', belt: '#b45309', cloak: '#b91c1c',
    headgear: 'bun_hair', scale: 0.95, ink: '#1c1512',
  },
  vn_warrior: {
    skin: '#dfa97c', skinShade: '#bd8458', hair: '#181414',
    tunic: '#991b1b', tunicShade: '#691212', trim: '#f59e0b',
    pants: '#27272a', belt: '#d97706', cloak: '#b91c1c',
    armor: 'scale_vn', headgear: 'vn_helmet', scale: 1.08, ink: '#14110f',
  },
  vn_child: {
    skin: '#f3d2b3', skinShade: '#d7aa84', hair: '#181414',
    tunic: '#b45309', tunicShade: '#853c07', trim: '#fbbf24',
    pants: '#3f3f46', belt: '#92400e', cloak: null,
    headgear: 'peach_tuft', scale: 0.72, ink: '#1c1512',
  },
  myth_hero: {
    skin: '#e5cdb6', skinShade: '#bfa289', hair: '#1c1917',
    tunic: '#3f2e25', tunicShade: '#261a14', trim: '#eab308',
    pants: '#27272a', belt: '#ca8a04', cloak: '#dc2626',
    armor: 'bronze', headgear: 'crown_laurel', scale: 1.12, ink: '#121010',
  },
  taoist_priest: {
    skin: '#ebd0b3', skinShade: '#caa580', hair: '#1f2937',
    tunic: '#eab308', tunicShade: '#a16207', trim: '#18181b',
    pants: '#18181b', belt: '#b91c1c', cloak: '#ca8a04',
    armor: 'bagua', headgear: 'taoist_hat', scale: 1.02, ink: '#161310',
  },
  jiangshi: {
    skin: '#94a89e', skinShade: '#6b8076', hair: '#111827',
    tunic: '#1e293b', tunicShade: '#0f172a', trim: '#dc2626',
    pants: '#0f172a', belt: '#b45309', cloak: '#1e1b4b',
    armor: 'qing_robe', headgear: 'qing_hat', scale: 1.05, ink: '#0a0d12',
  },
  detective: {
    skin: '#eccab0', skinShade: '#c9a184', hair: '#27201c',
    tunic: '#57534e', tunicShade: '#3d3935', trim: '#d6d3d1',
    pants: '#1c1917', belt: '#292524', cloak: '#44403c',
    armor: 'trench', headgear: 'short_hair', scale: 1.03, ink: '#141416',
  },
  civilian: {
    skin: '#f0ccb0', skinShade: '#cfa282', hair: '#1f1b1a',
    tunic: '#2563eb', tunicShade: '#1d4ed8', trim: '#93c5fd',
    pants: '#1e293b', belt: '#0f172a', cloak: null,
    headgear: 'short_hair', scale: 0.98, ink: '#151820',
  },
  // ---- BESPOKE LEGEND CAST: SƠN TINH – THỦY TINH (VĂN LANG – ĐÔNG SƠN) ----
  son_tinh: {
    skin: '#dfa77a', skinShade: '#bd8052', hair: '#1a1412',
    tunic: '#166534', tunicShade: '#0f4725', trim: '#f59e0b',
    pants: '#292524', belt: '#b45309', cloak: '#14532d',
    armor: 'son_tinh_dong_son', headgear: 'son_tinh_crown', scale: 1.12, ink: '#12100e',
  },
  thuy_tinh: {
    skin: '#cfe4ee', skinShade: '#9ac0d4', hair: '#0c4a6e',
    tunic: '#0369a1', tunicShade: '#083a5c', trim: '#38bdf8',
    pants: '#0f172a', belt: '#0284c7', cloak: '#0ea5e9',
    armor: 'thuy_tinh_scales', headgear: 'thuy_tinh_crown', scale: 1.12, ink: '#061524',
  },
  my_nuong: {
    skin: '#f7dac0', skinShade: '#deb493', hair: '#181414',
    tunic: '#be123c', tunicShade: '#881337', trim: '#fbbf24',
    pants: '#4c0519', belt: '#f59e0b', cloak: '#fb7185',
    armor: 'my_nuong_silk', headgear: 'my_nuong_crown', scale: 0.96, ink: '#1f1014',
  },
  vua_hung: {
    skin: '#e7c19e', skinShade: '#c69a74', hair: '#e2e8f0',
    tunic: '#991b1b', tunicShade: '#691212', trim: '#facc15',
    pants: '#450a0a', belt: '#eab308', cloak: '#7f1d1d',
    armor: 'vua_hung_robe', headgear: 'vua_hung_crown', beard: 'king_white', scale: 1.10, ink: '#1c0f0c',
  },
  thai_bach: {
    skin: '#f3d8bc', skinShade: '#d4b292', hair: '#f8fafc',
    tunic: '#f1f5f9', tunicShade: '#cbd5e1', trim: '#eab308',
    pants: '#94a3b8', belt: '#d97706', cloak: '#e2e8f0',
    armor: 'bagua', headgear: 'sage_bun', beard: 'king_white', scale: 1.04, ink: '#1e293b',
  },
};

/** Render detailed SVG hand prop anchored at wrist (0,0) pointing along +X */
function buildProp(propName, parent) {
  const g = mk('g', { class: 'hand-prop' }, parent);
  if (!propName || propName === 'none') return g;
  if (propName === 'sword' || propName === 'peach_sword') {
    const isPeach = propName === 'peach_sword';
    mk('rect', { x: -24, y: -5, width: 34, height: 10, rx: 3, fill: '#451a03', stroke: '#1c120c', 'stroke-width': 2 }, g);
    mk('circle', { cx: -24, cy: 0, r: 7, fill: '#f59e0b', stroke: '#1c120c', 'stroke-width': 2 }, g);
    mk('path', { d: 'M 10,-22 Q 18,0 10,22 L 2,18 Q 8,0 2,-18 Z', fill: '#eab308', stroke: '#1c120c', 'stroke-width': 2 }, g);
    mk('path', {
      d: 'M 14,-11 L 178,-6 L 204,0 L 178,6 L 14,11 Z',
      fill: isPeach ? '#b45309' : '#e2e8f0', stroke: '#1e293b', 'stroke-width': 2.5,
    }, g);
    mk('path', {
      d: 'M 16,0 L 194,0 L 178,6 L 14,11 Z',
      fill: isPeach ? '#78350f' : '#94a3b8', opacity: 0.72,
    }, g);
    if (isPeach) {
      mk('path', { d: 'M 40,-3 L 55,3 M 72,-3 L 88,3 M 106,-3 L 122,3', stroke: '#fde047', 'stroke-width': 2 }, g);
    }
  } else if (propName === 'spear_vn') {
    mk('rect', { x: -120, y: -4.5, width: 320, height: 9, rx: 4, fill: '#6b3e26', stroke: '#1c120c', 'stroke-width': 2 }, g);
    // Flowing red silk tassel (will sway dynamically!)
    const tassel = mk('path', {
      class: 'prop-sway', d: 'M 192,4 Q 178,24 168,48 Q 186,38 196,18 Q 204,36 212,46 Q 208,22 198,4 Z',
      fill: '#dc2626', stroke: '#7f1d1d', 'stroke-width': 1.5,
    }, g);
    mk('circle', { cx: 196, cy: 0, r: 7, fill: '#f59e0b', stroke: '#1c120c', 'stroke-width': 2 }, g);
    mk('path', { d: 'M 200,-9 L 258,-4 L 284,0 L 258,4 L 200,9 Z', fill: '#e2e8f0', stroke: '#1e293b', 'stroke-width': 2.5 }, g);
    mk('path', { d: 'M 202,0 L 280,0 L 258,4 L 200,9 Z', fill: '#94a3b8', opacity: 0.75 }, g);
    return g;
  } else if (propName === 'torch' || propName === 'lantern') {
    mk('rect', { x: -10, y: -5, width: 78, height: 10, rx: 4, fill: '#5c3a21', stroke: '#1c120c', 'stroke-width': 2 }, g);
    mk('rect', { x: 64, y: -9, width: 16, height: 18, rx: 3, fill: '#3f3f46', stroke: '#18181b', 'stroke-width': 2 }, g);
    const fl = mk('g', { class: 'prop-flame', transform: 'translate(84, 0)' }, g);
    mk('circle', { cx: 14, cy: 0, r: 44, fill: '#fb923c', opacity: 0.28 }, fl);
    mk('path', { d: 'M 0,-12 Q 24,-22 44,0 Q 24,22 0,12 Q 8,0 0,-12 Z', fill: '#f97316' }, fl);
    mk('path', { d: 'M 4,-7 Q 20,-12 32,0 Q 20,12 4,7 Z', fill: '#fde047' }, fl);
  } else if (propName === 'talisman') {
    const tf = mk('g', { transform: 'translate(14, -4)' }, g);
    mk('rect', { x: -4, y: -24, width: 26, height: 56, rx: 2, fill: '#facc15', stroke: '#854d0e', 'stroke-width': 2 }, tf);
    mk('path', { d: 'M 4,-16 L 14,-16 M 9,-16 L 9,22 M 3,-6 L 15,-6 M 4,6 Q 9,12 14,4', fill: 'none', stroke: '#dc2626', 'stroke-width': 2.5, 'stroke-linecap': 'round' }, tf);
  } else if (propName === 'flashlight') {
    mk('rect', { x: -6, y: -7, width: 42, height: 14, rx: 3, fill: '#334155', stroke: '#0f172a', 'stroke-width': 2 }, g);
    mk('polygon', { points: '34,-11 46,-14 46,14 34,11', fill: '#475569', stroke: '#0f172a', 'stroke-width': 2 }, g);
    mk('polygon', { points: '46,-12 360,-115 360,115 46,12', fill: '#fef9c3', opacity: 0.22 }, g);
  } else if (propName === 'folder') {
    mk('rect', { x: 4, y: -22, width: 52, height: 42, rx: 3, fill: '#d6b47c', stroke: '#5c4018', 'stroke-width': 2 }, g);
    mk('rect', { x: 10, y: -16, width: 40, height: 30, fill: '#f8fafc', opacity: 0.85 }, g);
    mk('line', { x1: 15, y1: -8, x2: 44, y2: -8, stroke: '#94a3b8', 'stroke-width': 2.5 }, g);
    mk('line', { x1: 15, y1: 0, x2: 38, y2: 0, stroke: '#94a3b8', 'stroke-width': 2.5 }, g);
    mk('rect', { x: 22, y: 5, width: 22, height: 7, fill: '#dc2626', opacity: 0.78 }, g);
  } else if (propName === 'taoist_bell') {
    mk('rect', { x: -8, y: -4, width: 24, height: 8, rx: 3, fill: '#78350f' }, g);
    mk('path', { d: 'M 14,-8 Q 34,-16 42,-20 L 42,20 Q 34,16 14,8 Z', fill: '#eab308', stroke: '#713f12', 'stroke-width': 2 }, g);
  } else if (propName === 'mountain_staff') {
    // Sơn Tinh's sacred Tản Viên Jade-Bamboo Mountain Staff with emerald aura!
    mk('rect', { x: -125, y: -5.5, width: 315, height: 11, rx: 5, fill: '#5c3a21', stroke: '#1c120c', 'stroke-width': 2.4 }, g);
    for (let kx = -70; kx <= 130; kx += 48) {
      mk('rect', { x: kx, y: -6.5, width: 7, height: 13, rx: 2, fill: '#d97706', stroke: '#451a03', 'stroke-width': 1.5 }, g);
    }
    // Glowing emerald jade mountain crest at tip
    mk('circle', { cx: 205, cy: 0, r: 42, fill: '#34d399', opacity: 0.25 }, g);
    mk('path', { d: 'M 184,-14 L 204,-24 L 236,0 L 204,24 L 184,14 Z', fill: '#10b981', stroke: '#064e3b', 'stroke-width': 2.8 }, g);
    mk('path', { d: 'M 192,-6 L 204,-13 L 222,0 L 204,13 L 192,6 Z', fill: '#a7f3d0', opacity: 0.9 }, g);
    // Sprouting forest leaf charm on staff
    mk('path', { class: 'prop-sway', d: 'M 178,6 Q 162,24 172,40 Q 188,26 184,6 Z', fill: '#22c55e', stroke: '#14532d', 'stroke-width': 2 }, g);
  } else if (propName === 'trident_sea') {
    // Thủy Tinh's Ocean-King Golden-Aqua Trident with tidal lightning aura!
    mk('rect', { x: -130, y: -5, width: 318, height: 10, rx: 4, fill: '#0284c7', stroke: '#082f49', 'stroke-width': 2.4 }, g);
    mk('circle', { cx: 215, cy: 0, r: 48, fill: '#38bdf8', opacity: 0.28 }, g);
    mk('path', { d: 'M 184,-24 Q 204,-34 238,-22 L 226,-12 Q 204,-18 192,-8 Z', fill: '#facc15', stroke: '#713f12', 'stroke-width': 2.4 }, g);
    mk('path', { d: 'M 184,24 Q 204,34 238,22 L 226,12 Q 204,18 192,8 Z', fill: '#facc15', stroke: '#713f12', 'stroke-width': 2.4 }, g);
    mk('path', { d: 'M 184,-10 L 244,-6 L 274,0 L 244,6 L 184,10 Z', fill: '#fde047', stroke: '#713f12', 'stroke-width': 2.6 }, g);
    mk('circle', { cx: 186, cy: 0, r: 9, fill: '#38bdf8', stroke: '#0c4a6e', 'stroke-width': 2.2 }, g);
  } else if (propName === 'royal_scepter') {
    // Vua Hùng's Đông Sơn Bronze-Gold Royal Scepter (Hốt ngọc/Trượng chim Lạc)
    mk('rect', { x: -16, y: -5, width: 112, height: 10, rx: 4, fill: '#b45309', stroke: '#451a03', 'stroke-width': 2.2 }, g);
    mk('circle', { cx: 102, cy: 0, r: 16, fill: '#facc15', stroke: '#713f12', 'stroke-width': 2.5 }, g);
    mk('circle', { cx: 102, cy: 0, r: 7, fill: '#dc2626' }, g);
  } else if (propName === 'scroll_gold') {
    mk('rect', { x: 4, y: -26, width: 46, height: 52, rx: 4, fill: '#fef3c7', stroke: '#b45309', 'stroke-width': 2.5 }, g);
    mk('rect', { x: -2, y: -29, width: 58, height: 8, rx: 3, fill: '#eab308', stroke: '#713f12', 'stroke-width': 2 }, g);
    mk('rect', { x: -2, y: 21, width: 58, height: 8, rx: 3, fill: '#eab308', stroke: '#713f12', 'stroke-width': 2 }, g);
  }
  return g;
}

/** Build detailed headgear & hair layers (anchored cleanly to top of skull y=-112..-68) */
function buildHeadgear(arch, headGroup) {
  const hg = arch.headgear;
  const g = mk('g', { class: 'headgear', transform: 'translate(0, -48)' }, headGroup);
  if (hg === 'khan_dong') {
    mk('path', { d: 'M -52,-38 Q 0,-74 52,-38 Q 48,-22 0,-26 Q -48,-22 -52,-38 Z', fill: '#1c1917', stroke: '#0c0a09', 'stroke-width': 2.5 }, g);
    mk('path', { d: 'M -46,-46 Q 0,-60 46,-46', fill: 'none', stroke: '#44403c', 'stroke-width': 3 }, g);
  } else if (hg === 'bun_hair') {
    mk('circle', { cx: -48, cy: -22, r: 18, fill: arch.hair, stroke: arch.ink, 'stroke-width': 2.5 }, g);
    mk('path', { d: 'M -52,-14 Q -50,-64 0,-68 Q 50,-64 52,-14 Q 30,-42 0,-42 Q -30,-42 -52,-14 Z', fill: arch.hair, stroke: arch.ink, 'stroke-width': 2.5 }, g);
    mk('line', { x1: -66, y1: -34, x2: -28, y2: -10, stroke: '#f59e0b', 'stroke-width': 4, 'stroke-linecap': 'round' }, g);
  } else if (hg === 'vn_helmet') {
    mk('path', { d: 'M -56,-26 Q -54,-78 0,-86 Q 54,-78 56,-26 Z', fill: '#475569', stroke: '#0f172a', 'stroke-width': 3 }, g);
    mk('path', { d: 'M -58,-26 Q 0,-16 58,-26 L 54,-36 Q 0,-26 -54,-36 Z', fill: '#f59e0b', stroke: '#78350f', 'stroke-width': 2 }, g);
    mk('path', { class: 'hair-sway', d: 'M 0,-86 Q 16,-116 42,-112 Q 20,-96 8,-84 Z', fill: '#dc2626', stroke: '#7f1d1d', 'stroke-width': 2 }, g);
  } else if (hg === 'peach_tuft') {
    mk('path', { d: 'M -48,-24 Q -42,-64 0,-66 Q 42,-64 48,-24 Q 24,-40 0,-40 Q -24,-40 -48,-24 Z', fill: arch.hair }, g);
    mk('path', { class: 'hair-sway', d: 'M -8,-64 Q 0,-94 14,-74 Q 22,-64 8,-62 Z', fill: arch.hair, stroke: arch.ink, 'stroke-width': 2 }, g);
    mk('ellipse', { cx: 2, cy: -65, rx: 11, ry: 4, fill: '#dc2626' }, g);
  } else if (hg === 'taoist_hat') {
    mk('path', { d: 'M -46,-36 L -34,-86 Q 0,-96 34,-86 L 46,-36 Z', fill: '#18181b', stroke: '#09090b', 'stroke-width': 2.5 }, g);
    mk('circle', { cx: 0, cy: -60, r: 10, fill: '#facc15', stroke: '#713f12', 'stroke-width': 1.5 }, g);
    mk('path', { d: 'M -50,-36 Q 0,-28 50,-36', fill: 'none', stroke: '#facc15', 'stroke-width': 4 }, g);
  } else if (hg === 'qing_hat') {
    mk('ellipse', { cx: 0, cy: -38, rx: 66, ry: 16, fill: '#0f172a', stroke: '#020617', 'stroke-width': 2.5 }, g);
    mk('path', { d: 'M -46,-40 Q 0,-88 46,-40 Z', fill: '#1e293b', stroke: '#020617', 'stroke-width': 2.5 }, g);
    mk('circle', { cx: 0, cy: -70, r: 9, fill: '#dc2626', stroke: '#7f1d1d', 'stroke-width': 2 }, g);
    // Yellow paper talisman dangling neatly from hat rim (shifted down slightly below brim)
    mk('rect', { class: 'hair-sway', x: 6, y: -24, width: 20, height: 42, rx: 2, fill: '#facc15', stroke: '#854d0e', 'stroke-width': 2 }, g);
    mk('path', { class: 'hair-sway', d: 'M 11,-15 L 21,-15 M 16,-15 L 16,10 M 10,-3 L 22,-3', stroke: '#dc2626', 'stroke-width': 2.2 }, g);
  } else if (hg === 'crown_laurel') {
    mk('path', { d: 'M -50,-34 Q -32,-62 0,-64 Q 32,-62 50,-34 Q 26,-46 0,-46 Q -26,-46 -50,-34 Z', fill: arch.hair }, g);
    mk('path', { d: 'M -48,-36 Q 0,-50 48,-36', fill: 'none', stroke: '#facc15', 'stroke-width': 6, 'stroke-linecap': 'round' }, g);
  } else if (hg === 'son_tinh_crown') {
    // Sơn Tinh: Wild mountain hero hair + Đông Sơn bronze sun-band + Lac bird tall feathers!
    mk('path', { d: 'M -56,-14 Q -58,-68 0,-74 Q 58,-68 56,-14 Q 34,-42 0,-40 Q -34,-42 -56,-14 Z', fill: arch.hair, stroke: arch.ink, 'stroke-width': 2.5 }, g);
    mk('path', { class: 'hair-sway', d: 'M -52,-32 Q -78,-14 -70,20 Q -54,2 -46,-18 Z', fill: arch.hair, stroke: arch.ink, 'stroke-width': 2 }, g);
    // Đông Sơn golden sun headband + emerald stone
    mk('path', { d: 'M -54,-36 Q 0,-48 54,-36 L 52,-25 Q 0,-36 -52,-25 Z', fill: '#eab308', stroke: '#713f12', 'stroke-width': 2.2 }, g);
    mk('circle', { cx: 0, cy: -36, r: 9, fill: '#10b981', stroke: '#fef08a', 'stroke-width': 2.5 }, g);
    // Tall Đông Sơn Lac-bird twin feathers rising majestically!
    mk('path', { class: 'hair-sway', d: 'M -12,-58 Q -28,-112 -46,-124 Q -14,-102 -2,-58 Z', fill: '#f59e0b', stroke: '#78350f', 'stroke-width': 2 }, g);
    mk('path', { class: 'hair-sway', d: 'M 4,-62 Q 16,-122 36,-132 Q 22,-98 12,-58 Z', fill: '#22c55e', stroke: '#14532d', 'stroke-width': 2 }, g);
  } else if (hg === 'thuy_tinh_crown') {
    // Thủy Tinh: Flowing ocean-wave blue hair + glowing coral & sea-dragon fin crown!
    mk('path', { class: 'hair-sway', d: 'M -54,-20 Q -84,8 -74,56 Q -52,32 -44,-4 Z', fill: '#0c4a6e', stroke: arch.ink, 'stroke-width': 2.4 }, g);
    mk('path', { d: 'M -56,-16 Q -56,-70 0,-74 Q 56,-70 56,-16 Q 30,-44 0,-42 Q -30,-44 -56,-16 Z', fill: '#0c4a6e', stroke: arch.ink, 'stroke-width': 2.6 }, g);
    // Coral & Aqua Dragon Crown
    mk('path', { d: 'M -52,-36 L -44,-72 L -20,-50 L 0,-96 L 20,-50 L 44,-72 L 52,-36 Q 0,-26 -52,-36 Z', fill: '#38bdf8', stroke: '#0c4a6e', 'stroke-width': 2.5 }, g);
    mk('circle', { cx: 0, cy: -52, r: 9, fill: '#fde047', stroke: '#0369a1', 'stroke-width': 2 }, g);
    // Ear sea-fins
    mk('path', { d: 'M -52,-12 L -74,-24 L -62,6 Z', fill: '#38bdf8', stroke: '#0c4a6e', 'stroke-width': 2 }, g);
    mk('path', { d: 'M 52,-12 L 74,-24 L 62,6 Z', fill: '#38bdf8', stroke: '#0c4a6e', 'stroke-width': 2 }, g);
  } else if (hg === 'my_nuong_crown') {
    // Mỵ Nương: Graceful Văn Lang high chignon + golden Lac-bird hairpins + flowing back hair!
    mk('path', { class: 'hair-sway', d: 'M -46,-10 Q -64,34 -56,74 Q -24,62 -26,8 Z', fill: arch.hair, stroke: arch.ink, 'stroke-width': 2.2 }, g);
    mk('circle', { cx: 0, cy: -74, r: 22, fill: arch.hair, stroke: arch.ink, 'stroke-width': 2.6 }, g);
    mk('path', { d: 'M -52,-14 Q -52,-64 0,-66 Q 52,-64 52,-14 Q 28,-40 0,-38 Q -28,-40 -52,-14 Z', fill: arch.hair, stroke: arch.ink, 'stroke-width': 2.5 }, g);
    // Golden Đông Sơn tiara & hairpin
    mk('path', { d: 'M -40,-44 Q 0,-64 40,-44', fill: 'none', stroke: '#fbbf24', 'stroke-width': 5.5, 'stroke-linecap': 'round' }, g);
    mk('circle', { cx: 0, cy: -54, r: 7, fill: '#fb7185', stroke: '#facc15', 'stroke-width': 2 }, g);
    mk('line', { x1: -36, y1: -80, x2: 38, y2: -68, stroke: '#facc15', 'stroke-width': 4, 'stroke-linecap': 'round' }, g);
  } else if (hg === 'vua_hung_crown') {
    // Vua Hùng: Iconic Đông Sơn Boat-Shaped Lac-Bird Feather Headdress (Mũ lông chim Ngọc Lũ!)
    mk('path', { d: 'M -52,-22 Q -52,-64 0,-68 Q 52,-64 52,-22 Q 26,-42 0,-42 Q -26,-42 -52,-22 Z', fill: '#e2e8f0', stroke: '#475569', 'stroke-width': 2.4 }, g);
    mk('path', { d: 'M -64,-44 Q 0,-28 64,-44 L 54,-76 Q 0,-60 -54,-76 Z', fill: '#eab308', stroke: '#713f12', 'stroke-width': 2.8 }, g);
    // Sun emblem + 5 majestic bronze-gold Lac feathers!
    for (let i = -2; i <= 2; i++) {
      const fx = i * 20;
      const fh = -124 + Math.abs(i) * 14;
      mk('path', { class: 'hair-sway', d: `M ${fx - 6},-68 Q ${fx + i * 6},${fh} ${fx + 6},-68 Z`, fill: i === 0 ? '#dc2626' : '#facc15', stroke: '#713f12', 'stroke-width': 2 }, g);
    }
    mk('circle', { cx: 0, cy: -52, r: 10, fill: '#dc2626', stroke: '#fef08a', 'stroke-width': 2.5 }, g);
  } else if (hg === 'sage_bun') {
    mk('circle', { cx: 0, cy: -74, r: 18, fill: '#f8fafc', stroke: '#64748b', 'stroke-width': 2.2 }, g);
    mk('path', { d: 'M -50,-20 Q -50,-66 0,-68 Q 50,-66 50,-20 Q 26,-42 0,-42 Q -26,-42 -50,-20 Z', fill: '#f8fafc', stroke: '#64748b', 'stroke-width': 2.2 }, g);
    mk('line', { x1: -28, y1: -74, x2: 28, y2: -74, stroke: '#eab308', 'stroke-width': 4, 'stroke-linecap': 'round' }, g);
  } else {
    // Stylish layered short hair with swaying bangs
    mk('path', { d: 'M -54,-18 Q -56,-68 0,-72 Q 56,-68 54,-18 Q 34,-44 6,-42 Q -18,-48 -54,-18 Z', fill: arch.hair, stroke: arch.ink, 'stroke-width': 2.5 }, g);
    mk('path', { class: 'hair-sway', d: 'M -18,-52 Q -4,-28 16,-36 Q 2,-50 -18,-52 Z', fill: arch.hair }, g);
  }
  return g;
}

/**
 * Create a complete cel-shaded 2-bone IK character rig mounted inside `parentSvg`.
 * Origin (0, 0) is at the character's feet center (ground contact!), making staging effortless!
 */
export function createCharacterRig(parentSvg, cfg = {}) {
  const base = ARCHETYPES[cfg.archetype || 'vn_peasant'] || ARCHETYPES.vn_peasant;
  const arch = { ...base, ...(cfg.colors || {}) };
  const sc = (cfg.scale ?? 1.0) * (arch.scale ?? 1.0);
  const facing = cfg.flip ? -1 : 1;

  const root = mk('g', { class: 'char-rig-v3', transform: `translate(${cfg.x ?? 960}, ${cfg.y ?? 860})` }, parentSvg);
  // Soft contact ground shadow
  const shadow = mk('ellipse', { cx: 0, cy: 4, rx: 56 * sc, ry: 14 * sc, fill: '#020617', opacity: 0.42 }, root);

  const bodyScale = mk('g', { transform: `scale(${sc * facing}, ${sc})` }, root);
  const pelvis = mk('g', { transform: 'translate(0, -140)' }, bodyScale);

  // ---- BACK CLOAK (secondary wave motion) ----
  let cloakPath = null;
  if (arch.cloak) {
    cloakPath = mk('path', {
      d: 'M -36,-116 Q -78,-12 -96,120 Q -20,136 42,118 Q 32,-12 36,-116 Z',
      fill: arch.cloak, stroke: arch.ink, 'stroke-width': 3, opacity: 0.96,
    }, pelvis);
  }

  // ---- BACK ARM (Seamless 2-Bone IK — zero joint holes!) ----
  const armBackG = mk('g', {}, pelvis);
  const armBackOut = mk('path', { fill: 'none', stroke: arch.ink, 'stroke-width': 25, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, armBackG);
  const armBackFill = mk('path', { fill: 'none', stroke: arch.skinShade, 'stroke-width': 19, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, armBackG);
  const armBackSleeve = mk('path', { fill: 'none', stroke: arch.tunicShade, 'stroke-width': 20.5, 'stroke-linecap': 'round' }, armBackG);
  const handBack = mk('circle', { r: 10.5, fill: arch.skinShade, stroke: arch.ink, 'stroke-width': 2.6 }, armBackG);

  // ---- BACK & FRONT LEGS (Seamless 2-Bone IK — zero knee holes!) ----
  const legBackG = mk('g', {}, pelvis);
  const legBackOut = mk('path', { fill: 'none', stroke: arch.ink, 'stroke-width': 27, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, legBackG);
  const legBackFill = mk('path', { fill: 'none', stroke: arch.pants, 'stroke-width': 21, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, legBackG);
  const footBack = mk('path', { d: 'M -12,-5 L 22,-5 Q 28,2 22,9 L -14,9 Z', fill: '#1c1917', stroke: arch.ink, 'stroke-width': 2.5 }, legBackG);

  const legFrontG = mk('g', {}, pelvis);
  const legFrontOut = mk('path', { fill: 'none', stroke: arch.ink, 'stroke-width': 27, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, legFrontG);
  const legFrontFill = mk('path', { fill: 'none', stroke: arch.pants, 'stroke-width': 21, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, legFrontG);
  const footFront = mk('path', { d: 'M -12,-5 L 22,-5 Q 28,2 22,9 L -14,9 Z', fill: '#292524', stroke: arch.ink, 'stroke-width': 2.5 }, legFrontG);

  // ---- TORSO (tapered anatomical cel-shaded tunic + armor details) ----
  const torsoG = mk('g', {}, pelvis);
  mk('path', {
    d: 'M -46,-118 Q 0,-130 46,-118 L 38,16 Q 0,26 -38,16 Z',
    fill: arch.tunic, stroke: arch.ink, 'stroke-width': 3.2,
  }, torsoG);
  // 2-tone cel shading shadow on back side of torso
  mk('path', {
    d: 'M -46,-118 Q -22,-124 -8,-122 L -14,20 Q -28,20 -38,16 Z',
    fill: arch.tunicShade, opacity: 0.85,
  }, torsoG);
  // Subtle specular highlight strip on front edge
  mk('path', {
    d: 'M 32,-114 L 44,-116 L 36,14 L 26,14 Z',
    fill: '#ffffff', opacity: 0.12,
  }, torsoG);
  // Belt + Sash
  mk('rect', { x: -40, y: -12, width: 80, height: 15, rx: 4, fill: arch.belt, stroke: arch.ink, 'stroke-width': 2.4 }, torsoG);
  mk('rect', { x: -8, y: -14, width: 16, height: 19, rx: 3, fill: arch.trim, stroke: arch.ink, 'stroke-width': 2 }, torsoG);
  // Tunic lower flap / skirt
  mk('path', {
    d: 'M -39,2 L 39,2 L 46,48 Q 0,58 -46,48 Z',
    fill: arch.tunic, stroke: arch.ink, 'stroke-width': 2.8,
  }, torsoG);
  mk('path', { d: 'M -4,2 L 6,2 L 8,52 L -6,52 Z', fill: arch.trim, opacity: 0.88 }, torsoG);

  // Armor / Genre detail overlays
  if (arch.armor === 'scale_vn' || arch.armor === 'bronze') {
    for (let r = 0; r < 3; r++) {
      for (let c = -2; c <= 2; c++) {
        mk('path', {
          d: `M ${c * 14 - 7},${-96 + r * 20} Q ${c * 14},${-82 + r * 20} ${c * 14 + 7},${-96 + r * 20}`,
          fill: 'none', stroke: arch.trim, 'stroke-width': 2.2, opacity: 0.82,
        }, torsoG);
      }
    }
    mk('ellipse', { cx: -44, cy: -108, rx: 16, ry: 12, fill: '#64748b', stroke: arch.ink, 'stroke-width': 2.5 }, torsoG);
    mk('ellipse', { cx: 44, cy: -108, rx: 16, ry: 12, fill: '#94a3b8', stroke: arch.ink, 'stroke-width': 2.5 }, torsoG);
  } else if (arch.armor === 'bagua') {
    mk('circle', { cx: 0, cy: -62, r: 22, fill: '#18181b', stroke: '#fef08a', 'stroke-width': 2.5 }, torsoG);
    mk('path', { d: 'M 0,-84 A 22,22 0 0,1 0,-40 A 11,11 0 0,1 0,-62 A 11,11 0 0,0 0,-84 Z', fill: '#f8fafc' }, torsoG);
    mk('circle', { cx: 0, cy: -73, r: 3.5, fill: '#18181b' }, torsoG);
    mk('circle', { cx: 0, cy: -51, r: 3.5, fill: '#f8fafc' }, torsoG);
  } else if (arch.armor === 'trench') {
    mk('polygon', { points: '-14,-118 0,-70 14,-118', fill: '#f8fafc' }, torsoG);
    mk('polygon', { points: '-4,-112 4,-112 6,-76 0,-68 -6,-76', fill: '#991b1b' }, torsoG);
    mk('polygon', { points: '-42,-118 -14,-118 -8,-64 -34,-76', fill: arch.tunicShade, stroke: arch.ink, 'stroke-width': 2 }, torsoG);
    mk('polygon', { points: '42,-118 14,-118 8,-64 34,-76', fill: arch.tunic, stroke: arch.ink, 'stroke-width': 2 }, torsoG);
  } else if (arch.armor === 'qing_robe') {
    mk('rect', { x: -20, y: -92, width: 40, height: 34, rx: 2, fill: '#b45309', stroke: '#fde047', 'stroke-width': 2 }, torsoG);
    mk('circle', { cx: 0, cy: -75, r: 8, fill: '#dc2626' }, torsoG);
  } else if (arch.armor === 'son_tinh_dong_son') {
    // Đông Sơn sun medallion + mountain zigzag trim + leaf/bronze shoulder guards!
    mk('circle', { cx: 0, cy: -76, r: 18, fill: '#eab308', stroke: '#713f12', 'stroke-width': 2.4 }, torsoG);
    mk('circle', { cx: 0, cy: -76, r: 8, fill: '#10b981' }, torsoG);
    mk('path', { d: 'M -34,-44 L -22,-54 L -10,-44 L 2,-54 L 14,-44 L 26,-54 L 36,-44', fill: 'none', stroke: '#facc15', 'stroke-width': 3 }, torsoG);
    mk('path', { d: 'M -56,-106 Q -42,-124 -26,-108 Q -38,-94 -56,-106 Z', fill: '#b45309', stroke: '#451a03', 'stroke-width': 2.4 }, torsoG);
    mk('path', { d: 'M 56,-106 Q 42,-124 26,-108 Q 38,-94 56,-106 Z', fill: '#d97706', stroke: '#451a03', 'stroke-width': 2.4 }, torsoG);
  } else if (arch.armor === 'thuy_tinh_scales') {
    // Sea-dragon scale armor + glowing aqua wave emblem + fin pauldrons!
    for (let r = 0; r < 3; r++) {
      for (let c = -2; c <= 2; c++) {
        mk('path', {
          d: `M ${c * 14 - 7},${-96 + r * 20} Q ${c * 14},${-82 + r * 20} ${c * 14 + 7},${-96 + r * 20}`,
          fill: 'none', stroke: '#38bdf8', 'stroke-width': 2.4, opacity: 0.9,
        }, torsoG);
      }
    }
    mk('path', { d: 'M -46,-104 L -72,-126 L -54,-92 Z', fill: '#38bdf8', stroke: '#082f49', 'stroke-width': 2.4 }, torsoG);
    mk('path', { d: 'M 46,-104 L 72,-126 L 54,-92 Z', fill: '#7dd3fc', stroke: '#082f49', 'stroke-width': 2.4 }, torsoG);
  } else if (arch.armor === 'my_nuong_silk') {
    // Văn Lang princess embroidered collar + golden lotus pendant + flowing silk waist sash
    mk('path', { d: 'M -24,-118 L 0,-74 L 24,-118', fill: '#fde68a', stroke: '#b45309', 'stroke-width': 2.5 }, torsoG);
    mk('circle', { cx: 0, cy: -66, r: 9, fill: '#facc15', stroke: '#881337', 'stroke-width': 2 }, torsoG);
    mk('path', { d: 'M -36,16 L 36,16 L 52,82 Q 0,94 -52,82 Z', fill: '#be123c', stroke: '#4c0519', 'stroke-width': 2.8 }, torsoG);
    mk('path', { d: 'M -42,68 L 42,68', stroke: '#fbbf24', 'stroke-width': 4.5, 'stroke-dasharray': '8 6' }, torsoG);
  } else if (arch.armor === 'vua_hung_robe') {
    // Royal Đông Sơn sun & bronze drum pattern on robe!
    mk('circle', { cx: 0, cy: -68, r: 22, fill: '#facc15', stroke: '#713f12', 'stroke-width': 2.5 }, torsoG);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      mk('line', { x1: Math.cos(a) * 10, y1: -68 + Math.sin(a) * 10, x2: Math.cos(a) * 20, y2: -68 + Math.sin(a) * 20, stroke: '#991b1b', 'stroke-width': 2.5 }, torsoG);
    }
    mk('path', { d: 'M -42,16 L 42,16 L 54,78 Q 0,90 -54,78 Z', fill: '#991b1b', stroke: '#450a0a', 'stroke-width': 2.8 }, torsoG);
    mk('path', { d: 'M -46,66 L 46,66', stroke: '#facc15', 'stroke-width': 5 }, torsoG);
  }

  // ---- NECK & HEAD RIG ----
  const headG = mk('g', { transform: 'translate(0, -138)' }, torsoG);
  mk('rect', { x: -13, y: -22, width: 26, height: 32, rx: 8, fill: arch.skinShade, stroke: arch.ink, 'stroke-width': 2.5 }, headG);
  // Ears
  mk('ellipse', { cx: -50, cy: -50, rx: 9, ry: 14, fill: arch.skinShade, stroke: arch.ink, 'stroke-width': 2.5 }, headG);
  mk('ellipse', { cx: 50, cy: -50, rx: 9, ry: 14, fill: arch.skin, stroke: arch.ink, 'stroke-width': 2.5 }, headG);
  // Sculpted jawline head shape (cel-shaded)
  mk('path', {
    d: 'M -48,-62 Q -50,-110 0,-112 Q 50,-110 48,-62 Q 46,-18 0,-10 Q -46,-18 -48,-62 Z',
    fill: arch.skin, stroke: arch.ink, 'stroke-width': 3.2,
  }, headG);
  mk('path', {
    d: 'M -48,-62 Q -50,-106 -6,-111 Q -26,-92 -28,-56 Q -26,-24 -2,-11 Q -44,-20 -48,-62 Z',
    fill: arch.skinShade, opacity: 0.72,
  }, headG);

  // Face features group (shifts slightly left/right for 3/4 view!)
  const faceG = mk('g', { transform: 'translate(8, -54)' }, headG);
  // Eyes
  const eyeL = mk('g', { transform: 'translate(-20, -4)' }, faceG);
  const eyeR = mk('g', { transform: 'translate(20, -4)' }, faceG);
  const scleraL = mk('ellipse', { cx: 0, cy: 0, rx: 11, ry: 12, fill: '#ffffff', stroke: arch.ink, 'stroke-width': 2.2 }, eyeL);
  const scleraR = mk('ellipse', { cx: 0, cy: 0, rx: 11, ry: 12, fill: '#ffffff', stroke: arch.ink, 'stroke-width': 2.2 }, eyeR);
  const pupilL = mk('circle', { cx: 2, cy: 0, r: 5.5, fill: '#0f172a' }, eyeL);
  const pupilR = mk('circle', { cx: 2, cy: 0, r: 5.5, fill: '#0f172a' }, eyeR);
  mk('circle', { cx: 4, cy: -2.5, r: 2, fill: '#ffffff' }, eyeL);
  mk('circle', { cx: 4, cy: -2.5, r: 2, fill: '#ffffff' }, eyeR);
  // Upper eyelids (for blinking & angry/calm micro-expressions)
  const lidL = mk('rect', { x: -13, y: -16, width: 26, height: 6, rx: 3, fill: arch.skin, opacity: 0 }, eyeL);
  const lidR = mk('rect', { x: -13, y: -16, width: 26, height: 6, rx: 3, fill: arch.skin, opacity: 0 }, eyeR);

  // Eyebrows
  const browL = mk('path', { d: 'M -33,-21 Q -20,-26 -8,-20', fill: 'none', stroke: arch.hair, 'stroke-width': 4.8, 'stroke-linecap': 'round' }, faceG);
  const browR = mk('path', { d: 'M 8,-20 Q 20,-26 33,-21', fill: 'none', stroke: arch.hair, 'stroke-width': 4.8, 'stroke-linecap': 'round' }, faceG);
  // Subtle nose bridge
  mk('path', { d: 'M 2,-2 Q 7,8 1,12', fill: 'none', stroke: arch.skinShade, 'stroke-width': 2.6, 'stroke-linecap': 'round' }, faceG);
  // Expressive Viseme Mouth
  const mouthPath = mk('path', { d: 'M -12,24 Q 0,28 12,24', fill: '#450a0a', stroke: arch.ink, 'stroke-width': 2.8, 'stroke-linecap': 'round' }, faceG);
  const teethLine = mk('line', { x1: -8, y1: 23, x2: 8, y2: 23, stroke: '#ffffff', 'stroke-width': 3.5, 'stroke-linecap': 'round', opacity: 0 }, faceG);

  // Flowing royal/sage white beard for Vua Hùng & Thái Bạch Kim Tinh!
  if (arch.beard === 'king_white') {
    mk('path', {
      d: 'M -24,22 Q -30,52 0,74 Q 30,52 24,22 Q 0,34 -24,22 Z',
      fill: '#f1f5f9', stroke: '#64748b', 'stroke-width': 2.2, opacity: 0.96,
    }, faceG);
  }

  // Headgear anchored on head
  const headgearG = buildHeadgear(arch, headG);

  // ---- FRONT ARM (Seamless 2-Bone IK + Hand + Prop — zero elbow holes!) ----
  const armFrontG = mk('g', {}, torsoG);
  const armFrontOut = mk('path', { fill: 'none', stroke: arch.ink, 'stroke-width': 26, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, armFrontG);
  const armFrontFill = mk('path', { fill: 'none', stroke: arch.skin, 'stroke-width': 20, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, armFrontG);
  const armFrontSleeve = mk('path', { fill: 'none', stroke: arch.tunic, 'stroke-width': 21.5, 'stroke-linecap': 'round' }, armFrontG);
  const handFrontG = mk('g', {}, armFrontG);
  const propContainer = buildProp(cfg.prop || 'none', handFrontG);
  mk('circle', { r: 11.5, fill: arch.skin, stroke: arch.ink, 'stroke-width': 2.6 }, handFrontG);

  /** Build seamless 2-bone polyline path (M start L joint L end) */
  function seamlessChain(x0, y0, x1, y1, x2, y2) {
    return `M ${x0.toFixed(1)},${y0.toFixed(1)} L ${x1.toFixed(1)},${y1.toFixed(1)} L ${x2.toFixed(1)},${y2.toFixed(1)}`;
  }
  function seamlessSeg(x0, y0, x1, y1) {
    return `M ${x0.toFixed(1)},${y0.toFixed(1)} L ${x1.toFixed(1)},${y1.toFixed(1)}`;
  }

  /** Apply facial expression + smoothed viseme lip-sync */
  function applyFace(t, expr, mouthOpen, lookX, lookY) {
    // Natural deterministic blinking every ~3.6s
    const bc = (t + (cfg.blinkOffset || 0)) % 3.7;
    const blink = (bc > 3.50 && bc < 3.64) ? Math.sin(((bc - 3.50) / 0.14) * Math.PI) : 0;
    const eyeScaleY = Math.max(0.08, 1 - blink * 0.92);
    eyeL.setAttribute('transform', `translate(-20, -4) scale(1, ${eyeScaleY.toFixed(3)})`);
    eyeR.setAttribute('transform', `translate(20, -4) scale(1, ${eyeScaleY.toFixed(3)})`);

    const px = clamp(2 + lookX * 4.5, -4, 6);
    const py = clamp(lookY * 4.5, -4, 4);
    pupilL.setAttribute('cx', px.toFixed(1)); pupilL.setAttribute('cy', py.toFixed(1));
    pupilR.setAttribute('cx', px.toFixed(1)); pupilR.setAttribute('cy', py.toFixed(1));

    // Eyebrows & eyelid tension per expression
    if (expr === 'anger' || expr === 'determined') {
      browL.setAttribute('d', 'M -34,-25 L -7,-14');
      browR.setAttribute('d', 'M 7,-14 L 34,-25');
      lidL.setAttribute('opacity', '0.85'); lidR.setAttribute('opacity', '0.85');
      lidL.setAttribute('height', '8'); lidR.setAttribute('height', '8');
    } else if (expr === 'shock' || expr === 'fear') {
      browL.setAttribute('d', 'M -33,-26 Q -20,-34 -8,-25');
      browR.setAttribute('d', 'M 8,-25 Q 20,-34 33,-26');
      lidL.setAttribute('opacity', '0'); lidR.setAttribute('opacity', '0');
    } else if (expr === 'sad') {
      browL.setAttribute('d', 'M -33,-16 Q -20,-22 -8,-25');
      browR.setAttribute('d', 'M 8,-25 Q 20,-22 33,-16');
      lidL.setAttribute('opacity', '0.55'); lidR.setAttribute('opacity', '0.55');
      lidL.setAttribute('height', '7'); lidR.setAttribute('height', '7');
    } else if (expr === 'smirk') {
      browL.setAttribute('d', 'M -33,-20 Q -20,-24 -8,-20');
      browR.setAttribute('d', 'M 8,-23 Q 20,-30 33,-24');
      lidL.setAttribute('opacity', '0.4'); lidR.setAttribute('opacity', '0.2');
    } else {
      browL.setAttribute('d', 'M -33,-21 Q -20,-25 -8,-20');
      browR.setAttribute('d', 'M 8,-20 Q 20,-25 33,-21');
      lidL.setAttribute('opacity', '0'); lidR.setAttribute('opacity', '0');
    }

    // 6-shape smoothed viseme mouth (zero chatter!)
    const m = clamp(mouthOpen, 0, 1);
    teethLine.setAttribute('opacity', '0');
    if (m < 0.12) {
      if (expr === 'anger' || expr === 'determined') {
        mouthPath.setAttribute('d', 'M -13,26 Q 0,21 13,26');
        mouthPath.setAttribute('fill', 'none');
      } else if (expr === 'smirk') {
        mouthPath.setAttribute('d', 'M -11,24 Q 4,29 16,19');
        mouthPath.setAttribute('fill', 'none');
      } else if (expr === 'sad' || expr === 'fear') {
        mouthPath.setAttribute('d', 'M -12,28 Q 0,21 12,28');
        mouthPath.setAttribute('fill', 'none');
      } else if (expr === 'shock') {
        mouthPath.setAttribute('d', 'M -8,20 A 8,10 0 1,0 8,20 A 8,10 0 1,0 -8,20 Z');
        mouthPath.setAttribute('fill', '#450a0a');
      } else {
        mouthPath.setAttribute('d', 'M -11,24 Q 0,27 11,24');
        mouthPath.setAttribute('fill', 'none');
      }
    } else if (m < 0.36) {
      mouthPath.setAttribute('d', 'M -11,22 Q 0,29 11,22 Q 0,24 -11,22 Z');
      mouthPath.setAttribute('fill', '#450a0a');
    } else if (m < 0.65) {
      mouthPath.setAttribute('d', 'M -13,20 Q 0,34 13,20 Q 0,22 -13,20 Z');
      mouthPath.setAttribute('fill', '#450a0a');
      teethLine.setAttribute('opacity', '0.92');
    } else {
      const h = 28 + m * 10;
      mouthPath.setAttribute('d', `M -15,19 Q 0,${h.toFixed(1)} 15,19 Q 0,21 -15,19 Z`);
      mouthPath.setAttribute('fill', '#450a0a');
      teethLine.setAttribute('opacity', '0.95');
    }
  }

  return {
    root,
    setProp(newProp) {
      while (propContainer.firstChild) propContainer.removeChild(propContainer.firstChild);
      buildProp(newProp, propContainer);
    },
    /**
     * Render character deterministically at timestamp `t`.
     * pose: 'idle' | 'talk' | 'point' | 'attack' | 'defend' | 'walk' | 'shock_recoil' | 'kneel' | 'jiangshi_hop'
     */
    render(t, st = {}) {
      const x = st.x ?? cfg.x ?? 960;
      const y = st.y ?? cfg.y ?? 860;
      const flip = st.flip ?? cfg.flip ?? false;
      const curScale = (st.scale ?? cfg.scale ?? 1.0) * (arch.scale ?? 1.0);
      const pose = st.pose || 'idle';
      const expr = st.expr || 'calm';
      const mouthOpen = st.mouthOpen ?? 0;
      const lookX = st.lookX ?? 0;
      const lookY = st.lookY ?? 0;
      const wind = st.wind ?? 1.0;

      root.setAttribute('transform', `translate(${x.toFixed(1)}, ${y.toFixed(1)})`);
      bodyScale.setAttribute('transform', `scale(${(curScale * (flip ? -1 : 1)).toFixed(3)}, ${curScale.toFixed(3)})`);

      // Subtle breathing + pose pelvis height/lean
      const breathe = Math.sin(t * 2.6 + (cfg.blinkOffset || 0)) * 2.8;
      let pelY = -140 + breathe;
      let torsoLean = Math.sin(t * 1.4) * 1.4;
      let headNod = mouthOpen * 4.5 * Math.sin(t * 9.5) + (st.headPitch || 0);

      // Default foot targets (in pelvis-relative coords: ground is y = +140)
      let f1x = 24, f1y = 135, f2x = -24, f2y = 135;
      // Default hand targets (in torso-relative coords: shoulders at (-38,-102) & (+38,-102))
      let hFrontX = 56, hFrontY = -18, propRot = -18;
      let hBackX = -52, hBackY = -14;

      if (pose === 'walk') {
        const cyc = t * 6.8;
        const s1 = Math.sin(cyc), s2 = Math.sin(cyc + Math.PI);
        f1x = s1 * 48; f1y = 135 - Math.max(0, Math.cos(cyc)) * 22;
        f2x = s2 * 48; f2y = 135 - Math.max(0, Math.cos(cyc + Math.PI)) * 22;
        pelY = -140 + Math.abs(Math.cos(cyc)) * -8;
        torsoLean = 6;
        hFrontX = 42 - s1 * 34; hFrontY = -16 + Math.abs(s1) * -8;
        hBackX = -32 - s2 * 34; hBackY = -16;
      } else if (pose === 'talk') {
        const gWave = Math.sin(t * 4.2) * (0.4 + mouthOpen * 0.6);
        hFrontX = 74 + gWave * 16; hFrontY = -56 - Math.abs(gWave) * 18;
        hBackX = -48; hBackY = -22 + Math.sin(t * 2.8) * 6;
        torsoLean = 2 + mouthOpen * 3;
      } else if (pose === 'point') {
        hFrontX = 114; hFrontY = -98 + Math.sin(t * 4.5) * 4;
        hBackX = -48; hBackY = -18;
        torsoLean = 7; propRot = -4;
      } else if (pose === 'attack') {
        const swing = st.actionPhase ?? ((t * 1.6) % 1);
        // Anticipation (0..0.28) -> explosive slash (0.28..0.55) -> follow-through (0.55..1)
        let ang;
        if (swing < 0.28) {
          const u = swing / 0.28;
          ang = lerp(-125, -155, u);
          torsoLean = lerp(0, -14, u);
        } else if (swing < 0.55) {
          const u = (swing - 0.28) / 0.27;
          const ease = 1 - Math.pow(1 - u, 3);
          ang = lerp(-155, 22, ease);
          torsoLean = lerp(-14, 18, ease);
        } else {
          const u = (swing - 0.55) / 0.45;
          ang = lerp(22, 8, u);
          torsoLean = lerp(18, 10, u);
        }
        const rad = ang * Math.PI / 180;
        hFrontX = 38 + Math.cos(rad) * 102;
        hFrontY = -100 + Math.sin(rad) * 102;
        propRot = ang + 12;
        hBackX = -68; hBackY = -58;
        f1x = 42; f2x = -40; pelY = -132;
      } else if (pose === 'defend') {
        hFrontX = 76; hFrontY = -78; propRot = -72;
        hBackX = -32; hBackY = -72;
        torsoLean = -8; f1x = 34; f2x = -34; pelY = -130;
      } else if (pose === 'shock_recoil') {
        const j = Math.sin(t * 24) * 3;
        hFrontX = 62 + j; hFrontY = -88;
        hBackX = -66 - j; hBackY = -86;
        torsoLean = -14; headNod = -12; pelY = -134;
      } else if (pose === 'kneel') {
        pelY = -88; torsoLean = 14;
        f1x = 34; f1y = 85; f2x = -38; f2y = 86;
        hFrontX = 52; hFrontY = -12; hBackX = -22; hBackY = -14;
      } else if (pose === 'jiangshi_hop') {
        const hop = Math.abs(Math.sin(t * 4.4));
        pelY = -140 - hop * 36;
        hFrontX = 110; hFrontY = -98;
        hBackX = 96; hBackY = -104;
        f1x = 12; f2x = -12; f1y = 135 - hop * 12; f2y = 135 - hop * 12;
        torsoLean = 4;
      } else {
        // Alive idle with micro weight shift
        hFrontX = 56 + Math.sin(t * 1.9) * 4;
        hFrontY = -18 + breathe * 0.8;
        hBackX = -52 - Math.sin(t * 1.7) * 3;
        hBackY = -16 + breathe * 0.8;
      }

      pelvis.setAttribute('transform', `translate(0, ${pelY.toFixed(1)})`);
      torsoG.setAttribute('transform', `rotate(${torsoLean.toFixed(2)}, 0, 10)`);
      headG.setAttribute('transform', `translate(0, -138) rotate(${headNod.toFixed(2)}, 0, 0)`);

      // Solve 2-Bone IK for legs (seamless continuous knee bend — zero holes!)
      const L1Leg = 64, L2Leg = 62;
      const ikLegF = solveIK2(16, 12, f1x, f1y, L1Leg, L2Leg, 1);
      const dLegF = seamlessChain(16, 12, ikLegF.ex, ikLegF.ey, ikLegF.fx, ikLegF.fy);
      legFrontOut.setAttribute('d', dLegF);
      legFrontFill.setAttribute('d', dLegF);
      footFront.setAttribute('transform', `translate(${ikLegF.fx.toFixed(1)}, ${ikLegF.fy.toFixed(1)})`);

      const ikLegB = solveIK2(-16, 12, f2x, f2y, L1Leg, L2Leg, 1);
      const dLegB = seamlessChain(-16, 12, ikLegB.ex, ikLegB.ey, ikLegB.fx, ikLegB.fy);
      legBackOut.setAttribute('d', dLegB);
      legBackFill.setAttribute('d', dLegB);
      footBack.setAttribute('transform', `translate(${ikLegB.fx.toFixed(1)}, ${ikLegB.fy.toFixed(1)})`);

      // Solve 2-Bone IK for front & back arms (seamless continuous elbow bend — zero holes!)
      const L1Arm = 58, L2Arm = 54;
      const ikArmF = solveIK2(36, -104, hFrontX, hFrontY, L1Arm, L2Arm, 1);
      const dArmF = seamlessChain(36, -104, ikArmF.ex, ikArmF.ey, ikArmF.fx, ikArmF.fy);
      armFrontOut.setAttribute('d', dArmF);
      armFrontFill.setAttribute('d', dArmF);
      armFrontSleeve.setAttribute('d', seamlessSeg(36, -104, ikArmF.ex, ikArmF.ey));
      handFrontG.setAttribute('transform', `translate(${ikArmF.fx.toFixed(1)}, ${ikArmF.fy.toFixed(1)}) rotate(${(ikArmF.foreDeg + propRot).toFixed(1)})`);

      const ikArmB = solveIK2(-36, -104, hBackX, hBackY, L1Arm, L2Arm, 1);
      const dArmB = seamlessChain(-36, -104, ikArmB.ex, ikArmB.ey, ikArmB.fx, ikArmB.fy);
      armBackOut.setAttribute('d', dArmB);
      armBackFill.setAttribute('d', dArmB);
      armBackSleeve.setAttribute('d', seamlessSeg(-36, -104, ikArmB.ex, ikArmB.ey));
      handBack.setAttribute('cx', ikArmB.fx.toFixed(1));
      handBack.setAttribute('cy', ikArmB.fy.toFixed(1));

      // Secondary wind sway on cloak, hair tufts & spear tassels
      if (cloakPath) {
        const w1 = Math.sin(t * 3.8) * 18 * wind;
        const w2 = Math.cos(t * 2.9) * 14 * wind;
        cloakPath.setAttribute('d',
          `M -36,-116 Q ${(-78 - w1 * 0.6).toFixed(1)},-12 ${(-98 - w1).toFixed(1)},120 `
          + `Q ${(-20 - w2 * 0.5).toFixed(1)},${(138 + w2 * 0.3).toFixed(1)} ${(42 - w2 * 0.4).toFixed(1)},118 `
          + `Q 32,-12 36,-116 Z`
        );
      }
      const swayAng = Math.sin(t * 4.6) * 7 * wind;
      headgearG.querySelectorAll('.hair-sway').forEach((n) => {
        n.setAttribute('transform', `rotate(${swayAng.toFixed(1)}, 0, -64)`);
      });
      propContainer.querySelectorAll('.prop-sway').forEach((n) => {
        n.setAttribute('transform', `rotate(${(swayAng * 1.4).toFixed(1)}, 196, 4)`);
      });
      propContainer.querySelectorAll('.prop-flame').forEach((n) => {
        const fs = 0.92 + Math.sin(t * 16) * 0.12;
        n.setAttribute('transform', `translate(84, 0) scale(${fs.toFixed(3)}, ${(1 / fs).toFixed(3)})`);
      });

      // Contact shadow shrinks softly if hopping/airborne
      const air = clamp((-140 - pelY) / 40, 0, 1);
      shadow.setAttribute('rx', (56 * curScale * (1 - air * 0.32)).toFixed(1));
      shadow.setAttribute('opacity', (0.42 * (1 - air * 0.45)).toFixed(2));

      applyFace(t, expr, mouthOpen, lookX, lookY);
    },
  };
}
