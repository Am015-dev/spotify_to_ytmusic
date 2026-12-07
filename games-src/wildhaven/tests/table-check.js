// Tabletop acceptance (games-src/TABLETOP-SPEC.md tests a + b) on phone 402x874 and PC 1366x768:
//  (a) in 10 sampled states the main screen shows <= 4 top icons + <= 1 text line, and NO other non-table element (toast, banner, bubble, chip, HUD);
//  (b) no position:fixed/absolute element outside the table covers the board, except the card zoom and windows (none open while sampling).
// States: a quick game played by tapping the lit thing (keep, turn, build supply, build ghost, animals, cards, rival turn, ...), journey
// scenario 1 (starter table) and lesson 1. Exit 1 on any violation.
//   node games-src/wildhaven/tests/table-check.js [--pc] [--file /abs/wildhaven.html]
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..', '..');
const { chromium } = require(path.join(ROOT, 'games-src', 'node_modules', 'playwright'));
const a = process.argv.slice(2), pc = a.includes('--pc');
const file = a.includes('--file') ? a[a.indexOf('--file') + 1] : path.join(ROOT, 'games-src', 'wildhaven', 'wildhaven.html');
(async () => {
  const b = await chromium.launch({ executablePath: fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined });
  const ctx = await b.newContext(pc ? { viewport: { width: 1366, height: 768 } } : { viewport: { width: 402, height: 874 }, isMobile: true, hasTouch: true });
  const pg = await ctx.newPage(), errs = [];
  pg.on('pageerror', e => errs.push(e.message));
  await pg.route('http://wh.test/**', r => { const u = new URL(r.request().url()); const f = u.pathname === '/' ? file : path.join(ROOT, 'games', 'wildhaven', u.pathname);
    if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' }); r.fulfill({ status: 200, body: fs.readFileSync(f), contentType: f.endsWith('.webp') ? 'image/webp' : 'text/html' }); });
  await pg.addInitScript(() => { try { localStorage.clear(); localStorage.setItem('wh-speed', 'fast'); localStorage.setItem('wh-mute', '1'); } catch (e) { } });
  await pg.goto('http://wh.test/?fx=1'); await pg.waitForTimeout(500);
  const measure = () => pg.evaluate(() => {
    const vis = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 2 && r.height > 2 && s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0.05 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; };
    const tbl = document.querySelector('#wht'), bar = document.querySelector('.gx-bar'), board = document.querySelector('#wht .wht-boardwrap');
    const icons = [...bar.querySelectorAll('button, a')].filter(vis).length;
    const barText = [...bar.childNodes].filter(n => n.nodeType === 1 && vis(n) && !/BUTTON|A/.test(n.tagName) && !n.classList.contains('gx-sp') && n.textContent.trim()).map(n => n.tagName + '#' + n.id);
    const lines = [...tbl.querySelectorAll('.wht-line')].filter(e => vis(e) && e.textContent.trim()).map(e => e.textContent.trim());
    const longLine = lines.filter(t => t.split(/\s+/).length > 8);
    const win = (e) => e.closest('.gx-drawer, .wh-zoom, .gx-scrim, #wht, .wh-fly');
    const outside = [...document.querySelectorAll('body > *:not(script):not(.gx-app), .gx-app > *:not(#wht):not(.gx-bar):not(.gx-main)')].filter(e => vis(e) && !win(e)).map(e => (e.id ? '#' + e.id : e.tagName + '.' + e.className).slice(0, 40));
    const br = board && board.getBoundingClientRect();
    const over = br ? [...document.querySelectorAll('body *')].filter(e => { if (!vis(e) || win(e)) return false; const s = getComputedStyle(e); if (s.position !== 'fixed' && s.position !== 'absolute') return false; if (e.contains(board)) return false; const r = e.getBoundingClientRect(); return r.left < br.right && r.right > br.left && r.top < br.bottom && r.bottom > br.top; }).map(e => (e.id ? '#' + e.id : e.tagName + '.' + e.className).slice(0, 40)) : ['no board'];
    const G = WHP.game(), t = G && G.pend[G.pend.length - 1];
    return { k: (t ? t.k : '-') + (WHP.state().ai ? '/rival' : ''), icons, barText, lines, longLine, outside, over, open: !!document.querySelector('.gx-drawer.on') };
  });
  const samples = [], seen = new Set();
  const take = async (tag) => { await pg.waitForTimeout(250); const m = await measure(); if (m.open) return; m.tag = tag; samples.push(m); };
  // 1) quick game: tap the lit thing, sample each new kind of decision
  await pg.evaluate(() => { document.querySelector('#wh-title').hidden = true; WHP.newGame({ rivals: 1, seed: 11 }); }); await pg.waitForTimeout(400);
  let nt = 0;
  for (let i = 0; i < 400 && samples.length < 9; i++) {
    const st = await pg.evaluate(() => { const G = WHP.game(), t = G.pend[G.pend.length - 1], u = WHP.ui(); return (t ? t.k : '') + (WHP.state().ai ? '/rival' : '') + (u.bld ? '/tile' : '') + (u.mv ? '/staged' : ''); });
    if (!seen.has(st)) { seen.add(st); await take('quick ' + st); }
    const opened = await pg.evaluate(() => { const d = document.querySelector('.gx-drawer.on'); if (!d) return ''; const bt = [...d.querySelectorAll('button')].filter(x => x.offsetParent && !/close|×|✕/i.test(x.getAttribute('aria-label') || x.textContent)); if (bt[0]) { bt[0].click(); return 'picked'; } const c = d.querySelector('[aria-label*="lose"]'); if (c) c.click(); return 'closed'; });
    if (opened) { await pg.waitForTimeout(250); continue; }   // a choice that needs a list window: pick its first option like a player
    const tg = await pg.evaluate(() => { if (!WHP.idle()) return null; const v = e => { const r = e.getBoundingClientRect(); return r.width > 2 && r.top < innerHeight && r.bottom > 0; }; window.__r = ((window.__r || 7) * 1103515245 + 12345) % 2147483648; const L = [...document.querySelectorAll('#wht .wht-lit, #wht .wh-hex.wh-legal')].filter(v); const e = L[(window.__r >> 16) % Math.max(1, L.length)]; if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
    if (!tg) { nt++; if (nt === 20) console.log('no target for a while at', st, await pg.evaluate(() => (document.querySelector('#wht .wht-line') || {}).textContent)); await pg.waitForTimeout(300); continue; }
    nt = 0;
    if (pc) await pg.mouse.click(tg.x, tg.y); else await pg.touchscreen.tap(tg.x, tg.y);
    await pg.waitForTimeout(220);
  }
  // 2) journey scenario 1 on its starter table, 3) lesson 1
  await pg.evaluate(() => { WHP.load(WH_SCEN.start('s01', {}, {}), { journey: true, noSave: true }); }); await take('journey s01');
  await pg.evaluate(() => { WHL.play('l1'); }); await pg.waitForTimeout(500); await take('lesson l1');
  await pg.evaluate(() => { WHP.load(WH_SCEN.start('s01', {}, {}, { seed: 7 }), { journey: true, noSave: true }); const G = WHP.game(); while (G.pend[G.pend.length - 1].k === 'keep') WH.apply(G, WH.legal(G)[0]); G.turn = 3 * G.n; WHP.render(); WHJ.eventCard(G); WHP.render(); }); await take('story event on the table');
  await pg.evaluate(() => { const e = document.querySelector('#wh-event'); if (e) e.remove(); WHP.newGame({ rivals: 1, seed: 21 }); }); await pg.waitForTimeout(300);
  await pg.evaluate(() => WHT.setView('disp')); await take('table view: display');
  await pg.evaluate(() => WHT.setView('rival')); await take('table view: rival');
  // (c2) after the rival's turn the table comes back to your zoo by itself (motion on: ?fx=1, normal speed)
  const back = await pg.evaluate(async () => { localStorage.setItem('wh-speed', 'normal'); WHP.newGame({ rivals: 1, seed: 5 }); const w = ms => new Promise(r => setTimeout(r, ms)); await w(300);
    document.querySelector('.wht-tok.wht-prim').click(); await w(500); document.querySelector('[data-act="build"]').click(); await w(400); document.querySelector('.wht-tile.wht-lit').click(); await w(300);
    const hx = document.querySelector('#wht .wh-hex.wh-legal .wh-hit'); hx.dispatchEvent(new MouseEvent('click', { bubbles: true })); let sawRival = false;
    for (let i = 0; i < 40; i++) { await w(250); if (WHT.view() === 'rival') sawRival = true; if (sawRival && WHP.idle() && WHT.view() === 'zoo') return { ok: true, ms: i * 250 }; }
    return { ok: !innerWidth || innerWidth >= 720 ? WHT.view() === 'zoo' : false, view: WHT.view(), sawRival }; });
  console.log('back to your zoo after the rival turn: ' + JSON.stringify(back));
  if (!back.ok) samples.push({ tag: 'rival view stuck', icons: 9, barText: [], lines: [], longLine: [], outside: ['stuck on ' + back.view], over: [] });
  const bad = samples.filter(m => m.icons > 4 || m.barText.length || m.lines.length > 1 || m.longLine.length || m.outside.length || m.over.length);
  samples.forEach(m => console.log((bad.includes(m) ? 'FAIL ' : 'ok   ') + m.tag.padEnd(28) + ' icons ' + m.icons + ' lines ' + m.lines.length + (m.lines[0] ? ' "' + m.lines[0] + '"' : '') + (m.outside.length ? ' outside:' + m.outside.join(',') : '') + (m.over.length ? ' over:' + m.over.join(',') : '') + (m.barText.length ? ' bar:' + m.barText.join(',') : '')));
  const ok = samples.length >= 10 && !bad.length && !errs.length;
  console.log(JSON.stringify({ result: ok ? 'PASS' : 'FAIL', mode: pc ? 'pc' : 'phone', states: samples.length, violations: bad.length, errors: errs.slice(0, 3) }));
  await b.close(); process.exit(ok ? 0 : 1);
})();
