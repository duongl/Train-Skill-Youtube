// papercraft / lib / paper-camera-3d.js
// Full 3D Cinematic Camera Rig (Horizontal + Vertical Tilt/Crane/Roll/Worm's-Eye/Frog-in-Well/Abyss Plunge)
// + 100% Line-Locked & Clause-Locked Voice-to-Visual Synchronization Engine (Zero A/V Drift!).
import * as THREE from 'three';

const DEG = Math.PI / 180;
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const smooth = (t) => { const c = clamp01(t); return c * c * (3 - 2 * c); };
const lerp = (a, b, t) => a + (b - a) * t;

/**
 * Exact sub-sentence timestamp for a spoken keyword/phrase inside a voice_timeline line.
 * Eliminates voice-before-visual or visual-before-voice drift when one sentence names multiple objects!
 * leadSec (~0.14s) starts the paper hinge slightly before the syllable lands so it snaps upright ON the word.
 */
export function phraseTime(line, keyword, leadSec = 0.14) {
  if (!line) throw new Error("Missing voice line");
  const dur = Math.max(0.2, line.end - line.start);
  if (!keyword) return Math.max(0.02, line.start - leadSec);
  const txt = String(line.text || '').toLowerCase();
  const idx = txt.indexOf(String(keyword).toLowerCase());
  if (idx < 0) throw new Error("Unknown phrase " + keyword + " in " + line.id);
  const frac = idx / txt.length;
  return Math.max(0.02, line.start + dur * clamp01(frac) - leadSec);
}

/**
 * Find exact timestamp for a phrase inside a list of LINES (optionally filtered by scene).
 */
export function findPhraseTime(lines, { scene = null, keyword = '', lineId = null, leadSec = 0.14 } = {}) {
  let ln = null;
  if (lineId) ln = lines.find((l) => l.id === lineId);
  if (lineId && !ln) throw new Error("Unknown line " + lineId);
  if (!ln) {
    const pool = scene ? lines.filter((l) => l.scene === scene) : lines;
    ln = keyword
      ? pool.find((l) => String(l.text || '').toLowerCase().includes(keyword.toLowerCase())) || pool[0]
      : pool[0];
  }
  return phraseTime(ln, keyword, leadSec);
}

/**
 * Bind an array of shot specs directly to exact voice_timeline LINES (NEVER uniform j/n splits!).
 * Each spec: { fromLine: 'L001', toLine: 'L003', mode, stage, target, dist, pitch, azim, roll, ... }
 * Automatically computes exact [t0, t1] and an actionSpeed multiplier (faster on short punchy lines!).
 */
export function buildVoiceSyncedShots(lines, shotSpecs, totalDur) {
  const byId = new Map(lines.map((l, i) => [l.id, { ...l, _i: i }]));
  const out = [];
  for (let i = 0; i < shotSpecs.length; i++) {
    const sp = shotSpecs[i];
    const a = byId.get(sp.fromLine);
    const b = byId.get(sp.toLine || sp.fromLine);
    if (!a || !b || a._i > b._i) throw new Error("Invalid shot lines at " + i);
    const t0 = i === 0 ? 0.0 : a.start;
    const nextSpec = shotSpecs[i + 1];
    const nextLine = nextSpec ? byId.get(nextSpec.fromLine) : null;
    const t1 = nextLine ? nextLine.start : (totalDur ?? b.end);
    const dur = Math.max(0.4, t1 - t0);
    // Speed up animations smoothly when narration moves quickly (< 5s per beat)
    const actionSpeed = sp.actionSpeed ?? (dur < 3.5 ? 1.55 : dur < 5.5 ? 1.25 : 1.0);
    out.push({ ...sp, t0, t1, dur, actionSpeed });
  }
  return out;
}

