// 姿勢資料、骨架數學與評分。全部是純函式，可以在 Node 直接測試。
//
// 角度定義（以畫面為準，鏡像後的玩家與教練同一邊）：
//   0 = 垂直向下，90 = 水平向外，180 = 垂直向上，負數 = 越過身體往內。
//   順序：左上臂、左前臂、右上臂、右前臂、左大腿、左小腿、右大腿、右小腿。

export const LIMBS = ['lua', 'lfa', 'rua', 'rfa', 'lth', 'lsh', 'rth', 'rsh'];

const LEGS = {
  narrow: [4, 4, 4, 4],
  wide: [18, 18, 18, 18],
  squat: [52, 2, 52, 2],
  lungeL: [50, 4, 24, 24],
  lungeR: [24, 24, 50, 4],
  kickL: [42, 42, 2, 2],
  kickR: [2, 2, 42, 42],
  tapL: [36, 36, 2, 2],
  tapR: [2, 2, 36, 36],
  kneeL: [78, -50, 2, 2],
  kneeR: [2, 2, 78, -50],
  flickL: [10, 80, 2, 2],
  flickR: [2, 2, 10, 80],
  sweepL: [46, 46, 32, -18],
  sweepR: [32, -18, 46, 46],
  cross: [-13, -13, -13, -13],
};

const def = (name, arms, legs = 'narrow') => ({ name, a: [...arms, ...LEGS[legs]] });
// 腳步動作：feet = true 時以腳為主計分
const step = (name, arms, legs) => ({ ...def(name, arms, legs), feet: true });

export const POSES = {
  stand: def('預備', [14, 8, 14, 8]),
  plane: def('飛機', [90, 90, 90, 90], 'wide'),
  vee: def('大 V', [145, 145, 145, 145], 'wide'),
  up: def('舉高', [172, 176, 172, 176]),
  cactus: def('仙人掌', [90, 178, 90, 178], 'wide'),
  crow: def('稻草人', [90, 2, 90, 2], 'squat'),
  hips: def('叉腰', [54, -50, 54, -50], 'wide'),
  ring: def('大圓圈', [138, 222, 138, 222]),
  muscle: def('大力士', [92, 205, 92, 205], 'squat'),
  discoR: def('指天', [54, -50, 140, 140], 'wide'),
  discoL: def('指天', [140, 140, 54, -50], 'wide'),
  slideR: def('滑翔', [50, 50, 130, 130], 'lungeR'),
  slideL: def('滑翔', [130, 130, 50, 50], 'lungeL'),
  waveR: def('埃及人', [90, 2, 90, 178], 'wide'),
  waveL: def('埃及人', [90, 178, 90, 2], 'wide'),
  archR: def('拉弓', [90, 268, 90, 90], 'lungeR'),
  archL: def('拉弓', [90, 90, 90, 268], 'lungeL'),
  kickR: def('踢腿', [90, 90, 150, 150], 'kickR'),
  kickL: def('踢腿', [150, 150, 90, 90], 'kickL'),
  tapR: step('側點', [54, -50, 62, 62], 'tapR'),
  tapL: step('側點', [62, 62, 54, -50], 'tapL'),
  kneeR: step('提膝', [160, 168, 54, -50], 'kneeR'),
  kneeL: step('提膝', [54, -50, 160, 168], 'kneeL'),
  flickR: step('後踢', [90, 90, 90, 178], 'flickR'),
  flickL: step('後踢', [90, 178, 90, 90], 'flickL'),
  sweepR: step('滑步', [54, -50, 96, 96], 'sweepR'),
  sweepL: step('滑步', [96, 96, 54, -50], 'sweepL'),
  dabR: def('甩手', [100, 235, 125, 125], 'wide'),
  dabL: def('甩手', [125, 125, 100, 235], 'wide'),
  halfR: def('半圈', [54, -50, 138, 222], 'wide'),
  halfL: def('半圈', [138, 222, 54, -50], 'wide'),
  bloom: def('花托', [64, 214, 64, 214]),
  starR: step('星星踢', [140, 140, 140, 140], 'kickR'),
  starL: step('星星踢', [140, 140, 140, 140], 'kickL'),
  horse: step('馬步', [54, -50, 54, -50], 'squat'),
  punchR: def('出拳', [50, 190, 92, 92], 'lungeR'),
  punchL: def('出拳', [92, 92, 50, 190], 'lungeL'),
  pushR: def('推手', [-60, -75, 92, 92], 'wide'),
  pushL: def('推手', [92, 92, -60, -75], 'wide'),
  paw: def('貓爪', [62, 165, 62, 165], 'wide'),
  cross: def('交叉步', [66, 66, 66, 66], 'cross'),
};

