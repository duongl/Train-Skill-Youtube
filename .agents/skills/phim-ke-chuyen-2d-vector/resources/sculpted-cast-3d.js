/**
 * Phim Kể Chuyện v4.0 (Three.js Stylized PBR Cinema Engine)
 * Sculpted 3D Characters with Seamlessly Blended Neck/Shoulders/Limbs & Distinct Facial Anatomy,
 * plus 3D Sculpted Mythical Creatures (White Serpent, 9-Tusk Elephant, 9-Spur Rooster, 9-Mane Horse)
 * and Patinated Bronze Mountain Statues.
 */
import * as THREE from './vendor/three.module.min.js';
import { makeSoftGlowSprite } from './pbr-materials-3d.js';
import { addDelicateInkOutline } from './story-atmosphere-3d.js';

/** Build a tapered organic 3D strand along a CatmullRomCurve3 (used for multi-strand hair, bangs, beards & mustaches!) */
function makeTaperedStrand(points, rStart, rEnd, mat, radialSegs = 8, tubularSegs = 14) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
  const geo = new THREE.TubeGeometry(curve, tubularSegs, 1.0, radialSegs, false);
  const pos = geo.attributes.position;
  const ringVerts = radialSegs + 1;
  for (let i = 0; i <= tubularSegs; i++) {
    const u = i / tubularSegs;
    const center = curve.getPointAt(u);
    // Smooth organic taper (plump root -> sleek pointed tip)
    const r = rStart + (rEnd - rStart) * Math.pow(u, 0.85);
    for (let j = 0; j < ringVerts; j++) {
      const idx = i * ringVerts + j;
      const vx = pos.getX(idx) - center.x;
      const vy = pos.getY(idx) - center.y;
      const vz = pos.getZ(idx) - center.z;
      pos.setXYZ(idx, center.x + vx * r, center.y + vy * r, center.z + vz * r);
    }
  }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  return m;
}

/** Build an anatomically sculpted 3D Ear (curved outer helix rim + inner concha hollow + soft earlobe!) */
function makeSculptedEar(sx, matSkin, mats, isSeaFin = false) {
  const g = new THREE.Group();
  if (isSeaFin) {
    // Thủy Tinh: Multi-ribbed translucent sea-dragon fin ear with golden spines!
    const webGeo = new THREE.ConeGeometry(0.088, 0.23, 5);
    webGeo.scale(0.32, 1.0, 1.0);
    const web = new THREE.Mesh(webGeo, mats.aquaCrystal);
    web.rotation.z = -sx * 1.12;
    web.rotation.y = sx * 0.28;
    g.add(web);
    for (const ang of [-0.28, 0.0, 0.28]) {
      const spine = makeTaperedStrand(
        [[0, 0, 0], [sx * 0.11, 0.04 + ang * 0.16, -0.02], [sx * 0.20, 0.07 + ang * 0.24, -0.05]],
        0.011, 0.002, mats.gold, 6, 8
      );
      g.add(spine);
    }
    return g;
  }
  // Curved outer helix rim (C-shaped ridge)
  const helix = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.014, 8, 16, Math.PI * 1.32), matSkin);
  helix.rotation.y = sx * 0.35;
  helix.rotation.z = sx > 0 ? -Math.PI * 0.62 : Math.PI * 0.30;
  helix.scale.set(0.75, 1.18, 0.72);
  g.add(helix);
  // Subtle darker recessed inner concha hollow
  const innerMat = matSkin.clone();
  innerMat.color = matSkin.color.clone().multiplyScalar(0.80);
  const concha = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), innerMat);
  concha.scale.set(0.45, 0.95, 0.65);
  concha.position.set(-sx * 0.008, -0.004, 0.004);
  g.add(concha);
  // Soft rounded earlobe
  const lobe = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), matSkin);
  lobe.position.set(sx * 0.004, -0.052, 0.006);
  lobe.scale.set(0.72, 1.05, 0.78);
  g.add(lobe);
  return g;
}

/** Build a layered multi-strand sculpted 3D Beard + Sweeping Curled Mustache (for Vua Hùng & Thái Bạch!) */
function makeSculptedBeard(parent, skullCenterY, matBeard, isLongSage = false) {
  const g = new THREE.Group();
  const len = isLongSage ? 0.46 : 0.31;
  // 7 overlapping curved beard strands cascading organically from chin & jawline!
  const offsets = [
    [-0.105, -0.06, 0.82], [-0.070, -0.03, 0.92], [-0.035, -0.01, 0.98],
    [ 0.000,  0.00, 1.04],
    [ 0.035, -0.01, 0.98], [ 0.070, -0.03, 0.92], [ 0.105, -0.06, 0.82],
  ];
  offsets.forEach(([ox, oz, scaleL], idx) => {
    const l = len * scaleL;
    const strand = makeTaperedStrand([
      [ox, skullCenterY - 0.145, 0.205 + oz],
      [ox * 0.82, skullCenterY - 0.145 - l * 0.48, 0.228 + oz * 0.6],
      [ox * 0.45, skullCenterY - 0.145 - l, 0.195 + oz * 0.4 + (idx % 2 ? 0.018 : -0.01)],
    ], 0.026, 0.005, matBeard, 7, 10);
    g.add(strand);
  });
  // Twin gracefully curved sweeping mustaches tapering to curled tips!
  for (const sx of [-1, 1]) {
    const must = makeTaperedStrand([
      [sx * 0.012, skullCenterY - 0.088, 0.252],
      [sx * 0.078, skullCenterY - 0.092, 0.248],
      [sx * 0.148, skullCenterY - 0.125, 0.215],
      [sx * 0.175, skullCenterY - 0.108, 0.195],
    ], 0.022, 0.004, matBeard, 7, 10);
    g.add(must);
  }
  parent.add(g);
  return g;
}

function clothMat(hex, rough = 0.72, metal = 0.08) {
  return new THREE.MeshStandardMaterial({ color: hex, roughness: rough, metalness: metal });
}

function skinMat(hex) {
  return new THREE.MeshStandardMaterial({ color: hex, roughness: 0.56, metalness: 0.03 });
}

