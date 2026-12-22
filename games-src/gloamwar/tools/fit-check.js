// Does the turn screen fit? node tools/fit-check.js [outdir]   (after build.py) Owner's laptop, a small laptop and his phone; exit 1 when something sticks out.
// Start, then three taps of the main button: in every state the panel's children stay inside it, the main button is whole, text is big enough,
// and on a computer the whole map is on screen.
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const out = process.argv[2]; if (out) fs.mkdirSync(out, { recursive: true });
const url = 'file://' + path.join(__dirname, '..', 'gloamwar.html') + (process.env.Q || '');
const probe = () => {
  const bad = [], vis = e => { const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && getComputedStyle(e).visibility !== 'hidden'; };
  const wide = innerWidth > innerHeight, sh = document.getElementById('phSheet'), S = sh.getBoundingClientRect(), min = innerWidth >= 900 ? 16 : 14;
  if (S.right > innerWidth + 1 || S.bottom > innerHeight + 1 || S.left < -1) bad.push('panel outside the screen');
  if (sh.scrollWidth > sh.clientWidth + 1) bad.push('panel scrolls sideways: ' + sh.scrollWidth + ' in ' + sh.clientWidth);
  sh.querySelectorAll('*').forEach(e => {
    if (!vis(e) || e.closest('svg')) return; const r = e.getBoundingClientRect(), n = (e.id || e.className || e.tagName) + '';
    if (r.right > S.right + 1 || r.left < S.left - 1) bad.push(n + ' sticks out ' + Math.round(r.left) + '-' + Math.round(r.right));
    if ([...e.childNodes].some(c => c.nodeType === 3 && c.data.trim()) && parseFloat(getComputedStyle(e).fontSize) < min) bad.push(n + ' text ' + getComputedStyle(e).fontSize);
  });
  const g = [...document.querySelectorAll('#phSheet .gold, #phSheet #phDo, #phSheet #t2roll')].filter(vis)[0];
  if (g) { const r = g.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight || r.left < 0 || r.right > innerWidth) bad.push('main button cut off'); }
  if (wide && innerWidth >= 900) { const t = document.getElementById('t2rim').getBoundingClientRect().bottom, m = [MV.tx, MV.ty, MV.tx + MAPW * MV.k, MV.ty + MAPH * MV.k]; if (m[0] < -1 || m[1] < t - 1 || m[2] > S.left + 1 || m[3] > innerHeight + 1) bad.push('map cropped ' + m.map(Math.round)); }
  return bad.slice(0, 8);
};
(async () => {
  const b = await chromium.launch(); let fail = 0;
  await Promise.all([[2048, 1085, 1.25], [1366, 768, 1], [402, 724, 2]].map(async ([w, h, d]) => {
    const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: d, isMobile: w < 700, hasTouch: w < 700 }), p = await c.newPage();
    p.on('pageerror', e => { fail++; console.log(w + 'x' + h, 'page error', e.message); });
    await p.goto(url); await p.waitForTimeout(900); await p.click('#startB'); await p.waitForTimeout(2600);
    for (let k = 0; k < 4; k++) {
      const bad = await p.evaluate(probe); if (bad.length) fail++;
      console.log(`${w}x${h} step ${k}: ${bad.length ? 'FAIL ' + bad.join('; ') : 'fits'}`);
      if (out) await p.screenshot({ path: path.join(out, `${w}-${k}.png`) });
      await p.evaluate(() => { const g = [...document.querySelectorAll('#phSheet .gold, #phSheet #phDo, #phSheet #t2roll')].filter(e => e.getClientRects().length)[0]; if (g) g.click(); }); await p.waitForTimeout(2200);
    }
  }));
  await b.close(); process.exit(fail ? 1 : 0);
})();
