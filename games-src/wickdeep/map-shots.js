// The journey map at both of the owner's sizes and two more, at the start and half way: node map-shots.js <outdir>. Fails when two name plates overlap.
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), OUT = process.argv[2];
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); const b = await chromium.launch(); let bad = 0;
  await Promise.all([['phone', 402, 724, 1], ['laptop', 2048, 1085, 0], ['small', 1366, 768, 0], ['se', 375, 667, 1]].map(async ([n, w, h, t]) => {
    const p = await (await b.newContext({ viewport: { width: w, height: h }, hasTouch: !!t, isMobile: !!t })).newPage(); p.on('pageerror', e => { bad++; console.log(n, 'PAGEERROR', e.message); });
    await p.addInitScript(() => { try { localStorage.setItem('wickdeep-intro-v1', '1'); } catch (e) { } }); await p.goto('file://' + path.resolve(__dirname, 'wickdeep.html')); await p.waitForTimeout(500);
    for (const st of ['start', 'mid']) {
      await p.evaluate(s => { CAMP = C.newCamp(['warden', 'ringer', 'lamp'], 0); if (s === 'mid') { [1, 2, 3, 4, 5, 6, 7, 10, 23].forEach(i => { CAMP.done[i] = true; (D.SCEN[i].unlock || []).forEach(u => { if (CAMP.unlocked.indexOf(u) < 0) CAMP.unlocked.push(u); }); }); CAMP.flags = { hobb: 1, broom: 1, tallow: 1, told: 1 }; } showCamp(); }, st); await p.waitForTimeout(350);
      const o = await p.evaluate(() => { const r = [...document.querySelectorAll('.jm .pin')].map(x => ({ id: x.dataset.id || 'well', r: x.querySelector('.pname').getBoundingClientRect(), c: (x.querySelector('.pcoin') || x.querySelector('.wellp')).getBoundingClientRect() })), out = [], hit = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1, m = document.querySelector('.jm').getBoundingClientRect(); r.forEach((a, i) => { if (a.r.left < Math.max(0, m.left - 60) || a.r.right > Math.min(innerWidth, m.right + 60)) out.push(a.id + ' off'); r.slice(i + 1).forEach(b => { if (hit(a.r, b.r) || hit(a.r, b.c) || hit(a.c, b.r)) out.push(a.id + 'x' + b.id); }); }); return { n: r.length, out }; });
      console.log(n, st, o.n + ' stops', o.out.join(' ') || 'no overlap'); bad += o.out.length; await p.screenshot({ path: path.join(OUT, n + '-' + st + '.png') });
      if (t && st === 'start') { await p.evaluate(() => { const v = document.querySelector('.jview'); v.style.overflow = 'visible'; }); const el = await p.$('.jm'); await p.evaluate(() => { document.querySelector('#camp').style.cssText = 'position:absolute;height:auto;overflow:visible;inset:0 0 auto 0'; }); if (n === 'phone') await el.screenshot({ path: path.join(OUT, 'phone-whole.png') }); await p.evaluate(() => { document.querySelector('#camp').style.cssText = ''; }); }
    }
  }));
  await b.close(); process.exit(bad ? 1 : 0);
})();
