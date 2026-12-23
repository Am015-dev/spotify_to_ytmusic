// Pictures of the journey: node journey-shots.js <dir> [2048x1146,402x724]: map at the start, half way and at the end, a stop card, a scene, a result.
// Every line of the story: node ../scripts/story-scenes.js meadowfold.html <dir>
const { chromium } = require('playwright'), path = require('path'), OUT = process.argv[2];
(async () => { const b = await chromium.launch(require('fs').existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {}); let bad = 0;
  await Promise.all((process.argv[3] || '2048x1146,402x724').split(',').map(async z => { const [W, H] = z.split('x').map(Number), t = W < 600, c = await b.newContext({ viewport: { width: W, height: H }, hasTouch: t, isMobile: t }), p = await c.newPage();
    p.on('pageerror', e => { bad++; console.log(z, 'ERR', e.message); }); p.on('console', m => { if (m.type() === 'error') { bad++; console.log(z, m.text()); } });
    await p.goto('file://' + path.join(__dirname, 'meadowfold.html')); await p.waitForTimeout(300); const shot = async n => { await p.waitForTimeout(250); await p.screenshot({ path: path.join(OUT, n + '-' + W + '.png') }); };
      const at = n => p.evaluate(n => { const o = {}; JOURNEY.STOPS.slice(0, n).forEach((s, i) => o[s.id] = { f: 1 + i % 3, p: 80 }); JY.set({ best: o }); JY.map(); }, n);
      for (const n of [0, 9, 20]) { await at(n); await shot('map' + n); } await at(9); await p.evaluate(() => JY.card(9)); await shot('card');
      await p.evaluate(() => { JY.start(9); UI.fast = true; ANIM = false; while (!G.over) for (const m of AI.plan(E.seat().ai || 'hard')) if (!G.over) E.apply(m); UI.fast = false; showResults(); }); await p.waitForTimeout(700); await shot('scene'); await p.click('.gxs-skip'); await shot('result');
    await c.close(); })); await b.close(); console.log(bad ? 'FAIL ' + bad : 'PASS'); process.exit(bad ? 1 : 0); })();