/** Smooth continuous Lathe torso (pelvis -> waist -> chest -> sloped shoulders -> neck base) */
function makeBlendedTorso(cfg, matBody) {
  const w = cfg.shoulderW || 0.42;
  const waist = cfg.waistW || 0.28;
  const hip = cfg.hipW || 0.34;
  const pts = [
    new THREE.Vector2(0.01, 0.00),
    new THREE.Vector2(hip, 0.04),
    new THREE.Vector2(hip * 0.96, 0.24),
    new THREE.Vector2(waist, 0.48),
    new THREE.Vector2(w * 0.96, 0.92),
    new THREE.Vector2(w * 0.78, 1.06),
    new THREE.Vector2(0.145, 1.14), // Seamless neck root!
    new THREE.Vector2(0.125, 1.24),
  ];
  const geo = new THREE.LatheGeometry(pts, 24);
  geo.scale(1.0, 1.0, cfg.chestDepth || 0.66);
  const mesh = new THREE.Mesh(geo, matBody);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/** Build a smoothly blended 2-segment arm (deltoid cap -> upper arm -> seamless elbow -> forearm -> hand) */
function makeBlendedArm(side, cfg, matSleeve, matSkin, matTrim) {
  const root = new THREE.Group();
  const rSh = cfg.armR || 0.115;
  const rEl = rSh * 0.84;
  const rWr = rSh * 0.68;
  const L1 = cfg.upperArmL || 0.46;
  const L2 = cfg.foreArmL || 0.44;

  // Deltoid shoulder blend sphere embedded smoothly into torso shoulder
  const deltoid = new THREE.Mesh(new THREE.SphereGeometry(rSh * 1.14, 18, 14), matSleeve);
  deltoid.scale.set(1.05, 1.12, 0.96);
  deltoid.castShadow = true;
  root.add(deltoid);

  // Upper arm tapered cylinder
  const upper = new THREE.Mesh(new THREE.CylinderGeometry(rSh, rEl, L1, 16), matSleeve);
  upper.position.y = -L1 * 0.5;
  upper.castShadow = true;
  root.add(upper);

  // Seamless elbow joint (exact same radius as upper bottom & forearm top!)
  const elbowG = new THREE.Group();
  elbowG.position.y = -L1;
  root.add(elbowG);

  const elbowCap = new THREE.Mesh(new THREE.SphereGeometry(rEl * 1.01, 16, 12), matSleeve);
  elbowG.add(elbowCap);

  // Decorative cuff band at sleeve end
  const cuff = new THREE.Mesh(new THREE.CylinderGeometry(rEl * 1.07, rEl * 1.07, 0.055, 16), matTrim);
  cuff.position.y = -0.02;
  elbowG.add(cuff);

  // Forearm (skin or armored bracer)
  const fore = new THREE.Mesh(new THREE.CylinderGeometry(rEl * 0.92, rWr, L2, 16), matSkin);
  fore.position.y = -L2 * 0.5;
  fore.castShadow = true;
  elbowG.add(fore);

  // Sculpted hand + thumb
  const handG = new THREE.Group();
  handG.position.y = -L2;
  elbowG.add(handG);
  const palm = new THREE.Mesh(new THREE.SphereGeometry(rWr * 1.18, 14, 12), matSkin);
  palm.scale.set(0.95, 1.25, 0.78);
  handG.add(palm);

  return { root, elbowG, handG };
}

/** Build a smoothly blended 2-segment leg (hip cap -> thigh -> smooth knee -> shin -> sculpted boot) */
function makeBlendedLeg(cfg, matPants, matBoot) {
  const root = new THREE.Group();
  const rTh = cfg.legR || 0.135;
  const rKn = rTh * 0.84;
  const rAn = rTh * 0.68;
  const L1 = 0.50, L2 = 0.48;

  const hip = new THREE.Mesh(new THREE.SphereGeometry(rTh * 1.05, 14, 12), matPants);
  root.add(hip);

  const thigh = new THREE.Mesh(new THREE.CylinderGeometry(rTh, rKn, L1, 16), matPants);
  thigh.position.y = -L1 * 0.5;
  thigh.castShadow = true;
  root.add(thigh);

  const kneeG = new THREE.Group();
  kneeG.position.y = -L1;
  root.add(kneeG);
  kneeG.add(new THREE.Mesh(new THREE.SphereGeometry(rKn * 1.01, 14, 12), matPants));

  const shin = new THREE.Mesh(new THREE.CylinderGeometry(rKn, rAn, L2, 16), matPants);
  shin.position.y = -L2 * 0.5;
  shin.castShadow = true;
  kneeG.add(shin);

  // Sculpted traditional boot
  const bootG = new THREE.Group();
  bootG.position.y = -L2;
  kneeG.add(bootG);
  const ankle = new THREE.Mesh(new THREE.CylinderGeometry(rAn * 1.08, rAn * 1.15, 0.14, 14), matBoot);
  ankle.position.y = 0.04;
  bootG.add(ankle);
  const toe = new THREE.Mesh(new THREE.SphereGeometry(rAn * 1.18, 14, 10), matBoot);
  toe.scale.set(0.95, 0.62, 1.55);
  toe.position.set(0, -0.02, 0.08);
  bootG.add(toe);

  return { root, kneeG };
}

/**
 * Sculpt a UNIQUE, CONTINUOUS single-mesh 3D head & face for each character!
 * Zero separate bubble cheeks or floating jaw balls — vertices of a high-res skull are
 * smoothly sculpted per character (heroic square jaw, sharp aristocratic V-jaw, delicate heart face, noble elder).
 */
function buildSculptedHead(role, mats, matSkin) {
  const headG = new THREE.Group();

  // Seamless tapered neck joining torso collar cleanly into skull base!
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.112, 0.145, 0.25, 18), matSkin);
  neck.position.y = 0.05;
  headG.add(neck);

  const skullCenterY = 0.35;
  const profile = {
    son_tinh:  { w: 0.96, h: 1.06, d: 0.96, jawTaper: 0.78, chinPush: 0.045, cheekSharp: 0.025, noseL: 0.068, browBold: 1.05, eyeScale: 1.02, iris: '#3b200e', blush: 0.0 },
    thuy_tinh: { w: 0.87, h: 1.12, d: 0.94, jawTaper: 0.58, chinPush: 0.062, cheekSharp: 0.042, noseL: 0.078, browBold: 1.05, eyeScale: 0.98, iris: '#06b6d4', blush: 0.0 },
    vua_hung:  { w: 1.02, h: 1.04, d: 0.98, jawTaper: 0.84, chinPush: 0.035, cheekSharp: 0.020, noseL: 0.075, browBold: 1.15, eyeScale: 0.95, iris: '#291a0d', blush: 0.0 },
    my_nuong:  { w: 0.85, h: 0.99, d: 0.90, jawTaper: 0.56, chinPush: 0.032, cheekSharp: 0.018, noseL: 0.050, browBold: 0.52, eyeScale: 1.16, iris: '#1e140c', blush: 0.42 },
    thai_bach: { w: 0.95, h: 1.05, d: 0.95, jawTaper: 0.74, chinPush: 0.035, cheekSharp: 0.015, noseL: 0.070, browBold: 0.90, eyeScale: 0.94, iris: '#1e293b', blush: 0.0 },
  }[role] || { w: 0.94, h: 1.04, d: 0.94, jawTaper: 0.72, chinPush: 0.04, cheekSharp: 0.02, noseL: 0.068, browBold: 0.9, eyeScale: 1.0, iris: '#1f1610', blush: 0.0 };

  // SINGLE CONTINUOUS VERTEX-SCULPTED HEAD MESH (Zero bubble cheeks, zero jaw seam!)
  const headGeo = new THREE.SphereGeometry(0.265, 32, 24);
  const hp = headGeo.attributes.position;
  for (let i = 0; i < hp.count; i++) {
    let x = hp.getX(i), y = hp.getY(i), z = hp.getZ(i);
    const yn = y / 0.265; // -1 (chin) .. +1 (crown)
    // Smoothly taper lower half into character's unique jaw/chin silhouette
    let xScale = profile.w;
    if (yn < 0.0) {
      const tLow = -yn;
      xScale *= (1.0 - (1.0 - profile.jawTaper) * Math.pow(tLow, 1.35));
      if (z > 0) z += profile.chinPush * Math.sin(tLow * Math.PI) * (z / 0.265);
    }
    // Subtle sculpted cheekbone plane & slightly recessed eye sockets for real 3D face depth!
    if (z > 0.05 && yn > -0.25 && yn < 0.15) {
      xScale += profile.cheekSharp * Math.cos((yn + 0.05) * Math.PI * 2.5);
    }
    if (z > 0.14 && yn > -0.04 && yn < 0.22 && Math.abs(x) > 0.04 && Math.abs(x) < 0.16) {
      z -= 0.016; // gentle realistic eye socket indentation!
    }
    hp.setXYZ(i, x * xScale, y * profile.h, z * profile.d);
  }
  headGeo.computeVertexNormals();
  const headMesh = new THREE.Mesh(headGeo, matSkin);
  headMesh.position.y = skullCenterY;
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  addDelicateInkOutline(headMesh, 1.024, '#1b1416');
  headG.add(headMesh);

  for (const sx of [-1, 1]) {
    // Subtle soft blush plane flush on Mỵ Nương's cheeks
    if (profile.blush > 0) {
      const bl = new THREE.Mesh(
        new THREE.SphereGeometry(0.046, 12, 10),
        new THREE.MeshStandardMaterial({ color: '#fb7185', roughness: 0.75, transparent: true, opacity: 0.26 })
      );
      bl.position.set(sx * 0.125, skullCenterY - 0.055, 0.212);
      bl.scale.set(1.15, 0.55, 0.18);
      headG.add(bl);
    }
    // Anatomically sculpted 3D Ears (helix + concha + lobe, or ribbed sea-fins for Thủy Tinh!)
    const earG = makeSculptedEar(sx, matSkin, mats, role === 'thuy_tinh');
    earG.position.set(sx * (role === 'thuy_tinh' ? 0.235 : 0.242 * profile.w), skullCenterY - 0.01, -0.01);
    headG.add(earG);
  }

  // Sculpted 3D Nose bridge smoothly emerging from center of face
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.032, profile.noseL * 1.45, 12), matSkin);
  nose.position.set(0, skullCenterY - 0.025, 0.245 * profile.d);
  nose.rotation.x = Math.PI * 0.42;
  headG.add(nose);

  // Expressive Sculpted Eyes seated cleanly on front of face (100% clear of hair!)
  const eyes = [];
  const matWhite = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.16 });
  const matIris = new THREE.MeshStandardMaterial({
    color: profile.iris, roughness: 0.15,
    emissive: role === 'thuy_tinh' ? '#06b6d4' : '#000000',
    emissiveIntensity: role === 'thuy_tinh' ? 0.65 : 0.0,
  });
  const matPupil = new THREE.MeshStandardMaterial({ color: '#05070a', roughness: 0.08 });
  const matCatch = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const matBrow = clothMat(role === 'vua_hung' || role === 'thai_bach' ? '#f1f5f9' : role === 'thuy_tinh' ? '#0c4a6e' : '#181412', 0.72);

  const brows = [];
  for (const sx of [-1, 1]) {
    const eg = new THREE.Group();
    eg.position.set(sx * 0.095 * profile.w, skullCenterY + 0.028, 0.228 * profile.d);
    eg.scale.setScalar(profile.eyeScale);
    headG.add(eg);

    const scl = new THREE.Mesh(new THREE.SphereGeometry(0.048, 16, 12), matWhite);
    scl.scale.set(1.16, 0.88, 0.58);
    eg.add(scl);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.031, 14, 10), matIris);
    iris.position.set(0, 0, 0.019);
    iris.scale.set(1.0, 1.0, 0.45);
    eg.add(iris);
    const pup = new THREE.Mesh(new THREE.SphereGeometry(0.017, 12, 10), matPupil);
    pup.position.set(0, 0, 0.029);
    eg.add(pup);
    const catchL = new THREE.Mesh(new THREE.SphereGeometry(0.009, 8, 8), matCatch);
    catchL.position.set(0.011, 0.012, 0.038);
    eg.add(catchL);
    // Crisp upper lash line for expressive anime/Pixar definition
    const lash = new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.007, 6, 14, Math.PI), matBrow);
    lash.position.set(0, 0.008, 0.014);
    lash.scale.set(1.15, 0.85, 1);
    eg.add(lash);
    eyes.push(eg);

    // Sculpted 3D eyebrow ridge well above eye
    const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.013 * profile.browBold, 0.086, 6, 10), matBrow);
    brow.position.set(sx * 0.098 * profile.w, skullCenterY + 0.094, 0.242 * profile.d);
    brow.rotation.z = Math.PI * 0.5 + (role === 'thuy_tinh' ? -sx * 0.20 : 0);
    headG.add(brow);
    brows.push({ mesh: brow, sx, baseY: skullCenterY + 0.094 });
  }

  // Expressive sculpted lips / mouth seated cleanly outside sculpted chin surface
  const mouth = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.014, 0.068, 6, 10),
    clothMat(role === 'my_nuong' ? '#e11d48' : role === 'thuy_tinh' ? '#1e3a5f' : '#7c2d12', 0.42)
  );
  mouth.position.set(0, skullCenterY - 0.110, (0.258 + profile.chinPush * 0.72) * profile.d);
  mouth.rotation.z = Math.PI * 0.5;
  headG.add(mouth);

  // Layered Multi-Strand Sculpted Beards & Curled Mustaches for Vua Hùng & Thái Bạch Kim Tinh!
  if (role === 'vua_hung' || role === 'thai_bach') {
    const matBeard = clothMat('#f8fafc', 0.64);
    makeSculptedBeard(headG, skullCenterY, matBeard, role === 'thai_bach');
  }

  // ---- MULTI-STRAND CURVED VOLUMETRIC HAIR & CROWNS (Zero primitive single-cone hair!) ----
  const hairSwayNodes = [];
  const matHairDark = new THREE.MeshStandardMaterial({ color: '#171312', roughness: 0.48, metalness: 0.10 });
  const matHairBlue = new THREE.MeshStandardMaterial({ color: '#0c4a6e', roughness: 0.30, metalness: 0.34 });
  const matHairWhite = new THREE.MeshStandardMaterial({ color: '#f1f5f9', roughness: 0.50, metalness: 0.08 });

  // Helper: populate curved tapered crown-to-back hair locks hugging the skull cleanly!
  const addLayeredBackLocks = (matH, count, len, spread, waveAmp, yStart = skullCenterY + 0.22) => {
    for (let i = 0; i < count; i++) {
      const u = count === 1 ? 0 : (i / (count - 1)) * 2 - 1; // -1 .. +1
      const ang = u * spread;
      const sx = Math.sin(ang) * 0.255;
      const sz = -Math.cos(ang) * 0.255;
      const strand = makeTaperedStrand([
        [sx * 0.65, yStart, sz * 0.65],
        [sx * 1.06, skullCenterY + 0.02, sz * 1.06],
        [sx * 1.16 + Math.sin(i * 1.7) * waveAmp, skullCenterY - len * 0.55, sz * 1.12 - 0.06],
        [sx * 1.02 - Math.sin(i * 1.7) * waveAmp, skullCenterY - len, sz * 1.02 - 0.12],
      ], 0.056, 0.010, matH, 7, 12);
      headG.add(strand);
      hairSwayNodes.push({ node: strand, baseZ: 0 });
    }
  };

  if (role === 'son_tinh') {
    const hCap = new THREE.Mesh(new THREE.SphereGeometry(0.274, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.46), matHairDark);
    hCap.position.set(0, skullCenterY + 0.048, -0.028); hCap.rotation.x = -0.46;
    headG.add(hCap);
    // Sweeping parted bangs framing heroic forehead & temples
    for (const [dir, bx] of [[-1, -0.14], [1, 0.14], [-1, -0.22], [1, 0.22]]) {
      const bang = makeTaperedStrand([
        [bx * 0.35, skullCenterY + 0.24, 0.14],
        [bx * 0.92, skullCenterY + 0.15, 0.21],
        [bx * 1.12, skullCenterY + 0.01, 0.11],
      ], 0.036, 0.008, matHairDark, 7, 10);
      headG.add(bang);
    }
    addLayeredBackLocks(matHairDark, 7, 0.42, 1.35, 0.035);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.248, 0.024, 12, 28), mats.gold);
    band.position.set(0, skullCenterY + 0.175, -0.01); band.rotation.x = Math.PI * 0.5 - 0.22;
    headG.add(band);
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.052, 1), mats.jade);
    gem.position.set(0, skullCenterY + 0.19, 0.238);
    headG.add(gem);
    // Curved tapered Đông Sơn Lạc feathers!
    for (const [fx, curveX, col] of [[-0.06, -0.14, '#f59e0b'], [0.05, 0.13, '#10b981']]) {
      const f = makeTaperedStrand([
        [fx, skullCenterY + 0.25, 0.02],
        [fx + curveX * 0.55, skullCenterY + 0.48, 0.00],
        [fx + curveX, skullCenterY + 0.68, -0.05],
      ], 0.032, 0.004, clothMat(col, 0.42, 0.25), 6, 10);
      headG.add(f);
      hairSwayNodes.push({ node: f, baseZ: 0 });
    }
  } else if (role === 'thuy_tinh') {
    const hCap = new THREE.Mesh(new THREE.SphereGeometry(0.264, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.46), matHairBlue);
    hCap.position.set(0, skullCenterY + 0.052, -0.032); hCap.scale.set(0.90, 1.08, 0.94); hCap.rotation.x = -0.48;
    headG.add(hCap);
    // Swept sharp aqua bangs framing fierce face + 9 flowing undulating ocean-wave locks!
    for (const sx of [-1, 1]) {
      const bang = makeTaperedStrand([
        [sx * 0.05, skullCenterY + 0.25, 0.12],
        [sx * 0.18, skullCenterY + 0.15, 0.19],
        [sx * 0.23, skullCenterY - 0.08, 0.06],
      ], 0.034, 0.007, matHairBlue, 7, 10);
      headG.add(bang);
    }
    addLayeredBackLocks(matHairBlue, 9, 0.62, 1.45, 0.065);
    const crownBase = new THREE.Mesh(new THREE.TorusGeometry(0.224, 0.026, 12, 24), mats.gold);
    crownBase.position.set(0, skullCenterY + 0.205, -0.01); crownBase.rotation.x = Math.PI * 0.5 - 0.16;
    headG.add(crownBase);
    for (let i = -2; i <= 2; i++) {
      const a = i * 0.42;
      const h = 0.29 - Math.abs(i) * 0.05;
      const sp = new THREE.Mesh(new THREE.ConeGeometry(0.034, h, 8), i === 0 ? mats.aquaCrystal : mats.gold);
      sp.position.set(Math.sin(a) * 0.19, skullCenterY + 0.205 + h * 0.5, Math.cos(a) * 0.19 - 0.01);
      headG.add(sp);
    }
  } else if (role === 'vua_hung') {
    const hCap = new THREE.Mesh(new THREE.SphereGeometry(0.274, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.45), matHairWhite);
    hCap.position.set(0, skullCenterY + 0.048, -0.028); hCap.rotation.x = -0.46;
    headG.add(hCap);
    addLayeredBackLocks(matHairWhite, 7, 0.36, 1.30, 0.025);
    const boat = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.23, 0.15, 22), mats.gold);
    boat.position.set(0, skullCenterY + 0.25, -0.01); boat.scale.set(1.14, 1.0, 0.90);
    headG.add(boat);
    const sunRuby = new THREE.Mesh(new THREE.SphereGeometry(0.054, 14, 12), clothMat('#dc2626', 0.2, 0.3));
    sunRuby.position.set(0, skullCenterY + 0.25, 0.255);
    headG.add(sunRuby);
    for (let i = -2; i <= 2; i++) {
      const f = makeTaperedStrand([
        [i * 0.09, skullCenterY + 0.30, 0.0],
        [i * 0.12, skullCenterY + 0.48 - Math.abs(i) * 0.02, -0.01],
        [i * 0.15, skullCenterY + 0.62 - Math.abs(i) * 0.04, -0.03],
      ], 0.026, 0.004, i === 0 ? clothMat('#dc2626', 0.4) : mats.gold, 6, 8);
      headG.add(f);
      hairSwayNodes.push({ node: f, baseZ: 0 });
    }
  } else if (role === 'my_nuong') {
    const hCap = new THREE.Mesh(new THREE.SphereGeometry(0.250, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.48), matHairDark);
    hCap.position.set(0, skullCenterY + 0.048, -0.030); hCap.scale.set(0.89, 1.0, 0.92); hCap.rotation.x = -0.44;
    headG.add(hCap);
    // Graceful parted curtain bangs framing Mỵ Nương's delicate face!
    for (const sx of [-1, 1]) {
      const cBang = makeTaperedStrand([
        [sx * 0.02, skullCenterY + 0.24, 0.15],
        [sx * 0.14, skullCenterY + 0.16, 0.21],
        [sx * 0.21, skullCenterY - 0.06, 0.12],
        [sx * 0.19, skullCenterY - 0.20, 0.05],
      ], 0.032, 0.006, matHairDark, 7, 12);
      headG.add(cBang);
    }
    // Braided coiled high chignon + golden hairpin + 9 cascading flowing back tresses!
    const bunRing = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.042, 12, 20), matHairDark);
    bunRing.position.set(0, skullCenterY + 0.31, -0.05); bunRing.rotation.x = Math.PI * 0.42;
    headG.add(bunRing);
    const bunCore = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 12), matHairDark);
    bunCore.position.set(0, skullCenterY + 0.33, -0.05);
    headG.add(bunCore);
    addLayeredBackLocks(matHairDark, 9, 0.68, 1.38, 0.045);
    const tiara = new THREE.Mesh(new THREE.TorusGeometry(0.212, 0.018, 12, 24), mats.gold);
    tiara.position.set(0, skullCenterY + 0.175, -0.01); tiara.rotation.x = Math.PI * 0.5 - 0.22;
    headG.add(tiara);
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.46, 10), mats.gold);
    pin.position.set(0, skullCenterY + 0.34, -0.05); pin.rotation.z = Math.PI * 0.5 - 0.12;
    headG.add(pin);
  } else {
    const hCap = new THREE.Mesh(new THREE.SphereGeometry(0.268, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.46), matHairWhite);
    hCap.position.set(0, skullCenterY + 0.048, -0.028); hCap.rotation.x = -0.45;
    headG.add(hCap);
    addLayeredBackLocks(matHairWhite, 7, 0.52, 1.35, 0.032);
    const bunRing = new THREE.Mesh(new THREE.TorusGeometry(0.078, 0.036, 10, 18), matHairWhite);
    bunRing.position.set(0, skullCenterY + 0.32, -0.03); bunRing.rotation.x = Math.PI * 0.45;
    headG.add(bunRing);
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.40, 10), mats.gold);
    pin.position.set(0, skullCenterY + 0.34, -0.03); pin.rotation.z = Math.PI * 0.5;
    headG.add(pin);
  }

  return { headG, eyes, brows, mouth, hairSwayNodes };
}

