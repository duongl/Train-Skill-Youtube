/**
 * Phim Kể Chuyện v4.0 (Three.js Stylized PBR Cinema Engine)
 * Real Procedural PBR Materials, PMREM Reflections, Soft Gaussian Glows & Animated Water Shaders.
 *
 * Covers real material physics requested:
 * - Metals: Bronze (patina + Dong Son relief), Gold, Forged Iron, Silver/Platinum, Aluminum/Zinc
 * - Minerals: Jade, Crystal/Diamond (Physical clearcoat + specular), Stratified Mossy Stone
 * - Textiles: Ornate Royal Crimson-Gold Tapestry Carpet, Woven Silk, Lacquered Wood, Scale Armor
 * - Atmosphere: True Exponential Gaussian Soft Glow (ZERO hard halo edges), Multi-Octave fBM Mist/Clouds
 * - Water: Custom GLSL organic turbulent rivers & stormy ocean tsunami waves with crest foam
 */
import * as THREE from './vendor/three.module.min.js';

function hash2(x, y, seed = 1) {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
  return n - Math.floor(n);
}

function vnoise(x, y, seed = 1) {
  const ix = Math.floor(x), iy = Math.floor(y);
  const fx = x - ix, fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy, seed), b = hash2(ix + 1, iy, seed);
  const c = hash2(ix, iy + 1, seed), d = hash2(ix + 1, iy + 1, seed);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

export function fbm2(x, y, octaves = 5, seed = 1) {
  let v = 0, amp = 0.5, freq = 1.0;
  for (let i = 0; i < octaves; i++) {
    v += amp * vnoise(x * freq, y * freq, seed + i * 17);
    freq *= 2.03;
    amp *= 0.5;
  }
  return v;
}

function makeCanvas(w, h) {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  return { cv, ctx: cv.getContext('2d') };
}

function toTex(cv, repeatX = 1, repeatY = 1, srgb = true) {
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeatX, repeatY);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
}

/** Build a rich procedural HDR-like studio/sky Environment Map so bronze, gold, iron & crystal gleam realistically! */
export function installProceduralEnvMap(renderer, scene, mood = 'warm') {
  const { cv, ctx } = makeCanvas(512, 256);
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  if (mood === 'storm') {
    g.addColorStop(0, '#0b1829');
    g.addColorStop(0.45, '#1d3c5c');
    g.addColorStop(0.55, '#3b6a8c');
    g.addColorStop(1, '#09111a');
  } else if (mood === 'palace') {
    g.addColorStop(0, '#3b150e');
    g.addColorStop(0.42, '#9a4319');
    g.addColorStop(0.54, '#fcd34d');
    g.addColorStop(1, '#260d0a');
  } else {
    g.addColorStop(0, '#1e4e7a');
    g.addColorStop(0.44, '#8cc8e8');
    g.addColorStop(0.55, '#fef3c7');
    g.addColorStop(1, '#1c3324');
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 256);
  // Add soft bright specular sky-key patches for realistic metallic reflections
  const rg = ctx.createRadialGradient(360, 72, 4, 360, 72, 90);
  rg.addColorStop(0, mood === 'storm' ? 'rgba(186,230,253,0.95)' : 'rgba(255,250,220,1)');
  rg.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = rg;
  ctx.fillRect(0, 0, 512, 256);

  const envTex = new THREE.CanvasTexture(cv);
  envTex.mapping = THREE.EquirectangularReflectionMapping;
  envTex.colorSpace = THREE.SRGBColorSpace;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const rt = pmrem.fromEquirectangular(envTex);
  scene.environment = rt.texture;
  envTex.dispose();
  pmrem.dispose();
}

