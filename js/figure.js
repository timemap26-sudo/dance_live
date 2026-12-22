// 教練角色與小圖示。原點在腳底中間，scale = 全身高度（像素）。

function capsulePath(c, p, q, r1, r2) {
  const a = Math.atan2(q.y - p.y, q.x - p.x), h = Math.PI / 2;
  c.beginPath();
  c.arc(p.x, p.y, r1, a + h, a - h);
  c.arc(q.x, q.y, r2, a - h, a + h);
  c.closePath();
}
const blob = (c, x, y, rx, ry = rx, rot = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, 7); c.closePath(); };

function torsoPath(c, j, g) {
  const s = 0.045 + g, h = 0.05 + g;
  c.beginPath();
  c.moveTo(j.ls.x - s * 0.7, j.ls.y - s);
  c.quadraticCurveTo(j.neck.x, j.neck.y - s * 1.5, j.rs.x + s * 0.7, j.rs.y - s);
  c.quadraticCurveTo(j.rs.x + s * 1.1, j.rs.y + s, j.rh.x + h * 0.55, (j.rs.y + j.rh.y) / 2);
  c.lineTo(j.rh.x + h, j.rh.y + h * 0.9);
  c.quadraticCurveTo((j.lh.x + j.rh.x) / 2, j.rh.y + h * 1.7, j.lh.x - h, j.lh.y + h * 0.9);
  c.lineTo(j.lh.x - h * 0.55, (j.ls.y + j.lh.y) / 2);
  c.quadraticCurveTo(j.ls.x - s * 1.1, j.ls.y + s, j.ls.x - s * 0.7, j.ls.y - s);
  c.closePath();
}

const foot = (c, p, dir, g) => blob(c, p.x + dir * 0.028, p.y - 0.004, 0.062 + g, 0.032 + g, dir * 0.06);

// 有明暗面的形狀：先填暗色，再把同一形狀往左上移，疊上亮色（光源在左上）
function shaded(c, path, light, dark, off = 0.016) {
  path(); c.fillStyle = dark; c.fill();
  c.save(); path(); c.clip();
  c.translate(-off, -off * 0.6); path(); c.fillStyle = light; c.fill();
  c.restore();
}

