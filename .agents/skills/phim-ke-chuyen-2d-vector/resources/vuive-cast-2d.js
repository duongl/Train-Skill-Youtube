/**
 * Phim Kể Chuyện 2D Vector — Authentic 100% @VuiVe (Vui Vẻ) 2D Chibi-Comic Cast Library
 * Modeled directly from real @VuiVe YouTube video frames:
 * - Chibi 1:1.15 head-to-body ratio; ZERO detached stick necks or robot-jointed legs!
 * - Compact pawn/bell-shaped costumed torso grounded cleanly (hops, tilts, squash-and-stretches!)
 * - Bold uniform digital-ink outer strokes (#111111, 5.5-6.5px at 1920x1080) + fine interior fold/hair strokes
 * - Flat vibrant fills + crisp 1-step cel highlight/shadow; pale warm peach skin (#ffe7db); NO nose
 * - Almond comic eyes with crisp white catchlight (or minimalist dot/slit eyes for Host Mascot)
 * - Deadpan mouthless neutral expression -> expressive comic mouths ('o', 'talk', 'smirk', 'laugh', 'frown') when acting!
 * - Expressive 2D cartoon gesturing hands ('idle', 'think_chin', 'point_up', 'explain_both', 'shock_both', 'hold_prop', 'shrug')
 */

const SVG_NS = 'http://www.w3.org/2000/svg';
const INK = '#121114';

function mk(tag, attrs = {}, parent = null) {
  const n = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
  if (parent) parent.appendChild(n);
  return n;
}

