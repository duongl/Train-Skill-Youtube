// papercraft / lib / paper-sky-dome.js
// 360° Handcrafted Matte-Paper Sky Dome, Ghibli/Shinkai Layered Cumulus Clouds, God Rays,
// plus 3D Well Shaft ("Ếch ngồi đáy giếng") & Stepped Abyss Pit ("Nhìn xuống vực sâu/giếng/biển")!
import * as THREE from 'three';

const SKY_PALETTES = {
  day:    { zenith: '#4c88b8', mid: '#8ec0d9', horizon: '#efe7cf', cloudA: '#fbf5e6', cloudB: '#e3d8c1', sun: '#fff2b8', stars: 0 },
  golden: { zenith: '#5d6ea0', mid: '#d9935f', horizon: '#f7d48c', cloudA: '#fff0c8', cloudB: '#e8ad6a', sun: '#ffe38a', stars: 0 },
  dusk:   { zenith: '#2c325c', mid: '#7d5072', horizon: '#e68c65', cloudA: '#f2c1a2', cloudB: '#9e6c80', sun: '#ff9b5e', stars: 0.45 },
  mist:   { zenith: '#7d98a6', mid: '#b5c8cf', horizon: '#e4eadf', cloudA: '#f5f6ee', cloudB: '#cfd8d4', sun: '#fff8db', stars: 0 },
  storm:  { zenith: '#252b38', mid: '#485161', horizon: '#7c7874', cloudA: '#9a9ba3', cloudB: '#535866', sun: '#d9c49e', stars: 0 },
  forge:  { zenith: '#21151d', mid: '#5c2d24', horizon: '#b85a2b', cloudA: '#db8650', cloudB: '#6e3628', sun: '#ff9c38', stars: 0.2 },
  night:  { zenith: '#0e1736', mid: '#1f3060', horizon: '#3b4e7a', cloudA: '#6c7ea6', cloudB: '#35446b', sun: '#f5eed2', stars: 1.0 },
};

