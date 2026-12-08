// Blind bot: plays lesson 1 from the title screen tapping ONLY the one lit thing (the coach's ringed target, else the lit primary
// button). It reads no text and knows no rules. PASS = the lesson's stage-end card appears with a Next button.
//   --journey: title Start -> journey map -> scenario s01 (first lit target when there is no primary) -> its stage-end card.
//   node games-src/wildhaven/tests/blind-bot.js [--pc] [--journey] [--lesson l4] [--file /abs/wildhaven.html]  (--lesson: start that lesson directly)
// Needs playwright (games-src/node_modules) and chromium at /opt/pw-browsers/chromium. Runs under turbo (scripts/turbo.js).
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..', '..');
const { chromium } = require(path.join(ROOT, 'games-src', 'node_modules', 'playwright'));
const { turbo } = require(path.join(ROOT, 'games-src', 'scripts', 'turbo'));
const a = process.argv.slice(2), pc = a.includes('--pc'), journey = a.includes('--journey'), lesson = a.includes('--lesson') ? a[a.indexOf('--lesson') + 1] : null;
const file = a.includes('--file') ? a[a.indexOf('--file') + 1] : path.join(ROOT, 'games-src', 'wildhaven', 'wildhaven.html');
(async () => {
  const b = await chromium.launch({ executablePath: fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined });
  const ctx = await b.newContext(pc ? { viewport: { width: 1366, height: 768 } } : { viewport: { width: 402, height: 874 }, isMobile: true, hasTouch: true });
  await turbo(ctx);
  const pg = await ctx.newPage(), errs = [];
  pg.on('pageerror', e => errs.push(e.message));
  await pg.route('http://wh.test/**', r => { const u = new URL(r.request().url()); const f = u.pathname === '/' ? file : path.join(ROOT, 'games', 'wildhaven', u.pathname);
    if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' }); r.fulfill({ status: 200, body: fs.readFileSync(f), contentType: f.endsWith('.webp') ? 'image/webp' : 'text/html' }); });
  await pg.addInitScript((journey) => { try { localStorage.clear(); localStorage.setItem('wh-speed', 'fast');
    if (journey) { const r = { beaten: true, stars: 3, best: null, tries: 1, losses: 0, easy: false }; localStorage.setItem('gns-campaign-wildhaven', JSON.stringify({ v: 1, ch: { c1: r, c2: r, c3: r }, unlocked: [], last: 'c3' })); localStorage.setItem('wh-words-seen', '{}'); } } catch (e) { } }, journey);
  await pg.goto('http://wh.test/');
  await pg.waitForTimeout(400);
  if (lesson) { await pg.evaluate(id => { document.querySelector('#wh-title').hidden = true; WHL.play(id); }, lesson); await pg.waitForTimeout(300); }
  let taps = 0, won = false, log = [];
  for (let i = 0; i < (journey ? 700 : 60) && !won; i++) {
    const t = await pg.evaluate((journey) => {
      const vis = e => { if (!e) return null; const r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4 && !e.disabled && !e.closest('[hidden]') ? { x: r.left + r.width / 2, y: r.top + r.height / 2, d: (e.id || e.className.baseVal || e.className).toString().slice(0, 30) } : null; };
      const se = document.querySelector('#gxse:not([hidden])');
      if (journey && se && se.classList.contains('gxse-res')) return /First Fence/.test(se.textContent) ? { done: true, end: se.querySelector('.gxse-card').getAttribute('aria-label') } : null;
      if (!journey && se && /next/i.test((se.querySelector('.gxse-go') || {}).textContent || '')) return { done: true };
      if (se) return vis(se.querySelector('.gxse-go'));
      const ti = document.querySelector('#wh-title:not([hidden]) #wh-start'); if (ti) return vis(ti);
      const ov0 = document.querySelector('.gxc:not([hidden])');
      if (!journey && ov0) return vis(ov0.querySelector('.gxc-sheet .gxc-btn.go') || ov0.querySelector('.gxc-scene .gxc-btn.go') || ov0.querySelector('.gxc-node.next'));
      if (journey) {   // the journey: the ringed next node on the map, then the one primary of each card (sheet Play, story Next/Start, start card Play)
        const ov = document.querySelector('.gxc:not([hidden])');
        if (ov) return vis(ov.querySelector('.gxc-sheet .gxc-btn.go') || ov.querySelector('.gxc-scene .gxc-btn.go') || ov.querySelector('.gxc-boss .gxc-btn.go') || ov.querySelector('.gxc-node.next'));
        const go = vis(document.querySelector('#wh-go:not(:disabled)')); if (go) return go;
        // no primary: the first lit target (what the turn rail says to tap); never an unlit one
        for (const q of ['#wh-map .wh-hex.wh-legal .wh-hit', '#wh-hand .wh-card.wh-ok', '[data-disp].wh-ok', '.wh-choice', '.wh-chip.wh-ok:not(.wh-sel)', '.wh-act.wh-ok']) { let e = [...document.querySelectorAll(q)].filter(x => vis(x)); if (q === '.wh-act.wh-ok' && e.length > 1) { const l = window.__lastAct; e = e.filter(x => x.getAttribute('data-act') !== l).concat(e); }   // no memory of rules: just do not repeat the card you used last
          if (e.length) { if (q.startsWith('.wh-chip') && e.length > 1) return vis(e[1]);   // not the smallest fence: blind but not silly
            if (q === '.wh-act.wh-ok') window.__lastAct = e[0].getAttribute('data-act'); return vis(e[0]); } }
        return null;
      }
      const ring = document.querySelector('.wh-coach-t'); if (ring) { const h = ring.querySelector && ring.querySelector('.wh-hit'); return vis(h || ring); }
      return vis(document.querySelector('#wh-go:not(:disabled)'));
    }, journey);
    if (t && t.done) { won = true; if (t.end) log.push('END:' + t.end); break; }
    if (!t) { await pg.waitForTimeout(150); continue; }
    if (pc) await pg.mouse.click(t.x, t.y); else await pg.touchscreen.tap(t.x, t.y);
    taps++; log.push(t.d); await pg.waitForTimeout(120);
  }
  if (process.env.BOT_DEBUG) { console.log(await pg.evaluate(() => { const g = document.querySelector('#wh-go'), r = g.getBoundingClientRect(); return JSON.stringify({ lab: g.textContent, r: [r.top, r.bottom, innerHeight], k: G.pend[G.pend.length - 1], ai: WHP.state(), j: !!WHJ.active() }); })); await pg.screenshot({ path: process.env.BOT_DEBUG }); }
  console.log(JSON.stringify({ result: won ? 'PASS' : 'FAIL', taps, errors: errs, path: log }));
  await b.close(); process.exit(won && !errs.length ? 0 : 1);
})();
