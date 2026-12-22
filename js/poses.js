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
};

const def = (name, arms, legs = 'narrow') => ({ name, a: [...arms, ...LEGS[legs]] });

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
export function limbAngles(pts) {
  return SEGS.map(([a, b, side], i) => {
    const p = pts[a], q = pts[b];
    if (i >= 4 && Math.min(p.v, q.v) < 0.5) return null;
    return (Math.atan2((q.x - p.x) * side, q.y - p.y) * 180) / Math.PI;
  });
}

// 完全正確 / 完全錯誤的角度誤差。腿的活動範圍小，所以標準較緊。
const TOL = { arm: [16, 62], leg: [10, 38] };
const WEIGHT = [1, 1.2, 1, 1.2, 0.5, 0.3, 0.5, 0.3];

// 回傳 {score 0..1, limbs: [0..1|null]}
export function matchPose(angles, target, upperOnly = false) {
  const limbs = angles.map((ang, i) => {
    if (ang == null || (upperOnly && i >= 4)) return null;
    const [ok, bad] = i < 4 ? TOL.arm : TOL.leg;
    const d = Math.abs(norm180(ang - target[i]));
    return Math.max(0, Math.min(1, 1 - (d - ok) / (bad - ok)));
  });
  // 上臂做錯時，前臂碰巧同方向不應得分（例如垂手站著對上「稻草人」）
  for (const i of [1, 3]) if (limbs[i] != null) limbs[i] *= 0.3 + 0.7 * (limbs[i - 1] ?? 0);
  const mean = (from, to) => {
    let sum = 0, w = 0;
    for (let i = from; i < to; i++) if (limbs[i] != null) { sum += limbs[i] * WEIGHT[i]; w += WEIGHT[i]; }
    return w ? [sum, w] : [0, 0];
  };
  const [as, aw] = mean(0, 4), [ls, lw] = mean(4, 8);
  if (!aw) return { score: 0, limbs };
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
  const flat = Math.abs(lf.y - rf.y) < 0.06;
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
