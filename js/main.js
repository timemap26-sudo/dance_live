import { POSES, matchPose, gradeOf, mirrorLandmarks, limbAngles } from './poses.js';
import { SONGS, GENRES } from './songs.js';
import { renderSong } from './synth.js';
import { buildChart, coachAngles, Scorer, LEVELS, INTRO_BEATS } from './chart.js';
import { loadTracker, openCamera, closeCamera, cameraLive, track, stats } from './tracker.js';
import { fakeLandmarks } from './bot.js';
import { Stage } from './stage.js';
import { placement, PLACE_TEXT } from './framing.js';

const $ = (id) => document.getElementById(id);
const body = document.body, video = $('video');
const stage = new Stage($('stage'));
const LATENCY = 0.1; // 影像由拍攝到分析完成的大約時間

const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('dance-live:' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('dance-live:' + k, JSON.stringify(v)); } catch { /* 私密瀏覽 */ } },
};
const opt = { song: 'candy', level: 'easy', players: '1', body: 'full', ...store.get('options', {}) };
const song = () => SONGS.find((s) => s.id === opt.song) ?? SONGS[0];
const nPlayers = () => +opt.players;
const upper = () => opt.body === 'upper';

// ---------- 首頁 ----------
const star = '<svg viewBox="0 0 24 24"><path d="m12 1.6 3.2 6.8 7.4 1-5.4 5.2 1.3 7.4L12 18.4 5.5 22l1.300-7.4L1.4 9.4l7.4-1z"/></svg>';
const stars = (n) => `<span class="stars" role="img" aria-label="${n} 粒星">${[1, 2, 3, 4, 5].map((i) => (i <= n ? star.replace('<svg', '<svg class="on"') : star)).join('')}</span>`;
const bestKey = (s, l) => `best:${s}:${l}`;

function renderHome() {
  $('genres').innerHTML = Object.entries({ all: `全部 ${SONGS.length}`, ...GENRES }).map(([k, n]) => `<button type="button" data-g="${k}" aria-pressed="${k === genre}">${n}</button>`).join('');
  $('list').innerHTML = SONGS.filter((s) => genre === 'all' || s.genre === genre).map((s) => {
    const b = +store.get(bestKey(s.id, opt.level), 0) || 0;
    return `<label style="--c:${s.look.bg};--co:${s.look.on}"><input type="radio" name="song" value="${s.id}"><span><b>${s.title}</b><small>${s.mood} <i>${s.bpm} 拍</i></small><em>${b ? `最高<br>${b}` : ''}</em></span></label>`;
  }).join('');
  for (const k of ['song', 'level', 'players', 'body']) {
    const e = document.querySelector(`input[name=${k}][value="${opt[k]}"]`);
    if (e) e.checked = true;
  }
  applyLook();
}
// 令已選的歌留在清單可見範圍
function revealSong() {
  const l = $('list'), e = l.querySelector(':checked')?.parentElement;
  if (e) l.scrollTop = e.offsetTop - (l.clientHeight - e.offsetHeight) / 2;
}
let genre = 'all';
$('random').addEventListener('click', () => {
  const pool = SONGS.filter((s) => (genre === 'all' || s.genre === genre) && s.id !== opt.song);
  opt.song = pool[Math.floor(Math.random() * pool.length)].id;
  store.set('options', opt);
  renderHome(); revealSong();
});
$('genres').addEventListener('click', (e) => {
  const g = e.target.dataset?.g;
  if (!g) return;
  genre = g; renderHome(); revealSong();
  $('genres').querySelector(`[data-g=${g}]`).focus({ preventScroll: true });
});
function applyLook() {
  const l = song().look;
  for (const [k, v] of [['bg', l.bg], ['on', l.on], ['ink', l.ink], ['tile', l.tile], ['accent', l.kind === 'hat' ? '#fff0b8' : l.accent]]) body.style.setProperty('--' + k, v);
  preview = buildChart(song(), 'normal');
}
let preview;
$('levels').insertAdjacentHTML('beforeend', Object.entries(LEVELS).map(([k, l]) => `<label title="${l.note}"><input type="radio" name="level" value="${k}"><span>${l.name}</span></label>`).join(''));
$('setup').addEventListener('change', (e) => {
  opt[e.target.name] = e.target.value;
  store.set('options', opt);
  if (e.target.name === 'level') { const y = $('list').scrollTop; renderHome(); $('list').scrollTop = y; } else applyLook();
});
$('setup').addEventListener('submit', (e) => { e.preventDefault(); begin(false); });
$('demo').addEventListener('click', () => begin(true));

