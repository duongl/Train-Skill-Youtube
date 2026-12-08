/**
 * Phim Kể Chuyện v4.0 (Three.js Stylized PBR Cinema Engine)
 * Organic Textured 3D Worlds, Forested fBM Mountains with Distant Bronze Statues,
 * Winding GLSL Rivers, Ornate Đông Sơn Palace, Falling Leaves, Volumetric fBM Clouds,
 * Fractal 3D Branching Lightning & Rich Foreground Framing.
 */
import * as THREE from './vendor/three.module.min.js';
import {
  fbm2,
  createOrganicCloudTexture,
  createWaterMaterial,
  makeSoftGlowSprite,
  installProceduralEnvMap,
} from './pbr-materials-3d.js';
import {
  createBronzeMountainStatue3D,
  createIronNet3D,
} from './sculpted-cast-3d.js';
import {
  LIGHT_PRESETS,
  createPainterlySkyDome,
  createLivingEcosystem,
} from './story-atmosphere-3d.js';

function hash1(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

/** Build textured 3D mountain terrain using multi-octave fBM displacement + rock/moss/forest vertex colors! */
function buildTexturedMountainRange(width, depth, segW, segD, maxH, seed, rockHex = '#4b5563', grassHex = '#1e5631', peakHex = '#334155') {
  const geo = new THREE.PlaneGeometry(width, depth, segW, segD);
  geo.rotateX(-Math.PI * 0.5);
  const pos = geo.attributes.position;
  const cols = new Float32Array(pos.count * 3);
  const cRock = new THREE.Color(rockHex);
  const cGrass = new THREE.Color(grassHex);
  const cPeak = new THREE.Color(peakHex);
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const nx = (x / width + 0.5) * 3.8;
    const nz = (z / depth + 0.5) * 3.4;
    // Ridged multi-octave fBM for realistic jagged mountain ridges + organic foothills
    const n1 = fbm2(nx, nz, 5, seed);
    const ridge = 1.0 - Math.abs(fbm2(nx * 1.4, nz * 1.4, 4, seed + 33) * 2.0 - 1.0);
    // Keep foreground/edges lower so ridges soar dramatically in mid/background
    const envX = 1.0 - Math.pow(Math.abs(x / (width * 0.55)), 2.2) * 0.35;
    const h = Math.max(0, (n1 * 0.55 + ridge * ridge * 0.65) * maxH * envX);
    pos.setY(i, h);

    // Slope/height-based organic shading: lush mossy green valleys -> stratified rocky slopes -> misty peaks
    const hf = Math.min(1, h / Math.max(1, maxH * 0.82));
    tmp.copy(cGrass).lerp(cRock, Math.min(1, Math.max(0, (hf - 0.25) * 1.5)));
    if (hf > 0.72) tmp.lerp(cPeak, (hf - 0.72) * 2.4);
    const microVar = 0.86 + hash1(i * 1.3 + seed) * 0.24;
    cols[i * 3] = tmp.r * microVar;
    cols[i * 3 + 1] = tmp.g * microVar;
    cols[i * 3 + 2] = tmp.b * microVar;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  geo.computeVertexNormals();

  const mat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.90,
    metalness: 0.04,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  mesh.castShadow = true;
  return mesh;
}

/** Build a stylized 3D Pine / Forest Tree (layered irregular organic foliage crowns + bark trunk) */
function makeTree3D(mats, scale = 1.0, darkTint = '#14532d', lightTint = '#22743b') {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.11 * scale, 0.22 * scale, 1.5 * scale, 8), mats.bark);
  trunk.position.y = 0.75 * scale;
  trunk.castShadow = true;
  g.add(trunk);
  const layers = [
    { y: 1.55, r: 0.92, h: 1.15, col: darkTint },
    { y: 2.25, r: 0.74, h: 1.05, col: lightTint },
    { y: 2.88, r: 0.50, h: 0.90, col: lightTint },
  ];
  layers.forEach((L, idx) => {
    const mat = new THREE.MeshStandardMaterial({ color: L.col, roughness: 0.86, metalness: 0.02 });
    const cone = new THREE.Mesh(new THREE.ConeGeometry(L.r * scale, L.h * scale, 9), mat);
    cone.position.y = L.y * scale;
    cone.rotation.y = idx * 0.7;
    cone.castShadow = true;
    cone.receiveShadow = true;
    g.add(cone);
  });
  return g;
}

