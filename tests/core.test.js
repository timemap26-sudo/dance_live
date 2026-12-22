import { readFileSync } from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { POSES, matchPose, limbAngles, mirrorLandmarks, skeleton, gradeOf, mirrorName } from '../js/poses.js';
import { buildChart, coachAngles, Scorer, LEVELS } from '../js/chart.js';
import { SONGS, GENRES } from '../js/songs.js';
import { contrast, roman } from '../js/songbook.js';
import { makeStyles, QUAL } from '../js/styles.js';
import { CATALOG } from '../js/catalog.js';
import { fakeLandmarks } from '../js/bot.js';
import { computeLayout, placement, coachSize, coachShift, COACH_PAD, COACH_SPAN, COACH_TOP } from '../js/framing.js';

const PINNED = ["5 . 7 . 7 . 7 6 5 . 7 . 6 . 6 .","d d' n n' i i' j j' n n' u u' z z' i i'"];
const read = (a, aspect = 4 / 3) => limbAngles(mirrorLandmarks(fakeLandmarks(a, aspect), aspect));

test('做對每個姿勢 = 完美（包括鏡像與影片比例換算）', () => {
  for (const aspect of [4 / 3, 3 / 4, 16 / 9])
    for (const [k, p] of Object.entries(POSES))
      assert.ok(matchPose(read(p.a, aspect), p).score > 0.98, `${k} @${aspect}`);
});

test('站著不動不會得分', () => {
  for (const [k, p] of Object.entries(POSES)) {
    if (k === 'stand') continue;
    for (const upper of [true, false])
      assert.equal(gradeOf(matchPose(read(POSES.stand.a), p, upper).score).key, 'miss', `${k} upper=${upper}`);
  }
});

test('左右做反了不會是完美', () => {
  for (const k of Object.keys(POSES).filter((k) => mirrorName(k) !== k))
    assert.ok(matchPose(read(POSES[mirrorName(k)].a), POSES[k], !POSES[k].feet).score < 0.64, k);
});

test('看不到的腿不計分', () => {
  const lm = fakeLandmarks(POSES.plane.a, 4 / 3);
  for (let i = 25; i < 33; i++) lm[i].visibility = 0.1;
  const m = matchPose(limbAngles(mirrorLandmarks(lm, 4 / 3)), POSES.plane);
  assert.equal(m.limbs[4], null);
  assert.ok(m.score > 0.98);
});

test('較低的腳貼地', () => {
  for (const p of Object.values(POSES)) {
    const j = skeleton(p.a);
    assert.ok(Math.abs(Math.max(j.lf.y, j.rf.y)) < 1e-9);
  }
});

test('每首歌、每個難度：拍子遞增、連續動作不重複、難度遞增', () => {
  for (const s of SONGS) {
    const counts = Object.keys(LEVELS).map((lv) => {
      const { notes } = buildChart(s, lv);
      notes.forEach((n, i) => {
        assert.ok(POSES[n.pose]);
        if (i) {
          assert.ok(n.t > notes[i - 1].t);
          assert.notEqual(n.pose, notes[i - 1].pose, `${s.id} ${lv} 第 ${n.beat} 拍`);
        }
      });
      return notes.length;
    });
    assert.ok(counts[0] < counts[1] && counts[1] < counts[2], `${s.id} ${counts}`);
  }
});

function play(song, level, delay, still = false) {
  const { notes, spb, length } = buildChart(song, level);
  const sc = new Scorer(notes), stand = read(POSES.stand.a);
  for (let t = 0; t < length; t += 1 / 20) {
    const ang = still ? stand : read(coachAngles(notes, POSES, t - delay, spb));
    sc.sample(t, (n) => matchPose(ang, POSES[n.pose]).score);
    sc.settle(t, gradeOf);
  }
  return sc;
}

test('跟著教練跳，遲 0.2 秒仍可拿 5 星；不動則 0 分', () => {
  for (const s of SONGS) for (const lv of Object.keys(LEVELS)) {
    const sc = play(s, lv, 0.2);
    assert.equal(sc.stars, 5, `${s.id} ${lv} ${sc.score}`);
    assert.equal(sc.next, sc.notes.length);
    assert.equal(play(s, lv, 0, true).score, 0);
  }
});

const SCREENS = [[1180, 820], [820, 1180], [1080, 734], [1366, 1024], [1024, 1366], [744, 1133], [390, 760], [844, 390]];