// ---------- 狀態 ----------
let screen = 'home', phase = '', bot = false;
let ctx, source, sfx, startAt = 0, game = null, people = [], aspect = 4 / 3;
let run = 0; // 每次開局加一，令舊的非同步流程失效
const buffers = new Map();

function show(name) { screen = body.dataset.screen = name; }
function panel(title, text, buttons = [], loading = false) {
  body.dataset.panel = title ? 'on' : 'off';
  if (!title) return;
  $('ptitle').textContent = title; $('ptext').textContent = text;
  $('pload').hidden = !loading; if (loading) progress(0);
  $('pbtns').replaceChildren(...buttons.map(([label, fn, main]) => {
    const b = document.createElement('button');
    b.textContent = label; b.className = main ? 'go' : ''; b.onclick = fn;
    return b;
  }));
  $('pbtns').firstElementChild?.focus({ preventScroll: true });
}
const progress = (k) => { $('pload').firstElementChild.style.transform = `scaleX(${k})`; };
const tip = (text) => {
  if ($('tip').textContent === text) return;
  $('tip').replaceChildren(...(text ? [Object.assign(document.createElement('span'), { textContent: text })] : []));
};

function unlockAudio() {
  // 令聲音不受靜音模式影響（iPadOS 16.4 起）
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* 舊系統 */ }
  ctx ??= new (window.AudioContext || window.webkitAudioContext)();
  ctx.resume();
  sfx ??= ctx.createGain(); sfx.gain.value = 0.22; sfx.connect(ctx.destination);
}
function blip(freqs, len = 0.12) {
  freqs.forEach((f, i) => {
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + i * 0.05;
    o.type = 'triangle'; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(1, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(sfx); o.start(t); o.stop(t + len + 0.02);
  });
}

let lock;
async function keepAwake() { try { lock = await navigator.wakeLock?.request('screen'); } catch { /* 低電量模式 */ } }

const CAMERA_HELP = {
  NotAllowedError: ['未獲准使用鏡頭', '請在網址列的「大小」選單 › 網站設定 › 鏡頭，選「允許」，再按重試。'],
  NotFoundError: ['找不到鏡頭', '這部裝置沒有可用的鏡頭。'],
  NotReadableError: ['鏡頭正被其他 App 使用', '請關閉 FaceTime 或相機等 App，再按重試。'],
  NotSupportedError: ['這個瀏覽器開不到鏡頭', '請用 iPad 的 Safari，並經 https 網址開啟。'],
};

async function begin(asBot) {
  const id = ++run, stale = () => id !== run;
  bot = asBot;
  unlockAudio();
  keepAwake();
  stage.players = nPlayers(); stage.layout(); placeCamera();
  people = []; phase = 'load'; game = null;
  setupScores();
  show('game');
  tip('');
  const cancel = ['返回', goHome];
  panel('準備中', bot ? '正在製作音樂' : '請允許使用鏡頭', [cancel], true);
  if (!bot) {
    try { await openCamera(video); } catch (e) {
      if (stale()) return;
      console.warn(e);
      const [title, text] = CAMERA_HELP[e.name] ?? ['開不到鏡頭', '請重新整理頁面再試。'];
      panel(title, text, [['重試', () => begin(false), true], ['不用鏡頭，看示範', () => begin(true)], cancel]);
      return;
    }
    if (stale()) { if (screen === 'home') closeCamera(video); return; }
    body.dataset.cam = 'on';
    $('ptext').textContent = '第一次要下載約 10 MB，之後會快很多';
    try { await loadTracker(nPlayers(), (k) => !stale() && progress(k * 0.8)); } catch (e) {
      if (stale()) return;
      console.error(e);
      panel('載入失敗', '骨架偵測載入不到，請檢查網絡再試。', [['重試', () => begin(false), true], cancel]);
      return;
    }
    if (stale()) return;
    $('ptext').textContent = '正在製作音樂';
  } else { body.dataset.cam = 'off'; closeCamera(video); }

  const s = song();
  const chart = buildChart(s, opt.level);
  try {
    if (!buffers.has(s.id)) { buffers.clear(); buffers.set(s.id, await renderSong(s, chart.length + 1, (k) => !stale() && progress(bot ? k : 0.8 + k * 0.2))); }
  } catch (e) {
    if (stale()) return;
    console.error(e);
    panel('音樂製作失敗', '記憶體可能不足，請關閉其他分頁再試。', [['重試', () => begin(asBot), true], cancel]);
    return;
  }
  if (stale()) return;
  progress(1);
  panel('');
  game = {
    song: s, chart, holds: [0, 0], ok: [false, false],
    scorers: Array.from({ length: nPlayers() }, () => new Scorer(chart.notes)),
    results: {}, photos: [], edge: [],
  };
  if (bot) startSong(); else { phase = 'ready'; lastTick = 0; }
}

function startSong() {
  phase = 'play';
  tip(bot ? '示範模式：右邊是自動跳舞的骨架' : '');
  source = ctx.createBufferSource();
  source.buffer = buffers.get(game.song.id);
  source.connect(ctx.destination);
  startAt = ctx.currentTime + 0.15;
  source.start(startAt);
}
function stopSong() { try { source?.stop(); } catch { /* 未開始 */ } source?.disconnect(); source = null; }
const songTime = () => ctx.currentTime - startAt;

function pause() {
  if (screen !== 'game' || phase === 'load' || phase === 'paused' || !game) return;
  const was = phase;
  phase = 'paused';
  ctx.suspend();
  panel('暫停', `${game.song.title}，${LEVELS[opt.level].name}`, [
    ['繼續', async () => {
      try { await ctx.resume(); } catch { /* 下次點按再試 */ }
      if (!bot) { try { await openCamera(video); } catch { begin(false); return; } }
      panel(''); phase = was; lastTick = 0; keepAwake();
    }, true],
    ['由頭再跳', () => { stopSong(); begin(bot); }],
    ['選其他歌', goHome],
  ]);
}
$('pause').addEventListener('click', pause);
addEventListener('keydown', (e) => { if (e.key === 'Escape') pause(); });
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) return;
  if (screen === 'game') pause();
  else if (screen === 'result') goHome();
});

