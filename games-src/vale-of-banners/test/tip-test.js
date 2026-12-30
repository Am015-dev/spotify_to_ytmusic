// One state built by hand, no game played: the Pedlar's road tip must not ask for a sale that no die (with workers) can make, and must show when one can.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), assert = require('assert');
const html = fs.readFileSync(path.join(__dirname, '..', 'vale-of-banners.html'));
(async () => {
  const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 402, height: 874 }, hasTouch: true, isMobile: true });
  await c.route('**/*', r => r.request().url() === 'http://vob.test/' ? r.fulfill({ contentType: 'text/html', body: html }) : r.abort());
  const p = await c.newPage(), say = async far => { await p.goto('http://vob.test/'); await p.evaluate(() => localStorage.clear()); await p.reload();
    await p.evaluate(far => { UI.fast = true; startGame({ n: 2, ai: 'normal', seed: 4, box: { x8: 1 } }); const P = G.P[0]; G.order = [0, 1]; G.ti = 0; P.road = [1, 5, 0, 2, 3]; P.workers = 1; const n = VB.roadNext(P)[0].num, d = far ? (n + 2) % 6 + 1 : n; P.goods = { [n]: 2 }; P.dice = [d, d]; P.used = [false, false]; UI.fast = false; render(); }, far);
    await p.waitForTimeout(300); return p.textContent('#say'); };
  const no = await say(true), yes = await say(false); await b.close();
  assert(!/sell /i.test(no), 'no die can sell, the line still says: ' + no);
  assert(/road waits/.test(yes), 'a die can sell, no tip: ' + yes);
  console.log('tip-test ok');
})().catch(e => { console.log(e.message); process.exit(1); });
