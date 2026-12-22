// 第二批歌（全部原創），用較精簡的寫法，載入時展開成 songs.js 的格式。
//
// tonic：主音的低音 MIDI 音高；和弦用級數寫，大寫大三、小寫小三，7 = 七和弦，b = 降半音。
// 每段四個和弦，各半小節。lead 每格半拍，數字是五聲音階第幾個音，'.' 是休止。

const STEP = { i: 0, ii: 2, iii: 4, iv: 5, v: 7, vi: 9, vii: 11 };
export function roman(tonic, text) {
  return text.split(' ').map((sym) => {
    const [, flat, num, seven] = sym.match(/^(b?)([ivIV]+)(7?)$/);
    let root = tonic + STEP[num.toLowerCase()] - (flat ? 1 : 0);
    while (root > 47) root -= 12;
    const major = num === num.toUpperCase();
    // V7、bVII7 是屬七和弦，其他大調七和弦是大七
    return [root, major && seven && /^VI{0,2}$/.test(num) && (num === 'V' || flat) && num !== 'VI' ? 'Mdom' : (major ? 'M' : 'm') + seven];
  });
}

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, k) => { const y = rgb(b); return '#' + rgb(a).map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
const lum = (h) => rgb(h).map((v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
export const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const SKIN = { fair: ['#f8cdb0', '#dfa384'], tan: ['#d99a6c', '#b87a4e'], brown: ['#a0633c', '#7d4a2a'], dark: ['#7a4629', '#5a311a'] };

function paint([kind, bg, tile, suit, trim, hair, skin = 'fair', prop]) {
  const ink = mix(bg, '#0a0308', 0.82);
  return {
    kind, prop, bg, tile, accent: tile, suit, trim, hair, ink,
    ray: mix(bg, '#ffffff', 0.16), floor: mix(bg, '#1a0010', 0.2),
    on: contrast('#ffffff', bg) > contrast(ink, bg) ? '#ffffff' : ink,
    shade: mix(suit, '#1a1030', 0.2), hair2: mix(hair, lum(hair) < 0.03 ? '#ffffff' : '#120818', 0.22),
    skin: SKIN[skin][0], dark: SKIN[skin][1],
  };
}

const PARTS = {
  12: 'v v c c v v c c b b c c',
  14: 'v v p p c c v v p p b b c c',
  16: 'v v p p c c v v p p b b c c c c',
  18: 'v v p p c c v v p p c c b b c c c c',
};
export const MAJOR = [0, 2, 4, 7, 9], MINOR = [0, 3, 5, 7, 10];

export const make = ({ tonic, minor, key, prog, form, look, ...s }) => {
  const steps = form.split(' ');
  return {
    parts: PARTS[steps.length], ...s, form: steps, key,
    scale: minor ? MINOR : MAJOR, look: { ...paint(look), minor },
    chords: Object.fromEntries(Object.entries(prog).map(([k, v]) => [k, roman(tonic, v)])),
  };
};

export const MORE = [
  // ---- K-pop ----
  {
    id: 'cherry', title: '櫻花列車', mood: '清新 K-pop', genre: 'kpop', bpm: 118, style: 'candy', tonic: 41, key: 65,
    form: "w w' s s' m m' y y' k k' t t' w s' m m'",
    prog: { v: 'I iii7 IV7 V', p: 'ii7 iii7 IV7 V', c: 'IV7 V iii7 vi7', b: 'IV7 iii7 ii7 V' },
    lead: { v: '2 . 2 . 3 2 . 1 0 . 1 . 2 . . .', p: '1 . 1 2 . 2 3 . 3 . 4 . 4 . 5 .', c: '5 . 4 . 3 . 4 2 . 2 3 . 4 . . .', b: '2 . . 3 . . 4 . 3 . . 2 . . 1 .' },
    look: ['pony', '#ffb3c8', '#fff7b0', '#ffffff', '#ff4f86', '#8a4b2f', 'fair', 'flower'],
  },
  {
    id: 'fire', title: '火力全開', mood: '強勁 K-pop', genre: 'kpop', bpm: 132, style: 'hard', tonic: 40, minor: true, key: 64,
    form: "u u' x x' q q' r r' z z' o o' p p' l u q q'",
    prog: { v: 'i i bVI bVII', p: 'iv iv bVI bVII', c: 'i bVI bIII bVII', b: 'bVI bVI iv bVII' },
    lead: { v: '0 0 . 0 . 1 0 . 0 0 . 2 1 . 0 .', p: '2 . 2 2 . 3 . 3 4 . 4 4 . 5 . .', c: '5 . 5 . 6 5 . 4 5 . 3 . 4 . 3 .', b: '3 . . . . 2 . . 3 . . . 4 . . .' },
    look: ['idol', '#ff4a1c', '#ffe05a', '#1d1a26', '#ffe05a', '#e8e4ee', 'fair', 'shades'],
  },
  {
    id: 'moon', title: '月光密碼', mood: '夢幻 K-pop', genre: 'kpop', bpm: 112, style: 'dream', tonic: 45, minor: true, key: 69,
    form: "y y' n o' j j' w w' s s' t t' k j' w w'",
    prog: { v: 'i7 bVI7 bIII7 bVII', p: 'iv7 v7 bVI7 bVII', c: 'bVI7 bVII v7 i7', b: 'iv7 iv7 v7 v7' },
    lead: { v: '. 0 . 1 2 . . 1 . 0 . 1 3 . 2 .', p: '2 . 3 . 2 . 3 . 4 . . 3 4 . . .', c: '4 . . 5 . 4 3 . 2 . 3 . 4 . . .', b: '5 . . . 4 . . . 3 . . . 2 . . .' },
    look: ['buns', '#2b2f7a', '#ffe9a8', '#cdc8ff', '#ffe9a8', '#15153a', 'fair', null],
  },
  {
    id: 'cat', title: '貓步信號', mood: '俏皮 K-pop', genre: 'kpop', bpm: 124, style: 'jersey', tonic: 43, key: 67,
    form: "t t' w w' m m' s s' k k' t i i' m w t'",
    prog: { v: 'vi7 ii7 V I', p: 'ii7 iii7 IV7 V', c: 'IV7 V vi7 I', b: 'ii7 ii7 V V' },
    lead: { v: '2 2 . 2 . 3 2 . 1 1 . 1 . 0 . .', p: '1 . 2 . 1 . 2 . 3 . 3 3 4 . . .', c: '4 . 3 4 . 3 . 2 4 . 3 4 . 5 . .', b: '1 . . 1 2 . . . 1 . . 1 3 . . .' },
    look: ['bob', '#ffcf3f', '#ffffff', '#1f1b24', '#ff6fa8', '#1f1b24', 'fair', 'ears'],
  },
  {
    id: 'ice', title: '冰藍誓言', mood: '深情 K-pop', genre: 'kpop', bpm: 106, style: 'garage', tonic: 38, minor: true, key: 62,
    form: "v v' j j' w w' y y' l l' s n w v'",
    prog: { v: 'i7 bVII bVI7 v7', p: 'iv7 v7 bVI7 bVII', c: 'bVI7 bVII i7 bIII', b: 'iv7 bVI7 bVII bVII' },
    lead: { v: '3 . . 2 . 3 . . 2 . . 1 . 0 . .', p: '2 . 2 . 3 . . 3 4 . . 3 4 . 5 .', c: '5 . . 6 5 . 4 . 5 . . 3 . 2 . .', b: '2 . . . 3 . . . 4 . . . . . 4 .' },
    look: ['pony', '#7fd6f2', '#ffffff', '#f4fbff', '#2f7fd6', '#dfe9f5', 'fair', null],
  },
  {
    id: 'crown', title: '王冠爭霸', mood: '霸氣 K-pop', genre: 'kpop', bpm: 98, style: 'trap', tonic: 41, minor: true, key: 65,
    form: "r r' l l' u u' o o' x x' p q r u'",
    prog: { v: 'i i bVI bVII', p: 'iv iv v v', c: 'i bVII bVI bVII', b: 'bVI bVI bVII bVII' },
    lead: { v: '0 . 0 0 . . 1 . 0 . 0 0 . 2 . .', p: '2 2 . 2 . 3 . . 3 3 . 3 . 4 . .', c: '5 5 . 4 . 3 . 4 5 . 4 . 3 . . .', b: '3 . . . 3 . 4 . . . . . 5 . . .' },
    look: ['idol', '#6a1238', '#ffd26b', '#ffd26b', '#ffffff', '#2a0d18', 'tan', 'crown'],
  },
  {
    id: 'soda', title: '汽水夏天', mood: '夏日 K-pop', genre: 'kpop', bpm: 126, style: 'tropical', tonic: 43, key: 67,
    form: "i s w w' q q' m m' k k' y y' s i' q w m m'",
    prog: { v: 'I V vi7 IV7', p: 'ii7 iii7 IV7 V', c: 'IV7 I V vi7', b: 'vi7 vi7 IV7 V' },
    lead: { v: '0 . 2 . 3 . 2 . 1 . 2 . 0 . . .', p: '1 1 . 2 . 2 . 3 . 3 . 4 . 4 5 .', c: '3 . 4 . 5 . 4 3 . 2 . 3 . 4 . .', b: '2 . . 0 2 . . . 3 . . 2 4 . . .' },
    look: ['twin', '#4fe0d0', '#fff27a', '#ff7ab8', '#ffffff', '#ff8a3d', 'fair', 'shades'],
  },
  // ---- 電子 ----
  {
    id: 'pixel', title: '像素冒險', mood: '8-bit 遊戲', genre: 'edm', bpm: 136, style: 'chip', tonic: 36, key: 72,
    form: "b b' m m' k k' f f' i i' x w o o' r r' m m'",
    prog: { v: 'I V vi iii', p: 'IV V IV V', c: 'IV V iii vi', b: 'vi IV ii V' },
    lead: { v: '0 2 3 2 0 . 3 . 4 3 2 . 1 . . .', p: '1 1 2 . 1 1 2 . 3 3 4 . 3 . 4 .', c: '5 4 3 . 4 3 2 . 3 2 1 . 2 . 0 .', b: '4 . 3 . 2 . 1 . 0 . 1 . 2 . 3 .' },
    look: ['cap', '#3ddc68', '#f4ff7a', '#2447ff', '#ff5a3c', '#5a2e14', 'fair', 'phones'],
  },
  {
    id: 'robot', title: '機械人派對', mood: '電子浩室', genre: 'edm', bpm: 122, style: 'house', tonic: 45, minor: true, key: 69,
    form: "b b' d d' e k' b h i i' n n' r r' b b'",
    prog: { v: 'i7 i7 iv7 iv7', p: 'bVI7 bVI7 bVII bVII', c: 'i7 bIII7 iv7 bVII', b: 'bVI7 v7 iv7 v7' },
    lead: { v: '. . 0 . . 1 0 . . . 0 . . 2 1 .', p: '3 . 3 . 3 . 3 . 4 . 4 . 4 . 4 .', c: '5 . 4 3 . 5 . 4 3 . 2 . 3 . . .', b: '3 . . 2 . . 1 . 0 . . . 2 . . .' },
    look: ['robot', '#b7c3cf', '#fff27a', '#5b7488', '#ff5a36', '#5b7488', 'fair', null],
  },
  {
    id: 'rocket', title: '火箭升空', mood: '鼓打貝斯', genre: 'edm', bpm: 86, style: 'dnb', tonic: 40, minor: true, key: 64,
    form: "o o' x x' v v' u u' z z' q q'",
    prog: { v: 'i bVI bIII bVII', c: 'bVI bVII i bIII', b: 'iv iv bVII bVII' },
    lead: { v: '0 . 2 . 3 . . 2 1 . 2 . 0 . . .', c: '5 . 4 5 . 6 . 5 4 . 3 4 . 2 . .', b: '2 . . . 3 . . . 4 . . . 5 . . .' },
    look: ['idol', '#b52fce', '#d6ff66', '#f3f3ff', '#d6ff66', '#2b1030', 'brown', 'phones'],
  },
  {
    id: 'neon', title: '霓虹公路', mood: '合成波', genre: 'edm', bpm: 104, style: 'synth', tonic: 43, minor: true, key: 67,
    form: "c c' y y' j j' e e' v v' g s' l y'",
    prog: { v: 'i bVI bIII bVII', p: 'iv iv bVI bVII', c: 'bVI bVII i i', b: 'bIII bVII iv bVI' },
    lead: { v: '. . 0 . 2 . 3 . . . 2 . 0 . . .', p: '2 . 3 . 4 . 3 . 2 . 3 . 4 . 5 .', c: '5 . . 4 . . 3 . 5 . . 6 5 . 3 .', b: '3 . 2 . 3 . 4 . 3 . 2 . 0 . . .' },
    look: ['buns', '#0f4c6b', '#ff9adf', '#ff7ad1', '#7df3ff', '#7df3ff', 'fair', 'shades'],
  },
  // ---- 復古 ----
  {
    id: 'twist', title: '搖擺六十', mood: '搖滾扭腰', genre: 'retro', bpm: 138, style: 'rock', tonic: 45, key: 69,
    form: "m i' f f' k k' g g' x x' w w' z z' m m' i i'",
    prog: { v: 'I I IV I', p: 'IV IV V V', c: 'V IV I V', b: 'vi vi ii V' },
    lead: { v: '0 0 2 . 3 . 2 0 . 0 2 . 3 . . .', p: '3 3 4 . 3 . 3 . 4 4 5 . 4 . . .', c: '5 . 4 3 . 4 . 3 2 . 3 2 0 . . .', b: '4 . 4 . 3 . 2 . 1 . 2 . 3 . . .' },
    look: ['pony', '#ffe169', '#ffffff', '#e63946', '#ffffff', '#3b1d12', 'fair', null],
  },
  {
    id: 'city', title: '海濱公路', mood: 'City pop', genre: 'retro', bpm: 110, style: 'citypop', tonic: 41, key: 65,
    form: "a s' y y' g g' n n' w w' v v' a s y y'",
    prog: { v: 'IV7 iii7 ii7 I7', p: 'ii7 iii7 IV7 V', c: 'IV7 V7 iii7 vi7', b: 'ii7 V7 I7 vi7' },
    lead: { v: '. 2 . 3 . 2 1 . . 1 . 2 . 0 . .', p: '1 . 2 . . 2 3 . . 3 4 . . 4 . .', c: '3 . 4 . 3 . 2 . 3 . 2 1 . 0 . .', b: '1 . . 2 3 . . . 4 . . 3 2 . . .' },
    look: ['idol', '#ff9e7a', '#fff1c9', '#2d6cdf', '#ffffff', '#3a2430', 'tan', 'shades'],
  },
  {
    id: 'jazz', title: '爵士貓', mood: '搖擺爵士', genre: 'retro', bpm: 120, style: 'swing', tonic: 38, minor: true, key: 62,
    form: "t t' k k' n n' y y' p p' w w' t m' k k'",
    prog: { v: 'i7 iv7 i7 V7', p: 'iv7 iv7 bVI7 V7', c: 'iv7 bVII7 bIII7 bVI7', b: 'i7 i7 bVI7 V7' },
    lead: { v: '0 . 1 2 . 3 . 2 1 . 0 . . . . .', p: '2 . 2 3 . 2 . . 3 . 3 2 . . . .', c: '5 . 4 3 . 4 . 3 2 . 3 . 1 . 0 .', b: '0 . . 0 2 . . . 3 . . 2 0 . . .' },
    look: ['bob', '#7a4a34', '#ffe0a3', '#241a30', '#ffe0a3', '#17100c', 'brown', 'ears'],
  },
  {
    id: 'cowboy', title: '牛仔踢踏', mood: '鄉村舞曲', genre: 'retro', bpm: 116, style: 'country', tonic: 43, key: 67,
    form: "i i' o o' k k' f f' m m' r r' w w' k z'",
    prog: { v: 'I I IV V', p: 'IV I IV V', c: 'IV I V vi', b: 'vi iii IV V' },
    lead: { v: '0 1 2 . 2 3 2 . 1 . 0 1 . . . .', p: '3 . 3 4 3 . 2 . 3 . 3 4 . . 5 .', c: '3 4 5 . 4 . 3 . 2 3 2 . 1 . 0 .', b: '4 . 3 . 2 . 3 . 1 . 2 . 3 . . .' },
    look: ['idol', '#d99a52', '#fff0cf', '#2f6fb0', '#fff0cf', '#7a4a22', 'fair', 'cowboy'],
  },
  // ---- 世界 ----
  {
    id: 'mango', title: '芒果海灘', mood: '雷鬼動', genre: 'world', bpm: 96, style: 'reggaeton', tonic: 45, minor: true, key: 69,
    form: "s s' y y' w w' v v' i i' l l' w s'",
    prog: { v: 'i bVI bIII bVII', p: 'iv iv bVI bVII', c: 'bVI bVII i i', b: 'iv v bVI bVII' },
    lead: { v: '0 . . 1 2 . 1 . 0 . . 1 0 . . .', p: '2 . . 2 3 . 2 . 3 . . 3 4 . . .', c: '4 . . 5 4 . 3 . 2 . . 3 2 . 0 .', b: '3 . . . 2 . . . 3 . . . 4 . . .' },
    look: ['buns', '#c6e03a', '#ffffff', '#ff5a78', '#ffc21a', '#2a120a', 'tan', 'flower'],
  },
  {
    id: 'drum', title: '非洲鼓聲', mood: 'Afrobeats', genre: 'world', bpm: 108, style: 'afro', tonic: 42, key: 66,
    form: "r r' i o' x x' w w' u u' m m' r o x x'",
    prog: { v: 'I IV vi V', p: 'ii ii IV V', c: 'IV I V vi', b: 'vi vi V V' },
    lead: { v: '2 . 3 2 . 0 . . 2 . 3 2 . 1 . .', p: '1 . 1 2 . 1 . . 3 . 3 4 . 3 . .', c: '4 . 3 . 4 5 . . 4 . 3 . 2 0 . .', b: '4 . . 4 . . 2 . 3 . . 3 . . 1 .' },
    look: ['afro', '#1f9d55', '#ffd23f', '#ffd23f', '#e2352f', '#1a0d08', 'dark', null],
  },
  {
    id: 'samba', title: '森巴嘉年華', mood: '森巴', genre: 'world', bpm: 130, style: 'latin', tonic: 38, key: 74,
    form: "m m' w w' q q' s s' i i' k k' z z' m w' q q'",
    prog: { v: 'I vi ii V', p: 'IV iii ii V', c: 'IV V I vi', b: 'ii ii V V' },
    lead: { v: '2 . . 2 . 3 . 2 . . 1 . 2 . . .', p: '3 . 2 . 3 . 2 . 1 . 2 . 3 . 4 .', c: '5 . 4 5 . 4 . 3 4 . 3 2 . 1 . .', b: '1 . 2 . 1 . 2 . 3 . 4 . 3 . 4 .' },
    look: ['twin', '#19a7e0', '#ffe14d', '#ff3fa4', '#ffe14d', '#3a1608', 'brown', 'crown'],
  },
  // ---- 節日 ----
  {
    id: 'lion', title: '新春舞獅', mood: '賀年鑼鼓', genre: 'party', bpm: 116, style: 'lion', tonic: 43, key: 67,
    form: "r r' u u' o o' h h' x x' r q z z' u u'",
    prog: { v: 'I vi I V', p: 'IV vi ii V', c: 'I IV vi V', b: 'vi vi V V' },
    lead: { v: '3 . 2 3 4 . 3 . 2 . 1 2 0 . . .', p: '1 . 2 . 3 . 2 . 3 . 4 . 3 . . .', c: '5 . 4 5 6 . 5 . 4 3 4 . 3 . 2 .', b: '4 . . 3 . . 2 . 1 . . 2 3 . . .' },
    look: ['lion', '#ffb300', '#fff3b8', '#e3231b', '#fff3b8', '#e3231b', 'fair', null],
  },
  {
    id: 'ghost', title: '萬聖南瓜', mood: '鬼馬萬聖', genre: 'party', bpm: 120, style: 'spooky', tonic: 40, minor: true, key: 64,
    form: "t t' b b' h k' j j' d d' x x' t o k b'",
    prog: { v: 'i i iv V', p: 'iv iv V V', c: 'i bVI iv V', b: 'bII bII i i' },
    lead: { v: '0 . 1 . 2 . 1 . 0 . 2 . 3 . . .', p: '2 . 2 . 3 . 2 . 3 . 3 . 3 . . .', c: '5 . 3 . 5 . 3 . 5 6 5 . 3 . . .', b: '2 . . . 0 . . . 2 . . . 3 . . .' },
    look: ['pumpkin', '#46266b', '#ff9f43', '#17121f', '#ff9f43', '#ff8c1a', 'fair', null],
  },
].map(make);