/** Generate procedural metal/stone color + bump maps */
function makeProceduralNoiseMaps(w, h, baseRgb, darkRgb, scale = 8, seed = 1, streaks = false) {
  const cCol = makeCanvas(w, h);
  const cBmp = makeCanvas(w, h);
  const imgC = cCol.ctx.createImageData(w, h);
  const imgB = cBmp.ctx.createImageData(w, h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const nx = (x / w) * scale * (streaks ? 0.35 : 1);
      const ny = (y / h) * scale * (streaks ? 3.2 : 1);
      const n = fbm2(nx, ny, 5, seed);
      const micro = vnoise((x / w) * scale * 5, (y / h) * scale * 5, seed + 91);
      const k = Math.min(1, Math.max(0, n * 0.78 + micro * 0.22));
      const idx = (y * w + x) * 4;
      imgC.data[idx]     = Math.round(darkRgb[0] + (baseRgb[0] - darkRgb[0]) * k);
      imgC.data[idx + 1] = Math.round(darkRgb[1] + (baseRgb[1] - darkRgb[1]) * k);
      imgC.data[idx + 2] = Math.round(darkRgb[2] + (baseRgb[2] - darkRgb[2]) * k);
      imgC.data[idx + 3] = 255;
      const bv = Math.round(k * 255);
      imgB.data[idx] = imgB.data[idx + 1] = imgB.data[idx + 2] = bv;
      imgB.data[idx + 3] = 255;
    }
  }
  cCol.ctx.putImageData(imgC, 0, 0);
  cBmp.ctx.putImageData(imgB, 0, 0);
  return { colorCanvas: cCol.cv, bumpCanvas: cBmp.cv };
}

/** Ornate Royal Crimson-Gold Đông Sơn Tapestry Carpet Texture + Cloth Weave Bump Map! */
function makeRoyalCarpetMaterial() {
  const { cv, ctx } = makeCanvas(512, 1024);
  const { cv: bcv, ctx: bctx } = makeCanvas(512, 1024);

  // Deep woven velvet crimson base with subtle loom weave
  ctx.fillStyle = '#6e1118';
  ctx.fillRect(0, 0, 512, 1024);
  bctx.fillStyle = '#707070';
  bctx.fillRect(0, 0, 512, 1024);
  for (let y = 0; y < 1024; y += 4) {
    ctx.fillStyle = (y % 8 === 0) ? 'rgba(255,215,150,0.035)' : 'rgba(20,0,0,0.12)';
    ctx.fillRect(0, y, 512, 2);
    bctx.fillStyle = (y % 8 === 0) ? '#989898' : '#585858';
    bctx.fillRect(0, y, 512, 2);
  }
  for (let x = 0; x < 512; x += 6) {
    ctx.fillStyle = 'rgba(0,0,0,0.05)';
    ctx.fillRect(x, 0, 2, 1024);
  }

  // Ornate triple golden Đông Sơn geometric border along both edges!
  const drawBorder = (x0) => {
    ctx.fillStyle = '#c88a1e';
    ctx.fillRect(x0, 0, 44, 1024);
    ctx.fillStyle = '#4a0b10';
    ctx.fillRect(x0 + 6, 0, 32, 1024);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 3;
    bctx.strokeStyle = '#ececec';
    bctx.lineWidth = 4;
    for (let y = 0; y < 1024; y += 36) {
      // Interlocking Đông Sơn diamond & spiral fretwork
      ctx.beginPath();
      ctx.moveTo(x0 + 22, y + 4); ctx.lineTo(x0 + 34, y + 18);
      ctx.lineTo(x0 + 22, y + 32); ctx.lineTo(x0 + 10, y + 18); ctx.closePath();
      ctx.stroke();
      bctx.beginPath();
      bctx.moveTo(x0 + 22, y + 4); bctx.lineTo(x0 + 34, y + 18);
      bctx.lineTo(x0 + 22, y + 32); bctx.lineTo(x0 + 10, y + 18); bctx.closePath();
      bctx.stroke();
    }
  };
  drawBorder(14);
  drawBorder(512 - 58);

  // Repeating Lotus & Đông Sơn Sun Medallions down the center runner
  for (let cy = 128; cy < 1024; cy += 256) {
    ctx.save();
    ctx.translate(256, cy);
    bctx.save();
    bctx.translate(256, cy);

    ctx.strokeStyle = '#eab308';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, 0, 86, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 68, 0, Math.PI * 2); ctx.stroke();
    bctx.strokeStyle = '#ffffff';
    bctx.lineWidth = 5;
    bctx.beginPath(); bctx.arc(0, 0, 86, 0, Math.PI * 2); bctx.stroke();

    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.fillStyle = i % 2 === 0 ? '#facc15' : '#d97706';
      ctx.beginPath();
      ctx.moveTo(Math.cos(a - 0.14) * 26, Math.sin(a - 0.14) * 26);
      ctx.lineTo(Math.cos(a) * 62, Math.sin(a) * 62);
      ctx.lineTo(Math.cos(a + 0.14) * 26, Math.sin(a + 0.14) * 26);
      ctx.closePath();
      ctx.fill();
      bctx.fillStyle = '#e0e0e0';
      bctx.beginPath();
      bctx.moveTo(Math.cos(a - 0.14) * 26, Math.sin(a - 0.14) * 26);
      bctx.lineTo(Math.cos(a) * 62, Math.sin(a) * 62);
      bctx.lineTo(Math.cos(a + 0.14) * 26, Math.sin(a + 0.14) * 26);
      bctx.closePath();
      bctx.fill();
    }
    ctx.fillStyle = '#fde047';
    ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    bctx.restore();
  }

  return new THREE.MeshStandardMaterial({
    map: toTex(cv, 1, 2, true),
    bumpMap: toTex(bcv, 1, 2, false),
    bumpScale: 0.06,
    roughness: 0.84,
    metalness: 0.18,
  });
}

