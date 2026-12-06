// iPhone check: plays lessons 1-5 and a normal turn on a phone with real safe-area insets (CDP override), tapping only the lit
// target / primary, and at EVERY step measures: map height share (visible map svg / viewport), bubbles over the screen (coach, tip,
// cheer, AI banner: max 1), interactive elements in the dock (max 6), text clipped by its box (0).
//   node games-src/wildhaven/tests/iphone-test.js [--size 402x874] [--sat 59 --sab 34] [--pc] [--shots dir] [--only l1,game]
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..', '..');
const { chromium } = require(path.join(ROOT, 'games-src', 'node_modules', 'playwright'));
const { turbo } = require(path.join(ROOT, 'games-src', 'scripts', 'turbo'));
const a = process.argv.slice(2), arg = (k, d) => { const i = a.indexOf(k); return i > -1 ? a[i + 1] : d; };
const pc = a.includes('--pc'), [W, H] = arg('--size', pc ? '1366x768' : '402x874').split('x').map(Number), SAT = +arg('--sat', 0), SAB = +arg('--sab', 0);
const SHOTS = arg('--shots', ''), ONLY = arg('--only', 'l1,l2,l3,l4,l5,game').split(','), MINMAP = pc ? 0.5 : 0.55;
const file = path.join(ROOT, 'games-src', 'wildhaven', 'wildhaven.html');
const MEASURE = () => {
  const vis = e => { if (!e || e.closest('[hidden]')) return false; const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < 0.05) return false; const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2; };
  const svg = document.querySelector('#wh-map svg.wh-mapsvg'), m = document.querySelector('#wh-map');
  let map = 0; if (svg && m) { const r = svg.getBoundingClientRect(), q = m.getBoundingClientRect(); map = Math.max(0, Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top)) / innerHeight; }
  const bub = ['#wh-coach', '.wh-tip', '#wh-cheer.wh-cheer-on', '#wh-banner'].map(s => [...document.querySelectorAll(s)].filter(vis).length).reduce((x, y) => x + y, 0);
  const dock = document.querySelector('#dock');
  const btns = dock ? [...dock.querySelectorAll('button:not(.wh-cinfo)')].filter(b => !b.disabled && vis(b)) : [];
  const clip = [];
  document.querySelectorAll('#dock *, #wh-left *, #wh-lgoal *, #wh-coach *, .gx-bar *').forEach(e => {
    if (!vis(e) || ![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) return;
    const r = document.createRange(); r.selectNodeContents(e); const t = r.getBoundingClientRect();
    for (let p = e; p && p !== document.body; p = p.parentElement) { const s = getComputedStyle(p); if (s.overflow !== 'visible' || s.overflowX !== 'visible' || s.overflowY !== 'visible') {
      if (p.scrollWidth > p.clientWidth + 2 && /auto|scroll/.test(s.overflowX)) break;   // a scrolling row: its content may run off by design
      const b = p.getBoundingClientRect(); if (t.top < b.top - 1 || t.bottom > b.bottom + 1 || t.left < b.left - 1 || t.right > b.right + 1) clip.push(e.textContent.trim().slice(0, 24) + ' [' + String(e.className).slice(0, 14) + ']'); break; } }
    if (t.bottom > innerHeight + 1 || t.top < -1) clip.push('offscreen ' + e.textContent.trim().slice(0, 20));
  });
  const ph = document.body.getAttribute('data-ph') || '';
  return { map: +map.toFixed(3), bub, btn: btns.length, btnNames: btns.map(b => (b.getAttribute('aria-label') || b.textContent).trim().slice(0, 14)), clip, ph };
};
const NEXT = () => {
  const vis = e => { if (!e) return null; const r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4 && !e.disabled && !e.closest('[hidden]') && getComputedStyle(e).display !== 'none' ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; };
  const se = document.querySelector('#gxse:not([hidden])');
  if (se) return /next|journey|map|again|play/i.test((se.querySelector('.gxse-go') || {}).textContent || '') ? { done: true } : vis(se.querySelector('.gxse-go'));
  const fin = document.querySelector('#wh-fgo'); if (fin) return vis(fin);
  const ring = document.querySelector('.wh-coach-t'); if (ring) return vis((ring.querySelector && ring.querySelector('.wh-hit')) || ring);
  const go = vis(document.querySelector('#wh-go:not(:disabled)')); if (go) return go;
  for (const q of ['#wh-map .wh-hex.wh-legal .wh-hit', '#wh-hand .wh-card.wh-ok', '.wh-chip.wh-ok:not(.wh-sel)', '.wh-choice', '.wh-act.wh-ok']) { const e = [...document.querySelectorAll(q)].map(vis).filter(Boolean); if (e.length) return e[0]; }
  return null;
};
(async () => {
  const b = await chromium.launch({ executablePath: fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined });
  let bad = 0; const out = [];
  for (const run of ONLY) {
    const ctx = await b.newContext(pc ? { viewport: { width: W, height: H } } : { viewport: { width: W, height: H }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
    await turbo(ctx);
    const pg = await ctx.newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message));
    if (SAT || SAB) { const cdp = await ctx.newCDPSession(pg); await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: SAT, bottom: SAB, left: 0, right: 0 } }).catch(e => console.log('inset override failed', e.message)); }
    await pg.route('http://wh.test/**', r => { const u = new URL(r.request().url()); const f = u.pathname === '/' ? file : path.join(ROOT, 'games', 'wildhaven', u.pathname);
      if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' }); r.fulfill({ status: 200, body: fs.readFileSync(f), contentType: f.endsWith('.webp') ? 'image/webp' : 'text/html' }); });
    await pg.addInitScript(() => { try { localStorage.clear(); localStorage.setItem('wh-speed', 'fast'); localStorage.setItem('wh-words-seen', '{}'); } catch (e) { } });
    await pg.goto('http://wh.test/'); await pg.waitForTimeout(400);
    await pg.evaluate(id => { document.querySelector('#wh-title').hidden = true; if (id === 'game') WHP.newGame({}); else WHL.play(id); }, run);
    await pg.waitForTimeout(400);
    let worst = { map: 9, bub: 0, btn: 0 }, steps = 0, done = false, clips = new Set(), shots = 0, humanTurns = 0;
    for (let i = 0; i < 70 && !done; i++) {
      const st = await pg.evaluate(() => ({ se: !!document.querySelector('#gxse:not([hidden])'), fin: !!document.querySelector('#wh-finale'), ai: WHP.state().ai, k: (G.pend[G.pend.length - 1] || {}).k, seat: (G.pend[G.pend.length - 1] || {}).seat, turn: G.turn }));
      if (run === 'game' && st.k === 'turn' && st.seat === 0 && !st.ai) { humanTurns++; if (humanTurns > 3) break; }
      if (!st.se && !st.fin && !st.ai) {
        const m = await pg.evaluate(MEASURE); steps++;
        worst.map = Math.min(worst.map, m.map); worst.bub = Math.max(worst.bub, m.bub); if (m.btn > worst.btn) { worst.btn = m.btn; worst.btnNames = m.btnNames.join('|'); worst.btnPh = m.ph; }
        m.clip.forEach(c => clips.add(c)); if (process.env.IPH_DEBUG) console.log(run, i, m.ph, m.map, m.btn);
        if (SHOTS && shots < 14) { fs.mkdirSync(SHOTS, { recursive: true }); await pg.screenshot({ path: path.join(SHOTS, `${run}-${String(i).padStart(2, '0')}-${m.ph || 'x'}.png`) }); shots++; }
      }
      const t = await pg.evaluate(NEXT);
      if (t && t.done) { done = true; break; }
      if (!t) { await pg.waitForTimeout(200); continue; }
      if (pc) await pg.mouse.click(t.x, t.y); else await pg.touchscreen.tap(t.x, t.y);
      await pg.waitForTimeout(160);
    }
    const ok = (done || run === 'game') && worst.map >= MINMAP && worst.bub <= 1 && worst.btn <= 6 && !clips.size && !errs.length;
    if (!ok) bad++;
    out.push(`${ok ? 'PASS' : 'FAIL'} ${run} ${W}x${H}${SAT ? ' sat' + SAT + '/sab' + SAB : ''}: steps ${steps}, ${done ? 'finished' : run === 'game' ? 'turns played' : 'NOT finished'}, min map ${(worst.map * 100).toFixed(1)}%, max bubbles ${worst.bub}, max dock buttons ${worst.btn}${worst.btn > 6 ? ' (' + worst.btnPh + ': ' + worst.btnNames + ')' : ''}, clipped ${clips.size ? [...clips].join(' / ') : 0}${errs.length ? ', errors ' + errs.join(' | ') : ''}`);
    await ctx.close();
  }
  await b.close(); console.log(out.join('\n')); process.exit(bad ? 1 : 0);
})();