// 新角色的頭髮與帽，g = 描邊外擴。back 在頭後面，front 蓋住額頭。
const HAIR_BACK = {
  twin(c, h, g) {
    for (const s of [-1, 1]) { blob(c, h.x + s * 0.125, h.y + 0.02, 0.042 + g, 0.095 + g, s * -0.35); c.fill(); blob(c, h.x + s * 0.085, h.y - 0.06, 0.034 + g); c.fill(); }
    blob(c, h.x, h.y - 0.012, 0.08 + g, 0.086 + g); c.fill();
  },
  bob(c, h, g) { c.beginPath(); c.roundRect(h.x - 0.088 - g, h.y - 0.1 - g, 0.176 + 2 * g, 0.19 + 2 * g, [0.085, 0.085, 0.02, 0.02]); c.fill(); },
  idol(c, h, g) { blob(c, h.x, h.y - 0.024, 0.081 + g, 0.082 + g); c.fill(); },
  cap(c, h, g) { blob(c, h.x, h.y - 0.02, 0.077 + g, 0.084 + g); c.fill(); },
  santa(c, h, g) { blob(c, h.x, h.y - 0.01, 0.079 + g, 0.086 + g); c.fill(); if (g) { blob(c, h.x + 0.03, h.y - 0.1, 0.085 + g, 0.055 + g, 0.4); c.fill(); blob(c, h.x + 0.115, h.y - 0.06, 0.028 + g); c.fill(); } },
};
function hairFront(c, h, look) {
  const fringe = (...p) => { c.beginPath(); c.moveTo(h.x - 0.074, h.y + 0.004); c.quadraticCurveTo(h.x - 0.08, h.y - 0.092, h.x, h.y - 0.094); c.quadraticCurveTo(h.x + 0.08, h.y - 0.092, h.x + 0.074, h.y + 0.004); for (const [x, y] of p) c.lineTo(h.x + x, h.y + y); c.closePath(); };
  if (look.kind === 'twin') {
    shaded(c, () => fringe([0.05, -0.03], [0.02, -0.022], [0, -0.05], [-0.02, -0.022], [-0.05, -0.03]), look.hair, look.hair2, 0.01);
    c.fillStyle = look.tile; for (const s of [-1, 1]) { blob(c, h.x + s * 0.083, h.y - 0.058, 0.02); c.fill(); }
  } else if (look.kind === 'bob') {
    shaded(c, () => fringe([0.056, -0.024], [-0.056, -0.024]), look.hair2, look.hair, 0.008);
  } else if (look.kind === 'idol') {
    shaded(c, () => fringe([0.06, -0.03], [0.03, -0.05], [-0.01, -0.012], [-0.03, -0.034], [-0.052, -0.004]), look.hair, look.hair2, 0.01);
  } else if (look.kind === 'cap') {
    shaded(c, () => { c.beginPath(); c.moveTo(h.x - 0.08, h.y - 0.034); c.bezierCurveTo(h.x - 0.08, h.y - 0.13, h.x + 0.08, h.y - 0.13, h.x + 0.08, h.y - 0.034); c.closePath(); }, look.trim, '#cf3c22', 0.012);
    c.fillStyle = look.hair; blob(c, h.x, h.y - 0.036, 0.034, 0.018); c.fill();
    c.fillStyle = '#cf3c22'; c.beginPath(); c.roundRect(h.x - 0.083, h.y - 0.042, 0.166, 0.015, 0.006); c.fill();
  } else if (look.kind === 'santa') {
    shaded(c, () => { c.beginPath(); c.moveTo(h.x - 0.076, h.y - 0.04); c.bezierCurveTo(h.x - 0.06, h.y - 0.17, h.x + 0.1, h.y - 0.17, h.x + 0.122, h.y - 0.07); c.quadraticCurveTo(h.x + 0.08, h.y - 0.09, h.x + 0.076, h.y - 0.04); c.closePath(); }, look.suit, look.shade, 0.012);
    c.fillStyle = look.trim; blob(c, h.x + 0.117, h.y - 0.06, 0.026); c.fill();
    c.beginPath(); c.roundRect(h.x - 0.086, h.y - 0.058, 0.172, 0.034, 0.017); c.fill();
  }
}
function skirtPath(c, j, g) {
  const y = j.hip.y;
  c.beginPath();
  c.moveTo(j.lh.x - 0.035 - g, y - 0.055 - g); c.lineTo(j.rh.x + 0.035 + g, y - 0.055 - g);
  c.lineTo(j.rh.x + 0.105 + g, y + 0.085 + g); c.lineTo(j.lh.x - 0.105 - g, y + 0.085 + g); c.closePath();
}
// 新角色的衣服細節
function outfit(c, j, n, mid, look) {
  c.save(); torsoPath(c, j, 0); c.clip();
  if (look.kind === 'twin') {
    c.fillStyle = look.trim; c.beginPath(); c.moveTo(n.x - 0.13, n.y - 0.06); c.lineTo(n.x + 0.13, n.y - 0.06); c.lineTo(n.x, n.y + 0.075); c.fill();
    c.fillStyle = look.tile; for (const s of [-1, 1]) { blob(c, n.x + s * 0.028, n.y + 0.07, 0.03, 0.018, s * 0.4); c.fill(); }
  } else if (look.kind === 'bob') {
    c.fillStyle = look.skin; c.fillRect(j.hip.x - 0.2, mid.y + 0.012, 0.4, 0.075);
    c.fillStyle = look.trim; c.fillRect(j.hip.x - 0.2, j.hip.y - 0.012, 0.4, 0.024);
    c.lineWidth = 0.01; c.strokeStyle = look.trim; c.beginPath(); c.moveTo(n.x - 0.045, n.y - 0.06); c.lineTo(n.x, n.y + 0.03); c.lineTo(n.x + 0.045, n.y - 0.06); c.moveTo(n.x, n.y + 0.03); c.lineTo(mid.x, mid.y + 0.012); c.stroke();
  } else if (look.kind === 'idol') {
    c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(n.x - 0.05, n.y - 0.07); c.lineTo(n.x + 0.05, n.y - 0.07); c.lineTo(j.hip.x + 0.028, j.hip.y); c.lineTo(j.hip.x - 0.028, j.hip.y); c.fill();
    c.fillStyle = look.trim; for (const s of [-1, 1]) { c.save(); c.translate(mid.x + s * 0.066, mid.y - 0.05); c.rotate(s * 0.25); c.fillRect(-0.022, -0.007, 0.044, 0.014); c.fillRect(-0.022, 0.018, 0.044, 0.014); c.restore(); }
    c.fillRect(j.hip.x - 0.2, j.hip.y - 0.006, 0.4, 0.024);
  } else if (look.kind === 'cap') {
    c.fillStyle = look.shade; c.beginPath(); c.roundRect(mid.x - 0.062, mid.y + 0.03, 0.124, 0.07, 0.022); c.fill();
    c.fillStyle = look.trim; blob(c, mid.x, mid.y - 0.055, 0.036); c.fill();
    c.fillStyle = look.suit; blob(c, mid.x, mid.y - 0.055, 0.016); c.fill();
  } else {
    c.fillStyle = look.trim; c.fillRect(mid.x - 0.016, n.y - 0.08, 0.032, 0.5);
    c.fillStyle = look.ink; c.fillRect(j.hip.x - 0.2, j.hip.y - 0.045, 0.4, 0.036);
    c.fillStyle = look.tile2 ?? '#ffd84d'; c.beginPath(); c.roundRect(j.hip.x - 0.026, j.hip.y - 0.052, 0.052, 0.05, 0.008); c.fill();
  }
  c.restore();
}

