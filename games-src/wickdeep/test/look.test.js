// No two regions look alike: the ground round the rooms differs in colour, and it is painted once (two redraws give the same picture). node test/look.test.js (after build.py)
const test = require('node:test'), assert = require('node:assert'), path = require('path'), { chromium } = require('playwright');
test('eleven regions, eleven places', async () => {
  const b = await chromium.launch(); try {
    const p = await (await b.newContext({ viewport: { width: 1366, height: 768 } })).newPage(), err = []; p.on('pageerror', e => err.push(e.message));
    await p.addInitScript(() => localStorage.setItem('wickdeep-intro-v1', '1')); await p.goto('file://' + path.resolve(__dirname, '../wickdeep.html')); await p.waitForTimeout(500);
    const out = await p.evaluate(async () => { const o = {}; CAMP = WDC.newCamp(['warden', 'ringer'], 0);
      for (const s of D.SCEN_LIST) { if (o[s.reg]) continue; startScenario(s.id, { seed: 5, noStart: true }); await new Promise(r => setTimeout(r, 250)); drawNow();
        const cv = $('cv'), x = cv.getContext('2d'), W = cv.width, H = cv.height, n = 80, sum = [0, 0, 0]; let a = 0;
        [[0, 0], [W - n, 0], [0, H - n], [W - n, H - n]].forEach(([u, v]) => { const d = x.getImageData(u, v, n, n).data; for (let i = 0; i < d.length; i += 4) { sum[0] += d[i]; sum[1] += d[i + 1]; sum[2] += d[i + 2]; a += d[i + 3]; } });
        const one = cv.toDataURL(); drawNow(); o[s.reg] = { c: sum.map(t => t / (4 * n * n)), a: a / (4 * n * n), same: one === cv.toDataURL() }; }
      return o; });
    const ids = Object.keys(out); assert.equal(ids.length, 11);
    ids.forEach((i, k) => { assert.equal(out[i].a, 255, i + ' has a ground of its own'); assert.ok(out[i].same, i + ' is redrawn differently'); ids.slice(k + 1).forEach(j => { const d = Math.hypot(...out[i].c.map((v, t) => v - out[j].c[t])); assert.ok(d > 20, i + ' and ' + j + ' look alike: ' + d.toFixed(0)); }); });
    assert.deepEqual(err, []);
  } finally { await b.close(); }
});
