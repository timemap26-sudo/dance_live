// 合成器：用 OfflineAudioContext 預先算好整首歌
//（逐個樂句渲染再拼接，重複的樂句只算一次，所以快很多），
// 遊戲途中就算骨架偵測佔用主執行緒，音樂也不會斷。
import { INTRO_BEATS } from './chart.js';
import { makeStyles } from './styles.js';

const QUAL = { M: [0, 4, 7, 12], m: [0, 3, 7, 12], M7: [0, 4, 7, 11], Mdom: [0, 4, 7, 10], m7: [0, 3, 7, 10] };
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);

const RATE = 44100;
const TAIL = 2.4; // 每段額外渲染的秒數，留給回音和餘韻

export async function renderSong(song, seconds, onProgress = () => {}) {
  const spb = 60 / song.bpm, phrase = 8 * spb;
  const parts = song.parts.split(' ');
  // [開始時間, 種類, 是否奇數樂句]
  const plan = [[0, 'intro', 0], ...parts.map((part, p) => [(INTRO_BEATS + p * 8) * spb, part, p % 2]), [(INTRO_BEATS + parts.length * 8) * spb, 'end', 0]];
  const out = new AudioBuffer({ numberOfChannels: 2, length: Math.ceil(seconds * RATE), sampleRate: RATE });
  const mix = [out.getChannelData(0), out.getChannelData(1)];
  const cache = new Map();
  for (const [n, [at, part, odd]] of plan.entries()) {
    const key = part + odd;
    if (!cache.has(key)) cache.set(key, await renderPart(song, part, odd, phrase + TAIL));
    const o = Math.round(at * RATE), seg = cache.get(key);
    mix.forEach((d, ch) => {
      const src = seg.getChannelData(ch), len = Math.min(src.length, d.length - o);
      for (let i = 0; i < len; i++) d[o + i] += src[i];
    });
    onProgress((n + 1) / plan.length);
  }
  // 統一響度；tanh 柔和限幅，不會爆音
  let sum = 0;
  for (const d of mix) for (let i = 0; i < d.length; i++) sum += d[i] * d[i];
  const k = 0.18 / (Math.sqrt(sum / (2 * out.length)) || 1);
  for (const d of mix) for (let i = 0; i < d.length; i++) d[i] = 0.95 * Math.tanh(d[i] * k);
  return out;
}

