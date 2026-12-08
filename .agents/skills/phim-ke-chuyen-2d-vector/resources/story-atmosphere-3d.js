/**
 * Phim Kể Chuyện v4.1 — Stylized 2D/2.5D Cinema Atmosphere, Measured Lighting & Living Ecosystem
 * Cleanly adapts proven studio techniques from the workspace's trained GitHub repos:
 * - Measured 4-color lighting harmony (key / cool-fill / bounce leak / distance haze) from `papercraft/assets/lights.json`
 * - 360° Painterly Sky Dome + soft diagonal God-Rays adapted from `paper-sky-dome.js` (NO cardstock/paper fiber!)
 * - Deterministic ambient living ecosystem (circling mountain bird flocks, forest butterflies/fireflies, palace embers)
 *   adapted from `paper-life.js` (NO flat cut-paper cards!)
 * - Delicate 2D-Anime Inverted-Hull Silhouette Contour helper adapted from `lam-video-pov` (warm subtle ink, NOT horror!)
 */
import * as THREE from './vendor/three.module.min.js';

function hash1(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

/** Measured studio cinema lighting presets (adapted from trained `lights.json`) */
export const LIGHT_PRESETS = {
  day:           { key: '#ffdcb2', fill: '#cfe4f7', leak: '#a0602c', haze: '#b8d7e8', fogDensity: 0.018, sky: ['#2e6ea6', '#79b8dc', '#f5e8cc'], sun: '#fff5c8', stars: 0 },
  'golden-hour': { key: '#ffc890', fill: '#a9b8dc', leak: '#8f5034', haze: '#e0bc8f', fogDensity: 0.017, sky: ['#3c5488', '#c9855c', '#f8d288'], sun: '#ffe38a', stars: 0 },
  palace:        { key: '#ffdfa0', fill: '#8a4636', leak: '#b45309', haze: '#2d110c', fogDensity: 0.022, sky: ['#1f0b08', '#4a1710', '#8a3519'], sun: '#fb923c', stars: 0 },
  mist:          { key: '#f8e2b6', fill: '#6d9491', leak: '#44685c', haze: '#96b4ae', fogDensity: 0.022, sky: ['#496a78', '#8aaeb2', '#dae6df'], sun: '#fff8db', stars: 0 },
  storm:         { key: '#bae6fd', fill: '#3b6a94', leak: '#1e3a5f', haze: '#0d1d30', fogDensity: 0.025, sky: ['#050b16', '#10223a', '#243c54'], sun: '#cbd5e1', stars: 0 },
  night:         { key: '#c8d6ff', fill: '#5874b8', leak: '#1c2b68', haze: '#09142a', fogDensity: 0.023, sky: ['#040918', '#101f42', '#263a66'], sun: '#f1f5f9', stars: 1.0 },
};

/**
 * Add a delicate, warm 2D-illustrated silhouette ink contour (adapted from `lam-video-pov` toon outline,
 * refined to ultra-clean 2.2%–2.8% warm dark ink so it looks like Donghua / Arcane / Ghibli 2.5D — NOT thick horror!).
 */
export function addDelicateInkOutline(mesh, thickness = 1.028, inkHex = '#1a1418') {
  if (!mesh || !mesh.geometry) return null;
  const outlineMat = new THREE.MeshBasicMaterial({
    color: inkHex,
    side: THREE.BackSide,
    transparent: true,
    opacity: 0.82,
  });
  const outline = new THREE.Mesh(mesh.geometry, outlineMat);
  outline.scale.setScalar(thickness);
  outline.castShadow = false;
  outline.receiveShadow = false;
  mesh.add(outline);
  return outline;
}

/** Paint a smooth 360° Painterly Atmospheric Sky Dome (ZERO paper fiber / ZERO flat solid color!) */
export function createPainterlySkyDome(parent, mood = 'day', radius = 95) {
  const pal = LIGHT_PRESETS[mood] || LIGHT_PRESETS.day;
  const cv = document.createElement('canvas');
  cv.width = 1024; cv.height = 512;
  const ctx = cv.getContext('2d');

  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0.00, pal.sky[0]);
  g.addColorStop(0.32, pal.sky[1]);
  g.addColorStop(0.52, pal.sky[2]);
  g.addColorStop(0.68, pal.haze);
  g.addColorStop(1.00, pal.sky[0]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 512);

  // Soft painterly atmospheric horizon glow bands (Ghibli / Shinkai feel)
  for (let i = 0; i < 18; i++) {
    const cx = (i / 18) * 1024 + (i % 3) * 20;
    const cy = 225 + (i % 4) * 10;
    const rg = ctx.createRadialGradient(cx, cy, 4, cx, cy, 85 + (i % 3) * 30);
    rg.addColorStop(0, 'rgba(255,250,235,0.16)');
    rg.addColorStop(1, 'rgba(255,250,235,0)');
    ctx.fillStyle = rg;
    ctx.beginPath(); ctx.arc(cx, cy, 115, 0, Math.PI * 2); ctx.fill();
  }

  // Soft glowing sun / moon disk smoothly blended into sky
  const sx = 660, sy = 128;
  const sg = ctx.createRadialGradient(sx, sy, 6, sx, sy, 98);
  sg.addColorStop(0, pal.sun);
  sg.addColorStop(0.28, pal.sun + '88');
  sg.addColorStop(1, pal.sun + '00');
  ctx.fillStyle = sg;
  ctx.beginPath(); ctx.arc(sx, sy, 98, 0, Math.PI * 2); ctx.fill();

  // Twinkling starfield at night
  if (pal.stars > 0) {
    ctx.fillStyle = '#f8fafc';
    for (let i = 0; i < 160; i++) {
      const x = ((i * 4993 + 97) % 1024);
      const y = 14 + ((i * 2311) % 195);
      const r = (i % 6 === 0) ? 2.1 : 1.0;
      ctx.globalAlpha = 0.45 + (i % 5) * 0.12;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 36, 20),
    new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, depthWrite: false, fog: false })
  );
  parent.add(dome);

  // Subtle translucent diagonal sunlight shafts (only for daytime / golden-hour / mist!)
  const rays = [];
  if (mood === 'day' || mood === 'golden-hour' || mood === 'mist') {
    const rCv = document.createElement('canvas');
    rCv.width = 128; rCv.height = 256;
    const rc = rCv.getContext('2d');
    const rg = rc.createLinearGradient(0, 0, 0, 256);
    rg.addColorStop(0, 'rgba(255,248,220,0.0)');
    rg.addColorStop(0.25, 'rgba(255,248,220,0.14)');
    rg.addColorStop(0.85, 'rgba(255,248,220,0.04)');
    rg.addColorStop(1, 'rgba(255,248,220,0.0)');
    rc.fillStyle = rg; rc.fillRect(0, 0, 128, 256);
    // Feather left & right edges smoothly
    rc.globalCompositeOperation = 'destination-in';
    const hg = rc.createLinearGradient(0, 0, 128, 0);
    hg.addColorStop(0, 'rgba(0,0,0,0)');
    hg.addColorStop(0.5, 'rgba(0,0,0,1)');
    hg.addColorStop(1, 'rgba(0,0,0,0)');
    rc.fillStyle = hg; rc.fillRect(0, 0, 128, 256);
    const rTex = new THREE.CanvasTexture(rCv);
    const rMat = new THREE.MeshBasicMaterial({
      map: rTex, transparent: true, opacity: 0.65,
      blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false,
    });
    for (let i = 0; i < 3; i++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(5.5 + i * 1.4, 24), rMat);
      m.position.set(-4.5 + i * 5.2, 8.5, -9.5 - i * 2.5);
      m.rotation.z = -0.34;
      parent.add(m);
      rays.push({ m, ph: i * 1.7 });
    }
  }

  return {
    dome,
    update(t) {
      dome.rotation.y = t * 0.004;
      rays.forEach((r) => {
        r.m.material.opacity = 0.52 + 0.16 * Math.sin(t * 0.7 + r.ph);
      });
    },
  };
}