export function drawCoach(c, j, scale, look, line = '#ffffff') {
  c.save();
  c.scale(scale, scale);
  const legs = [[j.lh, j.lk, j.lf, -1], [j.rh, j.rk, j.rf, 1]];
  const arms = [[j.ls, j.le, j.lw], [j.rs, j.re, j.rw]];
  const flare = look.kind === 'afro' ? 0.068 : 0.044;
  const headR = 0.066, hd = j.head;

  // 白色貼紙描邊
  const g = 0.02;
  c.fillStyle = line;
  for (const [a, b, d, s] of legs) {
    capsulePath(c, a, b, 0.056 + g, 0.046 + g); c.fill();
    capsulePath(c, b, d, 0.046 + g, flare + g); c.fill();
    foot(c, d, s, g); c.fill();
  }
  torsoPath(c, j, g); c.fill();
  if (look.kind === 'afro') { blob(c, hd.x, hd.y - 0.03, 0.125 + g, 0.115 + g); c.fill(); }
  if (look.kind === 'astro') {
    blob(c, hd.x, hd.y - 0.005, 0.105 + g); c.fill();
    c.beginPath(); c.roundRect(j.neck.x - 0.15 - g, j.neck.y - g, 0.3 + 2 * g, 0.24 + 2 * g, 0.05); c.fill();
  }
  if (look.kind === 'hat') { blob(c, hd.x, hd.y - 0.045, 0.16 + g, 0.04 + g); c.fill(); blob(c, hd.x, hd.y - 0.02, 0.085 + g, 0.1 + g); c.fill(); }
  HAIR_BACK[look.kind]?.(c, hd, g);
  if (look.kind === 'twin') { skirtPath(c, j, g); c.fill(); }
  for (const [a, b, d] of arms) {
    capsulePath(c, a, b, 0.043 + g, 0.036 + g); c.fill();
    capsulePath(c, b, d, 0.036 + g, 0.032 + g); c.fill();
    blob(c, d.x, d.y, 0.045 + g); c.fill();
  }

  if (look.kind === 'astro') {
    c.fillStyle = look.trim;
    c.beginPath(); c.roundRect(j.neck.x - 0.15, j.neck.y, 0.3, 0.24, 0.05); c.fill();
  }
  // 腿
  for (const [a, b, d, s] of legs) {
    foot(c, d, s, 0); c.fillStyle = look.trim; c.fill();
    if (look.kind === 'hat') {
      shaded(c, () => capsulePath(c, b, d, 0.036, 0.026), look.skin, '#5a2e18');
      shaded(c, () => capsulePath(c, a, b, 0.058, 0.056), look.trim, '#f0d489');
    } else if (look.kind === 'twin' || look.kind === 'bob') {
      // 短裙／短褲配長靴
      shaded(c, () => capsulePath(c, a, b, 0.052, 0.042), look.skin, look.dark);
      if (look.kind === 'bob') shaded(c, () => capsulePath(c, a, { x: a.x + (b.x - a.x) * 0.35, y: a.y + (b.y - a.y) * 0.35 }, 0.06, 0.06), look.suit, look.shade);
      shaded(c, () => capsulePath(c, b, d, 0.044, 0.042), look.kind === 'bob' ? look.suit : look.trim, look.kind === 'bob' ? look.shade : look.hair2);
    } else {
      shaded(c, () => capsulePath(c, a, b, 0.056, 0.046), look.suit, look.shade);
      shaded(c, () => capsulePath(c, b, d, 0.046, flare), look.suit, look.shade);
    }
    if (look.kind === 'astro') { capsulePath(c, { x: d.x + (b.x - d.x) * 0.22, y: d.y + (b.y - d.y) * 0.22 }, d, 0.05, 0.048); c.fillStyle = look.trim; c.fill(); }
  }
  // 身體
  shaded(c, () => torsoPath(c, j, 0), look.suit, look.shade, 0.022);
  if (look.kind === 'twin') {
    shaded(c, () => skirtPath(c, j, 0), look.tile, '#f2d64a');
    c.strokeStyle = '#e8c838'; c.lineWidth = 0.007;
    for (const u of [-0.6, -0.2, 0.2, 0.6]) { c.beginPath(); c.moveTo(j.hip.x + u * 0.09, j.hip.y - 0.05); c.lineTo(j.hip.x + u * 0.16, j.hip.y + 0.083); c.stroke(); }
  }
  const n = j.neck, mid = { x: (n.x + j.hip.x) / 2, y: (n.y + j.hip.y) / 2 };
  if (look.kind === 'afro') {
    c.fillStyle = look.skin;
    c.beginPath(); c.moveTo(n.x - 0.052, n.y - 0.045); c.lineTo(n.x + 0.052, n.y - 0.045); c.lineTo(mid.x, mid.y - 0.005); c.fill();
    c.fillStyle = look.trim; blob(c, mid.x, mid.y - 0.055, 0.021); c.fill();
    c.beginPath(); c.roundRect(j.hip.x - 0.105, j.hip.y - 0.02, 0.21, 0.032, 0.01); c.fill();
  } else if (look.kind === 'astro') {
    c.fillStyle = look.bg; c.beginPath(); c.roundRect(mid.x - 0.06, mid.y - 0.05, 0.12, 0.075, 0.016); c.fill();
    c.fillStyle = look.accent; blob(c, mid.x - 0.03, mid.y - 0.013, 0.015); c.fill();
    c.fillStyle = look.trim; blob(c, mid.x + 0.02, mid.y - 0.013, 0.015); c.fill();
  } else if (look.kind !== 'hat') outfit(c, j, n, mid, look);
  else {
    c.save(); torsoPath(c, j, 0); c.clip();
    c.fillStyle = look.trim;
    for (const [x, y, r] of [[-0.08, -0.08, 0.5], [0.07, -0.05, -0.6], [-0.03, 0.02, -0.4], [0.08, 0.07, 0.7], [-0.09, 0.09, -0.8], [0.01, 0.13, 0.4]])
      for (const k of [-0.7, 0, 0.7]) { blob(c, mid.x + x + Math.sin(r + k) * 0.022, mid.y + y - Math.cos(r + k) * 0.022, 0.009, 0.024, r + k); c.fill(); }
    c.restore();
  }
  // 頭
  if (HAIR_BACK[look.kind]) { c.fillStyle = look.hair2; HAIR_BACK[look.kind](c, hd, 0); }
  c.fillStyle = look.kind === 'astro' ? look.shade : look.skin;
  capsulePath(c, hd, { x: n.x, y: n.y - 0.02 }, 0.034, 0.034); c.fill();
  if (look.kind === 'afro') {
    shaded(c, () => blob(c, hd.x, hd.y - 0.03, 0.125, 0.115), '#5a1236', look.hair, 0.03);
    c.fillStyle = look.skin; blob(c, hd.x, hd.y + 0.008, headR * 0.92, headR * 1.05); c.fill();
    c.fillStyle = look.trim; c.beginPath(); c.roundRect(hd.x - 0.066, hd.y - 0.052, 0.132, 0.024, 0.008); c.fill();
    c.fillStyle = look.ink; for (const s of [-1, 1]) { blob(c, hd.x + s * 0.028, hd.y + 0.001, 0.026, 0.019); c.fill(); }
    c.fillRect(hd.x - 0.02, hd.y - 0.006, 0.04, 0.007);
  } else if (look.kind === 'astro') {
    c.strokeStyle = look.trim; c.lineWidth = 0.012; c.beginPath(); c.moveTo(hd.x + 0.05, hd.y - 0.09); c.lineTo(hd.x + 0.075, hd.y - 0.15); c.stroke();
    c.fillStyle = look.trim; blob(c, hd.x + 0.077, hd.y - 0.155, 0.018); c.fill();
    shaded(c, () => blob(c, hd.x, hd.y - 0.005, 0.105), look.suit, look.shade, 0.02);
    c.fillStyle = look.ink; blob(c, hd.x, hd.y, 0.082, 0.07); c.fill();
    c.fillStyle = look.accent; for (const s of [-1, 1]) { blob(c, hd.x + s * 0.03, hd.y - 0.002, 0.012, 0.018); c.fill(); }
    c.fillStyle = '#ffffff'; blob(c, hd.x - 0.05, hd.y - 0.032, 0.016, 0.009, -0.7); c.fill();
  } else if (HAIR_BACK[look.kind]) {
    c.fillStyle = look.skin; blob(c, hd.x, hd.y + 0.006, headR * 0.92, headR * 1.08); c.fill();
    c.fillStyle = look.ink; for (const s of [-1, 1]) { blob(c, hd.x + s * 0.027, hd.y + 0.006, 0.01, 0.014); c.fill(); }
    if (look.kind === 'twin' || look.kind === 'santa') { c.fillStyle = '#ff7f9e'; for (const s of [-1, 1]) { blob(c, hd.x + s * 0.042, hd.y + 0.026, 0.012, 0.008); c.fill(); } }
    hairFront(c, hd, look);
  } else {
    c.fillStyle = look.skin; blob(c, hd.x, hd.y + 0.006, headR * 0.92, headR * 1.08); c.fill();
    c.fillStyle = look.ink; for (const s of [-1, 1]) { blob(c, hd.x + s * 0.027, hd.y + 0.004, 0.009, 0.012); c.fill(); }
    shaded(c, () => { c.beginPath(); c.moveTo(hd.x - 0.078, hd.y - 0.04); c.quadraticCurveTo(hd.x - 0.07, hd.y - 0.13, hd.x, hd.y - 0.125); c.quadraticCurveTo(hd.x + 0.07, hd.y - 0.13, hd.x + 0.078, hd.y - 0.04); c.closePath(); }, look.trim, '#f0d489');
    shaded(c, () => blob(c, hd.x, hd.y - 0.045, 0.16, 0.036), look.trim, '#f0d489', 0.01);
    c.fillStyle = look.accent; c.beginPath(); c.roundRect(hd.x - 0.076, hd.y - 0.076, 0.152, 0.024, 0.006); c.fill();
  }
  if (look.kind !== 'astro') {
    c.strokeStyle = '#ffffff'; c.lineWidth = 0.013; c.lineCap = 'round';
    c.beginPath(); c.arc(hd.x, hd.y + 0.024, 0.024, 0.35, Math.PI - 0.35); c.stroke();
  }
  // 手放最前，越過身體時才看得清
  for (const [a, b, d] of arms) {
    shaded(c, () => capsulePath(c, a, b, 0.043, 0.036), look.suit, look.shade, 0.012);
    if (look.kind === 'hat') shaded(c, () => capsulePath(c, b, d, 0.03, 0.026), look.skin, '#5a2e18', 0.01);
    else shaded(c, () => capsulePath(c, b, d, 0.036, 0.032), look.suit, look.shade, 0.012);
    c.fillStyle = look.kind === 'hat' ? look.skin : look.trim; blob(c, d.x, d.y, 0.045); c.fill();
  }
  c.restore();
}

// 節奏列上的單色小圖示
// legs：腳步動作用另一種顏色標示雙腿，並畫出鞋
export function drawPicto(c, j, scale, color, legs = color) {
  c.save();
  c.scale(scale, scale);
  c.strokeStyle = c.fillStyle = color;
  c.lineCap = c.lineJoin = 'round';
  const line = (w, ...p) => { c.lineWidth = w; c.beginPath(); p.forEach((q, i) => (i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y))); c.stroke(); };
  c.strokeStyle = c.fillStyle = legs;
  line(0.085, j.lh, j.lk, j.lf); line(0.085, j.rh, j.rk, j.rf);
  if (legs !== color) { foot(c, j.lf, -1, 0.006); c.fill(); foot(c, j.rf, 1, 0.006); c.fill(); }
  c.strokeStyle = c.fillStyle = color;
  torsoPath(c, j, -0.012); c.fill();
  line(0.075, j.ls, j.le, j.lw); line(0.075, j.rs, j.re, j.rw);
  blob(c, j.head.x, j.head.y - 0.005, 0.075); c.fill();
  c.restore();
}
