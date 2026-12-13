/**
 * Phim Kể Chuyện 2D Vector — Authentic 100% @VuiVe (Vui Vẻ) Hand-Inked 2D Worlds,
 * Clean White Commentary Cutaways, Thought/Speech Bubbles, Title Banners & `*editor:` Gags!
 */

const SVG_NS = 'http://www.w3.org/2000/svg';
const INK = '#121114';

function mk(tag, attrs = {}, parent = null) {
  const n = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
  if (parent) parent.appendChild(n);
  return n;
}

function clear(node) {
  while (node && node.firstChild) node.removeChild(node.firstChild);
}

/** Measure real rendered SVG text pixel width & shrink font-size smoothly if it exceeds maxW (ZERO overflow!). */
export function fitSingleLine(txEl, maxW, startSize, minSize = 14) {
  let fs = startSize;
  txEl.setAttribute('font-size', String(fs));
  try {
    const len = txEl.getComputedTextLength();
    if (len > maxW && len > 0) {
      fs = Math.max(minSize, Math.floor(fs * (maxW / len) * 0.96));
      txEl.setAttribute('font-size', String(fs));
    }
  } catch (_) {}
  if (txEl.getComputedTextLength() > maxW) {
    txEl.setAttribute('textLength',maxW);
    txEl.setAttribute('lengthAdjust','spacingAndGlyphs');
  }
  return fs;
}

/** Auto-wrap & auto-fit centered Vietnamese SVG text into 1..maxLines <tspan> lines inside maxW! */
export function wrapCenteredSvgText(parent, rawText, cx, baseY, maxW, startSize = 24, maxLines = 2, attrs = {}) {
  const txt = String(rawText || '').trim();
  const tx = mk('text', {
    x: cx, y: baseY, 'text-anchor': 'middle', fill: INK,
    'font-size': startSize, 'font-weight': 700,
    'font-family': 'Mali, Be Vietnam Pro, Segoe UI',
    ...attrs,
  }, parent);
  tx.textContent = txt;

  let measured = 0;
  try { measured = tx.getComputedTextLength(); } catch (_) {}
  if (measured <= maxW || maxLines <= 1) {
    const fs = fitSingleLine(tx, maxW, startSize, 15);
    let finalW = measured;
    try { finalW = tx.getComputedTextLength(); } catch (_) {}
    return { node: tx, lines: 1, fontSize: fs, maxLineW: Math.min(maxW, finalW), totalH: fs * 1.25 };
  }

  // Try balanced word-wrap into up to maxLines lines
  const words = txt.split(/\s+/);
  let lines = [];
  let cur = '';
  const probe = mk('text', {
    x: -9999, y: -9999, 'font-size': startSize, 'font-weight': attrs['font-weight'] || 700,
    'font-family': attrs['font-family'] || 'Mali, Be Vietnam Pro, Segoe UI',
  }, parent);
  for (const w of words) {
    const cand = cur ? `${cur} ${w}` : w;
    probe.textContent = cand;
    let cw = 0;
    try { cw = probe.getComputedTextLength(); } catch (_) {}
    if (cw > maxW && cur && lines.length < maxLines - 1) {
      lines.push(cur);
      cur = w;
    } else {
      cur = cand;
    }
  }
  if (cur) lines.push(cur);
  parent.removeChild(probe);

  // Render centered tspans and shrink font if any single line still exceeds maxW
  tx.textContent = '';
  let fs = startSize;
  const buildSpans = (size) => {
    while (tx.firstChild) tx.removeChild(tx.firstChild);
    tx.setAttribute('font-size', String(size));
    const lh = size * 1.26;
    const startY = baseY - ((lines.length - 1) * lh) / 2;
    let widest = 0;
    lines.forEach((ln, idx) => {
      const ts = mk('tspan', { x: cx, y: (startY + idx * lh).toFixed(1) }, tx);
      ts.textContent = ln;
      try { widest = Math.max(widest, ts.getComputedTextLength()); } catch (_) {}
    });
    return widest;
  };
  let widest = buildSpans(fs);
  if (widest > maxW && widest > 0) {
    fs = Math.max(15, Math.floor(fs * (maxW / widest) * 0.95));
    widest = buildSpans(fs);
    if (widest > maxW) {
      for (const line of tx.children) {
        if (line.getComputedTextLength() > maxW) {
          line.setAttribute('textLength', maxW);
          line.setAttribute('lengthAdjust', 'spacingAndGlyphs');
        }
      }
      widest = maxW;
    }
  }
  return { node: tx, lines: lines.length, fontSize: fs, maxLineW: widest, totalH: lines.length * fs * 1.26 };
}

