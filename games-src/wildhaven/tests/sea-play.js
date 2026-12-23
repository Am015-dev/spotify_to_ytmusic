// A whole Sea Wing game by real finger taps: node tests/sea-play.js phone|pc [shot folder] [seed]. The computer player says what to do, the taps do it on the lit things.
// STOP=s08 in front: a stop of the journey instead, from the title over the map, the stage and the card to the result on the map (LV=easy|medium|hard).
// "helped" counts the decisions no tap could finish within 8 tries (then the move is made in code); it must stay 0 for a clean run.
const STOP = process.env.STOP;
const { chromium } = require('playwright'), path = require('path'), H = process.env.WH_PAGE || path.join(__dirname, '..', 'wildhaven.html'), pc = process.argv[2] === 'pc', out = process.argv[3], seed = +process.argv[4] || 5, tag = pc ? 'pc' : 'ph';
(async () => {
  const b = await chromium.launch(), c = await b.newContext({ viewport: pc ? { width: 2048, height: 1085 } : { width: 402, height: 724 }, isMobile: !pc, hasTouch: true }), p = await c.newPage(), er = []; p.on('pageerror', e => er.push(e.message)); p.setDefaultTimeout(5000);
  await p.addInitScript(() => { localStorage.setItem('wh-speed', 'instant'); });
  const read = async () => { await p.waitForSelector('.gxs-go', { timeout: 6000 }); if (out) { await p.waitForTimeout(500); await p.screenshot({ path: `${out}/${STOP}-stage-${tag}-${++reads}.png` }); } while (await p.$('.gxs-go')) { await p.tap('.gxs-go').catch(() => { }); await p.waitForTimeout(60); } }; let reads = 0;
  await p.goto('file://' + H);
  if (STOP) {
    await p.waitForTimeout(500); await p.evaluate(([stop, lv]) => { const ch = {}; for (const c of WHJ.data().chapters) { if (c.id === stop) break; ch[c.id] = { beaten: true, stars: 2, tries: 1, losses: 0 }; } localStorage.setItem('gns-campaign-wildhaven', JSON.stringify({ v: 1, road: 1, level: lv, ch, unlocked: [], last: null })); GXC.load(); const l = WH.legal; WH.legal = G => WH_SCEN.filter(G, l(G)); }, [STOP, process.env.LV || 'easy']);
    await p.tap('#wh-journey'); await p.waitForTimeout(500); await p.tap('.gxj-call .gxj-go'); await p.waitForTimeout(300); if (out) await p.screenshot({ path: `${out}/${STOP}-card-${tag}.png` }); await p.tap('.gxj-row .gxj-go'); await read(); await p.waitForTimeout(500);
  } else {
  await p.tap('#wh-start'); await p.waitForTimeout(300); if (process.env.SETS === 'sea') { await p.locator('button', { hasText: 'Base box only' }).tap(); await p.locator('.wh-seg[aria-label="Extra boxes"] button', { hasText: 'Sea Wing' }).tap(); } if (out) await p.screenshot({ path: out + '/sea-new-' + tag + '.png' });
  await p.tap('#wh-qstart'); await p.waitForTimeout(600); if (!(await p.evaluate(() => WHP.game().sets.sea))) er.push('switch did nothing');
  await p.evaluate(([s, sets]) => WHP.newGame({ rivals: 1, seed: s, level: 'normal', sets, maps: sets.maps ? ['K', 'L'] : ['A', 'A'], first: 0 }), [seed, process.env.SETS === 'sea' ? { sea: 1 } : { sea: 1, guests: 1, maps: 1 }]); }   // Play as it stands (all extras), or SETS=sea
  await p.waitForTimeout(300);
  let waitKey = '', waitT = Date.now(), taps = 0, helped = {}, t0 = Date.now(), n = 0, key = '', tries = 0, shot = 0, tanks = 0;
  while (Date.now() - t0 < +process.env.MS || 540000) {
    const s = await p.evaluate(() => {   // what the advice wants, and where a finger would go now
      const G = WHP.game(); if (G.over || document.querySelector('.gxs-root')) return { over: 1 }; const t = G.pend[G.pend.length - 1], S = e => { if (!e) return null; e.scrollIntoView && !(e instanceof SVGElement) && e.closest('.gx-drawer,.wht-hand,.wht-tray') && e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, q = document.elementFromPoint(x, y); return r.width > 4 && q && (e === q || e.contains(q) || q.contains(e)) ? { x, y } : null; }, Q = x => S(document.querySelector(x));
      const br = document.querySelector('#wh-brkgo,#wh-break button,#wh-brkpay button,#wh-beat button'); if (br && S(br)) return { k: 'beat', key: 'beat' + G.log.length, at: S(br) };
      if (t.seat !== 0) return { wait: 1, at: { x: innerWidth / 2, y: innerHeight * .4 } };
      if (window.__k !== G.turn + '/' + G.pend.length + '/' + G.log.length + '/' + (t.kept || []).length + t.k + G.pl[0].hand.length + (t.n || '') + (t.opts || []).length) { window.__k = G.turn + '/' + G.pend.length + '/' + G.log.length + '/' + (t.kept || []).length + t.k + G.pl[0].hand.length + (t.n || '') + (t.opts || []).length; window.__m = WHAI.choose(G, 'normal'); }
      const m = window.__m, o = { k: t.k, m, key: window.__k }, lift = document.querySelector('.gx-drawer.on .wht-liftgo'); if (lift) { o.at = S(lift); return o; }
      const U = WHP.ui(), PL = WHP.plan(), has = f => [...document.querySelectorAll('.wht-tok,.wh-choice,.wht-choice,.gx-drawer.on button')].filter(e => f((e.textContent || '').replace(/\s+/g, ' ').trim())).map(S).filter(Boolean)[0], prim = Q('.wht-tok.wht-prim'), hex = k => Q('.wht-board:not(.wht-rival) .wh-hex[data-cell="' + k + '"]') || Q('.wh-hex[data-cell="' + k + '"]');
      if (m.t === 'act') o.at = U.act === m.a && PL.xstep && PL.xstep.x < m.x ? Q('[data-xd]') : Q('[data-act="' + m.a + '"].wht-lit') || Q('[data-act="' + m.a + '"]');
      else if (m.t === 'xtok') o.at = PL.xpick ? Q('[data-act="' + m.a + '"]') : has(x => /X-token/.test(x)) || Q('[data-act="' + m.a + '"]');
      else if (m.t === 'keep') { const pk = U.picks || []; o.at = pk.length >= t.n - (t.kept || []).length ? prim : Q('[data-hand="' + ([...document.querySelectorAll('[data-hand]')].map(e => e.getAttribute('data-hand')).filter(c => pk.indexOf(c) < 0)[0]) + '"]'); }
      else if (m.t === 'animal' || m.t === 'sponsor') { const cs = m.t === 'animal' ? G.pl[0].bld[m.home].cells : m.cells; if (U.card === m.c + '|' + m.from && cs) o.at = PL.step === 2 && prim ? prim : hex(cs[tries0() % cs.length]); else o.at = m.from === 'hand' ? Q('[data-hand="' + m.c + '"]') : Q('[data-disp="' + m.from + '"]'); }
      else if (m.t === 'build') o.at = U.bld !== m.b ? Q('[data-chip="' + m.b + '"]') : PL.step === 2 && prim ? prim : hex(m.cells[tries0() % m.cells.length]);
      else if (m.t === 'snap') o.at = Q('[data-disp="' + m.i + '"]'); else if (m.t === 'take') o.at = m.from === 'deck' ? Q('[data-deck]') || prim : Q('[data-disp="' + m.from + '"]');
      else if (m.t === 'draw' || m.t === 'pick') o.at = Q('[data-deck]') || prim; else if (m.t === 'digDisp') o.at = Q('[data-disp="' + m.i + '"]');
      else if (m.t === 'drop' || m.t === 'sell' || m.t === 'tuck' || m.t === 'digHand') { const pk = U.picks || [], need = t.k === 'handLimit' ? G.pl[0].hand.length - G.pl[0].handLimit : t.k === 'drop' ? t.n || 1 : 1; o.at = m.t === 'digHand' && !U.dighand ? has(x => /Swap a hand/.test(x)) : pk.length && pk.length >= need ? prim : Q('[data-hand="' + (pk.indexOf(m.c) < 0 ? m.c : G.pl[0].hand.filter(c => pk.indexOf(c) < 0)[0]) + '"]'); }
      if (!o.at) { const d = WHR.describe(G, m).replace(/\s+/g, ' '), w = d.split(/[:. ]/)[0]; o.at = has(x => x === d) || has(x => x.replace(/\s/g, '').indexOf(d.replace(/[\s:.]/g, '').slice(0, 14)) === 0) || (/^(done|skip|stop)$/.test(m.t) ? has(x => /^(Done|Skip|Stop|Finish|No)/.test(x)) : has(x => x.indexOf(d.split(': ').pop().slice(0, 9)) >= 0)) || (PL.choices || []).map((q, i) => q.label === WHR.describe(G, m) ? S(document.querySelectorAll('.wh-choice,.wht-choice')[i]) : null).filter(Boolean)[0] || prim; }
      function tries0() { return window.__t || 0; } return o;
    });
    if (s.over) break; if (s.wait || s.k === 'beat') {   // the rival plays or a break shows: one tap goes on; the same place for 25 s is a hang
      const w = await p.evaluate(() => { const G = WHP.game(); return G.turn + '/' + G.log.length + '/' + G.pend.length; }); if (w !== waitKey) { waitKey = w; waitT = Date.now(); }
      if (Date.now() - waitT > 25000) { er.push('stands still: ' + await p.evaluate(() => JSON.stringify({ t: WHP.game().pend.slice(-1)[0], ai: WHP.state().ai, open: [...document.querySelectorAll('.gx-drawer.on,.ovl:not([hidden]),#wh-break,#wh-brkpay,#wh-beat')].map(e => e.id + '.' + e.className + ' ' + (e.textContent || '').slice(0, 80)) }))); if (out) await p.screenshot({ path: out + '/sea-hang-' + tag + '.png' }); break; }
      await p.touchscreen.tap(s.at.x, s.at.y).catch(() => { }); await p.waitForTimeout(40); continue; }
    if (s.key !== key) { key = s.key; tries = 0; n++; if (n % 25 === 0) console.log(tag, n, 'decisions', JSON.stringify(helped), er[0] || ''); } else tries++;
    await p.evaluate(t => { window.__t = t; }, tries);
    if (tries > (s.k === 'keep' ? 16 : 8)) { const l = s.k + ':' + (s.m && s.m.t); helped[l] = (helped[l] || 0) + 1; if (out && Object.keys(helped).length < 4) await p.screenshot({ path: out + '/sea-help-' + tag + Object.keys(helped).length + '.png' }); await p.evaluate(() => { try { GX.close(); } catch (e) { } if (window.__m) WHP.act(window.__m); }); await p.waitForTimeout(60); continue; }
    if (s.at) { await p.touchscreen.tap(s.at.x, s.at.y); taps++; } await p.waitForTimeout(45);
    if (out && !shot && await p.evaluate(() => WHP.game().pl[0].bld.some(x => /^tank/.test(x.type)))) { shot = 1; await p.waitForTimeout(500); await p.screenshot({ path: out + '/sea-tank-' + tag + '.png' }); }
  }
  if (STOP) { await read().catch(() => er.push('no story after the game')); await p.waitForSelector('.gxj-card', { timeout: 6000 }).catch(() => er.push('no result card')); await p.waitForTimeout(400); if (out) await p.screenshot({ path: `${out}/${STOP}-done-${tag}.png` }); console.log(STOP, tag, await p.textContent('.gxj-card h3').catch(() => '?')); }
  const e = await p.evaluate(stop => { const G = WHP.game(); if (stop) return { over: true, rounds: Math.floor(G.turn / G.n), score: WH.score(G) }; return { over: G.over, turn: G.turn, score: WH.score(G), sea: G.pl.map(p => p.zoo.filter(x => WH.CARD[x].set).length + ' sea, ' + p.bld.filter(x => /^tank/.test(x.type)).length + ' tanks') }; }, STOP); await p.waitForTimeout(1500); if (out) await p.screenshot({ path: out + '/sea-end-' + tag + '.png' });
  console.log(tag, JSON.stringify(Object.assign(e, { decisions: n, taps, helped, errors: [...new Set(er)], s: Math.round((Date.now() - t0) / 1000) }))); await b.close(); process.exit(er.length || !e.over ? 1 : 0);
})();