function goHome() {
  run++;
  stopSong(); panel(''); phase = ''; game = null; people = [];
  closeCamera(video); body.dataset.cam = 'off';
  lock?.release?.().catch(() => {}); lock = null;
  renderHome(); show('home'); revealSong();
}
$('back').addEventListener('click', goHome);
$('again').addEventListener('click', () => begin(bot));

// ---------- 分數 ----------
function setupScores() {
  const n = nPlayers();
  $('scores').className = n > 1 ? 'duo' : '';
  $('scores').innerHTML = Array.from({ length: n }, (_, i) => `<div>${n > 1 ? `<small>玩家 ${i + 1}</small>` : ''}<b>0</b>${stars(0)}</div>`).join('');
}
function updateScore(i) {
  const box = $('scores').children[i], s = game.scorers[i];
  box.querySelector('b').textContent = s.score;
  box.querySelector('.stars').outerHTML = stars(s.stars);
}

function snapshot(quality, gold, t) {
  if (bot || !cameraLive()) return;
  const slot = Math.min(3, Math.floor((t / game.chart.length) * 4));
  const value = quality + (gold ? 1 : 0);
  if ((game.photos[slot]?.value ?? 0) >= value) return;
  const c = game.photos[slot]?.canvas ?? document.createElement('canvas');
  const vw = video.videoWidth, vh = video.videoHeight, k = 640 / Math.max(vw, vh);
  c.width = Math.round(vw * k); c.height = Math.round(vh * k);
  const g = c.getContext('2d');
  g.translate(c.width, 0); g.scale(-k, k);
  g.drawImage(video, 0, 0);
  game.photos[slot] = { canvas: c, value };
}