/** Paint a natural randomly-scattered starry night sky across both 16:9 and tall 9:16 skies! */
function drawStars(parent, count = 85, maxY = 420) {
  const h = (n) => { const s = Math.sin(n) * 43758.5453123; return s - Math.floor(s); };
  for (let i = 0; i < count; i++) {
    const x = -120 + h(i * 127.1 + 31.7) * 2160;
    const y = -420 + h(i * 269.5 + 183.3) * (maxY + 420);
    const r = (i % 5 === 0) ? 2.7 : 1.4;
    mk('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r, fill: '#f8fafc', opacity: (0.28 + (i % 5) * 0.14).toFixed(2) }, parent);
  }
}

/** Draw a hand-inked leafy bush with optional red flowers (like step_24!) */
function drawInkedBush(parent, cx, cy, rx, ry, fill = '#164e3f', flowers = false) {
  const g = mk('g', {}, parent);
  mk('path', {
    d: `M ${cx - rx},${cy + ry * 0.4} Q ${cx - rx * 1.05},${cy - ry * 0.4} ${cx - rx * 0.45},${cy - ry * 0.65} `
     + `Q ${cx},${cy - ry * 1.15} ${cx + rx * 0.48},${cy - ry * 0.62} `
     + `Q ${cx + rx * 1.05},${cy - ry * 0.35} ${cx + rx},${cy + ry * 0.4} Z`,
    fill, stroke: INK, 'stroke-width': 4.5, 'stroke-linejoin': 'round',
  }, g);
  if (flowers) {
    for (const [fx, fy] of [[-0.48, -0.1], [0.15, -0.35], [0.55, 0.0]]) {
      mk('circle', { cx: cx + fx * rx, cy: cy + fy * ry, r: 12, fill: '#e11d48', stroke: INK, 'stroke-width': 3 }, g);
      mk('circle', { cx: cx + fx * rx, cy: cy + fy * ry, r: 4, fill: '#fda4af' }, g);
    }
  }
}

/** Draw hand-inked comic animal/relic icons inside Thought Bubbles or Standalone Cutaways! */
export function drawComicIcon(parent, iconType, cx = 0, cy = 0, scale = 1.0) {
  const g = mk('g', { transform: `translate(${cx}, ${cy}) scale(${scale})` }, parent);
  if (iconType === 'fish') {
    mk('path',{d:'M-32 0L-77 -37Q-64 0 -77 33ZM-38 0Q0 -75 77 -2Q12 65 -38 0Z',fill:'#42c2e9',stroke:INK,'stroke-width':6},g);
    mk('path',{d:'M14 -32Q-7 -1 16 27 M-24 -14L-28 -44L7 -29',fill:'#fcb342',stroke:INK,'stroke-width':5},g);
    mk('circle',{cx:43,cy:-6,r:6,fill:INK},g);
    for(const x of [58,77,86]) mk('circle',{cx:x,cy:32-x*.9,r:5,fill:'#bae6fd',stroke:INK,'stroke-width':3},g);
  } else if (iconType === 'rice' || iconType === 'cake') {
    if(iconType==='rice'){
      mk('path',{d:'M-62 -12 Q-48 -73 0 -62 Q49 -70 62 -12Z',fill:'#fff',stroke:INK,'stroke-width':5},g);
      mk('path',{d:'M-70 -13H70Q62 57 0 57Q-62 57 -70 -13Z',fill:'#d76335',stroke:INK,'stroke-width':6},g);
      for(let i=0;i<10;i++) mk('path',{d:'M'+(i*9-45)+' '+(-25-i%3*10)+'l5 -4',stroke:'#d7a664','stroke-width':3},g);
    } else {
      mk('rect',{x:-58,y:-58,width:116,height:116,rx:12,fill:'#508249',stroke:INK,'stroke-width':6},g);
      for(const n of [-22,22])mk('path',{d:'M'+n+' -56v112M-56 '+n+'h112',stroke:'#fae699','stroke-width':8},g);
    }
  } else if (iconType === 'crown') {
    mk('path', { d: 'M -64,34 L -78,-26 L -34,6 L 0,-42 L 34,6 L 78,-26 L 64,34 Z', fill: '#fde047', stroke: INK, 'stroke-width': 5.5, 'stroke-linejoin': 'round' }, g);
    mk('rect', { x: -66, y: 26, width: 132, height: 18, rx: 6, fill: '#f59e0b', stroke: INK, 'stroke-width': 5 }, g);
    mk('circle', { cx: 0, cy: 2, r: 11, fill: '#fb7185', stroke: INK, 'stroke-width': 4 }, g);
  } else if (iconType === 'elephant_9') {
    // Adorable hand-inked comic White Elephant with 9 golden ivory tusks!
    mk('ellipse', { cx: -12, cy: 8, rx: 52, ry: 38, fill: '#f8fafc', stroke: INK, 'stroke-width': 5.5 }, g);
    mk('rect', { x: -46, y: 32, width: 18, height: 26, rx: 5, fill: '#e2e8f0', stroke: INK, 'stroke-width': 4.5 }, g);
    mk('rect', { x: 8, y: 32, width: 18, height: 26, rx: 5, fill: '#e2e8f0', stroke: INK, 'stroke-width': 4.5 }, g);
    mk('circle', { cx: 36, cy: -8, r: 30, fill: '#f8fafc', stroke: INK, 'stroke-width': 5.5 }, g);
    mk('ellipse', { cx: 18, cy: -6, rx: 16, ry: 24, fill: '#e2e8f0', stroke: INK, 'stroke-width': 4.5 }, g);
    mk('path', { d: 'M 60,-2 Q 82,18 66,38', fill: 'none', stroke: '#f8fafc', 'stroke-width': 14, 'stroke-linecap': 'round' }, g);
    mk('path', { d: 'M 60,-2 Q 82,18 66,38', fill: 'none', stroke: INK, 'stroke-width': 5, 'stroke-linecap': 'round' }, g);
    for (let k = -4; k <= 4; k++) {
      mk('path',{d:`M48 ${7+k*3}Q70 ${12+k*7} ${88-Math.abs(k)*2} ${k*11-6}Q72 ${19+k*7} 48 ${11+k*3}Z`,fill:'#ffd84d',stroke:'#623809','stroke-width':1.35},g);
    }
    mk('circle', { cx: 44, cy: -14, r: 5, fill: INK }, g);
  } else if (iconType === 'rooster_9') {
    mk('path', { d: 'M -36,6 Q -78,-36 -54,-48 Q -32,-26 -20,-6 Z', fill: '#15803d', stroke: INK, 'stroke-width': 5 }, g);
    mk('ellipse', { cx: -4, cy: 10, rx: 42, ry: 30, fill: '#dc2626', stroke: INK, 'stroke-width': 5.5 }, g);
    mk('circle', { cx: 30, cy: -18, r: 21, fill: '#f59e0b', stroke: INK, 'stroke-width': 5 }, g);
    mk('path', { d: 'M 18,-36 Q 30,-58 42,-38 Q 52,-48 48,-28 Z', fill: '#ef4444', stroke: INK, 'stroke-width': 4.5 }, g);
    mk('polygon', { points: '48,-22 68,-15 48,-8', fill: '#facc15', stroke: INK, 'stroke-width': 4 }, g);
    mk('circle', { cx: 36, cy: -22, r: 4.5, fill: INK }, g);
    for (const sign of [-1,1]) {
      const leg = mk('g',{transform:'scale('+sign+',1)'},g);
      mk('path',{d:'M11 38V78h16',fill:'none',stroke:'#663916','stroke-width':5},leg);
      for(let i=0;i<(sign<0?4:5);i++) mk('path',{d:'M11 '+(40+7*i)+'l19 -5 -19 11Z',stroke:'#673816','stroke-width':1.5,fill:'#ffcc37'},leg);
    }
  } else if (iconType === 'horse_9') {
    // Adorable chibi brown horse with 9 fiery crimson mane tufts!
    mk('ellipse', { cx: -14, cy: 20, rx: 42, ry: 22, fill: '#92400e', stroke: INK, 'stroke-width': 5 }, g);
    // 4 tidy comic legs
    for (const lx of [-42, -24, 6, 20]) {
      mk('rect', { x: lx, y: 34, width: 11, height: 24, rx: 4, fill: '#78350f', stroke: INK, 'stroke-width': 4 }, g);
    }
    // Flowing red tail
    mk('path', { d: 'M -52,16 Q -78,24 -72,48 Q -58,40 -48,26 Z', fill: '#ef4444', stroke: INK, 'stroke-width': 4.5, 'stroke-linejoin': 'round' }, g);
    // Arched horse neck + cute snout + ears
    mk('path', { d: 'M 8,14 L 22,-32 Q 32,-46 56,-34 Q 68,-26 62,-12 Q 46,-8 34,-6 L 28,22 Z', fill: '#b45309', stroke: INK, 'stroke-width': 5, 'stroke-linejoin': 'round' }, g);
    mk('polygon', { points: '24,-34 18,-54 36,-42', fill: '#92400e', stroke: INK, 'stroke-width': 4, 'stroke-linejoin': 'round' }, g);
    // 9 Vibrant crimson mane spikes along neck!
    for (let j=0;j<9;j++){
      const x=23-j*2,y=-41+j*6;
      mk('path',{d:`M${x} ${y}q-18 -8 -29 -5l26 12Z`,fill:j%2?'#ff9053':'#ed432b',stroke:'#7d1c1b','stroke-width':1.6},g);
    }
    mk('circle', { cx: 42, cy: -26, r: 4.5, fill: INK }, g);
  } else if (iconType === 'scroll') {
    mk('rect', { x: -56, y: -38, width: 112, height: 76, rx: 8, fill: '#fef3c7', stroke: INK, 'stroke-width': 5.5 }, g);
    mk('rect', { x: -68, y: -44, width: 18, height: 88, rx: 6, fill: '#facc15', stroke: INK, 'stroke-width': 5 }, g);
    mk('rect', { x: 50, y: -44, width: 18, height: 88, rx: 6, fill: '#facc15', stroke: INK, 'stroke-width': 5 }, g);
    mk('circle', { cx: 0, cy: 0, r: 22, fill: '#10b981', stroke: INK, 'stroke-width': 4.5 }, g);
  } else if (iconType === 'serpent') {
    // Sacred hand-inked coiled White Serpent (Thần Rắn Trắng) with golden crown crest & emerald eyes!
    mk('circle', { cx: 10, cy: -10, r: 72, fill: 'url(#vv-glow-emerald)', opacity: 0.45 }, g);
    mk('path', { d: 'M -68,38 Q -28,58 12,32 Q 52,6 10,-16 Q -28,-36 16,-50 Q 42,-56 54,-40', fill: 'none', stroke: INK, 'stroke-width': 28, 'stroke-linecap': 'round' }, g);
    mk('path', { d: 'M -68,38 Q -28,58 12,32 Q 52,6 10,-16 Q -28,-36 16,-50 Q 42,-56 54,-40', fill: 'none', stroke: '#f8fafc', 'stroke-width': 17, 'stroke-linecap': 'round' }, g);
    mk('path', { d: 'M -52,44 Q -18,52 10,32 Q 36,12 10,-12', fill: 'none', stroke: '#cbd5e1', 'stroke-width': 4, 'stroke-dasharray': '6 8' }, g);
    // Cute rounded dragon-serpent head + tiny golden crown + flicking tongue
    mk('ellipse', { cx: 52, cy: -42, rx: 20, ry: 14, fill: '#ffffff', stroke: INK, 'stroke-width': 5 }, g);
    mk('polygon', { points: '40,-54 46,-68 54,-56 62,-68 64,-52', fill: '#facc15', stroke: INK, 'stroke-width': 3.5, 'stroke-linejoin': 'round' }, g);
    mk('circle', { cx: 58, cy: -44, r: 4.5, fill: '#10b981' }, g);
    mk('circle', { cx: 59, cy: -45, r: 1.8, fill: '#ffffff' }, g);
    mk('path', { d: 'M 70,-40 L 82,-38 M 78,-39 L 85,-44 M 78,-39 L 85,-33', fill: 'none', stroke: '#ef4444', 'stroke-width': 3, 'stroke-linecap': 'round' }, g);
  } else if (iconType === 'iron_net') {
    mk('rect', { x: -72, y: -48, width: 144, height: 96, rx: 8, fill: '#0369a1', stroke: INK, 'stroke-width': 6 }, g);
    for (let x = -48; x <= 48; x += 24) mk('line', { x1: x, y1: -46, x2: x, y2: 46, stroke: '#cbd5e1', 'stroke-width': 5 }, g);
    for (let y = -24; y <= 24; y += 24) mk('line', { x1: -70, y1: y, x2: 70, y2: y, stroke: '#cbd5e1', 'stroke-width': 5 }, g);
  } else if (iconType === 'drum') {
    mk('circle', { cx: 0, cy: 0, r: 58, fill: '#b45309', stroke: INK, 'stroke-width': 6 }, g);
    mk('circle', { cx: 0, cy: 0, r: 44, fill: 'none', stroke: '#fde047', 'stroke-width': 3.5, 'stroke-dasharray': '8 6' }, g);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      mk('polygon', { points: `${Math.cos(a - 0.16) * 14},${Math.sin(a - 0.16) * 14} ${Math.cos(a) * 38},${Math.sin(a) * 38} ${Math.cos(a + 0.16) * 14},${Math.sin(a + 0.16) * 14}`, fill: '#fde047' }, g);
    }
    mk('circle', { cx: 0, cy: 0, r: 14, fill: '#fef08a', stroke: INK, 'stroke-width': 3 }, g);
  }
  return g;
}

/**
 * Mount a 100% @VuiVe-Style 2D Background Scene into `bgLayer` & `fgLayer`!
 * Supports: 'white_desk', 'white_stage', 'vn_palace_ink', 'forest_river_ink',
 *           'mountain_peak_ink', 'storm_flood_ink', 'night_garden_ink', 'wood_interior_ink', 'mono_palace'
 */
