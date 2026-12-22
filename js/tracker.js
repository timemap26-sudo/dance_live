// 鏡頭 + MediaPipe 骨架偵測。所有運算都在裝置上進行，影像不會上傳。
import { mirrorLandmarks, limbAngles } from './poses.js';

const BASE = new URL('../vendor/mediapipe/', import.meta.url).href;

let lib, fileset, model, landmarker, landmarkerFor = 0;

// 下載模型並回報進度 0..1
async function fetchModel(onProgress) {
  const res = await fetch(BASE + 'pose_landmarker_lite.task');
  if (!res.ok) throw new Error('model ' + res.status);
  const total = 5777746;
  if (!res.body?.getReader) return new Uint8Array(await res.arrayBuffer());
  const reader = res.body.getReader();
  const parts = [];
  let got = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(value); got += value.length;
    onProgress(Math.min(1, got / total));
  }
  const buf = new Uint8Array(got);
  let o = 0;
  for (const p of parts) { buf.set(p, o); o += p.length; }
  return buf;
}

export async function loadTracker(players, onProgress = () => {}) {
  if (landmarker && landmarkerFor === players) return onProgress(1);
  if (landmarker) { await landmarker.setOptions({ numPoses: players }); landmarkerFor = players; return onProgress(1); }
  lib ??= await import('../vendor/mediapipe/vision_bundle.mjs');
  model ??= await fetchModel((p) => onProgress(p * 0.5));
  fileset ??= await lib.FilesetResolver.forVisionTasks(BASE + 'wasm');
  onProgress(0.6);
  const make = async (delegate) => {
    const lm = await lib.PoseLandmarker.createFromOptions(fileset, {
      baseOptions: { modelAssetBuffer: model.slice(), delegate },
      runningMode: 'VIDEO', numPoses: players,
      minPoseDetectionConfidence: 0.5, minPosePresenceConfidence: 0.5, minTrackingConfidence: 0.5,
    });
    // 先跑一次，把編譯時間花在載入畫面，也順便確認這個 delegate 真的能用
    const c = document.createElement('canvas');
    c.width = 320; c.height = 240;
    c.getContext('2d').fillRect(0, 0, 320, 240);
    lm.detectForVideo(c, stamp());
    return lm;
  };
  try { landmarker = await make('GPU'); } catch (e) {
    console.warn('GPU 偵測不可用，改用 CPU', e);
    landmarker = await make('CPU');
  }
  landmarkerFor = players;
  onProgress(1);
}

// MediaPipe 要求時間戳嚴格遞增
let lastStamp = 0;
const stamp = () => (lastStamp = Math.max(lastStamp + 1, performance.now()));

let stream;
export async function openCamera(video) {
  if (stream?.getVideoTracks()[0]?.readyState === 'live') { await video.play(); return; }
  if (!navigator.mediaDevices?.getUserMedia) throw Object.assign(new Error('no camera api'), { name: 'NotSupportedError' });
  stream = await navigator.mediaDevices.getUserMedia({
    audio: false,
    // 640×480 是 iPad 鏡頭的原生 4:3 格式；其他尺寸可能要裁切鏡頭畫面才得到
    video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 }, resizeMode: { ideal: 'none' }, frameRate: { ideal: 30 } },
  });
  // 鏡頭可變焦的話，用最闊的視角
  const cam = stream.getVideoTracks()[0], zoom = cam.getCapabilities?.().zoom;
  if (zoom?.min) await cam.applyConstraints({ advanced: [{ zoom: zoom.min }] }).catch(() => {});
  video.srcObject = stream;
  await video.play();
}
export function closeCamera(video) {
  stream?.getTracks().forEach((t) => t.stop());
  stream = null;
  video.srcObject = null;
}
export const cameraLive = () => stream?.getVideoTracks()[0]?.readyState === 'live';

const area = (pts) => {
  const ys = [0, 11, 12, 23, 24].map((i) => pts[i].y);
  return Math.max(...ys) - Math.min(...ys);
};

// 把偵測結果分配給玩家。雙人時以畫面左右半邊分 1P / 2P。
export function assign(landmarks, aspect, players) {
  const people = landmarks.map((lm) => {
    const pts = mirrorLandmarks(lm, aspect);
    return { pts, angles: limbAngles(pts), x: (pts[11].x + pts[12].x) / 2 / aspect, size: area(pts) };
  }).sort((a, b) => b.size - a.size);
  if (players === 1) return [people[0] ?? null];
  return [people.find((p) => p.x < 0.5) ?? null, people.find((p) => p.x >= 0.5) ?? null];
}

let lastFrame = -1;
export const stats = { ms: 0, fps: 0, at: 0 };
// 有新影格才偵測；沒有則回傳 undefined
export function track(video, players) {
  if (!landmarker || video.readyState < 2 || video.currentTime === lastFrame) return undefined;
  lastFrame = video.currentTime;
  const t0 = performance.now();
  const res = landmarker.detectForVideo(video, stamp());
  const now = performance.now();
  stats.ms += (now - t0 - stats.ms) * 0.1;
  if (stats.at) stats.fps += (1000 / Math.max(1, now - stats.at) - stats.fps) * 0.1;
  stats.at = now;
  return assign(res.landmarks, video.videoWidth / video.videoHeight, players);
}
