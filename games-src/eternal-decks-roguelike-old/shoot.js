// Quick look shots (not committed): node shoot.js <outdir> [scn ids...]  -> <outdir>/<size>-<id>.png at phone 402x874 and PC 1366x768
const { chromium } = require('playwright'); const gx = require('../scripts/gx-serve.js'); const path = require('path'), fs = require('fs');
(async () => {
  const out = process.argv[2] || '/tmp/ed-shots'; fs.mkdirSync(out, { recursive: true });
  const ids = process.argv.slice(3); const list = ids.length ? ids : ['title', 'ed-board', 'ed-hand', 'ed-preview', 'ed-intent', 'ed-map', 'ed-reward', 'ed-shop', 'ed-event', 'ed-relic', 'ed-over', 'ed-win', 'ed-end', 'ed-zoom'];
  const base = await gx.url('eternal-decks', { file: path.join(__dirname, 'eternal-decks.html') });
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium' }); const errs = [];
  for (const [nm, vp] of [['phone', { width: 402, height: 874, isMobile: true, hasTouch: true }], ['pc', { width: 1366, height: 768 }]]) {
    const ctx = await b.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch, deviceScaleFactor: 1 });
    for (const id of list) {
      const p = await ctx.newPage(); p.on('pageerror', e => errs.push(id + ': ' + e.message));
      await p.goto(base + (id === 'title' ? '' : '?scn=' + id)); await p.waitForTimeout(id === 'title' ? 800 : 1500);
      await p.screenshot({ path: path.join(out, nm + '-' + id + '.png') }); await p.close();
    }
    await ctx.close();
  }
  await b.close(); console.log(errs.length ? errs.join('\n') : 'no page errors'); process.exit(0);
})();