function finish() {
  phase = 'result'; stopSong(); tip('');
  const n = game.scorers.length, top = Math.max(...game.scorers.map((s) => s.score));
  const key = bestKey(game.song.id, opt.level), old = +store.get(key, 0) || 0;
  const record = !bot && top > old;
  if (record) store.set(key, top);
  const [a, b] = game.scorers;
  const praise = ['熱身完成，再來一次！', '有感覺了！', '跳得不錯！', '好有節奏感！', '全場焦點！', '舞王誕生！'];
  $('rtitle').textContent = bot ? '示範完畢，輪到你！' : n > 1 ? (a.score === b.score ? '平手！' : `玩家 ${a.score > b.score ? 1 : 2} 勝出！`) : praise[a.stars];
  $('rows').innerHTML = game.scorers.map((s, i) => `<div class="row">${n > 1 ? `<h3>玩家 ${i + 1}</h3>` : ''}
    <div class="big">${s.score}${stars(s.stars)}${record && s.score === top ? '<em>新紀錄</em>' : ''}</div>
    <p><span>完美 ${s.counts.perfect}</span><span>好勁 ${s.counts.great}</span><span>可以 ${s.counts.ok}</span><span>錯過 ${s.counts.miss}</span><span>最長 ${s.maxCombo} 連擊</span></p></div>`).join('');
  $('photos').replaceChildren(...game.photos.filter(Boolean).map((p, i) => Object.assign(new Image(), { src: p.canvas.toDataURL('image/jpeg', 0.85), alt: `精彩時刻 ${i + 1}` })));
  game.holds = [0, 0];
  $('back').firstElementChild.style.transform = $('again').firstElementChild.style.transform = '';
  resultAt = performance.now();
  show('result');
}
let resultAt = 0;

// ---------- 免觸控手勢 ----------
const raised = (p, hand) => { // hand 0 = 畫面左手，1 = 右手
  const w = p.pts[15 + hand], s = p.pts[11 + hand];
  return w.y < p.pts[0].y - 0.02 && w.y < s.y;
};
const inFrame = (p) => {
  const need = upper() ? [0, 11, 12, 23, 24] : [0, 11, 12, 23, 24, 27, 28];
  return need.every((i) => p.pts[i].v > 0.5 && p.pts[i].y > -0.01 && p.pts[i].y < 1.01);
};

function tickReady(dt) {
  const n = nPlayers();
  let hint = '';
  const moves = [];
  for (let i = 0; i < n; i++) {
    const p = people[i], who = n > 1 ? `玩家 ${i + 1}：` : '';
    game.ok[i] = !!p && inFrame(p);
    const place = (moves[i] = p ? placement(p.pts, aspect, i, n, upper()) : '');
    // 舉手時雙手也要在畫面內，這樣開始後才不會出鏡
    const up = game.ok[i] && raised(p, 0) && raised(p, 1) && [15, 16].every((k) => p.pts[k].y > -0.02);
    game.holds[i] = Math.max(0, Math.min(1, game.holds[i] + (up ? dt / 0.9 : -dt * 2)));
    if (place) hint ||= who + PLACE_TEXT[place];
    if (!game.ok[i]) hint ||= !p ? `${who}站到鏡頭前面` : upper() ? `${who}調整 iPad，要看到頭和腰` : `${who}退後一點，要看到頭和腳`;
  }
  moves.forEach((d, i) => stage.drawMove(i, n, d, song().look));
  tip(!hint ? '舉高雙手開始' : game.ok.slice(0, n).every(Boolean) ? `${hint}，然後舉高雙手` : hint);
  if (game.holds.slice(0, n).every((h) => h >= 1)) { blip([660, 880, 1320]); game.holds = [0, 0]; startSong(); }
}
function tickResult(dt) {
  if (bot || performance.now() - resultAt < 2500) return;
  const ps = people.filter(Boolean);
  [['back', 0], ['again', 1]].forEach(([id, hand]) => {
    const on = ps.some((p) => raised(p, hand) && !raised(p, 1 - hand));
    const h = (game.holds[hand] = Math.max(0, Math.min(1, game.holds[hand] + (on ? dt / 1.4 : -dt * 2))));
    $(id).firstElementChild.style.transform = `scaleX(${h})`;
    $(id).toggleAttribute('data-held', h > 0.5);
  });
  if (game.holds[1] >= 1) begin(false); else if (game.holds[0] >= 1) goHome();
}