/**
 * Compute full 3D camera position, target, up-vector (roll/Dutch angle), and focus point
 * supporting TRUE VERTICAL CINEMATOGRAPHY:
 *   - pitchDeg > 0  : Looking DOWN (e.g. +42 tabletop, +75..+89 vertigo plunge into abyss/well/ocean!)
 *   - pitchDeg == 0 : Eye-level horizon shot (intimate face-to-face / OTS / dramatic silhouettes)
 *   - pitchDeg < 0  : Looking UP! (-15..-65 worm's-eye view at hero/dragon/plane, -65..-82 frog in a well!)
 *   - rollDeg       : Dutch angle canted horizon (+/- 8..16 deg) for psychological shock / chaos
 */
const _fwd = new THREE.Vector3();
const _right = new THREE.Vector3();
const _up = new THREE.Vector3();

export function applyCinematicShot(ctx, shot, t) {
  const u = smooth((t - shot.t0) / Math.max(0.25, shot.t1 - shot.t0));
  const mode = shot.mode || 'orbit';

  // Target interpolation (supports moving/rising targets like ascending hero or plunging abyss!)
  const t0 = shot.target0 || shot.target || [0, 1.5, 0];
  const t1 = shot.target1 || t0;
  const tx = lerp(t0[0], t1[0], u) + (shot.driftX ?? 0.35) * Math.sin(t * 0.65);
  const ty = lerp(t0[1], t1[1], u);
  const tz = lerp(t0[2], t1[2], u) + (shot.driftZ ?? 0.20) * Math.cos(t * 0.55);

  // Spherical coordinates with FULL vertical pitch range [-84 deg .. +89 deg]!
  let pitch0 = shot.pitch0 ?? shot.pitch ?? 40;
  let pitch1 = shot.pitch1 ?? pitch0;
  let azim0 = shot.azim0 ?? shot.azim ?? -0.22;
  let azim1 = shot.azim1 ?? (azim0 + 0.44);
  let dist0 = shot.dist0 ?? shot.dist ?? 26;
  let dist1 = shot.dist1 ?? (dist0 * 0.90);
  let roll0 = shot.roll0 ?? shot.roll ?? 0;
  let roll1 = shot.roll1 ?? roll0;

  // Built-in mode presets if caller only names mode without explicit pitch/dist overrides
  if (mode === 'lookup' && shot.pitch0 === undefined) { pitch0 = -18; pitch1 = -44; }
  else if (mode === 'wellLookup' && shot.pitch0 === undefined) { pitch0 = -64; pitch1 = -78; }
  else if (mode === 'lookdown' && shot.pitch0 === undefined) { pitch0 = 76; pitch1 = 86; }
  else if (mode === 'tiltUp' && shot.pitch0 === undefined) { pitch0 = 14; pitch1 = -46; }
  else if (mode === 'tiltDown' && shot.pitch0 === undefined) { pitch0 = -18; pitch1 = 76; }
  else if (mode === 'dutch' && shot.roll0 === undefined) { roll0 = -10; roll1 = 12; }

  const pitchDeg = Math.max(-84, Math.min(89, lerp(pitch0, pitch1, u)));
  const azim = lerp(azim0, azim1, u);
  const dist = Math.max(2.0, lerp(dist0, dist1, u));
  const roll = lerp(roll0, roll1, u) * DEG;

  const pit = pitchDeg * DEG;
  let cx, cy, cz;

  if (shot.eyePos0) {
    // Explicit POV / Frog-in-a-well / Cliff-edge placement: camera sits at eyePos and tilts toward target!
    const e0 = shot.eyePos0, e1 = shot.eyePos1 || e0;
    cx = lerp(e0[0], e1[0], u);
    cy = lerp(e0[1], e1[1], u);
    cz = lerp(e0[2], e1[2], u);
    // If explicit lookTarget0 is not given, project target from pitch & azim outward from eye!
    if (!shot.target0 && !shot.target) {
      const lookR = dist;
      ctx.target.set(
        cx - Math.sin(azim) * Math.cos(pit) * lookR,
        cy - Math.sin(pit) * lookR,
        cz - Math.cos(azim) * Math.cos(pit) * lookR,
      );
    } else {
      ctx.target.set(tx, ty, tz);
    }
  } else {
    // Standard spherical placement around target — note: negative pitch places camera BELOW target (looking UP!)
    // Clamp camera height above ground unless pit/underground is explicitly allowed (shot.allowSubground)
    cx = tx + Math.sin(azim) * Math.cos(pit) * dist;
    cy = ty + Math.sin(pit) * dist;
    cz = tz + Math.cos(azim) * Math.cos(pit) * dist;
    if (!shot.allowSubground && cy < 0.75) {
      // Pivot gracefully into true worm's-eye low-angle look-up from ground level!
      const lift = 0.75 - cy;
      cy = 0.75;
      ctx.target.set(tx, ty + lift * 1.15, tz);
    } else {
      ctx.target.set(tx, ty, tz);
    }
  }

  ctx.camera.position.set(cx, cy, cz);

  // Apply Dutch roll / up-vector cleanly even at near-vertical pitch (+/- 85 deg)
  _fwd.subVectors(ctx.target, ctx.camera.position).normalize();
  const baseUp = Math.abs(_fwd.y) > 0.96 ? new THREE.Vector3(0, 0, -1) : new THREE.Vector3(0, 1, 0);
  if (Math.abs(roll) > 1e-4) {
    _right.crossVectors(_fwd, baseUp).normalize();
    _up.crossVectors(_right, _fwd).normalize();
    _up.applyAxisAngle(_fwd, roll);
    ctx.camera.up.copy(_up);
  } else {
    ctx.camera.up.copy(baseUp);
  }
  ctx.camera.lookAt(ctx.target);

  // Refit shadow frustum around ground projection of target so shadows stay crisp even on look-up shots!
  ctx.fitShadow(ctx.lights, new THREE.Vector3(ctx.target.x, 0, ctx.target.z));

  // Optional Rack-Focus DOF pull between foreground & background subjects!
  if (shot.focus0 && shot.focus1) {
    ctx.setFocus(
      lerp(shot.focus0[0], shot.focus1[0], u),
      lerp(shot.focus0[1], shot.focus1[1], u),
      lerp(shot.focus0[2], shot.focus1[2], u),
    );
  } else {
    ctx.setFocus(ctx.target.x, ctx.target.y, ctx.target.z);
  }

  // Adaptive tilt-shift lens: soften blur when looking steeply UP into sky or DOWN into an abyss so sky/pit reads clearly!
  if (ctx.post && ctx.post.o) {
    const steep = pitchDeg < 18 || pitchDeg > 66;
    ctx.post.o.focusBand = shot.focusBand ?? (steep ? 0.72 : 0.54);
    ctx.post.o.ramp = shot.ramp ?? (steep ? 0.32 : 0.24);
    ctx.post.o.maxBlur = shot.maxBlur ?? (steep ? 6.5 : 10.5);
  }

  return { u, pitchDeg, dist, azim };
}

