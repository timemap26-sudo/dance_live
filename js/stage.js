// 全畫面 canvas：舞台、教練、玩家骨架、節奏列、特效。
import { POSES, skeleton, matchPose } from './poses.js';
import { drawCoach, drawPicto } from './figure.js';
import { computeLayout, coachSize, coachShift } from './framing.js';

const FONT = '"Dela Gothic One","PingFang TC","Noto Sans TC",sans-serif';
const BONES = [[11, 13, 0], [13, 15, 1], [12, 14, 2], [14, 16, 3], [23, 25, 4], [25, 27, 5], [24, 26, 6], [26, 28, 7]];
const GOOD = '#5cff8f';

export class Stage {
  constructor(canvas) {
    this.cv = canvas; this.c = canvas.getContext('2d');
    this.calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.trails = [[], []]; this.pops = []; this.bits = [];
    this.players = 1; this.aspect = 4 / 3;
    this.resize();
  }
  resize() {
    const d = Math.min(devicePixelRatio || 1, 1.5);
    this.W = innerWidth; this.H = innerHeight; this.d = d;
    this.cv.width = Math.round(this.W * d); this.cv.height = Math.round(this.H * d);
    this.layout();
  }
  layout() { Object.assign(this, computeLayout(this.W, this.H, this.aspect, this.players)); }
  // 影片比例改變（例如轉動 iPad）時重新排版；有改變才回傳 true
  setAspect(a) {
    if (!(a > 0) || Math.abs(a - this.aspect) < 0.01) return false;
    this.aspect = a; this.layout();
    return true;
  }
  begin() {
    const { c, d } = this;
    c.setTransform(d, 0, 0, d, 0, 0);
    c.clearRect(0, 0, this.W, this.H);
  }

