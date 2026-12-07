// papercraft / lib / paper-vn-art.js
// High-Detail Multi-Layer Vietnamese Pop-Up Papercraft Art Library (12-18 ink/cut layers per piece!)
// Distinct character anatomy (Baby with tóc trái đào, Elder with silver bun, Working Peasant with đòn gánh,
// Detailed Lamellar-Armored Hero with cape & plumed helmet), Detailed Weapons (Tasseled Spear, Carved Sword,
// Detailed Armor Stand), Multi-Layer Fire, Organic Banyan Tree, Detailed Water Buffalo, War Elephant & Frog!
import * as P2 from 'papercraft/lib/paperkit-2d.js';

const D = P2.draw2;
const fd = (fn, w, h, name) => P2.fromDrawing(fn, { w, h, name });

export const VN_PAL = {
  skin: '#f4cba3', skinShade: '#d9a477', cheek: '#e88b7a', ink: '#2b190d',
  red: '#b93224', redDark: '#7c1c14', gold: '#e3a834', goldHi: '#fae084',
  brown: '#86522e', brownDark: '#543018', cream: '#f1e5cb', indigo: '#384c68',
  iron: '#566270', ironHi: '#9ba9b8', ironDark: '#2c343e', bronze: '#a88134',
  leafDark: '#3d6636', leafMid: '#5d8a45', leafHi: '#8cb359', bambooGold: '#e6b73e',
  fireOuter: '#d93d1c', fireMid: '#f28b22', fireCore: '#fff08c',
  wood: '#8c552d', straw: '#e5c16a', frogGreen: '#4f9142', frogBelly: '#d8e39a',
};