// A riverside hamlet. Each moving group is sampled at film time, independent of frame order.
function riverHamlet(bg, fg) {
  const motions = [];
  const group = (parent,x,y,s=1) => mk('g',{transform:'translate('+x+','+y+') scale('+s+')'},parent);
  const path = (parent,d,fill,stroke='#223337',w=4) => mk('path',{d,fill,stroke,'stroke-width':w,'stroke-linejoin':'round','stroke-linecap':'round'},parent);
  const oval = (parent,cx,cy,rx,ry,fill,stroke='none') => mk('ellipse',{cx,cy,rx,ry,fill,stroke,'stroke-width':3},parent);
  const move = (node,fn) => motions.push(t => node.setAttribute('transform',fn(t)));
  mk('rect',{x:-340,y:-760,width:2600,height:2700,fill:'url(#vv-grad-golden)'},bg);
  oval(bg,1060,176,130,130,'#fff2ba');
  for (let j=0;j<3;j++) {
    const ridge=group(bg,0,130+j*119);
    let d='M-400 600';
    for(let i=-2;i<13;i++) d+=' Q'+(i*213+101)+' '+(60+122*Math.sin(i*6.8+j*4))+' '+(i*213+212)+' '+(280+75*Math.sin(i*2.1+j));
    path(ridge,d+' V970 H-400Z',['#889faf','#578788','#29675d'][j],'none');
  }
  for(let i=0;i<6;i++){
    const cloud=group(bg,0,0);
    path(cloud,'M-140 6 Q-92 -16 -73 -12 Q-60 -50 -12 -29 Q10 -85 67 -28 Q116 -35 152 5 Z','#fff8d9','none');
    move(cloud,t=>'translate('+(((i*412+t*(11+i)+360)%2580)-360)+','+(i%3*92-20)+')');
  }
  path(bg,'M-400 535 Q420 416 1060 535 T2440 470 V1800 H-400Z','#cdd871');
  for(let i=0;i<6;i++) path(bg,'M-350 '+(547+i*42)+' Q630 '+(448+i*57)+' 2300 '+(523+i*57),'none',i%2?'#f9d564':'#8caa4c',19);
  for(let i=0;i<8;i++){
    const h=group(bg,131+236*i,490+Math.sin(i*4)*39,.68+i%4*.082);
    for(const x of [-87,-22,68]) path(h,'M'+x+' -12 v72','none','#4d342a',11);
    path(h,'M-106 -88H98V8H-106Z','#c5814a');
    for(let x=-96;x<96;x+=16)path(h,'M'+x+' -65v64','none','#976035',2);
    path(h,'M-60 8V-52H-20V8 M12 -50H73V-14H12Z','#472e2c');
    path(h,'M-144 -166 Q-6 -107 142 -165 L116 -64 Q10 -45 -126 -69Z',i%2?'#d9903e':'#e9b853');
    path(h,'M-144 -166 Q-5 -107 142 -165 M-132 -83 Q-15 -52 117 -80','none','#754125',9);
    for(let x=-103;x<108;x+=18)path(h,'M'+x+' -113l-5 31','none','#fff0b4',4);
    path(h,'M-53 10l-32 65 M-30 10l-32 65 M-60 27h19 M-72 46h21','none','#633b2a',6);
    const smoke=group(h,0,0);
    smoke.setAttribute('opacity',.5);
    for(let j=0;j<4;j++)oval(smoke,60+j*13,-154-j*22,12+j*5,16,'#fff9dd');
    move(smoke,t=>'translate('+Math.sin(t*2+i)*10+','+(-8+7*Math.sin(t+i))+')');
  }
  path(bg,'M-320 730 Q730 620 1280 732 T2260 710 V1800H-320Z','#4fb7bc');
  for(let i=0;i<34;i++){
    const w=path(bg,'M0 0q48 -8 107 0','none',i%3?'#97e7d7':'#2d909e',4);
    move(w,t=>'translate('+(-100+(i*383)%2120+23*Math.sin(i+t*2))+','+(758+(i*49)%777)+')');
  }
  for(let i=0;i<13;i++){
    const boat=i>=10, x=boat?240+(i-10)*656:80+i*189, y=boat?800+95*(i%3):590+49*(i%3);
    const worker=group(bg,0,0);
    move(worker,t=>'translate('+(x+(boat?95:23)*Math.sin(t*(boat?.38:.93)+i))+','+(y+3*Math.cos(t*5+i))+') scale('+(boat?1:.83)+')');
    const torso=group(worker,0,0);
    move(torso,t=>'rotate('+Math.sin(t*3+i)*(i%2?7:12)+',0,0)');
    path(torso,'M-12 -46 Q0 -52 12 -46 L23 0 H-21Z',['#b24432','#356171','#976134','#863f38'][i%4]);
    oval(torso,0,-60,15,16,'#ffcca3','#372a20');
    path(torso,'M-30 -66 Q-7 -92 0 -90L31 -66Z','#f3c45c');
    if(boat){
      path(worker,'M-105 -8 Q0 8 105 -14 Q80 32 -64 26Z','#914731');
      const oar=path(worker,'M-17 -56L55 48','none','#4e352b',7);
      move(oar,t=>'rotate('+Math.sin(4*t+i)*22+',0,-27)');
    } else if(i%4===0){
      path(torso,'M-29 -30L61 -4','none','#48332d',6);
      oval(worker,84,-21,39,22,'#505763',INK);
      oval(worker,124,-23,16,14,'#424551',INK);
      path(worker,'M111 -34Q99 -34 97 -51 Q116 -35 127 -43L144 -54 Q143 -34 128 -29','#ddd3b7');
      for(const dx of [61,100])path(worker,'M'+dx+' -12v24','none',INK,7);
    } else if(i%4===1){
      path(torso,'M-48 -54Q0 -42 48 -54 M-47 -52v33M47 -52v33','none','#6b3523',4);
      for(const dx of [-47,47])oval(torso,dx,-15,18,11,'#ce7f37',INK);
    } else if(i%4===2){
      oval(worker,28,-4,23,12,'#875333',INK);
      const pestle=path(worker,'M27 -80V-9','none','#533526',8);
      move(pestle,t=>'translate(0,'+(-Math.abs(Math.sin(3.6*t+i))*31)+')');
    } else {
      const kite=group(worker,0,0);
      path(kite,'M6 -31 Q126 -184 91 -342','none','#48362e',2);
      path(kite,'M91 -394L136 -349L91 -304L47 -349Z','#ec5030');
      path(kite,'M91 -394V-304L47 -349Z','#ffcc45');
      move(kite,t=>'rotate('+9*Math.sin(i+t)+',0,-35)');
    }
  }
  path(bg,'M-360 909Q480 775 1040 901T2320 878V1800H-360Z','#8cbf52');
  path(bg,'M-380 960 Q760 761 2310 1024L2310 1460Q1530 938 -380 1220Z','#f7cc82');
  for(let j=0;j<28;j++) {
    const x=(347*j)%2230-110, y=1210+61*(j%6);
    const stems=group(bg,x,y);
    path(stems,'M-14 0l-8 -32 21 19 6 -37 7 38 19 -16 -11 28Z','#598844','#375944',3);
    move(stems,t=>'translate('+x+','+y+') rotate('+(6*Math.sin(t*2+j))+')');
  }
  for(const x of [44,324,1602,1868]){
    path(bg,'M'+x+' 922q46 -240 7 -574l28 -15q-10 360 65 607Z','#70432b');
    path(bg,'M'+x+' 650q0 -155 -97 -249 M'+x+' 660q20 -180 117 -211','none','#4f3725',17);
    drawInkedBush(bg,x+12,324,202,112,'#26654b',false);
    for(let i=0;i<21;i++){
      const dx=x+17+(i%7-3)*48, dy=235+Math.floor(i/7)*52+Math.sin(i*4)*21;
      oval(bg,dx,dy,38,29,['#82ac51','#558d48','#30724a'][Math.floor(i/7)],'#264a36');
      path(bg,'M'+(dx-18)+' '+dy+'q16 -15 35 -10','none','#abd457',3);
    }
    drawInkedBush(fg,x,1065,175,82,'#1a6754',true);
  }
  return {update(t){motions.forEach(fn=>fn(t));}};
}