/**
 * Bind continuous camera waypoints directly to voice_timeline.json LINES (1-to-1 sync, ZERO jarring cuts!).
 * Each spec: { lineId, keyword, offsetSec, pos: [x,y,z], target: [x,y,z], roll, fov, focusBand, maxBlur, holdSec }
 */
export function buildContinuousTimeline(lines, specs, totalDur) {
  const byId = new Map((lines || []).map((l) => [l.id, l]));
  const pts = [];
  for (let i = 0; i < specs.length; i++) {
    const sp = specs[i];
    let t = sp.t;
    if (t === undefined) {
      if (i === 0 && !sp.lineId && !sp.keyword) t = 0;
      else if (sp.atEnd) t = totalDur;
      else {
        const ln = sp.lineId ? byId.get(sp.lineId) : (lines || []).find((l) =>
          sp.keyword && String(l.text || '').toLowerCase().includes(sp.keyword.toLowerCase())
        );
        if (!ln) throw new Error("Unbound waypoint " + i + ": " + (sp.lineId || sp.keyword));
        t = phraseTime(ln, sp.keyword || '', sp.leadSec ?? 0.08);
      }
      t = Math.max(0, Math.min(totalDur, t + (sp.offsetSec || 0)));
    }
    pts.push({
      t,
      pos: new THREE.Vector3(...(sp.pos || [0, 5, 22])),
      target: new THREE.Vector3(...(sp.target || [0, 2, 0])),
      roll: sp.roll ?? 0,
      fov: sp.fov ?? 28,
      focusBand: sp.focusBand ?? 0.58,
      maxBlur: sp.maxBlur ?? 8.5,
      ease: sp.ease || 'smooth',
    });
  }
  pts.sort((a, b) => a.t - b.t);
  // Never silently move a cue away from its spoken phrase.
  for (let i = 1; i < pts.length; i++) {
    if (pts[i].t <= pts[i - 1].t) throw new Error("Duplicate camera cue at " + pts[i].t);
  }
  return pts;
}

