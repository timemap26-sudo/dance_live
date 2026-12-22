// 編舞：把每首歌的樂句轉成「第幾拍做甚麼動作」。
import { mirrorName } from './poses.js';

// 一個樂句 = 8 拍，每格一拍。'.' = 保持；'+' 開頭只在「勁舞」出現。
const PHRASES = {
  a: 'plane . vee . discoR +hips discoL .',
  b: 'waveR . waveL . hips . up +plane',
  c: 'slideR . slideL . ring . muscle +up',
  d: 'cactus . crow . vee +crow ring .',
  e: 'archR . archL . plane . ring .',
  f: 'kickR . hips . kickL +hips vee +up',
  g: 'discoR . hips . slideL . up .',
  h: 'muscle . up +muscle waveL . waveR +plane',
  // 腳步樂句（第 0、4 拍一定有腳步，所以「輕鬆」也跳得到）
  i: 'tapR . tapL . kneeR +hips kneeL .',
  j: 'dabR . dabL . kneeL . bloom +up',
  k: 'flickR . flickL . tapL +cross vee +cross',
  l: 'sweepR . sweepL . kneeR +muscle up .',
  m: 'tapR +tapL tapR +tapL kneeL . up +bloom',
  n: 'halfR . halfL . sweepL . discoR +discoL',
  o: 'kneeR . flickR . kneeL . flickL .',
  p: 'kickR . cross . kickL . dabR +hips',
  q: 'starR . hips . starL +hips up .',
  r: 'horse . punchR . horse . punchL +up',
  s: 'pushR . pushL . tapR +tapL paw .',
  t: 'paw . kneeR . paw +bloom kneeL .',
  u: 'punchR +punchL punchR . starL . up +ring',
  v: 'sweepR . pushL . sweepL . pushR +hips',
  w: 'tapR . kneeR . tapL . kneeL +up',
  x: 'flickR +flickL flickR . horse . vee +muscle',
  y: 'halfR . halfL . pushR +pushL ring .',
  z: 'kickR . starL . kickL . starR +paw',
};

export const LEVELS = {
  easy: { name: '輕鬆', note: '每 4 拍一個動作' },
  normal: { name: '正常', note: '每 2 拍一個動作' },
  hard: { name: '勁舞', note: '加入快速連續動作' },
};

export const INTRO_BEATS = 8;

// song.form 例："a a' b b' ..."，' 代表左右鏡像
export function buildChart(song, level) {
  const spb = 60 / song.bpm;
  const notes = [];
  song.form.forEach((token, p) => {
    const mirrored = token.endsWith("'");
    PHRASES[token[0]].split(' ').forEach((cell, i) => {
      if (cell === '.') return;
      const extra = cell[0] === '+';
      if (extra && level !== 'hard') return;
      if (level === 'easy' && i % 4) return;
      let key = extra ? cell.slice(1) : cell;
      if (mirrored) key = mirrorName(key);
      // 樂句交界若撞到同一動作，改做另一邊，否則玩家不用動也得分
      const last = notes.at(-1)?.pose;
      if (key === last) key = mirrorName(key);
      if (key === last) key = 'hips';
      const beat = INTRO_BEATS + p * 8 + i;
      notes.push({ beat, t: beat * spb, pose: key, gold: false });
    });
  });
  const end = INTRO_BEATS + song.form.length * 8;
  notes.push({ beat: end, t: end * spb, pose: notes.at(-1).pose === 'vee' ? 'up' : 'vee', gold: true });
  notes.forEach((n, i) => {
    // 每 4 個樂句的最後一個動作是金牌動作
    const block = (x) => Math.floor((x.beat - INTRO_BEATS) / 32);
    if (i < notes.length - 1 && block(n) !== block(notes[i + 1])) n.gold = true;
    const before = i ? n.t - notes[i - 1].t : 1;
    const after = i < notes.length - 1 ? notes[i + 1].t - n.t : 1;
    // 判定窗：鏡頭和偵測有延遲，所以拍子之後留多一點時間
    n.from = n.t - Math.min(0.25, before * 0.4);
    n.to = n.t + Math.min(0.5, after * 0.6 + 0.1);
    n.weight = n.gold ? 2 : 1;
    n.id = i;
  });
  return { notes, spb, length: (end + 6) * spb };
}

// 教練在時間 t 的姿勢角度：保持上一個動作，並剛好在拍子上到達下一個。
export function coachAngles(notes, poses, t, spb) {
  let i = 0;
  while (i < notes.length && notes[i].t <= t) i++;
  const prev = i ? poses[notes[i - 1].pose].a : poses.stand.a;
  const next = notes[i];
  let a = prev;
  if (next) {
    const gap = next.t - (i ? notes[i - 1].t : 0);
    const move = Math.min(gap * 0.7, 0.5);
    const k = Math.max(0, Math.min(1, 1 - (next.t - t) / move));
    const e = k * k * (3 - 2 * k);
    const to = poses[next.pose].a;
    a = prev.map((v, n) => v + (to[n] - v) * e);
  }
  // 跟拍子微微屈膝
  const phase = (t / spb) % 1;
  const dip = 7 * Math.pow(Math.max(0, Math.cos(phase * Math.PI * 2)), 1.5);
  return a.map((v, n) => (n < 4 ? v + dip * 0.5 : n % 2 === 0 ? v + dip : v - dip * 0.8));
}

export class Scorer {
  constructor(notes) {
    this.notes = notes;
    this.max = notes.reduce((s, n) => s + n.weight, 0);
    this.raw = 0; this.combo = 0; this.maxCombo = 0; this.next = 0;
    this.counts = { perfect: 0, great: 0, ok: 0, miss: 0 };
    this.best = new Array(notes.length).fill(0);
    this.done = new Array(notes.length).fill(null);
  }
  get score() { return Math.round((this.raw / this.max) * 10000); }
  get stars() { return [2000, 4000, 5800, 7400, 8800].filter((s) => this.score >= s).length; }
  // similarity(pose) → 0..1；t = 影像拍攝時的歌曲時間。回傳這一刻得出的判定。
  sample(t, similarity) {
    for (let i = this.next; i < this.notes.length && this.notes[i].from <= t; i++) {
      if (!this.done[i] && t <= this.notes[i].to) this.best[i] = Math.max(this.best[i], similarity(this.notes[i]));
    }
  }
  // 完美動作到拍子便立即判定；其餘等判定窗完結
  settle(t, gradeOf) {
    const out = [];
    while (this.next < this.notes.length) {
      const i = this.next, n = this.notes[i], g = gradeOf(this.best[i]);
      if (!(t > n.to || (t >= n.t && g.key === 'perfect'))) break;
      this.next++;
      this.done[i] = g;
      this.raw += g.value * n.weight;
      this.counts[g.key]++;
      this.combo = g.key === 'miss' ? 0 : this.combo + 1;
      this.maxCombo = Math.max(this.maxCombo, this.combo);
      out.push({ note: n, grade: g, quality: this.best[i] });
    }
    return out;
  }
}
