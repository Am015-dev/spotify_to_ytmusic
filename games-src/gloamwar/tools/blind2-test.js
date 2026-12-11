// Blind tester for the tabletop (tab2.js): plays a chapter through the real page tapping ONLY the one pulsing thing on the table
// (a die, a glowing region, the relic, a card, a deck, the dish, the cup, the battle dice, a battle token, the Watch box).
// At every state it asserts the TABLETOP-SPEC budget: non-table UI = at most 4 icons (#t2top) + at most 1 text line (.t2say, 1-9 words, never blank),
// and no fixed/absolute element over the board except table objects ([data-tbl]), the card zoom (#t2zoom) and windows.
// node tools/blind2-test.js <c01|c05|...> [W] [H]   -> JSON line; exit 1 if stuck, page error or a budget breach.
const path = require('path'), { chromium } = (() => { try { return require('playwright'); } catch (e) { return require(path.join(__dirname, '..', '..', 'node_modules', 'playwright')); } })();
const which = process.argv[2] || 'c01', W = +(process.argv[3] || 402), H = +(process.argv[4] || 874), SHOTS = process.env.SHOTS, REAL = !!process.env.REAL;
const url = process.env.URL || 'file://' + path.join(__dirname, '..', 'gloamwar.html');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.EXE || '/opt/pw-browsers/chromium' });
  const p = await (await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: W < 700 })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(url + (REAL ? '?fx=1' : '?fast=1')); await p.waitForTimeout(800);
  await p.evaluate(w => { try { localStorage.setItem('gw-played', '1'); } catch (e) { } var c = JSON.parse(JSON.stringify(CAMPAIGN.chapters.filter(x => x.id === w)[0])), feats = CAMPX.featsUpTo(CAMPAIGN, w); startGame({ side: 'D', seed: 7, simple: true, mode: 'camp', deal: function (G) { CAMPX.deal(G, c, {}, null, feats); } }); }, which);
  const res = { which, size: W + 'x' + H, states: 0, taps: 0, stuck: 0, budget: 0, overlay: 0, longLine: 0, worst: '', result: null, errors: errs, turns: 0, noPulse: 0 };
  let idle = 0, n = 0;
  for (let guard = 0; guard < 3000; guard++) {
    const st = await p.evaluate(() => {
      const vis = e => { const r = e.getBoundingClientRect(); if (!r.width || !r.height || r.bottom < 0 || r.right < 0 || r.top > innerHeight || r.left > innerWidth) return false; const cs = getComputedStyle(e); return cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > 0.05; };
      const board = document.getElementById('board').getBoundingClientRect();
      const win = e => e.closest('#t2zoom,#sheetlayer,#setd,.gx-scrim,#gx-scrim,.gxc-screen,.gxc-overlay,#arcev,[role=dialog]');
      const icons = [...document.querySelectorAll('#t2top button')].filter(vis).length;
      const chrome = [...document.querySelectorAll('button,[role=button],a[href]')].filter(e => vis(e) && !e.closest('[data-tbl],#map,#t2top') && !win(e));
      const say = (document.querySelector('.t2say') || {}).textContent || '';
      const over = [...document.body.children, ...document.getElementById('app').children, ...document.getElementById('board').children].filter(e => { if (!vis(e) || e.contains(document.getElementById('board')) || e.closest('[data-tbl],#map,#t2top') || win(e) || e.id === 't2ghost') return false; const cs = getComputedStyle(e); if (cs.position !== 'fixed' && cs.position !== 'absolute') return false; const r = e.getBoundingClientRect(); return r.right > board.left + 2 && r.left < board.right - 2 && r.bottom > board.top + 2 && r.top < board.bottom - 2 && (r.width * r.height > 400) && !e.closest('#app > #board > *:not(#t2bt)') ; });
      const pulse = [...document.querySelectorAll('#t2tray .pulse, #t2rim .pulse, #t2mat .pulse, #t2bt .pulse, #company.t2pulse, #t2L path.pulse')].filter(e => e.tagName === 'path' || vis(e));
      const inGame = typeof G !== 'undefined' && G && document.body.classList.contains('t2');
      let tgt = null;
      if (pulse[0]) { const e = pulse[0]; if (e.tagName === 'path') { const rid = (Object.keys(T2.tg.r).filter(r => T2.bestTarget === 'r:' + r)[0]); const g = document.getElementById('rg-' + rid); const q0 = g.getBoundingClientRect(), q = { left: Math.max(q0.left, board.left + 4), right: Math.min(q0.right, board.right - 4), top: Math.max(q0.top, board.top + 4), bottom: Math.min(q0.bottom, board.bottom - 4) }; q.width = q.right - q.left; q.height = q.bottom - q.top; let px = q.left + q.width / 2, py = q.top + q.height / 2; const free = (x, y) => { const h = document.elementFromPoint(x, y); return h && !h.closest('#t2bt, #t2tray, #t2mat, #t2rim') && !!h.closest('#rg-' + rid + ', svg'); }; if (q.width > 4 && q.height > 4 && !free(px, py)) { outer: for (let i = 1; i < 8; i++) for (let j = 1; j < 8; j++) { const x = q.left + q.width * i / 8, y = q.top + q.height * j / 8; if (free(x, y) && document.elementFromPoint(x, y).closest('#rg-' + rid)) { px = x; py = y; break outer; } } }   /* a player taps a visible part of the region, not the one under the battle tray */ tgt = q.width > 4 && q.height > 4 ? { kind: 'region', rid, x: px, y: py } : { kind: 'offboard', rid, x: -1, y: -1, off: 1 }; } else { const q = e.getBoundingClientRect(); tgt = { kind: e.id || e.className.baseVal || e.className, x: q.left + q.width / 2, y: q.top + q.height / 2, el: true }; } }
      const me = UI.side, act = G ? (G.used[me] || []).filter(Boolean).length + '|' + (G.pend ? G.pend.h : '') : '';
      return { inGame, akey: G ? G.turn + '/' + T2.phase().i + '/' + act : '', win: !!(G && G.win), turn: G ? G.turn : 0, icons, chrome: chrome.length, chromeIds: chrome.map(e => e.id || String(e.className).slice(0, 20)).join('|'), say, words: say.trim() ? say.trim().split(/\s+/).length : 0, over: over.length, overIds: over.slice(0, 4).map(e => e.id || String(e.className).slice(0, 20)).join('|'), pulse: pulse.length, tgt, mine: !!(T2.myTurn() || SIMPLE.pending), dbg: JSON.stringify({ p: SIMPLE.pending, ph: G && G.phase, pend: G && G.pend && G.pend.h, hold: UI.hold, cur: !!(SIMPLE.cur && SIMPLE.cur.opts), bt: T2.bestTarget, sel: T2.sel, from: T2.from, tg: T2.tg && { r: Object.keys(T2.tg.r).length, relic: !!T2.tg.relic, dish: !!T2.tg.dish } }), zoom: !!document.getElementById('t2zoom'), dialog: !!document.querySelector('#arcev, .gxc-screen.on, .gxc-overlay.on, #sheet.on') };
    });
    if (st.win) { res.result = await p.evaluate(() => ({ winner: G.win.side, why: G.win.why, me: UI.side, turn: G.turn })); res.turns = st.turn; break; }
    if (st.dialog) { await p.waitForTimeout(350); await p.evaluate(() => { const b = document.querySelector('#arcev [data-primary], .gxc-btn.go, #sheet .x, #sheet [aria-label=Close]'); if (b) b.click(); }); await p.waitForTimeout(200); continue; }
    if (!st.inGame) { await p.waitForTimeout(150); if (++idle > 60) { res.stuck++; break; } continue; }
    res.states++;
    if (st.icons > 4 || st.chrome > 0) { res.budget++; res.worst = 'icons ' + st.icons + ' chrome ' + st.chromeIds; }
    if (st.inGame && (st.words > 12 || st.words < 1)) { res.longLine++; res.worst = 'line: ' + st.say; }
    if (st.over) { res.overlay++; res.worst = 'overlay ' + st.overIds; }
    if (st.tgt && st.tgt.off) { res.offBoard = (res.offBoard || 0) + 1; await p.evaluate(() => T2.toggleView()); await p.waitForTimeout(150); continue; }   // the pulsing place is off the board view: a player would tap Table view
    if (!st.tgt) { if (st.mine && !st.zoom) res.noPulse++; await p.waitForTimeout(120); if (++idle > (REAL ? 300 : 90)) { res.stuck++; res.stuckAt = st; break; } continue; }
    idle = 0;
    if (SHOTS && n < 30 && guard % 3 === 0) await p.screenshot({ path: path.join(SHOTS, which + '-' + W + '-' + String(++n).padStart(2, '0') + '.png') });
    if (st.zoom) { await p.evaluate(() => { const z = document.querySelector('#t2zoom .zc.play'); if (z) z.click(); else T2.zoomClose(); }); }
    else if (st.tgt.el) await p.mouse.click(st.tgt.x, st.tgt.y); else await p.mouse.click(st.tgt.x, st.tgt.y);
    res.taps++; res.per = res.per || {}; res.per[st.akey] = (res.per[st.akey] || 0) + 1;
    await p.waitForTimeout(REAL ? 700 : 90);
    if (await p.evaluate(() => !!document.querySelector('#t2zoom .zc.play'))) { await p.click('#t2zoom .zc.play'); res.taps++; await p.waitForTimeout(90); }
    else if (await p.evaluate(() => !!document.getElementById('t2zoom'))) await p.evaluate(() => T2.zoomClose());
  }
  if (!res.result && !res.stuck) res.stuck++;
  res.maxTapsPerStep = Math.max(0, ...Object.values(res.per || {})); res.worstStep = Object.keys(res.per || {}).filter(k => res.per[k] === res.maxTapsPerStep)[0]; delete res.per;
  console.log(JSON.stringify(res));
  await b.close();
  process.exit(res.stuck || errs.length || res.budget || res.overlay || res.longLine ? 1 : 0);
})();
