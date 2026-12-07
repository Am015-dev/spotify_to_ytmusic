// Phone frame rate with the full board on the table view (tab2.js): chapter 9 (all 104 regions, every army), the board panned every frame
// for 4 s with live motion on (banners, torches, pulses). node tools/t2-fps.js [W=402] [H=874] -> {fps, worstMs}
const path = require('path'), { chromium } = (() => { try { return require('playwright'); } catch (e) { return require(path.join(__dirname, '..', '..', 'node_modules', 'playwright')); } })();
const W = +(process.argv[2] || 402), H = +(process.argv[3] || 874);
(async () => {
  const b = await chromium.launch({ executablePath: process.env.EXE || '/opt/pw-browsers/chromium' });
  const p = await (await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: W < 700, deviceScaleFactor: 1 })).newPage();
  await p.goto('file://' + path.join(__dirname, '..', 'gloamwar.html') + (process.env.Q || '')); await p.waitForTimeout(800);
  await p.evaluate(() => { var c = JSON.parse(JSON.stringify(CAMPAIGN.chapters.filter(x => x.id === 'c09')[0])), feats = CAMPX.featsUpTo(CAMPAIGN, 'c09'); startGame({ side: 'D', seed: 6, simple: true, mode: 'camp', deal: function (G) { CAMPX.deal(G, c, {}, null, feats); } }); });
  await p.waitForTimeout(2500);
  const r = await p.evaluate(() => new Promise(res => { const t0 = performance.now(); let n = 0, last = t0, worst = 0, tx0 = MV.tx;
    (function f(t) { n++; worst = Math.max(worst, t - last); last = t; MV.tx = tx0 + Math.sin((t - t0) / 400) * 40; MV.apply(); if (t - t0 < 4000) requestAnimationFrame(f); else res({ fps: +(n / ((t - t0) / 1000)).toFixed(1), worstMs: +worst.toFixed(1), regions: document.querySelectorAll('[id^=rg-]').length, armies: document.querySelectorAll('#dyn .tok').length, t2: document.body.classList.contains('t2') }); })(t0); }));
  console.log(JSON.stringify(r)); await b.close();
})();
