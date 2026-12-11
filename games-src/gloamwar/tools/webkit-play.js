// Basileia in the REAL iPhone engine (WebKit, iPhone 15 device profile): plays a chapter at real speed (?fx=1) with touch taps on the ONE lit
// thing (like the blind tester), a screenshot every ~2 s, and logs dead taps (a tap on the lit thing that changes nothing within 2 s) and
// stuck states (nothing lit and nothing changing for 20 s). Setup once: PLAYWRIGHT_BROWSERS_PATH=/tmp/pwwk node $(npm root -g)/playwright/cli.js install webkit
//   PLAYWRIGHT_BROWSERS_PATH=/tmp/pwwk NODE_PATH=$(npm root -g) node tools/webkit-play.js <url> [chapter=c01] [rounds=2] [outdir]
const { webkit, devices } = require('playwright'), fs = require('fs'), path = require('path');
const shot = (p, o) => p.screenshot({ ...o, timeout: 8000 }).catch(() => null);   // a slow WebKit screenshot must not end the playthrough
const URL0 = process.argv[2], CH = process.argv[3] || 'c01', ROUNDS = +(process.argv[4] || 2), OUT = process.argv[5] || '/tmp/wkplay';
fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await webkit.launch(); const vp = (process.env.VP || '').split('x').map(Number), ctx = await b.newContext({ ...devices['iPhone 15'], ...(vp[1] ? { viewport: { width: vp[0], height: vp[1] } } : {}) }); const p = await ctx.newPage();   // VP=402x874: another iPhone size
  p.on('crash', () => console.error('PAGE CRASH')); const errs = []; p.on('pageerror', e => errs.push(String(e.message).slice(0, 160))); p.on('console', m => { if (m.type() === 'error') errs.push('console ' + m.text().slice(0, 160)); });
  await p.goto(URL0 + (URL0.includes('?') ? '&' : '?') + 'fx=1&seed=' + (process.env.SEED || 7) + '&x=' + Date.now()); await p.waitForTimeout(2500);
  await shot(p, { path: path.join(OUT, '000-title.png') });
  await p.evaluate(w => { try { localStorage.setItem('gw-played', '1'); } catch (e) { } const c = JSON.parse(JSON.stringify(CAMPAIGN.chapters.filter(x => x.id === w)[0])), feats = CAMPX.featsUpTo(CAMPAIGN, w); startGame({ side: c.setup.side || 'D', seed: +(new URLSearchParams(location.search).get('seed') || 7), simple: true, mode: 'camp', deal: function (G) { CAMPX.deal(G, c, {}, null, feats); } }); }, CH);
  const res = { chapter: CH, taps: 0, dead: [], stuck: 0, shots: 0, turns: 0, result: null, errors: errs, shotsTaken: 0 };
  let lastShot = 0, idleSince = Date.now(), n = 0;
  const sig = () => p.evaluate(() => { if (!window.G) return ''; const s = (document.querySelector('.t2say') || {}).textContent || ''; return [G.log.length, G.turn, G.phase, SIMPLE.pending + ':' + JSON.stringify(G.pend || '').length, T2.sel, T2.from, !!document.getElementById('t2zoom'), !!document.getElementById('arcev'), s, window.DIR && DIR.cur ? DIR.cur.id : 0].join('|'); });
  try { for (let g = 0; g < 2500; g++) {
    if (Date.now() - lastShot > +(process.env.SHOTMS || 8000)) { lastShot = Date.now(); await shot(p, { path: path.join(OUT, String(++n).padStart(3, '0') + '.png') }); res.shotsTaken = n; }
    const look = () => p.evaluate(() => {
      if (!window.G) return { none: 1 };
      const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight && getComputedStyle(e).visibility !== 'hidden'; };
      const ctr = e => { const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; };
      const dlg = document.querySelector('#arcev [data-primary], .gxc-btn.go'); if (dlg && vis(dlg)) return { tap: ctr(dlg), what: 'dialog' };
      const bk = document.getElementById('bk'); if (bk && !bk.hidden && bk.querySelector('.bk-x')) return { tap: ctr(bk.querySelector('.bk-x')), what: 'book-close', book: 1 };
      const z = document.getElementById('t2zoom'); if (z) { const pl = z.querySelector('.zc.play'); if (pl && vis(pl)) return { tap: ctr(pl), what: 'zoom-play' }; return { close: 1 }; }
      if (G.win) return { win: { winner: G.win.side, why: G.win.why, turn: G.turn } };
      if (window.DIR && DIR.busy()) return { busy: 1, turn: G.turn, why: [DIR.cur ? 'shot:' + DIR.cur.cap : '', 'q' + DIR.q.length, DIR.homing ? 'homing' : '', DIR.settling ? 'settling' : '', 'pend:' + SIMPLE.pending, 'act:' + sideToAct(G), document.body.classList.contains('scr-on') ? 'covered' : '', T2.fitted ? '' : 'unfitted'].filter(Boolean).join(' ') };
      const pulse = [...document.querySelectorAll('#t2tray .pulse, #t2rim .pulse, #t2mat .pulse, #t2bt .pulse, #company.t2pulse, #t2L path.pulse')].filter(e => e.tagName === 'path' || vis(e));
      const board = document.getElementById('board').getBoundingClientRect();
      const e = pulse[0]; if (!e) return { idle: 1, turn: G.turn, say: (document.querySelector('.t2say') || {}).textContent, why: [document.body.className, 'tray:' + (document.getElementById('t2tray') || {}).innerHTML.length, 'dice:' + document.querySelectorAll('#t2tray .t2d').length + '/' + document.querySelectorAll('#t2tray .t2d.can').length, 'used:' + JSON.stringify((G.used || {})[UI.side] || ''), 'dice:' + JSON.stringify((G.dice || {})[UI.side] || ''), 'phase:' + G.phase, 'pend:' + (G.pend ? G.pend.h : '') + '/' + SIMPLE.pending, 'bt:' + T2.bestTarget, 'sel:' + T2.sel, 'dir:' + (window.DIR ? [DIR.busy(), !!DIR.dec, DIR.homing, DIR.moving].join(',') : ''), 'hold:' + UI.hold + ' my:' + T2.myTurn() + ' act:' + sideToAct(G) + ' log:' + (window.DIR ? DIR.log.slice(-3).map(e => e.ev + (e.why || '')).join(',') : '')].join(' ') };
      let q = e.getBoundingClientRect(); if (e.tagName === 'path') { const rid = Object.keys(T2.tg.r).filter(r => T2.bestTarget === 'r:' + r)[0]; const gg = document.getElementById('rg-' + rid); if (gg) { q = gg.getBoundingClientRect(); try { const pt = gg.ownerSVGElement.createSVGPoint(); pt.x = REG[rid].x; pt.y = REG[rid].y; const sp = pt.matrixTransform(gg.getScreenCTM()); q = { left: sp.x - 1, top: sp.y - 1, width: 2, height: 2 }; } catch (e) { } } }   // tap the region's own anchor (inside the shape), not its box centre
      const x = Math.max(board.left + 6, Math.min(board.right - 6, q.left + q.width / 2)), y = Math.max(board.top + 6, Math.min(innerHeight - 6, q.top + q.height / 2));
      const top = document.elementFromPoint(x, y); const covered = top && !e.contains(top) && !(top.closest && (top.closest('#map') || top === e)) ? (top.id || top.className || top.tagName) : '';
      return { tap: { x: Math.round(x), y: Math.round(y) }, what: (e.id || String(e.className.baseVal != null ? e.className.baseVal : e.className)).slice(0, 30) + (T2.bestTarget ? ' ' + T2.bestTarget : ''), covered: String(covered).slice(0, 40), turn: G.turn };
    });
    let st = await look();
    if (st.none) { await p.waitForTimeout(200); continue; }
    if (st.win) { res.result = st.win; break; }
    if (st.turn) res.turns = st.turn; if (st.turn > ROUNDS) { res.result = 'played ' + ROUNDS + ' rounds'; break; }
    if (st.close) { await p.evaluate(() => T2.zoomClose()); await p.waitForTimeout(300); continue; }
    if (st.busy || st.idle) { if (Date.now() - idleSince > 20000) { res.stuck++; res.stuckAt = st; await shot(p, { path: path.join(OUT, 'stuck-' + res.stuck + '.png') }); idleSince = Date.now(); if (res.stuck > 3) break; } await p.waitForTimeout(250); continue; }
    idleSince = Date.now();
    const before = await sig();
    await p.waitForTimeout(700);   // a person looks before tapping
    { const st2 = await look(); if (st2.tap && st2.what === st.what) st = st2; else if (st2.what !== st.what) continue; }   // the highlight moved on while the person looked: follow the new one   // the camera may have slid while the person looked: tap where the thing is now
    if (st.book) { res.book = (res.book || 0) + 1; (res.bookAfter = res.bookAfter || []).push(res.lastTap || ''); }   // a window a person would close; note what opened it
    else res.lastTap = st.what + ' @' + st.tap.x + ',' + st.tap.y;
    await p.touchscreen.tap(st.tap.x, st.tap.y); res.taps++;
    let changed = false; for (let k = 0; k < 10 && !changed; k++) { await p.waitForTimeout(200); changed = (await sig()) !== before; }
    if (!changed) { res.dead.push({ what: st.what, at: st.tap, covered: st.covered, turn: st.turn, say: (before.split('|')[8] || '').slice(0, 60), diag: await p.evaluate(t => { const e = document.elementFromPoint(t.x, t.y); return { top: e ? e.tagName + '#' + e.id + '.' + String(e.getAttribute('class') || '').slice(0, 40) : 'null', bt: T2.bestTarget, from: T2.from, sel: T2.sel, pend: G.pend ? G.pend.h : '', tg: Object.keys((T2.tg || {}).r || {}).slice(0, 6), busy: !!(window.DIR && DIR.busy()) }; }, st.tap).catch(() => null) }); if (res.dead.length >= 5 && res.dead.slice(-5).every(d => d.turn === st.turn && d.what === st.what)) { res.result = 'stopped: 5 dead taps in a row'; fs.writeFileSync(path.join(OUT, 'res.json'), JSON.stringify(res)); break; } fs.writeFileSync(path.join(OUT, 'res.json'), JSON.stringify(res)); await shot(p, { path: path.join(OUT, 'dead-' + res.dead.length + '.png') }); }
  }
  } catch (e) { res.crash = String(e.message).slice(0, 120); }   // a page crash ends the run but keeps its record
  await shot(p, { path: path.join(OUT, 'zz-end.png') });
  fs.writeFileSync(path.join(OUT, 'res.json'), JSON.stringify(res)); console.log(JSON.stringify(res)); await b.close();
})();
