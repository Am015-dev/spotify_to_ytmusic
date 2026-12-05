// Blind bot: plays lesson 1 from the title screen tapping ONLY the one lit thing (the coach's ringed target, else the lit primary
// button). It reads no text and knows no rules. PASS = the lesson's stage-end card appears with a Next button.
//   node games-src/wildhaven/tests/blind-bot.js [--pc] [--lesson l4] [--file /abs/wildhaven.html]  (--lesson: start that lesson directly)
// Needs playwright (games-src/node_modules) and chromium at /opt/pw-browsers/chromium. Runs under turbo (scripts/turbo.js).
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..', '..');
const { chromium } = require(path.join(ROOT, 'games-src', 'node_modules', 'playwright'));
const { turbo } = require(path.join(ROOT, 'games-src', 'scripts', 'turbo'));
const a = process.argv.slice(2), pc = a.includes('--pc'), lesson = a.includes('--lesson') ? a[a.indexOf('--lesson') + 1] : null;
const file = a.includes('--file') ? a[a.indexOf('--file') + 1] : path.join(ROOT, 'games-src', 'wildhaven', 'wildhaven.html');
(async () => {
  const b = await chromium.launch({ executablePath: fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined });
  const ctx = await b.newContext(pc ? { viewport: { width: 1366, height: 768 } } : { viewport: { width: 402, height: 874 }, isMobile: true, hasTouch: true });
  await turbo(ctx);
  const pg = await ctx.newPage(), errs = [];
  pg.on('pageerror', e => errs.push(e.message));
  await pg.route('http://wh.test/**', r => { const u = new URL(r.request().url()); const f = u.pathname === '/' ? file : path.join(ROOT, 'games', 'wildhaven', u.pathname);
    if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' }); r.fulfill({ status: 200, body: fs.readFileSync(f), contentType: f.endsWith('.webp') ? 'image/webp' : 'text/html' }); });
  await pg.addInitScript(() => { try { localStorage.clear(); localStorage.setItem('wh-speed', 'fast'); } catch (e) { } });
  await pg.goto('http://wh.test/');
  await pg.waitForTimeout(400);
  if (lesson) { await pg.evaluate(id => { document.querySelector('#wh-title').hidden = true; WHL.play(id); }, lesson); await pg.waitForTimeout(300); }
  let taps = 0, won = false, log = [];
  for (let i = 0; i < 60 && !won; i++) {
    const t = await pg.evaluate(() => {
      const vis = e => { if (!e) return null; const r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4 && !e.disabled && !e.closest('[hidden]') ? { x: r.left + r.width / 2, y: r.top + r.height / 2, d: (e.id || e.className.baseVal || e.className).toString().slice(0, 30) } : null; };
      const se = document.querySelector('#gxse:not([hidden])');
      if (se && /next/i.test((se.querySelector('.gxse-go') || {}).textContent || '')) return { done: true };
      if (se) return vis(se.querySelector('.gxse-go'));
      const ti = document.querySelector('#wh-title:not([hidden]) #wh-start'); if (ti) return vis(ti);
      const ring = document.querySelector('.wh-coach-t'); if (ring) { const h = ring.querySelector && ring.querySelector('.wh-hit'); return vis(h || ring); }
      return vis(document.querySelector('#wh-go:not(:disabled)'));
    });
    if (t && t.done) { won = true; break; }
    if (!t) { await pg.waitForTimeout(150); continue; }
    if (pc) await pg.mouse.click(t.x, t.y); else await pg.touchscreen.tap(t.x, t.y);
    taps++; log.push(t.d); await pg.waitForTimeout(120);
  }
  console.log(JSON.stringify({ result: won ? 'PASS' : 'FAIL', taps, errors: errs, path: log }));
  await b.close(); process.exit(won && !errs.length ? 0 : 1);
})();
