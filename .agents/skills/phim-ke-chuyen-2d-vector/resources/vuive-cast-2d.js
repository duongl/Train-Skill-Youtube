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
function buildHandGestures(parent, skinHex, propName = 'none', hasBeard = false, sleeve = '#0284c7') {
  const wrap = mk('g', { class: 'vv-hands' }, parent);

  function arm(parent, side, bent = false) {
    const path = bent ? 'M43 -100 Q72 -57 93 -107' : 'M42 -110 Q79 -61 92 -104';
    mk('path',{d:path, transform:'scale('+side+',1)', fill:'none',stroke:INK,'stroke-width':33,'stroke-linecap':'round'},parent);
    mk('path',{d:path, transform:'scale('+side+',1)', fill:'none',stroke:sleeve,'stroke-width':23,'stroke-linecap':'round'},parent);
  }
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
  gExplain.firstElementChild.setAttribute('transform','scale(-1,1) translate(12,7)');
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
    arm(gShock, sx);
    mk('path', {
      d: `M ${sx * 92},-106 Q ${sx * 124},-142 ${sx * 116},-164 Q ${sx * 102},-174 ${sx * 92},-152 `
       + `Q ${sx * 82},-168 ${sx * 74},-150 Q ${sx * 64},-122 ${sx * 78},-98 Z`,
      fill: skinHex, stroke: INK, 'stroke-width': 5.5, 'stroke-linejoin': 'round',
    }, gShock);
  }

  // 5. angry_fist: Clenched comic fist raised high!
  const gFist = mk('g', { 'data-pose': 'angry_fist', style: 'display:none' }, wrap);
  arm(gFist, 1, true);
  mk('path', {
    d: 'M 64,-112 Q 62,-148 92,-152 Q 118,-150 118,-122 Q 118,-96 92,-94 Q 68,-94 64,-112 Z',
    fill: skinHex, stroke: INK, 'stroke-width': 5.5, 'stroke-linejoin': 'round',
  }, gFist);
  mk('path', { d: 'M 78,-146 L 78,-118 M 92,-148 L 92,-118 M 106,-144 L 106,-118 M 68,-116 Q 92,-108 112,-116', fill: 'none', stroke: INK, 'stroke-width': 3.5, 'stroke-linecap': 'round' }, gFist);

  // 6. hold_prop: Expressive comic hand gripping character's signature hand-inked prop angled cleanly OUTWARD from face!
  const gHold = mk('g', { 'data-pose': 'hold_prop', style: 'display:none' }, wrap);
  const propG = mk('g', { transform: 'translate(92, -92) rotate(12)' }, gHold);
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
  } else if (propName === 'sky_pillar') {
    mk('rect', { x: -20, y: -210, width: 40, height: 270, rx: 8, fill: '#94a3b8', stroke: INK, 'stroke-width': 5.5 }, propG);
    mk('rect', { x: -34, y: -224, width: 68, height: 24, rx: 6, fill: '#cbd5e1', stroke: INK, 'stroke-width': 5 }, propG);
    mk('path', { d: 'M -12,-160 L 10,-150 M -10,-90 L 12,-76', stroke: '#475569', 'stroke-width': 4, 'stroke-linecap': 'round' }, propG);
  } else if (propName === 'bamboo_bundle') {
    for (const [bx, rot] of [[-12, -8], [0, 0], [12, 8]]) {
      const bg = mk('g', { transform: `translate(${bx}, 0) rotate(${rot})` }, propG);
      mk('rect', { x: -7, y: -215, width: 14, height: 260, rx: 5, fill: '#eab308', stroke: INK, 'stroke-width': 4.5 }, bg);
      for (const ny of [-165, -110, -55, 0]) mk('line', { x1: -8, y1: ny, x2: 8, y2: ny, stroke: INK, 'stroke-width': 4 }, bg);
    }
    mk('path', { d: 'M -8,-210 Q -48,-248 -20,-260 Q 4,-240 -8,-210 Z M 8,-205 Q 52,-242 28,-258 Q 2,-234 8,-205 Z', fill: '#22c55e', stroke: INK, 'stroke-width': 4.5 }, propG);
  } else if (propName === 'bamboo_cane') {
    mk('rect', { x: -6, y: -175, width: 12, height: 280, rx: 5, fill: '#ca8a04', stroke: INK, 'stroke-width': 5 }, propG);
    for (const ny of [-120, -60, 0, 55]) mk('line', { x1: -7, y1: ny, x2: 7, y2: ny, stroke: INK, 'stroke-width': 4 }, propG);
    mk('path', { d: 'M -6,-165 Q 24,-192 28,-162 Q 10,-152 -6,-165 Z', fill: '#22c55e', stroke: INK, 'stroke-width': 4 }, propG);
  } else if (propName === 'lotus_lamp') {
    mk('circle', { cx: 0, cy: -102, r: 44, fill: 'url(#vv-glow-warm)' }, propG);
    mk('path', { d: 'M -34,-82 Q -22,-132 0,-138 Q 22,-132 34,-82 Q 0,-68 -34,-82 Z', fill: '#fb7185', stroke: INK, 'stroke-width': 5, 'stroke-linejoin': 'round' }, propG);
    mk('path', { d: 'M -16,-84 Q 0,-126 16,-84 Z', fill: '#fde047', stroke: INK, 'stroke-width': 4 }, propG);
    mk('rect', { x: -5, y: -74, width: 10, height: 95, rx: 4, fill: '#d97706', stroke: INK, 'stroke-width': 4.5 }, propG);
  } else if (propName === 'tran_sword') {
    mk('polygon', { points: '0,-228 15,-178 12,-28 -12,-28 -15,-178', fill: '#e2e8f0', stroke: INK, 'stroke-width': 5, 'stroke-linejoin': 'round' }, propG);
    mk('line', { x1: 0, y1: -210, x2: 0, y2: -34, stroke: '#94a3b8', 'stroke-width': 3.5 }, propG);
    mk('path', { d: 'M -32,-32 Q 0,-18 32,-32 L 26,-16 Q 0,-6 -26,-16 Z', fill: '#facc15', stroke: INK, 'stroke-width': 4.5, 'stroke-linejoin': 'round' }, propG);
    mk('rect', { x: -7, y: -18, width: 14, height: 46, rx: 4, fill: '#991b1b', stroke: INK, 'stroke-width': 4.5 }, propG);
    mk('circle', { cx: 0, cy: 32, r: 10, fill: '#facc15', stroke: INK, 'stroke-width': 4 }, propG);
  } else if (propName === 'carp_gold') {
    mk('ellipse', { cx: 0, cy: -84, rx: 44, ry: 24, fill: '#f97316', stroke: INK, 'stroke-width': 5 }, propG);
    mk('polygon', { points: '-42,-84 -70,-108 -62,-84 -70,-60', fill: '#facc15', stroke: INK, 'stroke-width': 4.5, 'stroke-linejoin': 'round' }, propG);
    mk('circle', { cx: 24, cy: -88, r: 5, fill: INK }, propG);
    mk('path', { d: 'M -10,-108 Q 6,-124 20,-106', fill: '#facc15', stroke: INK, 'stroke-width': 4 }, propG);
  } else if (propName === 'rice_gold') {
    mk('path', { d: 'M -36,-76 L 36,-76 L 26,-42 L -26,-42 Z', fill: '#facc15', stroke: INK, 'stroke-width': 5, 'stroke-linejoin': 'round' }, propG);
    mk('ellipse', { cx: 0, cy: -76, rx: 22, ry: 12, fill: '#fde047', stroke: INK, 'stroke-width': 4.5 }, propG);
  }
  mk('circle', { cx: 92, cy: -92, r: 20, fill: skinHex, stroke: INK, 'stroke-width': 5.5 }, gHold);

  // 7. idle: Pure @VuiVe clean pawn look (arms tucked cleanly inside costume — ZERO stray floating ball!)
  mk('g', { 'data-pose': 'idle' }, wrap);

  return {
    setPose(name, age, t) {
      const u = Math.min(1, age / .22);
      const lift = Math.sin(Math.PI*u);
      wrap.setAttribute('transform', 'translate(0,' + (-9*lift + 2.4*Math.sin(t*4)) + ') rotate(' + (lift*6) + ',0,-120)');
      wrap.querySelectorAll('[data-pose]').forEach((n) => {
        n.style.display = (n.getAttribute('data-pose') === name) ? '' : 'none';
      });
    },
  };
}

