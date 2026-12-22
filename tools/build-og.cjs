// 產生分享預覽圖 og.jpg（1200×630）。先執行 npm start，再執行 node tools/build-og.cjs（需要 Playwright）
const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.goto(process.argv[2] || 'http://localhost:8080/');
  await page.evaluate(async () => {
    const { drawCoach } = await import('/js/figure.js');
    const { POSES, skeleton } = await import('/js/poses.js');
    const { SONGS } = await import('/js/songs.js');
    await document.fonts.load('100px "Dela Gothic One"');
    const W = 1200, H = 630, cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    cv.style.cssText = 'position:fixed;inset:0;z-index:99;width:1200px;height:630px';
    document.body.append(cv);
    const c = cv.getContext('2d'), look = (id) => SONGS.find((s) => s.id === id).look;
    const ink = '#3a0838';
    // 放射光背景
    c.fillStyle = '#ff5fa8'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#ff86bf';
    for (let i = 0; i < 14; i++) {
      const a = 0.1 + (i * Math.PI) / 7;
      c.beginPath(); c.moveTo(600, 400); c.lineTo(600 + Math.cos(a) * 1300, 400 + Math.sin(a) * 1300);
      c.lineTo(600 + Math.cos(a + 0.224) * 1300, 400 + Math.sin(a + 0.224) * 1300); c.fill();
    }
    // 發光地板
    const hy = 470, px = (u, k) => 600 + (u - 0.5) * W * (1.05 + k * 0.9), py = (k) => hy + (H - hy) * k ** 1.4;
    c.fillStyle = '#7a1fa8'; c.fillRect(0, hy, W, H);
    const tiles = ['#ffe14d', '#35e0d0', '#ff5fa8', '#9a4be0'];
    for (let y = 0; y < 3; y++) for (let x = 0; x < 12; x++) {
      const n = (x * 5 + y * 3) % 7; if (n > 3) continue;
      const [a, b, k0, k1] = [x / 12 + 0.003, (x + 1) / 12 - 0.003, y / 3, (y + 1) / 3];
      c.fillStyle = tiles[n];
      c.beginPath(); c.moveTo(px(a, k0), py(k0) + 2); c.lineTo(px(b, k0), py(k0) + 2); c.lineTo(px(b, k1), py(k1) - 2); c.lineTo(px(a, k1), py(k1) - 2); c.fill();
    }
    const dancer = (id, pose, x, y, s, lean = 0) => {
      c.fillStyle = '#2a064055'; c.beginPath(); c.ellipse(x, y, s * 0.3, s * 0.035, 0, 0, 7); c.fill();
      c.save(); c.translate(x, y); drawCoach(c, skeleton(POSES[pose].a, lean), s, look(id)); c.restore();
    };
    dancer('robot', 'up', 352, 535, 290);
    dancer('panda', 'vee', 872, 530, 272);
    dancer('bunnyhop', 'kneeR', 150, 596, 350, -0.05);
    dancer('lion', 'horse', 1052, 600, 355, 0.04);
    dancer('candy', 'starR', 600, 606, 400, 0.04);
    // 彩紙：避開標題
    let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 70; i++) {
      const x = rnd() * W, y = rnd() * 440, r = rnd() * 3, z = 7 + rnd() * 9, col = ['#ffe14d', '#35e0d0', '#ffffff', '#7c4dff'][i % 4];
      if (x > 170 && x < 1030 && y < 235) continue;
      if (y > 235) continue;
      c.save(); c.translate(x, y); c.rotate(r); c.fillStyle = col; c.fillRect(-z / 2, -z / 3, z, z * 0.66); c.restore();
    }
    // 標題
    c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
    c.font = '132px "Dela Gothic One"';
    c.strokeStyle = ink; c.lineWidth = 30; c.strokeText('跳舞 Live', 600, 142);
    c.fillStyle = '#ffe14d'; c.fillText('跳舞 Live', 600, 142);
  });
  await page.screenshot({ path: 'og.jpg', type: 'jpeg', quality: 88, clip: { x: 0, y: 0, width: 1200, height: 630 } });
  await browser.close();
})();
