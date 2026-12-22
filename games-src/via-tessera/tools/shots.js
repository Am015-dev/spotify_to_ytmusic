// Pictures of a running table: node tools/shots.js <outdir> <players> <map|-> <turns> [WxH ...]   (run build.py first). Also measures overlaps of names, plates, houses and region signs.
const path = require('path'), { chromium } = require('playwright');
const [out, np, map, turns, ...sizes] = process.argv.slice(2), URL0 = 'file://' + path.join(__dirname, '..', 'via-tessera.html');
(async () => {
  const br = await chromium.launch(); let bad = 0;
  await Promise.all((sizes.length ? sizes : ['402x724', '2048x1085']).map(async sz => {
    const [w, h] = sz.split('x').map(Number), pg = await br.newPage({ viewport: { width: w, height: h }, hasTouch: w < 900 }); pg.on('pageerror', e => { bad++; console.log(sz, 'ERR', e.message); });
    await pg.goto(URL0); await pg.waitForTimeout(700);
    await pg.evaluate(([np, map, turns]) => { UI.fast = true; UI.hints = false; startGame('vs', { np, map: map === '-' ? undefined : map, lvl: 'normal', seed: 7, first: 0 }); while (G.phase === 'play' && (G.turn < turns || VT.sideToAct(G) !== 0 || G.pend)) VT.performMove(G, VAI.choose(G, 'normal')); render(); }, [+np, map, +turns]);
    await pg.waitForTimeout(500); await pg.screenshot({ path: path.join(out, `t${np}${map}-${turns}-${sz}.png`) });
    const r = await pg.evaluate(() => {
      const R = e => { const b = e.getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom }; }, vis = e => getComputedStyle(e).visibility !== 'hidden' && getComputedStyle(e).display !== 'none', it = [];
      document.querySelectorAll('#lbl text').forEach((e, i) => vis(e) && it.push({ k: 'name ' + e.textContent, o: D.CITIES[i].id, r: R(e), n: 1 }));
      document.querySelectorAll('#map .city').forEach(g => { const c = g.getAttribute('data-c'); it.push({ k: 'plate ' + c, o: c, r: R(g.querySelector('.disc')) }); g.querySelectorAll('.house').forEach(e => it.push({ k: 'house ' + c, o: c, r: R(e) })); });
      document.querySelectorAll('#map .prov').forEach(g => vis(g) && it.push({ k: 'sign ' + g.getAttribute('data-p'), o: g, r: R(g.querySelector('.mk')) }));
      const b = []; it.forEach((x, i) => it.slice(i + 1).forEach(y => { if (x.o === y.o && !(x.n || y.n)) return; const a = Math.min(x.r.r, y.r.r) - Math.max(x.r.l, y.r.l), c = Math.min(x.r.b, y.r.b) - Math.max(x.r.t, y.r.t); if (a > 3 && c > 3) b.push(`${x.k} x ${y.k} ${a | 0}x${c | 0}`); }));
      return b;
    });
    console.log(sz, np + 'p', map, 'overlaps', r.length, r.slice(0, 14).join('; ')); await pg.close();
  }));
  await br.close(); process.exit(bad ? 1 : 0);
})();