/** Build detailed PBR 3D weapon/prop held in right hand */
function buildWeapon3D(propName, mats) {
  const g = new THREE.Group();
  if (!propName || propName === 'none') return g;

  if (propName === 'mountain_staff') {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 2.35, 14), mats.bark);
    pole.position.y = 0.35;
    g.add(pole);
    for (const ry of [-0.3, 0.25, 0.8, 1.25]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.012, 8, 16), mats.gold);
      ring.position.y = ry; ring.rotation.x = Math.PI * 0.5;
      g.add(ring);
    }
    const jadeCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 1), mats.jade);
    jadeCrystal.scale.set(0.85, 1.35, 0.85);
    jadeCrystal.position.y = 1.62;
    g.add(jadeCrystal);
    // Soft smooth Gaussian volumetric glow (ZERO hard circle edge!)
    const glow = makeSoftGlowSprite([167, 243, 208], [16, 185, 129], 1.45, 0.72);
    glow.position.y = 1.62;
    g.add(glow);
    const pt = new THREE.PointLight('#34d399', 2.2, 4.5, 2);
    pt.position.y = 1.62;
    g.add(pt);
  } else if (propName === 'trident_sea') {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.032, 2.45, 14), mats.platinum);
    pole.position.y = 0.38;
    g.add(pole);
    const guard = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 12), mats.aquaCrystal);
    guard.position.y = 1.56;
    g.add(guard);
    const midProng = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.52, 8), mats.gold);
    midProng.position.y = 1.88;
    g.add(midProng);
    for (const sx of [-1, 1]) {
      const arm = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.022, 8, 16, Math.PI * 0.65), mats.gold);
      arm.position.set(sx * 0.14, 1.72, 0);
      arm.rotation.z = sx > 0 ? -Math.PI * 0.5 : Math.PI * 0.85;
      g.add(arm);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.28, 8), mats.gold);
      tip.position.set(sx * 0.24, 1.84, 0);
      tip.rotation.z = -sx * 0.15;
      g.add(tip);
    }
    const glow = makeSoftGlowSprite([224, 242, 254], [14, 165, 233], 1.65, 0.75);
    glow.position.y = 1.78;
    g.add(glow);
    const pt = new THREE.PointLight('#38bdf8', 2.6, 5.0, 2);
    pt.position.y = 1.78;
    g.add(pt);
  } else if (propName === 'royal_scepter') {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.030, 1.15, 12), mats.gold);
    shaft.position.y = 0.35;
    g.add(shaft);
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.105, 16, 14), mats.gold);
    orb.position.y = 0.96;
    g.add(orb);
    const glow = makeSoftGlowSprite([254, 249, 195], [245, 158, 11], 0.9, 0.55);
    glow.position.y = 0.96;
    g.add(glow);
  } else if (propName === 'scroll_gold') {
    const paper = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.32, 0.03), clothMat('#fef3c7', 0.65));
    paper.position.set(0, 0.18, 0.12);
    g.add(paper);
    for (const sx of [-0.22, 0.22]) {
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.40, 10), mats.gold);
      rod.position.set(sx, 0.18, 0.12);
      g.add(rod);
    }
    const glow = makeSoftGlowSprite([255, 251, 210], [250, 204, 21], 1.25, 0.68);
    glow.position.set(0, 0.18, 0.16);
    g.add(glow);
  }
  return g;
}