function makePaperSkyTexture(pal) {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 512;
  const g = c.getContext('2d');
  // Smooth painterly sky gradient (top half = sky zenith -> horizon, bottom half = soft warm ground bounce)
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0.00, pal.zenith);
  gr.addColorStop(0.28, pal.mid);
  gr.addColorStop(0.50, pal.horizon);
  gr.addColorStop(0.56, pal.horizon);
  gr.addColorStop(1.00, '#c8bc9d');
  g.fillStyle = gr;
  g.fillRect(0, 0, 1024, 512);

  // Subtle fibrous paper tooth so sky still feels like handmade pastel cardstock!
  g.fillStyle = 'rgba(255,248,232,0.045)';
  for (let i = 0; i < 1600; i++) {
    const x = ((i * 7919) % 1024), y = ((i * 3571) % 260);
    g.fillRect(x, y, 6 + (i % 9), 1.5);
  }

  // Painted distant horizon cloud bands (Ghibli / Shanshui feel)
  g.fillStyle = pal.cloudA;
  g.globalAlpha = 0.28;
  for (let i = 0; i < 14; i++) {
    const cx = (i / 14) * 1024 + (i % 3) * 18;
    const cy = 228 + (i % 4) * 8;
    g.beginPath(); g.ellipse(cx, cy, 65 + (i % 3) * 28, 16 + (i % 2) * 8, 0, 0, Math.PI * 2); g.fill();
  }
  g.globalAlpha = 1;

  // Glowing cut-paper sun or crescent moon disk in upper sky
  const sx = 680, sy = 115;
  const sg = g.createRadialGradient(sx, sy, 8, sx, sy, 78);
  sg.addColorStop(0, pal.sun);
  sg.addColorStop(0.35, pal.sun + 'aa');
  sg.addColorStop(1, pal.sun + '00');
  g.fillStyle = sg;
  g.beginPath(); g.arc(sx, sy, 78, 0, Math.PI * 2); g.fill();
  g.fillStyle = pal.sun;
  g.beginPath(); g.arc(sx, sy, 22, 0, Math.PI * 2); g.fill();

  // Twinkling cut-paper stars at night / dusk
  if (pal.stars > 0) {
    g.fillStyle = '#fff9e6';
    for (let i = 0; i < Math.round(140 * pal.stars); i++) {
      const x = ((i * 4993 + 97) % 1024), y = 16 + ((i * 2311) % 180);
      const r = (i % 5 === 0) ? 2.2 : 1.1;
      g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeCumulusTexture(colA = '#fbf5e6', colB = '#dfd3bc') {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const g = c.getContext('2d');
  g.clearRect(0, 0, 512, 256);
  const drawPuff = (x, y, rx, ry, fill) => {
    g.fillStyle = fill;
    g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill();
  };
  // Bottom shadow layer (warm cardstock underside)
  drawPuff(256, 178, 190, 48, colB);
  drawPuff(145, 165, 92, 46, colB);
  drawPuff(368, 168, 95, 44, colB);
  // Crisp bright sunlit Ghibli cloud lobes
  drawPuff(256, 128, 118, 72, colA);
  drawPuff(160, 146, 86, 56, colA);
  drawPuff(350, 148, 88, 54, colA);
  drawPuff(215, 98, 68, 52, '#fffdf6');
  drawPuff(305, 108, 60, 46, '#fffdf6');
  // Subtle dark cut-paper outline on bottom edge
  g.strokeStyle = 'rgba(58,36,18,0.22)';
  g.lineWidth = 4;
  g.beginPath(); g.moveTo(78, 198); g.quadraticCurveTo(256, 212, 434, 198); g.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Mount a 360° layered paper sky dome + drifting Ghibli/Shinkai cumulus clouds + diagonal god-rays.
 * Call sky.update(time, targetPos) every step so looking UP from ANY stage sees rich animated skies!
 */
export function createPaperSkyDome(scene, { mood = 'day', radius = 290, cloudCount = 28 } = {}) {
  const group = new THREE.Group();
  group.name = 'paperSkyDome';
  scene.add(group);

  const texCache = {};
  const getSkyTex = (m) => {
    const key = SKY_PALETTES[m] ? m : 'day';
    if (!texCache[key]) texCache[key] = makePaperSkyTexture(SKY_PALETTES[key]);
    return texCache[key];
  };

  const domeMat = new THREE.MeshBasicMaterial({ map: getSkyTex(mood), side: THREE.BackSide, depthWrite: false, fog: false });
  const domeMesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 36, 20), domeMat);
  group.add(domeMesh);

  // Layered drifting 3D cut-paper cumulus clouds ringing the upper sky + directly overhead!
  const cloudMat = new THREE.MeshBasicMaterial({ map: makeCumulusTexture(), transparent: true, opacity: 0.94, side: THREE.DoubleSide, depthWrite: false });
  const clouds = [];
  for (let i = 0; i < cloudCount; i++) {
    const overhead = i < 8; // Overhead clouds directly visible when looking straight UP (Frog-in-a-Well / Worm's-Eye!)
    const ang = (i / cloudCount) * Math.PI * 2 + (i % 3) * 0.25;
    const dist = overhead ? (12 + (i % 4) * 14) : (78 + (i % 5) * 28);
    const y = overhead ? (42 + (i % 3) * 12) : (26 + (i % 4) * 16);
    const sc = overhead ? (16 + (i % 3) * 6) : (26 + (i % 4) * 10);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(sc * 1.9, sc), cloudMat);
    m.position.set(Math.cos(ang) * dist, y, Math.sin(ang) * dist);
    if (overhead) m.rotation.x = Math.PI / 2; // Flat paper clouds floating directly overhead!
    else m.lookAt(0, y * 0.6, 0);
    group.add(m);
    clouds.push({ mesh: m, ang, dist, y, speed: 0.015 + (i % 5) * 0.006, overhead });
  }

  // Subtle translucent paper god-ray light shafts (Makoto Shinkai / Ghibli touch)
  const rayMat = new THREE.MeshBasicMaterial({ color: 0xfff3c4, transparent: true, opacity: 0.09, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
  const rays = [];
  for (let i = 0; i < 4; i++) {
    const r = new THREE.Mesh(new THREE.PlaneGeometry(16, 110), rayMat);
    r.position.set(-30 + i * 24, 44, -65);
    r.rotation.z = -0.34;
    group.add(r);
    rays.push(r);
  }

  let curMood = mood;
  return {
    group,
    setMood(m) {
      if (m === curMood) return;
      curMood = m;
      domeMat.map = getSkyTex(m);
      domeMat.needsUpdate = true;
      const pal = SKY_PALETTES[m] || SKY_PALETTES.day;
      cloudMat.color.set(pal.cloudA);
      rayMat.opacity = (m === 'golden' || m === 'day') ? 0.10 : (m === 'mist' ? 0.07 : 0.02);
    },
    update(t, center) {
      if (center) group.position.set(center.x, 0, center.z);
      for (const c of clouds) {
        const a = c.ang + t * c.speed;
        c.mesh.position.x = Math.cos(a) * c.dist;
        c.mesh.position.z = Math.sin(a) * c.dist;
        if (!c.overhead) c.mesh.lookAt(0, c.y * 0.6, 0);
      }
      rays.forEach((r, i) => { r.position.x = -32 + i * 24 + Math.sin(t * 0.3 + i) * 4; });
    },
  };
}

/**
 * 3D Mossy Stone-Brick Paper Well Shaft for "Ếch Ngồi Đáy Giếng" (Frog-in-a-Well Look-Up)
 * OR peering straight DOWN into a deep village well!
 */
export function createWellShaft(scene, { x = 0, z = 0, radius = 5.5, height = 16, yBase = 0 } = {}) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#4e5249';
  g.fillRect(0, 0, 512, 512);
  // Hand-printed stone brick courses + moss patches
  for (let row = 0; row < 14; row++) {
    const y = row * 37;
    const off = (row % 2) * 32;
    for (let col = -1; col < 9; col++) {
      const bx = col * 64 + off;
      const v = ((row * 17 + col * 31) & 15) - 8;
      g.fillStyle = `rgb(${98 + v},${96 + v},${84 + v})`;
      g.fillRect(bx + 3, y + 3, 58, 31);
      g.strokeStyle = '#2d2b25'; g.lineWidth = 2;
      g.strokeRect(bx + 3, y + 3, 58, 31);
    }
  }
  // Damp green moss near bottom & rim
  g.fillStyle = 'rgba(72,110,58,0.45)';
  for (let i = 0; i < 40; i++) {
    g.beginPath(); g.ellipse((i * 83) % 512, 340 + (i * 29) % 165, 24, 14, 0, 0, Math.PI * 2); g.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;

  const grp = new THREE.Group();
  grp.position.set(x, yBase, z);
  // Open-ended cylinder (open top so camera inside sees the circular sky mouth!)
  const mat = new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide });
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius * 0.96, height, 24, 1, true), mat);
  wall.position.y = height / 2;
  grp.add(wall);
  // Dark reflective water floor at bottom of well
  const water = new THREE.Mesh(
    new THREE.CircleGeometry(radius * 0.96, 24),
    new THREE.MeshLambertMaterial({ color: 0x264852 }),
  );
  water.rotation.x = -Math.PI / 2; water.position.y = 0.08;
  grp.add(water);
  // Top rim stone ring framing the sky opening
  const rim = new THREE.Mesh(
    new THREE.RingGeometry(radius * 0.92, radius * 1.25, 24),
    new THREE.MeshLambertMaterial({ color: 0x8a8272, side: THREE.DoubleSide }),
  );
  rim.rotation.x = -Math.PI / 2; rim.position.y = height;
  grp.add(rim);
  scene.add(grp);
  return grp;
}