/**
 * Deterministic Living World Ecosystem (adapted cleanly from `paper-life.js` for 3D stylized worlds):
 * - Circling flocks of 3D flapping birds / crows over mountains & valleys
 * - Glowing forest fireflies / palace rising golden embers
 */
export function createLivingEcosystem(parent, {
  birds = 0,
  birdColor = '#1e293b',
  birdY = 6.5,
  birdRadius = 11.0,
  embers = 0,
  emberColor = '#fde047',
  emberArea = 12.0,
} = {}) {
  const flock = [];
  if (birds > 0) {
    const bMat = new THREE.MeshStandardMaterial({ color: birdColor, roughness: 0.75, side: THREE.DoubleSide });
    const wingGeo = new THREE.PlaneGeometry(0.42, 0.16);
    wingGeo.translate(0.21, 0, 0);
    for (let i = 0; i < birds; i++) {
      const bg = new THREE.Group();
      const body = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.34, 6), bMat);
      body.rotation.x = Math.PI * 0.5;
      bg.add(body);
      const wL = new THREE.Mesh(wingGeo, bMat);
      const wR = new THREE.Mesh(wingGeo, bMat);
      wR.scale.x = -1;
      bg.add(wL, wR);
      parent.add(bg);
      flock.push({
        bg, wL, wR,
        ang0: hash1(i * 3 + 1) * Math.PI * 2,
        rad: birdRadius * (0.65 + hash1(i * 3 + 2) * 0.55),
        y0: birdY + (hash1(i * 3 + 3) - 0.5) * 3.2,
        spd: 0.24 + hash1(i + 7) * 0.18,
        flapSpd: 6.5 + hash1(i + 13) * 3.5,
        zOff: -8.0 - hash1(i + 19) * 8.0,
      });
    }
  }

  const motes = [];
  if (embers > 0) {
    const mGeo = new THREE.SphereGeometry(0.036, 8, 6);
    const mMat = new THREE.MeshBasicMaterial({ color: emberColor, transparent: true, opacity: 0.82, blending: THREE.AdditiveBlending });
    for (let i = 0; i < embers; i++) {
      const m = new THREE.Mesh(mGeo, mMat);
      const x0 = (hash1(i * 5 + 1) - 0.5) * emberArea;
      const y0 = 0.4 + hash1(i * 5 + 2) * 4.8;
      const z0 = (hash1(i * 5 + 3) - 0.5) * (emberArea * 0.75);
      m.position.set(x0, y0, z0);
      parent.add(m);
      motes.push({ m, x0, y0, z0, spd: 0.28 + hash1(i + 11) * 0.42, ph: hash1(i + 23) * 6.28 });
    }
  }

  return {
    update(t) {
      for (const b of flock) {
        const a = b.ang0 + t * b.spd;
        const x = Math.cos(a) * b.rad;
        const z = b.zOff + Math.sin(a) * (b.rad * 0.45);
        const y = b.y0 + Math.sin(t * 1.4 + b.ang0) * 0.45;
        b.bg.position.set(x, y, z);
        b.bg.rotation.y = -a;
        const fl = Math.sin(t * b.flapSpd + b.ang0 * 3) * 0.68;
        b.wL.rotation.z = fl;
        b.wR.rotation.z = -fl;
      }
      for (const p of motes) {
        const y = ((p.y0 + t * p.spd) % 5.6) + 0.35;
        const x = p.x0 + Math.sin(t * 1.6 + p.ph) * 0.42;
        const z = p.z0 + Math.cos(t * 1.3 + p.ph) * 0.35;
        p.m.position.set(x, y, z);
        const sc = 0.65 + 0.45 * Math.sin(t * 4.5 + p.ph);
        p.m.scale.setScalar(sc);
      }
    },
  };
}
