// First screen of every scenario at the owner's two sizes, tiled into one picture per size: node scen-shots.js <outdir> [ids|all] [phone|laptop|both] [all rooms open: 1]
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const OUT = process.argv[2], only = process.argv[3] && process.argv[3] !== 'all' ? process.argv[3].split(',').map(Number) : null, size = process.argv[4] || 'both', openAll = process.argv[5] === '1';
const SZ = { phone: { viewport: { width: 402, height: 724 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true }, laptop: { viewport: { width: 2048, height: 1085 }, deviceScaleFactor: 0.5 } };
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); const b = await chromium.launch(); let bad = 0;
  await Promise.all(Object.keys(SZ).filter(s => size === 'both' || s === size).map(async s => {
    const p = await (await b.newContext(SZ[s])).newPage(); p.on('pageerror', e => { bad++; console.log(s, 'PAGEERROR', e.message); });
    await p.addInitScript(() => { try { localStorage.setItem('wickdeep-intro-v1', '1'); localStorage.setItem('wd_leg', '1'); } catch (e) { } });
    await p.goto('file://' + path.resolve(__dirname, 'wickdeep.html')); await p.waitForTimeout(500);
    const ids = (await p.evaluate(() => D.SCEN_LIST.map(x => x.id))).filter(i => !only || only.includes(i));
    for (const id of ids) {
      await p.evaluate(([id, all]) => { CAMP = C.newCamp(['warden', 'ringer', 'lamp'], 0); CAMP.flags = { broom: 1, tallow: 1, hobb: 1, free: 1, read: 1 }; UI.goals = null; startScenario(id, { seed: 5, noStart: true }); if (all) { Object.keys(G.hex).forEach(k => { const h = G.hex[k]; if (h.t === 'door') { h.open = true; h.rooms.forEach(r => E._t.reveal(G, r)); } }); G.ev = []; } }, [id, openAll]);
      await p.waitForTimeout(260); await p.screenshot({ path: path.join(OUT, s + '-' + String(id).padStart(2, '0') + '.png') });
    }
  }));
  await b.close(); console.log(bad ? bad + ' page errors' : 'no page errors'); process.exit(bad ? 1 : 0);
})();