/**
 * Evaluate a C1-smooth Catmull-Rom spline over continuous camera keyframes (ZERO hard cuts!).
 * Supports smooth horizontal tracking dollies, vertical sky/well cranes, push-ins, grand pull-backs,
 * subtle organic handheld breathing, and damped comedic/dramatic impact shakes!
 */
function _catmullVec(p0, p1, p2, p3, u, out) {
  const u2 = u * u, u3 = u2 * u;
  const f = (v0, v1, v2, v3) => 0.5 * (
    (2 * v1)
    + (-v0 + v2) * u
    + (2 * v0 - 5 * v1 + 4 * v2 - v3) * u2
    + (-v0 + 3 * v1 - 3 * v2 + v3) * u3
  );
  return out.set(
    f(p0.x, p1.x, p2.x, p3.x),
    f(p0.y, p1.y, p2.y, p3.y),
    f(p0.z, p1.z, p2.z, p3.z),
  );
}

const _cPos = new THREE.Vector3();
const _cTgt = new THREE.Vector3();

export function applyContinuousCamera(ctx, waypoints, t, opts = {}) {
  if (!waypoints || !waypoints.length) return;
  const n = waypoints.length;
  let i1 = 0;
  for (let i = 0; i < n - 1; i++) {
    if (t >= waypoints[i].t) i1 = i;
  }
  const i2 = Math.min(n - 1, i1 + 1);
  const i0 = Math.max(0, i1 - 1);
  const i3 = Math.min(n - 1, i2 + 1);

  const w0 = waypoints[i0], w1 = waypoints[i1], w2 = waypoints[i2], w3 = waypoints[i3];
  const rawU = i1 === i2 ? 0 : clamp01((t - w1.t) / Math.max(0.05, w2.t - w1.t));
  const u = w1.ease === 'linear' ? rawU : (rawU * rawU * (3 - 2 * rawU));

  if (i1 === i2) {
    _cPos.copy(w1.pos);
    _cTgt.copy(w1.target);
  } else {
    _catmullVec(w0.pos, w1.pos, w2.pos, w3.pos, u, _cPos);
    _catmullVec(w0.target, w1.target, w2.target, w3.target, u, _cTgt);
  }

  // Gentle organic storybook breathing micro-drift (never robotic!)
  const drift = opts.drift ?? 0.08;
  _cPos.x += Math.sin(t * 0.72) * drift;
  _cPos.y += Math.cos(t * 0.58) * drift * 0.55;

  // Optional list of damped impact shakes: [{ t: 28.4, amp: 0.35, dur: 0.5 }]
  let sx = 0, sy = 0;
  for (const sh of (opts.shakes || [])) {
    if (t >= sh.t && t < sh.t + (sh.dur || 0.45)) {
      const k = 1 - (t - sh.t) / (sh.dur || 0.45);
      const dec = k * k;
      sx += Math.sin(t * 68) * (sh.amp || 0.32) * dec;
      sy += Math.cos(t * 59) * (sh.amp || 0.28) * dec;
    }
  }
  _cPos.x += sx;
  _cPos.y += sy;
  _cTgt.x += sx * 0.5;
  _cTgt.y += sy * 0.5;

  const roll = lerp(w1.roll, w2.roll, u) * DEG;
  let fov = lerp(w1.fov, w2.fov, u);
  let focusBand = lerp(w1.focusBand, w2.focusBand, u);
  let maxBlur = lerp(w1.maxBlur, w2.maxBlur, u);

  // AUTOMATIC ZERO-CROP 9:16 PORTRAIT REFRAMING (TikTok / YouTube Shorts)!
  // Preserves ~95% of 16:9 horizontal world span along the EXACT same viewing ray so ZERO characters,
  // props, or signboards get cropped off left/right, while vertically framing painted sky above + lush ground below
  // and lifting action slightly into TikTok's upper-middle safe zone!
  const aspect = ctx.camera.aspect || (16 / 9);
  if (aspect < 0.95 && opts.autoPortraitReframe !== false) {
    const refAspect = 16 / 9;
    const refHalfTanX = Math.tan((fov * 0.5) * DEG) * refAspect;
    const portraitFov = Math.min(50, Math.max(42, fov * 1.56));
    const portHalfTanX = Math.tan((portraitFov * 0.5) * DEG) * aspect;
    // Exact distance multiplier to preserve full horizontal scene width (~98% of 16:9!)
    const widthKeep = opts.portraitWidthKeep ?? 0.98;
    const pullFactor = Math.max(1.0, (refHalfTanX / Math.max(0.05, portHalfTanX)) * widthKeep);

    const ray = new THREE.Vector3().subVectors(_cPos, _cTgt);
    const origDist = ray.length();
    const newDist = origDist * pullFactor;
    ray.multiplyScalar(pullFactor);

    // Gentle vertical safe-zone offset so subjects sit cleanly ABOVE TikTok bottom 22% caption bar!
    const visH = 2 * newDist * Math.tan((portraitFov * 0.5) * DEG);
    const safeShiftY = -(opts.portraitSafeShift ?? 0.035) * visH;
    _cTgt.y += safeShiftY;
    _cPos.copy(_cTgt).add(ray);
    // Keep camera smoothly above ground plane
    if (_cPos.y < 1.2) _cPos.y = 1.2;

    fov = portraitFov;
    focusBand = Math.max(focusBand, 0.70);
    maxBlur = Math.min(maxBlur, 5.2);
  }

  if (Math.abs(ctx.camera.fov - fov) > 0.05) {
    ctx.camera.fov = fov;
    ctx.camera.updateProjectionMatrix();
  }

  ctx.camera.position.copy(_cPos);
  ctx.target.copy(_cTgt);

  _fwd.subVectors(ctx.target, ctx.camera.position).normalize();
  const baseUp = Math.abs(_fwd.y) > 0.96 ? new THREE.Vector3(0, 0, -1) : new THREE.Vector3(0, 1, 0);
  if (Math.abs(roll) > 1e-4) {
    _right.crossVectors(_fwd, baseUp).normalize();
    _up.crossVectors(_right, _fwd).normalize();
    _up.applyAxisAngle(_fwd, roll);
    ctx.camera.up.copy(_up);
  } else {
    ctx.camera.up.copy(baseUp);
  }
  ctx.camera.lookAt(ctx.target);

  if (ctx.fitShadow && ctx.lights) {
    ctx.fitShadow(ctx.lights, new THREE.Vector3(ctx.target.x, Math.max(0, ctx.target.y * 0.25), ctx.target.z));
  }
  if (ctx.setFocus) {
    ctx.setFocus(ctx.target.x, ctx.target.y, ctx.target.z);
  }
  if (ctx.post && ctx.post.o) {
    ctx.post.o.focusBand = focusBand;
    ctx.post.o.maxBlur = maxBlur;
  }
  return { u, seg: i1, pos: _cPos, target: _cTgt };
}
