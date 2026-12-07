/**
 * Phim Kể Chuyện 2D Vector v3.0 — 4-Layer Parallax Environment & Genre Art Packs
 * Renders rich, populated, cel-shaded 2D environments across 4 independent parallax layers:
 *   sky (0.20x) -> far (0.48x) -> mid (0.80x) -> world (1.0x) -> fg (1.38x)
 *
 * Built-in Environments:
 *   1. vn_village        — Làng Việt cổ sống động (mây Ghibli, núi, lũy tre, 7 mái nhà khói bếp, cây đa sân đình, sông lấp lánh, nông dân nền)
 *   2. vn_battlefield    — Chiến trường / Lò rèn sử Việt (trời hoàng hôn rực lửa, cờ xí bay, đe búa lửa nhiều lớp, khói chiến trận)
 *   3. asian_horror      — Miếu cổ / Hẻm đêm ma Á Đông (trăng tròn sau mây, mái ngói âm dương, đèn lồng đỏ đung đưa, cây khô, bia đá, sương lạnh)
 *   4. true_crime_board  — Phòng điều tra / Bảng hồ sơ manh mối chỉ đỏ (đèn bàn cone sáng, bảng ghim ảnh hiện trường, sợi chỉ đỏ, bản đồ)
 *   5. myth_temple       — Đền thần thoại / Núi thiêng (cột đá điêu khắc cel-shaded, cầu thang, mây trôi, hào quang thần lực)
 *   6. well_lookup       — Góc ngước từ đáy giếng sâu nhìn lên miệng giếng tròn thấy vòm trời & mây trôi
 *   7. cliff_lookdown    — Góc cúi từ vách đá nhìn xuống vực sâu / biển mây hun hút
 *
 * Also includes Diegetic Animated Props (`createSceneProp`) synced 1-1 to voice keywords!
 */

const SVG_NS = 'http://www.w3.org/2000/svg';

function mk(tag, attrs = {}, parent = null) {
  const n = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
  if (parent) parent.appendChild(n);
  return n;
}

function clear(node) {
  while (node && node.firstChild) node.removeChild(node.firstChild);
}

/** Build shared atmospheric sky clouds that drift smoothly */
function buildGhibliClouds(parent, colorTop = '#fffbeb', colorBot = '#cbd5e1', count = 6) {
  const list = [];
  for (let i = 0; i < count; i++) {
    const x0 = i * 380 - 120;
    const y0 = 110 + (i % 3) * 82;
    const sc = 0.78 + (i % 4) * 0.24;
    const g = mk('g', { transform: `translate(${x0}, ${y0}) scale(${sc})` }, parent);
    mk('ellipse', { cx: 0, cy: 14, rx: 95, ry: 34, fill: colorBot, opacity: 0.72 }, g);
    mk('circle', { cx: -42, cy: -4, r: 38, fill: colorTop }, g);
    mk('circle', { cx: 6, cy: -18, r: 48, fill: colorTop }, g);
    mk('circle', { cx: 52, cy: 0, r: 34, fill: colorTop }, g);
    list.push({ node: g, x0, y0, sc, speed: 12 + (i % 3) * 7 });
  }
  return list;
}

/** Build swaying bamboo cluster */
function buildBamboo(parent, x, baseY, count = 5, scale = 1.0, dark = '#166534') {
  const g = mk('g', { class: 'sway-tree', 'data-ox': x, 'data-oy': baseY }, parent);
  for (let i = 0; i < count; i++) {
    const bx = x + (i - count / 2) * 18 * scale;
    const h = (260 + (i % 3) * 65) * scale;
    const bend = (i - count / 2) * 14 * scale;
    mk('path', {
      d: `M ${bx},${baseY} Q ${bx + bend * 0.5},${baseY - h * 0.55} ${bx + bend},${baseY - h}`,
      fill: 'none', stroke: dark, 'stroke-width': (7 - (i % 2)) * scale, 'stroke-linecap': 'round',
    }, g);
    for (let k = 1; k <= 3; k++) {
      const ly = baseY - h * (0.45 + k * 0.16);
      const lx = bx + bend * (0.45 + k * 0.16);
      mk('ellipse', { cx: lx + 16 * scale, cy: ly, rx: 22 * scale, ry: 6 * scale, fill: '#22c55e', opacity: 0.85, transform: `rotate(${-18 + k * 9}, ${lx}, ${ly})` }, g);
      mk('ellipse', { cx: lx - 14 * scale, cy: ly + 6, rx: 20 * scale, ry: 5.5 * scale, fill: '#15803d', opacity: 0.85, transform: `rotate(${22 - k * 8}, ${lx}, ${ly})` }, g);
    }
  }
  return g;
}

