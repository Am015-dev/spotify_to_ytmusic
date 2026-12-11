// Story card panel fits its box at PC sizes and after runtime resize. usage: NODE_PATH=$(npm root -g) node games-src/wildhaven/tests/storycard-fit.js  (needs a built games-src/.staging/wildhaven)
const { chromium } = require('playwright'); const gx = require('../../scripts/gx-serve.js'); const path = require('path');
const MEAS = () => { const r = document.querySelector('#wh-event .wh-evcard'); if (!r) return { err: 'no story card' }; const b = r.getBoundingClientRect(), bad = [];
  r.querySelectorAll('.wh-evk,h2,.wh-evt,.wh-evopt,.wh-evopt b,.wh-evopt span').forEach(e => { const x = e.getBoundingClientRect(); if (x.right > b.right + 1 || x.left < b.left - 1 || x.bottom > b.bottom + 1 || x.top < b.top - 1 || e.scrollWidth > e.clientWidth + 1) bad.push(e.className || e.tagName); });
  if (b.width < 220) bad.push('width ' + Math.round(b.width)); if (b.top < 0 || b.right > innerWidth || b.bottom > innerHeight) bad.push('card cut by window'); return { bad }; };
(async () => {
  const url = await gx.url('wildhaven', { file: path.resolve(__dirname, '../../.staging/wildhaven/index.html') });
  const br = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-sandbox'] }); let fails = 0;
  for (const [w, h] of [[1912, 936], [1024, 700]]) {
    const p = await br.newPage({ viewport: { width: w, height: h } }); await p.goto(url.split('?')[0] + '?scn=wh-event'); await p.waitForTimeout(2500);
    for (const [a, b] of [[w, h], [800, 600], [w, h]]) { await p.setViewportSize({ width: a, height: b }); await p.waitForTimeout(500); const m = await p.evaluate(MEAS); const ok = !m.err && !m.bad.length; if (!ok) fails++; console.log(ok ? 'ok  ' : 'FAIL', w + 'x' + h, 'at', a + 'x' + b, JSON.stringify(m)); }
    await p.close();
  }
  await br.close(); process.exit(fails ? 1 : 0);
})();
