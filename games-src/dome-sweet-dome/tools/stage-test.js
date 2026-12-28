// node tools/stage-test.js : the 3D table on a phone and a laptop, every step, pictures in proof/stage/
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), assert = require('assert');
const root = path.join(__dirname, '..'), out = path.join(root, 'proof', 'stage'), layout = require('../src/layout.js');
for (const [W, H] of [[402, 670], [375, 553], [402, 874], [1366, 768], [2048, 1085]]) for (let n = 0; n <= 4; n++) {
  const L = layout(W, H, n); assert.strictEqual(L.rivals.length, n);
  for (const k of ['card', 'goods', 'line', 'panel', 'menu']) { const r = L[k]; assert(r.x >= 0 && r.y >= 0 && r.w > 0 && r.h > 0 && r.x + r.w <= W && r.y + r.h <= H, `${W}x${H} ${k}`); }
  assert(L.globe.px > 25 && L.globe.cy - 3 * L.globe.px >= 0 && L.globe.cx + 3 * L.globe.px <= W, `${W}x${H} globe`);
}
const STATE = { people: 18, total: 42, b: [['dome', 2], ['soup', 0], ['green', 6], ['rocket', 0], ['viewinn', 1], ['bigear', 0]].map((b, i) => ({ c: i + 1, id: b[0], cr: b[1] })),
  rivals: [{ total: 29, b: ['dome', 'rocket'] }, { total: 30, b: ['green', 'soup', 'dome', 'turnips'] }, { total: 26, b: ['rocket'] }] };
const STEPS = [{ k: 'arrive', n: 5, c: 2 }, { k: 'leave', n: 6 }, { k: 'build', c: 7, id: 'hamsters' }, { k: 'crate', c: 4, n: 3 }, { k: 'crate', c: 3, n: -2 }, { k: 'total', n: 37 }, { k: 'rival', i: 1, total: 22, b: ['dome'] },
  { k: 'mood', m: 'mad' }, { k: 'mood', m: 'wave' }, { k: 'mood', m: 'shake' }, { k: 'mood', m: 'dark' }, { k: 'mood', m: 'dinner' }, { k: 'raze', c: 1 }];
(async () => {
  const t0 = Date.now(), browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files'] });
  fs.mkdirSync(out, { recursive: true });
  const fails = [];
  await Promise.all([['phone', 402, 670], ['laptop', 1366, 768]].map(async ([name, W, H]) => {
    const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 }), errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto('file://' + path.join(__dirname, 'stage.html')); await page.evaluate(() => fontsReady);
    const ok = await page.evaluate(([S, W, H]) => { const ok = DSDStage.start(document.getElementById('c'), DSDLayout(W, H, 3), ['Vera', 'Otto', 'Ines']); DSDStage.show(S); return ok; }, [STATE, W, H]);
    assert(ok, 'start');
    const shot = async s => { await page.waitForTimeout(400); const f = path.join(out, `${name}-${s}.jpg`); await page.screenshot({ path: f, type: 'jpeg', quality: 82 }); assert(fs.statSync(f).size < 300000, f + ' too big'); };
    await shot('rest');
    const at = await page.evaluate(([S, W, H]) => { const g = DSDLayout(W, H, 3).globe; return S.b.map(b => { const p = DSDStage.at(b.c); return { c: b.c, in: Math.hypot(p.x - g.cx, p.y - g.cy) < 3 * g.px, hit: DSDStage.hit(p.x, p.y) }; }); }, [STATE, W, H]);
    at.forEach(a => { if (!a.in || a.hit !== a.c) fails.push(`${name} at/hit ${JSON.stringify(a)}`); });
    const rest = await page.evaluate(() => new Promise(ok => { let n = 0; const R = THREE.WebGLRenderer; const i = DSDStage.stat; let last = -1; const t = performance.now(); let seen = 0, info = 0; (function f() { if (performance.now() - t > 2000) return ok(i.fps); info = Math.max(info, i.fps); requestAnimationFrame(f); })(); }));
    if (rest > 9) fails.push(`${name} rest ${rest} pictures a second`);
    for (const [i, s] of STEPS.entries()) {
      const r = await page.evaluate(s => { DSDStage.speed = 4; return Promise.race([DSDStage.play(s).then(() => 'ok'), new Promise(ok => setTimeout(() => ok('hangs'), 8000))]); }, s);
      if (r !== 'ok') fails.push(`${name} ${s.k} ${r}`);
      if (i === 3) await shot('crates');
    }
    // pictures in the middle of a step
    for (const [tag, s, wait] of [['leave', { k: 'leave', n: 10 }, 650], ['mad', { k: 'mood', m: 'mad' }, 850], ['build', { k: 'build', c: 9, id: 'dome' }, 560]]) {
      await page.evaluate(([s]) => { DSDStage.speed = .25; window.P = DSDStage.play(s); }, [s]); await page.waitForTimeout(wait * 4);
      await page.screenshot({ path: path.join(out, `${name}-${tag}.jpg`), type: 'jpeg', quality: 80 }); await page.evaluate(() => { DSDStage.speed = 8; return P; });
    }
    await page.evaluate(() => DSDStage.show({ people: 6, total: 30, b: [{ c: 1, id: 'soup', cr: 2 }], rivals: [{ total: 30, b: ['banner', 'cratehall', 'sandpit'] }, { total: 30, b: ['banner'] }, { total: 30, b: ['cratehall', 'rocket'] }] }));
    await shot('lone');
    // many buildings, a crowd, a ring
    await page.evaluate(() => { const ids = ['dome', 'soup', 'green', 'rocket']; DSDStage.show({ people: 46, total: 77, b: Array.from({ length: 12 }, (_, i) => ({ c: i + 1, id: ids[i % 4] + (i > 3 ? i : ''), cr: i % 5 })), rivals: [{ total: 9, b: [] }, { total: 41, b: ['soup', 'green', 'dome'] }, { total: 0, b: ['dome'] }] }); DSDStage.light([2, 9]); });
    await shot('full');
    const end = await page.evaluate(async () => { DSDStage.calm(true); await DSDStage.play({ k: 'arrive', n: 2 }); await new Promise(ok => setTimeout(ok, 1300)); const calm = DSDStage.stat.fps, stat = Object.assign({}, DSDStage.stat); DSDStage.stop(); return { stat, on: DSDStage.on }; });
    if (end.on) fails.push(name + ' still on after stop');
    console.log(name, JSON.stringify(end.stat));
    errors.forEach(e => fails.push(name + ' page error: ' + e));
  }));
  await browser.close();
  console.log(fails.length ? 'FAIL\n' + fails.join('\n') : 'PASS', ((Date.now() - t0) / 1000).toFixed(1) + ' s');
  process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
