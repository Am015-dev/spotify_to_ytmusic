// FOLLOW check (owner 7 Dec: "the turns and game should be easy to follow"). Phone 402x874 with iPhone insets 59/34, or --pc 1366x768.
// Plays a quick game (you vs 1 rival, motion on, fast speed) by tapping the lit thing, and at every poll asserts:
//  (1) the turn mat's lit step == the engine phase (pick / do / rival / break) and the seat marker names whose turn it is;
//  (2) the caption is never empty and has 4-9 words;
//  (3) every state change (money, appeal, conservation, reputation, building, animal, hand, display, break marker) got a gold ring;
//  (4) your board (or the rival's, during its turn) covers >= 60% of the viewport;
//  (5) <= 10 visible numbers on the table (10+ sampled states; the price tags on building-supply tiles are not counted: they are the choice itself);
//  (6) non-table UI = <= 4 top icons + the mat, no other element outside the table.
// Also samples journey scenario 1 (starter table). Exit 1 on any violation.   node games-src/wildhaven/tests/follow-check.js [--pc] [--file x.html]
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..', '..');
const { chromium } = require(path.join(ROOT, 'games-src', 'node_modules', 'playwright'));
const a = process.argv.slice(2), pc = a.includes('--pc');
const file = a.includes('--file') ? a[a.indexOf('--file') + 1] : path.join(ROOT, 'games-src', 'wildhaven', 'wildhaven.html');
const seed = +(a.includes('--seed') ? a[a.indexOf('--seed') + 1] : 11);
(async () => {
  const b = await chromium.launch({ executablePath: fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined });
  const ctx = await b.newContext(pc ? { viewport: { width: 1366, height: 768 } } : { viewport: { width: 402, height: 874 }, isMobile: true, hasTouch: true });
  const pg = await ctx.newPage(), errs = [];
  if (!pc) { const cdp = await ctx.newCDPSession(pg); await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 59, bottom: 34, left: 0, right: 0 } }).catch(() => { }); }
  pg.on('pageerror', e => errs.push(e.message));
  await pg.route('http://wh.test/**', r => { const u = new URL(r.request().url()); const f = u.pathname === '/' ? file : path.join(ROOT, 'games', 'wildhaven', u.pathname);
    if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' }); r.fulfill({ status: 200, body: fs.readFileSync(f), contentType: f.endsWith('.webp') ? 'image/webp' : 'text/html' }); });
  await pg.addInitScript(() => { try { localStorage.clear(); localStorage.setItem('wh-speed', 'fast'); localStorage.setItem('wh-mute', '1'); } catch (e) { } });
  await pg.goto('http://wh.test/?fx=1'); await pg.waitForTimeout(600);
  // in-page monitor: snapshot after every render; a change must be followed by a gold ring of its kind
  await pg.evaluate(() => {
    const snap = G => ({ G, m: G.pl.map(p => p.money), ap: G.pl.map(p => p.appeal), cons: G.pl.map(p => p.cons), rep: G.pl.map(p => p.rep), nb: G.pl.map(p => p.bld.length), nz: G.pl.map(p => p.zoo.length), h: G.pl.map(p => p.hand.join()), d: G.disp.join(), brk: G.brk, turn: G.turn });
    window.__mon = { pending: [], miss: [], ok: 0, prev: null };
    WHP.hooks.render.push(G => { const M = window.__mon; if (!G) return; const s = snap(G), p = M.prev; M.prev = s; if (!p || p.G !== G || s.turn > p.turn + 1) return;
      const c = []; for (let i = 0; i < G.n; i++) { if (s.m[i] !== p.m[i]) c.push('money'); if (s.ap[i] !== p.ap[i]) c.push('appeal'); if (s.cons[i] !== p.cons[i]) c.push('cons'); if (s.rep[i] !== p.rep[i]) c.push('rep'); if (s.nb[i] > p.nb[i]) c.push('build'); if (s.nz[i] > p.nz[i]) c.push('animal'); if (s.h[i] !== p.h[i]) c.push('hand'); }
      if (s.d !== p.d) c.push('display'); if (s.brk !== p.brk && G.brkMax) c.push('break');
      if (c.length) M.pending.push({ c: [...new Set(c)], r0: WHT.rings().length, t: Date.now() }); });
    setInterval(() => { const M = window.__mon, now = Date.now(); M.pending = M.pending.filter(x => { if (now - x.t < 400) return true; const got = new Set(WHT.rings().slice(x.r0).map(r => r.why)); const miss = x.c.filter(k => !got.has(k)); if (miss.length) M.miss.push(miss.join('+')); else M.ok++; return false; }); }, 150);
  });
  const measure = () => pg.evaluate(() => {
    const vis = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 2 && r.height > 2 && s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0.05 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; };
    const G = WHP.game(), t = G && G.pend[G.pend.length - 1], H = WHP.seat(), st = WHP.state();
    const BRK = /^(break|handLimit|breakReset|income|breakEnd)$/;
    let want = !t || G.over ? 'pick' : G.pend.some(e => BRK.test(e.k)) ? 'break' : st.aiPre ? 'do' : (st.ai || (t.seat !== H && G.seats[t.seat].ai)) ? 'rival' : ((t.k === 'turn' && !WHP.ui().act) || t.k === 'keep') ? 'pick' : 'do';
    const now = document.querySelector('#wht .wht-step.wht-now'), seatTxt = (document.querySelector('#wht .wht-seatmark') || {}).textContent || '';
    const cap = (document.querySelector('#wht .wht-line') || {}).textContent || '', words = cap.trim().split(/\s+/).filter(Boolean).length;
    const mySeat = want !== 'rival' && !(want === 'break' && t && t.seat !== H);
    const big = document.querySelector('#wht .wht-center > .wht-big'), br = big ? big.getBoundingClientRect() : { width: 0, height: 0 };
    let nums = 0, numList = []; const w = document.createTreeWalker(document.querySelector('#wht'), NodeFilter.SHOW_TEXT);
    for (let n; (n = w.nextNode());) { const tx = n.textContent.trim(); if (!/\d/.test(tx)) continue; const e = n.parentElement; if (!e || !vis(e) || e.closest('.wht-tok,.wht-evcard,.wht-tcost')) continue; const k = (tx.match(/\d+/g) || []).length; nums += k; numList.push(tx); }
    const bar = document.querySelector('.gx-bar'), icons = [...bar.querySelectorAll('button, a')].filter(vis).length;
    const win = e => e.closest('.gx-drawer, .wh-zoom, .gx-scrim, #wht, #wh-event, .gx-tip, .wh-fly, .wht-fly');
    const outside = [...document.querySelectorAll('body > *:not(script):not(.gx-app), .gx-app > *:not(#wht):not(.gx-bar):not(.gx-main)')].filter(e => vis(e) && !win(e)).map(e => (e.id ? '#' + e.id : e.tagName + '.' + e.className).slice(0, 40));
    return { k: t ? t.k : '-', want, step: now ? now.getAttribute('data-step') : 'none', seatOk: mySeat ? /Your turn|Game over/.test(seatTxt) : !/Your turn/.test(seatTxt) && /turn/.test(seatTxt), seatTxt, cap, words,
      area: br.width * br.height / (innerWidth * innerHeight), bsz: Math.round(br.width) + 'x' + Math.round(br.height) + ' win ' + innerWidth + 'x' + innerHeight + ' app ' + Math.round(document.querySelector('.gx-app').getBoundingClientRect().height), nums, numList, icons, outside, open: !!document.querySelector('.gx-drawer.on'), over: !!G.over };
  });
  const windows = [], bad = [], seenSteps = new Set(), numStates = [], areas = [];
  let samples = 0;
  const check = async (tag) => {
    const m = await measure(); if (m.open) return m; samples++;
    seenSteps.add(m.step);
    if (m.step !== m.want) bad.push(tag + ': mat step ' + m.step + ' but engine ' + m.want + ' (' + m.k + ')');
    if (!m.seatOk) bad.push(tag + ': seat marker "' + m.seatTxt + '" during ' + m.want);
    if (!m.cap.trim() || m.words < 4 || m.words > 9) bad.push(tag + ': caption "' + m.cap + '" (' + m.words + ' words)');
    if (m.area < 0.6) bad.push(tag + ': board covers ' + (m.area * 100).toFixed(0) + '% (' + m.k + ') ' + m.bsz);
    if (m.nums > 10) bad.push(tag + ': ' + m.nums + ' numbers on the table: ' + m.numList.join(' | '));
    if (m.icons > 4 || m.outside.length) bad.push(tag + ': ' + m.icons + ' icons, outside: ' + m.outside.join(','));
    areas.push(m.area); if (numStates.length < 40) numStates.push(m.nums);
    return m;
  };
  await pg.evaluate((seed) => { document.querySelector('#wh-title').hidden = true; WHP.newGame({ rivals: 1, seed }); }, seed); await pg.waitForTimeout(500);
  let nt = 0, rivalSeen = 0, turns = 0;
  for (let i = 0; i < 700; i++) {
    const m = await check('quick #' + i);
    if (m.open) {   // a window opened (a choice that needs a list): pick its first option like a player would, else close it
      const w = await pg.evaluate(() => { const d = document.querySelector('.gx-drawer.on'); const t = (d.querySelector('h2,h3,.gx-dtitle') || d).textContent.trim().slice(0, 40); const bt = [...d.querySelectorAll('button')].filter(x => x.offsetParent && !/close|×|✕/i.test(x.getAttribute('aria-label') || x.textContent)); if (bt[0]) { bt[0].click(); return 'picked in ' + t; } const c = d.querySelector('[aria-label*="lose"]'); if (c) c.click(); return 'closed ' + t; });
      if (!windows.includes(w)) windows.push(w); await pg.waitForTimeout(300); continue;
    }
    if (m.want === 'rival') rivalSeen++;
    const done = await pg.evaluate(() => { const G = WHP.game(); return G.over || Math.floor(G.turn / G.n) >= 7; }); if (done) break;
    const tg = await pg.evaluate(() => { if (!WHP.idle()) return null; const v = e => { const r = e.getBoundingClientRect(); return r.width > 2 && r.top < innerHeight && r.bottom > 0; }; window.__r = ((window.__r || 7) * 1103515245 + 12345) % 2147483648; const L = [...document.querySelectorAll('#wht .wht-lit, #wht .wh-hex.wh-legal')].filter(v); const e = L[(window.__r >> 16) % Math.max(1, L.length)]; if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
    if (!tg) { nt++; if (nt > 60) { bad.push('stuck: no lit target for 60 polls at ' + m.k); break; } await pg.waitForTimeout(250); continue; }
    nt = 0;
    if (pc) await pg.mouse.click(tg.x, tg.y); else await pg.touchscreen.tap(tg.x, tg.y);
    await pg.waitForTimeout(260);
  }
  turns = await pg.evaluate(() => Math.floor(WHP.game().turn / WHP.game().n));
  await pg.waitForTimeout(800);
  // starter table: journey scenario 1, first frames
  await pg.evaluate(() => { WHP.load(WH_SCEN.start('s01', {}, {}, { seed: 7 }), { journey: true, noSave: true }); }); await pg.waitForTimeout(700); await check('journey s01 keep');
  await pg.evaluate(() => { document.querySelector('#wht .wht-tok.wht-prim') && document.querySelector('#wht .wht-tok.wht-prim').click(); }); await pg.waitForTimeout(700); await check('journey s01 turn');
  const mon = await pg.evaluate(() => ({ ok: window.__mon.ok, miss: window.__mon.miss.slice(0, 12), nmiss: window.__mon.miss.length }));
  if (mon.nmiss) bad.push('gold ring missing for ' + mon.nmiss + ' of ' + (mon.ok + mon.nmiss) + ' changes: ' + mon.miss.join(', '));
  ['pick', 'do', 'rival', 'break'].forEach(s => { if (!seenSteps.has(s)) bad.push('mat step never seen: ' + s); });
  console.log('rounds played ' + turns + ', samples ' + samples + ', rival polls ' + rivalSeen + ', steps seen ' + [...seenSteps].join(',') + ', rings ok ' + mon.ok + '/' + (mon.ok + mon.nmiss));
  console.log('board area min ' + (Math.min(...areas) * 100).toFixed(1) + '% max numbers ' + Math.max(...numStates));
  bad.slice(0, 25).forEach(x => console.log('FAIL ' + x));
  const ok = !bad.length && !errs.length && samples >= 10;
  console.log(JSON.stringify({ result: ok ? 'PASS' : 'FAIL', mode: pc ? 'pc' : 'phone', samples, violations: bad.length, errors: errs.slice(0, 3) }));
  await b.close(); process.exit(ok ? 0 : 1);
})();
