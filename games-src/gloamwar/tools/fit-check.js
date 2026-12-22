// Does the turn screen fit? node tools/fit-check.js [outdir]   (after build.py) Owner's laptop, a small laptop and his phone; exit 1 when something sticks out.
// Stage 1, stage 3 and the full game: Start, then three taps of the main button: in every state my edge's children stay inside it, the main button is whole, text is big enough,
// and on a computer the whole map is on screen (in a stage: its whole corner).
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const out = process.argv[2]; if (out) fs.mkdirSync(out, { recursive: true });
const url = 'file://' + path.join(__dirname, '..', 'gloamwar.html') + (process.env.Q || '');
const probe = () => {
  const bad = [], vis = e => { const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && getComputedStyle(e).visibility !== 'hidden'; };
  const wide = innerWidth > innerHeight, sh = document.getElementById('phSheet'), S = sh.getBoundingClientRect(), min = innerWidth >= 900 ? 16 : 14;
  if (S.right > innerWidth + 1 || S.bottom > innerHeight + 1 || S.left < -1) bad.push('panel outside the screen');
  if (sh.scrollWidth > sh.clientWidth + 1) bad.push('panel scrolls sideways: ' + sh.scrollWidth + ' in ' + sh.clientWidth);
  sh.querySelectorAll('*').forEach(e => {
    if (!vis(e) || e.closest('svg, .hts, .nats .road')) return; const r = e.getBoundingClientRect(), n = (e.id || e.className || e.tagName) + '';
    if (r.right > S.right + 1 || r.left < S.left - 1) bad.push(n + ' sticks out ' + Math.round(r.left) + '-' + Math.round(r.right));
    if ([...e.childNodes].some(c => c.nodeType === 3 && c.data.trim()) && parseFloat(getComputedStyle(e).fontSize) < min) bad.push(n + ' text ' + getComputedStyle(e).fontSize);
  });
  const g = [...document.querySelectorAll('#phSheet .gold, #phSheet #t2roll')].filter(vis)[0];
  if (g) { const r = g.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight || r.left < 0 || r.right > innerWidth) bad.push('main button cut off'); }
  if (FG.on()) {   // a stage shows its corner: every army, goal and road step stands inside the free part of the board
    const V = PH.view(); Object.keys(G.A).filter(r => units(G.A[r])).concat(FG.d().path || [], FG.d().goal.rids || []).forEach(r => { const x = MV.tx + REG[r].x * MV.k, y = MV.ty + REG[r].y * MV.k; if (x < V.l + 8 || x > V.r - 8 || y < V.t + 8 || y > V.b - 8) bad.push(rn(r) + ' off the board'); });
  } else {   // the map reaches all four edges of its place (no bare table); on a computer all of it is in view (2 px of sea may be cut)
    const V = PH.view(), m = [MV.tx, MV.ty, MV.tx + MAPW * MV.k, MV.ty + MAPH * MV.k], q = [m[0] - V.l, m[1] - V.t, V.r - m[2], V.b - m[3]];
    if (q.some(x => x > 1)) bad.push('bare table beside the map ' + q.map(Math.round)); if (wide && innerWidth >= 900 && q.some(x => x < -14)) bad.push('map cropped ' + q.map(Math.round));
    if (!wide && V.h < innerHeight * .54) bad.push('map only ' + Math.round(V.h / innerHeight * 100) + '% of the screen');
  }
  return bad.slice(0, 8);
};
(async () => {
  const b = await chromium.launch(); let fail = 0;
  await Promise.all([[2048, 1085, 1.25], [1366, 768, 1], [402, 724, 2]].flatMap(z => [1, 3, 4].map(async k0 => {
    const [w, h, d] = z;
    const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: d, isMobile: w < 700, hasTouch: w < 700 }), p = await c.newPage();
    p.on('pageerror', e => { fail++; console.log(w + 'x' + h, 'page error', e.message); });
    await p.addInitScript(k => localStorage.setItem('gw-first', k), k0); await p.goto(url); await p.waitForTimeout(900); await p.click('#startB'); await p.waitForTimeout(2600);
    for (let k = 0; k < 4; k++) {
      const bad = await p.evaluate(probe); if (bad.length) fail++;
      console.log(`${w}x${h} ${k0 < 4 ? 'stage ' + k0 : 'full game'} step ${k}: ${bad.length ? 'FAIL ' + bad.join('; ') : 'fits'}`);
      if (out) await p.screenshot({ path: path.join(out, `${w}-s${k0}-${k}.png`) });
      await p.evaluate(() => { const g = [...document.querySelectorAll('#phSheet .gold, #phSheet #t2roll')].filter(e => e.getClientRects().length)[0]; if (g) g.click(); else if (window.DIR && DIR.waiting) DIR.go(); }); await p.waitForTimeout(1500);
    }
    await c.close();
  })));
  await b.close(); process.exit(fail ? 1 : 0);
})();