/** Build a mossy organic rock boulder */
function makeRock3D(mats, rx = 0.8, ry = 0.55, rz = 0.7, seed = 1) {
  const geo = new THREE.DodecahedronGeometry(1.0, 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i), vy = pos.getY(i), vz = pos.getZ(i);
    const n = 0.78 + fbm2(vx * 1.8 + seed, vz * 1.8 + vy, 3, seed) * 0.42;
    pos.setXYZ(i, vx * rx * n, vy * ry * n, vz * rz * n);
  }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mats.stone);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

/** Build drifting organic fBM volumetric clouds & valley mist (ZERO flat circles!) */
function buildVolumetricClouds(parent, count, yMin, yMax, zMin, zMax, tintRgb, shadowRgb, scaleRange = [6, 12]) {
  const list = [];
  const texes = [
    createOrganicCloudTexture(tintRgb, shadowRgb, 3),
    createOrganicCloudTexture(tintRgb, shadowRgb, 19),
    createOrganicCloudTexture(tintRgb, shadowRgb, 47),
  ];
  for (let i = 0; i < count; i++) {
    const mat = new THREE.SpriteMaterial({
      map: texes[i % texes.length],
      transparent: true,
      opacity: 0.52 + hash1(i + 5) * 0.34,
      depthWrite: false,
    });
    const sp = new THREE.Sprite(mat);
    const sx = scaleRange[0] + hash1(i + 11) * (scaleRange[1] - scaleRange[0]);
    const sy = sx * (0.44 + hash1(i + 17) * 0.16);
    sp.scale.set(sx, sy, 1);
    const x0 = (hash1(i + 23) - 0.5) * 44;
    const y0 = yMin + hash1(i + 31) * (yMax - yMin);
    const z0 = zMin + hash1(i + 41) * (zMax - zMin);
    sp.position.set(x0, y0, z0);
    parent.add(sp);
    list.push({ sp, x0, y0, z0, speed: 0.35 + hash1(i + 53) * 0.55 });
  }
  return list;
}

/** Build drifting 3D falling autumn/forest leaves */
function buildFallingLeaves(parent, count = 45, areaX = 16, areaY = 9, areaZ = 10, colorHex = '#d97706') {
  const leafGeo = new THREE.PlaneGeometry(0.18, 0.11);
  const leafMat = new THREE.MeshStandardMaterial({
    color: colorHex, roughness: 0.65, side: THREE.DoubleSide,
  });
  const leaves = [];
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(leafGeo, leafMat);
    const x0 = (hash1(i * 3 + 1) - 0.5) * areaX;
    const y0 = hash1(i * 3 + 2) * areaY + 0.5;
    const z0 = (hash1(i * 3 + 3) - 0.5) * areaZ;
    m.position.set(x0, y0, z0);
    parent.add(m);
    leaves.push({ m, x0, y0, z0, spd: 0.45 + hash1(i + 9) * 0.55, ph: hash1(i + 17) * 6.28 });
  }
  return leaves;
}

/** Build a realistic Fractal 3D Branching Lightning Bolt + dynamic PointLight flash! */
function buildFractalLightning(parent, x0, yTop, z0) {
  const group = new THREE.Group();
  const matMain = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const matGlow = new THREE.MeshBasicMaterial({ color: '#7dd3fc', transparent: true, opacity: 0.65 });

  const pts = [new THREE.Vector3(x0, yTop, z0)];
  let cx = x0, cy = yTop, cz = z0;
  for (let s = 1; s <= 9; s++) {
    cx += (hash1(s * 13 + x0) - 0.5) * 1.45;
    cy -= yTop / 9.2;
    cz += (hash1(s * 29 + z0) - 0.5) * 0.9;
    pts.push(new THREE.Vector3(cx, cy, cz));
    // Sub-branches for organic lightning silhouette!
    if (s === 3 || s === 6) {
      const bPts = [new THREE.Vector3(cx, cy, cz)];
      let bx = cx, by = cy, bz = cz;
      const dir = s === 3 ? -1 : 1;
      for (let k = 1; k <= 4; k++) {
        bx += dir * (0.45 + hash1(k * 17 + s) * 0.55);
        by -= 0.72;
        bz += (hash1(k * 23) - 0.5) * 0.5;
        bPts.push(new THREE.Vector3(bx, by, bz));
      }
      const bCurve = new THREE.CatmullRomCurve3(bPts);
      group.add(new THREE.Mesh(new THREE.TubeGeometry(bCurve, 14, 0.032, 6, false), matMain));
      group.add(new THREE.Mesh(new THREE.TubeGeometry(bCurve, 14, 0.11, 6, false), matGlow));
    }
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.055, 8, false), matMain));
  group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.20, 8, false), matGlow));

  const flashLight = new THREE.PointLight('#bae6fd', 0, 26, 1.5);
  flashLight.position.set(x0, yTop * 0.55, z0 + 2.0);
  group.add(flashLight);

  group.visible = false;
  parent.add(group);
  return { group, flashLight };
}

