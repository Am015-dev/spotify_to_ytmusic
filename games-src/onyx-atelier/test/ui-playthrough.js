// Tap-driven full-game check (WebKit iPhone / Chromium PC). Usage: [VP=402x874] [PLAYWRIGHT_BROWSERS_PATH=/tmp/pwwk] NODE_PATH=$(npm root -g) node test/ui-playthrough.js webkit|chromium ai|rand <seed> <outdir>
// Full-game UI playthrough: seat 0 plays by TAPS (move chosen by AI 'normal' or random), rival is the game's AI.
// Per human turn: checks overlaps of visible interactive/text boxes, tiny text, offscreen buttons; shots every N turns.
// node play.js <browser webkit|chromium> <policy ai|rand> <seed> <outdir>
const pw = require('playwright'); const fs = require('fs'); const path = require('path');
const [BR, POL, SEED, OUT] = process.argv.slice(2); fs.mkdirSync(OUT, { recursive: true });
const URL = process.env.URL || 'file:///home/user/spotify_to_ytmusic/games-src/onyx-atelier/onyx-atelier.html';
(async () => {
  let b, ctx;
  if (BR === 'webkit') { b = await pw.webkit.launch(); ctx = await b.newContext(process.env.VP ? { viewport: { width: +process.env.VP.split('x')[0], height: +process.env.VP.split('x')[1] }, deviceScaleFactor: 3, isMobile: true, hasTouch: true } : { ...pw.devices['iPhone 15'] }); }
  else { b = await pw.chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const v = (process.env.VP || '1440x900').split('x'); ctx = await b.newContext({ viewport: { width: +v[0], height: +v[1] } }); }
  const p = await ctx.newPage(); const errs = []; const defects = new Set();
  p.on('pageerror', e => errs.push(String(e.message).slice(0, 200)));
  await p.goto(URL); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('oa_seen', '1'); window.AIDELAY = 0; });
  await p.reload(); await p.evaluate(() => { window.AIDELAY = 0; });
  await p.screenshot({ path: OUT + '/00-title.png' });
  await p.evaluate(s => { OA_TEST.newGame('normal', +s, 0); }, SEED);
  const tap = async sel => { const l = p.locator(sel).first(); await l.waitFor({ state: 'visible', timeout: 4000 }); await l.click(); await p.waitForTimeout(120); };
  const audit = async tag => {
    const r = await p.evaluate(() => {
      const vis = e => { const s = getComputedStyle(e); const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0.05; };
      const out = []; const W = innerWidth, H = innerHeight;
      const els = [...document.querySelectorAll('button, .cell, #status, #toast.on, .ps .name, h2, h3, p')].filter(vis);
      for (const e of els) { const r = e.getBoundingClientRect(); if (e.tagName === 'BUTTON' && (r.right > W + 1 || r.bottom > H + 1 || r.left < -1 || r.top < -1)) out.push('offscreen ' + (e.id || e.className || e.textContent.slice(0, 20)) + ' ' + [r.left, r.top, r.right, r.bottom].map(Math.round)); }
      const top = e => { const r = e.getBoundingClientRect(); const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return h && (h === e || e.contains(h) || h.contains(e)); };
      const btn = els.filter(e => e.tagName === 'BUTTON' && top(e));
      for (let i = 0; i < btn.length; i++) for (let j = i + 1; j < btn.length; j++) { const a = btn[i], c = btn[j]; if (a.contains(c) || c.contains(a)) continue; const x = a.getBoundingClientRect(), y = c.getBoundingClientRect(); const ox = Math.min(x.right, y.right) - Math.max(x.left, y.left), oy = Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top); if (ox > 4 && oy > 4) out.push('overlap ' + (a.id || a.className.slice(0, 20) || a.textContent.slice(0, 12)) + ' x ' + (c.id || c.className.slice(0, 20) || c.textContent.slice(0, 12))); }
      for (const e of document.querySelectorAll('#app *, #sheet *, #win *')) { if (!vis(e) || !e.childNodes.length) continue; const t = [...e.childNodes].filter(n => n.nodeType === 3 && n.textContent.trim()).length; if (!t) continue; const fs = parseFloat(getComputedStyle(e).fontSize); if (fs < 11) out.push('tiny text ' + fs + 'px "' + e.textContent.trim().slice(0, 20) + '"'); }
      for (const e of document.querySelectorAll('button')) { if (!vis(e)) continue; const r = e.getBoundingClientRect(); if (matchMedia('(pointer:coarse)').matches && (r.width < 30 || r.height < 30)) out.push('small target ' + Math.round(r.width) + 'x' + Math.round(r.height) + ' ' + (e.id || e.className.slice(0, 20) || e.getAttribute('aria-label'))); }
      return out;
    });
    r.forEach(x => defects.add(tag.replace(/\d+/, '') + ': ' + x));
  };
  const SH = ':is(#sheet,.modal)';
  const mkt = async sel => { const v = await p.locator(sel).first().isVisible().catch(() => false); if (!v) await tap('#dock [data-w="mkt"]'); };
  const shotT = {};
  let turn = 0, stuck = 0, lastN = -1;
  while (turn < 300) {
    const st = await p.evaluate(() => { const U = OA_TEST.U, G = U.G; return { over: !!G.over, me: G.turn === 0 && !U.busy && !G.over, n: JSON.stringify([G.n, G.board, G.pend, G.pl[0], G.q]), pend: G.pend && G.pend.h, sheet: !!document.querySelector('#sheet:not([hidden]) [data-pick]') }; });
    if (st.over) break;
    if (!st.me) { await p.waitForTimeout(150); if (st.n === lastN) { if (++stuck > 200) { defects.add('STUCK waiting for rival at n=' + st.n); break; } } else { stuck = 0; lastN = st.n; } continue; }
    stuck = 0; lastN = st.n; turn++;
    if (turn % 4 === 1) await audit('t' + turn);
    if (turn % 10 === 1) await p.screenshot({ path: OUT + '/t' + String(turn).padStart(3, '0') + '.png' });
    const m = await p.evaluate(pol => { const G = OA_TEST.U.G, mv = OA_TEST.E.validMoves(G); if (pol === 'rand') return mv[Math.floor(Math.random() * mv.length)]; const r = OAI.pick(OA_TEST.E.clone(G), 'normal'); return Array.isArray(r) ? r[0] : r; }, POL);
    if (['disc','steal','wild','royal','tok'].includes(m.t) && !shotT[m.t]) { shotT[m.t] = 1; await p.waitForTimeout(500); await p.screenshot({ path: OUT + '/pend-' + m.t + '.png' }); }
    try {
      await p.evaluate(() => { const U = OA_TEST.U; if (U.G.pend) return; U.sel = []; U.mode = null; U.resGold = null; OA_TEST.closeSheet(); OA_TEST.render(); });
      if (m.t === 'take') { for (const c of m.cells) await tap(`#board [data-cell="${c}"]`); await tap('#takebtn'); }
      else if (m.t === 'reserve') { await tap(`#board [data-cell="${m.gold}"]`); const cs = m.deck ? `[data-deck="${m.l}"]` : `.card[data-l="${m.l}"][data-i="${m.i}"]`; await mkt(cs); await tap(cs); }
      else if (m.t === 'buy' && m.res === undefined) { await mkt(`.card[data-l="${m.l}"][data-i="${m.i}"]`); await tap(`.card[data-l="${m.l}"][data-i="${m.i}"]`); await tap(SH + ' [data-buy]'); }
      else if (m.t === 'buy') { await tap('#resbtn'); await tap(`[data-r="${m.res}"]`); await tap(SH + ' [data-buy]'); }
      else if (['wild', 'disc'].includes(m.t)) await tap(`#me .col[data-c="${m.c}"]`);
      else if (m.t === 'steal') await tap(`#rival .col[data-c="${m.c}"]`);
      else if (m.t === 'tok') await tap(`#board [data-cell="${m.cell}"]`);
      else if (m.t === 'royal') await tap(`[data-pick="${m.id}"]`);
      else if (m.t === 'fav') { await tap('[data-fav]'); await tap(`#board [data-cell="${m.cell}"]`); }
      else if (m.t === 'refill') await tap('#refillbtn');
      else if (m.t === 'pass') { defects.add('pass needed'); break; }
    } catch (e) { defects.add('TAP FAIL ' + m.t + ' ' + JSON.stringify(m) + ' ' + String(e.message).split('\n')[0].slice(0, 120)); await p.screenshot({ path: OUT + '/fail-' + turn + '.png' }); await p.evaluate(mm => { OA_TEST.act(mm); }, m); }
    await p.waitForTimeout(100);
    const n2 = await p.evaluate(() => (G => JSON.stringify([G.n, G.board, G.pend, G.pl[0], G.q]))(OA_TEST.U.G));
    if (n2 === st.n) { await p.screenshot({ path: OUT + '/ign-' + turn + '.png' }); const dbg = await p.evaluate(() => { const b = document.querySelector('#refillbtn'); const r = b.getBoundingClientRect(); const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { dis: b.disabled, top: h && (h.id || h.className), refilled: OA_TEST.U.G.refilled, bag: OA_TEST.U.G.bag.length, busy: OA_TEST.U.busy, turn: OA_TEST.U.G.turn, tut: !!OA_TEST.U.tut, mode: OA_TEST.U.mode }; }); defects.add('MOVE IGNORED ' + JSON.stringify(m) + ' ' + JSON.stringify(dbg)); await p.evaluate(mm => OA_TEST.act(mm), m); }
  }
  await p.waitForTimeout(1500);
  await audit('end');
  await p.screenshot({ path: OUT + '/zz-end.png' });
  const fin = await p.evaluate(() => { const G = OA_TEST.U.G; return { over: G.over, pts: [OA_TEST.pts[0], OA_TEST.pts[1]], n: G.n, sheet: (document.querySelector('#sheet') || {}).innerText }; });
  console.log(JSON.stringify({ BR, POL, SEED, turns: turn, fin, errs, defects: [...defects] }, null, 1));
  await b.close();
})();