/** Draw expressive @VuiVe-style cartoon hand gestures (bold #121114 ink, 4-finger comic mittens!) */
function buildHandGestures(parent, skinHex, propName = 'none', hasBeard = false) {
  const wrap = mk('g', { class: 'vv-hands' }, parent);

  // 1. think_chin: Hand raised directly under chin (exact King in step_24 & Rapunzel in step_30!)
  const gThink = mk('g', { 'data-pose': 'think_chin', style: 'display:none', transform: hasBeard ? 'translate(34, 14) scale(0.92)' : 'translate(14, -12)' }, wrap);
  mk('path', {
    d: 'M -52,-114 Q -36,-114 -20,-128 Q -2,-136 26,-132 Q 38,-130 36,-118 Q 32,-110 16,-110 '
     + 'Q 30,-106 28,-96 Q 26,-88 12,-88 Q 22,-82 18,-74 Q 10,-66 -18,-68 Q -44,-72 -56,-94 Z',
    fill: skinHex, stroke: INK, 'stroke-width': 5.5, 'stroke-linejoin': 'round',
  }, gThink);
  mk('path', { d: 'M 8,-110 L -14,-110 M 4,-88 L -14,-90', stroke: INK, 'stroke-width': 3.5, 'stroke-linecap': 'round' }, gThink);

  // 2. point_up: Index finger pointing upward decisively beside cheek (exact Witch in step_24!)
  const gPoint = mk('g', { 'data-pose': 'point_up', style: 'display:none', transform: 'translate(18, -8)' }, wrap);
  mk('path', {
    d: 'M 54,-82 Q 44,-120 38,-154 Q 36,-168 50,-168 Q 62,-168 64,-150 L 68,-114 '
     + 'Q 88,-116 90,-100 Q 92,-86 82,-78 Q 88,-66 72,-60 Q 48,-54 38,-74 Q 34,-86 48,-90 Z',
    fill: skinHex, stroke: INK, 'stroke-width': 5.5, 'stroke-linejoin': 'round',
  }, gPoint);
  mk('path', { d: 'M 64,-106 Q 54,-94 66,-84', fill: 'none', stroke: INK, 'stroke-width': 3.5, 'stroke-linecap': 'round' }, gPoint);

  // 3. explain_both: Expressive open-palm twin hands gesturing forward (exact Prince in step_30!)
  const gExplain = mk('g', { 'data-pose': 'explain_both', style: 'display:none' }, wrap);
  // Back raised hand (fingers angled smoothly upward-forward)
  mk('path', {
    d: 'M 22,-92 L 38,-132 Q 44,-142 52,-136 L 46,-116 L 62,-130 Q 70,-124 60,-108 L 72,-112 Q 78,-104 64,-94 L 40,-80 Z',
    fill: skinHex, stroke: INK, 'stroke-width': 5, 'stroke-linejoin': 'round',
  }, gExplain);
  // Front open palm presenting forward with clean 4 cartoon fingers (step_30!)
  mk('path', {
    d: 'M 26,-78 Q 52,-94 94,-84 Q 108,-80 104,-72 L 94,-70 L 114,-64 Q 120,-56 106,-54 L 88,-56 '
     + 'L 108,-48 Q 112,-40 96,-40 L 78,-44 L 94,-36 Q 94,-28 74,-32 Q 42,-34 24,-54 Z',
    fill: skinHex, stroke: INK, 'stroke-width': 5.2, 'stroke-linejoin': 'round',
  }, gExplain);
  mk('path', { d: 'M 68,-74 L 96,-68 M 66,-60 L 98,-54 M 64,-48 L 90,-44', stroke: INK, 'stroke-width': 3, 'stroke-linecap': 'round' }, gExplain);

  // 4. shock_both: Both cute hands thrown up beside cheeks in comedic shock!
  const gShock = mk('g', { 'data-pose': 'shock_both', style: 'display:none' }, wrap);
  for (const sx of [-1, 1]) {
    mk('path', {
      d: `M ${sx * 92},-106 Q ${sx * 124},-142 ${sx * 116},-164 Q ${sx * 102},-174 ${sx * 92},-152 `
       + `Q ${sx * 82},-168 ${sx * 74},-150 Q ${sx * 64},-122 ${sx * 78},-98 Z`,
      fill: skinHex, stroke: INK, 'stroke-width': 5.5, 'stroke-linejoin': 'round',
    }, gShock);
  }

  // 5. angry_fist: Clenched comic fist raised high!
  const gFist = mk('g', { 'data-pose': 'angry_fist', style: 'display:none' }, wrap);
  mk('path', {
    d: 'M 64,-112 Q 62,-148 92,-152 Q 118,-150 118,-122 Q 118,-96 92,-94 Q 68,-94 64,-112 Z',
    fill: skinHex, stroke: INK, 'stroke-width': 5.5, 'stroke-linejoin': 'round',
  }, gFist);
  mk('path', { d: 'M 78,-146 L 78,-118 M 92,-148 L 92,-118 M 106,-144 L 106,-118 M 68,-116 Q 92,-108 112,-116', fill: 'none', stroke: INK, 'stroke-width': 3.5, 'stroke-linecap': 'round' }, gFist);

  // 6. hold_prop: Expressive comic hand gripping character's signature hand-inked prop!
  const gHold = mk('g', { 'data-pose': 'hold_prop', style: 'display:none' }, wrap);
  const propG = mk('g', { transform: 'translate(84, -92) rotate(-14)' }, gHold);
  if (propName === 'mountain_staff') {
    mk('rect', { x: -7, y: -185, width: 14, height: 295, rx: 6, fill: '#854d0e', stroke: INK, 'stroke-width': 5 }, propG);
    for (const ry of [-115, -40, 35]) {
      mk('rect', { x: -9, y: ry, width: 18, height: 11, rx: 3, fill: '#facc15', stroke: INK, 'stroke-width': 3.5 }, propG);
    }
    mk('circle', { cx: 0, cy: -206, r: 44, fill: 'url(#vv-glow-emerald)' }, propG);
    mk('polygon', { points: '0,-244 26,-206 0,-174 -26,-206', fill: '#10b981', stroke: INK, 'stroke-width': 5.5, 'stroke-linejoin': 'round' }, propG);
    mk('polygon', { points: '0,-232 12,-206 0,-188 -12,-206', fill: '#a7f3d0' }, propG);
    mk('path', { d: 'M 8,-178 Q 38,-192 44,-166 Q 22,-158 8,-178 Z', fill: '#22c55e', stroke: INK, 'stroke-width': 4 }, propG);
  } else if (propName === 'trident_sea') {
    mk('rect', { x: -6, y: -175, width: 12, height: 285, rx: 5, fill: '#0284c7', stroke: INK, 'stroke-width': 5 }, propG);
    mk('circle', { cx: 0, cy: -210, r: 48, fill: 'url(#vv-glow-aqua)' }, propG);
    mk('path', {
      d: 'M -46,-238 Q -48,-174 0,-174 Q 48,-174 46,-238 L 32,-224 Q 32,-190 0,-190 Q -32,-190 -32,-224 Z',
      fill: '#facc15', stroke: INK, 'stroke-width': 5.5, 'stroke-linejoin': 'round',
    }, propG);
    mk('polygon', { points: '0,-264 16,-222 8,-182 -8,-182 -16,-222', fill: '#fde047', stroke: INK, 'stroke-width': 5.5, 'stroke-linejoin': 'round' }, propG);
    mk('circle', { cx: 0, cy: -182, r: 12, fill: '#38bdf8', stroke: INK, 'stroke-width': 4 }, propG);
  } else if (propName === 'royal_scepter') {
    mk('rect', { x: -6, y: -105, width: 12, height: 145, rx: 5, fill: '#d97706', stroke: INK, 'stroke-width': 4.5 }, propG);
    mk('circle', { cx: 0, cy: -116, r: 22, fill: '#facc15', stroke: INK, 'stroke-width': 5 }, propG);
    mk('circle', { cx: 0, cy: -116, r: 9, fill: '#dc2626', stroke: INK, 'stroke-width': 3 }, propG);
  } else if (propName === 'scroll_gold') {
    mk('rect', { x: -34, y: -38, width: 68, height: 54, rx: 4, fill: '#fef3c7', stroke: INK, 'stroke-width': 5 }, propG);
    mk('rect', { x: -42, y: -44, width: 14, height: 66, rx: 5, fill: '#facc15', stroke: INK, 'stroke-width': 4.5 }, propG);
    mk('rect', { x: 28, y: -44, width: 14, height: 66, rx: 5, fill: '#facc15', stroke: INK, 'stroke-width': 4.5 }, propG);
  } else if (propName === 'peach_sword') {
    mk('polygon', { points: '0,-210 14,-165 11,-28 -11,-28 -14,-165', fill: '#b45309', stroke: INK, 'stroke-width': 5, 'stroke-linejoin': 'round' }, propG);
    mk('rect', { x: -24, y: -32, width: 48, height: 12, rx: 4, fill: '#facc15', stroke: INK, 'stroke-width': 4.5 }, propG);
    mk('rect', { x: -6, y: -20, width: 12, height: 40, rx: 4, fill: '#451a03', stroke: INK, 'stroke-width': 4 }, propG);
  } else if (propName === 'magnifier') {
    mk('circle', { cx: 0, cy: -74, r: 34, fill: '#bae6fd', opacity: 0.72, stroke: INK, 'stroke-width': 6 }, propG);
    mk('line', { x1: 0, y1: -40, x2: 0, y2: 18, stroke: '#78350f', 'stroke-width': 12, 'stroke-linecap': 'round' }, propG);
  }
  mk('circle', { cx: 84, cy: -92, r: 20, fill: skinHex, stroke: INK, 'stroke-width': 5.5 }, gHold);

  // 7. idle: Pure @VuiVe clean pawn look (arms tucked cleanly inside costume — ZERO stray floating ball!)
  mk('g', { 'data-pose': 'idle' }, wrap);

  return {
    setPose(name) {
      wrap.querySelectorAll('[data-pose]').forEach((n) => {
        n.style.display = (n.getAttribute('data-pose') === name) ? '' : 'none';
      });
    },
  };
}