/** Build authentic Chibi-Comic Eyes: Expressive Sparkle Eyes (Youthful Host) OR Half-Lidded Deadpan Almond Eyes (Story Cast)! */
function buildFaceRig(parent, isHost, isFemale, eyeColor = '#1a1414', skinHex = '#ffe7db', hasBeard = false) {
  const fg = mk('g', { class: 'vv-face' }, parent);

  const eyeY = hasBeard ? -14 : -8;
  const eyeL = mk('g', { transform: `translate(-27, ${eyeY})` }, fg);
  const eyeR = mk('g', { transform: `translate(27, ${eyeY})` }, fg);

  if (isHost) {
    // Original youthful Host Mascot expressive vertical oval eyes with tiny crisp catchlight + rosy warmth!
    for (const eg of [eyeL, eyeR]) {
      mk('rect', { x: -6.5, y: -18, width: 13, height: 34, rx: 6.5, fill: INK }, eg);
      mk('circle', { cx: 2.2, cy: -8, r: 3.4, fill: '#ffffff' }, eg);
    }
    mk('ellipse', { cx: -46, cy: 16, rx: 11, ry: 6, fill: '#fb7185', opacity: 0.28 }, fg);
    mk('ellipse', { cx: 46, cy: 16, rx: 11, ry: 6, fill: '#fb7185', opacity: 0.28 }, fg);
  } else {
    // Story Cast relaxed half-lidded almond eyes with bold upper lid & deadpan charm!
    for (const [eg, sx] of [[eyeL, -1], [eyeR, 1]]) {
      mk('path', {
        d: 'M -15,-2 Q 0,-7 15,-2 Q 13,11 0,11 Q -13,11 -15,-2 Z',
        fill: '#ffffff', stroke: INK, 'stroke-width': 4.4, 'stroke-linejoin': 'round',
      }, eg);
      mk('circle', { cx: 1.5, cy: 2, r: 6.8, fill: eyeColor }, eg);
      mk('circle', { cx: 1.5, cy: 2, r: 3.6, fill: INK }, eg);
      mk('circle', { cx: 4.0, cy: -0.5, r: 2.3, fill: '#ffffff' }, eg);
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
  const browYOff = hasBeard ? -4 : 0;
  const browL = mk('path', { d: `M -43,${-30 + browYOff} Q -27,${-36 + browYOff} -13,${-30 + browYOff}`, fill: 'none', stroke: INK, 'stroke-width': 5.6, 'stroke-linecap': 'round' }, fg);
  const browR = mk('path', { d: `M 13,${-30 + browYOff} Q 27,${-36 + browYOff} 43,${-30 + browYOff}`, fill: 'none', stroke: INK, 'stroke-width': 5.6, 'stroke-linecap': 'round' }, fg);

  // Expressive Comic Mouths — For bearded elders, anchored cleanly BELOW the mustache & ABOVE the chin beard (ZERO overlap!)
  const mouthY = hasBeard ? 44 : 32;
  const mouthG = mk('g', { transform: `translate(0, ${mouthY})` }, fg);
  const mPath = mk('path', { d: '', fill: '#991b1b', stroke: INK, 'stroke-width': 4.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, mouthG);

  // Floating Reaction Icon beside head ('!', '?', 'sweat', 'anger', 'sparkle')
  const reactG = mk('g', { transform: 'translate(-128, -90)', opacity: 0 }, fg);
  const reactText = mk('text', {
    x: 0, y: 0, 'text-anchor': 'middle', 'font-size': 62, 'font-weight': 900,
    'font-family': 'Mali, Comic Sans MS, Segoe UI', fill: INK, stroke: '#ffffff', 'stroke-width': 8, 'paint-order': 'stroke',
  }, reactG);

  const pupils = [eyeL, eyeR].flatMap(e => Array.from(e.querySelectorAll('circle,rect')));
  const cheeks = [-1, 1].map(sign => mk('ellipse', {cx: sign*47, cy: 16, rx: 14, ry: 8, fill: '#fc7152'}, fg));
  return {
    apply(t, expr, mouthOpen, reaction, blinkOffset, gaze, age) {
      const bc = (t + blinkOffset) % 3.5;
      const lid = Math.max(0, 1 - Math.abs(bc - 3.36)/.097);
      const blink = (1 - .94*lid*lid) * (expr === 'shock' ? 1.32 : 1);
      const accent = Math.sin(Math.PI*Math.min(1, age/.32));
      pupils.forEach(n => n.setAttribute('transform', 'translate(' + (gaze*4) + ',0)'));
      for (const brow of [browL, browR]) brow.setAttribute('transform', 'translate(0,' + (-4*accent + 1.2*Math.sin(t*3.8+blinkOffset)) + ')');
      cheeks.forEach(n => n.setAttribute('opacity', expr === 'anger' ? .44 : expr === 'happy' ? .22 : .06));
      eyeL.setAttribute('transform', `translate(-27, ${eyeY}) scale(1, ${blink})`);
      eyeR.setAttribute('transform', `translate(27, ${eyeY}) scale(1, ${blink})`);

      if (expr === 'anger' || expr === 'determined') {
        browL.setAttribute('d', `M -46,${-36 + browYOff} L -10,${-22 + browYOff}`);
        browR.setAttribute('d', `M 10,${-22 + browYOff} L 46,${-36 + browYOff}`);
      } else if (expr === 'shock') {
        if (isHost) {
          browL.setAttribute('d', 'M -46,-42 L -14,-28');
          browR.setAttribute('d', 'M 14,-28 L 46,-42');
        } else {
          browL.setAttribute('d', `M -44,${-40 + browYOff} Q -27,${-49 + browYOff} -12,${-38 + browYOff}`);
          browR.setAttribute('d', `M 12,${-38 + browYOff} Q 27,${-49 + browYOff} 44,${-40 + browYOff}`);
        }
      } else if (expr === 'skeptic' || expr === 'smirk') {
        browL.setAttribute('d', `M -44,${-30 + browYOff} L -12,${-28 + browYOff}`);
        browR.setAttribute('d', `M 12,${-36 + browYOff} Q 27,${-45 + browYOff} 44,${-34 + browYOff}`);
      } else if (expr === 'sad') {
        browL.setAttribute('d', `M -44,${-22 + browYOff} Q -27,${-30 + browYOff} -12,${-36 + browYOff}`);
        browR.setAttribute('d', `M 12,${-36 + browYOff} Q 27,${-30 + browYOff} 44,${-22 + browYOff}`);
      } else {
        browL.setAttribute('d', `M -43,${-30 + browYOff} Q -27,${-36 + browYOff} -13,${-30 + browYOff}`);
        browR.setAttribute('d', `M 13,${-30 + browYOff} Q 27,${-36 + browYOff} 43,${-30 + browYOff}`);
      }

      // Clean mouth geometry: slightly more compact vertical top for bearded elders so ZERO red ever touches the mustache!
      if (expr === 'shock' && mouthOpen > .18 && mouthOpen < .52) {
        const r = hasBeard ? 10 : 13;
        mPath.setAttribute('d', `M ${-r},4 A ${r},${r + 2} 0 1,0 ${r},4 A ${r},${r + 2} 0 1,0 ${-r},4 Z`);
        mPath.setAttribute('fill', '#991b1b');
      } else if (mouthOpen > 0.52) {
        mPath.setAttribute('d', hasBeard
          ? 'M -15,0 Q 0,-2 15,0 Q 13,16 0,17 Q -13,16 -15,0 Z'
          : 'M -18,-4 Q 0,-8 18,-4 Q 16,20 0,22 Q -16,20 -18,-4 Z');
        mPath.setAttribute('fill', '#991b1b');
      } else if (mouthOpen > 0.18) {
        mPath.setAttribute('d', hasBeard
          ? 'M -12,1 Q 0,-1 12,1 Q 10,11 0,12 Q -10,11 -12,1 Z'
          : 'M -13,-1 Q 0,-4 13,-1 Q 11,12 0,13 Q -11,12 -13,-1 Z');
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
  // Always route 'hayho' & legacy 'host_vuive' to 100% original copyright-safe 'host_main' (cậu Hayho tóc xoăn cam!)
  const rawRole = cfg.archetype || 'host_main';
  const role = (rawRole === 'host_vuive' || rawRole === 'hayho') ? 'host_main' : rawRole;
  const isHost = role === 'host_main';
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
    than_tru_troi: '#eec8a8',
    thanh_giong: '#f5d2b8',
    chu_dong_tu: '#f5d5be',
  };
  const skin = skinMap[role] || '#ffe7db';

  // ---- LAYER 1: BACK HAIR / BACK CLOAK (drawn cleanly behind body & head!) ----
  const backLayer = mk('g', { class: 'vv-back' }, flipG);
  if (isHost) {
    mk('path', {
      d: 'M -80,-272 Q -108,-258 -98,-228 Q -104,-204 -80,-196 L 80,-196 Q 104,-204 98,-228 Q 108,-258 80,-272 Z',
      fill: '#ea580c', stroke: INK, 'stroke-width': 6, 'stroke-linejoin': 'round',
    }, backLayer);
  } else if (role === 'my_nuong' || role === 'au_co' || role === 'mau_lieu_hanh' || role === 'ba_chua_kho') {
    mk('path', {
      d: 'M -82,-275 Q -108,-160 -106,-18 Q -138,-6 -144,-34 Q -120,-32 -118,-10 Q -85,12 85,4 Q 108,-20 96,-145 Q 92,-250 76,-275 Z',
      fill: '#1e1b22', stroke: INK, 'stroke-width': 6, 'stroke-linejoin': 'round',
    }, backLayer);
    mk('path', { d: 'M -78,-140 Q -84,-60 -78,-18 M 68,-130 Q 74,-60 68,-18', fill: 'none', stroke: '#3f3b4a', 'stroke-width': 3.5, 'stroke-linecap': 'round' }, backLayer);
  } else if (role === 'huyen_thien') {
    mk('path', {
      d: 'M -84,-280 Q -122,-180 -116,-14 L 116,-14 Q 122,-180 84,-280 Z',
      fill: '#111827', stroke: INK, 'stroke-width': 6, 'stroke-linejoin': 'round',
    }, backLayer);
  } else if (role === 'than_tru_troi') {
    mk('path', {
      d: 'M -92,-290 Q -136,-255 -118,-205 Q -142,-160 -104,-120 L 104,-120 Q 142,-160 118,-205 Q 136,-255 92,-290 Z',
      fill: '#e2e8f0', stroke: INK, 'stroke-width': 6, 'stroke-linejoin': 'round',
    }, backLayer);
  } else if (role === 'thuy_tinh') {
    mk('path', {
      d: 'M -86,-290 Q -134,-265 -120,-212 Q -146,-172 -114,-122 Q -128,-74 -84,-52 L 88,-52 Q 130,-78 118,-128 Q 144,-175 118,-218 Q 130,-268 84,-290 Z',
      fill: '#0c4a6e', stroke: INK, 'stroke-width': 6, 'stroke-linejoin': 'round',
    }, backLayer);
    mk('path', { d: 'M -98,-195 Q -108,-140 -90,-95 M 98,-195 Q 108,-140 90,-95', fill: 'none', stroke: '#38bdf8', 'stroke-width': 3.5, 'stroke-linecap': 'round', opacity: 0.7 }, backLayer);
  } else if (role === 'son_tinh') {
    mk('path', {
      d: 'M -68,-132 Q -96,-64 -102,4 L 102,4 Q 96,-64 68,-132 Z',
      fill: '#14532d', stroke: INK, 'stroke-width': 6, 'stroke-linejoin': 'round',
    }, backLayer);
  } else if (role === 'vua_hung' || role === 'tran_hung_dao' || role === 'lac_long_quan') {
    mk('path', {
      d: 'M -74,-134 Q -108,-58 -114,4 L 114,4 Q 108,-58 74,-134 Z',
      fill: role === 'lac_long_quan' ? '#075985' : '#7f1d1d', stroke: INK, 'stroke-width': 6, 'stroke-linejoin': 'round',
    }, backLayer);
  } else if (role === 'thanh_giong') {
    mk('path', {
      d: 'M -70,-132 Q -104,-58 -110,4 L 110,4 Q 104,-58 70,-132 Z',
      fill: '#b91c1c', stroke: INK, 'stroke-width': 6, 'stroke-linejoin': 'round',
    }, backLayer);
  }

  // ---- LAYER 2: COMPACT PAWN / BELL-SHAPED COSTUMED TORSO (ZERO stick legs!) ----
  const bodyG = mk('g', { class: 'vv-body' }, flipG);
  if (isHost) {
    // 100% Original Youthful Creator Outfit: Sky-Teal Hoodie + White Drawstrings + Clean Connected Over-Ear Headphones around neck!
    mk('path', { d: 'M -56,-132 Q 0,-142 56,-132 L 70,0 Q 0,10 -70,0 Z', fill: '#0284c7', stroke: INK, 'stroke-width': 6, 'stroke-linejoin': 'round' }, bodyG);
    // Subtle left shading + sporty white chest accent
    mk('path', { d: 'M -56,-132 L -16,-137 L -26,5 L -70,0 Z', fill: '#0369a1', opacity: 0.7 }, bodyG);
    // Hoodie collar + dangling white drawstrings with orange tips
    mk('path', { d: 'M -46,-132 Q 0,-108 46,-132 Q 34,-142 0,-140 Q -34,-142 -46,-132 Z', fill: '#38bdf8', stroke: INK, 'stroke-width': 4.8, 'stroke-linejoin': 'round' }, bodyG);
    mk('path', { d: 'M -13,-108 Q -16,-82 -14,-58 M 13,-108 Q 16,-82 14,-58', fill: 'none', stroke: '#ffffff', 'stroke-width': 5.5, 'stroke-linecap': 'round' }, bodyG);
    mk('circle', { cx: -14, cy: -56, r: 4.5, fill: '#f97316', stroke: INK, 'stroke-width': 2.5 }, bodyG);
    mk('circle', { cx: 14, cy: -56, r: 4.5, fill: '#f97316', stroke: INK, 'stroke-width': 2.5 }, bodyG);
    // Connected Creator Headphones resting around the neck (curved headband strap + angled side earcups!)
    mk('path', { d: 'M -42,-112 Q 0,-86 42,-112', fill: 'none', stroke: INK, 'stroke-width': 13, 'stroke-linecap': 'round' }, bodyG);
    mk('path', { d: 'M -42,-112 Q 0,-86 42,-112', fill: 'none', stroke: '#f8fafc', 'stroke-width': 6.5, 'stroke-linecap': 'round' }, bodyG);
    mk('rect', { x: -54, y: -124, width: 22, height: 32, rx: 10, fill: '#1e293b', stroke: INK, 'stroke-width': 4.5, transform: 'rotate(-18, -43, -108)' }, bodyG);
    mk('rect', { x: -49, y: -119, width: 12, height: 22, rx: 6, fill: '#f97316', transform: 'rotate(-18, -43, -108)' }, bodyG);
    mk('rect', { x: 32, y: -124, width: 22, height: 32, rx: 10, fill: '#1e293b', stroke: INK, 'stroke-width': 4.5, transform: 'rotate(18, 43, -108)' }, bodyG);
    mk('rect', { x: 37, y: -119, width: 12, height: 22, rx: 6, fill: '#f97316', transform: 'rotate(18, 43, -108)' }, bodyG);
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
  } else if (role === 'than_tru_troi') {
    mk('path', { d: 'M -66,-134 Q 0,-144 66,-134 L 84,0 Q 0,14 -84,0 Z', fill: '#0369a1', stroke: INK, 'stroke-width': 6, 'stroke-linejoin': 'round' }, bodyG);
    mk('path', { d: 'M -66,-134 L 24,-120 L -46,4 L -84,0 Z', fill: '#f59e0b', stroke: INK, 'stroke-width': 4.5 }, bodyG);
    mk('rect', { x: -72, y: -44, width: 144, height: 18, rx: 4, fill: '#facc15', stroke: INK, 'stroke-width': 4.5 }, bodyG);
  } else if (role === 'lac_long_quan') {
    mk('path', { d: 'M -62,-134 Q 0,-144 62,-134 L 80,0 Q 0,14 -80,0 Z', fill: '#0369a1', stroke: INK, 'stroke-width': 6, 'stroke-linejoin': 'round' }, bodyG);
    mk('path', { d: 'M -24,-132 L 24,-132 L 32,6 L -32,6 Z', fill: '#b91c1c', stroke: INK, 'stroke-width': 4.5 }, bodyG);
    mk('circle', { cx: 0, cy: -84, r: 22, fill: '#facc15', stroke: INK, 'stroke-width': 4.5 }, bodyG);
    mk('circle', { cx: 0, cy: -84, r: 10, fill: '#dc2626', stroke: INK, 'stroke-width': 3 }, bodyG);
    mk('rect', { x: -68, y: -46, width: 136, height: 16, rx: 4, fill: '#facc15', stroke: INK, 'stroke-width': 4.5 }, bodyG);
  } else if (role === 'au_co') {
    mk('path', { d: 'M -50,-132 Q 0,-140 50,-132 L 76,0 Q 0,12 -76,0 Z', fill: '#f59e0b', stroke: INK, 'stroke-width': 6, 'stroke-linejoin': 'round' }, bodyG);
    mk('path', { d: 'M -22,-132 L 0,-82 L 22,-132 Z', fill: '#dc2626', stroke: INK, 'stroke-width': 4 }, bodyG);
    mk('path', { d: 'M -16,-74 L 16,-74 L 30,6 L -30,6 Z', fill: '#fef08a', stroke: INK, 'stroke-width': 4 }, bodyG);
    mk('rect', { x: -54, y: -76, width: 108, height: 15, rx: 4, fill: '#dc2626', stroke: INK, 'stroke-width': 4 }, bodyG);
  } else if (role === 'thanh_giong') {
    mk('path', { d: 'M -60,-134 Q 0,-144 60,-134 L 78,0 Q 0,12 -78,0 Z', fill: '#64748b', stroke: INK, 'stroke-width': 6, 'stroke-linejoin': 'round' }, bodyG);
    mk('path', { d: 'M -60,-134 L -18,-138 L -28,5 L -78,0 Z', fill: '#475569', opacity: 0.72 }, bodyG);
    mk('circle', { cx: 0, cy: -84, r: 22, fill: '#cbd5e1', stroke: INK, 'stroke-width': 4.5 }, bodyG);
    mk('circle', { cx: 0, cy: -84, r: 10, fill: '#facc15', stroke: INK, 'stroke-width': 3.5 }, bodyG);
    mk('rect', { x: -68, y: -46, width: 136, height: 18, rx: 4, fill: '#dc2626', stroke: INK, 'stroke-width': 4.5 }, bodyG);
  } else if (role === 'chu_dong_tu') {
    mk('path', { d: 'M -54,-134 Q 0,-142 54,-134 L 72,0 Q 0,12 -72,0 Z', fill: '#a16207', stroke: INK, 'stroke-width': 6, 'stroke-linejoin': 'round' }, bodyG);
    mk('path', { d: 'M -30,-132 L 0,-74 L 30,-132', fill: 'none', stroke: '#fef3c7', 'stroke-width': 7 }, bodyG);
    mk('rect', { x: -62, y: -48, width: 124, height: 16, rx: 4, fill: '#15803d', stroke: INK, 'stroke-width': 4.5 }, bodyG);
  } else if (role === 'mau_lieu_hanh') {
    mk('path', { d: 'M -52,-132 Q 0,-140 52,-132 L 78,0 Q 0,14 -78,0 Z', fill: '#dc2626', stroke: INK, 'stroke-width': 6, 'stroke-linejoin': 'round' }, bodyG);
    mk('path', { d: 'M -24,-132 L 0,-84 L 24,-132 Z', fill: '#facc15', stroke: INK, 'stroke-width': 4 }, bodyG);
    mk('rect', { x: -15, y: -102, width: 30, height: 106, fill: '#facc15', stroke: INK, 'stroke-width': 4 }, bodyG);
    mk('circle', { cx: 0, cy: -74, r: 14, fill: '#fde047', stroke: INK, 'stroke-width': 3.5 }, bodyG);
  } else if (role === 'huyen_thien') {
    mk('path', { d: 'M -60,-134 Q 0,-144 60,-134 L 78,0 Q 0,12 -78,0 Z', fill: '#1e293b', stroke: INK, 'stroke-width': 6, 'stroke-linejoin': 'round' }, bodyG);
    mk('path', { d: 'M -38,-132 L 0,-68 L 38,-132', fill: 'none', stroke: '#facc15', 'stroke-width': 8 }, bodyG);
    mk('rect', { x: -66, y: -48, width: 132, height: 16, rx: 4, fill: '#eab308', stroke: INK, 'stroke-width': 4.5 }, bodyG);
    mk('circle', { cx: 0, cy: -84, r: 16, fill: '#facc15', stroke: INK, 'stroke-width': 4 }, bodyG);
  } else if (role === 'tran_hung_dao') {
    mk('path', { d: 'M -62,-134 Q 0,-144 62,-134 L 82,0 Q 0,14 -82,0 Z', fill: '#991b1b', stroke: INK, 'stroke-width': 6, 'stroke-linejoin': 'round' }, bodyG);
    mk('path', { d: 'M -46,-132 Q 0,-104 46,-132 L 38,-60 Q 0,-46 -38,-60 Z', fill: '#eab308', stroke: INK, 'stroke-width': 4.5 }, bodyG);
    mk('circle', { cx: 0, cy: -88, r: 18, fill: '#b91c1c', stroke: INK, 'stroke-width': 4 }, bodyG);
    mk('rect', { x: -70, y: -44, width: 140, height: 16, rx: 4, fill: '#facc15', stroke: INK, 'stroke-width': 4.5 }, bodyG);
  } else if (role === 'ong_tao') {
    mk('path', { d: 'M -58,-134 Q 0,-144 58,-134 L 76,0 Q 0,12 -76,0 Z', fill: '#dc2626', stroke: INK, 'stroke-width': 6, 'stroke-linejoin': 'round' }, bodyG);
    mk('rect', { x: -24, y: -102, width: 48, height: 42, rx: 4, fill: '#facc15', stroke: INK, 'stroke-width': 4.5 }, bodyG);
    mk('rect', { x: -64, y: -46, width: 128, height: 15, rx: 4, fill: '#facc15', stroke: INK, 'stroke-width': 4.5 }, bodyG);
  } else if (role === 'ba_chua_kho') {
    mk('path', { d: 'M -50,-132 Q 0,-140 50,-132 L 76,0 Q 0,12 -76,0 Z', fill: '#0f766e', stroke: INK, 'stroke-width': 6, 'stroke-linejoin': 'round' }, bodyG);
    mk('path', { d: 'M -22,-132 L 0,-84 L 22,-132 Z', fill: '#fef08a', stroke: INK, 'stroke-width': 4 }, bodyG);
    mk('rect', { x: -54, y: -72, width: 108, height: 15, rx: 4, fill: '#facc15', stroke: INK, 'stroke-width': 4 }, bodyG);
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

  if (isHost) {
    // Original youthful soft-rounded chibi head (distinct from @VuiVe's sharp box jaw!)
    mk('path', {
      d: 'M -78,-42 Q -80,-84 0,-86 Q 80,-84 78,-42 Q 82,42 48,72 Q 0,88 -48,72 Q -82,42 -78,-42 Z',
      fill: skin, stroke: INK, 'stroke-width': 6.5, 'stroke-linejoin': 'round',
    }, headG);
  } else {
    // Adorable chubby-cheek rounded chibi head
    mk('path', {
      d: 'M -86,-22 Q -88,-96 0,-98 Q 88,-96 86,-22 Q 92,48 56,74 Q 0,92 -56,74 Q -92,48 -86,-22 Z',
      fill: skin, stroke: INK, 'stroke-width': 6.5, 'stroke-linejoin': 'round',
    }, headG);
  }

  // ---- LAYER 4: BEARDED CHIN BEARD (BELOW MOUTH!) -> FACE & MOUTH -> MUSTACHE (CLEANLY ABOVE MOUTH!) ----
  const isFemale = role === 'my_nuong' || role === 'au_co' || role === 'mau_lieu_hanh' || role === 'ba_chua_kho';
  const hasBeard = role === 'vua_hung' || role === 'thai_bach' || role === 'than_tru_troi' || role === 'tran_hung_dao' || role === 'ong_tao' || role === 'huyen_thien';
  const eyeColor = role === 'thuy_tinh' || role === 'lac_long_quan' ? '#0284c7' : isFemale ? '#2c1810' : '#1a1414';

  // 4a. Draw flowing chin beard starting at y=64 (cleanly BELOW the mouth so talking NEVER gets tangled in beard!)
  if (hasBeard) {
    const bLen = (role === 'thai_bach' || role === 'than_tru_troi') ? 122 : (role === 'tran_hung_dao' ? 76 : 90);
    const bCol = (role === 'tran_hung_dao' || role === 'huyen_thien' || role === 'ong_tao') ? '#1e293b' : '#f1f5f9';
    mk('path', {
      d: `M -34,64 Q -40,${68 + bLen * 0.58} 0,${62 + bLen} Q 40,${68 + bLen * 0.58} 34,64 Q 0,74 -34,64 Z`,
      fill: bCol, stroke: INK, 'stroke-width': 5.5, 'stroke-linejoin': 'round',
    }, headG);
  }

  // 4b. Face (Eyes + Floating Brows + Mouth cleanly at y=44 for bearded elders!)
  const faceRig = buildFaceRig(headG, isHost, isFemale, eyeColor, skin, hasBeard);

  // 4c. Hand-inked mustache arching cleanly ABOVE the mouth (y=18..36 -> ZERO red mouth peeking above mustache!)
  if (hasBeard) {
    const mCol = (role === 'tran_hung_dao' || role === 'huyen_thien' || role === 'ong_tao') ? '#1e293b' : '#f8fafc';
    mk('path', {
      d: 'M -52,32 Q -28,14 0,26 Q 28,14 52,32 Q 36,44 16,35 Q 0,31 -16,35 Q -36,44 -52,32 Z',
      fill: mCol, stroke: INK, 'stroke-width': 4.8, 'stroke-linejoin': 'round',
    }, headG);
  }

  // ---- LAYER 5: FRONT HAIR BANGS & ORNATE HAND-INKED CROWNS ----
  const crownG = mk('g', { class: 'vv-crown' }, headG);
  if (isHost) {
    // 100% Original Youthful Fluffy Curly Tangerine-Orange Hair (bouncy wavy clouds + warm peach highlights + cute curl swirls!)
    mk('path', {
      d: 'M -86,-22 Q -108,-54 -84,-80 Q -92,-112 -52,-112 Q -34,-138 6,-126 Q 42,-142 68,-112 '
       + 'Q 104,-108 94,-72 Q 112,-46 86,-16 Q 76,-48 54,-46 Q 42,-30 22,-48 Q 4,-30 -18,-48 Q -40,-32 -58,-48 Q -76,-48 -86,-22 Z',
      fill: '#f97316', stroke: INK, 'stroke-width': 6.5, 'stroke-linejoin': 'round',
    }, crownG);
    // Playful bouncing curly highlight arcs & hand-inked curl loops!
    mk('path', {
      d: 'M -56,-88 Q -34,-108 -10,-94 M 12,-102 Q 38,-112 58,-90 M -72,-62 Q -56,-76 -42,-64',
      fill: 'none', stroke: '#fed7aa', 'stroke-width': 8.5, 'stroke-linecap': 'round', opacity: 0.85,
    }, crownG);
    mk('path', {
      d: 'M -46,-74 Q -32,-62 -20,-74 M 18,-76 Q 34,-62 48,-74 M -8,-98 Q 6,-116 20,-100',
      fill: 'none', stroke: INK, 'stroke-width': 4.0, 'stroke-linecap': 'round', opacity: 0.75,
    }, crownG);
  } else if (role === 'son_tinh') {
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
    for (const [fx, fh] of [[-46, -155], [0, -171], [46, -155]]) {
      mk('path', { d: `M ${fx-10},-96 Q ${fx-28},-122 ${fx*1.46},${fh} Q ${fx+24},-126 ${fx+10},-96 Z`, fill: fx === 0 ? '#facc15' : '#fde047', stroke: INK, 'stroke-width': 4.5, 'stroke-linejoin': 'round' }, crownG);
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
  } else if (role === 'than_tru_troi') {
    mk('path', { d: 'M -92,-24 Q -108,-112 -36,-116 Q 0,-142 36,-116 Q 108,-112 92,-24 Q 52,-58 0,-56 Q -52,-58 -92,-24 Z', fill: '#f1f5f9', stroke: INK, 'stroke-width': 6, 'stroke-linejoin': 'round' }, crownG);
  } else if (role === 'lac_long_quan') {
    mk('path', { d: 'M -90,-26 Q -94,-104 0,-108 Q 94,-104 90,-26 Q 52,-58 0,-58 Q -52,-58 -90,-26 Z', fill: '#1e293b', stroke: INK, 'stroke-width': 6 }, crownG);
    mk('path', { d: 'M -80,-68 L -64,-136 L -28,-96 L 0,-152 L 28,-96 L 64,-136 L 80,-68 Q 0,-52 -80,-68 Z', fill: '#facc15', stroke: INK, 'stroke-width': 6, 'stroke-linejoin': 'round' }, crownG);
    mk('circle', { cx: 0, cy: -86, r: 15, fill: '#38bdf8', stroke: INK, 'stroke-width': 4.5 }, crownG);
  } else if (role === 'au_co') {
    mk('circle', { cx: 0, cy: -116, r: 34, fill: '#1e1b22', stroke: INK, 'stroke-width': 6 }, crownG);
    mk('path', { d: 'M -86,-22 Q -90,-102 0,-104 Q 90,-102 86,-22 Q 56,-62 12,-54 Q 0,-64 -12,-54 Q -56,-62 -86,-22 Z', fill: '#1e1b22', stroke: INK, 'stroke-width': 6, 'stroke-linejoin': 'round' }, crownG);
    mk('path', { d: 'M -76,-84 Q -36,-152 0,-122 Q 36,-152 76,-84 Q 0,-64 -76,-84 Z', fill: '#facc15', stroke: INK, 'stroke-width': 5.5, 'stroke-linejoin': 'round' }, crownG);
    mk('circle', { cx: 0, cy: -94, r: 12, fill: '#dc2626', stroke: INK, 'stroke-width': 4 }, crownG);
  } else if (role === 'thanh_giong') {
    mk('path', { d: 'M -92,-38 Q 0,-148 92,-38 Q 0,-18 -92,-38 Z', fill: '#94a3b8', stroke: INK, 'stroke-width': 6, 'stroke-linejoin': 'round' }, crownG);
    mk('polygon', { points: '-10,-124 0,-174 10,-124', fill: '#facc15', stroke: INK, 'stroke-width': 4.5, 'stroke-linejoin': 'round' }, crownG);
    mk('path', { d: 'M -88,-42 Q 0,-22 88,-42', fill: 'none', stroke: '#facc15', 'stroke-width': 8 }, crownG);
  } else if (role === 'chu_dong_tu') {
    mk('path', { d: 'M -86,-26 Q -88,-96 0,-98 Q 88,-96 86,-26 Q 48,-54 0,-54 Q -48,-54 -86,-26 Z', fill: '#2c1e16', stroke: INK, 'stroke-width': 5.5 }, crownG);
    mk('polygon', { points: '-132,-54 0,-170 132,-54', fill: '#fde68a', stroke: INK, 'stroke-width': 6, 'stroke-linejoin': 'round' }, crownG);
    mk('path', { d: 'M -88,-92 Q 0,-78 88,-92 M -44,-130 Q 0,-120 44,-130', fill: 'none', stroke: '#d97706', 'stroke-width': 4 }, crownG);
  } else if (role === 'mau_lieu_hanh') {
    mk('path', { d: 'M -86,-22 Q -90,-102 0,-104 Q 90,-102 86,-22 Q 56,-62 12,-54 Q 0,-64 -12,-54 Q -56,-62 -86,-22 Z', fill: '#1e1b22', stroke: INK, 'stroke-width': 6 }, crownG);
    mk('ellipse', { cx: 0, cy: -86, rx: 94, ry: 32, fill: '#dc2626', stroke: INK, 'stroke-width': 6 }, crownG);
    mk('path', { d: 'M -74,-86 Q 0,-102 74,-86', fill: 'none', stroke: '#facc15', 'stroke-width': 7 }, crownG);
    mk('circle', { cx: 0, cy: -94, r: 15, fill: '#facc15', stroke: INK, 'stroke-width': 4.5 }, crownG);
  } else if (role === 'huyen_thien') {
    mk('path', { d: 'M -90,-22 Q -94,-106 0,-108 Q 94,-106 90,-22 Q 48,-58 0,-58 Q -48,-58 -90,-22 Z', fill: '#111827', stroke: INK, 'stroke-width': 6 }, crownG);
    mk('path', { d: 'M -84,-64 Q 0,-80 84,-64', fill: 'none', stroke: '#facc15', 'stroke-width': 9, 'stroke-linecap': 'round' }, crownG);
  } else if (role === 'tran_hung_dao') {
    mk('path', { d: 'M -86,-28 Q -88,-96 0,-98 Q 88,-96 86,-28 Q 48,-56 0,-56 Q -48,-56 -86,-28 Z', fill: '#1e293b', stroke: INK, 'stroke-width': 5.5 }, crownG);
    mk('path', { d: 'M -74,-66 Q -70,-142 0,-148 Q 70,-142 74,-66 Z', fill: '#991b1b', stroke: INK, 'stroke-width': 6 }, crownG);
    mk('rect', { x: -86, y: -82, width: 172, height: 26, rx: 8, fill: '#facc15', stroke: INK, 'stroke-width': 5.5 }, crownG);
    mk('circle', { cx: 0, cy: -69, r: 12, fill: '#dc2626', stroke: INK, 'stroke-width': 4 }, crownG);
  } else if (role === 'ong_tao') {
    mk('path', { d: 'M -74,-64 Q -72,-142 0,-146 Q 72,-142 74,-64 Z', fill: '#dc2626', stroke: INK, 'stroke-width': 6 }, crownG);
    mk('rect', { x: -82, y: -76, width: 164, height: 22, rx: 6, fill: '#facc15', stroke: INK, 'stroke-width': 5 }, crownG);
    mk('ellipse', { cx: -116, cy: -88, rx: 40, ry: 14, fill: '#facc15', stroke: INK, 'stroke-width': 5, transform: 'rotate(-12, -116, -88)' }, crownG);
    mk('ellipse', { cx: 116, cy: -88, rx: 40, ry: 14, fill: '#facc15', stroke: INK, 'stroke-width': 5, transform: 'rotate(12, 116, -88)' }, crownG);
    mk('circle', { cx: 0, cy: -102, r: 12, fill: '#fde047', stroke: INK, 'stroke-width': 4 }, crownG);
  } else if (role === 'ba_chua_kho') {
    mk('path', { d: 'M -86,-22 Q -90,-102 0,-104 Q 90,-102 86,-22 Q 56,-62 12,-54 Q 0,-64 -12,-54 Q -56,-62 -86,-22 Z', fill: '#1e1b22', stroke: INK, 'stroke-width': 6 }, crownG);
    mk('ellipse', { cx: 0, cy: -86, rx: 92, ry: 30, fill: '#facc15', stroke: INK, 'stroke-width': 6 }, crownG);
    mk('circle', { cx: 0, cy: -92, r: 13, fill: '#0f766e', stroke: INK, 'stroke-width': 4 }, crownG);
  } else if (role === 'jiangshi') {
    // Authentic @VuiVe thumbnail Jiangshi hat + glowing yellow paper talisman on forehead!
    mk('ellipse', { cx: 0, cy: -66, rx: 102, ry: 26, fill: '#1e293b', stroke: INK, 'stroke-width': 6 }, crownG);
    mk('path', { d: 'M -74,-68 Q 0,-142 74,-68 Z', fill: '#b91c1c', stroke: INK, 'stroke-width': 6 }, crownG);
    mk('circle', { cx: 0, cy: -118, r: 14, fill: '#facc15', stroke: INK, 'stroke-width': 4.5 }, crownG);
    mk('rect', { x: -18, y: -58, width: 36, height: 82, rx: 4, fill: '#facc15', stroke: INK, 'stroke-width': 5 }, crownG);
    mk('path', { d: 'M -8,-42 L 8,-42 M 0,-42 L 0,8 M -10,-18 L 10,-18', stroke: '#dc2626', 'stroke-width': 4.5, 'stroke-linecap': 'round' }, crownG);
  } else if (!isHost) {
    mk('path', { d: 'M -88,-24 Q -90,-104 0,-106 Q 90,-104 88,-24 Q 44,-56 0,-56 Q -44,-56 -88,-24 Z', fill: '#2c1e16', stroke: INK, 'stroke-width': 6 }, crownG);
  }

  // ---- LAYER 6: EXPRESSIVE CARTOON GESTURE HANDS (Act out every line!) ----
  const hands = buildHandGestures(flipG, skin, cfg.prop || 'none', hasBeard, bodyG.querySelector('path')?.getAttribute('fill') || '#0284c7');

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

      // Signature snappy comic hop-talk, squash-and-stretch + REAL ACTION CHOREOGRAPHY PHYSICS!
      let hopPhase = st.walk ? Math.abs(Math.sin(t * 8.5)) * 26 : mouthOpen * 10 * Math.abs(Math.sin(t * 10.5));
      let tilt = st.walk ? Math.sin(t * 8.5) * 5.2 : (mouthOpen > 0.15 ? Math.sin(t * 6.5) * 2.6 : Math.sin(t * 1.8) * 0.9);
      let actDx = 0, actDy = 0;
      const act = st.action || '';
      const at = Math.max(0, st.actionT ?? 0);
      const progress = Math.min(1, at / (st.actionDuration || .64));
      const impulse = progress < .24 ? -.22*Math.sin(Math.PI*progress/.24)
        : Math.sin(Math.PI*(progress-.24)/.76)**2;
      if (act === 'summon' || act === 'flinch' || act === 'nod') {
        const strength = act === 'summon' ? 1 : act === 'flinch' ? -.83 : .38;
        tilt += curFlip*strength*impulse*11;
        actDx += curFlip*strength*impulse*24;
        hopPhase += Math.max(0,impulse)*(act === 'nod' ? 0 : 29);
      }
      if (act === 'lunge_right' || act === 'lunge_left') {
        const dir = act === 'lunge_right' ? 1 : -1;
        // Wind-up -> snappy forward weapon clash -> spring rebound!
        const pulse = at < 0.18 ? -(at / 0.18) * 0.25 : (at < 0.45 ? Math.sin(((at - 0.18) / 0.27) * Math.PI) * 1.15 : Math.sin(at * 6.5) * 0.12);
        actDx = dir * 135 * pulse;
        tilt += dir * 16 * pulse;
        hopPhase += Math.max(0, pulse) * 24;
      } else if (act === 'recoil_left' || act === 'recoil_right') {
        const dir = act === 'recoil_right' ? 1 : -1;
        const p = Math.exp(-at * 2.8) * Math.sin(Math.min(Math.PI, at * 5.5));
        actDx = dir * 95 * p;
        tilt += dir * 18 * p;
        hopPhase += p * 22;
      } else if (act === 'jump_cheer') {
        hopPhase = Math.abs(Math.sin(t * 9.5)) * 46;
        tilt = Math.sin(t * 9.5) * 6.5;
      } else if (act === 'shake_anger') {
        actDx = Math.sin(t * 58) * 7;
        tilt = Math.cos(t * 50) * 3.5;
      } else if (act === 'cast_spell') {
        actDy = -26 + Math.sin(t * 5.2) * 10;
        tilt = Math.sin(t * 4.0) * 4.5;
      } else if (act === 'bow') {
        tilt = curFlip * 11;
      } else if (act === 'eat_feast') {
        hopPhase = Math.abs(Math.sin(t * 7.5)) * 10;
        tilt = Math.sin(t * 7.5) * 3.2;
      }

      const sx = 1 + mouthOpen * 0.032 * Math.sin(t * 10.5);
      const sy = 1 / sx;
      const enter = st.enterT != null ? Math.min(1, st.enterT / 0.28) : 1;
      const pop = enter < 1 ? (1 + 2.2 * Math.pow(enter - 1, 3) + 1.2 * Math.pow(enter - 1, 2)) : 1;

      animG.setAttribute('transform',
        `translate(${actDx.toFixed(1)}, ${(actDy - hopPhase).toFixed(1)}) rotate(${tilt.toFixed(2)}, 0, -40) scale(${(sx * pop).toFixed(3)}, ${(sy * pop).toFixed(3)})`
      );

      const age = st.poseAge ?? t;
      hands.setPose(pose, age, t);
      const look = curFlip*(st.gaze || 0);
      headG.setAttribute('transform', 'translate(0,-214) rotate(' + (look*2.8+1.4*Math.sin(t*3.7)+
        (act === 'nod' ? 9*impulse : 0)) + ',0,65)');
      const autoBlink = cfg.blinkOffset != null ? cfg.blinkOffset : (((cfg.x || 0) * 0.0037 + (role.charCodeAt(0) || 1) * 0.41) % 3.1);
      root.dataset.speaking = String(mouthOpen > .18);
      faceRig.apply(t, expr, mouthOpen, reaction, autoBlink, look, age);
    },
  };
}