/**
 * Stepped Layered Cut-Paper Abyss / Chasm / Crater / Ocean Trench for Dramatic Look-Down Shots (+75°..+89°)!
 * Builds 6 concentric stepped cut-paper ledges ABOVE ground level (y = 0.04 .. 0.65) descending cleanly
 * toward a deep dark shadowed abyss core so it renders crisply on top of ANY printed ground sheet with zero z-fighting!
 */
export function createAbyssPit(scene, { x = 0, z = 0, radius = 9.5, rimHeight = 0.65, palette = ['#7b8a5c', '#5b6d54', '#405352', '#2c3d46', '#1c2936', '#0d1522'] } = {}) {
  const grp = new THREE.Group();
  grp.position.set(x, 0.04, z);
  const n = palette.length;
  // Dark abyss floor disc at the bottom center
  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(radius * 1.02, 36),
    new THREE.MeshBasicMaterial({ color: palette[n - 1], side: THREE.DoubleSide }),
  );
  floor.rotation.x = -Math.PI / 2; floor.position.y = 0.02;
  grp.add(floor);
  // Concentric stepped cardstock cliff shelves stepping down inward!
  for (let i = 0; i < n - 1; i++) {
    const frac = i / (n - 1);
    const rOuter = radius * (1.28 - frac * 0.24);
    const rInner = radius * (0.94 - frac * 0.20);
    const y = rimHeight * (1 - frac) + 0.06;
    const mat = new THREE.MeshLambertMaterial({ color: palette[i], side: THREE.DoubleSide });
    const shelf = new THREE.Mesh(new THREE.RingGeometry(rInner, rOuter, 36), mat);
    shelf.rotation.x = -Math.PI / 2; shelf.position.y = y;
    shelf.receiveShadow = true;
    grp.add(shelf);
    // Vertical cliff wall drop on inner lip for crisp 3D stepped-paper depth!
    const wallH = (rimHeight / (n - 1)) + 0.04;
    const wall = new THREE.Mesh(
      new THREE.CylinderGeometry(rInner, rInner, wallH, 36, 1, true),
      new THREE.MeshLambertMaterial({ color: palette[Math.min(n - 1, i + 1)], side: THREE.DoubleSide }),
    );
    wall.position.y = y - wallH / 2;
    grp.add(wall);
  }
  scene.add(grp);
  return grp;
}