// ---------- 主迴圈 ----------
let lastTick = 0;
let inject = null; // 只供 ?debug 測試
function setAspect(a) { aspect = a; if (stage.setAspect(a)) placeCamera(); }
function sense(t) {
  if (inject) { people = inject(); return true; }
  if (bot) {
    setAspect(4 / 3);
    const a = coachAngles(game.chart.notes, POSES, t - LATENCY - 0.05, game.chart.spb);
    const make = (cx) => { const pts = mirrorLandmarks(fakeLandmarks(a, aspect, cx, Math.min(0.66, aspect * (nPlayers() > 1 ? 0.5 : 0.85))), aspect); return { pts, angles: limbAngles(pts), size: 0.4 }; };
    people = nPlayers() === 2 ? [make(0.26), make(0.74)] : [make(0.5)];
    return true;
  }
  if (!cameraLive()) return false;
  const got = track(video, nPlayers());
  if (got) { people = got; setAspect(video.videoWidth / video.videoHeight); }
  return !!got;
}

function tickPlay() {
  const { chart, scorers, song: s } = game, t = songTime();
  if (sense(t)) scorers.forEach((sc, i) => people[i] && sc.sample(t - LATENCY, (n) => matchPose(people[i].angles, POSES[n.pose], upper()).score));
  scorers.forEach((sc, i) => {
    for (const r of sc.settle(t - LATENCY, gradeOf)) {
      if (!i || (game.results[r.note.id]?.value ?? 0) < r.grade.value) game.results[r.note.id] = r.grade;
      stage.pop(i, scorers.length, r.grade, sc.combo, r.note.gold, s.look);
      updateScore(i);
      if (r.grade.key === 'perfect') { blip(r.note.gold ? [880, 1175, 1568, 2093] : [1175, 1568]); snapshot(r.quality, r.note.gold, t); }
    }
  });
  const moves = [];
  if (!bot) {
    const lost = people.length === 0 || people.some((p) => !p);
    game.gone = lost ? (game.gone ?? t) : null;
    // 快要出鏡超過 0.7 秒才提示，避免一個側步就彈出來
    const n = scorers.length;
    let text = '';
    for (let i = 0; i < n; i++) {
      const d = people[i] ? placement(people[i].pts, aspect, i, n, upper(), true) : '';
      if (!d) { game.edge[i] = null; continue; }
      game.edge[i] ??= t;
      if (t - game.edge[i] > 0.7) { moves.push([i, d]); text ||= (n > 1 ? `玩家 ${i + 1}：` : '') + PLACE_TEXT[d]; }
    }
    tip(lost && t - game.gone > 1.2 ? '看不到你，站回鏡頭前面' : text);
  } else if (t > 6) tip('');
  const beat = Math.max(0, t / chart.spb);
  const target = chart.notes[Math.min(chart.notes.length - 1, scorers[0].next)];
  const goal = target && target.t - t < 0.6 ? POSES[target.pose] : null;
  stage.drawStage(stage.coach, s.look, coachAngles(chart.notes, POSES, t, chart.spb), beat);
  if (bot) { stage.c.fillStyle = s.look.ink; const r = stage.view; stage.c.fillRect(r.x, r.y, r.w, r.h); }
  people.forEach((p, i) => stage.drawPlayer(i, p, aspect, goal, s.look, upper()));
  if (scorers.length === 2) { const r = stage.view; stage.c.fillStyle = '#ffffff'; stage.c.fillRect(r.x + r.w / 2 - 2, r.y, 4, r.h); }
  moves.forEach(([i, d]) => stage.drawMove(i, scorers.length, d, s.look));
  stage.drawLane(chart, t, s.look, game.results);
  const left = INTRO_BEATS - beat;
  if (left > 0 && left <= 4) stage.count(left <= 1 ? '跳！' : Math.ceil(left) - 1, 1 - (left % 1 || 1), s.look);
  stage.drawFx();
  $('bar').firstElementChild.style.transform = `scaleX(${Math.min(1, Math.max(0, t / chart.length))})`;
  if (t >= chart.length) finish();
}

