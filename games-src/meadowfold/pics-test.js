// The second pictures (Settings) by taps at two sizes: two cards get another drawing, nothing else changes. node pics-test.js [folder for pictures]   (build first; GX_URL = a server with the build)
const { chromium } = require('playwright'), gx = require('../scripts/gx-serve.js'), OUT = process.argv[2];
let bad = 0; const ok = (c, t) => { if (!c) bad++; console.log((c ? 'ok   ' : 'FAIL ') + t); };
(async () => {
  const url = await gx.url('meadowfold'), b = await chromium.launch();
  await Promise.all([[402, 724], [2048, 1085]].map(async ([w, h]) => {
    const ph = w < 600, tag = w + 'x' + h, p = await (await b.newContext({ viewport: { width: w, height: h }, hasTouch: ph, isMobile: ph })).newPage(), errs = []; p.setDefaultTimeout(6000); p.on('pageerror', e => errs.push(e.message));
    const table = () => p.evaluate(() => { G.row[0] = 13; G.row[1] = 1; render(); return G.row.map(i => cardHTML(i)); }), rules = () => p.evaluate(() => JSON.stringify([MF.CARDS, MF.SPIRITS].map(l => l.map(c => Object.assign({}, c, { an: 0 })))));
    try {
      await p.goto(url); await p.waitForTimeout(700); await p.evaluate(() => newGame({ np: 2, humans: 1, ai: 'easy', seed: 5 })); await p.waitForTimeout(500);
      const a = await table(), r0 = await rules(), g0 = await p.evaluate(() => JSON.stringify(G)); await p.evaluate(() => GX.show('setd')); await p.waitForTimeout(300);
      const s = p.locator('button:visible', { hasText: 'Settings' }).first(); if (await s.count()) await (ph ? s.tap() : s.click()); await p.waitForTimeout(200);
      const t = p.locator('[role=switch][aria-label="Second pictures"]'); await t.scrollIntoViewIfNeeded(); await (ph ? t.tap() : t.click()); if (OUT) await p.screenshot({ path: OUT + '/mf-set-' + w + '.png' }); await p.evaluate(() => GX.close()); await p.waitForTimeout(300);
      const z = await table(); ok(a[0] !== z[0] && a.slice(1).join() === z.slice(1).join(), tag + ' only the rabbit card looks different'); ok(await rules() === r0 && await p.evaluate(() => JSON.stringify(G)) === g0, tag + ' same cards, same game');
      if (OUT) await p.screenshot({ path: OUT + '/mf-table-' + w + '.png' }); await p.reload(); await p.waitForTimeout(700); ok(await p.evaluate(() => E.card(39).an === 'barn-owl2' && !!MF_ICONS[E.card(39).an]), tag + ' remembered, the owl too'); ok(!errs.length, tag + ' no page error ' + (errs[0] || ''));
    } catch (e) { ok(false, tag + ' ' + e.message.split('\n')[0]); }
  }));
  await b.close(); console.log(bad ? 'FAIL ' + bad : 'PASS pics-test'); process.exit(bad ? 1 : 0);
})();