const MIRROR = { R: 'L', L: 'R' };
export function mirrorName(key) {
  const m = key.match(/^(.*)([RL])$/);
  const k = m && m[1] + MIRROR[m[2]];
  return k && POSES[k] ? k : key;
}

export const norm180 = (d) => ((((d + 180) % 360) + 360) % 360) - 180;

// MediaPipe 的 33 個關節點 → 鏡像後的像素座標。aspect = 影片寬 / 高。
// 回傳以影片高度為單位的 {x,y,v}，x 已左右翻轉，所以玩家的左手會在畫面左邊。
export function mirrorLandmarks(lm, aspect) {
  return lm.map((p) => ({ x: (1 - p.x) * aspect, y: p.y, v: p.visibility ?? 1 }));
}

const SEGS = [
  [11, 13, -1], [13, 15, -1], [12, 14, 1], [14, 16, 1],
  [23, 25, -1], [25, 27, -1], [24, 26, 1], [26, 28, 1],
];

// 每段肢體的角度；看不清楚的腿回傳 null（例如半身入鏡）。
// 第 9 項是「離地」：右腳比左腳高多少（以軀幹長度為單位，左腳較高則為負數）。
export function limbAngles(pts) {
  const out = SEGS.map(([a, b, side], i) => {
    const p = pts[a], q = pts[b];
    if (i >= 4 && Math.min(p.v, q.v) < 0.5) return null;
    return (Math.atan2((q.x - p.x) * side, q.y - p.y) * 180) / Math.PI;
  });
  const torso = Math.hypot((pts[11].x + pts[12].x - pts[23].x - pts[24].x) / 2, (pts[11].y + pts[12].y - pts[23].y - pts[24].y) / 2);
  out.push(torso > 0 && Math.min(pts[27].v, pts[28].v) >= 0.5 ? (pts[27].y - pts[28].y) / torso : null);
  return out;
}

// 完全正確 / 完全錯誤的角度誤差。腿的活動範圍小，所以標準較緊。
const TOL = { arm: [16, 62], leg: [10, 38], step: [13, 33] };
const WEIGHT = [1, 1.2, 1, 1.2, 0.5, 0.3, 0.5, 0.3];
const clamp01 = (v) => Math.max(0, Math.min(1, v));

// 腳步動作的腿部得分：真正要動的那段腿才重要，站著不動的另一隻腳不能幫手拿分。
function stepScore(angles, pose, limbs) {
  const still = POSES.stand.a;
  let sum = 0, w = 0;
  for (let i = 4; i < 8; i++) {
    if (limbs[i] == null) return null;
    const k = 0.08 + Math.min(1, Math.abs(pose.a[i] - still[i]) / 30);
    sum += limbs[i] * k; w += k;
  }
  // 提膝、後踢向著鏡頭做時角度會失真，所以抬起正確的腳、抬到一半高度也算對
  const goal = (pose.lift ??= liftOf(pose.a));
  if (Math.abs(goal) > 0.25 && angles[8] != null) {
    const s = clamp01(angles[8] / (goal * 0.5));
    for (const i of goal > 0 ? [6, 7] : [4, 5]) limbs[i] = Math.max(limbs[i], s);
    return Math.max(s, sum / w * (s > 0.3 ? 1 : 0.5));
  }
  return sum / w;
}
const liftOf = (a) => { const j = skeleton(a); return (j.lf.y - j.rf.y) / LEN.torso; };