/**
 * Create a complete Sculpted 3D Character (`son_tinh`, `thuy_tinh`, `vua_hung`, `my_nuong`, `thai_bach`)
 * grounded cleanly at local y = 0.
 */
export function createSculptedCharacter3D(role, mats, cfg = {}) {
  const specs = {
    son_tinh:  { skin: '#d89b6e', bodyMat: mats.sonTinhArmor, sleeveHex: '#14532d', pantsHex: '#292524', cloakHex: '#0f4725', trimMat: mats.gold, shoulderW: 0.44, waistW: 0.30, hipW: 0.34, scale: 1.06 },
    thuy_tinh: { skin: '#c4e2f0', bodyMat: mats.thuyTinhArmor, sleeveHex: '#075985', pantsHex: '#0c2340', cloakHex: '#0284c7', trimMat: mats.aquaCrystal, shoulderW: 0.42, waistW: 0.26, hipW: 0.31, scale: 1.06 },
    vua_hung:  { skin: '#e2b691', bodyMat: clothMat('#881318', 0.62, 0.16), sleeveHex: '#881318', pantsHex: '#450a0a', cloakHex: '#6e0d12', trimMat: mats.gold, shoulderW: 0.46, waistW: 0.35, hipW: 0.38, scale: 1.04 },
    my_nuong:  { skin: '#f6d5bc', bodyMat: clothMat('#be123c', 0.54, 0.14), sleeveHex: '#be123c', pantsHex: '#881337', cloakHex: '#fda4af', trimMat: mats.gold, shoulderW: 0.34, waistW: 0.22, hipW: 0.33, scale: 0.94, armR: 0.088, legR: 0.105 },
    thai_bach: { skin: '#efd2b7', bodyMat: clothMat('#f1f5f9', 0.58, 0.12), sleeveHex: '#e2e8f0', pantsHex: '#94a3b8', cloakHex: '#cbd5e1', trimMat: mats.gold, shoulderW: 0.40, waistW: 0.30, hipW: 0.35, scale: 1.02 },
  };
  const sp = specs[role] || specs.son_tinh;
  const matSkin = skinMat(sp.skin);
  const matSleeve = clothMat(sp.sleeveHex, 0.64, 0.12);
  const matPants = clothMat(sp.pantsHex, 0.78);
  const matBoot = clothMat('#1c1917', 0.65);

  const root = new THREE.Group();
  root.scale.setScalar((cfg.scale || 1.0) * sp.scale);

  const pelvis = new THREE.Group();
  pelvis.position.y = 1.02;
  root.add(pelvis);

  // Seamless Blended Legs
  const legL = makeBlendedLeg(sp, matPants, matBoot);
  legL.root.position.set(-0.15, 0, 0);
  pelvis.add(legL.root);

  const legR = makeBlendedLeg(sp, matPants, matBoot);
  legR.root.position.set(0.15, 0, 0);
  pelvis.add(legR.root);

  // Upper Body Torso Group
  const torsoG = new THREE.Group();
  pelvis.add(torsoG);
  const torsoMesh = makeBlendedTorso(sp, sp.bodyMat);
  torsoG.add(torsoMesh);

  // Draped royal lower skirt / tunic robe concealing hip seam cleanly!
  const skirtLen = (role === 'my_nuong' || role === 'vua_hung' || role === 'thai_bach') ? 0.88 : 0.46;
  const skirt = new THREE.Mesh(
    new THREE.CylinderGeometry(sp.waistW * 1.02, sp.hipW * (role === 'my_nuong' ? 1.55 : 1.24), skirtLen, 22, 1, false),
    sp.bodyMat
  );
  skirt.position.y = 0.24 - skirtLen * 0.5;
  skirt.scale.z = 0.72;
  skirt.castShadow = true;
  torsoG.add(skirt);

  // Ornate bronze/gold waist belt & central medallion!
  const belt = new THREE.Mesh(new THREE.TorusGeometry(sp.waistW * 0.96, 0.042, 10, 24), sp.trimMat);
  belt.position.y = 0.30;
  belt.rotation.x = Math.PI * 0.5;
  belt.scale.y = 0.72;
  torsoG.add(belt);

  if (role === 'son_tinh' || role === 'vua_hung') {
    const chestMed = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.035, 20), mats.gold);
    chestMed.position.set(0, 0.74, 0.255);
    chestMed.rotation.x = Math.PI * 0.5;
    torsoG.add(chestMed);
  }

  // Flowing 3D Sculpted Cloak / Silk Ribbons behind shoulders
  const cloakGeo = new THREE.PlaneGeometry(0.95, 1.65, 8, 12);
  const cloakMat = new THREE.MeshStandardMaterial({
    color: sp.cloakHex, roughness: 0.62, metalness: role === 'thuy_tinh' ? 0.35 : 0.08,
    side: THREE.DoubleSide, transparent: role === 'thuy_tinh', opacity: role === 'thuy_tinh' ? 0.82 : 1.0,
  });
  const cloak = new THREE.Mesh(cloakGeo, cloakMat);
  cloak.position.set(0, 0.32, -0.27);
  cloak.rotation.x = 0.12;
  cloak.castShadow = true;
  torsoG.add(cloak);
  const cloakBasePos = new Float32Array(cloakGeo.attributes.position.array);

  // Seamless Blended Arms (deltoids embedded cleanly into shoulders!)
  const armL = makeBlendedArm(-1, sp, matSleeve, matSkin, sp.trimMat);
  armL.root.position.set(-sp.shoulderW * 0.92, 0.96, 0);
  torsoG.add(armL.root);

  const armR = makeBlendedArm(1, sp, matSleeve, matSkin, sp.trimMat);
  armR.root.position.set(sp.shoulderW * 0.92, 0.96, 0);
  torsoG.add(armR.root);

  // Sculpted Weapon in Right Hand
  const weapon = buildWeapon3D(cfg.prop || 'none', mats);
  weapon.rotation.x = Math.PI * 0.42;
  armR.handG.add(weapon);

  // Sculpted Unique Head seamlessly mounted onto torso neck collar!
  const headParts = buildSculptedHead(role, mats, matSkin);
  headParts.headG.position.set(0, 1.15, 0);
  torsoG.add(headParts.headG);

  return {
    root,
    update(t, st = {}) {
      const pose = st.pose || 'idle';
      const expr = st.expr || 'calm';
      const mouthOpen = st.mouthOpen || 0;
      const wind = st.wind ?? 1.0;

      // Living breathing chest & subtle natural weight shift
      const breathe = Math.sin(t * 2.5 + (cfg.seed || 0)) * 0.018;
      pelvis.position.y = (pose === 'kneel' ? 0.66 : 1.02) + breathe;
      torsoG.rotation.x = pose === 'kneel' ? 0.16 : 0.02 + Math.sin(t * 1.4) * 0.02;
      torsoG.rotation.y = st.turnY ?? 0;

      // Head expressive nod & gaze
      headParts.headG.rotation.x = (st.headPitch || 0) + mouthOpen * 0.08 * Math.sin(t * 8.5);
      headParts.headG.rotation.y = (st.headYaw || 0) + Math.sin(t * 1.1) * 0.05;

      // Natural blinking
      const bc = (t + (cfg.seed || 0) * 0.7) % 3.8;
      const blink = (bc > 3.60 && bc < 3.74) ? Math.sin(((bc - 3.60) / 0.14) * Math.PI) : 0;
      headParts.eyes.forEach((eg) => { eg.scale.y = Math.max(0.12, 1 - blink * 0.88); });

      // Eyebrow emotion (inward-down fierce V-brows for anger/determined!)
      headParts.brows.forEach(({ mesh, sx, baseY }) => {
        if (expr === 'anger' || expr === 'determined') {
          mesh.rotation.z = Math.PI * 0.5 + sx * 0.26;
          mesh.position.y = baseY - 0.012;
        } else if (expr === 'shock') {
          mesh.rotation.z = Math.PI * 0.5 - sx * 0.16;
          mesh.position.y = baseY + 0.022;
        } else if (expr === 'sad') {
          mesh.rotation.z = Math.PI * 0.5 - sx * 0.24;
          mesh.position.y = baseY;
        } else {
          mesh.rotation.z = Math.PI * 0.5;
          mesh.position.y = baseY;
        }
      });

      // Smoothed viseme mouth scaling
      headParts.mouth.scale.set(1 + mouthOpen * 1.8, 1 + mouthOpen * 0.4, 1);

      // Pose-driven seamless arm & leg articulation
      if (pose === 'walk') {
        const c = t * 5.6;
        legL.root.rotation.x = Math.sin(c) * 0.52;
        legL.kneeG.rotation.x = Math.max(0, -Math.cos(c)) * 0.65;
        legR.root.rotation.x = -Math.sin(c) * 0.52;
        legR.kneeG.rotation.x = Math.max(0, Math.cos(c)) * 0.65;
        armL.root.rotation.x = -Math.sin(c) * 0.42;
        armL.elbowG.rotation.x = -0.35;
        armR.root.rotation.x = Math.sin(c) * 0.35 - 0.45;
        armR.elbowG.rotation.x = -0.55;
      } else if (pose === 'attack' || pose === 'cast') {
        const sw = Math.sin(t * 3.8);
        armR.root.rotation.x = -1.65 + sw * 0.55;
        armR.root.rotation.z = -0.25;
        armR.elbowG.rotation.x = -0.35;
        armL.root.rotation.x = -0.55;
        armL.root.rotation.z = 0.42;
        armL.elbowG.rotation.x = -0.50;
        legL.root.rotation.x = -0.28; legR.root.rotation.x = 0.25;
      } else if (pose === 'point' || pose === 'talk') {
        armR.root.rotation.x = -0.95 + Math.sin(t * 3.2) * (0.14 + mouthOpen * 0.16);
        armR.root.rotation.z = -0.18;
        armR.elbowG.rotation.x = -0.55;
        armL.root.rotation.x = -0.22;
        armL.root.rotation.z = 0.18;
        armL.elbowG.rotation.x = -0.45;
        legL.root.rotation.x = 0; legR.root.rotation.x = 0;
        legL.kneeG.rotation.x = 0; legR.kneeG.rotation.x = 0;
      } else if (pose === 'kneel') {
        legL.root.rotation.x = -1.15; legL.kneeG.rotation.x = 1.45;
        legR.root.rotation.x = -0.75; legR.kneeG.rotation.x = 1.25;
        armR.root.rotation.x = -0.65; armR.elbowG.rotation.x = -0.55;
        armL.root.rotation.x = -0.35; armL.elbowG.rotation.x = -0.65;
      } else if (pose === 'shock') {
        armL.root.rotation.x = -1.15; armL.root.rotation.z = 0.55; armL.elbowG.rotation.x = -0.7;
        armR.root.rotation.x = -1.15; armR.root.rotation.z = -0.45; armR.elbowG.rotation.x = -0.6;
        torsoG.rotation.x = -0.16;
      } else {
        // Alive natural standing pose
        armR.root.rotation.x = -0.55 + Math.sin(t * 1.8) * 0.05;
        armR.root.rotation.z = -0.14;
        armR.elbowG.rotation.x = -0.48;
        armL.root.rotation.x = -0.12 + Math.cos(t * 1.5) * 0.04;
        armL.root.rotation.z = 0.16;
        armL.elbowG.rotation.x = -0.32;
        legL.root.rotation.x = 0; legR.root.rotation.x = 0;
        legL.kneeG.rotation.x = 0; legR.kneeG.rotation.x = 0;
      }

      // 3D Wind cloth simulation on cloak vertices!
      const pos = cloakGeo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const bx = cloakBasePos[i * 3];
        const by = cloakBasePos[i * 3 + 1];
        const bz = cloakBasePos[i * 3 + 2];
        const drop = Math.max(0, (0.82 - by) / 1.65);
        const wave = Math.sin(t * 3.6 * wind + by * 2.4 + bx * 2.1) * 0.22 * drop * wind;
        pos.setXYZ(i, bx + wave * 0.35, by, bz - drop * 0.22 + wave);
      }
      pos.needsUpdate = true;
      cloakGeo.computeVertexNormals();

      // Secondary sway on feathers & hair locks
      headParts.hairSwayNodes.forEach(({ node, baseZ }, idx) => {
        node.rotation.z = baseZ + Math.sin(t * 4.2 * wind + idx) * 0.08 * wind;
      });
    },
  };
}

