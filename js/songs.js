import { MORE } from './songbook.js';
import { CATALOG } from './catalog.js';

// 歌曲資料，全部原創。聲音由 synth.js 合成，第二批歌在 songbook.js，第三批在 catalog.js。
//
// form：每個樂句（8 拍）用哪段舞步，見 chart.js；' 代表左右鏡像。
// parts：v 主歌、p 導歌、c 副歌、b 過門。和弦每格半小節：[根音, 性質]
// lead：每格半拍，數字是音階第幾個音，'.' 是休止。
const FIRST = [
  {
    id: 'candy', title: '心跳糖果', mood: '甜美 K-pop', genre: 'kpop', bpm: 122,
    form: "i i' n j' m m' i j k k' n o m m' i j'".split(' '),
    parts: 'v v p p c c v v p p b b c c c c',
    scale: [0, 2, 4, 7, 9], key: 69,
    chords: {
      v: [[45, 'M'], [42, 'm7'], [38, 'M7'], [40, 'M']],
      p: [[35, 'm7'], [37, 'm7'], [38, 'M7'], [40, 'M']],
      c: [[38, 'M7'], [40, 'M'], [37, 'm7'], [42, 'm7']],
      b: [[38, 'M7'], [37, 'm7'], [35, 'm7'], [40, 'M']],
    },
    lead: { v: '0 . 1 2 . 2 1 . 0 . 1 0 . . . .', p: '1 1 . 1 2 2 . 2 3 3 . 3 4 . 4 .', c: '4 . 4 3 . 2 . 3 2 . 2 1 . 2 . .', b: '3 . . . 2 . . . 1 . . . 3 . 4 .' },
    style: 'candy',
    look: { bg: '#ff8cc6', ray: '#ffa5d3', floor: '#f060a8', tile: '#fff27a', on: '#4f0a38', ink: '#4f0a38', accent: '#fff27a', suit: '#ffffff', shade: '#dcd3ff', trim: '#7c4dff', skin: '#f8cdb0', dark: '#e0a184', hair: '#7c4dff', hair2: '#5e33d6', kind: 'twin' },
  },
  {
    id: 'queen', title: '黑桃女王', mood: '型格 K-pop', genre: 'kpop', bpm: 102,
    form: "j j' o o' l l' j o i i' k l' l j'".split(' '),
    parts: 'v v p p c c v v p p b b c c',
    scale: [0, 3, 5, 7, 10], key: 64,
    chords: {
      v: [[40, 'm'], [40, 'm'], [40, 'm'], [41, 'M']],
      p: [[45, 'm'], [43, 'M'], [41, 'M'], [41, 'M']],
      c: [[40, 'm'], [36, 'M'], [45, 'm'], [38, 'M']],
      b: [[36, 'M'], [38, 'M'], [40, 'm'], [40, 'm']],
    },
    lead: { v: '0 0 . 0 1 . 0 . 0 0 . 0 1 2 1 .', p: '2 . 2 3 . . 2 . 1 . 1 2 . . . .', c: '5 . . 4 5 . 3 . 5 . . 4 3 . 2 .', b: '3 . . . 4 . . . 5 . . . . . . .' },
    style: 'trap',
    look: { bg: '#d3122e', ray: '#e22c46', floor: '#940b20', tile: '#ffb3bd', on: '#ffffff', ink: '#1c0408', accent: '#ffffff', suit: '#2a2430', shade: '#120e16', trim: '#ffffff', skin: '#f3c3a2', dark: '#d59a78', hair: '#17121b', hair2: '#3b3244', kind: 'bob' },
  },
  {
    id: 'debut', title: '星光出道', mood: '熱血 K-pop', genre: 'kpop', bpm: 126,
    form: "o o' n n' k k' m j' i i' p p' l o m m' k k'".split(' '),
    parts: 'v v p p c c v v p p c c b b c c c c',
    scale: [0, 3, 5, 7, 10], key: 65,
    chords: {
      v: [[41, 'm'], [37, 'M'], [44, 'M'], [39, 'M']],
      p: [[46, 'm'], [37, 'M'], [39, 'M'], [39, 'M']],
      c: [[37, 'M'], [39, 'M'], [41, 'm'], [44, 'M']],
      b: [[37, 'M7'], [37, 'M7'], [39, 'M'], [39, 'M']],
    },
    lead: { v: '. . 0 0 . 1 2 . . . 2 1 . 0 . .', p: '2 . 2 . 3 . 3 . 4 . 4 . 5 5 5 .', c: '5 . 5 6 . 5 . 4 3 . 3 4 . 3 2 .', b: '3 . . 2 . . 3 . 4 . . 3 . . 4 .' },
    style: 'edm',
    look: { bg: '#6a3df0', ray: '#7d55f5', floor: '#4a22c4', tile: '#ffe14d', on: '#ffffff', ink: '#17063f', accent: '#ffe14d', suit: '#20155e', shade: '#120a3d', trim: '#ffe14d', skin: '#f6cba8', dark: '#d9a17c', hair: '#e3e8f5', hair2: '#b4bdd6', kind: 'idol' },
  },
  {
    id: 'funk', title: '街角節拍', mood: '放克街舞', genre: 'retro', bpm: 108,
    form: "o m i i' k k' p p' l l' n o' m m'".split(' '),
    parts: 'v v c c v v c c b b v v c c',
    scale: [0, 3, 5, 7, 10], key: 62,
    chords: {
      v: [[38, 'm7'], [38, 'm7'], [43, 'M'], [43, 'M']],
      c: [[46, 'M7'], [36, 'M'], [38, 'm7'], [38, 'm7']],
      b: [[45, 'm7'], [43, 'M'], [45, 'm7'], [45, 'm7']],
    },
    lead: { v: '. . . . 0 . 1 2 . . . . 2 1 0 .', c: '5 . 4 5 . 4 3 . 2 . 3 2 . 0 . .' },
    style: 'funk',
    look: { bg: '#00b39f', ray: '#1fc4b1', floor: '#008c7d', tile: '#ffe14d', on: '#04231f', ink: '#04231f', accent: '#ffe14d', suit: '#ffe14d', shade: '#e6b81a', trim: '#ff5a3c', skin: '#8a5433', dark: '#673a20', hair: '#1c100a', hair2: '#3b2417', kind: 'cap' },
  },
  {
    id: 'snow', title: '雪夜派對', mood: '聖誕鈴聲', genre: 'party', bpm: 118,
    form: "i i' k k' n n' o o' m m' j l i i' k j'".split(' '),
    parts: 'v v c c v v c c b b v v c c c c',
    scale: [0, 2, 4, 7, 9], key: 67,
    chords: {
      v: [[43, 'M'], [40, 'm7'], [36, 'M7'], [38, 'M']],
      c: [[36, 'M7'], [38, 'M'], [43, 'M'], [40, 'm7']],
      b: [[45, 'm7'], [45, 'm7'], [38, 'M'], [38, 'M']],
    },
    lead: { v: '2 . 1 . 0 . 1 2 . . 3 . 2 . 1 .', c: '4 4 . 3 4 . 5 . 3 . 2 3 . 1 . .', b: '0 . 1 . 2 . 3 . 4 . . . 3 . . .' },
    style: 'bells',
    look: { bg: '#a9d8ff', ray: '#c2e4ff', floor: '#7dbdf2', tile: '#ffffff', on: '#0b2a5a', ink: '#0b2a5a', accent: '#ffd84d', suit: '#e8283c', shade: '#b91528', trim: '#ffffff', skin: '#ffcfa8', dark: '#e0a47c', hair: '#6b3a1e', hair2: '#4d2712', kind: 'santa' },
  },
  {
    id: 'disco', title: '夜市迪斯可', mood: '閃亮的士高', genre: 'retro', bpm: 114,
    form: "a a' b b' g g' d d' a a' b b' h h' g g'".split(' '),
    parts: 'v v c c v v c c b b c c v v c c',
    scale: [0, 3, 5, 7, 10], key: 69,
    chords: {
      v: [[45, 'm7'], [45, 'm7'], [41, 'M7'], [43, 'M']],
      c: [[41, 'M7'], [43, 'M'], [40, 'm7'], [45, 'm7']],
      b: [[38, 'm7'], [38, 'm7'], [40, 'M'], [40, 'M']],
    },
    lead: { c: '4 . 3 4 . 5 4 . 3 . 2 3 . 1 0 .', v: '. . . . 0 . 2 3 . . . . 3 . 2 0' },
    style: 'disco',
    look: { bg: '#ff3f7d', ray: '#ff6496', floor: '#d11f5d', tile: '#ffd52e', on: '#ffffff', ink: '#3b0620', accent: '#ffd52e', suit: '#ffffff', shade: '#ffd3e2', trim: '#ffd52e', skin: '#a85f3c', hair: '#3b0620', kind: 'afro' },
  },
  {
    id: 'space', title: '太空漫步', mood: '慢板電子', genre: 'edm', bpm: 98,
    form: "h h' c c' d d' e e' c c' b b' g g'".split(' '),
    parts: 'v v c c v v b b c c v v c c',
    scale: [0, 3, 5, 7, 10], key: 66,
    chords: {
      v: [[42, 'm'], [42, 'm'], [38, 'M'], [40, 'M']],
      c: [[38, 'M'], [40, 'M'], [42, 'm'], [45, 'M']],
      b: [[35, 'm'], [35, 'm'], [37, 'm'], [40, 'M']],
    },
    lead: { c: '5 . . 4 . . 3 . 4 . . 3 2 . 0 .', b: '0 . 2 . 3 . 4 . 5 . 4 . 3 . 2 .' },
    style: 'synth',
    look: { bg: '#1f4bff', ray: '#3d66ff', floor: '#1233c4', tile: '#7dffcf', on: '#ffffff', ink: '#050f4a', accent: '#7dffcf', suit: '#eef2ff', shade: '#b9c6ff', trim: '#ff6b3d', skin: '#f2c19c', hair: '#ffffff', kind: 'astro' },
  },
  {
    id: 'heat', title: '熱浪派對', mood: '快板拉丁', genre: 'world', bpm: 128,
    form: "f f' a a' e e' h h' f f' g g' c c' a a' f f'".split(' '),
    parts: 'v v c c v v c c b b c c v v c c c c',
    scale: [0, 2, 4, 7, 9], key: 72,
    chords: {
      v: [[48, 'M'], [43, 'M'], [45, 'm'], [41, 'M']],
      c: [[41, 'M'], [43, 'M'], [48, 'M'], [45, 'm']],
      b: [[38, 'm'], [38, 'm'], [43, 'M'], [43, 'M']],
    },
    lead: { c: '3 . 4 3 . 2 . 3 5 . 4 3 . 2 0 .', v: '. . 2 . 3 . . . . . 4 . 3 . 2 .' },
    style: 'latin',
    look: { bg: '#ff7a1a', ray: '#ff9440', floor: '#e0540a', tile: '#fff0b8', on: '#3d1200', ink: '#3d1200', accent: '#00a99a', suit: '#00a99a', shade: '#007f78', trim: '#fff0b8', skin: '#7a4327', hair: '#3d1200', kind: 'hat' },
  },
];

export const GENRES = { kpop: 'K-pop', edm: '電子', retro: '復古', world: '世界', party: '節日', kids: '童趣' };
export const SONGS = Object.keys(GENRES).flatMap((g) => [...FIRST, ...MORE, ...CATALOG].filter((s) => s.genre === g));
