// Tabletop blind tester: from the title, plays the journey's first chapters (lessons c1-c3 as starter tables, then scenario 1) tapping
// ONLY the lit thing: the ghost hand's target (WHT.hint), else the first lit table piece, else the one primary of a story/result card.
// It reads no text and knows no rules. PASS = the stage-end card of every chapter in --until was reached (default c1,c2,c3,s01).
//   node games-src/wildhaven/tests/table-blind.js [--pc] [--until c1,c2,c3,s01] [--file /abs/wildhaven.html] [--shots dir]
// Needs playwright (games-src/node_modules) and chromium at /opt/pw-browsers/chromium. Runs under turbo (scripts/turbo.js).
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..', '..');
const { chromium, webkit, devices } = require(path.join(ROOT, 'games-src', 'node_modules', 'playwright'));   // --webkit: iPhone 15 Safari engine (PLAYWRIGHT_BROWSERS_PATH=/tmp/pwwk)
const { turbo } = require(path.join(ROOT, 'games-src', 'scripts', 'turbo'));
const a = process.argv.slice(2), pc = a.includes('--pc'), arg = (k, d) => a.includes(k) ? a[a.indexOf(k) + 1] : d;
const file = arg('--file', path.join(ROOT, 'games-src', 'wildhaven', 'wildhaven.html')), until = arg('--until', 'c1,c2,c3,s01').split(','), shots = arg('--shots', '');
(async () => {
  const WK = process.argv.includes('--webkit');
  const b = WK ? await webkit.launch() : await chromium.launch({ executablePath: fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined });
  const ctx = await b.newContext(WK ? { ...devices['iPhone 15'] } : pc ? { viewport: { width: 1366, height: 768 } } : { viewport: { width: 402, height: 874 }, isMobile: true, hasTouch: true });
  await turbo(ctx);
  const pg = await ctx.newPage(), errs = [];
  pg.on('pageerror', e => errs.push(e.message));
  await pg.route('http://wh.test/**', r => { const u = new URL(r.request().url()); const f = u.pathname === '/' ? file : path.join(ROOT, 'games', 'wildhaven', u.pathname);
    if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' }); r.fulfill({ status: 200, body: fs.readFileSync(f), contentType: f.endsWith('.webp') ? 'image/webp' : 'text/html' }); });
  await pg.addInitScript(() => { try { localStorage.clear(); } catch (e) { } });
  await pg.goto('http://wh.test/');
  await pg.waitForTimeout(400);
  const done = [], log = []; let taps = 0, idle = 0, maxLit = 0, shot = 0;
  for (let i = 0; i < 7000 && done.length < until.length; i++) {
    const t = await pg.evaluate(() => {
      const vis = e => { if (!e) return null; const r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4 && !e.disabled && !e.closest('[hidden]') && r.top < innerHeight && r.bottom > 0 ? { x: r.left + r.width / 2, y: r.top + r.height / 2, d: (e.getAttribute('data-act') || e.getAttribute('data-hand') || e.getAttribute('data-cell') || e.id || e.className.baseVal || e.className).toString().slice(0, 34) } : null; };
      const se = document.querySelector('#gxse:not([hidden])');
      if (se && se.classList.contains('gxse-res')) { const id = window.WHJ && WHJ.active && WHJ.active() ? null : null; return { end: (se.textContent || '').slice(0, 60), go: vis([...se.querySelectorAll('.gxse-go, button')].filter(x => /next|map|continue|try/i.test(x.textContent))[0] || se.querySelector('.gxse-go')) }; }
      if (se) return vis(se.querySelector('.gxse-go'));
      const ti = document.querySelector('#wh-title:not([hidden]) #wh-start, #wh-title:not([hidden]) #wh-cont'); if (ti) return vis(ti);
      const ov = document.querySelector('.gxc:not([hidden])');
      if (ov) return vis(ov.querySelector('.gxc-sheet .gxc-btn.go') || ov.querySelector('.gxc-scene .gxc-btn.go') || ov.querySelector('.gxc-boss .gxc-btn.go') || ov.querySelector('.gxc-node.next'));
      const dr = document.querySelector('.gx-drawer.open [data-gx-primary]'); if (dr) return vis(dr);
      const G = window.WHP && WHP.game(); if (!G || !WHP.idle()) return null;
      const lit = [...document.querySelectorAll('#wht .wht-lit, #wht .wh-hex.wh-legal')].filter(e => vis(e)).length;
      const ev = document.querySelector('#wht #wh-event .wh-evopt'); if (ev) return Object.assign(vis(ev), { lit });
      const h = WHT.hint(); if (h && vis(h)) return Object.assign(vis(h), { lit, hint: 1 });
      const e = [...document.querySelectorAll('#wht .wht-lit, #wht .wh-hex.wh-legal')].filter(x => vis(x))[0];
      return e ? Object.assign(vis(e), { lit }) : null;
    });
    if (t && t.end) {
      const id = await pg.evaluate(() => { try { const s = JSON.parse(localStorage.getItem('gns-campaign-wildhaven') || '{}'); return s.last || ''; } catch (e) { return ''; } });
      if (!done.includes(id) && until.includes(id)) { done.push(id); log.push('END ' + id + ': ' + t.end.replace(/\s+/g, ' ')); }
      if (done.length >= until.length) break;
      if (t.go) { if (pc) await pg.mouse.click(t.go.x, t.go.y); else await pg.touchscreen.tap(t.go.x, t.go.y); taps++; }
      await pg.waitForTimeout(150); continue;
    }
    if (!t) { idle++; if (idle > 400) { log.push('STUCK'); if (shots) await pg.screenshot({ path: path.join(shots, 'stuck-' + (pc ? 'pc' : 'phone') + '.jpg'), quality: 60 }); break; } await pg.waitForTimeout(120); continue; }
    idle = 0; maxLit = Math.max(maxLit, t.lit || 0);
    if (pc) await pg.mouse.click(t.x, t.y); else await pg.touchscreen.tap(t.x, t.y);
    taps++; log.push(t.d); await pg.waitForTimeout(90);
    if (shots && taps % 40 === 0) await pg.screenshot({ path: path.join(shots, 'blind-' + (pc ? 'pc' : 'phone') + '-' + String(shot++).padStart(2, '0') + '.jpg'), quality: 60 });
  }
  const ok = done.length >= until.length && !errs.length;
  console.log(JSON.stringify({ result: ok ? 'PASS' : 'FAIL', reached: done, taps, errors: errs.slice(0, 5), ends: log.filter(x => /^END|STUCK/.test(x)), last: log.slice(-12) }));
  await b.close(); process.exit(ok ? 0 : 1);
})();