// pose = POSES 其中一項。回傳 {score 0..1, limbs: [0..1|null]}
export function matchPose(angles, pose, upperOnly = false) {
  const limbs = pose.a.map((want, i) => {
    const ang = angles[i];
    if (ang == null || (upperOnly && i >= 4)) return null;
    const [ok, bad] = i < 4 ? TOL.arm : pose.feet ? TOL.step : TOL.leg;
    return clamp01(1 - (Math.abs(norm180(ang - want)) - ok) / (bad - ok));
  });
  // 上臂做錯時，前臂碰巧同方向不應得分（例如垂手站著對上「稻草人」）
  for (const i of [1, 3]) if (limbs[i] != null) limbs[i] *= 0.3 + 0.7 * (limbs[i - 1] ?? 0);
  const mean = (from, to) => {
    let sum = 0, w = 0;
    for (let i = from; i < to; i++) if (limbs[i] != null) { sum += limbs[i] * WEIGHT[i]; w += WEIGHT[i]; }
    return w ? [sum, w] : [0, 0];
  };
  const [as, aw] = mean(0, 4);
  if (!aw) return { score: 0, limbs };
  if (pose.feet && !upperOnly) {
    const legs = stepScore(angles, pose, limbs), arms = as / aw;
    // 看不到腳：最多只能拿「可以」；腳沒有動：不過關
    if (legs == null) return { score: Math.min(arms, 0.6), limbs };
    return { score: Math.min(0.4 * arms + 0.6 * legs, legs + 0.25), limbs };
  }
  const [ls, lw] = mean(4, 8);
  // 手是主角：單靠站著、腿碰巧對，不會過關
  return { score: Math.min((as + ls) / (aw + lw), as / aw + 0.1), limbs };
}

export const GRADES = [
  { key: 'perfect', label: '完美', min: 0.82, value: 1 },
  { key: 'great', label: '好勁', min: 0.64, value: 0.75 },
  { key: 'ok', label: '可以', min: 0.46, value: 0.45 },
  { key: 'miss', label: '錯過', min: -1, value: 0 },
];
export const gradeOf = (score) => GRADES.find((g) => score >= g.min);

// 由角度推算關節位置（單位：頭頂到腳約 1）。給教練、小圖示及自動示範共用。
const LEN = { ua: 0.17, fa: 0.16, th: 0.225, sh: 0.225, torso: 0.29, shW: 0.105, hipW: 0.06 };
export function skeleton(a, lean = 0) {
  const at = (p, deg, side, len) => {
    const r = (deg * Math.PI) / 180;
    return { x: p.x + Math.sin(r) * len * side, y: p.y + Math.cos(r) * len };
  };
  const hip = { x: 0, y: 0 };
  const lh = { x: -LEN.hipW, y: 0 }, rh = { x: LEN.hipW, y: 0 };
  const lk = at(lh, a[4], -1, LEN.th), lf = at(lk, a[5], -1, LEN.sh);
  const rk = at(rh, a[6], 1, LEN.th), rf = at(rk, a[7], 1, LEN.sh);
  // 較低的腳踩在地面 y = 0；重心放在兩腳之間
  const ground = Math.max(lf.y, rf.y);
  const flat = Math.abs(lf.y - rf.y) < 0.1;
  const cx = flat ? (lf.x + rf.x) / 2 : lf.y > rf.y ? lf.x * 0.6 : rf.x * 0.6;
  const neck = { x: Math.sin(lean) * LEN.torso, y: -Math.cos(lean) * LEN.torso };
  const ls = { x: neck.x - LEN.shW, y: neck.y + 0.012 }, rs = { x: neck.x + LEN.shW, y: neck.y + 0.012 };
  const le = at(ls, a[0], -1, LEN.ua), lw = at(le, a[1], -1, LEN.fa);
  const re = at(rs, a[2], 1, LEN.ua), rw = at(re, a[3], 1, LEN.fa);
  const head = { x: neck.x * 1.25, y: neck.y - 0.115 };
  const j = { hip, lh, rh, lk, lf, rk, rf, neck, ls, rs, le, lw, re, rw, head };
  for (const p of Object.values(j)) { p.x -= cx; p.y -= ground; }
  return j;
}