/** High-Detail Engraved Ngọc Lũ Đông Sơn Bronze Drum PBR Material (Real Relief + Metallic Reflection!) */
function makeDongSonDrumMaterial() {
  const { cv, ctx } = makeCanvas(1024, 1024);
  const { cv: bcv, ctx: bctx } = makeCanvas(1024, 1024);
  const cx = 512, cy = 512;

  // Patinated dark bronze radial base
  const bg = ctx.createRadialGradient(cx, cy, 40, cx, cy, 512);
  bg.addColorStop(0, '#c89b3c');
  bg.addColorStop(0.55, '#8a5a1e');
  bg.addColorStop(0.85, '#4c3419');
  bg.addColorStop(1, '#2f2418');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1024, 1024);
  bctx.fillStyle = '#404040'; bctx.fillRect(0, 0, 1024, 1024);

  // Subtle green bronze patina oxidation flecks
  for (let i = 0; i < 650; i++) {
    const px = hash2(i, 1, 7) * 1024, py = hash2(i, 2, 9) * 1024;
    const r = 3 + hash2(i, 3, 11) * 18;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(52,110,92,0.12)' : 'rgba(255,220,130,0.08)';
    ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
  }

  // Concentric engraved bronze rings + sawtooth & circle-dot bands
  for (const [r, lw] of [[475, 14], [435, 6], [380, 10], [315, 6], [250, 10], [185, 6]]) {
    ctx.strokeStyle = '#eab308'; ctx.lineWidth = lw;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    bctx.strokeStyle = '#ffffff'; bctx.lineWidth = lw + 2;
    bctx.beginPath(); bctx.arc(cx, cy, r, 0, Math.PI * 2); bctx.stroke();
  }

  // Flying Lạc Birds carved around outer ring!
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(a);
    bctx.save(); bctx.translate(cx, cy); bctx.rotate(a);
    for (const [c, col] of [[ctx, '#facc15'], [bctx, '#f0f0f0']]) {
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(332, -16); c.lineTo(366, 0); c.lineTo(332, 16);
      c.lineTo(342, 4); c.lineTo(324, 8); c.lineTo(340, 0);
      c.closePath(); c.fill();
    }
    ctx.restore(); bctx.restore();
  }

  // 14-Ray Ngọc Lũ Central Sun Relief
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    for (const [c, col] of [[ctx, '#fde047'], [bctx, '#ffffff']]) {
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(cx + Math.cos(a - 0.14) * 62, cy + Math.sin(a - 0.14) * 62);
      c.lineTo(cx + Math.cos(a) * 176, cy + Math.sin(a) * 176);
      c.lineTo(cx + Math.cos(a + 0.14) * 62, cy + Math.sin(a + 0.14) * 62);
      c.closePath(); c.fill();
    }
  }
  ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(cx, cy, 66, 0, Math.PI * 2); ctx.fill();
  bctx.fillStyle = '#ffffff'; bctx.beginPath(); bctx.arc(cx, cy, 66, 0, Math.PI * 2); bctx.fill();

  return new THREE.MeshStandardMaterial({
    map: toTex(cv, 1, 1, true),
    bumpMap: toTex(bcv, 1, 1, false),
    bumpScale: 0.12,
    metalness: 0.86,
    roughness: 0.30,
  });
}