/** Build authentic @VuiVe Half-Lidded Deadpan Almond Eyes (Story Cast) OR Vertical Dot Eyes (Host Mascot)! */
function buildFaceRig(parent, isHost, isFemale, eyeColor = '#1a1414', skinHex = '#ffe7db') {
  const fg = mk('g', { class: 'vv-face' }, parent);

  const eyeL = mk('g', { transform: 'translate(-27, -10)' }, fg);
  const eyeR = mk('g', { transform: 'translate(27, -10)' }, fg);

  if (isHost) {
    // Signature @VuiVe Host Mascot minimalist vertical oval slit eyes (step_18!)
    mk('rect', { x: -5, y: -20, width: 10, height: 38, rx: 5, fill: INK }, eyeL);
    mk('rect', { x: -5, y: -20, width: 10, height: 38, rx: 5, fill: INK }, eyeR);
  } else {
    // Signature @VuiVe Story Cast relaxed half-lidded almond eyes with bold upper lid & deadpan charm!
    for (const [eg, sx] of [[eyeL, -1], [eyeR, 1]]) {
      mk('path', {
        d: 'M -15,-2 Q 0,-7 15,-2 Q 13,11 0,11 Q -13,11 -15,-2 Z',
        fill: '#ffffff', stroke: INK, 'stroke-width': 4.4, 'stroke-linejoin': 'round',
      }, eg);
      mk('circle', { cx: 1.5, cy: 2, r: 6.8, fill: eyeColor }, eg);
      mk('circle', { cx: 1.5, cy: 2, r: 3.6, fill: INK }, eg);
      mk('circle', { cx: 4.0, cy: -0.5, r: 2.3, fill: '#ffffff' }, eg);
      // Thick signature @VuiVe relaxed top eyelid bar (steps 14, 24, 30!)
      mk('path', { d: 'M -17,-3 Q 0,-9 17,-3', fill: 'none', stroke: INK, 'stroke-width': 6.0, 'stroke-linecap': 'round' }, eg);
      if (isFemale) {
        mk('path', { d: `M ${sx * 15},-3 L ${sx * 22},-9`, stroke: INK, 'stroke-width': 4.4, 'stroke-linecap': 'round' }, eg);
      }
    }
    if (isFemale) {
      mk('ellipse', { cx: -46, cy: 14, rx: 12, ry: 6.5, fill: '#fb7185', opacity: 0.34 }, fg);
      mk('ellipse', { cx: 46, cy: 14, rx: 12, ry: 6.5, fill: '#fb7185', opacity: 0.34 }, fg);
    }
  }

  // Expressive Floating Comic Eyebrows!
  const browL = mk('path', { d: 'M -43,-30 Q -27,-36 -13,-30', fill: 'none', stroke: INK, 'stroke-width': 5.6, 'stroke-linecap': 'round' }, fg);
  const browR = mk('path', { d: 'M 13,-30 Q 27,-36 43,-30', fill: 'none', stroke: INK, 'stroke-width': 5.6, 'stroke-linecap': 'round' }, fg);

  // Expressive Comic Mouths (Deadpan = hidden! Only appears when talking/reacting, 100% @VuiVe style!)
  const mouthG = mk('g', { transform: 'translate(0, 32)' }, fg);
  const mPath = mk('path', { d: '', fill: '#991b1b', stroke: INK, 'stroke-width': 4.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, mouthG);

  // Floating Reaction Icon beside head ('!', '?', 'sweat', 'anger', 'sparkle')
  const reactG = mk('g', { transform: 'translate(-128, -90)', opacity: 0 }, fg);
  const reactText = mk('text', {
    x: 0, y: 0, 'text-anchor': 'middle', 'font-size': 62, 'font-weight': 900,
    'font-family': 'Mali, Comic Sans MS, Segoe UI', fill: INK, stroke: '#ffffff', 'stroke-width': 8, 'paint-order': 'stroke',
  }, reactG);

  return {
    apply(t, expr, mouthOpen, reaction, blinkOffset = 0) {
      const bc = (t + blinkOffset) % 3.5;
      const blink = (bc > 3.34 && bc < 3.46) ? 0.12 : 1.0;
      eyeL.setAttribute('transform', `translate(-27, -10) scale(1, ${blink})`);
      eyeR.setAttribute('transform', `translate(27, -10) scale(1, ${blink})`);

      if (expr === 'anger' || expr === 'determined') {
        browL.setAttribute('d', 'M -46,-36 L -10,-22');
        browR.setAttribute('d', 'M 10,-22 L 46,-36');
      } else if (expr === 'shock') {
        // Signature @VuiVe Host Mascot angled-shock brows (step_18!) vs arched brows for cast
        if (isHost) {
          browL.setAttribute('d', 'M -46,-44 L -14,-28');
          browR.setAttribute('d', 'M 14,-28 L 46,-44');
        } else {
          browL.setAttribute('d', 'M -44,-40 Q -27,-49 -12,-38');
          browR.setAttribute('d', 'M 12,-38 Q 27,-49 44,-40');
        }
      } else if (expr === 'skeptic' || expr === 'smirk') {
        browL.setAttribute('d', 'M -44,-30 L -12,-28');
        browR.setAttribute('d', 'M 12,-36 Q 27,-45 44,-34');
      } else if (expr === 'sad') {
        browL.setAttribute('d', 'M -44,-22 Q -27,-30 -12,-36');
        browR.setAttribute('d', 'M 12,-36 Q 27,-30 44,-22');
      } else {
        browL.setAttribute('d', 'M -43,-30 Q -27,-36 -13,-30');
        browR.setAttribute('d', 'M 13,-30 Q 27,-36 43,-30');
      }

      if (expr === 'shock' && mouthOpen < 0.25) {
        mPath.setAttribute('d', 'M -13,2 A 13,16 0 1,0 13,2 A 13,16 0 1,0 -13,2 Z');
        mPath.setAttribute('fill', '#991b1b');
      } else if (mouthOpen > 0.52) {
        mPath.setAttribute('d', 'M -18,-4 Q 0,-8 18,-4 Q 16,20 0,22 Q -16,20 -18,-4 Z');
        mPath.setAttribute('fill', '#991b1b');
      } else if (mouthOpen > 0.18) {
        mPath.setAttribute('d', 'M -13,-1 Q 0,-4 13,-1 Q 11,12 0,13 Q -11,12 -13,-1 Z');
        mPath.setAttribute('fill', '#991b1b');
      } else if (expr === 'smirk' || expr === 'happy') {
        mPath.setAttribute('d', 'M -14,2 Q 2,12 16,-2');
        mPath.setAttribute('fill', 'none');
      } else if (expr === 'anger') {
        mPath.setAttribute('d', 'M -14,10 Q 0,-2 14,10');
        mPath.setAttribute('fill', 'none');
      } else if (expr === 'sad') {
        mPath.setAttribute('d', 'M -12,10 Q 0,0 12,10');
        mPath.setAttribute('fill', 'none');
      } else {
        mPath.setAttribute('d', '');
        mPath.setAttribute('fill', 'none');
      }

      if (reaction) {
        reactG.setAttribute('opacity', '1');
        const map = { bang: '!', question: '?', sweat: '💧', anger: '💢', sparkle: '✨' };
        reactText.textContent = map[reaction] || reaction;
        reactText.setAttribute('fill', reaction === 'anger' ? '#dc2626' : INK);
        const pop = 1 + 0.08 * Math.sin(t * 9);
        const rot = reaction === 'bang' ? -12 : 0;
        reactG.setAttribute('transform', `translate(-128, -92) rotate(${rot}) scale(${pop.toFixed(3)})`);
      } else {
        reactG.setAttribute('opacity', '0');
      }
    },
  };
}

/**
 * Create a 100% @VuiVe-Style Chibi-Comic 2D Character Rig anchored cleanly at bottom hem center (0, 0).
 * Archetypes:
 *  - 'host_vuive'  (Kênh Vui Vẻ Mascot — boxy rounded head, spiky magenta-pink hair with highlight, yellow tee + purple sling bag!)
 *  - 'son_tinh'    (Thần Núi Tản Viên — voluminous dark warrior hair, Đông Sơn gold-emerald diadem + twin Lac feathers, green-gold cloak)
 *  - 'thuy_tinh'   (Thần Biển — wild billowing ocean-blue wave hair, coral-gold sea crown, aqua scale cloak)
 *  - 'vua_hung'    (Vua Hùng — ornate crimson-gold Đông Sơn crown, hand-inked silver mustache & beard, royal crimson-gold robe!)
 *  - 'my_nuong'    (Công chúa Mỵ Nương — Rapunzel-lush cascading long dark hair + golden hairpin, crimson-gold silk gown!)
 *  - 'thai_bach'   (Tiên ông Thái Bạch Kim Tinh — fluffy silver hair & long beard, pearl-white gold-trimmed robe!)
 *  - 'jiangshi'    (Cương thi chuẩn thumbnail @VuiVe — mũ quan nhà Thanh, lá bùa vàng dán trán, da xanh lá!)
 *  - 'villager'    (Dân làng Văn Lang áo nâu/chàm duyên dáng)
 */
export function createVuiVeCharacter(parentSvg, cfg = {}) {
  const role = cfg.archetype || 'host_vuive';
  const sc = cfg.scale ?? 1.0;
  const flip = cfg.flip ? -1 : 1;

  const root = mk('g', { class: 'vv-char', transform: `translate(${cfg.x ?? 960}, ${cfg.y ?? 860})` }, parentSvg);
  // Soft subtle comic ground shadow directly under pawn body hem
  mk('ellipse', { cx: 0, cy: 4, rx: 78 * sc, ry: 18 * sc, fill: '#000000', opacity: 0.22 }, root);

  const animG = mk('g', {}, root);
  const flipG = mk('g', { transform: `scale(${sc * flip}, ${sc})` }, animG);

  const skinMap = {
    thuy_tinh: '#e0f4ff',
    jiangshi:  '#9dd49a',
    son_tinh:  '#f5d5be',
  };
  const skin = skinMap[role] || '#ffe7db';

  // ---- LAYER 1: BACK HAIR / BACK CLOAK (drawn cleanly behind body & head!) ----
  const backLayer = mk('g', { class: 'vv-back' }, flipG);
  if (role === 'my_nuong') {
    // Lush Rapunzel-like cascading dark hair flowing down to bottom hem with curled tail (like step_30!)
    mk('path', {
      d: 'M -82,-275 Q -108,-160 -106,-18 Q -138,-6 -144,-34 Q -120,-32 -118,-10 Q -85,12 85,4 Q 108,-20 96,-145 Q 92,-250 76,-275 Z',
      fill: '#1e1b22', stroke: INK, 'stroke-width': 6, 'stroke-linejoin': 'round',
    }, backLayer);
    mk('path', { d: 'M -78,-140 Q -84,-60 -78,-18 M 68,-130 Q 74,-60 68,-18', fill: 'none', stroke: '#3f3b4a', 'stroke-width': 3.5, 'stroke-linecap': 'round' }, backLayer);
  } else if (role === 'thuy_tinh') {
    // Wild billowing wavy ocean-blue curly hair (inspired by Witch in step_24 & Louis XIV in step_16!)
    mk('path', {
      d: 'M -86,-290 Q -134,-265 -120,-212 Q -146,-172 -114,-122 Q -128,-74 -84,-52 L 88,-52 Q 130,-78 118,-128 Q 144,-175 118,-218 Q 130,-268 84,-290 Z',
      fill: '#0c4a6e', stroke: INK, 'stroke-width': 6, 'stroke-linejoin': 'round',
    }, backLayer);
    mk('path', { d: 'M -98,-195 Q -108,-140 -90,-95 M 98,-195 Q 108,-140 90,-95', fill: 'none', stroke: '#38bdf8', 'stroke-width': 3.5, 'stroke-linecap': 'round', opacity: 0.7 }, backLayer);
  } else if (role === 'son_tinh') {
    // Flowing dark green mountain cloak behind compact body
    mk('path', {
      d: 'M -68,-132 Q -96,-64 -102,4 L 102,4 Q 96,-64 68,-132 Z',
      fill: '#14532d', stroke: INK, 'stroke-width': 6, 'stroke-linejoin': 'round',
    }, backLayer);
  } else if (role === 'vua_hung') {
    mk('path', {
      d: 'M -74,-134 Q -108,-58 -114,4 L 114,4 Q 108,-58 74,-134 Z',
      fill: '#7f1d1d', stroke: INK, 'stroke-width': 6, 'stroke-linejoin': 'round',
    }, backLayer);
  }

  // ---- LAYER 2: COMPACT PAWN / BELL-SHAPED COSTUMED TORSO (100% @VuiVe — ZERO stick legs!) ----
  const bodyG = mk('g', { class: 'vv-body' }, flipG);
  if (role === 'host_vuive') {
    // Signature @VuiVe yellow tee + purple crossbody sling bag (step_18!)
    mk('path', { d: 'M -52,-132 Q 0,-142 52,-132 L 66,0 Q 0,10 -66,0 Z', fill: '#facc15', stroke: INK, 'stroke-width': 6, 'stroke-linejoin': 'round' }, bodyG);
    // Purple crossbody bag strap + pouch
    mk('path', { d: 'M -46,-128 L 54,-22 L 42,-8 L -54,-112 Z', fill: '#5b468c', stroke: INK, 'stroke-width': 5 }, bodyG);
    mk('ellipse', { cx: 12, cy: -52, rx: 32, ry: 20, fill: '#7c5cbf', stroke: INK, 'stroke-width': 5, transform: 'rotate(38, 12, -52)' }, bodyG);
  } else if (role === 'son_tinh') {
    // Rich emerald-green Đông Sơn warrior tunic + gold sun & mountain motif + leather belt!
    mk('path', { d: 'M -58,-134 Q 0,-144 58,-134 L 74,0 Q 0,12 -74,0 Z', fill: '#15803d', stroke: INK, 'stroke-width': 6, 'stroke-linejoin': 'round' }, bodyG);
    // Subtle 2-tone cel shadow on left side
    mk('path', { d: 'M -58,-134 L -18,-138 L -28,5 L -74,0 Z', fill: '#166534', opacity: 0.72 }, bodyG);
    // Gold Đông Sơn sun emblem & zigzag mountain trim
    mk('circle', { cx: 6, cy: -86, r: 20, fill: '#facc15', stroke: INK, 'stroke-width': 4 }, bodyG);
    mk('circle', { cx: 6, cy: -86, r: 9, fill: '#10b981', stroke: INK, 'stroke-width': 3 }, bodyG);
    mk('rect', { x: -66, y: -48, width: 132, height: 18, rx: 4, fill: '#92400e', stroke: INK, 'stroke-width': 4.5 }, bodyG);
    mk('rect', { x: -12, y: -52, width: 24, height: 26, rx: 4, fill: '#facc15', stroke: INK, 'stroke-width': 4 }, bodyG);
  } else if (role === 'thuy_tinh') {
    // Deep ocean-blue sea-scale royal armor + glowing aqua wave trim + silver belt!
    mk('path', { d: 'M -56,-134 Q 0,-144 56,-134 L 72,0 Q 0,12 -72,0 Z', fill: '#0284c7', stroke: INK, 'stroke-width': 6, 'stroke-linejoin': 'round' }, bodyG);
    mk('path', { d: 'M -56,-134 L -16,-138 L -26,5 L -72,0 Z', fill: '#0369a1', opacity: 0.75 }, bodyG);
    for (const wy of [-102, -82, -62]) {
      mk('path', { d: `M -42,${wy} Q -28,${wy + 10} -14,${wy} Q 0,${wy + 10} 14,${wy} Q 28,${wy + 10} 42,${wy}`, fill: 'none', stroke: '#7dd3fc', 'stroke-width': 3.5, 'stroke-linecap': 'round' }, bodyG);
    }
    mk('rect', { x: -64, y: -44, width: 128, height: 16, rx: 4, fill: '#0c4a6e', stroke: INK, 'stroke-width': 4.5 }, bodyG);
    mk('circle', { cx: 0, cy: -36, r: 12, fill: '#38bdf8', stroke: INK, 'stroke-width': 4 }, bodyG);
    // Cute spiky aqua sea-fin shoulder guards
    mk('polygon', { points: '-54,-128 -86,-148 -64,-104', fill: '#38bdf8', stroke: INK, 'stroke-width': 4.5, 'stroke-linejoin': 'round' }, bodyG);
    mk('polygon', { points: '54,-128 86,-148 64,-104', fill: '#38bdf8', stroke: INK, 'stroke-width': 4.5, 'stroke-linejoin': 'round' }, bodyG);
  } else if (role === 'vua_hung') {
    // Regal crimson-gold Văn Lang royal robe (modeled after ornate Francis II robe in step_14/16!)
    mk('path', { d: 'M -62,-134 Q 0,-144 62,-134 L 82,0 Q 0,14 -82,0 Z', fill: '#b91c1c', stroke: INK, 'stroke-width': 6, 'stroke-linejoin': 'round' }, bodyG);
    // White-gold royal mantle collar + golden front stole!
    mk('path', { d: 'M -56,-132 Q 0,-106 56,-132 L 42,-82 Q 0,-64 -42,-82 Z', fill: '#fef3c7', stroke: INK, 'stroke-width': 4.5 }, bodyG);
    mk('rect', { x: -16, y: -112, width: 32, height: 114, fill: '#facc15', stroke: INK, 'stroke-width': 4.5 }, bodyG);
    mk('circle', { cx: 0, cy: -84, r: 16, fill: '#dc2626', stroke: INK, 'stroke-width': 4 }, bodyG);
    mk('path', { d: 'M -74,-18 L 74,-18', stroke: '#facc15', 'stroke-width': 7 }, bodyG);
  } else if (role === 'my_nuong') {
    // Graceful magenta-crimson Văn Lang silk gown with golden waist sash (inspired by Rapunzel in step_30!)
    mk('path', { d: 'M -48,-132 Q 0,-140 48,-132 L 74,0 Q 0,12 -74,0 Z', fill: '#be123c', stroke: INK, 'stroke-width': 6, 'stroke-linejoin': 'round' }, bodyG);
    mk('path', { d: 'M -24,-132 L 0,-86 L 24,-132 Z', fill: '#fde68a', stroke: INK, 'stroke-width': 4 }, bodyG);
    mk('path', { d: 'M -14,-74 L 14,-74 L 28,4 L -28,4 Z', fill: '#fb7185', stroke: INK, 'stroke-width': 4 }, bodyG);
    mk('rect', { x: -50, y: -76, width: 100, height: 14, rx: 4, fill: '#facc15', stroke: INK, 'stroke-width': 4 }, bodyG);
  } else if (role === 'thai_bach') {
    mk('path', { d: 'M -56,-134 Q 0,-142 56,-134 L 76,0 Q 0,12 -76,0 Z', fill: '#f8fafc', stroke: INK, 'stroke-width': 6, 'stroke-linejoin': 'round' }, bodyG);
    mk('path', { d: 'M -36,-132 L 0,-72 L 36,-132', fill: 'none', stroke: '#eab308', 'stroke-width': 7 }, bodyG);
    mk('rect', { x: -62, y: -50, width: 124, height: 15, rx: 4, fill: '#eab308', stroke: INK, 'stroke-width': 4.5 }, bodyG);
  } else if (role === 'jiangshi') {
    // Authentic @VuiVe thumbnail Jiangshi Qing official robe (step_4!)
    mk('path', { d: 'M -58,-134 Q 0,-142 58,-134 L 76,0 Q 0,12 -76,0 Z', fill: '#1d4ed8', stroke: INK, 'stroke-width': 6, 'stroke-linejoin': 'round' }, bodyG);
    mk('rect', { x: -26, y: -96, width: 52, height: 42, rx: 3, fill: '#facc15', stroke: INK, 'stroke-width': 4.5 }, bodyG);
    mk('circle', { cx: 0, cy: -75, r: 10, fill: '#dc2626' }, bodyG);
  } else {
    mk('path', { d: 'M -54,-134 Q 0,-142 54,-134 L 68,0 Q 0,10 -68,0 Z', fill: cfg.color || '#92400e', stroke: INK, 'stroke-width': 6, 'stroke-linejoin': 'round' }, bodyG);
    mk('rect', { x: -58, y: -48, width: 116, height: 14, rx: 3, fill: '#451a03', stroke: INK, 'stroke-width': 4 }, bodyG);
  }

  // ---- LAYER 3: CHARMING CHIBI HEAD NESTED DIRECTLY ON COLLAR (ZERO FLOATING NECK!) ----
  const headG = mk('g', { transform: 'translate(0, -214)' }, flipG);

  if (role === 'host_vuive') {
    // Signature @VuiVe boxy rounded-jaw chibi mascot head + flat-top spiky magenta-pink hair (step_18!)
    mk('path', {
      d: 'M -74,-62 L 74,-62 L 74,42 Q 72,76 28,84 L -28,84 Q -72,76 -74,42 Z',
      fill: skin, stroke: INK, 'stroke-width': 6.5, 'stroke-linejoin': 'round',
    }, headG);
    // Signature spiky magenta-pink hair with lighter pink top highlight arc!
    mk('path', {
      d: 'M -76,-48 Q -98,-64 -84,-86 L -54,-88 L -64,-108 L -18,-96 L -8,-116 L 34,-98 L 54,-114 L 82,-86 Q 94,-52 78,24 L 66,-44 L -68,-44 Z',
      fill: '#db4b7c', stroke: INK, 'stroke-width': 6.5, 'stroke-linejoin': 'round',
    }, headG);
    mk('path', { d: 'M -46,-82 Q 8,-92 52,-76', fill: 'none', stroke: '#f9a8d4', 'stroke-width': 10, 'stroke-linecap': 'round', opacity: 0.72 }, headG);
  } else {
    // Signature @VuiVe adorable chubby-cheek rounded chibi head (steps 14, 16, 24, 30!)
    mk('path', {
      d: 'M -86,-22 Q -88,-96 0,-98 Q 88,-96 86,-22 Q 92,48 56,74 Q 0,92 -56,74 Q -92,48 -86,-22 Z',
      fill: skin, stroke: INK, 'stroke-width': 6.5, 'stroke-linejoin': 'round',
    }, headG);
  }

  // ---- LAYER 4: FACE (Almond Eyes + Floating Brows + Deadpan/Comic Mouth + Reaction Pop) ----
  const isFemale = role === 'my_nuong';
  const eyeColor = role === 'thuy_tinh' ? '#0284c7' : role === 'my_nuong' ? '#2c1810' : '#1a1414';
  const faceRig = buildFaceRig(headG, role === 'host_vuive', isFemale, eyeColor, skin);

  // Hand-inked mustache & beard for Vua Hùng & Thái Bạch (like nobles in step_16!)
  if (role === 'vua_hung' || role === 'thai_bach') {
    const bLen = role === 'thai_bach' ? 128 : 96;
    mk('path', {
      d: `M -36,56 Q -42,${62 + bLen * 0.6} 0,${56 + bLen} Q 42,${62 + bLen * 0.6} 36,56 Q 0,68 -36,56 Z`,
      fill: '#f1f5f9', stroke: INK, 'stroke-width': 5.5, 'stroke-linejoin': 'round',
    }, headG);
    mk('path', {
      d: 'M -52,42 Q -26,24 0,38 Q 26,24 52,42 Q 36,58 0,48 Q -36,58 -52,42 Z',
      fill: '#f8fafc', stroke: INK, 'stroke-width': 5, 'stroke-linejoin': 'round',
    }, headG);
  }

  // ---- LAYER 5: FRONT HAIR BANGS & ORNATE HAND-INKED CROWNS ----
  const crownG = mk('g', { class: 'vv-crown' }, headG);
  if (role === 'son_tinh') {
    // Voluminous dynamic warrior bangs + Đông Sơn golden sun diadem + emerald jewel + twin curved Lạc feathers!
    mk('path', {
      d: 'M -92,-24 Q -98,-108 0,-112 Q 98,-108 92,-24 Q 76,-58 48,-52 L 32,-30 L 14,-56 L -14,-34 L -32,-58 Q -66,-56 -92,-24 Z',
      fill: '#231c1a', stroke: INK, 'stroke-width': 6, 'stroke-linejoin': 'round',
    }, crownG);
    mk('path', { d: 'M -86,-66 Q 0,-88 86,-66 L 82,-46 Q 0,-68 -82,-46 Z', fill: '#facc15', stroke: INK, 'stroke-width': 5.5, 'stroke-linejoin': 'round' }, crownG);
    mk('circle', { cx: 0, cy: -66, r: 16, fill: '#10b981', stroke: INK, 'stroke-width': 4.5 }, crownG);
    mk('path', { d: 'M -22,-98 Q -52,-162 -76,-176 Q -28,-148 -4,-98 Z', fill: '#f59e0b', stroke: INK, 'stroke-width': 5, 'stroke-linejoin': 'round' }, crownG);
    mk('path', { d: 'M 10,-102 Q 34,-172 64,-184 Q 36,-142 22,-98 Z', fill: '#22c55e', stroke: INK, 'stroke-width': 5, 'stroke-linejoin': 'round' }, crownG);
  } else if (role === 'thuy_tinh') {
    // Flowing wave bangs + ornate golden-aqua coral crown!
    mk('path', {
      d: 'M -90,-26 Q -94,-106 0,-110 Q 94,-106 90,-26 Q 68,-60 32,-52 L 10,-32 L -16,-56 Q -58,-56 -90,-26 Z',
      fill: '#0c4a6e', stroke: INK, 'stroke-width': 6, 'stroke-linejoin': 'round',
    }, crownG);
    mk('path', {
      d: 'M -76,-68 L -68,-132 L -30,-94 L 0,-156 L 30,-94 L 68,-132 L 76,-68 Q 0,-52 -76,-68 Z',
      fill: '#38bdf8', stroke: INK, 'stroke-width': 6, 'stroke-linejoin': 'round',
    }, crownG);
    mk('path', { d: 'M -76,-68 Q 0,-52 76,-68 L 74,-52 Q 0,-36 -74,-52 Z', fill: '#facc15', stroke: INK, 'stroke-width': 5 }, crownG);
    mk('circle', { cx: 0, cy: -86, r: 14, fill: '#fde047', stroke: INK, 'stroke-width': 4.5 }, crownG);
  } else if (role === 'vua_hung') {
    // Rich hand-inked crimson-gold Đông Sơn Crown (inspired by Francis II's ornate crown in step_14!)
    mk('path', { d: 'M -86,-30 Q -88,-96 0,-98 Q 88,-96 86,-30 Q 48,-58 0,-58 Q -48,-58 -86,-30 Z', fill: '#e2e8f0', stroke: INK, 'stroke-width': 5.5 }, crownG);
    // Crimson velvet dome + golden boat rim + 5 Lạc bird feathers
    mk('path', { d: 'M -78,-68 Q -74,-146 0,-152 Q 74,-146 78,-68 Z', fill: '#dc2626', stroke: INK, 'stroke-width': 6 }, crownG);
    mk('path', { d: 'M -92,-64 Q 0,-40 92,-64 L 84,-98 Q 0,-74 -84,-98 Z', fill: '#facc15', stroke: INK, 'stroke-width': 6, 'stroke-linejoin': 'round' }, crownG);
    for (const [fx, fh] of [[-46, -172], [0, -196], [46, -172]]) {
      mk('path', { d: `M ${fx - 12},-96 Q ${fx * 1.15},${fh} ${fx + 12},-96 Z`, fill: fx === 0 ? '#facc15' : '#fde047', stroke: INK, 'stroke-width': 4.5, 'stroke-linejoin': 'round' }, crownG);
    }
    mk('circle', { cx: 0, cy: -74, r: 15, fill: '#dc2626', stroke: INK, 'stroke-width': 4.5 }, crownG);
  } else if (role === 'my_nuong') {
    // Graceful parted curtain bangs + lush high chignon + golden Lạc hairpin (like Rapunzel in step_30!)
    mk('circle', { cx: 0, cy: -116, r: 34, fill: '#1e1b22', stroke: INK, 'stroke-width': 6 }, crownG);
    mk('line', { x1: -56, y1: -124, x2: 58, y2: -108, stroke: '#facc15', 'stroke-width': 9, 'stroke-linecap': 'round' }, crownG);
    mk('line', { x1: -56, y1: -124, x2: 58, y2: -108, stroke: INK, 'stroke-width': 3, 'stroke-linecap': 'round', opacity: 0.45 }, crownG);
    mk('path', {
      d: 'M -86,-22 Q -90,-102 0,-104 Q 90,-102 86,-22 Q 56,-62 12,-54 Q 0,-64 -12,-54 Q -56,-62 -86,-22 Z',
      fill: '#1e1b22', stroke: INK, 'stroke-width': 6, 'stroke-linejoin': 'round',
    }, crownG);
    mk('path', { d: 'M -64,-74 Q 0,-98 64,-74', fill: 'none', stroke: '#facc15', 'stroke-width': 9, 'stroke-linecap': 'round' }, crownG);
    mk('circle', { cx: 0, cy: -86, r: 11, fill: '#fb7185', stroke: INK, 'stroke-width': 4 }, crownG);
  } else if (role === 'thai_bach') {
    mk('circle', { cx: 0, cy: -116, r: 28, fill: '#f8fafc', stroke: INK, 'stroke-width': 5.5 }, crownG);
    mk('line', { x1: -44, y1: -116, x2: 44, y2: -116, stroke: '#eab308', 'stroke-width': 8, 'stroke-linecap': 'round' }, crownG);
    mk('path', { d: 'M -88,-24 Q -90,-102 0,-104 Q 90,-102 88,-24 Q 48,-58 0,-58 Q -48,-58 -88,-24 Z', fill: '#f8fafc', stroke: INK, 'stroke-width': 6 }, crownG);
  } else if (role === 'jiangshi') {
    // Authentic @VuiVe thumbnail Jiangshi hat + glowing yellow paper talisman on forehead!
    mk('ellipse', { cx: 0, cy: -66, rx: 102, ry: 26, fill: '#1e293b', stroke: INK, 'stroke-width': 6 }, crownG);
    mk('path', { d: 'M -74,-68 Q 0,-142 74,-68 Z', fill: '#b91c1c', stroke: INK, 'stroke-width': 6 }, crownG);
    mk('circle', { cx: 0, cy: -118, r: 14, fill: '#facc15', stroke: INK, 'stroke-width': 4.5 }, crownG);
    mk('rect', { x: -18, y: -58, width: 36, height: 82, rx: 4, fill: '#facc15', stroke: INK, 'stroke-width': 5 }, crownG);
    mk('path', { d: 'M -8,-42 L 8,-42 M 0,-42 L 0,8 M -10,-18 L 10,-18', stroke: '#dc2626', 'stroke-width': 4.5, 'stroke-linecap': 'round' }, crownG);
  } else if (role !== 'host_vuive') {
    mk('path', { d: 'M -88,-24 Q -90,-104 0,-106 Q 90,-104 88,-24 Q 44,-56 0,-56 Q -44,-56 -88,-24 Z', fill: '#2c1e16', stroke: INK, 'stroke-width': 6 }, crownG);
  }

  // ---- LAYER 6: EXPRESSIVE CARTOON GESTURE HANDS (Act out every line like @VuiVe!) ----
  const hasBeard = role === 'vua_hung' || role === 'thai_bach';
  const hands = buildHandGestures(flipG, skin, cfg.prop || 'none', hasBeard);

  return {
    root,
    render(t, st = {}) {
      const x = st.x ?? cfg.x ?? 960;
      const y = st.y ?? cfg.y ?? 860;
      const curFlip = (st.flip ?? cfg.flip) ? -1 : 1;
      const curScale = st.scale ?? sc;
      const pose = st.pose || (cfg.prop && cfg.prop !== 'none' ? 'hold_prop' : 'idle');
      const expr = st.expr || 'calm';
      const mouthOpen = st.mouthOpen ?? 0;
      const reaction = st.reaction || null;

      root.setAttribute('transform', `translate(${x.toFixed(1)}, ${y.toFixed(1)})`);
      flipG.setAttribute('transform', `scale(${(curScale * curFlip).toFixed(3)}, ${curScale.toFixed(3)})`);

      // Signature @VuiVe snappy comic hop-talk & squash-and-stretch!
      const hopPhase = st.walk ? Math.abs(Math.sin(t * 7.5)) * 22 : mouthOpen * 10 * Math.abs(Math.sin(t * 10.5));
      const tilt = st.walk ? Math.sin(t * 7.5) * 4.5 : (mouthOpen > 0.15 ? Math.sin(t * 6.5) * 2.6 : Math.sin(t * 1.8) * 0.9);
      const sx = 1 + mouthOpen * 0.032 * Math.sin(t * 10.5);
      const sy = 1 / sx;
      // Snappy pop-in bounce when character first enters a shot
      const enter = st.enterT != null ? Math.min(1, st.enterT / 0.28) : 1;
      const pop = enter < 1 ? (1 + 2.2 * Math.pow(enter - 1, 3) + 1.2 * Math.pow(enter - 1, 2)) : 1;

      animG.setAttribute('transform',
        `translate(0, ${(-hopPhase).toFixed(1)}) rotate(${tilt.toFixed(2)}, 0, -40) scale(${(sx * pop).toFixed(3)}, ${(sy * pop).toFixed(3)})`
      );

      hands.setPose(pose);
      faceRig.apply(t, expr, mouthOpen, reaction, cfg.blinkOffset || 0);
    },
  };
}