test('任何螢幕和鏡頭比例：鏡頭畫面都完整顯示、不裁切、不重疊', () => {
  for (const [W, H] of SCREENS) for (const a of [4 / 3, 3 / 4, 16 / 9, 9 / 16]) for (const n of [1, 2]) {
    const { view, cam, coach, lane } = computeLayout(W, H, a, n), id = `${W}x${H} ${a.toFixed(2)} ${n}P`;
    assert.ok(Math.abs(view.w / view.h - a) < 0.01, `${id} 比例`);
    assert.ok(view.x >= cam.x - 1 && view.x + view.w <= cam.x + cam.w + 1 && view.y >= cam.y - 1 && view.y + view.h <= cam.y + cam.h + 1, `${id} 出界`);
    assert.ok(cam.x + cam.w <= W && cam.y + cam.h <= lane.y, id);
    assert.ok(cam.x >= coach.w || cam.y >= coach.h, `${id} 與教練重疊`);
    assert.ok(coach.w > 80 && coach.h > 80, `${id} 教練太小`);
  }
});

test('教練做任何動作都不會超出自己的格子', () => {
  const pad = 0.065; // 手套連白邊
  for (const [k, p] of Object.entries(POSES)) for (const lean of [-0.05, 0, 0.05]) {
    const j = Object.values(skeleton(p.a, lean));
    assert.ok(Math.max(...j.map((q) => Math.abs(q.x))) + pad <= COACH_SPAN / 2 + 1e-3, `${k} 闊度`);
    assert.ok(-Math.min(...j.map((q) => q.y)) + pad <= COACH_TOP, `${k} 高度`);
  }
  assert.ok(coachSize(300, 600) * COACH_SPAN <= 300);
  assert.ok(coachSize(900, 300) * COACH_TOP <= 270);
});

test('每首歌跳到一半（動作轉換途中）教練也留在格子內', () => {
  const half = COACH_SPAN / 2 + 0.015; // 最窄的格子
  let moved = 0;
  for (const song of SONGS) {
    const { notes, spb, length } = buildChart(song, 'hard');
    for (let t = 0; t < length; t += 1 / 12) {
      const j = skeleton(coachAngles(notes, POSES, t, spb), Math.sin((t / spb) * Math.PI / 2) * 0.05), dx = coachShift(j, half);
      moved += dx !== 0;
      const xs = Object.values(j).map((q) => q.x + dx);
      if (Math.max(...xs) + COACH_PAD > half + 1e-3 || Math.min(...xs) - COACH_PAD < -half - 1e-3) assert.fail(`${song.id} ${t.toFixed(1)}`);
    }
  }
  assert.ok(moved > 0);
});

test('站位提示：中間不提示，靠邊提示走回來，太近提示退後', () => {
  const at = (cx, size = 0.7, a = 4 / 3, live = false) => placement(mirrorLandmarks(fakeLandmarks(POSES.stand.a, a, cx, size), a), a, 0, 1, false, live);
  assert.equal(at(0.5), '');
  assert.equal(at(0.12), 'right');
  assert.equal(at(0.88), 'left');
  assert.equal(at(0.5, 0.92, 9 / 16), 'back');
  assert.equal(at(0.3, 0.7, 4 / 3, true), '');
  // 站在中間跳任何動作，途中都不應彈出提示
  for (const [k, p] of Object.entries(POSES))
    assert.equal(placement(mirrorLandmarks(fakeLandmarks(p.a, 4 / 3, 0.5, 0.75), 4 / 3), 4 / 3, 0, 1, false, true), '', k);
});

const STEPS = Object.entries(POSES).filter(([, p]) => p.feet);

test('腳步動作：只做手、不動腳不會過關；出錯腳也不會', () => {
  assert.ok(STEPS.length >= 8);
  for (const [k, p] of STEPS) {
    const armsOnly = [...p.a.slice(0, 4), ...POSES.stand.a.slice(4)];
    assert.equal(gradeOf(matchPose(read(armsOnly), p).score).key, 'miss', `${k} 不動腳`);
    if (mirrorName(k) === k) continue; // 馬步左右一樣
    const wrongFoot = [...p.a.slice(0, 4), ...POSES[mirrorName(k)].a.slice(4)];
    assert.ok(matchPose(read(wrongFoot), p).score < 0.64, `${k} 出錯腳`);
  }
});

test('腳步動作：看不到腳最多「可以」，上半身模式則只計手', () => {
  for (const [k, p] of STEPS) {
    const lm = fakeLandmarks(p.a, 4 / 3);
    for (let i = 25; i < 33; i++) lm[i].visibility = 0.1;
    const ang = limbAngles(mirrorLandmarks(lm, 4 / 3));
    assert.equal(gradeOf(matchPose(ang, p).score).key, 'ok', k);
    assert.equal(gradeOf(matchPose(ang, p, true).score).key, 'perfect', k);
  }
});

test('向著鏡頭提膝（大腿角度失真）仍然算對', () => {
  const lm = fakeLandmarks([...POSES.kneeR.a.slice(0, 4), 2, 2, 2, 2], 4 / 3);
  lm[26].y -= 0.12; lm[28].y -= 0.13; // 右膝右腳直向上移，沒有向外
  const ang = limbAngles(mirrorLandmarks(lm, 4 / 3));
  assert.equal(gradeOf(matchPose(ang, POSES.kneeR).score).key, 'perfect');
  assert.equal(gradeOf(matchPose(ang, POSES.kneeL).score).key, 'miss');
});