/** Build a cozy cel-shaded Vietnamese thatch house with animated chimney smoke */
function buildVnHouse(parent, x, y, sc = 1.0, smokes = []) {
  const g = mk('g', { transform: `translate(${x}, ${y}) scale(${sc})` }, parent);
  // Mud wall + shadow
  mk('rect', { x: -64, y: -56, width: 128, height: 60, rx: 3, fill: '#d6bfa0', stroke: '#3f2e1f', 'stroke-width': 2.5 }, g);
  mk('rect', { x: -64, y: -56, width: 42, height: 60, fill: '#b89f7d', opacity: 0.8 }, g);
  // Wooden door & warm window glow
  mk('rect', { x: -16, y: -36, width: 26, height: 40, rx: 2, fill: '#5c3a21', stroke: '#2c1810', 'stroke-width': 2 }, g);
  mk('rect', { x: 24, y: -38, width: 22, height: 20, rx: 2, fill: '#fde68a', stroke: '#5c3a21', 'stroke-width': 2 }, g);
  // Layered thatch roof
  mk('path', { d: 'M -86,-48 L 0,-112 L 86,-48 Q 0,-40 -86,-48 Z', fill: '#a16207', stroke: '#422006', 'stroke-width': 3 }, g);
  mk('path', { d: 'M -86,-48 L 0,-112 L -14,-46 Z', fill: '#713f12', opacity: 0.55 }, g);
  // Rising kitchen smoke puffs
  for (let i = 0; i < 3; i++) {
    const p = mk('circle', { cx: 46, cy: -108 - i * 26, r: 10 + i * 6, fill: '#e2e8f0', opacity: 0.35 }, g);
    smokes.push({ node: p, baseX: 46, baseY: -104, phase: i * 0.33 + x * 0.01 });
  }
}

/** Build living background villager silhouettes performing varied daily tasks (plowing, carrying rice, rowing) */
function buildLivingCrowd(parent, count = 8, groundY = 748) {
  const actors = [];
  for (let i = 0; i < count; i++) {
    const x0 = 160 + i * 225;
    const y0 = groundY + (i % 3) * 16 - 18;
    const sc = 0.36 + (i % 3) * 0.06;
    const g = mk('g', { transform: `translate(${x0}, ${y0}) scale(${sc})` }, parent);
    // Simple crisp stylized peasant with conical nón lá & carrying pole
    mk('ellipse', { cx: 0, cy: 4, rx: 22, ry: 6, fill: '#1c1917', opacity: 0.32 }, g);
    mk('path', { d: 'M -12,-58 L 12,-58 L 16,-8 L -16,-8 Z', fill: i % 2 === 0 ? '#78350f' : '#9a3412', stroke: '#1c1512', 'stroke-width': 2.5 }, g);
    mk('circle', { cx: 0, cy: -74, r: 14, fill: '#e8c29e', stroke: '#1c1512', 'stroke-width': 2.5 }, g);
    mk('polygon', { points: '-32,-80 0,-106 32,-80', fill: '#eab308', stroke: '#713f12', 'stroke-width': 2.5 }, g);
    if (i % 2 === 0) {
      // Shoulder pole with rice baskets (gánh lúa)
      mk('line', { x1: -56, y1: -52, x2: 56, y2: -52, stroke: '#451a03', 'stroke-width': 5 }, g);
      mk('path', { d: 'M -64,-22 L -46,-22 L -42,-8 L -68,-8 Z', fill: '#ca8a04' }, g);
      mk('path', { d: 'M 46,-22 L 64,-22 L 68,-8 L 42,-8 Z', fill: '#ca8a04' }, g);
    }
    actors.push({ node: g, x0, y0, sc, dir: i % 2 === 0 ? 1 : -1, speed: 14 + (i % 4) * 5 });
  }
  return actors;
}

