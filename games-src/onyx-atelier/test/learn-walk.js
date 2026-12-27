// Learn flow, real clicks at 390x844, 375x553, 1366x768 on the BUILT file: every lesson completes, the guide never covers
// its ring target, Rules/Menu/Log are never under the guide, rings never point at a hidden element. node test/learn-walk.js
const { chromium } = require('playwright');
const path = require('path');
const FILE = 'file://' + path.join(__dirname, '..', 'onyx-atelier.html');
const SIZES = (process.env.SZ || '390x844,375x553,1366x768').split(',');
let fails = 0; const bad = (m) => { fails++; console.log('FAIL', m); };
(async () => {
  const b = await chromium.launch();
  for (const sz of SIZES) {
    const [w, h] = sz.split('x').map(Number);
    const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: w < 600 });
    const NEXT = '#lsnbtn';   // the lesson's button is in the top bar on every size
    const errs = []; p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(FILE); await p.waitForTimeout(500);
    await p.evaluate(() => { window.AIDELAY = 0; document.getElementById('title').hidden = true; OTUT.start(); });
    await p.waitForTimeout(400);
    const geo = (sel) => p.evaluate((sel) => { const e = sel && document.querySelector(sel); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2, l: r.left, t: r.top, r: r.right, b: r.bottom } : null; }, sel);
    const twin = () => p.evaluate(() => { const e = document.querySelector('#coach .twin'); if (!e || getComputedStyle(e).display === 'none') return null; const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; });
    const over = (a, c) => a && c && a.l < c.r && a.r > c.l && a.t < c.b && a.b > c.t;
    // panels: the guide must never sit on Rules, Menu or Log, and the close button must take the tap
    await p.evaluate(() => { OTUT.next(); OTUT.next(); }); await p.waitForTimeout(300);   // past the stage card, then lesson 2 (board lesson, guide up)
    for (const btn of ['#menubtn', '#logbtn', '[data-a="rules"]']) {   // in a lesson Rules is inside Menu
      if (btn[0] === '[') await p.click('#menubtn'); await p.click(btn); await p.waitForTimeout(250);
      if (btn[0] === '[') { if (!(await geo('#gxr .gxr-x'))) bad(sz + ' rules book did not open'); else await p.click('#gxr .gxr-x'); await p.waitForTimeout(250); continue; }
      const m = await geo('.modal'), tw = await twin();
      if (!m) { bad(sz + ' ' + btn + ' opened no panel'); continue; }
      if (over(m, tw)) bad(sz + ' guide overlaps panel of ' + btn);
      const x = await geo('.modal .x'), hit = await p.evaluate((x) => { const e = document.elementFromPoint(x.x, x.y); return !!(e && e.closest('.modal .x')); }, x);
      if (!hit) bad(sz + ' panel close of ' + btn + ' covered');
      await p.mouse.click(x.x, x.y); await p.waitForTimeout(250);
      if (await geo('.modal')) bad(sz + ' panel of ' + btn + ' did not close');
    }
    // walk every lesson by acting on its ring; Skip only when a lesson has nothing to tap
    const done = ['map']; let last = -1, tries = 0, skips = [], lastN = -1;
    for (let k = 0; k < 400; k++) {
      const st = await p.evaluate(() => ({ step: OTUT.stepNo(), n: OTUT.steps.length, key: (OTUT.steps[OTUT.stepNo()] || {}).key, info: !!(OTUT.steps[OTUT.stepNo()] || {}).next && !(OTUT.steps[OTUT.stepNo()] || {}).practice, tut: !!OA_TEST.U.tut, over: !!(OA_TEST.U.G && OA_TEST.U.G.over), turn: OA_TEST.U.G.turn, gn: OA_TEST.U.G.n, busy: OA_TEST.U.busy, t: OTUT.target() }));
      if (!st.tut) break;
      if (await geo('#stcard [data-st=go]')) { await p.click('#stcard [data-st=go]'); await p.waitForTimeout(200); continue; }
      if (st.step !== last) { last = st.step; tries = 0; done.push(st.key); }
      if (st.gn !== lastN) { lastN = st.gn; tries = 0; }
      if (++tries > 60) { bad(sz + ' stuck on lesson ' + (st.step + 1) + ' ' + st.key); break; }
      if (st.turn !== 0 || st.busy) { await p.waitForTimeout(150); continue; }
      if (st.over) { await p.click(NEXT); await p.waitForTimeout(200); continue; }
      if (NEXT === '#lsnbtn') { const cut = await p.evaluate(() => { const e = document.querySelector('#logbtn'); return e.scrollHeight > e.clientHeight + 1 ? e.textContent : ''; }); if (cut) bad(sz + ' lesson ' + (st.step + 1) + ' top bar text clipped: ' + cut); }
      const tg = st.t && await geo(st.t);
      if (tg && st.info) { const tw = await twin(); if (over(tg, tw)) bad(sz + ' lesson ' + (st.step + 1) + ' guide covers what it explains'); }
      if (st.t && !tg) bad(sz + ' lesson ' + (st.step + 1) + ' rings hidden ' + st.t);
      if (tg && !st.info) {
        const tw = await twin(); if (over(tg, tw)) bad(sz + ' lesson ' + (st.step + 1) + ' guide covers ring ' + st.t);
        const ok = await p.evaluate((g) => { const e = document.elementFromPoint(g.x, g.y); return !(e && e.closest('#coach')); }, tg);
        if (!ok) bad(sz + ' lesson ' + (st.step + 1) + ' tap on ring hits the guide');
        if (w < 600) await p.touchscreen.tap(tg.x, tg.y); else await p.mouse.click(tg.x, tg.y);
        await p.waitForTimeout(st.key === 'practice' ? 60 : 200); continue;
      }
      if (st.key === 'practice') {   // no ring (e.g. a sheet in the way): close it, or play the hint
        const closed = await p.evaluate(() => { if (document.querySelector('.modal,#sheet')) { OA_TEST.closeSheet(); return true; } const m = OA_TEST.AI.hint(OA_TEST.U.G)[0]; if (m) OA_TEST.act(m); return !!m; });
        await p.waitForTimeout(80); if (closed) continue;
      }
      const nb = await geo(NEXT);
      if (!nb) { await p.evaluate(() => OA_TEST.closeSheet()); await p.waitForTimeout(150); continue; }
      const lbl = await p.textContent(NEXT); if (/Skip/.test(lbl)) skips.push(st.key);
      await p.mouse.click(nb.x, nb.y); await p.waitForTimeout(250);
    }
    const n = await p.evaluate(() => OTUT.steps.length);
    if (done.length !== n) bad(sz + ' reached ' + done.length + '/' + n + ' lessons: ' + done.join(','));
    if (errs.length) bad(sz + ' page errors: ' + errs.slice(0, 3).join(' | '));
    console.log(sz, 'lessons', done.length + '/' + n, 'skipped', skips.join(',') || 'none', 'tutor ended', !(await p.evaluate(() => !!OA_TEST.U.tut)));
    await p.close();
  }
  await b.close();
  console.log(fails ? 'FAILED ' + fails : 'OK'); process.exit(fails ? 1 : 0);
})();