test('歌單：有 K-pop，每首的樂句與和弦齊全，K-pop 歌超過三分之一是腳步', () => {
  assert.ok(SONGS.filter((s) => /K-pop/.test(s.mood)).length >= 10);
  assert.equal(SONGS.length, 128);
  assert.equal(CATALOG.length, 100);
  const styles = [...Object.keys(makeStyles({})), 'disco', 'synth', 'latin'];
  assert.equal(new Set(SONGS.map((s) => s.title)).size, SONGS.length);
  assert.equal(new Set(SONGS.map((s) => s.form.join())).size, SONGS.length, '每首舞步都不同');
  assert.equal(new Set(SONGS.map((s) => s.id)).size, SONGS.length);
  for (const s of SONGS) {
    assert.ok(GENRES[s.genre] && styles.includes(s.style), s.id);
    const secs = ((s.form.length * 8 + 14) * 60) / s.bpm;
    assert.ok(secs > 60 && secs < 85, `${s.id} ${secs.toFixed(0)} 秒`);
    const parts = s.parts.split(' ');
    assert.equal(parts.length, s.form.length, s.id);
    for (const p of parts) {
      assert.equal(s.chords[p]?.length, 4, `${s.id} ${p}`);
      if (s.lead[p]) assert.equal(s.lead[p].split(' ').length, 16, `${s.id} ${p} 旋律`);
    }
    if (!/K-pop/.test(s.mood)) continue;
    for (const lv of Object.keys(LEVELS)) {
      const { notes } = buildChart(s, lv);
      assert.ok(notes.filter((n) => POSES[n.pose].feet).length / notes.length > 0.35, `${s.id} ${lv}`);
    }
  }
});

test('和弦級數換算；新歌的文字與底色對比足夠', () => {
  assert.deepEqual(roman(43, 'I vi7 bVII IV7'), [[43, 'M'], [40, 'm7'], [41, 'M'], [36, 'M7']]);
  assert.deepEqual(roman(38, 'V7 bVII7 i7').map(([, q]) => q), ['Mdom', 'Mdom', 'm7']);
  for (const s of SONGS) {
    assert.ok(contrast(s.look.on, s.look.bg) >= 3.3, `${s.id} ${contrast(s.look.on, s.look.bg).toFixed(1)}`);
    assert.ok(contrast('#1d0710', s.look.accent) >= 4.5 || s.look.kind === 'hat', `${s.id} 按鈕`);
    for (const chords of Object.values(s.chords)) for (const [r] of chords) assert.ok(r >= 34 && r <= 48, `${s.id} 低音 ${r}`);
  }
});

test('作曲器：結果固定、副歌旋律各不相同、強拍落在和弦音', () => {
  const hooks = new Set();
  let strong = 0, hit = 0;
  for (const s of CATALOG) {
    hooks.add(s.lead.c + s.key);
    for (const [part, text] of Object.entries(s.lead)) text.split(' ').forEach((d, slot) => {
      if (d === '.') return;
      assert.ok(+d >= 0 && +d <= 7, `${s.id} ${part}`);
      if (slot % 4) return;
      const [r, q] = s.chords[part][slot >> 2], m = s.key + s.scale[d % 5] + 12 * Math.floor(d / 5);
      strong++; hit += QUAL[q].some((iv) => (r + iv - m) % 12 === 0);
    });
  }
  assert.equal(hooks.size, 100);
  assert.ok(hit / strong > 0.95, `${(hit / strong).toFixed(2)}`);
  // 固定值：若有人改動作曲器而令已發佈的歌變樣，這裡會提醒
  const find = (id) => SONGS.find((s) => s.id === id);
  assert.deepEqual([find('berry').lead.c, find('panda').form.join(' ')], PINNED);
});

test('分享預覽：圖片存在、尺寸與標籤相符、歌曲數目沒有過時', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const og = (k) => html.match(new RegExp(`property="og:${k}" content="([^"]+)"`))[1];
  const img = readFileSync(new URL('../' + og('image').split('/dance_live/')[1].split('?')[0], import.meta.url));
  let i = 2; // 找 JPEG 的 SOF 標記，讀出高和闊
  while (img[i + 1] < 0xc0 || img[i + 1] > 0xc2) i += 2 + img.readUInt16BE(i + 2);
  assert.deepEqual([img.readUInt16BE(i + 7), img.readUInt16BE(i + 5)], [+og('image:width'), +og('image:height')]);
  assert.ok(og('description').startsWith(`${SONGS.length} 首歌`));
});