/**
 * Mount a complete 4-layer parallax environment into the 5 depth layers of story2d_v3.html.
 * Returns `{ update(t) }` to animate clouds, trees, water, fire, lanterns, smoke, and crowd!
 */
export function mountEnvironment(envName, layers) {
  const { sky, far, mid, fg } = layers;
  clear(sky); clear(far); clear(mid); clear(fg);

  const clouds = [];
  const smokes = [];
  const crowd = [];
  const flames = [];
  const lanterns = [];
  const waves = [];

  if (envName === 'vn_village') {
    // SKY: Warm sunlit sky + drifting Ghibli clouds
    mk('rect', { x: -300, y: -200, width: 2520, height: 1480, fill: 'url(#env-sky-vn)' }, sky);
    mk('circle', { cx: 1540, cy: 190, r: 88, fill: '#fef08a', opacity: 0.92 }, sky);
    mk('circle', { cx: 1540, cy: 190, r: 155, fill: '#fde047', opacity: 0.22 }, sky);
    clouds.push(...buildGhibliClouds(sky, '#fffbeb', '#cbd5e1', 7));

    // FAR: Misty blue mountain ranges + distant rice paddies
    mk('path', { d: 'M -300,640 Q 120,380 480,560 Q 860,340 1280,550 Q 1650,360 2220,620 L 2220,1180 L -300,1180 Z', fill: '#64748b', opacity: 0.65 }, far);
    mk('path', { d: 'M -300,690 Q 240,510 680,660 Q 1120,480 1580,670 Q 1900,560 2220,700 L 2220,1180 L -300,1180 Z', fill: '#4d7c0f', opacity: 0.72 }, far);

    // MID: Curved communal house (Đình làng), 7 thatch houses with rising smoke, bamboo groves, river & living crowd
    mk('rect', { x: -300, y: 690, width: 2520, height: 500, fill: '#84cc16' }, mid);
    // Shimmering river bend
    mk('path', { d: 'M -300,760 Q 480,715 960,765 Q 1480,815 2220,750 L 2220,835 Q 1480,890 960,835 Q 480,795 -300,835 Z', fill: '#38bdf8', opacity: 0.85 }, mid);
    for (let i = 0; i < 10; i++) {
      const w = mk('rect', { x: 80 + i * 185, y: 775 + (i % 3) * 14, width: 65, height: 5, rx: 3, fill: '#e0f2fe', opacity: 0.65 }, mid);
      waves.push({ node: w, x0: 80 + i * 185, phase: i * 0.7 });
    }
    // Village dirt courtyard & road
    mk('path', { d: 'M -300,820 Q 600,805 960,825 Q 1400,845 2220,815 L 2220,1240 L -300,1240 Z', fill: '#c8a97e' }, mid);
    mk('path', { d: 'M -300,820 Q 600,805 960,825 Q 1400,845 2220,815', fill: 'none', stroke: '#8c6a43', 'stroke-width': 5 }, mid);

    // 7 village houses across background!
    buildVnHouse(mid, 160, 725, 0.72, smokes);
    buildVnHouse(mid, 380, 718, 0.84, smokes);
    buildVnHouse(mid, 630, 726, 0.78, smokes);
    buildVnHouse(mid, 1270, 722, 0.82, smokes);
    buildVnHouse(mid, 1520, 728, 0.76, smokes);
    buildVnHouse(mid, 1760, 720, 0.88, smokes);
    // Communal Đình Làng curved roof in center-back
    const dinh = mk('g', { transform: 'translate(950, 718)' }, mid);
    mk('rect', { x: -120, y: -74, width: 240, height: 74, fill: '#7c2d12', stroke: '#2c1810', 'stroke-width': 3 }, dinh);
    mk('path', { d: 'M -165,-68 Q -120,-135 0,-152 Q 120,-135 165,-68 Q 145,-56 115,-64 L -115,-64 Q -145,-56 -165,-68 Z', fill: '#b91c1c', stroke: '#450a0a', 'stroke-width': 3.5 }, dinh);
    mk('path', { d: 'M -120,-118 Q 0,-168 120,-118', fill: 'none', stroke: '#f59e0b', 'stroke-width': 4 }, dinh);

    // Bamboo groves & Banyan tree
    buildBamboo(mid, 45, 765, 6, 1.05);
    buildBamboo(mid, 1885, 760, 6, 1.10);
    crowd.push(...buildLivingCrowd(mid, 8, 760));

    // FG: Framing bamboo fronds & warm sunlit grass silhouette
    buildBamboo(fg, -40, 1140, 4, 1.45, '#14532d');
    buildBamboo(fg, 1960, 1140, 4, 1.45, '#14532d');

  } else if (envName === 'vn_battlefield') {
    mk('rect', { x: -300, y: -200, width: 2520, height: 1480, fill: 'url(#env-sky-fire)' }, sky);
    mk('circle', { cx: 960, cy: 480, r: 220, fill: '#f97316', opacity: 0.42 }, sky);
    clouds.push(...buildGhibliClouds(sky, '#fdba74', '#9a3412', 6));

    mk('path', { d: 'M -300,660 L 220,520 L 680,610 L 1120,480 L 1580,590 L 2220,510 L 2220,1200 L -300,1200 Z', fill: '#431407' }, far);
    // Distant army banners fluttering
    for (let i = 0; i < 9; i++) {
      const bx = 140 + i * 210;
      const by = 665 + (i % 3) * 14;
      mk('line', { x1: bx, y1: by, x2: bx, y2: by - 140, stroke: '#1c1917', 'stroke-width': 4 }, mid);
      const flg = mk('path', {
        class: 'sway-tree', 'data-ox': bx, 'data-oy': by - 138,
        d: `M ${bx},${by - 138} Q ${bx + 44},${by - 126} ${bx + 82},${by - 134} L ${bx + 70},${by - 94} Q ${bx + 36},${by - 102} ${bx},${by - 92} Z`,
        fill: i % 2 === 0 ? '#dc2626' : '#eab308', stroke: '#450a0a', 'stroke-width': 2,
      }, mid);
    }
    mk('rect', { x: -300, y: 745, width: 2520, height: 500, fill: '#3b2418' }, mid);
    // Glowing campfire / forge braziers with multi-layer flame
    for (const fx of [290, 1620]) {
      mk('rect', { x: fx - 38, y: 720, width: 76, height: 48, rx: 6, fill: '#27272a', stroke: '#09090b', 'stroke-width': 3 }, mid);
      const fl = mk('g', { transform: `translate(${fx}, 720)` }, mid);
      mk('circle', { cx: 0, cy: -24, r: 95, fill: '#f97316', opacity: 0.25 }, fl);
      mk('path', { d: 'M -34,0 Q -42,-56 0,-96 Q 42,-56 34,0 Z', fill: '#ea580c' }, fl);
      mk('path', { d: 'M -20,0 Q -24,-38 0,-68 Q 24,-38 20,0 Z', fill: '#facc15' }, fl);
      flames.push({ node: fl, x: fx, y: 720 });
    }
    // Foreground dark rocks
    mk('path', { d: 'M -240,1140 L -80,910 L 180,1040 L 240,1180 Z', fill: '#1c0f0a' }, fg);
    mk('path', { d: 'M 2160,1140 L 1940,890 L 1720,1040 L 1660,1180 Z', fill: '#1c0f0a' }, fg);

  } else if (envName === 'asian_horror') {
    mk('rect', { x: -300, y: -200, width: 2520, height: 1480, fill: 'url(#env-sky-night)' }, sky);
    // Giant eerie pale moon behind wispy dark clouds
    mk('circle', { cx: 1420, cy: 230, r: 122, fill: '#e2e8f0', opacity: 0.92 }, sky);
    mk('circle', { cx: 1420, cy: 230, r: 220, fill: '#94a3b8', opacity: 0.16 }, sky);
    clouds.push(...buildGhibliClouds(sky, '#334155', '#0f172a', 5));

    // Ancient yin-yang roofed temple silhouettes + gnarled dead trees
    mk('path', { d: 'M -300,660 Q 420,560 960,640 Q 1520,560 2220,650 L 2220,1200 L -300,1200 Z', fill: '#0f172a' }, far);
    const shrine = mk('g', { transform: 'translate(960, 725)' }, mid);
    mk('rect', { x: -240, y: -220, width: 480, height: 220, fill: '#1e293b', stroke: '#020617', 'stroke-width': 3.5 }, shrine);
    mk('rect', { x: -58, y: -155, width: 116, height: 155, fill: '#090d16', stroke: '#450a0a', 'stroke-width': 3 }, shrine);
    mk('path', { d: 'M -320,-212 Q -220,-290 0,-320 Q 220,-290 320,-212 L 260,-196 L -260,-196 Z', fill: '#0f172a', stroke: '#334155', 'stroke-width': 3 }, shrine);
    // Swinging red glowing lanterns!
    for (const lx of [-210, 210]) {
      const lg = mk('g', { transform: `translate(${lx}, -196)` }, shrine);
      mk('line', { x1: 0, y1: 0, x2: 0, y2: 34, stroke: '#94a3b8', 'stroke-width': 2.5 }, lg);
      mk('circle', { cx: 0, cy: 56, r: 72, fill: '#dc2626', opacity: 0.24 }, lg);
      mk('ellipse', { cx: 0, cy: 56, rx: 22, ry: 30, fill: '#dc2626', stroke: '#450a0a', 'stroke-width': 2.5 }, lg);
      mk('rect', { x: -12, y: 24, width: 24, height: 7, fill: '#18181b' }, lg);
      mk('rect', { x: -12, y: 84, width: 24, height: 7, fill: '#18181b' }, lg);
      lanterns.push({ node: lg, ox: lx, oy: -196, phase: lx * 0.02 });
    }
    mk('rect', { x: -300, y: 725, width: 2520, height: 500, fill: '#111827' }, mid);
    // Gnarled dead foreground branches
    mk('path', { d: 'M -200,1150 Q -60,720 120,460 M -30,780 Q 110,690 240,620', fill: 'none', stroke: '#020617', 'stroke-width': 24, 'stroke-linecap': 'round' }, fg);
    mk('path', { d: 'M 2120,1150 Q 1960,720 1790,480', fill: 'none', stroke: '#020617', 'stroke-width': 24, 'stroke-linecap': 'round' }, fg);

  } else if (envName === 'true_crime_board') {
    // Dark detective office wall + warm spotlight cone + cork evidence board with red string!
    mk('rect', { x: -300, y: -200, width: 2520, height: 1480, fill: '#0f172a' }, sky);
    mk('polygon', { points: '960,-80 160,1120 1760,1120', fill: '#fde68a', opacity: 0.08 }, sky);
    // Giant wooden-framed cork evidence board
    mk('rect', { x: 240, y: 120, width: 1440, height: 690, rx: 10, fill: '#7c5333', stroke: '#3b2414', 'stroke-width': 18 }, far);
    mk('rect', { x: 264, y: 144, width: 1392, height: 642, fill: '#926742', opacity: 0.92 }, far);
    // Pinned crime photos, map & red yarn links (no clutter text, pure visual clues!)
    const cards = [
      { x: 360, y: 210, w: 220, h: 165, r: -4 },
      { x: 840, y: 195, w: 260, h: 185, r: 2 },
      { x: 1330, y: 230, w: 210, h: 160, r: -3 },
      { x: 540, y: 470, w: 230, h: 170, r: 3 },
      { x: 1120, y: 480, w: 250, h: 175, r: -2 },
    ];
    cards.forEach((c) => {
      const cg = mk('g', { transform: `translate(${c.x}, ${c.y}) rotate(${c.r})` }, mid);
      mk('rect', { x: 6, y: 8, width: c.w, height: c.h, fill: '#000000', opacity: 0.35 }, cg);
      mk('rect', { x: 0, y: 0, width: c.w, height: c.h, fill: '#f1f5f9', stroke: '#cbd5e1', 'stroke-width': 2 }, cg);
      mk('rect', { x: 14, y: 14, width: c.w - 28, height: c.h - 46, fill: '#1e293b' }, cg);
      mk('circle', { cx: c.w / 2, cy: 10, r: 7, fill: '#dc2626', stroke: '#7f1d1d', 'stroke-width': 2 }, cg);
    });
    mk('path', {
      d: 'M 470,220 L 970,205 L 1435,240 M 970,205 L 655,480 L 1245,490 L 1435,240',
      fill: 'none', stroke: '#dc2626', 'stroke-width': 3.5, 'stroke-dasharray': '10 6', opacity: 0.88,
    }, mid);
    // Detective wooden desk in foreground bottom
    mk('rect', { x: -300, y: 845, width: 2520, height: 380, fill: '#2c1b12', stroke: '#140c08', 'stroke-width': 4 }, mid);

  } else if (envName === 'well_lookup') {
    // Dramatic vertical lookup from bottom of stone well to circular bright sky + clouds!
    mk('rect', { x: -300, y: -200, width: 2520, height: 1480, fill: '#090d16' }, sky);
    mk('circle', { cx: 960, cy: 480, r: 360, fill: 'url(#env-sky-vn)' }, sky);
    clouds.push(...buildGhibliClouds(sky, '#ffffff', '#bae6fd', 4));
    // Concentric stone well wall framing the sky circle
    mk('path', {
      d: 'M -300,-200 L 2220,-200 L 2220,1280 L -300,1280 Z M 960,120 A 360,360 0 1,0 960,840 A 360,360 0 1,0 960,120 Z',
      fill: '#1e293b', 'fill-rule': 'evenodd',
    }, far);
    for (let r = 365; r <= 780; r += 78) {
      mk('circle', { cx: 960, cy: 480, r, fill: 'none', stroke: '#0f172a', 'stroke-width': 8, opacity: 0.85 }, mid);
    }
    // Delicate leafy vines hanging ONLY along upper well rim (keeping bottom hero crystal clear!)
    for (let i = 0; i < 6; i++) {
      const ang = -Math.PI * 0.92 + (i / 5) * Math.PI * 0.84;
      const vx = 960 + Math.cos(ang) * 356;
      const vy = 480 + Math.sin(ang) * 356;
      mk('ellipse', { cx: vx, cy: vy, rx: 28, ry: 13, fill: '#15803d', stroke: '#052e16', 'stroke-width': 2, transform: `rotate(${(ang * 180 / Math.PI + 90).toFixed(1)}, ${vx.toFixed(1)}, ${vy.toFixed(1)})` }, fg);
    }

  } else if (envName === 'cliff_lookdown') {
    // Dramatic look-down over a dizzying misty abyss / ocean waves below!
    mk('rect', { x: -300, y: -200, width: 2520, height: 1480, fill: '#0b192c' }, sky);
    for (let i = 0; i < 12; i++) {
      const w = mk('ellipse', { cx: 200 + i * 165, cy: 360 + (i % 4) * 135, rx: 120, ry: 22, fill: '#1e3a5f', opacity: 0.65 }, far);
      waves.push({ node: w, x0: 200 + i * 165, phase: i * 0.5 });
    }
    clouds.push(...buildGhibliClouds(far, '#94a3b8', '#334155', 5));
    // Jagged cliff edge looming at bottom/sides of frame
    mk('path', { d: 'M -300,720 L 420,780 L 620,980 L 1280,980 L 1540,760 L 2220,710 L 2220,1280 L -300,1280 Z', fill: '#27272a', stroke: '#09090b', 'stroke-width': 6 }, mid);
    mk('path', { d: 'M -300,720 L 420,780 L 620,980 L -300,1040 Z', fill: '#3f3f46' }, mid);

  } else {
    // myth_temple (default grand golden/epic sanctuary)
    mk('rect', { x: -300, y: -200, width: 2520, height: 1480, fill: 'url(#env-sky-myth)' }, sky);
    mk('circle', { cx: 960, cy: 310, r: 190, fill: '#fde047', opacity: 0.32 }, sky);
    clouds.push(...buildGhibliClouds(sky, '#fef3c7', '#fb923c', 6));
    // Marble pillars with cel-shading
    mk('rect', { x: 260, y: 120, width: 1400, height: 78, fill: '#e2d8c5', stroke: '#44403c', 'stroke-width': 3 }, far);
    for (const px of [330, 620, 910, 1200, 1490]) {
      mk('rect', { x: px, y: 198, width: 78, height: 590, fill: '#dfd3be', stroke: '#44403c', 'stroke-width': 3 }, far);
      mk('rect', { x: px, y: 198, width: 26, height: 590, fill: '#bdb09a', opacity: 0.78 }, far);
    }
    mk('rect', { x: -300, y: 780, width: 2520, height: 480, fill: '#a89a84', stroke: '#44403c', 'stroke-width': 3 }, mid);
    mk('rect', { x: -300, y: 840, width: 2520, height: 420, fill: '#8c7e6a' }, mid);
  }

  return {
    update(t) {
      for (const c of clouds) {
        const x = ((c.x0 + t * c.speed + 360) % 2560) - 360;
        c.node.setAttribute('transform', `translate(${x.toFixed(1)}, ${c.y0}) scale(${c.sc})`);
      }
      for (const s of smokes) {
        const u = (t * 0.35 + s.phase) % 1;
        const sy = s.baseY - u * 90;
        const sx = s.baseX + Math.sin(t * 2.1 + s.phase * 6) * 14 * u;
        s.node.setAttribute('cx', sx.toFixed(1));
        s.node.setAttribute('cy', sy.toFixed(1));
        s.node.setAttribute('r', (8 + u * 18).toFixed(1));
        s.node.setAttribute('opacity', ((1 - u) * 0.38).toFixed(3));
      }
      for (const a of crowd) {
        const dx = Math.sin(t * 0.65 + a.x0 * 0.01) * 42 * a.dir;
        const bob = Math.abs(Math.sin(t * 5.2 + a.x0)) * -4;
        a.node.setAttribute('transform', `translate(${(a.x0 + dx).toFixed(1)}, ${(a.y0 + bob).toFixed(1)}) scale(${a.sc * a.dir}, ${a.sc})`);
      }
      for (const fl of flames) {
        const sx = 0.92 + Math.sin(t * 14 + fl.x) * 0.11;
        const sy = 0.94 + Math.cos(t * 18 + fl.x) * 0.14;
        fl.node.setAttribute('transform', `translate(${fl.x}, ${fl.y}) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`);
      }
      for (const lt of lanterns) {
        const ang = Math.sin(t * 2.2 + lt.phase) * 8.5;
        lt.node.setAttribute('transform', `translate(${lt.ox}, ${lt.oy}) rotate(${ang.toFixed(2)})`);
      }
      for (const w of waves) {
        const dx = Math.sin(t * 1.8 + w.phase) * 18;
        w.node.setAttribute('transform', `translate(${dx.toFixed(1)}, 0)`);
      }
      mid.querySelectorAll('.sway-tree').forEach((n, idx) => {
        const ox = n.getAttribute('data-ox') || 0;
        const oy = n.getAttribute('data-oy') || 0;
        const ang = Math.sin(t * 2.1 + idx * 1.1) * 2.8;
        n.setAttribute('transform', `rotate(${ang.toFixed(2)}, ${ox}, ${oy})`);
      });
    },
  };
}

