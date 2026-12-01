// The ONLY browser test: phone 402x874 with safe-area insets 62/34, the game loads, a game starts, one move by tap (a 1-gem take or the
// hint button's ringed gems + Take), 0 page errors. Shot in /tmp/onyx-smoke.png. Overlaps: games-src/scripts/overlap.js.
// node test/smoke.js [url]
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const URL = process.argv[2] || 'file://' + path.join(__dirname, '..', 'onyx-atelier.html');
(async () => {
  const b = await chromium.launch({ executablePath: fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined });
  const c = await b.newContext({ viewport: { width: 402, height: 874 }, hasTouch: true, isMobile: true }), p = await c.newPage(), errs = [];
  await (await c.newCDPSession(p)).send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 62, bottom: 34, left: 0, right: 0 } });
  p.on('pageerror', e => errs.push(String(e)));
  await p.goto(URL); await p.evaluate(() => { localStorage.clear(); window.AIDELAY = 0; });
  await p.tap('#title [data-t="play"]'); await p.waitForTimeout(600);
  await p.waitForFunction(() => OA_TEST.U.G && OA_TEST.U.G.turn === 0 && !OA_TEST.U.busy, null, { timeout: 15000 });
  if (await p.locator('#coach [aria-label="Close the guide"]').count()) { await p.tap('#coach [aria-label="Close the guide"]'); await p.waitForTimeout(400); }   // first run opens the guide
  await p.tap('#hintbtn'); await p.waitForTimeout(300);
  const say = await p.textContent('#status');
  const cell = await p.evaluate(() => OA_TEST.E.validMoves(OA_TEST.U.G).find(m => m.t === 'take' && m.cells.length === 1).cells[0]);
  const n0 = await p.evaluate(() => OA_TEST.U.G.n);
  await p.evaluate(() => { OA_TEST.U.sel = []; OA_TEST.render(); });
  await p.tap(`.cell[data-cell="${cell}"]`); await p.tap('#takebtn');
  await p.waitForFunction(n => OA_TEST.U.G.n > n, n0, { timeout: 15000 });
  const mine = await p.evaluate(() => OA_TEST.U.G.log.filter(l => /^0 take/.test(l)).length);
  await p.screenshot({ path: '/tmp/onyx-smoke.png' });
  console.log(`smoke: hint said "${say}"; tapped gem ${cell} + Take -> my takes in log ${mine}; page errors ${errs.length}`, errs.slice(0, 2));
  await b.close(); process.exit(mine === 1 && !errs.length ? 0 : 1);
})();