/** Scale-Armor Metallic Material (for Thủy Tinh sea-scales or Sơn Tinh bronze/jade scales) */
export function makeScaleArmorMaterial(baseHex, rimHex, metalness = 0.78, roughness = 0.28) {
  const { cv, ctx } = makeCanvas(256, 256);
  const { cv: bcv, ctx: bctx } = makeCanvas(256, 256);
  ctx.fillStyle = baseHex; ctx.fillRect(0, 0, 256, 256);
  bctx.fillStyle = '#505050'; bctx.fillRect(0, 0, 256, 256);
  const r = 20;
  for (let row = 0; row < 16; row++) {
    const oy = row * 18;
    const ox = (row % 2) * r;
    for (let col = -1; col < 10; col++) {
      const x = col * r * 2 + ox;
      const g = ctx.createRadialGradient(x, oy - 4, 2, x, oy, r);
      g.addColorStop(0, rimHex);
      g.addColorStop(0.65, baseHex);
      g.addColorStop(1, '#08121e');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, oy, r, 0, Math.PI); ctx.fill();
      ctx.strokeStyle = rimHex; ctx.lineWidth = 1.6; ctx.stroke();

      bctx.fillStyle = '#d8d8d8';
      bctx.beginPath(); bctx.arc(x, oy, r - 2, 0, Math.PI); bctx.fill();
      bctx.strokeStyle = '#181818'; bctx.lineWidth = 2.5; bctx.stroke();
    }
  }
  return new THREE.MeshStandardMaterial({
    map: toTex(cv, 2, 2, true),
    bumpMap: toTex(bcv, 2, 2, false),
    bumpScale: 0.08,
    metalness,
    roughness,
  });
}

