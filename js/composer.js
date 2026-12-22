// 作曲器：把 catalog.js 的一行設定展開成完整歌曲。
// 以歌曲 id 作亂數種子，所以同一首歌每次都一模一樣，最高分紀錄才有意義。
import { make, roman, MAJOR, MINOR } from './songbook.js';
import { QUAL } from './styles.js';

export function seeded(text) {
  let h = 2166136261;
  for (const ch of text) h = Math.imul(h ^ ch.codePointAt(0), 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PROG = {
  major: {
    v: ['I vi7 IV7 V', 'I V vi IV', 'I iii7 IV7 V', 'vi7 IV7 I V', 'I IV ii7 V', 'I IV vi7 V', 'I iii7 vi7 IV7', 'I I IV V'],
    p: ['ii7 iii7 IV7 V', 'IV7 iii7 ii7 V', 'ii7 V iii7 V', 'IV IV V V', 'vi7 iii7 IV7 V'],
    c: ['IV7 V iii7 vi7', 'I V vi IV', 'IV V I vi', 'vi IV I V', 'IV I V vi', 'I IV V IV', 'IV7 V vi7 I', 'I vi IV V'],
    b: ['vi7 iii7 IV7 V', 'ii7 ii7 V V', 'IV7 IV7 iii7 vi7', 'vi vi V V', 'IV7 iii7 ii7 V'],
  },
  minor: {
    v: ['i bVI bIII bVII', 'i i bVI bVII', 'i7 iv7 bVII bIII', 'i bVII bVI bVII', 'i i iv v', 'i7 bVI7 iv7 v7', 'i bIII bVII iv', 'i i i bVII'],
    p: ['iv iv bVI bVII', 'iv7 v7 bVI7 bVII', 'bVI bVI bVII bVII', 'iv bVII bIII bVII', 'bVI7 iv7 v7 v7'],
    c: ['bVI bVII i bIII', 'i bVI bIII bVII', 'bVI bVII v i', 'iv bVII bIII bVI', 'i bVII bVI bVII', 'bVI bIII bVII i', 'i iv bVI bVII', 'bIII bVII i bVI'],
    b: ['bVI bVI bVII bVII', 'iv7 iv7 v7 v7', 'bVI7 v7 iv7 v7', 'iv bVI bVII bVII', 'bIII bVII iv bVI'],
  },
};

// 一小節 8 個半拍的節奏型：x = 有音
const RHYTHM = {
  v: ['x..x..x.', 'x.xx.x..', '..xx.x..', 'x.x.x...', '.x.xx.x.', 'xx.x.x..', 'x...x.x.', 'x.xx.xx.'],
  p: ['x.x.x.x.', 'xx.xxx.x', 'x.xxx.x.', 'x..xx..x', 'x.x.xx.x'],
  c: ['x.xx.x.x', 'x.x.xx.x', 'x..x.xx.', 'xx.xx.x.', 'x.x.x.xx', 'xxx.x.x.', 'x..xx.x.', 'x.xx.xx.'],
  b: ['x..x....', 'x...x...', 'x..x..x.', 'x.....x.'],
};
const RANGE = { v: [0, 4], p: [1, 5], c: [3, 7], b: [1, 5] };

// 旋律：強拍落在和弦音，其餘級進；第二小節重複第一小節的節奏再收結
export function melody(rand, part, chords, key, scale) {
  const pick = (a) => a[Math.floor(rand() * a.length)];
  const [lo, hi] = RANGE[part];
  const a = pick(RHYTHM[part]);
  const tail = part === 'p' ? a : a.slice(0, 4) + pick(['x...', 'x.x.', '..x.']);
  const bars = a + tail;
  const pitch = (d) => key + scale[d % 5] + 12 * Math.floor(d / 5);
  const inChord = (d, slot) => { const [r, q] = chords[slot >> 2]; return QUAL[q].some((iv) => (r + iv - pitch(d)) % 12 === 0); };
  let d = Math.round((lo + hi) / 2) - (part === 'p' ? 1 : 0), dir = part === 'p' ? 1 : rand() < 0.5 ? -1 : 1;
  const motif = [];
  const last = bars.lastIndexOf('x');
  return [...bars].map((ch, slot) => {
    if (ch !== 'x') return '.';
    // 第二小節開頭重複第一小節的走向，讓人記得住
    let step = slot >= 8 && motif[slot - 8] != null && slot < 12 ? motif[slot - 8] : pick([0, 1, 1, 1, 2, -1]) * dir;
    if (d + step > hi || d + step < lo) { dir = -dir; step = -step; }
    if (rand() < 0.25) dir = -dir;
    motif[slot] = step;
    d = Math.max(lo, Math.min(hi, d + step));
    if (slot % 4 === 0 || slot === last) {
      for (const k of [0, 1, -1, 2, -2]) if (d + k >= lo && d + k <= hi && inChord(d + k, slot)) { d += k; break; }
    }
    return String(d);
  }).join(' ');
}

// 舞步樂句（見 chart.js）：STEP 以腳步為主、MIX 手腳混合、ARM 以手為主
const STEP = [...'iklmoqwxr'], MIX = [...'jnstuvz'], ARM = [...'abcdefghyp'];

export function choreograph(rand, genre, parts) {
  const used = new Set();
  const take = (...pools) => {
    const pool = pools[Math.floor(rand() * pools.length)].filter((x) => !used.has(x));
    const x = pool[Math.floor(rand() * pool.length)];
    used.add(x);
    return x;
  };
  const feet = genre === 'kpop';
  // 副歌的舞步每次都一樣，就是這首歌的招牌動作
  const hook = [take(STEP), take(STEP, MIX)];
  const plan = { p: [take(feet ? STEP : MIX)], b: [take(MIX, ARM)] };
  const verses = [take(feet ? STEP : ARM), take(feet ? STEP : STEP, MIX), take(MIX), take(ARM, MIX)];
  let v = 0, c = 0;
  return parts.split(' ').map((part, i) => {
    const odd = i % 2;
    if (part === 'c') { const k = Math.floor(c++ / 2) % 2; return hook[k] + (odd ? "'" : ''); }
    if (part === 'v') { const k = Math.floor(v++ / 2) % verses.length; return verses[k] + (odd ? "'" : ''); }
    return plan[part][0] + (odd ? "'" : '');
  }).join(' ');
}

const LENGTHS = {
  12: 'v v c c v v c c b b c c',
  14: 'v v p p c c v v p p b b c c',
  16: 'v v p p c c v v p p b b c c c c',
  18: 'v v p p c c v v p p c c b b c c c c',
};

export function compose(line) {
  const [id, title, mood, genre, bpm, style, voice, mode, look] = line.split('|');
  const rand = seeded(id), minor = mode === 'm';
  const pick = (a) => a[Math.floor(rand() * a.length)];
  const seconds = (n) => ((n * 8 + 14) * 60) / bpm;
  const n = Object.keys(LENGTHS).sort((a, b) => Math.abs(seconds(a) - 74) - Math.abs(seconds(b) - 74))[0];
  const tonic = 36 + Math.floor(rand() * 12), key = tonic + (tonic < 38 ? 36 : 24);
  const prog = Object.fromEntries(Object.entries(PROG[minor ? 'minor' : 'major']).map(([k, list]) => [k, pick(list)]));
  const scale = minor ? MINOR : MAJOR;
  const lead = Object.fromEntries(Object.entries(prog).map(([k, text]) => [k, melody(rand, k, roman(tonic, text), key, scale)]));
  const [kind, bg, tile, suit, trim, hair, skin, prop] = look.split(' ');
  return make({
    id, title, mood, genre, bpm: +bpm, style, voice, minor, tonic, key, prog, lead,
    parts: LENGTHS[n], form: choreograph(rand, genre, LENGTHS[n]),
    look: [kind, ...[bg, tile, suit, trim, hair].map((c) => '#' + c), skin, prop],
  });
}
