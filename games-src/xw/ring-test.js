// Ships side by side: a tap on the middle of a ship's ring chooses that ship, also where the neighbour's ring lies on it.   node ring-test.js [page.html] (build first)
const { chromium } = require('playwright'), path = require('path'), gx = require('../scripts/gx-serve.js'), OS = require('./overlap-scenes.js');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }), url = await gx.url('nebula-aces', { file: path.resolve(process.argv[2] || path.join(__dirname, 'nebula.html')), query: '?look=film' }); let bad = 0, n = 0;
  await Promise.all([[375, 667], [390, 763], [402, 874]].map(async ([w, h]) => {
    const p = await (await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true })).newPage(); await p.goto(url); await OS.boot(p); await p.evaluate(OS.scenes.find(s => s.name === 'ships-6').start);
    await p.evaluate(() => { BF.seenBrief = PHN.briefSeen = G.seed; for (let i = 0; i < 30 && G.phase === 'ask' && G.q; i++) resolveAsk((G.q.opts.find(o => o.pri) || G.q.opts[Math.floor(G.q.opts.length / 2)]).k); if (BF.hideBan) BF.hideBan(); render(); });
    await p.waitForFunction(() => G.phase === 'plan' && document.querySelectorAll('.bfring[data-bfship]').length === 3, null, { timeout: 15000 }); await p.waitForTimeout(1000);
    for (const id of await p.evaluate(() => planShips(0).map(s => s.id))) {
      const at = await p.evaluate(id => { BF.sel = null; UI.draft = {}; render(); return new Promise(r => setTimeout(() => { const q = document.querySelector('.bfring[data-bfship="' + id + '"]').getBoundingClientRect(); r([q.left + q.width / 2, q.top + q.height / 2]); }, 700)); }, id);
      await p.touchscreen.tap(at[0], at[1]); await p.waitForTimeout(300); const got = await p.evaluate(() => BF.sel); n++; if (got !== id) { bad++; console.log(`FAIL ${w}x${h}: tapped ${id}, chosen ${got}`); }
    }
  }));
  console.log(`ring-test: ${n - bad} of ${n} right`); process.exit(bad || n < 9 ? 1 : 0);
})();