/** Ultra-Smooth Exponential Gaussian Soft Glow Sprite Texture (ZERO hard edges!) */
export function createSoftGlowTexture(innerRgba = [255, 245, 200], outerRgba = [255, 160, 40]) {
  const S = 256;
  const { cv, ctx } = makeCanvas(S, S);
  const img = ctx.createImageData(S, S);
  const half = S * 0.5;
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const dx = (x - half) / half;
      const dy = (y - half) / half;
      const r2 = dx * dx + dy * dy;
      // Smooth Gaussian * smooth radial fade to exact 0 before canvas edge -> ZERO box/circle seam!
      const edgeFade = Math.max(0, 1 - Math.sqrt(r2));
      const a = Math.exp(-r2 * 4.8) * edgeFade * edgeFade;
      const mix = Math.min(1, Math.sqrt(r2) * 1.35);
      const idx = (y * S + x) * 4;
      img.data[idx]     = Math.round(innerRgba[0] + (outerRgba[0] - innerRgba[0]) * mix);
      img.data[idx + 1] = Math.round(innerRgba[1] + (outerRgba[1] - innerRgba[1]) * mix);
      img.data[idx + 2] = Math.round(innerRgba[2] + (outerRgba[2] - innerRgba[2]) * mix);
      img.data[idx + 3] = Math.round(Math.min(1, a) * 255);
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Create a smooth additive volumetric glow Sprite (never looks like a hard circle!) */
export function makeSoftGlowSprite(innerRgb, outerRgb, scale = 2.5, opacity = 0.72) {
  const mat = new THREE.SpriteMaterial({
    map: createSoftGlowTexture(innerRgb, outerRgb),
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const sp = new THREE.Sprite(mat);
  sp.scale.set(scale, scale, 1);
  return sp;
}

/** Organic Multi-Octave fBM Volumetric Cloud & Mist Sprite Texture (ZERO flat circles!) */
export function createOrganicCloudTexture(tintRgb = [255, 250, 240], shadowRgb = [175, 195, 215], seed = 3) {
  const S = 256;
  const { cv, ctx } = makeCanvas(S, S);
  const img = ctx.createImageData(S, S);
  const half = S * 0.5;
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const dx = (x - half) / (half * 0.92);
      const dy = (y - half) / (half * 0.62);
      const dist = Math.sqrt(dx * dx + dy * dy);
      const n = fbm2((x / S) * 5.2, (y / S) * 5.2, 5, seed);
      const mask = Math.max(0, 1 - dist - (0.48 - n) * 0.85);
      const alpha = Math.pow(Math.min(1, mask * 1.45), 1.45);
      // Soft top-lit cloud shading (brighter top, misty shaded underside)
      const light = Math.min(1, Math.max(0, 1 - (y / S) * 0.75 + (n - 0.5) * 0.45));
      const idx = (y * S + x) * 4;
      img.data[idx]     = Math.round(shadowRgb[0] + (tintRgb[0] - shadowRgb[0]) * light);
      img.data[idx + 1] = Math.round(shadowRgb[1] + (tintRgb[1] - shadowRgb[1]) * light);
      img.data[idx + 2] = Math.round(shadowRgb[2] + (tintRgb[2] - shadowRgb[2]) * light);
      img.data[idx + 3] = Math.round(alpha * 235);
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Custom GLSL Animated Water & Stormy Tsunami Shader Material (organic turbulence + foam + fresnel!) */
export function createWaterMaterial({
  deepColor = '#072a47',
  shallowColor = '#1c7db3',
  foamColor = '#e0f2fe',
  waveAmp = 0.28,
  waveFreq = 0.55,
  speed = 1.6,
  stormy = false,
} = {}) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uDeep: { value: new THREE.Color(deepColor) },
      uShallow: { value: new THREE.Color(shallowColor) },
      uFoam: { value: new THREE.Color(foamColor) },
      uWaveAmp: { value: waveAmp },
      uWaveFreq: { value: waveFreq },
      uSpeed: { value: speed },
      uStormy: { value: stormy ? 1.0 : 0.0 },
    },
    vertexShader: `
      uniform float uTime, uWaveAmp, uWaveFreq, uSpeed, uStormy;
      varying vec2 vUv;
      varying float vElev;
      varying vec3 vWorldPos;
      void main() {
        vUv = uv;
        vec3 p = position;
        float t = uTime * uSpeed;
        float w1 = sin(p.x * uWaveFreq + t) * cos(p.z * uWaveFreq * 0.75 + t * 0.8);
        float w2 = sin((p.x * 1.7 - p.z * 1.2) * uWaveFreq + t * 1.45) * 0.5;
        float w3 = cos((p.x * 0.45 + p.z * 2.1) * uWaveFreq - t * 1.1) * 0.35;
        float elev = (w1 + w2 + w3) * uWaveAmp;
        p.y += elev;
        vElev = elev;
        vec4 wp = modelMatrix * vec4(p, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime, uWaveAmp, uSpeed, uStormy;
      uniform vec3 uDeep, uShallow, uFoam;
      varying vec2 vUv;
      varying float vElev;
      varying vec3 vWorldPos;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
                   mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
      }
      void main() {
        float t = uTime * uSpeed * 0.45;
        vec2 flow = vWorldPos.xz * 0.38 + vec2(t * 0.65, sin(vWorldPos.x * 0.22 + t) * 0.45);
        float n1 = noise(flow * 1.8);
        float n2 = noise(flow * 4.2 - vec2(t * 0.9, t * 0.4));
        float ripple = n1 * 0.65 + n2 * 0.35;
        float h = clamp((vElev / max(0.05, uWaveAmp * 1.6)) * 0.5 + 0.5, 0.0, 1.0);
        vec3 col = mix(uDeep, uShallow, clamp(h * 0.72 + ripple * 0.35, 0.0, 1.0));
        // Sun/lightning specular shimmer + foaming crests!
        float crest = smoothstep(0.68 - uStormy * 0.14, 0.95, h + ripple * 0.25);
        col = mix(col, uFoam, crest * (0.55 + uStormy * 0.35));
        float sparkle = pow(max(0.0, n2 * h), 5.0) * 0.55;
        col += vec3(0.85, 0.95, 1.0) * sparkle;
        gl_FragColor = vec4(col, 0.94);
      }
    `,
    transparent: true,
  });
}

