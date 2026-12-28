/* Writes view.json: the circuit and both "Whole track" cameras, read from the running game (nothing is typed by hand).
   node view.js <url of the game> <out.json> [folder for the game's own pictures] */
const { chromium } = require('playwright'), fs = require('fs'), [, , url, out, shots] = process.argv;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), o = { cam: {} };
  for (const [n, w, h, d] of [['phone', 402, 724, 2], ['laptop', 2048, 1085, 1]]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: d });
    await p.goto(url + '?scn=rr-board&look=3d'); await p.waitForFunction(() => typeof LOOK3 !== 'undefined' && LOOK3.state === 'ready' && document.querySelector('#road3d'), null, { timeout: 60000 }); await p.waitForTimeout(2500);
    await p.evaluate(() => { startGame({ track: 'canyon', laps: 2, hum: 1, opp: 5, diff: 'normal', seed: 5 }); const P = [6, 8, 4, 10, 2, 0], L = [1, 0, 0, 1, 1, 0]; G.cars.forEach(c => { c.pos = P[c.col]; }); freshVis(); UI.vis.forEach((v, i) => { v.lane = L[G.cars[i].col]; }); drawMat({}); document.querySelectorAll('body *').forEach(e => { if (!e.children.length && /^Test:/.test(e.textContent)) e.style.display = 'none'; }); }); await p.waitForTimeout(1500); await p.evaluate(() => { UI.whole = true; buildMap(); }); await p.waitForTimeout(2500);
    if (shots) await p.screenshot({ path: shots + '/game-' + n + '.png' });
    o.cam[n] = await p.evaluate(() => ({ w: MAP.W, h: MAP.H, fov: R3.camera.fov, m: R3.camera.matrixWorld.elements.slice(), signs: R3.signs.map(s => ({ idx: s.idx, limit: T(G).corners[s.idx], x: s.x, z: s.z, w: Math.abs(s.m.scale.x) })) }));
    o.track = await p.evaluate(() => { const t = T(G); return { N: t.N, L: t.L, seg: t.seg, list: t.list, dense: t.dense, cum: t.cum, cols: COLS.map(c => c.hex) }; });
    if (shots) { await p.addStyleTag({ content: 'html,body,#game,#game *{animation:none!important}#road3d,#pk{visibility:hidden!important}html,body,#game,#map,#stage{background:transparent!important}[class*=scn],.gxs-bar{display:none!important}' + (n === 'phone' ? '#mapB{visibility:hidden!important}' : '') });   /* on the phone the round button covers three spaces: left out here */ await p.waitForTimeout(300); await p.screenshot({ path: shots + '/hud-' + n + '.png', omitBackground: true }); }
    await p.close();
  }
  fs.writeFileSync(out, JSON.stringify(o)); await b.close();
})();
