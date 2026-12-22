// 各種曲風的編曲。每個函式處理一個 16 分音符（s = 0..31，一個樂句共 8 拍）：
// t 時間、beat 第幾拍、sub 拍內第幾格、root/q 和弦、note 旋律音（沒有則為 null）、
// big 副歌、pre 導歌、brk 過門、odd 奇數樂句。
// 和弦性質 → 各音與根音相距的半音
export const QUAL = { M: [0, 4, 7, 12], m: [0, 3, 7, 12], M7: [0, 4, 7, 11], Mdom: [0, 4, 7, 10], m7: [0, 3, 7, 10] };

export function makeStyles({ spb, s16, kick, snare, clap, hat, hiss, conga, cow, bass, chord, pluck, lead, vox, hey, sub808, snap, bell, gtr, boom, tom, gong, wail, drums }) {
  // 導歌尾段的小鼓推進
  const roll = (on, s, t) => { if (on && s >= 16) snare(t, 0.08 + (s - 16) * 0.02); };
  return {
    candy({ s, t, beat, sub, root, q, big, brk, pre, odd, note }) {
      if (sub === 0 && !(brk && beat % 2) && !(pre && odd && s >= 24)) kick(t);
      if (sub === 0 && beat % 2) { clap(t, 0.45); if (big) snap(t); }
      if (pre && odd && s >= 16) snare(t, 0.08 + (s - 16) * 0.018);
      if (sub === 2) hat(t, true, 0.15); else if (!brk) hat(t, false, 0.07);
      if ([0, 3, 6, 8, 11, 14].includes(s % 16)) bass(t, root + (s % 16 === 14 ? 12 : 0), s16 * 1.9, 0.36);
      if ([0, 3, 6, 10, 12].includes(s % 16)) chord(t, root, q, 0.2, 'square', big ? 0.05 : 0.032, 2400);
      if (s % 2 === 0) bell(t, root + 24 + QUAL[q][(s >> 1) % 4], big ? 0.04 : 0.026);
      if (note) { vox(t, note, 0.24, big ? 0.17 : 0.13, big ? 'a' : 'o'); if (big) pluck(t, note + 12, 0.22, 0.06, 'square'); }
      if (big && (s === 14 || s === 30)) hey(t);
    },
    trap({ s, t, beat, sub, root, q, big, brk, pre, odd, note }) {
      const h = s % 16;
      if ([0, 7, 10].includes(h) && !(brk && h)) { kick(t); sub808(t, root, h === 10 ? spb : spb * 1.3); }
      if (sub === 0) snap(t, beat % 2 ? 0.4 : 0.15);
      if (h === 8) { clap(t, 0.6); snare(t, 0.4); }
      if (!brk) hat(t, false, s % 2 ? 0.07 : 0.14);
      if (h >= 13 && !brk) hat(t + s16 / 2, false, 0.11);
      if (pre && odd && s >= 16) snare(t, 0.08 + (s - 16) * 0.02);
      if (big && [0, 3, 6].includes(h)) { chord(t, root, q, 0.22, 'sawtooth', 0.085, 3200); chord(t, root - 12, q, 0.2, 'square', 0.03, 1200); }
      if (!big && h === 0) chord(t, root, q, spb * 1.8, 'sawtooth', 0.026, 900);
      if (s % 4 === 2) pluck(t, root + 24 + (s % 8 === 2 ? 0 : big ? 7 : 1), 0.12, 0.05, 'square');
      if (note) { if (big) { lead(t, note, 0.3, 0.07); vox(t, note, 0.28, 0.14, 'a'); } else vox(t, note, 0.16, 0.15, 'e'); }
      if (big && (s === 12 || s === 28 || s === 30)) hey(t, 0.15);
    },
    edm({ s, t, beat, sub, root, q, big, brk, pre, odd, note }) {
      if (sub === 0 && !(brk && beat % 4)) kick(t);
      if (sub === 0 && beat % 2 && !brk) clap(t, 0.5);
      if (pre && odd && s >= 16) snare(t, 0.08 + (s - 16) * 0.022);
      if (sub === 2) hat(t, true, big ? 0.2 : 0.13); else if (big) hat(t, false, 0.07);
      if (big) { if (sub) bass(t, root, s16 * 0.9, 0.36); } else if (s % 2 === 0) bass(t, root, s16 * 1.6, 0.3);
      if (big && [0, 3, 6, 8, 11, 14].includes(s % 16)) { chord(t, root, q, 0.24, 'sawtooth', 0.085, 5200); chord(t, root + 12, q, 0.2, 'sawtooth', 0.03, 6000); }
      if (!big && s % 8 === 0) chord(t, root, q, spb * 1.9, 'sawtooth', 0.034, pre ? 1000 + s * 60 : 1100);
      if (!big && s % 2 === 0) pluck(t, root + 24 + QUAL[q][(s >> 1) % 3], 0.13, 0.045, 'square');
      if (note) { vox(t, note, 0.22, big ? 0.16 : 0.13, big ? 'a' : 'o'); if (big) lead(t, note + 12, 0.18, 0.035); }
      if (big && odd && (s === 26 || s === 30)) hey(t);
    },
    funk({ s, t, beat, sub, root, q, big, brk, note }) {
      const h = s % 16;
      if ([0, 6, 10].includes(h) || (sub === 0 && beat % 2 === 0)) kick(t, 0.85);
      if (sub === 0 && beat % 2) { snare(t, 0.5); clap(t, 0.25); }
      if ([7, 9, 15].includes(h)) snare(t, 0.1);
      hat(t, h === 14, s % 2 ? 0.07 : 0.13);
      const line = { 0: 0, 3: 0, 4: 12, 6: 10, 7: 12, 10: 0, 11: 3, 12: 5, 14: 7 };
      if (line[h] !== undefined) bass(t, root + (q[0] === 'M' && line[h] === 3 ? 4 : line[h] === 10 && q === 'M7' ? 9 : line[h]), s16 * 1.2, 0.42);
      if ([2, 5, 8, 11, 13].includes(h) && !brk) chord(t, root + 12, q, 0.08, 'square', 0.045, 2800);
      if (big && [0, 6].includes(h)) chord(t, root, q, 0.25, 'sawtooth', 0.075, 3000);
      if (note) lead(t, note + (big ? 0 : 12), 0.2, big ? 0.085 : 0.05);
      if (brk && sub === 2) cow(t);
      if (big && s === 30) hey(t);
    },
    bells({ s, t, beat, sub, root, q, big, brk, note }) {
      if (sub === 0 && !(brk && beat % 2)) kick(t, 0.85);
      if (sub === 0 && beat % 2) clap(t, 0.4);
      if (s % 2 === 0) { hiss(t, 0.07, sub ? 0.09 : 0.17, 'highpass', 6500); hiss(t, 0.05, 0.08, 'bandpass', 5200, drums, 9); } // 雪橇鈴
      if (s % 4 === 0) bass(t, root + (beat % 2 ? 7 : 0), spb * 0.6, 0.36);
      if (sub === 2) chord(t, root, q, 0.16, 'triangle', 0.09, 2600);
      if (big && s % 16 === 0) chord(t, root + 12, q, spb * 3, 'sawtooth', 0.02, 3000);
      if (note) { bell(t, note, 0.13); if (big) vox(t, note, 0.26, 0.09, 'o'); }
      if (!note && s % 4 === 2) bell(t, root + 24 + QUAL[q][beat % 3], 0.03);
      if (big && s === 30) hey(t, 0.1);
    },

    // ---- K-pop 變奏 ----
    hard({ s, t, beat, sub, root, q, big, brk, pre, odd, note }) { // 搖滾混電子
      if (sub === 0 && !(brk && beat % 2)) kick(t);
      if (sub === 0 && beat % 2) { snare(t, 0.5); clap(t, 0.35); }
      roll(pre && odd, s, t);
      hat(t, sub === 2, sub === 2 ? 0.18 : 0.08);
      if (big) { if ([0, 3, 6, 8, 11, 14].includes(s % 16)) gtr(t, root, 0.26, 0.17); if (s % 2 === 0) bass(t, root, s16 * 1.6, 0.34); }
      else { bass(t, root, s16 * 0.8, 0.3); if (s % 8 === 0) gtr(t, root, brk ? spb * 1.8 : 0.3, 0.1); }
      if (note) { vox(t, note, 0.2, 0.15, big ? 'a' : 'e'); if (big) lead(t, note, 0.2, 0.06); }
      if (big && s % 8 === 4) hey(t, 0.1);
    },
    dream({ s, t, beat, sub, root, q, big, brk, pre, odd, note }) { // 夢幻合成器流行曲
      if (sub === 0 && !brk) kick(t, 0.8);
      if (sub === 0 && beat % 2) { snap(t, 0.4); if (big) clap(t, 0.35); }
      roll(pre && odd, s, t);
      if (s % 2 === 0 && !brk) hat(t, sub === 2 && big, 0.1);
      if (s % 4 === 0 || s % 16 === 6) bass(t, root, spb * 0.7, 0.34);
      if (s % 8 === 0) chord(t, root, q, spb * 1.9, 'sawtooth', big ? 0.05 : 0.036, big ? 2200 : 1200);
      bell(t, root + 24 + QUAL[q][[0, 2, 1, 3][s % 4]] + (s % 8 > 3 ? 12 : 0), big ? 0.034 : 0.022);
      if (note) vox(t, note, 0.38, big ? 0.17 : 0.13, big ? 'a' : 'o');
    },
    jersey({ s, t, beat, sub, root, q, big, brk, pre, odd, note }) { // Jersey club 碎步大鼓
      const h = s % 16;
      if ((brk ? [0, 8] : [0, 4, 8, 11, 14]).includes(h)) kick(t, h === 14 ? 0.7 : 0.95);
      if (sub === 0 && beat % 2) clap(t, 0.5);
      if (sub === 0) snap(t, 0.16);
      roll(pre && odd, s, t);
      if (!brk) hat(t, false, s % 2 ? 0.05 : 0.11);
      if ([0, 4, 8, 11, 14].includes(h)) bass(t, root, s16 * 1.8, 0.36);
      if (big && [2, 6, 10, 13].includes(h)) chord(t, root, q, 0.13, 'square', 0.055, 3000);
      if (s % 4 === 2) pluck(t, root + 36 + (s % 8 === 2 ? 0 : 2), 0.06, 0.045, 'sine');
      if (note) { vox(t, note, 0.15, 0.16, 'e'); if (big) pluck(t, note + 12, 0.15, 0.06, 'square'); }
      if (big && s === 30) hey(t);
    },
    garage({ s, t, beat, sub, root, q, big, brk, pre, odd, note }) { // 2-step
      const h = s % 16, w = s % 2 ? t + s16 * 0.22 : t;
      if (h === 0 || (h === 10 && !brk)) kick(t);
      if (sub === 0) snap(t, 0.18);
      if (sub === 0 && beat % 2) { snare(t, 0.42); clap(t, 0.25); }
      roll(pre && odd, s, t);
      hat(w, h === 6 || h === 14, s % 2 ? 0.1 : 0.07);
      if ([0, 3, 6, 10, 13].includes(h)) bass(w, root + (h === 13 ? 12 : 0), s16 * 1.7, 0.38);
      if ([2, 7, 11].includes(h)) chord(w, root, q, 0.17, 'triangle', 0.12, 2600);
      if (s % 8 === 0) chord(t, root + 12, q, spb * 1.8, 'sawtooth', big ? 0.024 : 0.014, 2000);
      if (note) { vox(t, note, 0.3, big ? 0.17 : 0.13, big ? 'a' : 'o'); if (big) bell(t, note, 0.05); }
    },
    tropical({ s, t, beat, sub, root, q, big, brk, pre, odd, note }) { // 熱帶浩室
      const h = s % 16;
      if (sub === 0 && !brk) kick(t);
      if (sub === 0 && beat % 2) { clap(t, 0.4); snap(t, 0.2); }
      roll(pre && odd, s, t);
      if (sub === 2) hat(t, true, 0.13);
      if ([3, 7, 10, 15].includes(h)) conga(t, h > 8 ? 260 : 340, 0.18);
      if ([2, 6, 10, 14].includes(h)) bass(t, root, s16 * 1.8, 0.36);
      if ([0, 3, 6, 8, 11, 14].includes(h)) QUAL[q].slice(0, 3).forEach((iv) => pluck(t, root + 24 + iv, 0.22, big ? 0.07 : 0.045));
      if (note) { if (big) { pluck(t, note + 12, 0.25, 0.12); vox(t, note + 12, 0.14, 0.13, 'e'); } else vox(t, note, 0.26, 0.13, 'o'); }
    },
    // ---- 電子 ----
    chip({ s, t, beat, sub, root, q, big, brk, note }) { // 8-bit 遊戲機
      if (sub === 0 && !(brk && beat % 2)) kick(t, 0.8);
      if (sub === 0 && beat % 2) hiss(t, 0.1, 0.4, 'highpass', 2500);
      if (s % 2 === 0) hiss(t, 0.025, 0.12, 'highpass', 7000);
      if (s % 2 === 0) pluck(t, root + (s % 4 ? 12 : 0), 0.13, 0.26);
      pluck(t, root + 24 + QUAL[q][s % 3], 0.07, big ? 0.06 : 0.045, 'square');
      if (note) pluck(t, note + 12, 0.24, big ? 0.13 : 0.09, 'square');
      if (big && s % 16 === 15) pluck(t, root + 48, 0.08, 0.06, 'square');
    },
    house({ s, t, beat, sub, root, q, big, brk, note }) {
      if (sub === 0 && !(brk && beat % 4)) kick(t);
      if (sub === 0 && beat % 2) clap(t, 0.48);
      if (sub === 2) { hat(t, true, 0.2); bass(t, root, s16 * 1.8, 0.42); } else hat(t, false, 0.06);
      if (sub === 3) bass(t, root + 12, s16 * 0.8, 0.24);
      if ([0, 3, 6, 10, 13].includes(s % 16) && !brk) chord(t, root, q, 0.2, 'triangle', big ? 0.16 : 0.1, 3600);
      if (big && s % 8 === 0) chord(t, root + 12, q, spb * 1.9, 'sawtooth', 0.022, 3000);
      if (note) { pluck(t, note, 0.16, 0.1, 'square'); if (big) vox(t, note, 0.18, 0.13, 'e'); }
      if (s % 16 === 7) pluck(t, root + 36, 0.05, 0.05, 'square');
    },
    dnb({ s, t, sub, root, q, big, brk, note }) { // 鼓打貝斯：拍子慢一半，鼓組快一倍
      const h = s % 8;
      if (h === 0 || h === 5) kick(t);
      if (h === 4) kick(t, 0.6);
      if (h === 2 || h === 6) snare(t, 0.5);
      if (h === 7) snare(t + s16 / 2, 0.12);
      if (!brk) { hat(t, false, 0.13); hat(t + s16 / 2, false, 0.07); }
      if (s % 8 === 0) { bass(t, root, spb * 1.7, 0.34); bass(t, root + 0.12, spb * 1.7, 0.2); }
      if (big && [3, 6].includes(h)) bass(t, root + 12, s16 * 1.4, 0.26);
      if (s % 16 === 0) chord(t, root + 12, q, spb * 3.6, 'sawtooth', 0.034, big ? 2600 : 1300);
      pluck(t, root + 24 + QUAL[q][s % 4], 0.1, 0.035);
      if (note) { lead(t, note, 0.36, big ? 0.075 : 0.05); if (big) vox(t, note + 12, 0.2, 0.08, 'o'); }
      if (big && s === 28) hey(t, 0.1);
    },
    // ---- 復古 ----
    rock({ s, t, beat, sub, root, q, big, brk, note }) { // 六十年代搖滾扭腰舞
      if (sub === 0 && beat % 2 === 0) kick(t);
      if (sub === 0 && beat % 2) snare(t, 0.55);
      if (sub === 0) snap(t, 0.12);
      if (s % 2 === 0) { hat(t, false, 0.17); const third = q[0] === 'M' ? 4 : 3; bass(t, root + [0, 0, third, third, 7, 7, 9, 7][(s >> 1) % 8], s16 * 1.7, 0.36); }
      if (sub === 2 && !brk) chord(t, root + 12, q, 0.1, 'square', 0.05, 3000);
      if (big && s % 16 === 0) gtr(t, root + 12, 0.35, 0.09);
      if (note) { pluck(t, note, 0.22, 0.14, 'sawtooth'); if (big) lead(t, note, 0.2, 0.05); }
      if (big && s % 16 === 12) clap(t, 0.4);
    },
    citypop({ s, t, beat, sub, root, q, big, brk, note }) {
      const h = s % 16;
      if ([0, 7, 8].includes(h) || (sub === 0 && big)) kick(t, 0.85);
      if (sub === 0 && beat % 2) { snare(t, 0.42); clap(t, 0.2); }
      hat(t, h === 14, s % 2 ? 0.05 : 0.12);
      if ([0, 3, 4, 6, 8, 11, 12, 14].includes(h)) bass(t, root + ([4, 6, 12].includes(h) ? 12 : h === 14 ? 7 : 0), s16 * 1.3, 0.38);
      if ([0, 6, 11].includes(h)) chord(t, root, q, 0.36, 'triangle', 0.13, 3000);
      if (big && h === 0) chord(t, root + 12, q, spb * 3, 'sawtooth', 0.022, 2600);
      if (!brk && [2, 5, 9, 13].includes(h)) pluck(t, root + 24 + QUAL[q][h % 4], 0.07, 0.05, 'sawtooth');
      if (note) lead(t, note + (big ? 12 : 0), 0.3, big ? 0.06 : 0.055);
    },
    swing({ s, t, beat, sub, root, q, big, brk, note }) {
      const w = sub === 2 ? t + s16 * 0.62 : t; // 搖擺：後半拍推遲
      if (sub === 0) { kick(t, beat % 2 ? 0.5 : 0.85); const iv = QUAL[q][1]; bass(t, root + [0, iv, 7, 9][beat % 4], spb * 0.75, 0.42); }
      if (sub === 0 && beat % 2) { snap(t, 0.5); snare(t, 0.22); }
      if (sub === 0 || (sub === 2 && beat % 2)) hiss(w, 0.09, 0.15, 'highpass', 6500);
      if (!brk && [6, 12].includes(s % 16)) chord(w, root + (big ? 12 : 0), q, 0.18, 'sawtooth', big ? 0.09 : 0.05, 2800);
      if (note) { if (big) lead(w, note, 0.24, 0.08); else pluck(w, note, 0.3, 0.15); }
      if (big && s === 30) hey(w, 0.1);
    },
    country({ s, t, beat, sub, root, q, big, brk, note }) {
      if (sub === 0) { if (beat % 2) snare(t, 0.35); else kick(t); bass(t, root + (beat % 2 ? 7 : 0), spb * 0.6, 0.42); }
      if (sub === 0 && beat % 2) clap(t, 0.35);
      if (sub === 2) QUAL[q].slice(0, 3).forEach((iv) => pluck(t, root + 24 + iv, 0.12, 0.07, 'sawtooth'));
      if (!brk) pluck(t, root + 24 + QUAL[q][[0, 2, 3, 1][s % 4]], 0.09, big ? 0.075 : 0.05, 'sawtooth');
      hat(t, false, sub === 2 ? 0.12 : 0.05);
      if (note) { lead(t, note, 0.3, big ? 0.065 : 0.045); if (big) lead(t, note + 12, 0.28, 0.025); }
      if (big && s === 28) hey(t, 0.12);
    },
    // ---- 世界 ----
    reggaeton({ s, t, beat, sub, root, q, big, brk, pre, odd, note }) {
      const h = s % 16;
      if (sub === 0) kick(t);
      if ([3, 6, 11, 14].includes(h)) { snare(t, 0.36); conga(t, 280, 0.15); }
      roll(pre && odd, s, t);
      if (s % 2 === 0 && !brk) hat(t, false, 0.1);
      if ([0, 6, 8, 14].includes(h)) sub808(t, root, spb * 0.6, 0.5);
      if ([0, 3, 6, 8, 11, 14].includes(h)) QUAL[q].slice(0, 3).forEach((iv) => pluck(t, root + 24 + iv, 0.16, big ? 0.065 : 0.045));
      if (note) { vox(t, note, 0.26, big ? 0.17 : 0.13, big ? 'a' : 'o'); if (big) pluck(t, note + 12, 0.2, 0.08); }
      if (big && s === 30) hey(t);
    },
    afro({ s, t, beat, sub, root, q, big, brk, note }) {
      const h = s % 16;
      if ([0, 6, 8].includes(h) || (sub === 0 && !brk)) kick(t, sub ? 0.6 : 0.85);
      if ([3, 7, 10, 12].includes(h)) snap(t, 0.32);
      hiss(t, 0.04, s % 2 ? 0.13 : 0.07, 'highpass', 6000);
      if ([2, 3, 6, 9, 10, 13, 15].includes(h)) conga(t, [310, 230, 390][h % 3], 0.3);
      if ([0, 3, 7, 10].includes(h)) { sub808(t, root + (h === 7 ? 7 : 0), 0.28, 0.42); tom(t, 110, 0.15, 0.12); }
      if ([1, 4, 7, 9, 12, 14].includes(h)) pluck(t, root + 36 + QUAL[q][h % 3], 0.14, 0.07);
      if (note) { vox(t, note, 0.24, big ? 0.17 : 0.13, big ? 'a' : 'o'); if (big) for (const d of [4, 7]) vox(t, root + 24 + QUAL[q][d === 4 ? 1 : 2], 0.2, 0.05, 'a'); }
      if (big && s % 16 === 14) hey(t, 0.1);
    },
    // ---- 節日 ----
    lion({ s, t, beat, sub, root, q, big, brk, odd, note }) { // 賀年鑼鼓
      const h = s % 16;
      if (sub === 0) { tom(t, 75, 0.85); kick(t, 0.6); }
      if ([3, 6, 7, 10, 11, 14, 15].includes(h)) tom(t, h > 9 ? 150 : 115, big ? 0.45 : 0.3, 0.16);
      if (sub === 0 && beat % 2 && !brk) { hiss(t, 0.22, 0.24, 'bandpass', 5200, drums, 1.2); hiss(t, 0.1, 0.14, 'highpass', 8000); }
      if (sub === 2) cow(t);
      if (s === 0) gong(t, odd ? 0.14 : 0.26);
      if (s % 4 === 0) bass(t, root, spb * 0.6, 0.3);
      if (big && sub === 2) chord(t, root + 12, q, 0.14, 'triangle', 0.08, 2600);
      if (note) { pluck(t, note, 0.34, 0.2); pluck(t, note + 12, 0.3, 0.09, 'sawtooth'); if (big) { wail(t, note + 12, 0.26, 0.05); pluck(t + s16, note, 0.12, 0.08); } }
      if (big && s === 28) hey(t);
    },
    spooky({ s, t, beat, sub, root, q, big, brk, note }) { // 鬼馬風琴
      if (sub === 0 && !(brk && beat % 2)) kick(t);
      if (sub === 0 && beat % 2) { snap(t, 0.45); clap(t, 0.25); }
      if (sub === 2) hat(t, true, 0.12);
      if (s % 4 === 0) bass(t, root + (beat % 2 ? 7 : 0), spb * 0.5, 0.4);
      if (sub === 2) chord(t, root + 12, q, 0.14, 'square', big ? 0.06 : 0.04, 1600);
      if (s % 2 === 0) bell(t, root + 24 + QUAL[q][[0, 1, 2, 1][(s >> 1) % 4]], big ? 0.04 : 0.028);
      if (note) { wail(t, note + 12, 0.4, big ? 0.12 : 0.09); if (big) pluck(t, note, 0.25, 0.1, 'square'); }
      if (s === 31 && big) wail(t, root + 48, 0.3, 0.04);
    },
    // ---- 第三批 ----
    hardstyle({ s, t, beat, sub, root, q, big, brk, pre, odd, note }) {
      if (sub === 0) { if (big) boom(t); else if (!(brk && beat % 2)) kick(t); }
      if (sub === 0 && beat % 2) clap(t, 0.45);
      roll(pre && odd, s, t);
      if (sub === 2) { hat(t, true, 0.18); bass(t, root, s16 * 1.8, 0.36); }
      if (big && [0, 3, 6, 10, 13].includes(s % 16)) { chord(t, root, q, 0.22, 'sawtooth', 0.08, 6000); chord(t, root + 12, q, 0.2, 'sawtooth', 0.03, 7000); }
      if (!big && s % 8 === 0) chord(t, root, q, spb * 1.9, 'sawtooth', 0.036, pre ? 1000 + s * 70 : 1200);
      if (note) lead(t, note, 0.22, 0.07);
    },
    lofi({ s, t, beat, sub, root, q, big, brk, note }) {
      const h = s % 16, w = s % 2 ? t + s16 * 0.25 : t;
      if ([0, 7, 10].includes(h)) kick(w, 0.75); else if (sub === 0) kick(t, 0.4);
      if (sub === 0 && beat % 2 && !brk) { snare(t, 0.26); snap(t, 0.25); }
      if (s % 2 === 0) hat(t, false, sub === 2 ? 0.1 : 0.06);
      hiss(t, 0.012, s % 5 === 0 ? 0.05 : 0.015, 'highpass', 4000); // 唱片雜音
      if (s % 8 === 0) { chord(t, root, q, spb * 1.8, 'triangle', 0.13, 1500); QUAL[q].forEach((iv, i) => pluck(t + i * 0.025, root + 24 + iv, 0.9, 0.05, 'sine')); }
      if ([0, 6, 8].includes(h)) bass(t, root, spb * 0.7, 0.34);
      if (note) pluck(t, note, 0.5, big ? 0.14 : 0.1, 'sine');
    },
    amapiano({ s, t, beat, sub, root, q, big, brk, note }) {
      const h = s % 16;
      if (sub === 0) kick(t, brk ? 0.4 : 0.75);
      hiss(t, 0.045, s % 2 ? 0.06 : 0.13, 'highpass', 6500);
      if ([4, 12].includes(h)) snap(t, 0.35);
      if ([3, 11].includes(h)) hiss(t, 0.05, 0.16, 'bandpass', 1800, drums, 4);
      const log = { 2: 0, 3: 0, 6: 7, 9: 0, 11: 12, 14: 7 }; // log drum
      if (log[h] !== undefined && !brk) { sub808(t, root + log[h], 0.24, 0.5); tom(t, 95, 0.2, 0.1); }
      if ([0, 6, 11].includes(h)) chord(t, root, q, 0.4, 'triangle', big ? 0.14 : 0.1, 2400);
      if (big && s % 4 === 2) pluck(t, root + 24 + QUAL[q][(s >> 2) % 4], 0.12, 0.05);
      if (note) vox(t, note, 0.3, 0.15, 'o');
    },
    bhangra({ s, t, beat, sub, root, q, big, brk, note }) {
      const w = s % 2 ? t + s16 * 0.3 : t, h = s % 8; // 搖擺的雙面鼓
      if (sub === 0) { kick(t, 0.8); tom(t, 82, 0.6, 0.25); }
      if ([2, 3, 5, 6, 7].includes(h) && !(brk && h % 2)) tom(w, h === 5 ? 120 : 260, h === 3 || h === 6 ? 0.42 : 0.24, 0.1);
      if (sub === 0 && beat % 2) clap(t, 0.42);
      if (sub === 0) bass(t, root, spb * 0.5, 0.36);
      if (!brk) pluck(w, root + 36 + [0, 0, 7, 0, 5, 0, QUAL[q][1], 0][h], 0.08, big ? 0.075 : 0.05, 'sawtooth');
      if (s % 16 === 0) chord(t, root, 'm7' === q ? 'm' : q, spb * 3, 'sawtooth', 0.024, 1200);
      if (note) lead(t, note, 0.22, 0.07);
      if (big && s % 16 === 14) hey(t, 0.13);
    },
    polka({ s, t, beat, sub, root, q, big, brk, note }) {
      if (sub === 0) { if (!(brk && beat % 2)) kick(t, 0.85); bass(t, root + (beat % 2 ? 7 : 0), s16 * 1.8, 0.44); }
      if (sub === 2) { snare(t, 0.24); QUAL[q].slice(0, 3).forEach((iv) => lead(t, root + 24 + iv, 0.09, 0.022)); }
      hat(t, false, sub === 2 ? 0.1 : 0.04);
      if (sub === 0 && beat % 2) clap(t, 0.25);
      if (big && s % 2 === 0) pluck(t, root + 36 + QUAL[q][(s >> 1) % 3], 0.07, 0.04, 'square');
      if (note) lead(t, note, 0.22, 0.07);
      if (big && s === 30) hey(t, 0.12);
    },
    tango({ s, t, beat, sub, root, q, big, brk, pre, odd, note }) {
      const h = s % 16;
      if (sub === 0) { kick(t, beat % 4 === 0 ? 0.9 : 0.55); chord(t, root, q, 0.13, 'sawtooth', beat % 4 === 0 ? 0.11 : 0.075, 2200); }
      if (sub === 0 && beat % 2) snap(t, 0.3);
      if ([0, 6, 8, 12].includes(h)) bass(t, root + (h === 8 ? 7 : 0), s16 * 1.8, 0.42);
      if (h >= 13 && !brk) snare(t, 0.1 + (h - 13) * 0.07);
      roll(pre && odd, s, t);
      if (big && [3, 6, 11].includes(h)) lead(t, root + 24 + QUAL[q][h % 3], 0.12, 0.04);
      if (big && h === 0) chord(t, root + 12, q, spb * 3, 'sawtooth', 0.02, 2600);
      if (note) wail(t, note, 0.34, 0.14);
    },
  };
}