export function mountVuiVeWorld(envName, bgLayer, fgLayer, opts = {}) {
  clear(bgLayer);
  clear(fgLayer);

  if (envName === 'river_hamlet_ink') return riverHamlet(bgLayer,fgLayer);
  const event = key => (opts.events || []).find(e => e.type === key);
  const progress = (key,t) => {
    const e = event(key);
    if (!e) return 0;
    const u = Math.max(0,Math.min(1,(t-e.t)/(e.dur || .6)));
    return 1-(1-u)**3;
  };
  const animated = { clouds: [], waves: [], leaves: [], flames: [], lightning: null, photoBg: null };

  if (envName === 'photo_backdrop' || envName === 'photo_cutaway') {
    // 100% Authentic @VuiVe Real-World Photo Backdrop or Documentary Cutaway (Native 16:9 + 9:16 TikTok!)
    const isPort = Boolean(opts.isPortrait);
    const mode = opts.photoMode || (envName === 'photo_cutaway' ? 'color_clean' : 'mono_blur');
    const photoUrl = opts.bgPhoto || '';
    mk('rect', { x: -200, y: -650, width: 2320, height: 2450, fill: mode === 'mono_blur' ? '#cbd5e1' : '#0f172a' }, bgLayer);

    if (isPort && envName === 'photo_cutaway') {
      // Portrait TikTok Documentary Cutaway: Atmospheric blurred full-bleed backdrop + razor-sharp framed photo card in center!
      const blurBg = mk('image', {
        x: 340, y: -500, width: 1240, height: 2120,
        preserveAspectRatio: 'xMidYMid slice',
        href: photoUrl, filter: 'url(#vv-photo-color-blur)', opacity: 0.72,
      }, bgLayer);
      blurBg.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', photoUrl);
      mk('rect', { x: 340, y: -500, width: 1240, height: 2120, fill: '#0f172a', opacity: 0.42 }, bgLayer);

      const cw = 770, ch = 525, cx = 900, cy = 310;
      const cardG = mk('g', { transform: `translate(${cx}, ${cy})` }, bgLayer);
      mk('rect', { x: -cw / 2 + 12, y: -ch / 2 + 14, width: cw + 24, height: ch + 24, rx: 22, fill: '#000000', opacity: 0.35, transform: 'translate(-12,-12)' }, cardG);
      mk('rect', { x: -cw / 2 - 14, y: -ch / 2 - 14, width: cw + 28, height: ch + 28, rx: 22, fill: '#ffffff', stroke: INK, 'stroke-width': 7.5 }, cardG);
      const cId = `vv-pcut-${++_photoClipSeq}`;
      const cp = mk('clipPath', { id: cId }, cardG);
      mk('rect', { x: -cw / 2, y: -ch / 2, width: cw, height: ch, rx: 12 }, cp);
      const clipG = mk('g', { 'clip-path': `url(#${cId})` }, cardG);
      const imgWrap = mk('g', {}, clipG);
      const imgEl = mk('image', { x: -cw / 2, y: -ch / 2, width: cw, height: ch, preserveAspectRatio: 'xMidYMid slice', href: photoUrl }, imgWrap);
      imgEl.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', photoUrl);
      mk('rect', { x: -cw / 2, y: -ch / 2, width: cw, height: ch, rx: 12, fill: 'none', stroke: INK, 'stroke-width': 4 }, cardG);
      animated.photoBg = { node: imgWrap, t0: opts.t0 || 0, dur: opts.dur || 6.0, kb: opts.kenBurns !== false, localCard: true };

      if (opts.calloutCircle) {
        const cc = opts.calloutCircle;
        const rx = ((cc.x ?? 960) - 960) * (cw / 1920);
        const ry = ((cc.y ?? 540) - 540) * (ch / 1080);
        mk('ellipse', {
          cx: cx + rx, cy: cy + ry, rx: (cc.rx ?? cc.r ?? 130) * 0.62, ry: (cc.ry ?? cc.r ?? 110) * 0.62,
          fill: 'none', stroke: '#ef4444', 'stroke-width': 9, 'stroke-linecap': 'round',
          transform: `rotate(-8, ${cx + rx}, ${cy + ry})`,
        }, fgLayer);
      }
    } else {
      const imgWrap = mk('g', { transform: 'translate(960, 540)' }, bgLayer);
      const filterMap = {
        mono_blur: 'url(#vv-photo-mono-blur)',
        color_blur: 'url(#vv-photo-color-blur)',
        color_clean: '',
      };
      const imgAttrs = isPort
        ? { x: -640, y: -1120, width: 1280, height: 2240, preserveAspectRatio: 'xMidYMid slice', href: photoUrl }
        : { x: -1060, y: -600, width: 2120, height: 1200, preserveAspectRatio: 'xMidYMid slice', href: photoUrl };
      if (filterMap[mode]) imgAttrs.filter = filterMap[mode];
      const imgEl = mk('image', imgAttrs, imgWrap);
      imgEl.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', photoUrl);
      animated.photoBg = { node: imgWrap, t0: opts.t0 || 0, dur: opts.dur || 6.0, kb: opts.kenBurns !== false };

      if (mode === 'mono_blur') {
        mk('rect', { x: -200, y: -650, width: 2320, height: 2450, fill: '#f8fafc', opacity: 0.16 }, bgLayer);
      } else if (mode === 'color_blur') {
        mk('rect', { x: -200, y: -650, width: 2320, height: 2450, fill: '#0f172a', opacity: 0.18 }, bgLayer);
      } else {
        mk('rect', { x: -200, y: -120, width: 2320, height: 320, fill: 'url(#vv-photo-top-shade)' }, bgLayer);
        mk('rect', { x: -200, y: 860, width: 2320, height: 340, fill: 'url(#vv-photo-bot-shade)' }, bgLayer);
      }

      if (opts.calloutCircle) {
        const cc = opts.calloutCircle;
        mk('ellipse', {
          cx: cc.x ?? 960, cy: cc.y ?? 540, rx: cc.rx ?? cc.r ?? 130, ry: cc.ry ?? cc.r ?? 110,
          fill: 'none', stroke: '#ef4444', 'stroke-width': 10, 'stroke-linecap': 'round',
          'stroke-dasharray': '12 0', transform: `rotate(-8, ${cc.x ?? 960}, ${cc.y ?? 540})`,
        }, fgLayer);
      }
    }

    // Optional clean documentary source caption pill on camera-independent HUD layer (ZERO overflow & ZERO zoom-clip EVER!)
    if (opts.photoCaption) {
      const capText = String(opts.photoCaption);
      const targetHud = opts.hudLayer || fgLayer;
      if (isPort) {
        // Portrait TikTok HUD Pill: centered, auto-wrapped to 1-2 lines inside max 880px!
        // Placed right below photo_cutaway card (y=695) or cleanly below character feet on photo_backdrop (y=855), ALWAYS above #vv-sub!
        const hudY = envName === 'photo_cutaway' ? 690 : -185;
        const cg = mk('g', { transform: `translate(900, ${hudY})` }, targetHud);
        const tmpG = mk('g', {}, cg);
        const res = wrapCenteredSvgText(tmpG, capText, 0, 8, 738, 26, 2, { fill: '#f8fafc', 'font-weight': 700, 'font-family': 'Be Vietnam Pro, Mali, Segoe UI' });
        const pw = Math.min(890, Math.max(340, Math.ceil(res.maxLineW + 64)));
        const ph = Math.max(62, Math.ceil(res.totalH + 28));
        const pillRect = mk('rect', { x: -pw / 2, y: -ph / 2, width: pw, height: ph, rx: 18, fill: 'rgba(18,17,20,0.90)', stroke: '#ffffff', 'stroke-width': 3.5 }, cg);
        cg.insertBefore(pillRect, tmpG);
      } else {
        const cg = mk('g', { transform: 'translate(80, 962)' }, targetHud);
        const pillRect = mk('rect', { x: 0, y: 0, width: 600, height: 64, rx: 16, fill: 'rgba(18,17,20,0.88)', stroke: '#ffffff', 'stroke-width': 3.5 }, cg);
        const tx = mk('text', {
          x: 30, y: 42, fill: '#f8fafc', 'font-size': 27, 'font-weight': 700,
          'font-family': 'Be Vietnam Pro, Mali, Segoe UI',
        }, cg);
        tx.textContent = capText;
        const maxPillW = 1760;
        const maxTextW = maxPillW - 60;
        const finalFs = fitSingleLine(tx, maxTextW, 27, 17);
        tx.setAttribute('y', String(Math.round(32 + finalFs * 0.36)));
        let tw = capText.length * 16;
        try { tw = tx.getComputedTextLength(); } catch (_) {}
        const pillW = Math.min(maxPillW, Math.max(280, Math.ceil(tw + 60)));
        pillRect.setAttribute('width', String(pillW));
        const hudX = Math.max(64, Math.round((1920 - pillW) / 2));
        cg.setAttribute('transform', `translate(${hudX}, 962)`);
      }
    }

  } else if (envName === 'white_desk') {
    // 100% Original Creator Commentary Desk: Warm Light Oak Desk + Sky-Silver Laptop with Orange Star Sticker + Coffee Cup!
    mk('rect', { x: -200, y: -650, width: 2320, height: 2450, fill: '#ffffff' }, bgLayer);
    mk('rect', { x: 410, y: 845, width: 1110, height: 118, rx: 38, fill: '#c69972', stroke: INK, 'stroke-width': 7.5 }, fgLayer);
    mk('line', { x1: 450, y1: 874, x2: 1480, y2: 874, stroke: '#e2be9c', 'stroke-width': 6, 'stroke-linecap': 'round', opacity: 0.7 }, fgLayer);
    // Sleek Sky-Silver Laptop (copyright-safe — NOT pink!) + vibrant orange lightning/star sticker!
    mk('polygon', { points: '535,610 785,610 845,845 595,845', fill: '#cbd5e1', stroke: INK, 'stroke-width': 7.5, 'stroke-linejoin': 'round' }, fgLayer);
    mk('polygon', { points: '558,632 768,632 820,822 610,822', fill: '#e0f2fe' }, fgLayer);
    // Cute orange star creator sticker on back of laptop screen
    mk('polygon', {
      points: '688,690 698,716 726,716 704,732 712,758 688,742 664,758 672,732 650,716 678,716',
      fill: '#f97316', stroke: INK, 'stroke-width': 4, 'stroke-linejoin': 'round',
    }, fgLayer);
    mk('rect', { x: 805, y: 824, width: 245, height: 24, rx: 8, fill: '#cbd5e1', stroke: INK, 'stroke-width': 6.5 }, fgLayer);
    // Cute takeaway iced-coffee / milk-tea cup on the right corner of desk!
    mk('polygon', { points: '1328,765 1384,765 1374,845 1338,845', fill: '#fef3c7', stroke: INK, 'stroke-width': 5.5, 'stroke-linejoin': 'round' }, fgLayer);
    mk('rect', { x: 1322, y: 750, width: 68, height: 18, rx: 6, fill: '#f97316', stroke: INK, 'stroke-width': 5 }, fgLayer);
    mk('line', { x1: 1362, y1: 750, x2: 1372, y2: 716, stroke: '#0284c7', 'stroke-width': 7, 'stroke-linecap': 'round' }, fgLayer);
    mk('circle', { cx: 1356, cy: 804, r: 11, fill: '#f97316', stroke: INK, 'stroke-width': 3.5 }, fgLayer);

  } else if (envName === 'white_stage') {
    // Clean white storybook cutaway (like Francis II banquet table in step_14!)
    mk('rect', { x: -200, y: -650, width: 2320, height: 2450, fill: '#ffffff' }, bgLayer);
    if (opts.banquet) {
      mk('rect', { x: 320, y: 745, width: 1280, height: 265, fill: '#92623a', stroke: INK, 'stroke-width': 6.5 }, fgLayer);
      mk('path', {
        d: 'M 300,735 L 1620,735 L 1640,895 Q 1560,922 1480,895 Q 1400,922 1320,895 Q 1240,922 1160,895 Q 1080,922 1000,895 Q 920,922 840,895 Q 760,922 680,895 Q 600,922 520,895 Q 440,922 360,895 Q 320,908 300,895 Z',
        fill: '#f4a8b8', stroke: INK, 'stroke-width': 6.5, 'stroke-linejoin': 'round',
      }, fgLayer);
      // Hand-inked royal banquet feast platters along the table (matching Francis II step_14!)
      for (const [dx, col, w] of [[470, '#fde047', 66], [660, '#b45309', 88], [960, '#facc15', 112], [1260, '#b45309', 88], [1450, '#fde047', 66]]) {
        mk('path', { d: `M ${dx - w},735 Q ${dx - w * 0.7},682 ${dx},682 Q ${dx + w * 0.7},682 ${dx + w},735 Z`, fill: col, stroke: INK, 'stroke-width': 5, 'stroke-linejoin': 'round' }, fgLayer);
        mk('ellipse', { cx: dx, cy: 735, rx: w + 12, ry: 14, fill: '#f8fafc', stroke: INK, 'stroke-width': 5 }, fgLayer);
      }
      for (const cx of [560, 1360]) {
        mk('rect', { x: cx - 26, y: 678, width: 52, height: 56, rx: 10, fill: '#f8fafc', stroke: INK, 'stroke-width': 5 }, fgLayer);
        mk('ellipse', { cx, cy: 678, rx: 28, ry: 10, fill: '#fde68a', stroke: INK, 'stroke-width': 4.5 }, fgLayer);
      }
    }

  } else if (envName === 'vn_palace_ink' || envName === 'mono_palace') {
    const isMono = envName === 'mono_palace';
    const g = mk('g', isMono ? { filter: 'url(#vv-mono-blur)' } : {}, bgLayer);
    mk('rect', { x: -200, y: -650, width: 2320, height: 2450, fill: 'url(#vv-grad-palace)' }, g);
    // Wooden carved beam eaves at top (extends seamlessly above y=0 for tall 9:16!)
    mk('path', { d: 'M -80,-650 L 2000,-650 L 2000,175 Q 960,245 -80,175 Z', fill: '#7f1d1d', stroke: INK, 'stroke-width': 7 }, g);
    mk('path', { d: 'M -40,152 Q 960,220 1960,152', fill: 'none', stroke: '#facc15', 'stroke-width': 8 }, g);
    // Perspective wooden palace floor + Ornate Crimson-Gold Đông Sơn Carpet (extends down to y=1750 for 9:16!)
    mk('rect', { x: -200, y: 775, width: 2320, height: 980, fill: '#8a5a3a', stroke: INK, 'stroke-width': 6 }, g);
    for (let x = -100; x <= 2020; x += 180) {
      mk('line', { x1: x, y1: 775, x2: 960 + (x - 960) * 1.95, y2: 1750, stroke: INK, 'stroke-width': 3.5, opacity: 0.45 }, g);
    }
    mk('polygon', { points: '650,775 1270,775 1780,1750 140,1750', fill: '#991b1b', stroke: INK, 'stroke-width': 6 }, g);
    mk('polygon', { points: '690,775 1230,775 1700,1750 220,1750', fill: 'none', stroke: '#facc15', 'stroke-width': 7, 'stroke-dasharray': '22 14' }, g);
    // Giant Hand-Inked Ngọc Lũ Đông Sơn Bronze Drum gleaming in center!
    const dr = mk('g', { transform: 'translate(960, 480)' }, g);
    mk('circle', { cx: 0, cy: 0, r: 220, fill: '#92400e', stroke: INK, 'stroke-width': 7 }, dr);
    mk('circle', { cx: 0, cy: 0, r: 196, fill: 'none', stroke: '#facc15', 'stroke-width': 7 }, dr);
    mk('circle', { cx: 0, cy: 0, r: 156, fill: 'none', stroke: '#fde047', 'stroke-width': 5, 'stroke-dasharray': '14 10' }, dr);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      mk('polygon', { points: `${Math.cos(a - 0.14) * 44},${Math.sin(a - 0.14) * 44} ${Math.cos(a) * 136},${Math.sin(a) * 136} ${Math.cos(a + 0.14) * 44},${Math.sin(a + 0.14) * 44}`, fill: '#fde047', stroke: INK, 'stroke-width': 2.5 }, dr);
    }
    mk('circle', { cx: 0, cy: 0, r: 48, fill: '#fef08a', stroke: INK, 'stroke-width': 4.5 }, dr);
    // Crimson lacquered pillars with ink wood grain & gold bands!
    for (const px of [150, 480, 1440, 1770]) {
      mk('rect', { x: px - 38, y: 155, width: 76, height: 645, fill: '#b91c1c', stroke: INK, 'stroke-width': 6 }, g);
      mk('rect', { x: px - 38, y: 155, width: 22, height: 645, fill: '#7f1d1d', opacity: 0.6 }, g);
      mk('rect', { x: px - 46, y: 210, width: 92, height: 22, rx: 4, fill: '#facc15', stroke: INK, 'stroke-width': 4.5 }, g);
      mk('rect', { x: px - 46, y: 710, width: 92, height: 22, rx: 4, fill: '#facc15', stroke: INK, 'stroke-width': 4.5 }, g);
    }
    // Flickering warm hand-inked braziers
    for (const bx of [315, 1605]) {
      mk('path', { d: `M ${bx - 34},740 L ${bx + 34},740 L ${bx + 24},798 L ${bx - 24},798 Z`, fill: '#78350f', stroke: INK, 'stroke-width': 5 }, g);
      const fl = mk('g', { transform: `translate(${bx}, 735)` }, g);
      mk('circle', { cx: 0, cy: -22, r: 66, fill: 'url(#vv-glow-warm)' }, fl);
      mk('path', { d: 'M -22,0 Q -28,-38 0,-64 Q 28,-38 22,0 Z', fill: '#f97316', stroke: INK, 'stroke-width': 4.5 }, fl);
      mk('path', { d: 'M -10,0 Q -12,-22 0,-40 Q 12,-22 10,0 Z', fill: '#fde047' }, fl);
      animated.flames.push({ node: fl, x: bx, y: 735 });
    }

  } else if (envName === 'forest_river_ink') {
    mk('rect', { x: -200, y: -650, width: 2320, height: 2450, fill: 'url(#vv-grad-day)' }, bgLayer);
    mk('circle', { cx: 1560, cy: 190, r: 120, fill: 'url(#vv-glow-warm)' }, bgLayer);
    mk('circle', { cx: 1560, cy: 190, r: 58, fill: '#fef08a', stroke: INK, 'stroke-width': 4.5, opacity: 0.92 }, bgLayer);
    // Layered hand-inked mountain backdrop
    mk('path', { d: 'M -120,660 Q 240,360 560,570 Q 940,310 1380,550 Q 1700,380 2060,640 L 2060,1180 L -120,1180 Z', fill: '#5b8a72', stroke: INK, 'stroke-width': 5.5 }, bgLayer);
    mk('path', { d: 'M -120,700 Q 480,620 960,690 Q 1480,750 2060,670 L 2060,1180 L -120,1180 Z', fill: '#65a34e', stroke: INK, 'stroke-width': 5.5 }, bgLayer);
    // Organic winding hand-inked river!
    mk('path', { d: 'M -120,810 Q 380,745 860,825 Q 1340,905 2060,790 L 2060,910 Q 1360,1015 860,930 Q 360,845 -120,910 Z', fill: '#38bdf8', stroke: INK, 'stroke-width': 6 }, bgLayer);
    for (let i = 0; i < 8; i++) {
      const w = mk('path', { d: `M ${120 + i * 225},${845 + (i % 3) * 18} Q ${165 + i * 225},${835 + (i % 3) * 18} ${210 + i * 225},${845 + (i % 3) * 18}`, fill: 'none', stroke: '#e0f2fe', 'stroke-width': 5, 'stroke-linecap': 'round' }, bgLayer);
      animated.waves.push({ node: w, phase: i * 0.9 });
    }
    // Foreground meadow & inked forest trunks + flowering bushes + mossy stones!
    mk('path', { d: 'M -120,895 Q 520,865 960,905 Q 1460,945 2060,890 L 2060,1750 L -120,1750 Z', fill: '#84a955', stroke: INK, 'stroke-width': 6 }, bgLayer);
    // Organic hand-inked branching forest trunks + ruffled layered canopies (matching @VuiVe step_24!)
    for (const [tx, tw, h] of [[140, 52, 740], [345, 38, 600], [1595, 42, 630], [1785, 56, 760]]) {
      const topY = 820 - h;
      mk('path', {
        d: `M ${tx - tw * 0.6},820 Q ${tx - tw * 0.45},${topY + h * 0.5} ${tx - tw * 0.3},${topY + 30} `
         + `L ${tx + tw * 0.3},${topY + 30} Q ${tx + tw * 0.45},${topY + h * 0.5} ${tx + tw * 0.6},820 Z`,
        fill: '#6b4226', stroke: INK, 'stroke-width': 5.5, 'stroke-linejoin': 'round',
      }, bgLayer);
      // Hand-inked branching limbs & bark lines
      mk('path', { d: `M ${tx - 6},${topY + 180} Q ${tx - 64},${topY + 110} ${tx - 88},${topY + 70} M ${tx + 6},${topY + 150} Q ${tx + 60},${topY + 95} ${tx + 82},${topY + 60}`, fill: 'none', stroke: '#6b4226', 'stroke-width': 18, 'stroke-linecap': 'round' }, bgLayer);
      mk('path', { d: `M ${tx - 6},${topY + 180} Q ${tx - 64},${topY + 110} ${tx - 88},${topY + 70} M ${tx + 6},${topY + 150} Q ${tx + 60},${topY + 95} ${tx + 82},${topY + 60}`, fill: 'none', stroke: INK, 'stroke-width': 5, 'stroke-linecap': 'round' }, bgLayer);
      mk('path', { d: `M ${tx - 8},${topY + 120} L ${tx - 10},770 M ${tx + 9},${topY + 260} L ${tx + 12},790`, stroke: INK, 'stroke-width': 3, opacity: 0.42 }, bgLayer);
      // Multi-puff organic ruffled foliage canopy!
      drawInkedBush(bgLayer, tx - 68, topY + 65, tw * 1.9, tw * 1.25, '#166534', false);
      drawInkedBush(bgLayer, tx + 68, topY + 68, tw * 1.8, tw * 1.2, '#14532d', false);
      drawInkedBush(bgLayer, tx, topY + 24, tw * 2.5, tw * 1.55, '#15803d', false);
    }
    // Hand-inked riverbank stepping stones (step_24 style!)
    for (const [sx, sy, rx] of [[520, 940, 38], [620, 975, 44], [1290, 955, 42], [1400, 985, 36]]) {
      mk('ellipse', { cx: sx, cy: sy, rx, ry: rx * 0.34, fill: '#94a3b8', stroke: INK, 'stroke-width': 4.5 }, bgLayer);
    }
    drawInkedBush(fgLayer, 140, 995, 165, 86, '#166534', true);
    drawInkedBush(fgLayer, 1790, 995, 175, 88, '#166534', true);
    // Tumbling hand-inked falling autumn leaves!
    for (let i = 0; i < 16; i++) {
      const lf = mk('ellipse', { cx: 120 + i * 115, cy: 120 + (i % 5) * 140, rx: 14, ry: 7, fill: i % 2 === 0 ? '#f59e0b' : '#22c55e', stroke: INK, 'stroke-width': 2.5 }, fgLayer);
      animated.leaves.push({ node: lf, x0: 120 + i * 115, y0: (i * 83) % 900, spd: 42 + (i % 4) * 16, ph: i * 1.2 });
    }

  } else if (envName === 'mountain_peak_ink') {
    mk('rect', { x: -200, y: -650, width: 2320, height: 2450, fill: 'url(#vv-grad-golden)' }, bgLayer);
    mk('circle', { cx: 1450, cy: 230, r: 150, fill: 'url(#vv-glow-warm)' }, bgLayer);
    mk('circle', { cx: 1450, cy: 230, r: 68, fill: '#fef08a', stroke: INK, 'stroke-width': 4.5 }, bgLayer);
    mk('path', { d: 'M -120,760 L 240,340 L 620,620 L 980,250 L 1420,600 L 1800,340 L 2100,740 L 2100,1180 L -120,1180 Z', fill: '#3f7d58', stroke: INK, 'stroke-width': 6, 'stroke-linejoin': 'round' }, bgLayer);
    // Soft hand-inked drifting cumulus cloud bands
    for (let i = 0; i < 5; i++) {
      const cg = mk('g', { transform: `translate(${180 + i * 420}, ${180 + (i % 3) * 90})` }, bgLayer);
      mk('path', { d: 'M -85,18 Q -98,-12 -64,-18 Q -48,-52 -8,-42 Q 26,-62 56,-26 Q 96,-22 86,18 Z', fill: '#fffdf7', stroke: INK, 'stroke-width': 5, 'stroke-linejoin': 'round' }, cg);
      animated.clouds.push({ node: cg, x0: 180 + i * 420, y0: 180 + (i % 3) * 90, spd: 18 + (i % 3) * 8 });
    }
    // Summit rocky terrace with hand-inked stones
    mk('path', { d: 'M -120,825 Q 480,780 960,810 Q 1460,840 2080,795 L 2080,1750 L -120,1750 Z', fill: '#64748b', stroke: INK, 'stroke-width': 6.5 }, bgLayer);
    mk('path', { d: 'M -120,825 Q 480,780 960,810 Q 1460,840 2080,795 L 2080,860 Q 1460,895 960,870 Q 480,842 -120,875 Z', fill: '#22c55e', stroke: INK, 'stroke-width': 5 }, bgLayer);
    drawInkedBush(fgLayer, 110, 990, 140, 75, '#14532d', false);
    drawInkedBush(fgLayer, 1810, 990, 140, 75, '#14532d', false);

  } else if (envName === 'storm_flood_ink') {
    mk('rect', { x: -200, y: -650, width: 2320, height: 2450, fill: 'url(#vv-grad-night)' }, bgLayer);
    drawStars(bgLayer, 90, 420);
    // Jagged hand-inked branching lightning bolt!
    const bolt = mk('g', { opacity: 0 }, bgLayer);
    mk('path', { d: 'M 1450,-20 L 1360,210 L 1445,235 L 1280,540 M 1360,210 L 1230,335', fill: 'none', stroke: '#7dd3fc', 'stroke-width': 20, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0.55 }, bolt);
    mk('path', { d: 'M 1450,-20 L 1360,210 L 1445,235 L 1280,540 M 1360,210 L 1230,335', fill: 'none', stroke: '#ffffff', 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, bolt);
    animated.lightning = bolt;

    const rain = mk('g', {stroke:'#b3edff','stroke-width':3,'stroke-linecap':'round'},bgLayer);
    // Repeated, slanted strips match exactly across the periodic wrap.
    for (let i=0;i<12;i++) for (let j=-6;j<15;j++) {
      const y = (i*53)%160 + j*160, x = (i*437)%2400 - 230 - j*60;
      mk('path',{d:'M'+x+' '+y+'l-23 61'},rain);
    }
    animated.rain=rain;
    // Left: Organic hand-inked layered Tản Viên Mountain Peaks with pine tree ridges!
    mk('path', { d: 'M -160,1200 Q -60,520 120,420 Q 260,340 420,460 Q 560,260 720,370 Q 860,460 1040,780 L 1040,1200 Z', fill: '#1b4332', stroke: INK, 'stroke-width': 7, 'stroke-linejoin': 'round' }, bgLayer);
    mk('path', { d: 'M -160,1200 Q 80,580 310,500 Q 520,420 760,640 Q 900,740 1020,860 L 1020,1200 Z', fill: '#2d6a4f', stroke: INK, 'stroke-width': 6, 'stroke-linejoin': 'round' }, bgLayer);
    drawInkedBush(bgLayer, 140, 790, 150, 74, '#14532d', false);
    drawInkedBush(bgLayer, 740, 810, 125, 62, '#14532d', false);
    mk('path', { d: 'M -160,830 Q 320,800 840,835 L 980,1750 L -160,1750 Z', fill: '#475569', stroke: INK, 'stroke-width': 6.5 }, bgLayer);

    // Optional Forged Iron Net (Lưới sắt sông Từ Liêm!) drawn in crisp comic ink!
    if (opts.ironNet) {
      const ng = mk('g', {}, bgLayer);
      for (const px of [840, 1020, 1200, 1380]) {
        mk('rect', { x: px - 12, y: 540, width: 24, height: 340, rx: 6, fill: '#334155', stroke: INK, 'stroke-width': 5 }, ng);
        mk('circle', { cx: px, cy: 536, r: 16, fill: '#facc15', stroke: INK, 'stroke-width': 4.5 }, ng);
      }
      for (let y = 590; y <= 810; y += 44) mk('line', { x1: 840, y1: y, x2: 1380, y2: y, stroke: '#cbd5e1', 'stroke-width': 6 }, ng);
      for (let x = 876; x <= 1350; x += 48) mk('line', { x1: x, y1: 580, x2: x, y2: 830, stroke: '#94a3b8', 'stroke-width': 5 }, ng);
    }

    const ledge=mk('g',{},bgLayer);
    mk('path',{d:'M-110 836Q283 771 833 837L784 1590H-89Z',fill:'#4f695b',stroke:INK,'stroke-width':7},ledge);
    mk('path',{d:'M-113 843Q353 732 835 834L833 877Q428 789 -131 891Z',fill:'#86bd47',stroke:INK,'stroke-width':6},ledge);
    for (let i=0;i<8;i++) mk('path',{d:'M'+(84+96*i)+' 888l-25 66 31 47',fill:'none',stroke:'#374a45','stroke-width':6},ledge);
    animated.ledge=ledge;
    // Right: Organic curling tsunami waves sweeping smoothly across (no hard chopped vertical box!)
    const w1 = mk('path', { d: 'M 720,920 Q 860,640 1120,660 Q 1340,540 1620,640 Q 1860,540 2180,680 L 2180,1750 L 680,1750 Z', fill: '#0369a1', stroke: INK, 'stroke-width': 6.5, 'stroke-linejoin': 'round' }, bgLayer);
    const w2 = mk('path', { d: 'M 560,980 Q 860,760 1160,820 Q 1460,690 1760,800 Q 1980,730 2180,820 L 2180,1750 L 520,1750 Z', fill: '#0284c7', stroke: INK, 'stroke-width': 6.5, 'stroke-linejoin': 'round' }, fgLayer);
    const w3 = mk('path', { d: 'M 280,1080 Q 740,890 1240,960 Q 1620,860 2180,950 L 2180,1750 L 260,1750 Z', fill: '#0c4a6e', stroke: '#bae6fd', 'stroke-width': 6.5, 'stroke-linejoin': 'round' }, fgLayer);
    for (let j=0; j<26; j++) {
      const x = 665 + (j*227)%1400, y = 1030 + j%7*78;
      const foam=mk('path',{d:`M${x} ${y}q23 9 44 0t43 0`,fill:'none',stroke:'#77d7e8','stroke-width':5,opacity:.63,'stroke-linecap':'round'},fgLayer);
      animated.waves.push({node:foam,phase:j*.48});
    }
    animated.waves.push({ node: w1, phase: 0 }, { node: w2, phase: 1.5 }, { node: w3, phase: 3.0 });

  } else if (envName === 'night_garden_ink') {
    // 100% Authentic @VuiVe step_24 starry night brick-wall rose garden!
    mk('rect', { x: -200, y: -650, width: 2320, height: 2450, fill: 'url(#vv-grad-night)' }, bgLayer);
    drawStars(bgLayer, 120, 420);
    // Hand-inked grey-blue brick wall across mid-ground
    mk('rect', { x: -40, y: 265, width: 2000, height: 325, fill: '#4e677a', stroke: INK, 'stroke-width': 6 }, bgLayer);
    for (let row = 0; row < 7; row++) {
      const y = 265 + row * 46;
      mk('line', { x1: -40, y1: y, x2: 1960, y2: y, stroke: INK, 'stroke-width': 4 }, bgLayer);
      const off = (row % 2) * 58;
      for (let x = -40 + off; x < 1960; x += 116) {
        mk('line', { x1: x, y1: y, x2: x, y2: y + 46, stroke: INK, 'stroke-width': 4 }, bgLayer);
      }
    }
    mk('rect', { x: -40, y: 585, width: 2000, height: 1180, fill: '#335263', stroke: INK, 'stroke-width': 6 }, bgLayer);
    // Dark winter trees + flowering rose bushes + stepping stones!
    for (const tx of [180, 620, 1080]) {
      mk('path', { d: `M ${tx},640 L ${tx - 14},380 L ${tx - 78},200 M ${tx - 14},380 L ${tx + 46},170 M ${tx + 12},640 L ${tx + 18},360 L ${tx + 92},230`, fill: 'none', stroke: '#2c3d4f', 'stroke-width': 22, 'stroke-linecap': 'round' }, bgLayer);
      mk('path', { d: `M ${tx},640 L ${tx - 14},380 L ${tx - 78},200 M ${tx - 14},380 L ${tx + 46},170`, fill: 'none', stroke: INK, 'stroke-width': 6, 'stroke-linecap': 'round' }, bgLayer);
    }
    for (let bx = 120; bx <= 1840; bx += 290) drawInkedBush(bgLayer, bx, 585, 165, 76, '#14443f', true);
    for (const [sx, sy, rx] of [[990, 660, 56], [920, 760, 64], [1020, 860, 52]]) {
      mk('ellipse', { cx: sx, cy: sy, rx, ry: rx * 0.34, fill: '#64748b', stroke: INK, 'stroke-width': 5 }, bgLayer);
    }

  } else {
    // wood_interior_ink — 100% Authentic @VuiVe step_30 Rapunzel tower wooden room!
    mk('rect', { x: -200, y: -650, width: 2320, height: 2450, fill: '#cbb18b' }, bgLayer);
    // Arched stone window showing blue sky
    mk('path', { d: 'M 630,365 Q 630,40 960,40 Q 1290,40 1290,365 Z', fill: '#a89272', stroke: INK, 'stroke-width': 6 }, bgLayer);
    mk('path', { d: 'M 710,340 Q 710,95 960,95 Q 1210,95 1210,340 Z', fill: '#6c92b8', stroke: INK, 'stroke-width': 6 }, bgLayer);
    mk('rect', { x: 585, y: 345, width: 750, height: 34, rx: 6, fill: '#7c5234', stroke: INK, 'stroke-width': 6 }, bgLayer);
    // Stone base molding + angled perspective wooden floorboards!
    mk('rect', { x: -40, y: 545, width: 2000, height: 170, fill: '#a6967a', stroke: INK, 'stroke-width': 6 }, bgLayer);
    mk('rect', { x: -40, y: 710, width: 2000, height: 1050, fill: '#94623d', stroke: INK, 'stroke-width': 6 }, bgLayer);
    for (let x = -200; x <= 2120; x += 210) {
      mk('line', { x1: x, y1: 710, x2: 960 + (x - 960) * 1.48, y2: 1180, stroke: INK, 'stroke-width': 5 }, bgLayer);
    }
    // Tall foreground wood posts
    for (const px of [240, 1660]) {
      mk('rect', { x: px, y: -20, width: 110, height: 745, fill: '#7c4c2c', stroke: INK, 'stroke-width': 6.5 }, bgLayer);
      mk('line', { x1: px + 36, y1: 40, x2: px + 36, y2: 680, stroke: INK, 'stroke-width': 3.5, opacity: 0.45 }, bgLayer);
    }
  }

  return {
    update(t) {
      for (const c of animated.clouds) {
        const x = ((c.x0 + t * c.spd + 220) % 2360) - 220;
        c.node.setAttribute('transform', `translate(${x.toFixed(1)}, ${c.y0})`);
      }
      for (const w of animated.waves) {
        const dx = Math.sin(t * 2.1 + w.phase) * 26;
        const dy = Math.cos(t * 1.8 + w.phase) * 8 - (event('flood')?.height ?? 140)*progress('flood',t);
        w.node.setAttribute('transform', `translate(${dx.toFixed(1)}, ${dy.toFixed(1)})`);
      }
      for (const l of animated.leaves) {
        const y = ((l.y0 + t * l.spd) % 980) + 40;
        const x = l.x0 + Math.sin(t * 2.4 + l.ph) * 48;
        l.node.setAttribute('cx', x.toFixed(1));
        l.node.setAttribute('cy', y.toFixed(1));
      }
      for (const f of animated.flames) {
        const sc = 0.92 + Math.sin(t * 14 + f.x) * 0.10;
        f.node.setAttribute('transform', `translate(${f.x}, ${f.y}) scale(${sc.toFixed(3)}, ${(1 / sc).toFixed(3)})`);
      }
      if (animated.lightning) {
        animated.ledge.setAttribute('transform','translate(0,'+(-(event('lift')?.height ?? 175)*progress('lift',t))+')');
        animated.rain.setAttribute('transform','translate('+(-60*((t/.24)%1))+','+(160*((t/.24)%1))+')');
        animated.rain.setAttribute('opacity',event('rain') ? .46*progress('rain',t) : .23);
        const cyc = event('rain') ? t-event('rain').t+1.22 : 0;
        const on = (cyc > 1.2 && cyc < 1.34) || (cyc > 1.40 && cyc < 1.48);
        animated.lightning.setAttribute('opacity', on ? '1' : '0');
      }
      if (animated.photoBg && animated.photoBg.kb) {
        const u = Math.max(0, Math.min(1, (t - animated.photoBg.t0) / Math.max(0.5, animated.photoBg.dur)));
        const sc = 1.0 + u * 0.065;
        if (animated.photoBg.localCard) {
          animated.photoBg.node.setAttribute('transform', `scale(${sc.toFixed(4)})`);
        } else {
          const panX = (u - 0.5) * -28;
          animated.photoBg.node.setAttribute('transform', `translate(${(960 + panX).toFixed(1)}, 540) scale(${sc.toFixed(4)})`);
        }
      }
    },
  };
}

