// Plays one adventure from the title to its end with REAL touches only (mouse clicks on a laptop size). The helper decides; every move is a tap on what the page draws for it.
// node tap-play.js [width] [height] [outdir] [adventure] [hero,hero] [picture every nth move]
// PLAN=1: the Hint's planner decides (it wins, but thinks longer). LEVEL=-1 easier, 1 harder.
// Fails: page error, a move no tap can give, or no end. Prints what was tapped, per question.
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), { turbo } = require('../scripts/turbo');
const [W, H, OUT, SC, HEROES, EVERY] = [+process.argv[2] || 402, +process.argv[3] || 724, process.argv[4] || '/tmp/claude-0/tap', +process.argv[5] || 1, (process.argv[6] || 'warden,ringer').split(','), +process.argv[7] || 0];
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); const EXE = '/opt/pw-browsers/chromium', b = await chromium.launch(fs.existsSync(EXE) ? { executablePath: EXE } : {}), phone = W < 700, errs = [], bad = [], asks = {}; let under = '', taps = 0, n = 0, shot = 0;
  const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: phone, isMobile: phone }); await turbo(ctx); const p = await ctx.newPage(); p.setDefaultTimeout(8000);
  p.on('pageerror', e => errs.push(e.message + ' @ ' + String(e.stack).split('\n').slice(1, 4).map(l => l.replace(/^.*at /, '').replace(/file:.*html/, '')).join(' < '))); p.on('console', m => { if (m.type() === 'error' && !/net::|Failed to load/.test(m.text())) errs.push(m.text().slice(0, 160)); });
  await p.addInitScript(() => { localStorage.setItem('wickdeep-rival', 'run'); localStorage.setItem('wickdeep-intro-v1', '1'); });
  await p.goto('file://' + path.resolve(__dirname, 'wickdeep.html')); await p.waitForTimeout(600);
  const snap = t => p.screenshot({ path: `${OUT}/${String(shot++).padStart(2, '0')}-${t}.png` }), t0 = Date.now();
  // touch the middle of an element, only if the finger really lands on it
  const spot = async k => {   // a board spot is found and measured in one go: at test speed the board redraws its spots between two calls
    const q = await p.evaluate(k => { const x = document.querySelector('#hot .hot[data-k="' + k + '"]'); if (!x) return null; const r = x.getBoundingClientRect(), X = r.left + r.width / 2, Y = r.top + r.height / 2, u = document.elementFromPoint(X, Y); return { x: X, y: Y, ok: u === x, by: u ? u.id || String(u.className) : 'off screen' }; }, k);
    under = !q ? 'not drawn' : q.ok ? 'tapped, no answer' : q.by; if (!q || !q.ok) return false; await (phone ? p.touchscreen.tap(q.x, q.y) : p.mouse.click(q.x, q.y)); taps++; await p.waitForTimeout(60); return true;
  };
  const tap = async h => {
    if (typeof h === 'string') return spot(h);
    const e = h && h.asElement && h.asElement(); if (!e) return false; await e.scrollIntoViewIfNeeded().catch(() => { });
    const q = await e.evaluate(x => {   // the part of it that can be seen: cards in a short hand lie half under each other
      const r = x.getBoundingClientRect(); let by = 'nothing'; for (const [a, b] of [[.5, .5], [.2, .3], [.2, .7], [.1, .15], [.8, .5]]) { const X = r.left + r.width * a, Y = r.top + r.height * b, u = document.elementFromPoint(X, Y); if (u && (u === x || x.contains(u))) return { x: X, y: Y, ok: true }; if (u) by = u.id || u.className || u.tagName; } return { ok: false, by: String(by) }; });
    if (!q || !q.ok) under = q ? q.by : 'gone';
    if (!q || !q.ok) return false; await (phone ? p.touchscreen.tap(q.x, q.y) : p.mouse.click(q.x, q.y)); taps++; await p.waitForTimeout(60); return true;
  };
  const byText = (sel, re) => p.evaluateHandle(([s, r]) => [...document.querySelectorAll(s)].find(x => x.offsetParent && new RegExp(r, 'i').test(x.textContent)) || null, [sel, re]);
  const card = c => p.evaluateHandle(n => [...document.querySelectorAll('#tray .cd')].find(x => x.dataset.c === n || x.textContent.includes(D.CARD[n].n)) || null, c);
  // from the title to the board
  await snap('title'); await tap(await p.$('#playbtn0')); await p.waitForTimeout(300);
  for (const h of HEROES) await p.evaluate(h => { const e = document.querySelector('.hpick[data-h=' + h + ']'); return e && e.classList.contains('on'); }, h).then(async on => { if (!on) await tap(await p.$('.hpick[data-h=' + h + ']')); });
  await snap('party'); await tap(await p.$('#startcamp')); await p.waitForTimeout(300); await p.evaluate(([l, plan]) => { CAMP.diff = l; window.__plan = plan; }, [+process.env.LEVEL || 0, !!process.env.PLAN]); if (SC > 1) await p.evaluate(i => { CAMP.all = 1; UI.tut = false; if (WDD.SCEN[i].pub) { const L = WDD.lvOf(i); for (let j = 1; j < i - 300; j++) CAMP.done[300 + j] = true; CAMP.party.forEach(h => { h.xp = WDD.XP_LEVEL[L - 1]; while (WDC.cardPending(h)) WDC.pickCard(h, WDC.levelChoices(h)[0]); for (let k = 0; k < WDD.HERO[h.cls].perks.length && WDC.perksLeft(h) > 0; k++) WDC.takePerk(h, k); h.items = i > 303 ? ['i03', 'i05', 'i11'] : []; }); } WDUI.startScenario(i); }, SC);
  for (let i = 0; i < 12 && !await p.evaluate(() => !!(window.G && G.ask && UI.mode === 'play' && !document.querySelector('.gx-modal.on'))); i++) { await snap('before'); if (!(await tap(await p.$('#enterbtn')) || await tap(await p.$('#packnext')) || await tap(await byText('button', '^(Begin|Next|Enter|Got it|Play|Skip)')))) break; await p.waitForTimeout(300); }
  const plan = {   // what a finger touches for each kind of move
    hex: m => m.k, more: m => m.k, tgt: m => p.evaluate(id => E.fig(G, id).pos, m.id),
    skip: () => byText('#pbtns button', '^(Skip|No)'), ok: () => byText('#pbtns button', '^OK'), srest: () => byText('#pbtns button', '^(Rest|OK)'), nosrest: () => byText('#pbtns button', '^No'), 'srest-redo': () => byText('#pbtns button', 'Swap|pay'),
    take: () => byText('#pbtns button', '^(Take|Save)'), consume: m => p.evaluateHandle(e => [...document.querySelectorAll('#pbtns button')].find(x => e && x.textContent === D.EL_NAME[e]) || [...document.querySelectorAll('#pbtns button')].find(x => /^Use/.test(x.textContent)) || null, m.e), noconsume: () => byText('#pbtns button', '^No'),
    infel: m => p.evaluateHandle(e => [...document.querySelectorAll('#pbtns button')].find(x => x.textContent === D.EL_NAME[e]) || null, m.e), endturn: () => p.$('#endbtn'), clap: async () => await p.$('#clapbtn') || p.evaluate(() => E.fig(G, G.ask.ids[0]).pos),   // a foe first, then the throw
    finish: () => p.$('#finbtn'), aoe: () => byText('#pbtns button', '^Attack'), card: m => card(m.c), lose: m => card(m.c), block: m => card(m.c),
    mt: m => p.evaluateHandle(t => [...document.querySelectorAll('#pbtns button')].find(x => x.textContent.includes(D.MON[t].n)) || null, m.mt), item: m => p.evaluateHandle(i => { const f = E.fig(G, G.ask.id), n = D.ITEM_BY[f.items[i].id].n; return [...document.querySelectorAll('button.itm,#pbtns button')].find(x => (x.getAttribute('aria-label') || x.textContent).includes(n) || /^Use it/.test(x.textContent)) || null; }, m.i)
  };
  const sig = () => p.evaluate(() => JSON.stringify([G.round, G.ti, G.ask, G.log.length])); let last = '', idle = 0, over = '';
  while (Date.now() - t0 < 400000) {
    if (await tap(await p.$('#wdnote button')) || await tap(await p.$('#goon'))) continue;
    const s = await p.evaluate(() => { if (G.done) return { done: G.done.won ? 'WON' : 'lost', busy: UI.busy }; if (UI.busy) return { busy: 1 }; const k = JSON.stringify([G.round, G.ti, G.ask, G.sel, G.log.length, G.act && G.act.i, G.figs.map(f => (f.items || []).map(o => o.st))]); if (window.__k !== k) { window.__k = k; window.__m = window.__plan ? WDPLAN.choose(G) : AI.choose(G); } return { ask: G.ask.h, m: window.__m, r: G.round }; });
    if (s.done && !s.busy) { over = s.done; break; } if (s.busy) { await p.waitForTimeout(60); continue; }
    const now = await sig(); idle = now === last ? idle + 1 : 0; last = now;
    if (idle === 0) { n++; asks[s.ask + ':' + s.m.t] = (asks[s.ask + ':' + s.m.t] || 0) + 1; if (EVERY && n % EVERY === 0) await snap('r' + s.r + '-' + s.ask); }
    if (idle > 8) { bad.push(s.ask + ' ' + JSON.stringify(s.m) + ' under ' + under); await snap('stuck-' + s.ask); await p.evaluate(m => doMove(m), s.m); idle = 0; last = ''; if (bad.length > 5) break; continue; }
    const m = s.m; let ok = false; if (s.ask === 'block' && m.t !== 'block2') await tap(await byText('#pbtns button', '^Back'));
    if (m.t === 'sel') { for (const c of m.cards) if (!await p.evaluate(([i, c]) => (UI.sel[i] || []).includes(c), [m.id, c])) await tap(await card(c)); ok = await tap(await p.$('#readybtn')); }
    else if (m.t === 'half') { ok = await tap(await p.evaluateHandle(m => { const cd = [...document.querySelectorAll('#tray .cd')].find(x => x.dataset.c === m.c || x.textContent.includes(D.CARD[m.c].n)); if (!cd) return null; if (m.basic) return cd.querySelector('.basic [data-b=' + m.h + '], [data-b=' + m.h + ']'); return cd.querySelector('.half[data-h=' + m.h + ']'); }, m)); await tap(await p.$('#playbtn')); }
    else if (m.t === 'srest' && s.ask === 'sel') { await tap(await p.$('#lrbtn')); await p.waitForTimeout(80); ok = await tap(await p.$('#srb')); }
    else if (m.t === 'lrest') { ok = await tap(await p.$('#lrbtn')); }
    else if (m.t === 'use') { ok = await tap(await p.$('#usechip')) || await tap(m.k); await tap(await p.$('#usebtn')); }
    else if (plan[m.t]) ok = await tap(await plan[m.t](m));
    if (idle > 2 && (!ok || idle > 4)) await tap(await p.$('#pbtns .nx-t, #tray .nx-t, #mycard'));   // two-step questions: the ring shows the second touch
    if (!ok && idle === 6) { const z = await p.$('#zfit, [aria-label="Show the whole room"]'); await tap(z); }
    await p.waitForTimeout(40);
  }
  await p.waitForTimeout(1500); await snap('end'); if (await tap(await p.$('#rsnext'))) { await p.waitForTimeout(700); await snap('after'); }
  const r = await p.evaluate(() => G.round); console.log(`${W}x${H} adventure ${SC} ${HEROES.join('+')}: ${over || 'NO END'} in round ${r}, ${n} moves, ${taps} real taps, ${Math.round((Date.now() - t0) / 1000)} s; not tappable: ${bad.length ? bad.join(' | ') : 'none'}; page errors: ${errs.length ? [...new Set(errs)].slice(0, 4).join(' | ') : 'none'}`);
  console.log('  ' + Object.entries(asks).map(([k, v]) => k + ' ' + v).join(', ')); await b.close(); process.exit(over && !bad.length && !errs.length ? 0 : 1);
})();