function renderPart(song, part, odd, seconds) {
  const rate = RATE;
  const Ctx = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  const ctx = new Ctx(2, Math.ceil(seconds * rate), rate);
  const spb = 60 / song.bpm, s16 = spb / 4;

  const master = ctx.createDynamicsCompressor();
  master.threshold.value = -14; master.ratio.value = 5; master.attack.value = 0.004; master.release.value = 0.16;
  const out = ctx.createGain(); out.gain.value = 0.9;
  master.connect(out).connect(ctx.destination);
  const drums = ctx.createGain(); drums.connect(master);
  const music = ctx.createGain(); music.connect(master); // 隨大鼓閃避
  const echo = ctx.createDelay(1); echo.delayTime.value = spb * 0.75;
  const fb = ctx.createGain(); fb.gain.value = 0.32;
  const wet = ctx.createGain(); wet.gain.value = 0.28;
  echo.connect(fb).connect(echo); echo.connect(wet).connect(music);

  const noise = ctx.createBuffer(1, rate, rate);
  const nd = noise.getChannelData(0);
  let seed = 7;
  for (let i = 0; i < nd.length; i++) { seed = (seed * 16807) % 2147483647; nd[i] = (seed / 2147483647) * 2 - 1; }

  const env = (t, peak, a, d, dest) => {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
    g.connect(dest);
    return g;
  };
  const osc = (type, f, t, len, dest, detune = 0) => {
    const o = ctx.createOscillator();
    o.type = type; o.frequency.setValueAtTime(f, t); o.detune.value = detune;
    o.connect(dest); o.start(t); o.stop(t + len);
    return o;
  };
  const hiss = (t, len, peak, type, freq, dest = drums, q = 0.8) => {
    const s = ctx.createBufferSource(); s.buffer = noise;
    const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    s.connect(f).connect(env(t, peak, 0.001, len, dest));
    s.start(t, (t * 0.37) % 0.5, len + 0.05);
  };
  const kick = (t, v = 0.95) => {
    const o = osc('sine', 150, t, 0.4, env(t, v, 0.002, 0.3, drums));
    o.frequency.exponentialRampToValueAtTime(45, t + 0.11);
    hiss(t, 0.012, 0.25, 'highpass', 3000);
    music.gain.setValueAtTime(0.5, t);
    music.gain.linearRampToValueAtTime(1, t + spb * 0.6);
  };
  const clap = (t, v = 0.5) => { for (const d of [0, 0.012, 0.024]) hiss(t + d, d ? 0.16 : 0.02, v, 'bandpass', 1700, drums, 0.9); };
  const snare = (t, v = 0.55) => { hiss(t, 0.24, v, 'highpass', 1400); osc('triangle', 190, t, 0.15, env(t, v * 0.7, 0.001, 0.12, drums)); };
  const hat = (t, open, v = 0.16) => hiss(t, open ? 0.16 : 0.035, v, 'highpass', 8000);
  const conga = (t, f, v = 0.35) => { const o = osc('sine', f * 1.3, t, 0.25, env(t, v, 0.002, 0.18, drums)); o.frequency.exponentialRampToValueAtTime(f, t + 0.04); };
  const cow = (t) => { for (const f of [560, 845]) osc('square', f, t, 0.12, env(t, 0.045, 0.001, 0.09, drums)); };
  const bass = (t, m, len, v = 0.42) => {
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 5;
    f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(180, t + len);
    f.connect(env(t, v, 0.004, len, music));
    osc('sawtooth', hz(m), t, len + 0.05, f); osc('sine', hz(m), t, len + 0.05, f);
  };
  const chord = (t, root, q, len, type, v, cut) => {
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = cut;
    const g = env(t, v, len > 0.5 ? 0.08 : 0.004, len, music); f.connect(g); g.connect(echo);
    QUAL[q].forEach((iv, i) => osc(type, hz(root + 12 + iv + (root < 42 ? 12 : 0)), t, len + 0.1, f, i % 2 ? 7 : -7));
  };
  const pluck = (t, m, len, v, type = 'triangle') => {
    const g = env(t, v, 0.003, len, music); g.connect(echo);
    osc(type, hz(m), t, len + 0.05, g); osc('sine', hz(m + 12), t, len + 0.05, env(t, v * 0.4, 0.002, len * 0.4, music));
  };
  const lead = (t, m, len, v) => {
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 3200;
    const g = env(t, v, 0.012, len, music); f.connect(g); g.connect(echo);
    osc('square', hz(m), t, len + 0.05, f, -6); osc('sawtooth', hz(m), t, len + 0.05, f, 6);
  };
  // 人聲感的音色：鋸齒波經母音共振峰濾波，像切碎的和聲
  const VOWEL = { a: [800, 1250, 2800], o: [480, 900, 2500], e: [500, 1900, 2600] };
  const vox = (t, m, len, v, vowel = 'a') => {
    const g = env(t, v, 0.018, len, music); g.connect(echo);
    const src = ctx.createGain();
    VOWEL[vowel].forEach((f, i) => {
      const b = ctx.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = 7;
      const a = ctx.createGain(); a.gain.value = [2.6, 1.8, 0.9][i];
      src.connect(b).connect(a).connect(g);
    });
    const body = ctx.createBiquadFilter(); body.type = 'lowpass'; body.frequency.value = 700; src.connect(body).connect(g);
    for (const d of [-9, 8]) { const o = osc('sawtooth', hz(m) * 0.97, t, len + 0.05, src, d); o.frequency.linearRampToValueAtTime(hz(m), t + 0.04); }
  };
  // 一群人喊「Hey!」
  const hey = (t, v = 0.13) => { for (const m of [57, 61, 64, 69]) vox(t + (m % 3) * 0.006, m, 0.2, v, 'e'); hiss(t, 0.14, v * 1.2, 'bandpass', 2200); };
  const sub808 = (t, m, len, v = 0.6) => { const o = osc('sine', hz(m) * 2, t, len + 0.05, env(t, v, 0.004, len, music)); o.frequency.exponentialRampToValueAtTime(hz(m), t + 0.05); osc('triangle', hz(m + 12), t, len, env(t, v * 0.25, 0.004, len * 0.6, music)); };
  const snap = (t, v = 0.3) => hiss(t, 0.05, v, 'bandpass', 2600, drums, 3);
  const bell = (t, m, v) => { pluck(t, m + 12, 0.6, v, 'sine'); osc('sine', hz(m + 31), t, 0.4, env(t, v * 0.35, 0.001, 0.3, music)); };
  const rise = (len, v) => {
    const s = ctx.createBufferSource(); s.buffer = noise; s.loop = true;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.5;
    f.frequency.setValueAtTime(400, 0); f.frequency.exponentialRampToValueAtTime(7000, len);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.001, 0); g.gain.linearRampToValueAtTime(v, len); g.gain.linearRampToValueAtTime(0, len + 0.02);
    s.connect(f).connect(g).connect(music); s.start(0); s.stop(len + 0.05);
  };
  const degree = (d) => song.key + song.scale[d % 5] + 12 * Math.floor(d / 5);

  const gtr = (t, m, len, v) => { // 失真電結他強力和弦
    const w = ctx.createWaveShaper(); w.curve = Float32Array.from({ length: 257 }, (_, i) => Math.tanh((i / 128 - 1) * 6));
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 3400;
    const mix = ctx.createGain(); mix.gain.value = 0.4;
    mix.connect(w).connect(f).connect(env(t, v, 0.004, len, music));
    for (const iv of [0, 7, 12]) osc('sawtooth', hz(m + iv), t, len + 0.05, mix, iv);
  };
  const tom = (t, f, v = 0.6, len = 0.35) => { const o = osc('sine', f * 1.6, t, len + 0.05, env(t, v, 0.002, len, drums)); o.frequency.exponentialRampToValueAtTime(f, t + 0.06); hiss(t, 0.02, v * 0.3, 'lowpass', 900); };
  const gong = (t, v = 0.2) => { for (const [f, k] of [[196, 1], [311, 0.6], [467, 0.45], [733, 0.25]]) osc('sine', f, t, 2, env(t, v * k, 0.004, 1.7, drums)); hiss(t, 0.7, v * 0.8, 'bandpass', 3200); };
  const wail = (t, m, len, v) => { // 飄忽的特雷門琴
    const o = osc('sine', hz(m) * 0.94, t, len + 0.05, env(t, v, 0.05, len, music)); o.frequency.linearRampToValueAtTime(hz(m), t + 0.09);
    const l = ctx.createOscillator(), g = ctx.createGain(); l.frequency.value = 6; g.gain.value = hz(m) * 0.018; l.connect(g).connect(o.frequency); l.start(t); l.stop(t + len);
  };
  const STYLES = makeStyles({ spb, s16, QUAL, kick, snare, clap, hat, hiss, conga, cow, bass, chord, pluck, lead, vox, hey, sub808, snap, bell, gtr, tom, gong, wail, drums });

  if (part === 'intro') { // 鼓聲入，最後 4 拍倒數
  for (let b = 0; b < INTRO_BEATS; b++) {
    const t = b * spb;
    kick(t);
    hat(t + spb / 2, true);
    if (b % 2) clap(t);
    const [r, q] = song.chords.v[0];
    if (b >= 4) { bass(t, r, spb * 0.4); cow(t); cow(t + spb / 2); } else if (b % 2 === 0) chord(t, r, q, spb * 0.9, 'sawtooth', 0.05, 1200 + b * 500);
  }
  for (let i = 0; i < 4; i++) snare((INTRO_BEATS - 1 + i / 4) * spb, 0.25 + i * 0.1);
  } else if (part === 'end') {
    const [r, q] = song.chords.v[0];
    kick(0); clap(0); hiss(0, 2, 0.25, 'highpass', 4000);
    bass(0, r, 1.6); chord(0, r, q, 2.2, 'sawtooth', 0.08, 2600);
  } else {
    const big = part === 'c', brk = part === 'b', pre = part === 'p';
    if (pre && odd) rise(8 * spb, 0.16);
    const mel = (song.lead[part] || '').split(' ');
    for (let s = 0; s < 32; s++) {
      const t = s * s16, beat = s >> 2, sub = s % 4;
      const [root, q] = song.chords[part][Math.floor(s / 8)];
      const fill = odd && s >= 28;
      const note = s % 2 === 0 && mel[s >> 1] > '.' ? degree(+mel[s >> 1]) : null;
      if (STYLES[song.style]) STYLES[song.style]({ s, t, beat, sub, root, q, big, brk, pre, odd, note });
      else if (sub === 0 && !(brk && beat % 2)) kick(t);
      if (fill) snare(t, 0.22 + (s - 28) * 0.09);
      if (STYLES[song.style]) continue;
      if (song.style === 'disco') {
        if (sub === 0 && beat % 2) clap(t);
        if (sub === 2) hat(t, true, 0.18); else if (!brk) hat(t, false, 0.09);
        if (s % 2 === 0) bass(t, root + (s % 4 ? 12 : 0), s16 * 1.7);
        if ([2, 5, 10, 13].includes(s % 16)) chord(t, root, q, 0.16, 'sawtooth', big ? 0.075 : 0.05, 2600);
        if (big && s % 16 === 0) chord(t, root + 12, q, spb * 2, 'sawtooth', 0.022, 3800);
        if (mel[s >> 1] > '.' && s % 2 === 0) lead(t, degree(+mel[s >> 1]), 0.26, big ? 0.075 : 0.045);
      } else if (song.style === 'synth') {
        if (sub === 0 && beat % 2) { snare(t); clap(t, 0.25); }
        if (s % 2 === 0) hat(t, false, 0.12);
        if (sub !== 0) bass(t, root, s16 * 0.9, 0.36); else bass(t, root - 12 < 26 ? root : root - 12, s16, 0.4);
        if (s % 8 === 0) chord(t, root, q, spb * 1.9, 'sawtooth', big ? 0.04 : 0.028, 1500);
        const arp = QUAL[q][[0, 1, 2, 3, 2, 1][s % 6]];
        if (!brk || s % 2 === 0) pluck(t, root + 24 + arp + (big ? 12 : 0), 0.14, 0.055, 'square');
        if (mel[s >> 1] > '.' && s % 2 === 0) lead(t, degree(+mel[s >> 1]), 0.42, 0.075);
      } else {
        if (sub === 0 && beat % 2) clap(t, 0.42);
        hat(t, sub === 2, sub === 2 ? 0.15 : 0.06);
        if ([3, 6, 7, 11, 14, 15].includes(s % 16)) conga(t, s % 16 > 8 ? 230 : 310);
        if ([0, 3, 6, 10, 12].includes(s % 16)) cow(t);
        if ([0, 3, 6, 8, 11, 14].includes(s % 16)) bass(t, root - (root > 46 ? 12 : 0) + ([6, 14].includes(s % 16) ? 7 : 0), s16 * 2, 0.4);
        if ([0, 3, 6, 10, 12, 14].includes(s % 16)) QUAL[q].slice(0, 3).forEach((iv) => pluck(t, root + 12 + iv + (root < 44 ? 12 : 0), 0.2, 0.06));
        if (mel[s >> 1] > '.' && s % 2 === 0) { pluck(t, degree(+mel[s >> 1]), 0.35, 0.16); if (big) lead(t, degree(+mel[s >> 1]) , 0.2, 0.03); }
      }
    }
    if (!odd) hiss(0, 1.1, 0.16, 'highpass', 5000);
  }
  return ctx.startRendering();
}