  // 舞台背景 + 教練。beat 可為小數
  drawStage(r, look, angles, beat, at = 0.5, foot = 0.9, tall = null, clear = null) {
    const { c } = this;
    c.save();
    c.beginPath(); c.rect(r.x, r.y, r.w, r.h); c.clip();
    c.fillStyle = look.bg; c.fillRect(r.x, r.y, r.w, r.h);
    const cx = r.x + r.w * at, fy = r.y + r.h * foot, hy = fy - r.h * 0.18;
    const s = tall ?? coachSize(r.w, r.h);
    const R = Math.hypot(r.w, r.h), oy = fy - s * 0.55;
    c.fillStyle = look.ray;
    const spin = this.calm ? 0 : beat * 0.05;
    c.beginPath();
    for (let i = 0; i < 12; i++) {
      const a = spin + (i * Math.PI) / 6;
      c.moveTo(cx, oy); c.lineTo(cx + Math.cos(a) * R, oy + Math.sin(a) * R); c.lineTo(cx + Math.cos(a + 0.26) * R, oy + Math.sin(a + 0.26) * R);
    }
    c.fill();
    // 會跟拍子亮起的地板
    c.fillStyle = look.floor; c.fillRect(r.x, hy, r.w, r.y + r.h - hy + 1);
    const rows = 4, cols = 8, bot = r.y + r.h, step = Math.floor(beat);
    const px = (u, k) => cx + (u - 0.5) * r.w * (0.95 + k * 1.1) * (at === 0.5 ? 1 : 1.7);
    const py = (k) => hy + (bot - hy) * Math.pow(k, 1.5);
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      if ((x * 3 + y * 5 + step * 7) % 4) continue;
      if (clear && clear(px((x + 0.5) / cols, (y + 1) / rows), py((y + 1) / rows))) continue;
      const k0 = y / rows, k1 = (y + 1) / rows, g = 0.006;
      c.globalAlpha = this.calm ? 0.5 : 0.35 + 0.5 * (1 - (beat % 1));
      c.fillStyle = look.tile;
      c.beginPath();
      c.moveTo(px(x / cols + g, k0), py(k0) + 1); c.lineTo(px((x + 1) / cols - g, k0), py(k0) + 1);
      c.lineTo(px((x + 1) / cols - g, k1), py(k1) - 1); c.lineTo(px(x / cols + g, k1), py(k1) - 1);
      c.fill();
    }
    c.globalAlpha = 0.35; c.fillStyle = look.ink;
    c.beginPath(); c.ellipse(cx, fy, s * 0.3, s * 0.035, 0, 0, 7); c.fill();
    c.globalAlpha = 1;
    const sway = this.calm ? 0 : Math.sin((beat * Math.PI) / 2) * 0.05;
    const j = skeleton(angles, sway);
    c.translate(cx + (tall ? 0 : coachShift(j, r.w / 2 / s) * s), fy);
    drawCoach(c, j, s, look);
    c.restore();
  }

  // 首頁和成績頁：整個畫面就是舞台，教練站在沒有文字的一邊
  drawHero(r, look, angles, beat, landscape, left, scroll = 0) {
    if (landscape) this.drawStage(r, look, angles, beat, left ? 0.24 : 0.77, 0.9, left ? Math.min(r.h * 0.7, r.w * 0.42) : Math.min(r.h * 0.76, r.w * 0.43), left ? null : (x) => x < r.w * 0.62);
    else {
      this.c.fillStyle = look.floor; this.c.fillRect(r.x, r.y, r.w, r.h);
      this.drawStage({ ...r, y: r.y - scroll }, look, angles, beat, 0.5, 0.325, Math.min(r.h * 0.27, r.w * 0.8), (x, y) => y > r.h * 0.4);
    }
  }

  // 關節點 → 畫面座標，與完整顯示的影片對齊
  mapper(aspect) {
    const r = this.view, k = Math.min(r.h, r.w / aspect);
    const dx = r.x + (r.w - aspect * k) / 2, dy = r.y + (r.h - k) / 2;
    return { k, at: (p) => ({ x: p.x * k + dx, y: p.y * k + dy }) };
  }

  drawPlayer(i, person, aspect, target, look, upper) {
    const tr = this.trails[i];
    if (!person) { tr.length = 0; return; }
    const { c } = this, m = this.mapper(aspect), r = this.view;
    const limbs = target ? matchPose(person.angles, target, upper).limbs : [];
    const P = person.pts.map(m.at);
    const w = Math.max(7, m.k * Math.min(0.03, person.size * 0.075));
    c.save();
    c.beginPath(); c.rect(r.x, r.y, r.w, r.h); c.clip();
    c.lineCap = c.lineJoin = 'round';
    tr.push([P[15], P[16]]); if (tr.length > 9) tr.shift();
    c.strokeStyle = i ? '#7dffcf' : look.tile;
    for (const h of [0, 1]) for (let n = 1; n < tr.length; n++) {
      c.globalAlpha = (n / tr.length) * 0.6; c.lineWidth = w * 1.5 * (n / tr.length);
      c.beginPath(); c.moveTo(tr[n - 1][h].x, tr[n - 1][h].y); c.lineTo(tr[n][h].x, tr[n][h].y); c.stroke();
    }
    c.globalAlpha = 1;
    const vis = BONES.filter(([a, b, l]) => (l < 4 || !upper) && (l < 4 || person.angles[l] != null));
    const box = [11, 12, 24, 23];
    for (const pass of [0, 1]) {
      c.lineWidth = pass ? w : w + 8;
      if (person.pts[23].v > 0.4) {
        c.strokeStyle = pass ? '#ffffff' : look.ink;
        c.beginPath(); box.forEach((b, n) => (n ? c.lineTo(P[b].x, P[b].y) : c.moveTo(P[b].x, P[b].y))); c.closePath(); c.stroke();
      }
      for (const [a, b, l] of vis) {
        c.strokeStyle = pass ? ((limbs[l] ?? 0) > 0.7 ? GOOD : '#ffffff') : look.ink;
        c.beginPath(); c.moveTo(P[a].x, P[a].y); c.lineTo(P[b].x, P[b].y); c.stroke();
      }
    }
    // 要動腳時，腳踝也亮起
    if (target?.feet && !upper) for (const f of [27, 28]) if (person.pts[f].v >= 0.5) {
      c.fillStyle = look.ink; c.beginPath(); c.arc(P[f].x, P[f].y, w * 1.35 + 4, 0, 7); c.fill();
      c.fillStyle = '#ffd52e'; c.beginPath(); c.arc(P[f].x, P[f].y, w * 1.35, 0, 7); c.fill();
    }
    for (const h of [15, 16]) {
      c.fillStyle = look.ink; c.beginPath(); c.arc(P[h].x, P[h].y, w * 1.35 + 4, 0, 7); c.fill();
      c.fillStyle = i ? '#7dffcf' : look.tile; c.beginPath(); c.arc(P[h].x, P[h].y, w * 1.35, 0, 7); c.fill();
    }
    c.restore();
  }

  // 站位提示框
  drawGuide(players, ok, upper, holds, look) {
    const { c, view: r } = this;
    for (let i = 0; i < players; i++) {
      const w = r.w / players, cx = r.x + w * (i + 0.5);
      const h = Math.min(r.h * (upper ? 1.35 : 0.84), w * 1.5);
      c.save();
      c.beginPath(); c.rect(r.x, r.y, r.w, r.h); c.clip();
      c.translate(cx, upper ? r.y + r.h * 0.18 + h : r.y + r.h * 0.95);
      c.globalAlpha = ok[i] ? 0.28 : 0.6;
      drawPicto(c, skeleton(POSES.up.a), h, ok[i] ? GOOD : '#ffffff');
      c.restore();
      if (holds[i] > 0) this.ring(cx, r.y + r.h * 0.5, Math.min(70, w * 0.16), holds[i], look);
    }
    if (players === 2) { c.fillStyle = '#ffffff'; c.fillRect(r.x + r.w / 2 - 2, r.y, 4, r.h); }
  }
  ring(x, y, rad, k, look) {
    const { c } = this;
    c.lineWidth = rad * 0.34; c.lineCap = 'butt';
    c.strokeStyle = look.ink; c.beginPath(); c.arc(x, y, rad, 0, 7); c.stroke();
    c.strokeStyle = GOOD; c.beginPath(); c.arc(x, y, rad, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2); c.stroke();
  }

  drawLane(chart, t, look, results) {
    const { c, lane: r } = this;
    c.fillStyle = look.ink; c.fillRect(r.x, r.y, r.w, r.h);
    const hx = r.x + Math.max(74, r.h * 0.72), rad = r.h * 0.41, cy = r.y + r.h / 2;
    const speed = Math.max(r.h * 1.25, 150) / Math.min(chart.spb * 2, 1.05);
    const beat = t / chart.spb, pulse = this.calm ? 0 : Math.pow(1 - (((beat % 1) + 1) % 1), 2);
    // 拍線
    c.fillStyle = look.bg;
    for (let b = Math.ceil(beat); ; b++) {
      const x = hx + (b * chart.spb - t) * speed;
      if (x > r.w) break;
      c.globalAlpha = b % 4 ? 0.35 : 0.9; c.fillRect(x - 1.5, r.y + r.h * 0.42, 3, r.h * 0.16);
    }
    c.globalAlpha = 1;
    c.fillStyle = look.bg; c.beginPath(); c.arc(hx, cy, rad * (1 + pulse * 0.08), 0, 7); c.fill();
    for (const n of chart.notes) {
      const x = hx + (n.t - t) * speed;
      if (x > r.w + rad) break;
      const past = t - n.t;
      if (past > 0.45) continue;
      const res = results?.[n.id];
      const grow = past > 0 ? 1 + past * 0.9 : 1;
      c.save();
      c.globalAlpha = past > 0 ? Math.max(0, 1 - past / 0.45) : 1;
      c.translate(past > 0 ? hx : x, cy); c.scale(grow, grow);
      if (n.gold) { c.fillStyle = '#ffd52e'; c.beginPath(); for (let i = 0; i < 20; i++) { const a = (i * Math.PI) / 10, q = rad * (i % 2 ? 0.86 : 1.06); c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.fill(); }
      const color = res && res.key !== 'miss' ? GOOD : n.gold ? look.ink : '#ffffff';
      c.translate(0, rad * 0.8);
      drawPicto(c, n.sk ??= skeleton(POSES[n.pose].a), rad * 1.62, color, POSES[n.pose].feet && color === '#ffffff' ? '#ffd52e' : color);
      c.restore();
    }
    c.strokeStyle = '#ffffff'; c.lineWidth = 5 + pulse * 4; c.beginPath(); c.arc(hx, cy, rad * (1 + pulse * 0.08), 0, 7); c.stroke();
  }

  // 走位箭頭：兩米外也看得到
  drawMove(i, players, dir, look) {
    if (dir !== 'left' && dir !== 'right') return;
    const { c, view: r } = this, s = Math.min(r.h * 0.2, (r.w / players) * 0.3);
    const nudge = this.calm ? 0 : Math.abs(Math.sin(performance.now() / 260)) * s * 0.2;
    c.save();
    c.translate(r.x + (r.w * (i + 0.5)) / players, r.y + r.h * 0.5);
    if (dir === 'left') c.scale(-1, 1);
    c.translate(nudge, 0);
    c.beginPath();
    for (const [x, y] of [[-1, -0.3], [0.1, -0.3], [0.1, -0.75], [1, 0], [0.1, 0.75], [0.1, 0.3], [-1, 0.3]]) c.lineTo(x * s, y * s);
    c.closePath(); c.lineJoin = 'round';
    c.lineWidth = s * 0.2; c.strokeStyle = look.ink; c.stroke();
    c.fillStyle = look.tile; c.fill();
    c.restore();
  }

  pop(player, players, grade, combo, gold, look) {
    const r = this.view, x = r.x + (r.w * (player + 0.5)) / players;
    const y = r.y + r.h * (r.w / players < 480 ? 0.34 : 0.2);
    const color = { perfect: '#ffd52e', great: GOOD, ok: '#ffffff', miss: '#c9c9d4' }[grade.key];
    this.pops = this.pops.filter((p) => p.player !== player);
    this.pops.push({ player, x, y, text: gold && grade.key === 'perfect' ? '金牌！' : grade.label, combo, color, ink: look.ink, at: performance.now(), size: Math.min(84, (r.w / players) * 0.17) });
    if (grade.key === 'perfect' && !this.calm) {
      const n = gold ? 34 : 16;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2, v = 160 + ((i * 97) % 200);
        this.bits.push({ x, y, vx: Math.cos(a) * v * 1.4, vy: Math.sin(a) * v - 80, color: [look.tile, look.bg, '#ffffff'][i % 3], r: 7 + (i % 4) * 2, at: performance.now() });
      }
    }
  }
  drawFx() {
    const { c } = this, now = performance.now();
    this.bits = this.bits.filter((b) => now - b.at < 900);
    for (const b of this.bits) {
      const s = (now - b.at) / 1000;
      c.save(); c.globalAlpha = 1 - s / 0.9; c.fillStyle = b.color;
      c.translate(b.x + b.vx * s, b.y + b.vy * s + 420 * s * s); c.rotate(s * 9);
      c.fillRect(-b.r / 2, -b.r / 2, b.r, b.r * 1.5); c.restore();
    }
    this.pops = this.pops.filter((p) => now - p.at < 850);
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    for (const p of this.pops) {
      const s = (now - p.at) / 850, z = this.calm ? 1 : 1 + 0.5 * Math.pow(Math.max(0, 1 - s * 6), 2);
      c.save(); c.globalAlpha = Math.min(1, (1 - s) * 4);
      c.translate(p.x, p.y); c.scale(z, z);
      this.word(p.text, 0, 0, p.size, p.color, p.ink);
      if (p.combo >= 3) this.word(`${p.combo} 連擊`, 0, p.size * 0.95, p.size * 0.42, '#ffffff', p.ink);
      c.restore();
    }
  }
  word(text, x, y, size, color, ink) {
    const { c } = this;
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.font = `${size}px ${FONT}`;
    c.strokeStyle = ink; c.lineWidth = size * 0.16; c.strokeText(text, x, y);
    c.fillStyle = color; c.fillText(text, x, y);
  }
  count(n, frac, look) {
    const r = this.view, { c } = this;
    c.save(); c.translate(r.x + r.w / 2, r.y + r.h / 2);
    const z = this.calm ? 1 : 1.35 - frac * 0.35; c.scale(z, z);
    this.word(String(n), 0, 0, Math.min(r.w, r.h) * 0.42, look.tile, look.ink);
    c.restore();
  }
}