// Helper: crisp expressive face with eyes + white specular highlight + eyebrows + cheeks + mouth
// NOTE: paperkit-2d P.draw() works in WORLD UNITS (r ~ 0.4..0.6), so all lineWidths MUST scale with r!
function drawFace(g, cx, fy, r, { expr = 'warm', baby = false, elder = false, fierce = false } = {}) {
  // Base skin disc
  g.fillStyle = VN_PAL.skin;
  g.beginPath(); g.arc(cx, fy, r, 0, Math.PI * 2); g.fill();
  g.strokeStyle = 'rgba(65,35,16,0.38)'; g.lineWidth = r * 0.07; g.stroke();
  // Rosy cheeks (prominent on baby & warm villagers)
  g.fillStyle = baby ? 'rgba(232,116,102,0.58)' : 'rgba(224,132,110,0.32)';
  g.beginPath(); g.ellipse(cx - r * 0.48, fy - r * 0.16, r * 0.24, r * 0.15, 0, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.ellipse(cx + r * 0.48, fy - r * 0.16, r * 0.24, r * 0.15, 0, 0, Math.PI * 2); g.fill();
  // Eyes with white life-catchlight!
  const ex = r * 0.34, ey = fy + r * 0.08, er = r * (baby ? 0.16 : 0.13);
  g.fillStyle = VN_PAL.ink;
  g.beginPath(); g.arc(cx - ex, ey, er, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(cx + ex, ey, er, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#fff9ee';
  g.beginPath(); g.arc(cx - ex + er * 0.35, ey + er * 0.3, er * 0.38, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(cx + ex + er * 0.35, ey + er * 0.3, er * 0.38, 0, Math.PI * 2); g.fill();
  // Eyebrows (fierce hero vs gentle elder vs cute baby)
  g.strokeStyle = elder ? '#ded7c8' : VN_PAL.ink;
  g.lineWidth = r * 0.10; g.lineCap = 'round';
  g.beginPath();
  if (fierce) {
    g.moveTo(cx - ex - r * 0.20, ey + r * 0.32); g.lineTo(cx - ex + r * 0.20, ey + r * 0.14);
    g.moveTo(cx + ex + r * 0.20, ey + r * 0.32); g.lineTo(cx + ex - r * 0.20, ey + r * 0.14);
  } else {
    g.moveTo(cx - ex - r * 0.16, ey + r * 0.24); g.quadraticCurveTo(cx - ex, ey + r * 0.34, cx - ex + r * 0.16, ey + r * 0.24);
    g.moveTo(cx + ex - r * 0.16, ey + r * 0.24); g.quadraticCurveTo(cx + ex, ey + r * 0.34, cx + ex + r * 0.16, ey + r * 0.24);
  }
  g.stroke();
  // Mouth (in Y-up coordinates: arc from PI to 2*PI curves DOWNWARD = warm smile!)
  g.strokeStyle = '#753826'; g.lineWidth = r * 0.08;
  g.beginPath();
  if (expr === 'warm' || baby) g.arc(cx, fy - r * 0.24, r * 0.22, Math.PI * 1.15, Math.PI * 1.85);
  else if (fierce) { g.moveTo(cx - r * 0.22, fy - r * 0.32); g.lineTo(cx + r * 0.22, fy - r * 0.32); }
  else g.arc(cx, fy - r * 0.38, r * 0.16, Math.PI * 0.15, Math.PI * 0.85);
  g.stroke();
  if (elder) {
    g.strokeStyle = 'rgba(92,56,34,0.45)'; g.lineWidth = r * 0.05;
    g.beginPath(); g.moveTo(cx - r * 0.64, ey); g.lineTo(cx - r * 0.50, ey - r * 0.08); g.stroke();
    g.beginPath(); g.moveTo(cx + r * 0.64, ey); g.lineTo(cx + r * 0.50, ey - r * 0.08); g.stroke();
  }
}

/** 1. HIGH-DETAIL VIETNAMESE BABY IN WOVEN CRADLE (Chubby cheeks, tóc trái đào, red yếm đào, curved rockers!) */
export function vnBabyInCradle(scale = 1) {
  const pts = fd((g) => {
    // Curved bamboo rockers + woven cradle basket
    D.poly(g, [[-1.9 * scale, 0.35 * scale], [-1.3 * scale, 0], [1.3 * scale, 0], [1.9 * scale, 0.35 * scale], [1.65 * scale, 1.45 * scale], [-1.65 * scale, 1.45 * scale]]);
    // Baby chubby head + tiny curled raised arms + traditional topknot (chỏm tóc trái đào)!
    D.ell(g, -0.78 * scale, 1.55 * scale, 0.36 * scale, 0.30 * scale);
    D.ell(g,  0.78 * scale, 1.55 * scale, 0.36 * scale, 0.30 * scale);
    D.ell(g, 0, 1.95 * scale, 0.72 * scale, 0.66 * scale);
    D.ell(g, 0, 2.66 * scale, 0.24 * scale, 0.24 * scale); // tóc trái đào!
  }, 4.8 * scale, 3.6 * scale, 'vnBabyCradle');
  const paint = (P) => {
    const { g, box } = P;
    P.fill('#c79248');
    P.marks('hatch', { color: '#7a4b1b', alpha: 0.48, size: 0.07 });
    P.draw(() => {
      // Dark curved bamboo rocker rail at bottom
      g.fillStyle = VN_PAL.brownDark;
      g.fillRect(box.x0 + box.w * 0.08, box.y0, box.w * 0.84, box.h * 0.12);
      // Quilted red-and-gold swaddle blanket + embroidered diamond yếm đào
      g.fillStyle = VN_PAL.red;
      g.fillRect(box.x0 + box.w * 0.18, box.y0 + box.h * 0.28, box.w * 0.64, box.h * 0.24);
      g.fillStyle = VN_PAL.gold;
      g.beginPath();
      g.moveTo(box.x0 + box.w * 0.50, box.y0 + box.h * 0.50);
      g.lineTo(box.x0 + box.w * 0.64, box.y0 + box.h * 0.38);
      g.lineTo(box.x0 + box.w * 0.50, box.y0 + box.h * 0.26);
      g.lineTo(box.x0 + box.w * 0.36, box.y0 + box.h * 0.38);
      g.closePath(); g.fill();
      // Tiny baby hands
      g.fillStyle = VN_PAL.skin;
      g.beginPath(); g.arc(box.x0 + box.w * 0.32, box.y0 + box.h * 0.50, box.w * 0.075, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(box.x0 + box.w * 0.68, box.y0 + box.h * 0.50, box.w * 0.075, 0, Math.PI * 2); g.fill();
      // Expressive chubby baby face + hair tuft with red tie!
      const cx = box.x0 + box.w * 0.50, fy = box.y0 + box.h * 0.64, r = box.w * 0.16;
      drawFace(g, cx, fy, r, { baby: true, expr: 'warm' });
      g.fillStyle = '#241710';
      g.beginPath(); g.arc(cx, fy + r * 0.92, r * 0.45, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(cx, fy + r * 1.32, r * 0.34, 0, Math.PI * 2); g.fill(); // tóc trái đào!
      g.fillStyle = VN_PAL.red;
      g.fillRect(cx - r * 0.32, fy + r * 1.04, r * 0.64, r * 0.16); // red hair ribbon!
    });
    P.innerShade(VN_PAL.ink, { alpha: 0.28, blurPx: 5 });
  };
  return [pts, paint];
}

/** 2. HIGH-DETAIL ARMORED VIETNAMESE HERO (Layered Fish-Scale Armor, Pauldrons, Plumed Helmet, Crimson Cape!) */
export function vnWarrior({ scale = 1.1, weapon = 'spear', cape = true } = {}) {
  const pts = fd((g) => {
    if (cape) D.poly(g, [[-1.65 * scale, 0.2 * scale], [-0.85 * scale, 2.9 * scale], [0.85 * scale, 2.9 * scale], [1.45 * scale, 0.3 * scale]]);
    // Armored boots & greaves + waist tassets + broad armored chest + shoulder pauldrons
    D.rect(g, -0.72 * scale, 0, 0.58 * scale, 1.35 * scale, 0.1 * scale);
    D.rect(g,  0.14 * scale, 0, 0.58 * scale, 1.35 * scale, 0.1 * scale);
    D.poly(g, [[-1.02 * scale, 1.05 * scale], [1.02 * scale, 1.05 * scale], [1.22 * scale, 2.92 * scale], [-1.22 * scale, 2.92 * scale]]);
    // Sculpted shoulder pauldrons
    D.ell(g, -1.12 * scale, 2.75 * scale, 0.48 * scale, 0.36 * scale);
    D.ell(g,  1.12 * scale, 2.75 * scale, 0.48 * scale, 0.36 * scale);
    // Head + Crested Plumed Helmet (Mũ trụ có mào đỏ!)
    D.ell(g, 0, 3.42 * scale, 0.60 * scale, 0.58 * scale);
    D.poly(g, [[-0.80 * scale, 3.62 * scale], [-0.45 * scale, 4.25 * scale], [0, 4.65 * scale], [0.45 * scale, 4.25 * scale], [0.80 * scale, 3.62 * scale]]);
    D.ell(g, 0, 4.78 * scale, 0.36 * scale, 0.30 * scale); // Crimson helmet plume
    if (weapon === 'spear') {
      D.rect(g, 0.92 * scale, 0.15 * scale, 0.22 * scale, 4.35 * scale);
      D.poly(g, [[0.72 * scale, 4.35 * scale], [1.03 * scale, 5.45 * scale], [1.34 * scale, 4.35 * scale]]);
    }
  }, 4.8 * scale, 6.2 * scale, 'vnWarrior');
  const paint = (P) => {
    const { g, box } = P;
    P.fill(VN_PAL.redDark); // Flowing crimson cape backdrop
    P.draw(() => {
      // Metallic iron armor body
      const ax0 = box.x0 + box.w * 0.24, aw = box.w * 0.46;
      g.fillStyle = VN_PAL.iron;
      g.fillRect(ax0, box.y0 + box.h * 0.18, aw, box.h * 0.36);
      // Individual layered fish-scale / lamellar armor plates (giáp vảy cá!)
      for (let row = 0; row < 5; row++) {
        const py = box.y0 + box.h * (0.21 + row * 0.062);
        g.fillStyle = row % 2 === 0 ? VN_PAL.ironHi : '#707e8f';
        for (let col = 0; col < 4; col++) {
          g.beginPath();
          g.arc(ax0 + aw * (0.14 + col * 0.24), py, aw * 0.12, 0, Math.PI);
          g.fill();
          g.strokeStyle = VN_PAL.ironDark; g.lineWidth = aw * 0.025; g.stroke();
        }
      }
      // Gold waist belt + central dragon medallion
      g.fillStyle = VN_PAL.red;
      g.fillRect(ax0 - aw * 0.04, box.y0 + box.h * 0.30, aw * 1.08, box.h * 0.055);
      g.fillStyle = VN_PAL.gold;
      g.beginPath(); g.arc(ax0 + aw * 0.5, box.y0 + box.h * 0.328, aw * 0.14, 0, Math.PI * 2); g.fill();
      // Shoulder pauldrons with gold rivets
      g.fillStyle = VN_PAL.ironHi;
      g.beginPath(); g.ellipse(ax0, box.y0 + box.h * 0.48, aw * 0.22, box.h * 0.05, -0.2, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(ax0 + aw, box.y0 + box.h * 0.48, aw * 0.22, box.h * 0.05, 0.2, 0, Math.PI * 2); g.fill();
      g.fillStyle = VN_PAL.gold;
      g.beginPath(); g.arc(ax0, box.y0 + box.h * 0.48, aw * 0.06, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(ax0 + aw, box.y0 + box.h * 0.48, aw * 0.06, 0, Math.PI * 2); g.fill();
      // Boots & armored greaves
      g.fillStyle = VN_PAL.ironDark;
      g.fillRect(ax0 + aw * 0.08, box.y0, aw * 0.32, box.h * 0.19);
      g.fillRect(ax0 + aw * 0.60, box.y0, aw * 0.32, box.h * 0.19);
      // Fierce heroic face
      const cx = ax0 + aw * 0.50, fy = box.y0 + box.h * 0.59, r = aw * 0.28;
      drawFace(g, cx, fy, r, { fierce: true, expr: 'fierce' });
      // Crested iron helmet + gold brow trim + crimson plume
      g.fillStyle = VN_PAL.iron;
      g.beginPath(); g.arc(cx, fy + r * 0.35, r * 1.15, 0, Math.PI); g.fill();
      g.fillStyle = VN_PAL.gold;
      g.fillRect(cx - r * 1.1, fy + r * 0.32, r * 2.2, r * 0.24);
      g.fillStyle = VN_PAL.red;
      g.beginPath(); g.ellipse(cx, fy + r * 1.72, r * 0.52, r * 0.42, 0, 0, Math.PI * 2); g.fill();
      // Gleaming Spear with Red Silk Tassel (tua rua đỏ!)
      if (weapon === 'spear') {
        const sx = box.x0 + box.w * 0.77;
        g.fillStyle = VN_PAL.wood;
        g.fillRect(sx - box.w * 0.025, box.y0 + box.h * 0.04, box.w * 0.05, box.h * 0.72);
        g.fillStyle = VN_PAL.red;
        g.fillRect(sx - box.w * 0.07, box.y0 + box.h * 0.71, box.w * 0.14, box.h * 0.06); // tassel!
        g.fillStyle = '#dce6f2';
        g.beginPath(); g.moveTo(sx - box.w * 0.07, box.y0 + box.h * 0.76); g.lineTo(sx, box.y0 + box.h * 0.96); g.lineTo(sx + box.w * 0.07, box.y0 + box.h * 0.76); g.closePath(); g.fill();
      }
    });
    P.innerShade(VN_PAL.ink, { alpha: 0.30, blurPx: 6 });
  };
  return [pts, paint];
}

/** 3. HIGH-DETAIL VIETNAMESE WORKING FARMER / ELDER (Distinct jobs: gánh lúa, cày, giã gạo, nón lá, khăn mỏ quạ!) */
export function vnFarmer({ scale = 1, role = 'carrier', elder = false, tunic = VN_PAL.brown } = {}) {
  const pts = fd((g) => {
    // Feet + trousers + layered áo nâu tứ thân tunic
    D.rect(g, -0.58 * scale, 0, 0.46 * scale, 1.05 * scale, 0.08 * scale);
    D.rect(g,  0.12 * scale, 0, 0.46 * scale, 1.05 * scale, 0.08 * scale);
    D.poly(g, [[-0.75 * scale, 0.85 * scale], [0.75 * scale, 0.85 * scale], [0.68 * scale, 2.28 * scale], [-0.68 * scale, 2.28 * scale]]);
    D.ell(g, 0, 2.75 * scale, 0.56 * scale, 0.55 * scale);
    if (!elder) {
      // Stitched Nón Lá conical hat
      D.poly(g, [[-1.18 * scale, 3.05 * scale], [0, 3.85 * scale], [1.18 * scale, 3.05 * scale]]);
    } else {
      // Silver hair bun (búi tóc bạc)
      D.ell(g, 0.52 * scale, 3.12 * scale, 0.28 * scale, 0.28 * scale);
    }
    if (role === 'carrier') {
      // Curved shoulder pole (đòn gánh) with hanging rice baskets touching body cleanly!
      D.rect(g, -1.75 * scale, 2.10 * scale, 3.50 * scale, 0.18 * scale, 0.06 * scale);
      D.rect(g, -1.55 * scale, 1.25 * scale, 0.18 * scale, 0.90 * scale);
      D.rect(g,  1.37 * scale, 1.25 * scale, 0.18 * scale, 0.90 * scale);
      D.ell(g, -1.46 * scale, 1.15 * scale, 0.56 * scale, 0.42 * scale);
      D.ell(g,  1.46 * scale, 1.15 * scale, 0.56 * scale, 0.42 * scale);
    } else if (role === 'hoe') {
      D.rect(g, 0.54 * scale, 0.15 * scale, 0.18 * scale, 2.75 * scale);
      D.rect(g, 0.48 * scale, 2.65 * scale, 0.72 * scale, 0.34 * scale, 0.06 * scale);
    } else if (role === 'smith') {
      D.rect(g, 0.52 * scale, 1.35 * scale, 0.22 * scale, 1.65 * scale);
      D.rect(g, 0.18 * scale, 2.85 * scale, 0.95 * scale, 0.48 * scale, 0.08 * scale);
    }
  }, (role === 'carrier' ? 4.9 : 3.6) * scale, 4.6 * scale, 'vnFarmer');
  const paint = (P) => {
    const { g, box } = P;
    P.fill(tunic);
    P.draw(() => {
      const cx = box.x0 + box.w * 0.50;
      // Dark indigo trousers below knee
      g.fillStyle = VN_PAL.indigo;
      g.fillRect(cx - box.w * 0.18, box.y0, box.w * 0.36, box.h * 0.24);
      // Red/cream silk waist sash (dải lụa thắt lưng)
      g.fillStyle = elder ? VN_PAL.cream : VN_PAL.red;
      g.fillRect(cx - box.w * 0.22, box.y0 + box.h * 0.33, box.w * 0.44, box.h * 0.07);
      // Tunic collar trim
      g.fillStyle = P2.shade(tunic, 0.25);
      g.fillRect(cx - box.w * 0.14, box.y0 + box.h * 0.46, box.w * 0.28, box.h * 0.06);
      // Face
      const fy = box.y0 + box.h * 0.64, r = box.w * (role === 'carrier' ? 0.12 : 0.16);
      drawFace(g, cx, fy, r, { elder, expr: 'warm' });
      if (!elder) {
        // Stitched Nón Lá ribs + chin strap!
        g.fillStyle = VN_PAL.straw;
        g.beginPath(); g.moveTo(cx - r * 2.1, fy + r * 0.52); g.lineTo(cx, fy + r * 1.95); g.lineTo(cx + r * 2.1, fy + r * 0.52); g.closePath(); g.fill();
        g.strokeStyle = '#a87d2e'; g.lineWidth = r * 0.07;
        for (let k = 1; k <= 3; k++) {
          const yy = fy + r * (0.52 + k * 0.32), ww = r * 2.1 * (1 - k * 0.24);
          g.beginPath(); g.moveTo(cx - ww, yy); g.lineTo(cx + ww, yy); g.stroke();
        }
      } else {
        // Traditional silver bun + dark khăn mỏ quạ wrap
        g.fillStyle = '#30231b';
        g.beginPath(); g.arc(cx, fy + r * 0.32, r * 1.02, 0.15, Math.PI - 0.15); g.fill();
        g.fillStyle = '#e3ddd0';
        g.beginPath(); g.arc(cx + r * 0.92, fy + r * 0.68, r * 0.48, 0, Math.PI * 2); g.fill();
      }
      if (role === 'carrier') {
        // Golden rice heaps inside hanging baskets!
        g.fillStyle = '#f5ecd4';
        g.beginPath(); g.arc(box.x0 + box.w * 0.18, box.y0 + box.h * 0.30, box.w * 0.09, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.arc(box.x0 + box.w * 0.82, box.y0 + box.h * 0.30, box.w * 0.09, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#b57b36';
        g.fillRect(box.x0 + box.w * 0.10, box.y0 + box.h * 0.21, box.w * 0.16, box.h * 0.09);
        g.fillRect(box.x0 + box.w * 0.74, box.y0 + box.h * 0.21, box.w * 0.16, box.h * 0.09);
      } else if (role === 'smith') {
        g.fillStyle = VN_PAL.iron;
        g.fillRect(box.x0 + box.w * 0.52, box.y0 + box.h * 0.66, box.w * 0.34, box.h * 0.12);
      }
    });
    P.innerShade(VN_PAL.ink, { alpha: 0.28, blurPx: 5 });
  };
  return [pts, paint];
}

/** 4. DETAILED WEAPONS & ARMOR STAND (Tasseled Spear, Carved Sword, Detailed Lamellar Armor Stand!) */
export function vnDetailedWeapon(kind = 'armor', scale = 1) {
  const pts = fd((g) => {
    if (kind === 'armor') {
      // Wooden display post + waist tassets + lamellar breastplate + shoulder pauldrons + crested helmet!
      D.rect(g, -0.35 * scale, 0, 0.70 * scale, 1.0 * scale);
      D.poly(g, [[-1.55 * scale, 0.75 * scale], [1.55 * scale, 0.75 * scale], [1.85 * scale, 2.95 * scale], [-1.85 * scale, 2.95 * scale]]);
      D.ell(g, -1.65 * scale, 2.75 * scale, 0.62 * scale, 0.46 * scale);
      D.ell(g,  1.65 * scale, 2.75 * scale, 0.62 * scale, 0.46 * scale);
      D.poly(g, [[-0.95 * scale, 2.75 * scale], [-0.55 * scale, 3.85 * scale], [0, 4.35 * scale], [0.55 * scale, 3.85 * scale], [0.95 * scale, 2.75 * scale]]);
    } else if (kind === 'sword') {
      D.rect(g, -0.20 * scale, 0, 0.40 * scale, 1.15 * scale, 0.08 * scale);
      D.poly(g, [[-1.05 * scale, 1.10 * scale], [1.05 * scale, 1.10 * scale], [0.75 * scale, 1.48 * scale], [-0.75 * scale, 1.48 * scale]]);
      D.poly(g, [[-0.42 * scale, 1.45 * scale], [0.42 * scale, 1.45 * scale], [0.34 * scale, 4.55 * scale], [0, 5.35 * scale], [-0.34 * scale, 4.55 * scale]]);
    } else {
      // Tasseled Spear (Cây thương có tua rua đỏ!)
      D.rect(g, -0.18 * scale, 0, 0.36 * scale, 3.65 * scale);
      D.ell(g, 0, 3.65 * scale, 0.56 * scale, 0.35 * scale);
      D.poly(g, [[-0.48 * scale, 3.80 * scale], [0, 5.45 * scale], [0.48 * scale, 3.80 * scale]]);
    }
  }, 4.9 * scale, 6.1 * scale, 'vnWeapon_' + kind);
  const paint = (P) => {
    const { g, box } = P;
    const cx = box.x0 + box.w * 0.50;
    if (kind === 'armor') {
      P.gradient(VN_PAL.ironHi, VN_PAL.ironDark, 0.45);
      P.draw(() => {
        for (let r = 0; r < 6; r++) {
          const y = box.y0 + box.h * (0.20 + r * 0.075);
          g.fillStyle = r % 2 ? VN_PAL.iron : '#758596';
          g.fillRect(box.x0 + box.w * 0.16, y, box.w * 0.68, box.h * 0.055);
          g.fillStyle = VN_PAL.gold;
          for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(box.x0 + box.w * (0.24 + k * 0.13), y + box.h * 0.025, box.w * 0.02, 0, Math.PI * 2); g.fill(); }
        }
        g.fillStyle = VN_PAL.red;
        g.fillRect(box.x0 + box.w * 0.14, box.y0 + box.h * 0.33, box.w * 0.72, box.h * 0.065);
        g.fillStyle = VN_PAL.gold;
        g.beginPath(); g.arc(cx, box.y0 + box.h * 0.36, box.w * 0.09, 0, Math.PI * 2); g.fill();
        g.fillStyle = VN_PAL.red;
        g.beginPath(); g.ellipse(cx, box.y0 + box.h * 0.86, box.w * 0.10, box.h * 0.07, 0, 0, Math.PI * 2); g.fill();
      });
    } else if (kind === 'sword') {
      P.gradient('#e6eef8', '#7d8fa3', 0.45);
      P.draw(() => {
        // Center metallic ridge (sống kiếm)
        g.fillStyle = '#ffffff';
        g.fillRect(cx - box.w * 0.015, box.y0 + box.h * 0.28, box.w * 0.03, box.h * 0.60);
        // Brass dragon crossguard + crimson cord-wrapped grip
        g.fillStyle = VN_PAL.gold;
        g.fillRect(box.x0 + box.w * 0.22, box.y0 + box.h * 0.19, box.w * 0.56, box.h * 0.08);
        g.fillStyle = VN_PAL.redDark;
        g.fillRect(cx - box.w * 0.06, box.y0, box.w * 0.12, box.h * 0.19);
      });
    } else {
      P.fill(VN_PAL.wood);
      P.draw(() => {
        // Red silk tassel (tua rua đỏ) + gleaming metallic leaf blade
        g.fillStyle = VN_PAL.red;
        g.beginPath(); g.ellipse(cx, box.y0 + box.h * 0.64, box.w * 0.13, box.h * 0.06, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#d4e0ee';
        g.beginPath(); g.moveTo(cx - box.w * 0.12, box.y0 + box.h * 0.68); g.lineTo(cx, box.y0 + box.h * 0.96); g.lineTo(cx + box.w * 0.12, box.y0 + box.h * 0.68); g.closePath(); g.fill();
        g.fillStyle = '#ffffff';
        g.fillRect(cx - box.w * 0.015, box.y0 + box.h * 0.70, box.w * 0.03, box.h * 0.22);
      });
    }
    P.innerShade(VN_PAL.ink, { alpha: 0.30, blurPx: 6 });
  };
  return [pts, paint];
}

/** 5. DETAILED ORGANIC VIETNAMESE BANYAN TREE (Cây Đa Làng Quê — gnarled roots, hanging vines, 20+ leaf clusters!) */
export function vnBanyanTree(scale = 1) {
  const pts = fd((g) => {
    // Flared roots + thick trunk + hanging aerial roots connected solidly into canopy
    D.poly(g, [[-1.6 * scale, 0], [1.6 * scale, 0], [0.85 * scale, 3.4 * scale], [-0.85 * scale, 3.4 * scale]]);
    D.rect(g, -1.9 * scale, 0.8 * scale, 0.24 * scale, 3.6 * scale);
    D.rect(g,  1.7 * scale, 0.7 * scale, 0.24 * scale, 3.7 * scale);
    // Lush multi-tiered asymmetric banyan canopy
    D.ell(g, 0, 4.9 * scale, 3.2 * scale, 2.0 * scale);
    D.ell(g, -2.1 * scale, 4.0 * scale, 1.7 * scale, 1.4 * scale);
    D.ell(g,  2.1 * scale, 4.1 * scale, 1.7 * scale, 1.4 * scale);
    D.ell(g, -0.9 * scale, 6.2 * scale, 1.5 * scale, 1.1 * scale);
    D.ell(g,  1.1 * scale, 6.0 * scale, 1.4 * scale, 1.1 * scale);
  }, 8.6 * scale, 8.2 * scale, 'vnBanyan');
  const paint = (P) => {
    const { g, box } = P;
    P.fill(VN_PAL.leafDark);
    P.draw(() => {
      // Bark & gnarled roots
      g.fillStyle = VN_PAL.brown;
      g.fillRect(box.x0 + box.w * 0.34, box.y0, box.w * 0.32, box.h * 0.42);
      g.fillStyle = VN_PAL.brownDark;
      for (let i = 0; i < 4; i++) g.fillRect(box.x0 + box.w * (0.38 + i * 0.065), box.y0, box.w * 0.025, box.h * 0.38);
      // Hanging aerial banyan vines
      g.fillStyle = '#6f4b2c';
      g.fillRect(box.x0 + box.w * 0.20, box.y0 + box.h * 0.12, box.w * 0.03, box.h * 0.34);
      g.fillRect(box.x0 + box.w * 0.76, box.y0 + box.h * 0.10, box.w * 0.03, box.h * 0.36);
      // 20+ layered cut-paper leaf scallops in 3 sunlit value steps!
      const clusters = [
        [0.24, 0.52, 0.11], [0.38, 0.48, 0.12], [0.54, 0.49, 0.12], [0.72, 0.52, 0.11],
        [0.20, 0.62, 0.10], [0.34, 0.60, 0.12], [0.50, 0.62, 0.13], [0.66, 0.60, 0.12], [0.80, 0.61, 0.10],
        [0.28, 0.72, 0.10], [0.44, 0.74, 0.12], [0.60, 0.73, 0.11], [0.74, 0.70, 0.09],
        [0.40, 0.84, 0.09], [0.56, 0.83, 0.09],
      ];
      clusters.forEach(([fx, fy, fr], i) => {
        g.fillStyle = i % 3 === 0 ? VN_PAL.leafHi : VN_PAL.leafMid;
        g.beginPath(); g.arc(box.x0 + box.w * fx, box.y0 + box.h * fy, box.w * fr, 0, Math.PI * 2); g.fill();
        g.strokeStyle = 'rgba(40,62,30,0.35)'; g.lineWidth = box.w * 0.012; g.stroke();
      });
    });
    P.innerShade(VN_PAL.ink, { alpha: 0.32, blurPx: 8 });
  };
  return [pts, paint];
}

/** 6. DETAILED WATER BUFFALO (Con Trâu Việt Nam — curved crescent horns, nostrils, hooves!) */
export function vnBuffalo(scale = 1) {
  const pts = fd((g) => {
    D.rect(g, -1.45 * scale, 0, 0.44 * scale, 1.25 * scale);
    D.rect(g, -0.65 * scale, 0, 0.42 * scale, 1.20 * scale);
    D.rect(g,  0.75 * scale, 0, 0.44 * scale, 1.25 * scale);
    D.ell(g, -0.15 * scale, 1.65 * scale, 1.75 * scale, 0.92 * scale);
    D.ell(g,  1.45 * scale, 2.05 * scale, 0.68 * scale, 0.56 * scale);
    // Iconic Vietnamese curved buffalo horns!
    D.poly(g, [[1.15 * scale, 2.45 * scale], [0.45 * scale, 3.15 * scale], [1.45 * scale, 2.75 * scale]]);
    D.poly(g, [[1.65 * scale, 2.45 * scale], [2.35 * scale, 3.10 * scale], [1.95 * scale, 2.35 * scale]]);
  }, 5.6 * scale, 4.0 * scale, 'vnBuffalo');
  const paint = (P) => {
    const { g, box } = P;
    P.gradient('#5c5856', '#383434', 0.45);
    P.marks('hatch', { color: '#242020', alpha: 0.38, size: 0.08 });
    P.draw(() => {
      // Lighter slate highlight along back + pale horns + dark eye
      g.fillStyle = '#7c7874';
      g.beginPath(); g.ellipse(box.x0 + box.w * 0.44, box.y0 + box.h * 0.56, box.w * 0.28, box.h * 0.14, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#d4cbb8';
      g.fillRect(box.x0 + box.w * 0.58, box.y0 + box.h * 0.68, box.w * 0.34, box.h * 0.24);
      g.fillStyle = '#141010';
      g.beginPath(); g.arc(box.x0 + box.w * 0.77, box.y0 + box.h * 0.56, box.w * 0.025, 0, Math.PI * 2); g.fill();
    });
    P.innerShade(VN_PAL.ink, { alpha: 0.35, blurPx: 6 });
  };
  return [pts, paint];
}

/** 7. DETAILED EXPRESSIVE GREEN FROG ("Ếch Ngồi Đáy Giếng" — big golden eyes looking UP!) */
export function vnFrog(scale = 1) {
  const pts = fd((g) => {
    D.ell(g, 0, 0.95 * scale, 1.35 * scale, 0.90 * scale);
    D.ell(g, -1.05 * scale, 0.55 * scale, 0.65 * scale, 0.55 * scale);
    D.ell(g,  1.05 * scale, 0.55 * scale, 0.65 * scale, 0.55 * scale);
    D.ell(g, -0.55 * scale, 1.85 * scale, 0.42 * scale, 0.42 * scale);
    D.ell(g,  0.55 * scale, 1.85 * scale, 0.42 * scale, 0.42 * scale);
  }, 4.2 * scale, 3.0 * scale, 'vnFrog');
  const paint = (P) => {
    const { g, box } = P;
    P.gradient('#66ad52', VN_PAL.frogGreen, 0.45);
    P.draw(() => {
      const cx = box.x0 + box.w * 0.50;
      // Cream belly
      g.fillStyle = VN_PAL.frogBelly;
      g.beginPath(); g.ellipse(cx, box.y0 + box.h * 0.32, box.w * 0.26, box.h * 0.22, 0, 0, Math.PI * 2); g.fill();
      // Big expressive golden frog eyes!
      for (const sx of [-0.14, 0.14]) {
        g.fillStyle = '#f5d64e';
        g.beginPath(); g.arc(cx + box.w * sx, box.y0 + box.h * 0.70, box.w * 0.10, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#181410';
        g.beginPath(); g.arc(cx + box.w * sx, box.y0 + box.h * 0.72, box.w * 0.055, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#ffffff';
        g.beginPath(); g.arc(cx + box.w * sx + box.w * 0.02, box.y0 + box.h * 0.75, box.w * 0.02, 0, Math.PI * 2); g.fill();
      }
      // Cute wide smile
      g.strokeStyle = '#254a20'; g.lineWidth = box.w * 0.03;
      g.beginPath(); g.arc(cx, box.y0 + box.h * 0.48, box.w * 0.18, Math.PI * 1.12, Math.PI * 1.88); g.stroke();
    });
    P.innerShade(VN_PAL.ink, { alpha: 0.26, blurPx: 5 });
  };
  return [pts, paint];
}

/** 8. MULTI-LAYER DYNAMIC FIRE (Scarlet outer -> Orange mid -> Butter-yellow core!) */
export function vnFlame(scale = 1) {
  const pts = fd((g) => {
    D.poly(g, [
      [-1.3 * scale, 0], [1.3 * scale, 0], [1.65 * scale, 1.5 * scale], [0.95 * scale, 2.5 * scale],
      [1.2 * scale, 3.6 * scale], [0.2 * scale, 4.8 * scale], [-0.45 * scale, 3.3 * scale],
      [-1.15 * scale, 4.0 * scale], [-1.55 * scale, 1.8 * scale],
    ]);
  }, 4.2 * scale, 5.4 * scale, 'vnFlame');
  const paint = (P) => {
    const { g, box } = P;
    P.gradient(VN_PAL.fireMid, VN_PAL.fireOuter, 0.45);
    P.draw(() => {
      const cx = box.x0 + box.w * 0.50;
      g.fillStyle = VN_PAL.fireMid;
      g.beginPath(); g.ellipse(cx, box.y0 + box.h * 0.36, box.w * 0.30, box.h * 0.32, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = VN_PAL.fireCore;
      g.beginPath(); g.ellipse(cx, box.y0 + box.h * 0.24, box.w * 0.18, box.h * 0.20, 0, 0, Math.PI * 2); g.fill();
    });
    P.innerShade('#821d0c', { alpha: 0.28, blurPx: 6 });
  };
  return [pts, paint];
}

/** 9. SOARING CUT-PAPER AIRPLANE / SKY BIRD (for Worm's-Eye Sky Look-Up shots!) */
export function vnSkyPlane(scale = 1) {
  const pts = fd((g) => {
    D.poly(g, [[-3.4 * scale, 1.2 * scale], [3.4 * scale, 1.2 * scale], [0.55 * scale, 0.45 * scale], [0, 0], [-0.55 * scale, 0.45 * scale]]);
    D.poly(g, [[-0.55 * scale, 0.5 * scale], [0, 2.65 * scale], [0.55 * scale, 0.5 * scale]]);
  }, 7.6 * scale, 3.4 * scale, 'vnSkyPlane');
  const paint = (P) => {
    const { g, box } = P;
    P.gradient('#fcf6e8', '#d9ceb8', 0.45);
    P.draw(() => {
      g.fillStyle = VN_PAL.red;
      g.fillRect(box.x0 + box.w * 0.14, box.y0 + box.h * 0.34, box.w * 0.72, box.h * 0.12);
      g.fillStyle = VN_PAL.gold;
      g.beginPath(); g.arc(box.x0 + box.w * 0.50, box.y0 + box.h * 0.40, box.w * 0.055, 0, Math.PI * 2); g.fill();
    });
    P.innerShade(VN_PAL.ink, { alpha: 0.26, blurPx: 5 });
  };
  return [pts, paint];
}
