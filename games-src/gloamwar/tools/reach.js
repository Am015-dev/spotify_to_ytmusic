// Can a finger touch every place? For each region: how many points inside it answer as that region (its land, city or army). node tools/reach.js [WxH=2048x1146]. Exit 1 if a place has none.
const { chromium } = require('playwright'), path = require('path'), [w, h] = (process.argv[2] || '2048x1146').split('x').map(Number);
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: w, height: h }, hasTouch: w < 700, isMobile: w < 700 })).newPage(); await p.goto('file://' + path.join(__dirname, '..', 'gloamwar.html') + '?dirclock=200'); await p.waitForTimeout(500);
  await p.evaluate(() => { ls('gw-first', 4); startGame({ side: 'D', level: 'normal', seed: 5, war: null }); }); await p.waitForTimeout(1800);
  const r = await p.evaluate(async phone => {
    const out = []; for (const r of REGIONS) {
      if (phone) { const c = PH.cam([r.id], .4, PH.read(), PH.read()); MV.k = c.k; MV.tx = c.tx; MV.ty = c.ty; MV.apply(); await new Promise(f => requestAnimationFrame(f)); }
      const u = PH.box([r.id]), V = PH.view(), inside = (x, y) => { let c = 0; const q = r.poly; for (let i = 0, j = q.length - 1; i < q.length; j = i++) if ((q[i][1] > y) !== (q[j][1] > y) && x < (q[j][0] - q[i][0]) * (y - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) c = !c; return c; };
      let n = 0, ok = 0, by = {}, s = 9 / MV.k; for (let x = u.l; x < u.r; x += s) for (let y = u.t; y < u.b; y += s) { if (!inside(x, y)) continue; n++; const X = MV.tx + x * MV.k, Y = MV.ty + y * MV.k; const e = X > V.l && X < V.r && Y > V.t && Y < V.b ? document.elementFromPoint(X, Y) : null, t = e && e.closest('[data-tap]'), k = t ? t.getAttribute('data-tap') : e ? '#' + (e.closest('[id]') || {}).id : 'off'; if (t && k.split(':')[1] === r.id) ok++; else by[k] = (by[k] || 0) + 1; }
      out.push([r.id, r.n, n, ok, by]); } return out; }, w < 700);
  const no = r.filter(x => x[3] < 12); console.log(r.length + ' places, ' + no.length + ' with less than 12 touch points (about 30 x 30 px)'); no.forEach(x => console.log(x[0], x[1], 'points', x[2], 'answer', x[3], JSON.stringify(Object.entries(x[4]).sort((a, b) => b[1] - a[1]).slice(0, 4)))); await b.close(); process.exit(r.some(x => !x[3]) ? 1 : 0);
})();