/** 3D Sculpted Luminous White Serpent (Con Trai Long Vương — Hidden Detail #1!) */
export function createWhiteSerpent3D(mats) {
  const g = new THREE.Group();
  const pts = [];
  for (let i = 0; i <= 24; i++) {
    const u = i / 24;
    const ang = u * Math.PI * 3.1;
    const r = 0.85 * (1 - u * 0.55);
    pts.push(new THREE.Vector3(Math.cos(ang) * r, 0.14 + u * 1.15, Math.sin(ang) * r));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  const body = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 0.125, 14, false), mats.diamond);
  body.castShadow = true;
  g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 12), mats.diamond);
  head.scale.set(0.95, 0.72, 1.45);
  head.position.copy(pts[pts.length - 1]).add(new THREE.Vector3(0, 0.04, 0.12));
  g.add(head);
  for (const sx of [-0.08, 0.08]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), mats.jade);
    eye.position.copy(head.position).add(new THREE.Vector3(sx, 0.04, 0.14));
    g.add(eye);
  }
  const glow = makeSoftGlowSprite([224, 242, 254], [52, 211, 153], 2.4, 0.65);
  glow.position.set(0, 0.9, 0);
  g.add(glow);
  return g;
}

/** 3D Sculpted Sacred Wedding Gifts on an Ornate Đông Sơn Bronze Pedestal (Voi 9 Ngà, Gà 9 Cựa, Ngựa 9 Hồng Mao!) */
export function createSacredGifts3D(mats) {
  const root = new THREE.Group();

  // Bronze & Gold Đông Sơn Display Pedestal
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.55, 0.45, 32), mats.bronze);
  ped.position.y = 0.22; ped.receiveShadow = true;
  root.add(ped);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(3.22, 0.07, 12, 48), mats.gold);
  rim.position.y = 0.45; rim.rotation.x = Math.PI * 0.5;
  root.add(rim);

  // 1. LEFT: VOI CHÍN NGÀ (Sculpted White Elephant with ears & 9 gleaming ivory-gold tusks facing 3/4 toward camera!)
  const ele = new THREE.Group();
  ele.position.set(-1.90, 0.45, 0.15);
  ele.rotation.y = -0.65;
  const matEle = clothMat('#ece8df', 0.65);
  const eBody = new THREE.Mesh(new THREE.SphereGeometry(0.64, 20, 16), matEle);
  eBody.scale.set(1.22, 0.92, 0.86); eBody.position.set(0, 0.86, 0); eBody.castShadow = true;
  ele.add(eBody);
  for (const [lx, lz] of [[-0.40, 0.30], [0.40, 0.30], [-0.40, -0.30], [0.40, -0.30]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.135, 0.70, 12), matEle);
    leg.position.set(lx, 0.35, lz); leg.castShadow = true; ele.add(leg);
  }
  const eHead = new THREE.Mesh(new THREE.SphereGeometry(0.43, 18, 14), matEle);
  eHead.position.set(0.72, 1.12, 0); ele.add(eHead);
  for (const ez of [-0.34, 0.34]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.30, 12, 10), matEle);
    ear.scale.set(0.25, 1.15, 0.92); ear.position.set(0.56, 1.10, ez); ele.add(ear);
  }
  // Curved trunk
  const trunkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(1.12, 1.02, 0), new THREE.Vector3(1.38, 0.65, 0), new THREE.Vector3(1.22, 0.38, 0),
  ]);
  ele.add(new THREE.Mesh(new THREE.TubeGeometry(trunkCurve, 14, 0.095, 10, false), matEle));
  // 9 gleaming ivory tusks fanning majestically!
  for (let i = -4; i <= 4; i++) {
    const tusk = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.52, 8), mats.gold);
    tusk.position.set(1.18, 0.92 + Math.abs(i) * 0.02, i * 0.075);
    tusk.rotation.z = -1.25;
    tusk.rotation.y = i * 0.11;
    ele.add(tusk);
  }
  // Royal crimson blanket on elephant's back
  const blanket = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.16, 1.08), mats.royalCarpet);
  blanket.position.set(0, 1.44, 0); ele.add(blanket);
  root.add(ele);

  // 2. CENTER: GÀ CHÍN CỰA (Sculpted Crimson-Gold Rooster with proud tail & 9 golden spurs!)
  const roo = new THREE.Group();
  roo.position.set(0.0, 0.45, 0.55);
  const rBody = new THREE.Mesh(new THREE.SphereGeometry(0.44, 18, 14), clothMat('#b91c1c', 0.52));
  rBody.scale.set(1.15, 0.88, 0.85); rBody.position.set(0, 0.72, 0); rBody.castShadow = true; roo.add(rBody);
  const rHead = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 12), mats.gold);
  rHead.position.set(0.36, 1.12, 0); roo.add(rHead);
  const comb = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.22, 6), clothMat('#ef4444', 0.4));
  comb.position.set(0.36, 1.34, 0); roo.add(comb);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.18, 8), mats.gold);
  beak.position.set(0.58, 1.10, 0); beak.rotation.z = -Math.PI * 0.5; roo.add(beak);
  for (let i = 0; i < 4; i++) {
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.72, 8), clothMat(i % 2 === 0 ? '#15803d' : '#eab308', 0.45));
    tail.position.set(-0.46 - i * 0.06, 1.05 + i * 0.05, (i - 1.5) * 0.08);
    tail.rotation.z = 0.65 + i * 0.14; roo.add(tail);
  }
  for (const lz of [-0.14, 0.14]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.032, 0.52, 10), mats.gold);
    leg.position.set(0, 0.26, lz); roo.add(leg);
    for (let s = 0; s < 4; s++) {
      const spur = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.18, 6), mats.gold);
      spur.position.set(-0.08, 0.12 + s * 0.085, lz); spur.rotation.z = Math.PI * 0.52; roo.add(spur);
    }
  }
  root.add(roo);

  // 3. RIGHT: NGỰA CHÍN HỒNG MAO (Sculpted Highland Stallion with 9 flowing crimson mane plumes!)
  const hor = new THREE.Group();
  hor.position.set(1.95, 0.45, 0.15);
  hor.rotation.y = -0.38;
  const matHor = clothMat('#7c2d12', 0.48, 0.12);
  const hBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.36, 0.82, 12, 16), matHor);
  hBody.rotation.z = Math.PI * 0.5; hBody.position.set(0, 0.98, 0); hBody.castShadow = true; hor.add(hBody);
  for (const [lx, lz] of [[-0.45, 0.22], [0.45, 0.22], [-0.45, -0.22], [0.45, -0.22]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.064, 0.85, 10), matHor);
    leg.position.set(lx, 0.42, lz); leg.castShadow = true; hor.add(leg);
  }
  const hNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 0.68, 12), matHor);
  hNeck.position.set(-0.56, 1.36, 0); hNeck.rotation.z = 0.35; hor.add(hNeck);
  const hHead = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 0.34, 10, 12), matHor);
  hHead.position.set(-0.82, 1.56, 0); hHead.rotation.z = 1.05; hor.add(hHead);
  // 9 Crimson Mane Plumes (Hồng Mao!)
  for (let m = 0; m < 6; m++) {
    const plume = new THREE.Mesh(new THREE.ConeGeometry(0.058, 0.34, 8), clothMat('#ef4444', 0.45));
    plume.position.set(-0.44 - m * 0.06, 1.24 + m * 0.085, 0);
    plume.rotation.z = -0.95; hor.add(plume);
  }
  root.add(hor);

  // Warm soft golden spotlight halo over the 3 sacred gifts
  const glow = makeSoftGlowSprite([254, 243, 199], [245, 158, 11], 6.5, 0.42);
  glow.position.set(0, 1.8, -0.4);
  root.add(glow);

  return root;
}