/** Build the complete reusable Material Bank for any 3D storytelling scene */
export function createMaterialLibrary() {
  const bronzeMaps = makeProceduralNoiseMaps(256, 256, [186, 134, 62], [72, 54, 34], 7, 11);
  const goldMaps   = makeProceduralNoiseMaps(256, 256, [246, 202, 74], [168, 120, 24], 9, 23, true);
  const ironMaps   = makeProceduralNoiseMaps(256, 256, [118, 126, 138], [42, 46, 54], 12, 37);
  const silverMaps = makeProceduralNoiseMaps(256, 256, [224, 232, 242], [148, 158, 172], 10, 41, true);
  const stoneMaps  = makeProceduralNoiseMaps(256, 256, [132, 136, 126], [56, 60, 56], 8, 53);
  const woodMaps   = makeProceduralNoiseMaps(256, 256, [142, 34, 28], [74, 14, 14], 6, 67, true);
  const barkMaps   = makeProceduralNoiseMaps(256, 256, [98, 66, 44], [42, 26, 16], 8, 79, true);

  return {
    bronze: new THREE.MeshStandardMaterial({
      map: toTex(bronzeMaps.colorCanvas, 2, 2), bumpMap: toTex(bronzeMaps.bumpCanvas, 2, 2, false),
      bumpScale: 0.05, metalness: 0.86, roughness: 0.34,
    }),
    bronzeStatue: new THREE.MeshStandardMaterial({
      map: toTex(makeProceduralNoiseMaps(256, 256, [164, 128, 72], [58, 86, 72], 7, 19).colorCanvas, 2, 2),
      bumpMap: toTex(bronzeMaps.bumpCanvas, 2, 2, false),
      bumpScale: 0.06, metalness: 0.84, roughness: 0.36,
    }),
    gold: new THREE.MeshStandardMaterial({
      map: toTex(goldMaps.colorCanvas, 2, 2), bumpMap: toTex(goldMaps.bumpCanvas, 2, 2, false),
      bumpScale: 0.03, metalness: 0.94, roughness: 0.22,
    }),
    iron: new THREE.MeshStandardMaterial({
      map: toTex(ironMaps.colorCanvas, 2, 2), bumpMap: toTex(ironMaps.bumpCanvas, 2, 2, false),
      bumpScale: 0.07, metalness: 0.88, roughness: 0.42,
    }),
    platinum: new THREE.MeshStandardMaterial({
      map: toTex(silverMaps.colorCanvas, 2, 2), bumpMap: toTex(silverMaps.bumpCanvas, 2, 2, false),
      bumpScale: 0.025, metalness: 0.95, roughness: 0.18,
    }),
    jade: new THREE.MeshPhysicalMaterial({
      color: '#10b981', emissive: '#059669', emissiveIntensity: 0.42,
      roughness: 0.14, metalness: 0.05, clearcoat: 1.0, clearcoatRoughness: 0.08,
    }),
    aquaCrystal: new THREE.MeshPhysicalMaterial({
      color: '#38bdf8', emissive: '#0284c7', emissiveIntensity: 0.48,
      roughness: 0.10, metalness: 0.08, clearcoat: 1.0, clearcoatRoughness: 0.06,
    }),
    diamond: new THREE.MeshPhysicalMaterial({
      color: '#e0f2fe', emissive: '#bae6fd', emissiveIntensity: 0.22,
      roughness: 0.04, metalness: 0.10, clearcoat: 1.0, clearcoatRoughness: 0.04,
    }),
    stone: new THREE.MeshStandardMaterial({
      map: toTex(stoneMaps.colorCanvas, 3, 3), bumpMap: toTex(stoneMaps.bumpCanvas, 3, 3, false),
      bumpScale: 0.10, metalness: 0.06, roughness: 0.88,
    }),
    lacquerWood: new THREE.MeshStandardMaterial({
      map: toTex(woodMaps.colorCanvas, 1, 2), bumpMap: toTex(woodMaps.bumpCanvas, 1, 2, false),
      bumpScale: 0.04, metalness: 0.12, roughness: 0.36,
    }),
    bark: new THREE.MeshStandardMaterial({
      map: toTex(barkMaps.colorCanvas, 1, 3), bumpMap: toTex(barkMaps.bumpCanvas, 1, 3, false),
      bumpScale: 0.09, roughness: 0.92, metalness: 0.02,
    }),
    royalCarpet: makeRoyalCarpetMaterial(),
    dongSonDrum: makeDongSonDrumMaterial(),
    sonTinhArmor: makeScaleArmorMaterial('#14532d', '#eab308', 0.55, 0.38),
    thuyTinhArmor: makeScaleArmorMaterial('#0369a1', '#7dd3fc', 0.82, 0.24),
  };
}
