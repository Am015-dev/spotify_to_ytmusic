// The switch of The Glassworks by real taps, written by somebody who did not build it: 402x724 and 2048x1085. Needs the built page. node test/extras-check-ui.js [picture folder]; exit 1 on failure.
const { chromium } = require('playwright'), path = require('path'), URL = process.env.PAGE || 'file://' + path.join(__dirname, '..', 'onyx-atelier.html'), SHOT = process.argv[2], bad = [], WORD = /glass|workshop|patron deck|of 12 patrons/i;
async function run(b, W, H) {
  const say = m => bad.push(W + ': ' + m), c = await b.newContext({ viewport: { width: W, height: H }, isMobile: W < 1000, hasTouch: true }), p = await c.newPage(); p.on('pageerror', e => say('page error ' + e.message)); await p.addInitScript(() => { window.AIDELAY = 0; }); await p.goto(URL);
  const tap = async s => { await p.locator(s).first().tap({ timeout: 5000 }); await p.waitForTimeout(150); }, pic = n => SHOT && p.screenshot({ path: `${SHOT}/oa-${W}-${n}.png` }), on = () => p.locator('[data-t=glass]').getAttribute('aria-pressed');
  await pic('title'); if (await on() !== 'true') say('not on at the first visit'); const r = await p.locator('[data-t=glass]').boundingBox(); if (r.y < 0 || r.y + r.height > H || r.height < 40) say('the switch is not on the title screen');
  await tap('[data-t=glass]'); if (await on() !== 'false') say('does not switch off'); await p.reload(); if (await on() !== 'false') say('off is forgotten'); await tap('[data-t=glass]'); await p.reload(); if (await on() !== 'true') say('on is forgotten');
  for (const x of [false, true]) {
    if ((await on() === 'true') !== x) await tap('[data-t=glass]'); await tap('[data-t=play]'); await p.waitForTimeout(700);
    const game = () => p.evaluate(() => !!OA_TEST.U.G.x2); if (await game() !== x) say('the game did not follow the switch ' + x); await pic('table-' + (x ? 'on' : 'off'));
    const words = async () => ({ table: await p.evaluate(() => document.querySelector('#app').innerText), book: await p.evaluate(() => JSON.stringify(GXR.pages())) }), w = await words(); for (const k in w) if (WORD.test(w[k]) !== x && !(k === 'table' && x)) say(k + (x ? ' forgets the glass' : ' speaks of glass: ' + (WORD.exec(w[k]) || [''])[0]));
    // the hint, then the running game after the switch is turned round and the page is loaded again
    const h = await p.evaluate(() => { const s = OA_TEST.AI.pick(OA_TEST.U.G, 'normal'); return s.length; }); if (!h) say('no hint');
    await p.evaluate(() => OA_TEST.showTitle()); await tap('[data-t=glass]'); await p.reload(); await tap('[data-t=cont]'); if (await game() !== x) say('the running game changed its box'); if (WORD.test((await words()).book) !== x) say('the book of the running game follows the switch, not the game');
    const over = await p.evaluate(() => { const U = OA_TEST.U, G = U.G; let k = 0; while (!G.over && k++ < 900) { const M = OA_TEST.E.validMoves(G); OA_TEST.E.performMove(G, M[Math.floor(Math.random() * M.length)]); } OA_TEST.render(); OA_TEST.result(); return !!G.over; }); await p.waitForTimeout(500); const res = await p.evaluate(() => [...document.querySelectorAll('.modal,#sheet')].map(e => e.innerText).join(' ')); if (over && !res) say('no result sheet'); if (!x && WORD.test(res)) say('result speaks of glass'); await pic('result-' + (x ? 'on' : 'off'));
    await p.evaluate(() => { localStorage.removeItem('oa_save'); }); await p.goto(URL);
  }
  await c.close();
}
(async () => { const b = await chromium.launch(); await Promise.all([[402, 724], [2048, 1085]].map(v => run(b, ...v).catch(e => bad.push(v[0] + ': ' + e.message.slice(0, 300))))); await b.close(); bad.forEach(m => console.log('FAIL ' + m)); console.log((bad.length ? 'FAIL' : 'PASS') + ' extras-check-ui'); process.exit(bad.length ? 1 : 0); })();
