// One card, one face: table, flight, city, at 402x724 and 2048x1085. NODE_PATH=/opt/node-tools/node_modules node face-test.js   [page]   (exit 1 on a problem; the names need the page of build-all.py, which carries the font)
const { chromium } = require('playwright'), path = require('path'), URL = 'file://' + path.resolve(process.argv[2] || path.join(__dirname, 'twin-thrones.html')), probs = []; let cards = 0;
async function run(b, [W, H]) {
  const p = await (await b.newContext({ viewport: { width: W, height: H }, isMobile: W < 700, hasTouch: true })).newPage(), min = W < 700 ? 14 : 16; p.on('pageerror', e => probs.push(W + ' ' + e.message));
  await p.addInitScript(() => localStorage.setItem('tt_extras', '{}')); await p.goto(URL); await p.waitForTimeout(400); await p.evaluate(() => { window.AIDELAY = 10; });
  const states = [['stage 1', () => TT_TEST.first(1, 5)], ['stage 2', () => TT_TEST.first(2, 5)], ['stage 3', () => TT_TEST.first(3, 5)], ['age I', () => { TT_TEST.newGame('cpu', 5); TT_TEST.toPlay(9); }], ['age II', () => { TT_TEST.newGame('cpu', 5); TT_TEST.toPlay(30); }], ['age III', () => { TT_TEST.newGame('cpu', 5); TT_TEST.toPlay(50); }]];
  for (const [name, set] of states) {
    await p.evaluate(set); await p.waitForTimeout(120);
    const r = await p.evaluate(min => { const out = [], box = e => e.getBoundingClientRect(), hit = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1.5 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1.5; let n = 0;
      document.querySelectorAll('#pyr .card:not(.down):not(.taken)').forEach(e => { n++; const c = box(e), q = s => e.querySelector(s), nm = q('.nm'), t = e.getAttribute('aria-label').split(':')[0], open = e.classList.contains('av');
        if (parseFloat(getComputedStyle(nm).fontSize) < min) out.push(t + ' name too small'); if (nm.scrollHeight > nm.clientHeight + 3 || nm.scrollWidth > nm.clientWidth + 2) out.push(t + ' name cut');
        const parts = ['.ef', '.mat', '.pr'].map(q).filter(x => x && x.offsetWidth); if (!q('.pr')) out.push(t + ' has no price');
        parts.forEach(x => { const r = box(x); if (r.left < c.left - 1 || r.right > c.right + 1 || r.bottom > c.bottom + 1) out.push(t + ' ' + x.className + ' leaves the card'); if (r.width > c.width * 0.85) out.push(t + ' ' + x.className + ' is a strip'); });
        if (open) parts.forEach((x, i) => parts.slice(i + 1).forEach(y => { if (hit(box(x), box(y))) out.push(t + ' ' + x.className + ' on ' + y.className); })); });
      return { n, out }; }, min);
    cards += r.n; if (!r.n) probs.push(W + ' ' + name + ': no card on the table'); r.out.forEach(x => probs.push(W + ' ' + name + ': ' + x));
  }
  // in flight and in the city: the same face as on the table
  await p.evaluate(() => { TT_TEST.first(1, 5); window.AIDELAY = 400; window.GH = []; new MutationObserver(l => l.forEach(m => m.addedNodes.forEach(x => { if (x.classList && x.classList.contains('ghost') && x.classList.contains('face')) GH.push(x.innerHTML.replace(/ style="[^"]*"/g, '').replace(/ (cover|contain)\b/g, '')); }))).observe(document.body, { childList: true }); });
  const strip = s => s.replace(/ style="[^"]*"/g, '').replace(/ (cover|contain)\b/g, '').replace(/<i class="bv".*?<\/i>/, '');
  await p.waitForTimeout(200); const table = strip(await p.evaluate(() => document.querySelector('#pyr .card.av:is(.p-free,.p-pay)').innerHTML)); await p.locator('#pyr .card.av:is(.p-free,.p-pay)').first().tap({ position: { x: 20, y: 12 } }); await p.locator('#zoom [data-a=build]').tap(); await p.waitForTimeout(500);
  const fly = await p.evaluate(() => GH.slice()); if (fly[0] !== table) probs.push(W + ' the flying card is not the table card'); await p.waitForFunction(() => GH.length > 1 && TT_UI.canAct(), null, { timeout: 25000 });
  const city = await p.evaluate(() => [0, 1].map(q => ({ ids: [...document.querySelectorAll('#s' + q + ' .cc:not([data-col=token])')].map(e => e.dataset.id).sort().join(), G: TT_UI.U.G.players[q].cards.slice().sort().join(), last: (e => e && e.innerHTML)(document.querySelector('#s' + q + ' [data-id="' + TT_UI.U.G.players[q].cards.slice(-1)[0] + '"] .card')) })));
  city.forEach((c, q) => { if (!c.G || c.ids !== c.G) probs.push(W + ' city ' + q + ' does not show every card: ' + c.ids + ' / ' + c.G); }); if (strip(city[0].last) !== table) probs.push(W + ' the card in my city is not the table card');
  await p.context().close();
}
(async () => { const b = await chromium.launch(); await Promise.all([[402, 724], [375, 667], [2048, 1085], [1366, 768]].map(v => run(b, v).catch(e => probs.push(v[0] + ' ' + e.message.slice(0, 200))))); await b.close();
  if (cards < 40) probs.push('only ' + cards + ' cards seen'); probs.forEach(x => console.log('FAIL', x)); console.log(cards + ' cards; ' + (probs.length ? 'FAIL ' + probs.length : 'PASS face-test')); process.exit(probs.length ? 1 : 0); })();
