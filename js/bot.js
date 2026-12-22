// 自動示範：不用鏡頭，按姿勢角度產生假的 MediaPipe 關節點。
import { skeleton } from './poses.js';

const MAP = {
  0: 'head', 11: 'ls', 12: 'rs', 13: 'le', 14: 're', 15: 'lw', 16: 'rw',
  23: 'lh', 24: 'rh', 25: 'lk', 26: 'rk', 27: 'lf', 28: 'rf',
};

export function fakeLandmarks(angles, aspect, cx = 0.5, size = 0.82) {
  const j = skeleton(angles);
  const out = Array.from({ length: 33 }, () => ({ x: cx, y: 0.5, visibility: 1 }));
  for (const [i, k] of Object.entries(MAP))
    // 真實鏡頭未鏡像，所以這裡把 x 反轉
    out[i] = { x: 1 - (cx + (j[k].x * size) / aspect), y: 0.93 + j[k].y * size, visibility: 1 };
  return out;
}