/**
 * Diegetic Story Prop / Visual Callout Pop-in (synced 1-1 to voice keyword!).
 * Draws pure visual symbols (anvil+armor, forged sword, glowing talisman, clock, clue pin) — NO long text boxes!
 */
export function mountSceneProp(parent, propCfg) {
  const g = mk('g', { opacity: 0 }, parent);
  const { type = 'sword_forge', x = 960, y = 440, scale = 1.0 } = propCfg;
  const inner = mk('g', {}, g);

  // Subtle glowing spotlight halo behind focal prop
  mk('circle', { cx: 0, cy: 0, r: 120, fill: '#facc15', opacity: 0.16 }, inner);

  if (type === 'sword_forge') {
    // Anvil + glowing hot iron blade + sparks
    mk('path', { d: 'M -85,48 L 85,48 L 62,10 L 98,-12 L -75,-12 L -55,10 Z', fill: '#334155', stroke: '#0f172a', 'stroke-width': 3.5 }, inner);
    mk('path', { d: 'M -110,-28 L 78,-28 L 116,-18 L 78,-8 L -110,-8 Z', fill: '#fb923c', stroke: '#fef08a', 'stroke-width': 3 }, inner);
    mk('rect', { x: -136, y: -23, width: 28, height: 10, fill: '#451a03' }, inner);
  } else if (type === 'armor_vn') {
    mk('path', { d: 'M -64,-78 Q 0,-96 64,-78 L 54,64 Q 0,84 -54,64 Z', fill: '#991b1b', stroke: '#0f172a', 'stroke-width': 4 }, inner);
    for (let r = -54; r <= 34; r += 26) {
      for (let c = -36; c <= 36; c += 24) {
        mk('path', { d: `M ${c - 10},${r} Q ${c},${r + 16} ${c + 10},${r}`, fill: 'none', stroke: '#f59e0b', 'stroke-width': 3 }, inner);
      }
    }
  } else if (type === 'talisman_glow') {
    mk('rect', { x: -42, y: -96, width: 84, height: 192, rx: 6, fill: '#facc15', stroke: '#854d0e', 'stroke-width': 4 }, inner);
    mk('path', { d: 'M -22,-66 L 22,-66 M 0,-66 L 0,68 M -24,-18 L 24,-18 M -18,24 Q 0,48 18,22', fill: 'none', stroke: '#dc2626', 'stroke-width': 6, 'stroke-linecap': 'round' }, inner);
  } else if (type === 'clue_lens') {
    mk('circle', { cx: -12, cy: -12, r: 66, fill: '#bae6fd', opacity: 0.35, stroke: '#e2e8f0', 'stroke-width': 10 }, inner);
    mk('line', { x1: 36, y1: 36, x2: 96, y2: 96, stroke: '#78350f', 'stroke-width': 16, 'stroke-linecap': 'round' }, inner);
    mk('circle', { cx: -12, cy: -12, r: 16, fill: '#dc2626', opacity: 0.85 }, inner);
  } else if (type === 'clock_12') {
    mk('circle', { cx: 0, cy: 0, r: 84, fill: '#fef3c7', stroke: '#78350f', 'stroke-width': 8 }, inner);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      mk('line', { x1: Math.cos(a) * 62, y1: Math.sin(a) * 62, x2: Math.cos(a) * 74, y2: Math.sin(a) * 74, stroke: '#1c1917', 'stroke-width': 4 }, inner);
    }
    mk('line', { x1: 0, y1: 0, x2: 0, y2: -54, stroke: '#dc2626', 'stroke-width': 5, 'stroke-linecap': 'round' }, inner);
    mk('line', { x1: 0, y1: 0, x2: 34, y2: -12, stroke: '#1c1917', 'stroke-width': 6, 'stroke-linecap': 'round' }, inner);
  } else if (type === 'dashed_steps') {
    const pts = propCfg.steps || 3;
    for (let i = 0; i < pts; i++) {
      const px = (i - (pts - 1) / 2) * 150;
      if (i > 0) {
        mk('line', { x1: px - 110, y1: 0, x2: px - 40, y2: 0, stroke: '#facc15', 'stroke-width': 5, 'stroke-dasharray': '12 8' }, inner);
      }
      mk('circle', { cx: px, cy: 0, r: 34, fill: '#1e293b', stroke: '#facc15', 'stroke-width': 4 }, inner);
      const tx = mk('text', { x: px, y: 12, 'text-anchor': 'middle', fill: '#facc15', 'font-size': 34, 'font-weight': 900, 'font-family': 'Segoe UI, Arial' }, inner);
      tx.textContent = String(i + 1);
    }
  }

  return {
    update(t, tShow, tHide) {
      if (t < tShow || t > tHide) {
        g.setAttribute('opacity', '0');
        return;
      }
      const enter = Math.min(1, (t - tShow) / 0.32);
      const exit = Math.min(1, (tHide - t) / 0.25);
      const easeBack = 1 + 2.1 * Math.pow(enter - 1, 3) + 1.1 * Math.pow(enter - 1, 2);
      const op = Math.min(enter * 2.5, exit * 2.5, 1);
      const bob = Math.sin((t - tShow) * 3.4) * 6;
      g.setAttribute('opacity', op.toFixed(3));
      g.setAttribute('transform', `translate(${x}, ${(y + bob).toFixed(1)}) scale(${(scale * (0.75 + 0.25 * easeBack)).toFixed(3)})`);
    },
  };
}
