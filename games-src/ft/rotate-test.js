// Turns the phone and resizes the window in the middle of a game and checks the table each time (the audit of sweep.js), and that the state stays the same.
//   node rotate-test.js [games=3]
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), gx = require('../scripts/gx-serve.js'), { LIB } = require('./sweep.js');
const N = +process.argv[2] || (process.env.QUICK ? 1 : 3), SEQ = [[844, 390], [402, 724], [1024, 768], [2048, 1085], [375, 667], [667, 375], [1366, 768], [402, 724]];
(async () => {
  const url = await gx.url('sands-of-qamar', { file: path.join(__dirname, 'sands.html') }), b = await chromium.launch(Object.assign({ args: ['--no-sandbox'] }, fs.existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {})); let fail = 0;
  await Promise.all([...Array(N).keys()].map(async gi => { const p = await b.newPage({ viewport: { width: 402, height: 724 } }), bad = new Set(); p.on('pageerror', e => bad.add('page error ' + e.message)); await p.addInitScript(() => localStorage.setItem('soq_new', '["artisans","thieves","sultan"]')); await p.goto(url); await p.waitForTimeout(500); await p.evaluate(LIB);
    await p.evaluate(gi => { ANIM = 0; setSeed(gi * 31 + 5); UI.setup.np = [2, 3, 5][gi]; UI.setup.ex = { artisans: gi === 1 }; beginGame(); }, gi);
    for (const [w, h] of SEQ) {
      for (let k = 0; k < 6; k++) { await p.waitForFunction(() => G.over || (!!me() && !autoMove())); await p.evaluate(() => { if (G.over) return; UI.modal = null; const v = validMoves(); go(v[v.length > 3 ? 2 : 0]); }); }
      await p.waitForFunction(() => G.over || (!!me() && !autoMove())); if (await p.evaluate(() => G.over || !!UI.modal)) continue; const a = await p.evaluate(() => __t.sig()); await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(600);
      if (a.replace(/\|[^|]*$/, '') !== (await p.evaluate(() => __t.sig())).replace(/\|[^|]*$/, '')) bad.add(w + 'x' + h + ' changed the state'); for (const x of await p.evaluate(() => __t.audit())) bad.add(w + 'x' + h + ' ' + x);
      if (process.env.SHOT) await p.screenshot({ path: `${process.env.SHOT}/rot-${gi}-${w}.png` }); }
    if (bad.size) fail++; console.log((bad.size ? 'FAIL' : 'ok  ') + ' turned game ' + gi); [...bad].slice(0, 9).forEach(x => console.log('     - ' + x)); }));
  await b.close(); console.log(`${N - fail}/${N} clean`); process.exit(fail ? 1 : 0);
})();
