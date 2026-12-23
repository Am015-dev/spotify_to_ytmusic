// The Glassworks is on from the first visit; the switch, the rules book and the first lines follow it. Needs the built page.
// NODE_PATH=$(npm root -g) node test/extras-ui.js [outdir]
const pw = require('playwright'), path = require('path'), OUT = process.argv[2]; let bad = 0; const ok = (c, m) => { console.log(c ? 'ok' : 'FAIL', m); if (!c) bad++; };
(async () => {
  const b = await pw.chromium.launch(), url = 'file://' + path.join(__dirname, '..', 'onyx-atelier.html');
  for (const [w, h] of [[402, 724], [724, 402], [375, 553], [2048, 1085]]) {
    const ph = w < 1000, c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: ph, isMobile: ph }), p = await c.newPage(), errs = [], z = w + 'x' + h; p.on('pageerror', e => errs.push(e.message));
    const tap = s => ph ? p.locator(s).first().tap({ timeout: 4000 }) : p.locator(s).first().click({ timeout: 4000 }), shot = n => OUT && p.screenshot({ path: `${OUT}/${z}-${n}.png` }), t = s => p.locator(s).first().textContent();
    const fits = () => p.evaluate(() => [...document.querySelectorAll('#title button,#title h1')].filter(e => { const r = e.getBoundingClientRect(); return r.top < 0 || r.left < 0 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || e.scrollWidth > e.clientWidth + 1; }).map(e => e.textContent));
    const glassPages = () => p.evaluate(() => GXR.pages().filter(x => /glass/i.test(x.id + x.title) || /glass|workshop|29/i.test(JSON.stringify(x.blocks))).length);
    await p.addInitScript(() => { window.AIDELAY = 0; }); await p.goto(url); await p.evaluate(() => localStorage.setItem('oa_glass', '0')); await p.reload(); await p.waitForTimeout(300);
    ok(/With 1 extra: The Glassworks/.test(await t('[data-t=play]')), z + ' first visit, old choice "off" stored: on, and Play says it'); ok(!(await fits()).length, z + ' title fits ' + await fits()); await shot('title-first');
    ok(await glassPages() >= 14, z + ' rules on the title speak of it ' + await glassPages());
    await tap('[data-t=glass]'); ok(/Base box only/.test(await t('[data-t=play]')), z + ' one tap: base box only'); ok(await glassPages() === 0, z + ' rules: not a word of glass'); await p.reload(); ok(/Base box only/.test(await t('[data-t=play]')), z + ' the choice is remembered');
    await tap('[data-t=play]'); await p.waitForTimeout(200); ok(await p.evaluate(() => !OA_TEST.U.G.x2 && !/glass|workshop/i.test(document.querySelector('#app').textContent.replace(/Onyx/g, ''))), z + ' base game: no glass on the table');
    await p.evaluate(() => OA_TEST.showTitle()); await tap('[data-t=glass]'); ok(!(await fits()).length, z + ' title with a saved game fits ' + await fits()); await shot('title-saved');
    await tap('[data-t=cont]'); ok(await p.evaluate(() => !OA_TEST.U.G.x2), z + ' the running game stays as it was'); ok(await glassPages() === 0, z + ' and so do its rules'); await p.evaluate(() => OA_TEST.showTitle());
    await tap('[data-t=play]'); await p.waitForTimeout(300); ok(await p.evaluate(() => OA_TEST.U.G.x2 && !document.querySelector('.modal')), z + ' next game has it, no window over the first move');
    await p.evaluate(() => { OA_TEST.newGame('easy', 5, 0, true); const G = OA_TEST.U.G, k = G.board.indexOf('v'); const g = k >= 0 ? k : 0; if (k < 0) { const i = G.bag.indexOf('v'); G.bag[i] = G.board[0]; G.board[0] = 'v'; } window.GC = g; OA_TEST.render(); });
    await tap(`#board [data-cell="${await p.evaluate(() => GC)}"]`); const l1 = await t('#recap'); ok(/^Glass buys workshop cards/.test(l1) && l1.split(' ').length <= 12, z + ' first glass: ' + l1); await shot('glass-line'); await tap('#logbtn'); ok(await t('#gxr h2') === 'The Glassworks', z + ' a tap on the line opens the page'); await p.keyboard.press('Escape');
    await tap('#takebtn'); await p.waitForFunction(() => { const U = OA_TEST.U; return U.G.turn === 0 && !U.busy && U.G.n > 0; }); await p.waitForTimeout(200); const l2 = await p.evaluate(() => OA_TEST.U.G.pend ? 'pend' : document.querySelector('#recap').textContent); ok(/^Your glass buys|pend/.test(l2), z + ' next turn: ' + l2); await shot('table');
    await p.evaluate(() => { OA_TEST.newGame('easy', 5, 0, true); const G = OA_TEST.U.G; if (!G.board.includes('v')) { const i = G.bag.indexOf('v'); G.bag[i] = G.board[0]; G.board[0] = 'v'; } window.GC = G.board.indexOf('v'); OA_TEST.render(); }); await tap(`#board [data-cell="${await p.evaluate(() => GC)}"]`); ok(!/^Glass buys/.test(await t('#recap')), z + ' said once');
    await p.evaluate(() => GXR.open('box')); await p.waitForTimeout(200); await shot('rules'); ok(!errs.length, z + ' no page errors ' + errs); await c.close();
  }
  await b.close(); console.log(bad ? 'FAIL ' + bad : 'PASS'); process.exit(bad ? 1 : 0);
})();