/** 3D Forged-Iron River Net Barrier (Lưới Sắt Sông Từ Liêm — Hidden Detail #3!) */
export function createIronNet3D(mats) {
  const g = new THREE.Group();
  // Heavy iron-bound timber river pylons
  for (const px of [-3.6, -1.2, 1.2, 3.6]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 3.2, 12), mats.iron);
    post.position.set(px, 1.2, 0); post.castShadow = true;
    g.add(post);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), mats.bronze);
    cap.position.set(px, 2.82, 0);
    g.add(cap);
  }
  // Interlocking forged-iron chains & net grid
  for (let y = 0.25; y <= 2.45; y += 0.38) {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 7.2, 8), mats.iron);
    bar.rotation.z = Math.PI * 0.5; bar.position.set(0, y, 0);
    g.add(bar);
  }
  for (let x = -3.4; x <= 3.4; x += 0.42) {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 2.45, 8), mats.iron);
    bar.position.set(x, 1.35, 0);
    g.add(bar);
  }
  return g;
}

/** Sculpted Seated Patinated Bronze Buddha / Mountain Saint Statue atop Stone Lotus Shrine! */
export function createBronzeMountainStatue3D(mats) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.55, 0.65, 20), mats.stone);
  base.position.y = 0.32; g.add(base);
  const lotus = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 0.86, 0.36, 20), mats.bronzeStatue);
  lotus.position.y = 0.82; g.add(lotus);
  // Crossed meditation legs
  const legs = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.22, 12, 24), mats.bronzeStatue);
  legs.rotation.x = Math.PI * 0.5; legs.scale.set(1.25, 0.88, 1.0);
  legs.position.set(0, 1.14, 0.08); g.add(legs);
  // Draped shoulders & sculpted torso
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.54, 0.96, 18), mats.bronzeStatue);
  torso.position.y = 1.66; g.add(torso);
  for (const sx of [-0.46, 0.46]) {
    const sh = new THREE.Mesh(new THREE.SphereGeometry(0.20, 14, 12), mats.bronzeStatue);
    sh.position.set(sx, 2.02, 0); g.add(sh);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.42, 8, 12), mats.bronzeStatue);
    arm.position.set(sx * 0.78, 1.58, 0.22); arm.rotation.z = sx * 0.48; arm.rotation.x = 0.45; g.add(arm);
  }
  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 12), mats.gold);
  orb.position.set(0, 1.46, 0.42); g.add(orb);
  // Sculpted serene head & ushnisha topknot
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 18, 14), mats.bronzeStatue);
  head.position.y = 2.44; g.add(head);
  const topknot = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), mats.bronzeStatue);
  topknot.position.y = 2.74; g.add(topknot);
  // Engraved golden dharma halo behind statue head
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.052, 10, 32), mats.gold);
  halo.position.set(0, 2.46, -0.24); g.add(halo);
  const glow = makeSoftGlowSprite([254, 240, 138], [217, 119, 6], 3.2, 0.42);
  glow.position.set(0, 2.46, -0.28); g.add(glow);
  return g;
}