function frame(now) {
  requestAnimationFrame(frame);
  const dt = lastTick ? Math.min(0.1, (now - lastTick) / 1000) : 0;
  lastTick = now;
  if (phase === 'paused' || (screen === 'game' && phase === 'load')) {
    if (phase === 'load') { stage.begin(); idle(now, stage.coach); }
    return;
  }
  stage.begin();
  if (screen === 'home') {
    const land = stage.W > stage.H;
    idle(now, { x: 0, y: 0, w: stage.W, h: stage.H }, land);
  } else if (phase === 'ready') {
    sense(0);
    idle(now, stage.coach);
    people.forEach((p, i) => stage.drawPlayer(i, p, aspect, null, song().look, upper()));
    stage.drawGuide(nPlayers(), game.ok, upper(), game.holds, song().look);
    stage.drawLane(game.chart, 0, song().look);
    tickReady(dt);
  } else if (phase === 'play') tickPlay();
  else if (phase === 'result') {
    sense(0);
    idle(now, { x: 0, y: 0, w: stage.W, h: stage.H }, stage.W > stage.H, true);
    tickResult(dt);
  }
}
// 首頁與等待時的教練：循環跳預覽舞步
function idle(now, r, split = null, left = false) {
  const loop = 64 * preview.spb;
  const t = (INTRO_BEATS * preview.spb) + ((now / 1000) % loop);
  const a = coachAngles(preview.notes, POSES, t, preview.spb);
  if (split === null) return stage.drawStage(r, song().look, a, t / preview.spb);
  stage.drawHero(r, song().look, a, t / preview.spb, split, left, screen === 'home' ? $('home').scrollTop : 0);
}

const root = document.documentElement;
function placeCamera() {
  const r = stage.cam, v = stage.view;
  Object.assign(video.style, { left: v.x + 'px', top: v.y + 'px', width: v.w + 'px', height: v.h + 'px' });
  for (const [k, v] of Object.entries({ cx: r.x, cy: r.y, cw: r.w, ch: r.h })) root.style.setProperty('--' + k, v + 'px');
}
addEventListener('resize', () => { stage.resize(); placeCamera(); });
video.addEventListener('resize', () => video.videoWidth && setAspect(video.videoWidth / video.videoHeight));

if (new URLSearchParams(location.search).has('debug')) {
  const e = document.body.appendChild(document.createElement('pre'));
  e.style.cssText = 'position:fixed;left:8px;bottom:0;z-index:9;color:#fff;font-size:13px;pointer-events:none';
  setInterval(() => { e.textContent = `偵測 ${stats.ms.toFixed(1)} ms，${stats.fps.toFixed(1)} fps，${video.videoWidth}×${video.videoHeight}`; }, 500);
  window.danceLive = { stage, stats, get people() { return people; }, get game() { return game; }, get phase() { return phase; }, songTime, buffers, startSong, set inject(f) { inject = f; }, seek(t) { startAt = ctx.currentTime - t; } };
}
body.dataset.cam = 'off';
renderHome(); revealSong(); placeCamera();
document.fonts?.load('40px "Dela Gothic One"', '跳');
requestAnimationFrame(frame);
