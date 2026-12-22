import test from 'node:test';
import assert from 'node:assert/strict';
import { POSES, matchPose, limbAngles, mirrorLandmarks, skeleton, gradeOf, mirrorName } from '../js/poses.js';
import { buildChart, coachAngles, Scorer, LEVELS } from '../js/chart.js';
import { SONGS } from '../js/songs.js';
import { fakeLandmarks } from '../js/bot.js';

const read = (a, aspect = 4 / 3) => limbAngles(mirrorLandmarks(fakeLandmarks(a, aspect), aspect));

test('做對每個姿勢 = 完美（包括鏡像與影片比例換算）', () => {
  for (const aspect of [4 / 3, 3 / 4, 16 / 9])
    for (const [k, p] of Object.entries(POSES))
      assert.ok(matchPose(read(p.a, aspect), p.a).score > 0.98, `${k} @${aspect}`);
});

test('站著不動不會得分', () => {
  for (const [k, p] of Object.entries(POSES)) {
    if (k === 'stand') continue;
    for (const upper of [true, false])
      assert.equal(gradeOf(matchPose(read(POSES.stand.a), p.a, upper).score).key, 'miss', `${k} upper=${upper}`);
  }
});

test('左右做反了不會是完美', () => {
  for (const k of Object.keys(POSES).filter((k) => mirrorName(k) !== k))
    assert.ok(matchPose(read(POSES[mirrorName(k)].a), POSES[k].a, true).score < 0.64, k);
});

test('看不到的腿不計分', () => {
  const lm = fakeLandmarks(POSES.plane.a, 4 / 3);
  for (let i = 25; i < 33; i++) lm[i].visibility = 0.1;
  const m = matchPose(limbAngles(mirrorLandmarks(lm, 4 / 3)), POSES.plane.a);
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
  const sc = new Scorer(notes);
  for (let t = 0; t < length; t += 1 / 30) {
    const ang = read(still ? POSES.stand.a : coachAngles(notes, POSES, t - delay, spb));
    sc.sample(t, (n) => matchPose(ang, POSES[n.pose].a).score);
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
