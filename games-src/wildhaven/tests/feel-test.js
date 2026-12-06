// Feel test: lessons 1-5 at REAL speed (no turbo, motion forced on with wh-fx=1), tapping only the coach's ringed target (else the lit
// primary). Per step it asserts: at most ONE ringed target, at most 6 lit interactive elements (lit targets + enabled primary + extra
// buttons in the dock), and a celebration (#wh-cheer data-n grows) after every completed step; the lesson ends on the finale
// (#wh-finale, "You built a zoo!" for lesson 1) and then the stage-end card. 0 stuck = never 25 polls without a tappable target.
//   node games-src/wildhaven/tests/feel-test.js [--pc] [--lessons l1,l2] [--strip /abs/dir]  (--strip: frames of lesson 1 every tap)
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..', '..');
const { chromium } = require(path.join(ROOT, 'games-src', 'node_modules', 'playwright'));
const a = process.argv.slice(2), pc = a.includes('--pc'), arg = (k, d) => a.includes(k) ? a[a.indexOf(k) + 1] : d;
const lessons = arg('--lessons', 'l1,l2,l3,l4,l5').split(','), strip = arg('--strip', null);
const file = path.join(ROOT, 'games-src', 'wildhaven', 'wildhaven.html');
(async () => {
  const b = await chromium.launch({ executablePath: fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined });
  const out = []; let fail = 0;
  for (const id of lessons) {
    const ctx = await b.newContext(pc ? { viewport: { width: 1366, height: 768 } } : { viewport: { width: 402, height: 874 }, isMobile: true, hasTouch: true });
    const pg = await ctx.newPage(), errs = [];
    pg.on('pageerror', e => errs.push(e.message));
    await pg.route('http://wh.test/**', r => { const u = new URL(r.request().url()); const f = u.pathname === '/' ? file : path.join(ROOT, 'games', 'wildhaven', u.pathname);
      if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' }); r.fulfill({ status: 200, body: fs.readFileSync(f), contentType: f.endsWith('.webp') ? 'image/webp' : 'text/html' }); });
    await pg.addInitScript(() => { try { localStorage.clear(); localStorage.setItem('wh-fx', '1'); localStorage.setItem('wh-mute', '1'); } catch (e) { } });
    await pg.goto('http://wh.test/'); await pg.waitForTimeout(500);
    await pg.evaluate(id => { document.querySelector('#wh-title').hidden = true; WHL.play(id); }, id); await pg.waitForTimeout(600);
    const t0 = Date.now(); let taps = 0, maxRing = 0, maxLit = 0, idle = 0, stuck = 0, done = false, finale = false, missCheer = 0, fr = 0;
    const steps = await pg.evaluate(() => WHL.cur().steps.length || WHL.cur().count || 1);
    for (let i = 0; i < 120 && !done; i++) {
      const s = await pg.evaluate(() => {
        const vis = e => { if (!e) return null; const r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4 && !e.disabled && !e.closest('[hidden]') ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; };
        const fin = document.querySelector('#wh-finale'); if (fin) return { finale: true, t: vis(fin.querySelector('#wh-fgo')), title: fin.querySelector('h2').textContent };
        const se = document.querySelector('#gxse:not([hidden])'); if (se && se.classList.contains('gxse-res')) return { done: true };
        const rings = document.querySelectorAll('.wh-coach-t').length;
        const lit = [...document.querySelectorAll('#wh [data-legal], #wh-dock .wh-choice:not(.wh-lmute), #wh-alt button:not(.wh-lmute), #wh-go:not(:disabled)')].filter(e => vis(e)).length;
        const ai = WHP.state().ai, ring = document.querySelector('.wh-coach-t');
        const t = ring ? vis((ring.querySelector && ring.querySelector('.wh-hit')) || ring) : vis(document.querySelector('#wh-go:not(:disabled)'));
        return { rings, lit, ai, t, cheers: WHL.cheers(), step: WHL.step() };
      });
      if (s.done) { done = true; break; }
      if (s.finale) { finale = finale || s.title; if (s.t) { await pg.waitForTimeout(1200); if (strip && id === 'l1') await pg.screenshot({ path: path.join(strip, `f${String(fr++).padStart(2, '0')}.png`) }); await pg.mouse.click(s.t.x, s.t.y); } await pg.waitForTimeout(600); continue; }
      maxRing = Math.max(maxRing, s.rings); if (!s.ai) maxLit = Math.max(maxLit, s.lit);
      if (!s.t) { idle++; if (idle > 25) { stuck++; break; } await pg.waitForTimeout(200); continue; }
      idle = 0;
      if (strip && id === 'l1') { fs.mkdirSync(strip, { recursive: true }); await pg.screenshot({ path: path.join(strip, `f${String(fr++).padStart(2, '0')}.png`) }); }
      const c0 = s.cheers, st0 = s.step;
      if (pc) await pg.mouse.click(s.t.x, s.t.y); else await pg.touchscreen.tap(s.t.x, s.t.y);
      taps++; await pg.waitForTimeout(700);
      const s2 = await pg.evaluate(() => ({ cheers: WHL.cheers(), step: WHL.step(), shown: !!document.querySelector('#wh-cheer.wh-cheer-on') || !!document.querySelector('#wh-finale') }));
      if (s2.step > st0 && s2.cheers <= c0) missCheer++;
    }
    const secs = ((Date.now() - t0) / 1000).toFixed(1);
    const ok = done && finale && stuck === 0 && maxRing <= 1 && maxLit <= 6 && missCheer === 0 && !errs.length;
    if (!ok) fail++;
    out.push({ lesson: id, result: ok ? 'PASS' : 'FAIL', taps, secs, steps, maxRing, maxLit, missCheer, stuck, finale, errors: errs.slice(0, 3) });
    await ctx.close();
  }
  out.forEach(r => console.log(JSON.stringify(r)));
  await b.close(); process.exit(fail ? 1 : 0);
})();
