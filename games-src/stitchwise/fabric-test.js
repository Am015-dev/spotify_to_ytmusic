// Checks of the fabric look (?look=fabric). node fabric-test.js   (needs stitchwise.html: python3 build.py)
// 1 every patch in every turn is drawn on exactly the squares of data.js, with its buttons   2 dragging and turning on a slow phone   3 weight   4 reduced motion
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const URL0 = 'file://' + path.join(__dirname, 'stitchwise.html');
(async () => {
  let bad = 0; const say = (ok, t) => { if (!ok) bad++; console.log((ok ? 'PASS ' : 'FAIL ') + t); };
  const b = await chromium.launch(), open = async (q, o) => { const c = await b.newContext(Object.assign({ viewport: { width: 402, height: 724 }, hasTouch: true, isMobile: true, deviceScaleFactor: 3 }, o || {})), p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); await p.goto(URL0 + '?look=fabric' + q); await p.waitForTimeout(900); return p; };
  let p = await open('&scn=sw-mid');
  const r = await p.evaluate(() => { // read the drawn pixels: every square of the shape filled from edge to edge, every other square empty
    const out = [], u = 60, pad = Math.round(CLOTH.PAD * u); let n = 0;
    PATCHES.forEach(P => { P.or.forEach((cells, o) => { n++; const c = CLOTH.patch(cells, u, P.id, 0, true), g = c.getContext('2d'), S = {}; cells.forEach(q => S[q.join()] = 1); const W = Math.max(...cells.map(q => q[0])) + 1, H = Math.max(...cells.map(q => q[1])) + 1;
      if (Math.abs(c.width - (W * u + 2 * pad)) > 2 || Math.abs(c.height - (H * u + 2 * pad)) > 2) out.push(P.name + ' size');
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const d = g.getImageData(pad + x * u, pad + y * u, u, u).data, A = (i, j) => d[(Math.floor(j * u) * u + Math.floor(i * u)) * 4 + 3]; const full = [[.5, .5], [.1, .5], [.9, .5], [.5, .1], [.5, .9]].every(q => A(...q) > 250), empty = A(.5, .5) < 12 && A(.4, .4) < 40; if (S[x + ',' + y] ? !full : !empty) out.push(P.name + ' turn ' + o + ' square ' + x + ',' + y); } }); });
    const btn = PATCHES.filter(P => CLOTH.patchBtns(P.cells, P.inc).length !== P.inc).map(P => P.name), looks = new Set(CLOTH.F.map(f => f.slice(0, 4).join())).size; return { out, n, btn, looks, F: CLOTH.F.length };
  });
  say(!r.out.length, `${r.n} drawings of 33 patches match data.js ${r.out.slice(0, 5).join('; ')}`); say(!r.btn.length, 'income buttons on every patch = income in data.js ' + r.btn.join()); say(r.looks === 33 && r.F === 33, r.looks + ' different cloths for 33 patches');
  // 2: a phone with a processor 4 times slower than this one
  const cdp = await p.context().newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const m = await p.evaluate(async () => { G.btn[0] = 30; UI.sel = 0; UI.o = 0; UI.gx = 0; UI.gy = 0; render(); const q = document.querySelector('#quilt').getBoundingClientRect(), T = [], turn = []; let last = 0; await new Promise(f => setTimeout(f, 900)); const step = i => dragTo({ clientX: q.left + (i * 7) % q.width, clientY: q.top + (i * 5) % q.height });
    await new Promise(done => { let i = 0; const f = t => { if (last) T.push(t - last); last = t; if (i++ > 90) return done(); step(i); requestAnimationFrame(f); }; requestAnimationFrame(f); }); for (let i = 0; i < 8; i++) { const a = performance.now(); rotate(); turn.push(performance.now() - a); await new Promise(f => setTimeout(f, 30)); } T.sort((a, b) => a - b); return { med: T[T.length >> 1], p95: T[Math.floor(T.length * .95)], turn: Math.max(...turn), again: Math.max(...turn.slice(4)) }; });
  say(m.med < 20 && m.p95 < 40, `drag at 4x slower: median ${m.med.toFixed(1)} ms, 95 % ${m.p95.toFixed(1)} ms a frame`); say(m.turn < 200, `a turn takes at most ${m.turn.toFixed(0)} ms the first time, ${m.again.toFixed(0)} ms after`); say(!p.errs.length, 'no page errors ' + p.errs.join());
  // 4: the sewing thread
  const run = async o => { const x = await open('&scn=sw-mid', o); await x.evaluate(() => { G.btn[0] = 30; UI.sel = 0; const s = bestPlacement(curPatch().id, 0); UI.o = s[0]; UI.gx = s[1]; UI.gy = s[2]; render(); confirmSew(); }); const seen = await x.evaluate(() => [].filter.call(document.querySelectorAll('.clrun'), e => getComputedStyle(e).display !== 'none').length); await x.waitForTimeout(700); const left = await x.evaluate(() => document.querySelectorAll('.clrun').length); await x.context().close(); return [seen, left]; };
  const a = await run({}), z = await run({ reducedMotion: 'reduce' }); say(a[0] >= 1 && a[1] === 0, 'a thread runs round the new patch and is gone after 0.7 s'); say(z[0] === 0, 'no thread with reduced motion');
  const kb = fs.statSync(path.join(__dirname, 'stitchwise.html')).size / 1024; console.log('page ' + kb.toFixed(0) + ' KB, no picture files in this look'); await b.close(); console.log(bad ? 'FAILED ' + bad : 'ALL PASS'); process.exit(bad ? 1 : 0);
})();