let _photoClipSeq = 0;

/** Mount a Hand-Inked @VuiVe Comic Overlay / Prop (Thought Bubble, Speech Bubble, 3 Sacred Gifts, Serpent, Real Photo Card!) */
export function mountVuiVeProp(parent, cfg) {
  const g = mk('g', { opacity: 0 }, parent);
  const { type = 'thought_bubble', x = 560, y = 340, scale = 1.0 } = cfg;
  const inner = mk('g', {}, g);
  let kbImg = null;

  if (type === 'medallion') {
    mk('circle',{r:113,fill:'#fffcdf',stroke:INK,'stroke-width':7},inner);
    mk('circle',{r:101,fill:'none',stroke:'#f4b532','stroke-width':6},inner);
    drawComicIcon(inner,cfg.icon,0,-4,1.08);
    const label=mk('text',{x:0,y:150,'text-anchor':'middle',fill:'#fff5ae',stroke:INK,
      'stroke-width':9,'paint-order':'stroke','font-weight':900},inner);
    label.textContent=cfg.text;
    fitSingleLine(label,268,34);
  } else if (type === 'disclaimer_card') {
    // Clean Respectful Disclaimer & Warning Card (e.g., cultural heritage sourcing & legal/folk-religion notice!)
    const w = cfg.width || 920;
    const h = cfg.height || 440;
    const lines = cfg.lines || [];
    mk('rect', { x: -w / 2 + 10, y: -h / 2 + 12, width: w, height: h, rx: 24, fill: '#000000', opacity: 0.16 }, inner);
    mk('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 24, fill: '#fffbeb', stroke: INK, 'stroke-width': 7 }, inner);
    mk('rect', { x: -w / 2, y: -h / 2, width: w, height: 82, rx: 20, fill: '#f59e0b', stroke: INK, 'stroke-width': 6 }, inner);
    const hdr = mk('text', {
      x: 0, y: -h / 2 + 54, 'text-anchor': 'middle', fill: '#ffffff', stroke: INK, 'stroke-width': 8, 'paint-order': 'stroke',
      'font-size': 34, 'font-weight': 900, 'font-family': 'Be Vietnam Pro, Mali, Segoe UI',
    }, inner);
    hdr.textContent = cfg.heading || '⚠️ LƯU Ý & NGUỒN TƯ LIỆU';
    fitSingleLine(hdr, w - 48, 34, 20);
    lines.forEach((ln, idx) => {
      const tx = mk('text', {
        x: -w / 2 + 40, y: -h / 2 + 136 + idx * 54, fill: INK,
        'font-size': cfg.font_size || 27, 'font-weight': 700, 'font-family': 'Be Vietnam Pro, Mali, Segoe UI',
      }, inner);
      tx.textContent = ln;
      fitSingleLine(tx, w - 76, cfg.font_size || 27, 16);
    });

  } else if (type === 'info_card') {
    const w = cfg.width || 560;
    const h = cfg.height || 260;
    const lines = cfg.lines || [];
    mk('rect', { x: -w / 2 + 8, y: -h / 2 + 10, width: w, height: h, rx: 20, fill: '#000000', opacity: 0.18 }, inner);
    mk('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 20, fill: '#f0f9ff', stroke: INK, 'stroke-width': 6 }, inner);
    mk('rect', { x: -w / 2, y: -h / 2, width: w, height: 64, rx: 16, fill: '#0284c7', stroke: INK, 'stroke-width': 5.5 }, inner);
    const hdr = mk('text', {
      x: 0, y: -h / 2 + 43, 'text-anchor': 'middle', fill: '#ffffff',
      'font-size': 28, 'font-weight': 800, 'font-family': 'Be Vietnam Pro, Mali, Segoe UI',
    }, inner);
    hdr.textContent = cfg.heading || 'HỒ SƠ DI SẢN';
    fitSingleLine(hdr, w - 44, 28, 17);
    lines.forEach((ln, idx) => {
      const tx = mk('text', {
        x: -w / 2 + 28, y: -h / 2 + 108 + idx * 44, fill: INK,
        'font-size': 24, 'font-weight': 700, 'font-family': 'Be Vietnam Pro, Mali, Segoe UI',
      }, inner);
      tx.textContent = ln;
      fitSingleLine(tx, w - 56, 24, 15);
    });

  } else if (type === 'photo_card') {
    // Pop-In Real-World Photograph Card with DOM AUTO-WRAPPED & AUTO-FITTED Caption (ZERO overflow EVER!)
    const w = cfg.width || 560;
    const h = cfg.height || 360;
    const frame = cfg.frame || 'comic_border';
    const pad = frame === 'polaroid' ? 18 : 12;
    let botPad = cfg.caption ? (frame === 'polaroid' ? 78 : 66) : pad;
    const angle = cfg.angle ?? -2.2;
    const rotG = mk('g', { transform: `rotate(${angle})` }, inner);

    const shadowRect = mk('rect', {
      x: -w / 2 - pad + 10, y: -h / 2 - pad + 12,
      width: w + pad * 2, height: h + pad + botPad, rx: frame === 'polaroid' ? 8 : 18,
      fill: '#000000', opacity: 0.22,
    }, rotG);
    const cardRect = mk('rect', {
      x: -w / 2 - pad, y: -h / 2 - pad,
      width: w + pad * 2, height: h + pad + botPad, rx: frame === 'polaroid' ? 8 : 18,
      fill: '#ffffff', stroke: INK, 'stroke-width': 6.5, 'stroke-linejoin': 'round',
    }, rotG);

    const clipId = `vv-pclip-${++_photoClipSeq}`;
    const cp = mk('clipPath', { id: clipId }, rotG);
    mk('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: frame === 'polaroid' ? 3 : 10 }, cp);

    const photoClipG = mk('g', { 'clip-path': `url(#${clipId})` }, rotG);
    mk('rect', { x: -w / 2, y: -h / 2, width: w, height: h, fill: '#e2e8f0' }, photoClipG);
    kbImg = mk('g', {}, photoClipG);
    const photoUrl = cfg.resolved_src || cfg.src || '';
    const im = mk('image', {
      x: -w / 2, y: -h / 2, width: w, height: h,
      preserveAspectRatio: 'xMidYMid slice',
      href: photoUrl,
    }, kbImg);
    im.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', photoUrl);
    if (cfg.mono) im.setAttribute('filter', 'url(#vv-photo-mono)');

    mk('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: frame === 'polaroid' ? 3 : 10, fill: 'none', stroke: INK, 'stroke-width': 3.5 }, rotG);

    if (frame === 'tape') {
      mk('rect', { x: -w / 2 - 26, y: -h / 2 - 22, width: 92, height: 28, rx: 4, fill: '#fde68a', opacity: 0.85, stroke: INK, 'stroke-width': 3.5, transform: `rotate(-28, ${-w / 2 + 20}, ${-h / 2 - 8})` }, rotG);
      mk('rect', { x: w / 2 - 66, y: -h / 2 - 22, width: 92, height: 28, rx: 4, fill: '#fde68a', opacity: 0.85, stroke: INK, 'stroke-width': 3.5, transform: `rotate(28, ${w / 2 - 20}, ${-h / 2 - 8})` }, rotG);
    }

    if (cfg.highlight_circle) {
      const hc = cfg.highlight_circle;
      mk('ellipse', {
        cx: hc.x ?? 0, cy: hc.y ?? 0, rx: hc.rx ?? hc.r ?? 78, ry: hc.ry ?? hc.r ?? 64,
        fill: 'none', stroke: '#ef4444', 'stroke-width': 7.5, 'stroke-linecap': 'round',
        transform: `rotate(-10, ${hc.x ?? 0}, ${hc.y ?? 0})`,
      }, rotG);
    }

    if (cfg.caption) {
      const capRes = wrapCenteredSvgText(rotG, cfg.caption, 0, h / 2 + 44, w - 18, cfg.caption_size || 23, 2, { 'font-weight': 700 });
      if (capRes.lines > 1) {
        botPad = Math.max(botPad, Math.ceil(capRes.totalH + 38));
        shadowRect.setAttribute('height', String(h + pad + botPad));
        cardRect.setAttribute('height', String(h + pad + botPad));
        // Re-center 2-line caption cleanly in expanded bottom border!
        rotG.removeChild(capRes.node);
        wrapCenteredSvgText(rotG, cfg.caption, 0, h / 2 + botPad * 0.56, w - 18, capRes.fontSize, 2, { 'font-weight': 700 });
      }
    }

  } else if (type === 'thought_bubble') {
    const tailDir = cfg.tail_dir ?? 1;
    mk('circle', { cx: tailDir * 145, cy: 132, r: 24, fill: '#ffffff', stroke: INK, 'stroke-width': 6 }, inner);
    mk('circle', { cx: tailDir * 188, cy: 162, r: 15, fill: '#ffffff', stroke: INK, 'stroke-width': 5.5 }, inner);
    mk('circle', { cx: tailDir * 218, cy: 180, r: 9,  fill: '#ffffff', stroke: INK, 'stroke-width': 4.5 }, inner);
    mk('path', {
      d: 'M -130,36 Q -168,18 -154,-24 Q -172,-78 -114,-96 Q -82,-142 -12,-132 Q 52,-154 96,-106 Q 158,-96 154,-36 Q 178,18 134,54 Q 114,104 42,96 Q -14,122 -72,94 Q -138,98 -130,36 Z',
      fill: '#ffffff', stroke: INK, 'stroke-width': 7.5, 'stroke-linejoin': 'round',
    }, inner);
    if (cfg.icon) drawComicIcon(inner, cfg.icon, 0, cfg.text ? -48 : -10, cfg.text ? 0.74 : 1.15);
    if (cfg.text) {
      wrapCenteredSvgText(inner, cfg.text, 0, cfg.icon ? 50 : 8, 240, 23, 2, { 'font-weight': 800 });
    }
  } else if (type === 'speech_bubble') {
    // Auto-sized & auto-wrapped comic speech bubble (ZERO overflow!)
    const maxInnerW = (cfg.width || 460) - 56;
    const tmpG = mk('g', {}, inner);
    const res = wrapCenteredSvgText(tmpG, cfg.text || '', 0, 8, maxInnerW, cfg.font_size || 27, 3, { 'font-weight': 800 });
    const w = Math.max(220, Math.ceil(res.maxLineW + 64));
    const h = Math.max(84, Math.ceil(res.totalH + 42));
    const tailDir = cfg.tail_dir ?? 1;
    const bgRect = mk('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 30, fill: '#ffffff', stroke: INK, 'stroke-width': 6 }, inner);
    const tail = mk('polygon', {
      points: `${tailDir * 24},${h / 2 - 4} ${tailDir * 68},${h / 2 + 38} ${tailDir * 2},${h / 2 - 4}`,
      fill: '#ffffff', stroke: INK, 'stroke-width': 5.5, 'stroke-linejoin': 'round',
    }, inner);
    const seam = mk('rect', { x: tailDir > 0 ? 1 : -27, y: h / 2 - 10, width: 26, height: 15, fill: '#ffffff' }, inner);
    inner.insertBefore(bgRect, tmpG);
    inner.insertBefore(tail, tmpG);
    inner.insertBefore(seam, tmpG);

  } else if (type === 'impact_star') {
    // Dynamic comic clash starburst ("CHOANG!", "BÙM!", "RẦM!")
    const pts = [];
    const n = 14;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const r = i % 2 === 0 ? 132 : 76;
      pts.push(`${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`);
    }
    mk('polygon', { points: pts.join(' '), fill: cfg.color || '#facc15', stroke: INK, 'stroke-width': 7, 'stroke-linejoin': 'round' }, inner);
    const tx = mk('text', {
      x: 0, y: 16, 'text-anchor': 'middle', fill: '#ef4444', stroke: INK, 'stroke-width': 8, 'paint-order': 'stroke',
      'font-size': 46, 'font-weight': 900, 'font-family': 'Mali, Be Vietnam Pro, sans-serif',
      transform: 'rotate(-8)',
    }, inner);
    tx.textContent = cfg.text || 'CHOANG!';
    fitSingleLine(tx, 170, 46, 26);

  } else if (type === 'speed_lines') {
    // Dynamic anime/comic radial action speed lines behind battle scenes!
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2;
      const r1 = 420 + (i % 3) * 70;
      const r2 = 1280;
      mk('line', {
        x1: (Math.cos(a) * r1).toFixed(1), y1: (Math.sin(a) * r1).toFixed(1),
        x2: (Math.cos(a) * r2).toFixed(1), y2: (Math.sin(a) * r2).toFixed(1),
        stroke: cfg.color || '#ffffff', 'stroke-width': (i % 2 === 0 ? 6 : 3), opacity: 0.42, 'stroke-linecap': 'round',
      }, inner);
    }

  } else if (type === 'heart_pop') {
    // Cute floating comic hearts for romance/meeting beats!
    for (const [hx, hy, hs] of [[-52, -24, 0.9], [0, -68, 1.15], [56, -20, 0.85]]) {
      const hg = mk('g', { transform: `translate(${hx}, ${hy}) scale(${hs})` }, inner);
      mk('path', {
        d: 'M 0,24 C -36,-2 -44,-34 -18,-38 C -4,-40 0,-22 0,-22 C 0,-22 4,-40 18,-38 C 44,-34 36,-2 0,24 Z',
        fill: '#fb7185', stroke: INK, 'stroke-width': 5, 'stroke-linejoin': 'round',
      }, hg);
    }

  } else if (type === 'comic_banner') {
    // Quick beat transition stamp ("SÁNG HÔM SAU...", "TRẬN ĐẠI CHIẾN!")
    const tmpG = mk('g', {}, inner);
    const tx = mk('text', {
      x: 0, y: 12, 'text-anchor': 'middle', fill: '#ffffff',
      'font-size': 34, 'font-weight': 900, 'font-family': 'Mali, Be Vietnam Pro, sans-serif',
    }, tmpG);
    tx.textContent = cfg.text || 'SÁNG HÔM SAU...';
    fitSingleLine(tx, 580, 34, 22);
    let tw = 340;
    try { tw = tx.getComputedTextLength(); } catch (_) {}
    const bw = Math.ceil(tw + 64);
    const box = mk('rect', { x: -bw / 2, y: -36, width: bw, height: 74, rx: 18, fill: cfg.color || '#f97316', stroke: INK, 'stroke-width': 6 }, inner);
    inner.insertBefore(box, tmpG);
  } else if (type === 'wedding_gifts_comic') {
    // 3 hand-inked comic medallions + crisp labels: Voi 9 ngà, Gà 9 cựa, Ngựa 9 hồng mao!
    const list = [['elephant_9', -275, 'Voi 9 ngà'], ['rooster_9', 0, 'Gà 9 cựa'], ['horse_9', 275, 'Ngựa 9 hồng mao']];
    list.forEach(([ic, ox, lbl]) => {
      mk('circle', { cx: ox, cy: 0, r: 108, fill: '#fffbeb', stroke: INK, 'stroke-width': 7 }, inner);
      mk('circle', { cx: ox, cy: 0, r: 96, fill: 'none', stroke: '#facc15', 'stroke-width': 5 }, inner);
      drawComicIcon(inner, ic, ox, -4, 0.94);
      const tLbl = mk('text', {
        x: ox, y: 146, 'text-anchor': 'middle', fill: '#fef08a', stroke: INK, 'stroke-width': 9, 'paint-order': 'stroke',
        'font-size': 30, 'font-weight': 800, 'font-family': 'Mali, Be Vietnam Pro, Segoe UI',
      }, inner);
      tLbl.textContent = lbl;
    });
  } else if (type === 'youtube_bio_cta') {
    // High-Conversion TikTok -> YouTube Bio Funnel CTA Card (Zero-Overflow Auto-Fit!)
    const w = cfg.width || 780;
    const h = cfg.height || 230;
    mk('rect', { x: -w / 2 + 10, y: -h / 2 + 12, width: w, height: h, rx: 28, fill: '#000000', opacity: 0.22 }, inner);
    mk('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 28, fill: '#fffbeb', stroke: INK, 'stroke-width': 7 }, inner);
    mk('rect', { x: -w / 2, y: -h / 2, width: w, height: 76, rx: 24, fill: '#ef4444', stroke: INK, 'stroke-width': 6 }, inner);
    // Crisp YouTube red/white play icon
    const yg = mk('g', { transform: `translate(${-w / 2 + 56}, ${-h / 2 + 38})` }, inner);
    mk('rect', { x: -28, y: -19, width: 56, height: 38, rx: 10, fill: '#ffffff', stroke: INK, 'stroke-width': 4 }, yg);
    mk('polygon', { points: '-8,-10 14,0 -8,10', fill: '#ef4444' }, yg);
    const hdr = mk('text', {
      x: 24, y: -h / 2 + 50, 'text-anchor': 'middle', fill: '#ffffff', stroke: INK, 'stroke-width': 7, 'paint-order': 'stroke',
      'font-size': 32, 'font-weight': 900, 'font-family': 'Be Vietnam Pro, Mali, Segoe UI',
    }, inner);
    hdr.textContent = cfg.heading || 'XEM BẢN FULL 1 TIẾNG TRÊN YOUTUBE';
    fitSingleLine(hdr, w - 130, 32, 18);
    const l1 = mk('text', {
      x: 0, y: 20, 'text-anchor': 'middle', fill: INK,
      'font-size': 30, 'font-weight': 800, 'font-family': 'Be Vietnam Pro, Mali, Segoe UI',
    }, inner);
    l1.textContent = cfg.line1 || 'Trọn bộ 17 chương Bắc – Trung – Nam!';
    fitSingleLine(l1, w - 60, 30, 18);
    const l2 = mk('text', {
      x: 0, y: 74, 'text-anchor': 'middle', fill: '#dc2626',
      'font-size': 28, 'font-weight': 900, 'font-family': 'Be Vietnam Pro, Mali, Segoe UI',
    }, inner);
    l2.textContent = cfg.line2 || '👆 Bấm link YouTube ngay trên BIO Hây Hô nhé!';
    fitSingleLine(l2, w - 60, 28, 17);

  } else if (type === 'white_serpent_comic') {
    drawComicIcon(inner, 'serpent', 0, 0, 1.85);
  } else {
    drawComicIcon(inner, type, 0, 0, 1.35);
  }

  return {
    update(t, tShow, tHide) {
      if (t < tShow || t > tHide) { g.setAttribute('opacity', '0'); return; }
      const u = Math.min(1, (t - tShow) / 0.28);
      const pop = 1 + 2.0 * Math.pow(u - 1, 3) + 1.0 * Math.pow(u - 1, 2);
      const bob = type === 'photo_card' ? Math.sin((t - tShow) * 1.9) * 3 : Math.sin((t - tShow) * 3.2) * 5;
      g.setAttribute('opacity', Math.min(1, u * 3).toFixed(3));
      g.setAttribute('transform', `translate(${x}, ${(y + bob).toFixed(1)}) scale(${(scale * (0.72 + 0.28 * pop)).toFixed(3)})`);
      if (kbImg && cfg.ken_burns !== false) {
        const dur = Math.max(0.5, tHide - tShow);
        const ku = Math.max(0, Math.min(1, (t - tShow) / dur));
        kbImg.setAttribute('transform', `scale(${(1.0 + ku * 0.065).toFixed(4)})`);
      }
    },
  };
}
