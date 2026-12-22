// Discard pile and card backs on the table, with real taps at two sizes. node table-test.js [page]; exit 1 on failure.
const { chromium } = require('playwright'), path = require('path'), URL = process.argv[2] || 'file://' + path.join(__dirname, 'twin-thrones.html'), bad = [];
async function run(b, W, H) {
  const c = await b.newContext({ viewport: { width: W, height: H }, isMobile: W < 700, hasTouch: true }), p = await c.newPage(), say = m => bad.push(W + ': ' + m); p.on('pageerror', e => say(e.message)); await p.goto(URL); await p.waitForTimeout(300);
  const tap = s => p.locator(s).first().tap(), on = s => p.locator(s).first().isVisible();
  for (const age of [1, 2, 3]) {
    await p.evaluate(a => { window.AIDELAY = 0; TT_TEST.newGame('cpu', 5); TT_TEST.toPlay(0); const U = TT_TEST.U, G = U.G; G.pyr = []; const L = TT.LAYOUT[a], ids = G.decks[a]; G.age = a; let n = 0; L.forEach((row, r) => row.xs.forEach(x => { G.pyr.push({ i: n, r, x, id: ids[n], up: row.up, taken: 0 }); n++; })); G.discard = []; G.turn = 0; TT_UI.render(); }, age);
    await p.waitForTimeout(120);
    if (!await on('#discp')) { say('age ' + age + ': no pile on the table'); continue; }
    const hit = await p.evaluate(() => { const r = document.getElementById('discp').getBoundingClientRect(), P = document.getElementById('pyr').getBoundingClientRect(); return r.width < 40 || r.height < 40 || r.left < P.left || r.bottom > P.bottom || [...document.querySelectorAll('#pyr .card, #bankp, #bonusp')].some(e => { const q = e.getBoundingClientRect(); return q.width && r.left < q.right - 1 && r.right > q.left + 1 && r.top < q.bottom - 1 && r.bottom > q.top + 1; }); });
    if (hit) say('age ' + age + ': the pile is too small or lies on something');
    await tap('#discp'); if (!/No cards thrown away/.test(await p.locator('#peek').innerText())) say('empty pile says nothing'); await tap('[data-peekx]');
    if (age === 3) { const g = await p.evaluate(() => TT_TEST.U.G.pyr.filter(c => !c.up).map(c => [TT.BYID[c.id].col === 'purple', document.getElementById('c' + c.i).classList.contains('b-guild'), (document.getElementById('c' + c.i).getAttribute('aria-label') || '')])); if (!g.some(x => x[0]) || g.some(x => x[0] !== x[1] || x[0] !== /guild/.test(x[2]))) say('guild backs: ' + JSON.stringify(g)); }
  }
  await p.evaluate(() => { localStorage.setItem('tt_boxes', '{"x3":1}'); TT_TEST.newGame('cpu', 5); const G = TT_TEST.U.G; G.phase = 'play'; G.age = 3; G.gods.up = 1; G.pend = []; G.pyr = []; let n = 0; TT.LAYOUT[3].forEach((row, r) => row.xs.forEach(x => { G.pyr.push({ i: n, r, x, id: G.decks[3][n], up: row.up, taken: 0 }); n++; })); G.pyr[2].id = 's-war'; G.pyr[3].id = 'a3-palace'; G.turn = 0; TT_UI.render(); }); await p.waitForTimeout(100);
  if (await p.evaluate(() => !document.getElementById('c2').classList.contains('b-shrine') || document.getElementById('c3').classList.contains('b-shrine'))) say('great shrine back'); await p.evaluate(() => { localStorage.setItem('tt_boxes', '{"x6":1}'); TT_TEST.newGame('cpu', 5); TT_TEST.toPlay(0); }); await p.waitForTimeout(100);
  if (await p.evaluate(() => { const D = TT_TEST.U.G.pyr.filter(c => !c.up && !c.taken); return !D.some(c => TT.BYID[c.id].col === 'senate') || D.some(c => (TT.BYID[c.id].col === 'senate') !== document.getElementById('c' + c.i).classList.contains('b-senate')); })) say('speaker and plotter back'); await p.evaluate(() => localStorage.removeItem('tt_boxes'));
  await p.evaluate(() => { TT_TEST.newGame('cpu', 5); TT_TEST.toPlay(0); }); await p.waitForTimeout(100);
  const nm = await p.evaluate(() => { const c = TT_TEST.E.available(TT_TEST.U.G)[0]; return TT.BYID[c.id].nm; });
  await tap('#pyr .card.av'); await tap('#zoom [data-a=discard]'); await p.waitForTimeout(30);
  await p.evaluate(() => { TT_TEST.U.busy = true; }); await tap('#discp'); if (!(await p.locator('#discref').innerText()).replace(/\u00ad/g, '').includes(nm)) say('the sold card is not in the pile, or the pile is shut while the rival moves');   // any time
  await p.evaluate(() => { document.getElementById('peek').hidden = true; TT_TEST.U.busy = false; TT_UI.render(); }); await tap('header [aria-label="How to play"]');
  const T = await p.evaluate(() => GXR.pages().map(q => q.title + ' ' + JSON.stringify(q.blocks.map(b => b.filter(x => typeof x === 'string' || Array.isArray(x))))).join(' ').replace(/\[\[[^|\]]*\|([^\]]*)\]\]/g, '$1').replace(/<[^>]*>/g, '')), need = [/7 coins/, /Only 7 wonders/, /costs 2 coins, plus 1/, /2 coins, plus 1 for each yellow/, /lose 2 coins/, /mark 5/, /Reaching 9 steps/, /1 or 2 steps","2"/, /3 to 5","5"/, /6 to 8","10"/, /Six different symbols/, /1 point per 3 coins/, /more blue-card points/, /share the win/, /look through the thrown-away cards/, /extra turn earned on the last card of an age is lost/i, /four of the seven guilds/];
  need.forEach(r => { if (!r.test(T)) say('rules page lacks ' + r); });
  await p.evaluate(() => GXR.open('layouts')); const hs = await p.evaluate(() => [...document.querySelectorAll('#gxr .gxr-pic svg')].map(e => [e.querySelectorAll('rect').length, e.querySelectorAll('[fill="#2f405a"]').length]).join(';')); if (hs !== '20,8;20,8;20,8') say('age layouts ' + hs);
  const sy = await p.evaluate(() => ['symbols', 'symbols2'].map(id => { GXR.open(id); return document.querySelectorAll('#gxr .gxr-pic img').length; }).join()); if (sy !== '8,7') say('symbol pages ' + sy);
  await c.close();
}
(async () => { const b = await chromium.launch(); await Promise.all([[402, 724], [2048, 1146]].map(v => run(b, ...v).catch(e => bad.push(v[0] + ': ' + e.message.slice(0, 300))))); await b.close(); bad.forEach(x => console.log('FAIL ' + x)); console.log(bad.length ? 'FAIL table-test' : 'PASS table-test'); process.exit(bad.length ? 1 : 0); })();