/**
 * Mount one of 5 rich organic 3D environments into `worldGroup` & configure sky/fog/lights.
 * Returns `{ update(t) }` to animate GLSL water, clouds, leaves, firelight, rain, and lightning!
 */
export function mountWorld3D(envName, scene, renderer, worldGroup, mats, opts = {}) {
  while (worldGroup.children.length) worldGroup.remove(worldGroup.children[0]);

  const clouds = [];
  const waterMats = [];
  const leaves = [];
  const fireLights = [];
  const lightnings = [];
  let rainMesh = null;
  let skyDome = null;
  let ecosystem = null;

  // Apply measured 4-color cinema lighting harmony (adapted from trained `lights.json`)
  const moodMap = {
    hung_palace: 'palace',
    forest_river: 'day',
    tan_vien_peak: 'golden-hour',
    flood_battle: 'storm',
    deep_sea_abyss: 'night',
  };
  const mood = moodMap[envName] || 'day';
  const lp = LIGHT_PRESETS[mood];
  skyDome = createPainterlySkyDome(worldGroup, mood, 95);
  scene.fog = new THREE.FogExp2(lp.haze, lp.fogDensity);

  const amb = new THREE.HemisphereLight(lp.fill, lp.leak, 0.96);
  worldGroup.add(amb);

  const keyLight = new THREE.DirectionalLight(lp.key, 2.20);
  keyLight.position.set(8, 14, 9);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 1; keyLight.shadow.camera.far = 42;
  keyLight.shadow.camera.left = -12; keyLight.shadow.camera.right = 12;
  keyLight.shadow.camera.top = 12; keyLight.shadow.camera.bottom = -12;
  keyLight.shadow.bias = -0.001;
  worldGroup.add(keyLight);

  const rimLight = new THREE.DirectionalLight(lp.fill, 1.05);
  rimLight.position.set(-10, 8, -9);
  worldGroup.add(rimLight);

  // Ambient living world ecosystem (circling mountain birds, forest fireflies, palace embers!)
  if (envName === 'forest_river') {
    ecosystem = createLivingEcosystem(worldGroup, { birds: 6, birdColor: '#1e293b', birdY: 7.5, embers: 22, emberColor: '#fef08a' });
  } else if (envName === 'tan_vien_peak') {
    ecosystem = createLivingEcosystem(worldGroup, { birds: 8, birdColor: '#334155', birdY: 6.8, birdRadius: 13.0, embers: 16, emberColor: '#fde68a' });
  } else if (envName === 'hung_palace') {
    ecosystem = createLivingEcosystem(worldGroup, { birds: 0, embers: 26, emberColor: '#fb923c', emberArea: 11.0 });
  } else if (envName === 'deep_sea_abyss') {
    ecosystem = createLivingEcosystem(worldGroup, { birds: 5, birdColor: '#0f172a', birdY: 5.5, embers: 0 });
  }

  if (envName === 'hung_palace') {
    // ---- PHONG CHÂU ROYAL PALACE (Ornate Woven Carpet + Gleaming Đông Sơn Drum + Lacquer Pillars!) ----
    installProceduralEnvMap(renderer, scene, 'palace');
    scene.background = new THREE.Color('#230c09');
    scene.fog = new THREE.FogExp2('#2a0e0a', 0.026);
    amb.color.set('#ffe4b5'); amb.groundColor.set('#3b150e'); amb.intensity = 0.85;
    keyLight.color.set('#ffdfa8'); keyLight.intensity = 1.9; keyLight.position.set(4, 11, 10);
    rimLight.color.set('#fb923c'); rimLight.intensity = 1.2;

    // Polished dark stone palace floor
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(36, 32), mats.stone);
    floor.rotation.x = -Math.PI * 0.5;
    floor.receiveShadow = true;
    worldGroup.add(floor);

    // Ornate Royal Crimson-Gold Đông Sơn Tapestry Carpet unrolling down the center!
    const carpet = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.06, 22), mats.royalCarpet);
    carpet.position.set(0, 0.03, 1.0);
    carpet.receiveShadow = true;
    worldGroup.add(carpet);

    // Raised wooden dais & carved palace back wall
    const dais = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.35, 5.2), mats.lacquerWood);
    dais.position.set(0, 0.175, -5.0); dais.receiveShadow = true;
    worldGroup.add(dais);
    const backWall = new THREE.Mesh(new THREE.PlaneGeometry(32, 14), new THREE.MeshStandardMaterial({ color: '#38100d', roughness: 0.85 }));
    backWall.position.set(0, 6.5, -9.8);
    worldGroup.add(backWall);

    // Giant 3D Engraved Ngọc Lũ Đông Sơn Bronze Drum gleaming behind the royal court!
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(3.45, 3.45, 0.36, 48), [mats.bronze, mats.dongSonDrum, mats.dongSonDrum]);
    drum.rotation.x = Math.PI * 0.5;
    drum.position.set(0, 4.35, -8.8);
    worldGroup.add(drum);
    const drumRim = new THREE.Mesh(new THREE.TorusGeometry(3.52, 0.14, 14, 48), mats.gold);
    drumRim.position.set(0, 4.35, -8.65);
    worldGroup.add(drumRim);
    const drumGlow = makeSoftGlowSprite([254, 240, 138], [217, 119, 6], 9.2, 0.36);
    drumGlow.position.set(0, 4.35, -8.4);
    worldGroup.add(drumGlow);

    // Crimson Lacquered Timber Pillars with hammered gold collars
    for (const [px, pz] of [[-5.6, -6.5], [5.6, -6.5], [-6.8, -1.0], [6.8, -1.0], [-7.5, 4.8], [7.5, 4.8]]) {
      const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 10.5, 20), mats.lacquerWood);
      pil.position.set(px, 5.25, pz); pil.castShadow = true;
      worldGroup.add(pil);
      for (const ry of [0.55, 7.6]) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.08, 10, 22), mats.gold);
        ring.position.set(px, ry, pz); ring.rotation.x = Math.PI * 0.5;
        worldGroup.add(ring);
      }
    }

    // Flickering Bronze Fire Braziers (including rich foreground framing braziers!)
    for (const [bx, bz] of [[-3.8, -4.5], [3.8, -4.5], [-4.4, 3.8], [4.4, 3.8]]) {
      const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.28, 1.15, 16), mats.bronze);
      bowl.position.set(bx, 0.58, bz); bowl.castShadow = true;
      worldGroup.add(bowl);
      const fg = makeSoftGlowSprite([255, 248, 205], [249, 115, 22], 2.2, 0.80);
      fg.position.set(bx, 1.48, bz);
      worldGroup.add(fg);
      const pl = new THREE.PointLight('#fb923c', 3.4, 11, 2);
      pl.position.set(bx, 1.65, bz);
      worldGroup.add(pl);
      fireLights.push({ pl, sp: fg, baseY: 1.48, ph: bx * 1.3 + bz });
    }

  } else if (envName === 'forest_river') {
    // ---- RỪNG GIÀ TẢN VIÊN & SÔNG SUỐI UỐN LƯỢN + LÁ RƠI + ĐÁ RÊU TIỀN CẢNH ----
    installProceduralEnvMap(renderer, scene, 'warm');
    scene.background = new THREE.Color('#7ec2e4');
    scene.fog = new THREE.FogExp2('#a8d8ec', 0.022);

    // Textured Forest Ground sloping gently toward a meandering organic river channel!
    const gGeo = new THREE.PlaneGeometry(46, 36, 72, 56);
    gGeo.rotateX(-Math.PI * 0.5);
    const gp = gGeo.attributes.position;
    const gCols = new Float32Array(gp.count * 3);
    const cMoss = new THREE.Color('#275d34');
    const cEarth = new THREE.Color('#5a4632');
    const cBank = new THREE.Color('#475544');
    const tmp = new THREE.Color();
    for (let i = 0; i < gp.count; i++) {
      const x = gp.getX(i), z = gp.getZ(i);
      // Organic winding S-curve river path (NOT straight!)
      const riverCenterX = Math.sin(z * 0.22) * 3.2 + Math.cos(z * 0.09) * 1.5;
      const distRiver = Math.abs(x - riverCenterX);
      const bankW = 2.4 + Math.sin(z * 0.35) * 0.55;
      const noiseH = (fbm2(x * 0.16, z * 0.16, 4, 7) - 0.45) * 1.4;
      let y;
      if (distRiver < bankW) {
        y = -0.65 * Math.cos((distRiver / bankW) * Math.PI * 0.5) - 0.15;
        tmp.copy(cBank);
      } else {
        const rise = Math.min(1, (distRiver - bankW) / 4.5);
        y = rise * (0.25 + Math.max(0, noiseH)) + (z < -6 ? (-z - 6) * 0.22 : 0);
        tmp.copy(cEarth).lerp(cMoss, Math.min(1, 0.35 + fbm2(x * 0.3, z * 0.3, 3, 19) * 0.8));
      }
      // Keep hero staging clearing near (x=-2..2, z=0..3) gently flat!
      const clearD = Math.hypot(x - (-1.4), z - 1.2);
      if (clearD < 3.4) {
        const f = Math.max(0, 1 - clearD / 3.4);
        y = y * (1 - f * 0.85) + 0.02 * (f * 0.85);
      }
      gp.setY(i, y);
      gCols[i * 3] = tmp.r; gCols[i * 3 + 1] = tmp.g; gCols[i * 3 + 2] = tmp.b;
    }
    gGeo.setAttribute('color', new THREE.BufferAttribute(gCols, 3));
    gGeo.computeVertexNormals();
    const ground = new THREE.Mesh(gGeo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92 }));
    ground.receiveShadow = true;
    worldGroup.add(ground);

    // Animated GLSL Flowing River sitting inside the meandering channel!
    const rMat = createWaterMaterial({ deepColor: '#0c4a6e', shallowColor: '#22a6c9', foamColor: '#e0f2fe', waveAmp: 0.06, waveFreq: 1.4, speed: 2.0 });
    waterMats.push(rMat);
    const river = new THREE.Mesh(new THREE.PlaneGeometry(36, 36, 48, 48), rMat);
    river.rotation.x = -Math.PI * 0.5;
    river.position.y = -0.18;
    worldGroup.add(river);

    // Distant textured mountain range + ancient bronze shrine statue visible on far peak!
    const mtn = buildTexturedMountainRange(56, 26, 56, 28, 12.5, 42, '#475569', '#1e5631', '#3b5266');
    mtn.position.set(0, -0.5, -22);
    worldGroup.add(mtn);
    const statue = createBronzeMountainStatue3D(mats);
    statue.position.set(6.5, 6.8, -19.5);
    statue.scale.setScalar(1.1);
    worldGroup.add(statue);

    // Dense 3D forest trees flanking banks & hills + mossy foreground boulders!
    for (let i = 0; i < 42; i++) {
      const tx = (hash1(i * 5 + 1) - 0.5) * 28;
      const tz = -14 + hash1(i * 5 + 2) * 18;
      const riverCx = Math.sin(tz * 0.22) * 3.2 + Math.cos(tz * 0.09) * 1.5;
      if (Math.abs(tx - riverCx) < 3.2) continue;
      if (Math.hypot(tx, tz - 1.5) < 4.2) continue;
      const tr = makeTree3D(mats, 0.85 + hash1(i * 5 + 3) * 0.85, i % 2 === 0 ? '#14532d' : '#1b4332', '#2d6a4f');
      tr.position.set(tx, tz < -6 ? (-tz - 6) * 0.16 : 0, tz);
      worldGroup.add(tr);
    }
    // Rich Foreground framing boulders & tree boughs!
    for (const [rx, ry, rz, sx, sy] of [[-5.2, 0.35, 5.2, 1.5, 0.9], [4.8, 0.30, 5.5, 1.3, 0.8], [2.4, -0.05, 1.8, 0.7, 0.45]]) {
      const rock = makeRock3D(mats, sx, sy, sx * 0.85, rx * 7);
      rock.position.set(rx, ry, rz);
      worldGroup.add(rock);
    }
    // Soft sun halo + organic volumetric clouds + tumbling golden forest leaves!
    const sunG = makeSoftGlowSprite([255, 252, 224], [251, 191, 36], 11.0, 0.58);
    sunG.position.set(11, 11.5, -24);
    worldGroup.add(sunG);
    clouds.push(...buildVolumetricClouds(worldGroup, 10, 7.5, 13.5, -24, -10, [255, 252, 245], [168, 196, 218], [7, 13]));
    leaves.push(...buildFallingLeaves(worldGroup, 48, 16, 7.5, 10, '#d97706'));

  } else if (envName === 'tan_vien_peak') {
    // ---- ĐỈNH NÚI TẢN VIÊN MÂY PHỦ & TƯỢNG ĐỒNG CỔ ----
    installProceduralEnvMap(renderer, scene, 'warm');
    scene.background = new THREE.Color('#6db4db');
    scene.fog = new THREE.FogExp2('#c4e1f2', 0.020);

    // Rocky summit plateau
    const plateau = makeRock3D(mats, 9.5, 1.6, 6.8, 13);
    plateau.position.set(0, -1.42, 0);
    worldGroup.add(plateau);
    const flatTop = new THREE.Mesh(new THREE.CylinderGeometry(7.6, 8.2, 0.3, 28), mats.stone);
    flatTop.position.set(0, -0.15, 0); flatTop.receiveShadow = true;
    worldGroup.add(flatTop);

    // Majestic textured mountain ranges rising smoothly from deep valley floor (never floating!)
    const mtnFar = buildTexturedMountainRange(80, 34, 68, 32, 14.0, 71, '#475569', '#1b5e36', '#334155');
    mtnFar.position.set(0, -6.5, -24);
    worldGroup.add(mtnFar);
    // Distant hillside forest pines dotting the mountain slopes!
    for (let i = 0; i < 24; i++) {
      const tx = (hash1(i * 7 + 3) - 0.5) * 32;
      const tz = -11 - hash1(i * 7 + 5) * 10;
      const tr = makeTree3D(mats, 0.75 + hash1(i + 1) * 0.65, '#0f3d24', '#1d5e35');
      tr.position.set(tx, -2.6 + hash1(i + 9) * 1.4, tz);
      worldGroup.add(tr);
    }

    // Patinated Bronze Mountain Guardian Statue on ancient stone altar in background!
    const statue = createBronzeMountainStatue3D(mats);
    statue.position.set(0, 0.0, -5.8);
    statue.scale.setScalar(1.25);
    worldGroup.add(statue);

    // Gnarled summit pines & foreground framing rocks!
    for (const [tx, tz, sc] of [[-5.6, -2.5, 1.3], [5.8, -2.2, 1.35], [-6.8, 2.2, 1.15], [6.6, 2.5, 1.2]]) {
      const tr = makeTree3D(mats, sc, '#0f3d24', '#1f633a');
      tr.position.set(tx, -0.1, tz);
      worldGroup.add(tr);
    }
    for (const [rx, rz] of [[-4.8, 4.6], [4.9, 4.8]]) {
      const rk = makeRock3D(mats, 1.35, 0.85, 1.1, rx * 5);
      rk.position.set(rx, 0.25, rz);
      worldGroup.add(rk);
    }
    const sunG = makeSoftGlowSprite([255, 250, 215], [251, 191, 36], 13.5, 0.62);
    sunG.position.set(10, 10.5, -24);
    worldGroup.add(sunG);
    // Swirling sea of volumetric clouds both below summit & drifting high!
    clouds.push(...buildVolumetricClouds(worldGroup, 14, -1.8, 2.5, -18, -5, [255, 253, 248], [186, 206, 224], [8, 15]));
    clouds.push(...buildVolumetricClouds(worldGroup, 8, 7.5, 13.0, -25, -12, [255, 252, 245], [176, 200, 222], [8, 14]));
    leaves.push(...buildFallingLeaves(worldGroup, 36, 15, 7.0, 9, '#16a34a'));

  } else if (envName === 'flood_battle') {
    // ---- ĐẠI CHIẾN DÂNG NƯỚC – DỜI NÚI (Sóng Thần GLSL + Sấm Sét Phân Nhánh + Lưới Sắt Rèn!) ----
    installProceduralEnvMap(renderer, scene, 'storm');
    scene.background = new THREE.Color('#091322');
    scene.fog = new THREE.FogExp2('#0e1f33', 0.026);
    amb.color.set('#7dd3fc'); amb.groundColor.set('#0f172a'); amb.intensity = 0.72;
    keyLight.color.set('#bae6fd'); keyLight.intensity = 1.65; keyLight.position.set(-6, 12, 8);
    rimLight.color.set('#38bdf8'); rimLight.intensity = 1.6; rimLight.position.set(10, 9, -6);

    // Left: Towering jagged textured Tản Viên cliff rising dramatically out of the raging flood!
    const cliff = buildTexturedMountainRange(24, 24, 36, 36, 10.5, 91, '#334155', '#14532d', '#1e293b');
    cliff.position.set(-10.5, -1.2, -6.5);
    worldGroup.add(cliff);
    const ledge = makeRock3D(mats, 4.4, 1.8, 3.8, 29);
    ledge.position.set(-3.4, -1.1, 0.2);
    worldGroup.add(ledge);
    const ledgeTop = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.8, 0.35, 20), mats.stone);
    ledgeTop.position.set(-3.2, 0.25, 0.2); ledgeTop.receiveShadow = true;
    worldGroup.add(ledgeTop);
    for (const [tx, ty, tz] of [[-5.6, 0.4, -1.8], [-6.8, 1.4, -4.5], [-4.8, 0.1, 2.8]]) {
      const tr = makeTree3D(mats, 1.15, '#0b3b21', '#14532d');
      tr.position.set(tx, ty, tz); worldGroup.add(tr);
    }

    // Right & Center: Massive Stormy GLSL Tsunami Waves churning & foaming!
    const stormWater = createWaterMaterial({
      deepColor: '#041c32', shallowColor: '#0c5c8a', foamColor: '#e0f2fe',
      waveAmp: 0.65, waveFreq: 0.58, speed: 2.6, stormy: true,
    });
    waterMats.push(stormWater);
    const ocean = new THREE.Mesh(new THREE.PlaneGeometry(46, 38, 72, 64), stormWater);
    ocean.rotation.x = -Math.PI * 0.5;
    ocean.position.set(4.5, -0.35, -2.0);
    worldGroup.add(ocean);

    // Optional Forged-Iron River Net Barrier (Lưới Sắt Sông Từ Liêm!)
    if (opts.ironNet) {
      const net = createIronNet3D(mats);
      net.position.set(0.2, -0.45, -1.6);
      net.rotation.y = 0.22;
      worldGroup.add(net);
    }

    // Fractal 3D Branching Lightning Bolts illuminating the storm!
    lightnings.push(buildFractalLightning(worldGroup, 4.8, 12.5, -7.5));
    lightnings.push(buildFractalLightning(worldGroup, -1.2, 13.0, -11.0));

    // Storm clouds & slanting driving rain!
    clouds.push(...buildVolumetricClouds(worldGroup, 14, 6.2, 12.0, -22, -4, [72, 92, 118], [15, 23, 42], [9, 16]));
    const rainCount = 320;
    const rainPos = new Float32Array(rainCount * 6);
    for (let i = 0; i < rainCount; i++) {
      const rx = (hash1(i * 3 + 1) - 0.5) * 24;
      const ry = hash1(i * 3 + 2) * 14;
      const rz = (hash1(i * 3 + 3) - 0.5) * 14;
      rainPos[i * 6] = rx; rainPos[i * 6 + 1] = ry; rainPos[i * 6 + 2] = rz;
      rainPos[i * 6 + 3] = rx - 0.18; rainPos[i * 6 + 4] = ry - 0.72; rainPos[i * 6 + 5] = rz;
    }
    const rGeo = new THREE.BufferGeometry();
    rGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
    rainMesh = new THREE.LineSegments(rGeo, new THREE.LineBasicMaterial({ color: '#bae6fd', transparent: true, opacity: 0.34 }));
    worldGroup.add(rainMesh);

  } else {
    // ---- DEEP SEA ABYSS & MOONLIT COASTAL CLIFF (Look-down into churning night waves!) ----
    installProceduralEnvMap(renderer, scene, 'storm');
    scene.background = new THREE.Color('#060f1d');
    scene.fog = new THREE.FogExp2('#081526', 0.025);
    amb.color.set('#93c5fd'); amb.groundColor.set('#020617'); amb.intensity = 0.65;
    keyLight.color.set('#e0f2fe'); keyLight.intensity = 1.5; keyLight.position.set(6, 14, -8);

    const seaMat = createWaterMaterial({
      deepColor: '#041428', shallowColor: '#0e4970', foamColor: '#93c5fd',
      waveAmp: 0.34, waveFreq: 0.85, speed: 1.7, stormy: false,
    });
    waterMats.push(seaMat);
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(52, 46, 68, 60), seaMat);
    sea.rotation.x = -Math.PI * 0.5;
    sea.position.y = -1.6;
    worldGroup.add(sea);

    // Jagged coastal basalt cliff ledge for Thủy Tinh + crashing foreground rocks!
    const ledge = makeRock3D(mats, 4.6, 1.9, 3.6, 51);
    ledge.position.set(0, -1.3, 0.5);
    worldGroup.add(ledge);
    for (const [rx, ry, rz, s] of [[-5.2, -0.8, 3.8, 1.8], [5.4, -0.9, 4.0, 1.9], [-3.8, -1.2, -5.5, 2.2], [4.5, -1.1, -6.2, 2.4]]) {
      const r = makeRock3D(mats, s, s * 0.72, s * 0.85, rx * 11);
      r.position.set(rx, ry, rz); worldGroup.add(r);
    }
    const moon = makeSoftGlowSprite([248, 250, 252], [125, 211, 252], 12.0, 0.62);
    moon.position.set(6.5, 10.5, -24);
    worldGroup.add(moon);
    clouds.push(...buildVolumetricClouds(worldGroup, 12, -0.8, 8.5, -22, -4, [100, 124, 152], [15, 23, 42], [9, 15]));
  }

  return {
    update(t) {
      if (skyDome) skyDome.update(t);
      if (ecosystem) ecosystem.update(t);
      for (const wm of waterMats) wm.uniforms.uTime.value = t;
      for (const c of clouds) {
        const x = ((c.x0 + t * c.speed + 24) % 48) - 24;
        c.sp.position.x = x;
      }
      for (const lf of leaves) {
        const y = ((lf.y0 - t * lf.spd) % 8.5 + 8.5) % 8.5 + 0.15;
        const x = lf.x0 + Math.sin(t * 1.9 + lf.ph) * 0.95;
        lf.m.position.set(x, y, lf.z0 + Math.cos(t * 1.4 + lf.ph) * 0.45);
        lf.m.rotation.set(t * 1.6 + lf.ph, t * 2.1, t * 1.2);
      }
      for (const fl of fireLights) {
        const flick = 0.86 + Math.sin(t * 15 + fl.ph) * 0.14 + Math.cos(t * 23 + fl.ph) * 0.08;
        fl.pl.intensity = 3.2 * flick;
        fl.sp.scale.setScalar(2.1 * flick);
      }
      // Realistic intermittent branching lightning bursts (never spammy!)
      lightnings.forEach((lt, idx) => {
        const cycle = (t + idx * 2.3) % 4.6;
        const active = (cycle > 1.1 && cycle < 1.26) || (cycle > 1.32 && cycle < 1.40);
        lt.group.visible = active;
        lt.flashLight.intensity = active ? 18.0 : 0.0;
      });
      if (rainMesh) {
        rainMesh.position.y = -((t * 12.0) % 2.4);
        rainMesh.position.x = -((t * 3.0) % 0.6);
      }
    },
  };
}
