// 取景：畫面怎樣擺放，以及玩家有沒有站好。純函式，可在 Node 測試。

const fit = (w, h, aspect) => (w / h > aspect ? { w: h * aspect, h } : { w, h: w / aspect });

// 鏡頭畫面一定完整顯示、不裁切。左右或上下兩種擺法，選鏡頭畫面較大的一種。
// 回傳 coach（教練）、view（鏡頭影像）、cam（影像所在的格）、lane（節奏列）。
export function computeLayout(W, H, aspect, players = 1) {
  const laneH = Math.round(Math.max(96, Math.min(168, H * 0.19)));
  const top = H - laneH;
  const minW = W * (players === 2 ? 0.24 : 0.28), minH = top * 0.33;
  const side = fit(W - minW, top, aspect), stack = fit(W, top - minH, aspect);
  const lane = { x: 0, y: top, w: W, h: laneH };
  let coach, cam, v;
  if (side.w * side.h >= stack.w * stack.h) {
    v = side;
    const cw = Math.round(Math.min(W * 0.45, W - v.w));
    coach = { x: 0, y: 0, w: cw, h: top };
    cam = { x: cw, y: 0, w: W - cw, h: top };
  } else {
    v = stack;
    const ch = Math.round(Math.min(top * 0.5, top - v.h));
    coach = { x: 0, y: 0, w: W, h: ch };
    cam = { x: 0, y: ch, w: W, h: top - ch };
  }
  const view = { x: cam.x + (cam.w - v.w) / 2, y: cam.y + (cam.h - v.h) / 2, w: v.w, h: v.h };
  return { lane, coach, cam, view };
}

// 教練的最大尺寸：張開雙手（約 1.03 倍身高）也不會超出格子
export const COACH_SPAN = 1.03, COACH_TOP = 1.13;
export const coachSize = (w, h) => Math.min(w / (COACH_SPAN + 0.03), (h * 0.9) / (COACH_TOP + 0.05));

// 玩家張開手、舉高手時會不會出鏡。pts 為鏡像後座標（單位 = 影像高度）。
// 回傳 '' | 'left' | 'right'（應該移動的方向）| 'back'（退後）| 'tilt'（鏡頭向上）
// live = 跳舞途中，標準放寬，只在真正快要出鏡時提示。
export function placement(pts, aspect, i, players, upper, live = false) {
  const sx = (pts[11].x + pts[12].x) / 2, sy = (pts[11].y + pts[12].y) / 2;
  const torso = Math.hypot((pts[23].x + pts[24].x) / 2 - sx, (pts[23].y + pts[24].y) / 2 - sy);
  const reach = torso * 1.5 * (live ? 0.95 : 1) * (players === 2 ? 0.75 : 1);
  const from = (aspect * i) / players, to = (aspect * (i + 1)) / players;
  const overL = from + reach - sx, overR = sx + reach - to;
  if (overL > 0 && overR > 0) return 'back';
  if (overL > 0) return 'right';
  if (overR > 0) return 'left';
  const feet = !upper && [27, 28].every((k) => pts[k].v < 0.5 || pts[k].y > (live ? 1.02 : 0.99));
  const head = pts[0].y < (live ? 0.02 : torso * 0.8);
  if (feet) return 'back';
  if (head) return !upper && Math.max(pts[27].y, pts[28].y) > 0.85 ? 'back' : 'tilt';
  return '';
}
export const PLACE_TEXT = { left: '向左一點', right: '向右一點', back: '退後一點', tilt: '將 iPad 向上傾一點' };

// 動作轉換途中重心會偏向一邊；手快要出格時，把整個人移回來。
// j = 骨架，half = 格子的一半闊度，都以身高為單位
export const COACH_PAD = 0.065; // 手套連白邊
export function coachShift(j, half) {
  const xs = Object.values(j).map((q) => q.x), lim = half - COACH_PAD;
  return Math.max(0, -lim - Math.min(...xs)) - Math.max(0, Math.max(...xs) - lim);
}
