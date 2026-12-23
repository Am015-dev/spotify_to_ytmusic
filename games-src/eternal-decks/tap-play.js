// Plays whole games on the built page by real taps, one per configuration: node tap-play.js <filter|all> [402x724|2048x1146] [seed] [shot folder]
// The moves come from the teammates' own look-ahead, every tap goes through the screen; it fails when a tap changes nothing, on page errors and on games that do not end.
const { chromium } = require('playwright'), path = require('path');
const LAW = { t: 0, d: [], waits: 0, silent: [] };   // laws 1 and 2, measured on the way
const [, , filter = 'all', size = '402x724', seed = '7', shots] = process.argv, [w, h] = size.split('x').map(Number);
const FAR = {}, CFG = []; for (const st of 'ABCDEF') CFG.push({ id: st, players: 2, stage: st }); for (const st of 'ABCDE') CFG.push({ id: st + '+', players: 3, stage: st, plus: true });
CFG.push({ id: 'practice', players: 2, mode: 'practice' }); for (const st of 'ABCDEF') CFG.push({ id: 'solo' + st, stage: st, mode: 'solo' }); CFG.push({ id: 'C-pro', players: 4, stage: 'C', level: 'pro' }, { id: 'E-pro', players: 3, stage: 'E', level: 'pro' }, { id: 'B-exp', players: 4, stage: 'B', level: 'expert' }, { id: 'D-exp', players: 3, stage: 'D', level: 'expert' });
for (const st of 'ABCDE') CFG.push({ id: 'story' + st, stage: st, mode: 'story', grown: 1 }); for (const t of ['keeper', 'calm', 'sun', 'sealed']) CFG.push({ id: t, players: 2, stage: t === 'calm' ? 'A' : 'B', title: t });
(async () => {
  const b = await chromium.launch(); let bad = 0;
  const todo = CFG.filter(c => filter === 'all' || filter.split(',').includes(c.id));
  const run = async c => {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: w < 900 }), p = await ctx.newPage(), err = [], kinds = {}; p.on('pageerror', e => err.push(e.message));
    await p.goto('file://' + path.join(__dirname, 'eternal-decks.html')); await p.waitForFunction('window.EDREADY'); await p.waitForTimeout(200);
    await p.evaluate(c => { EDJ.hideTitle(); const U = EDUI; U.speed = innerWidth > 900 ? 2 : 8;   // faster than this and the flights end before they begin
      U.auto = true; U.sound = false; U.nosave = true; if (c.grown) { c.story = ED.newStory(); c.story.at = 'ABCDE'.indexOf(c.stage); c.story.pts = 3; c.story.grown = [['a1', 'a2', 'a3', 'give', 'free', 'other'], ['b1', 'give', 'many', 'free', 'river'], ['c1', 'free', 'last', 'face']]; } U.set(ED.newGame(c)); if (U.G.cur !== U.me) U.runAI(); }, { ...c, seed: +seed });
    const spot = (sel, last) => p.evaluate(({ sel, last }) => { const L = [...document.querySelectorAll(sel)].filter(e => e.getClientRects().length), e = last ? L[L.length - 1] : L[0]; if (!e) return null; if (e.style.transform || e.getAnimations().some(a => a.playState === 'running')) return 'moving'; if (e.closest('.win')) e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); for (const [fx, fy] of [[.5, .5], [.5, .2], [.5, .8], [.2, .5], [.8, .3]]) { const x = r.left + r.width * fx, y = r.top + r.height * fy, t = document.elementFromPoint(x, y); if (t && (t === e || e.contains(t))) return [x, y]; } return 'covered'; }, { sel, last });
    const tap = async (sel, last) => { let a = null, q = null; for (let i = 0; i < 40; i++) { q = await spot(sel, last); if (Array.isArray(q) && a && Math.abs(a[0] - q[0]) + Math.abs(a[1] - q[1]) < 0.5) break; a = Array.isArray(q) ? q : null; q = a ? 'moving' : q; await p.waitForTimeout(20); } if (!Array.isArray(q)) throw new Error('cannot tap ' + sel + ' (' + q + ')'); 
      const nb = await p.evaluate(({ sel, last }) => { const L = [...document.querySelectorAll(sel)].filter(e => e.getClientRects().length), e = last ? L[L.length - 1] : L[0]; for (const b of document.querySelectorAll('[data-near]')) { const t = document.querySelector('#bd ' + b.dataset.near.replace(/^#bd /, '')); if (t && e && (t === e || (t.className.includes('riverbed') && /river/.test(JSON.stringify(e.dataset))))) { const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; } } return null; }, { sel, last });
      if (nb) q = nb; LAW.t++; if (at) LAW.d.push(Math.round(Math.hypot(at[0] - q[0], at[1] - q[1]))); if (LAW.d[LAW.d.length - 1] > (w < 900 ? 362 : 700)) FAR[sel.replace(/\d+/g, '0').replace(/"[^"]*"/, '')] = (FAR[sel.replace(/\d+/g, '0').replace(/"[^"]*"/, '')] || 0) + 1; at = q;
      await p.touchscreen.tap(q[0], q[1]); await p.waitForTimeout(15); };   // a piece must lie still and free
    const S = () => p.evaluate(() => ({ over: EDUI.G.over, why: EDUI.G.why, mine: EDUI.G.cur === EDUI.me || !!EDUI.G.solo, busy: EDUI.busy, asks: EDUI.G.asks.length, win: !!document.querySelector('.win'), pend: EDUI.pend && EDUI.pend.k, key: JSON.stringify([EDUI.G.turn, EDUI.G.asks, EDUI.G.half, EDUI.G.seats.map(s => [s.hand.length, s.deck.length, s.draws]), EDUI.G.river.length, EDUI.G.over]) }));
    let at = null, n = 0, why = '', m = null, t0 = Date.now();
    try {
      for (; n < 400; n++) {
        let s; for (let i = 0; i < 1500; i++) { s = await S(); if (s.over || (s.mine && !s.busy)) break; await p.waitForTimeout(10); }
        if (s.over) break; if (!s.mine || s.busy) throw new Error('waits for ever');
        m = await p.evaluate(() => { const G = EDUI.G, L = ED.legalMoves(G); const b = EDBOT.teamMove(G); return { m: b, i: L.findIndex(x => JSON.stringify(x) === JSON.stringify(b)), flip: b.card ? !!EDUI.flip[b.card] : false, two: (G.seats[EDUI.me].hand.find(c => c.id === b.card) || { c: [] }).c }; });
        { const L = await p.evaluate(() => { const l = document.querySelector('.line'), r = l && l.getBoundingClientRect(), win = document.querySelector('.win h3'); return { at: r && [r.left + r.width / 2, r.top + r.height / 2], txt: win ? win.textContent : l ? l.textContent : '', lit: document.querySelectorAll('#bd .tgt, #bd .can, #bd .go, .win button').length }; }); at = s.win ? null : L.at; LAW.waits++; if (!L.txt.trim() || !L.lit) LAW.silent.push(c.id + ' move ' + n + ': ' + L.txt); }
        const x = m.m; kinds[x.t + (x.k ? ':' + x.k : '')] = 1;
        if (s.win && x.t !== 'pick') { await tap('.win .x, .win [data-ok]'); }
        if (shots && [3, 14].includes(n)) await p.screenshot({ path: path.join(shots, c.id + '-' + w + '-' + n + '.png') });
        const pick = async () => { await tap('[data-hand="' + x.card + '"]'); if (m.two && m.two.length > 1) { const f = await p.evaluate(id => !!EDUI.flip[id], x.card); if (f !== !!x.flip) await tap('[data-hand="' + x.card + '"]'); } };
        const turn = async () => { if (x.fd && !(await p.evaluate(id => !!EDUI.flip[id], x.card))) await tap('[data-hand="' + x.card + '"]'); };
        const after = async () => { for (let i = 0; i < 3; i++) { const q = await S(); if (q.pend === 'bonus') await tap('[data-plaque="' + x.bonusRow + '"]'); else if (q.pend === 'wake') { await tap('.eternal.sleep.tgt[data-eid="' + x.wake + '"]'); await tap(x.own ? '.win [data-alt]' : '.win [data-do]'); } else if (q.pend === 'gemTo') { if (typeof x.to === 'string') await tap('[data-own="' + x.to + '"]'); else { await tap('[data-woke="' + x.to + '"]'); await tap('.win [data-do]'); } } else break; } };
        if (x.t === 'st' || x.t === 'store' || x.t === 'extra' || x.stones) { await tap('.sdraw'); await tap('.win [data-mv="' + m.i + '"]'); }
        else if (x.t === 'field') { await pick(); await turn(); await tap('[data-row="' + x.row + '"].tgt'); await after(); }
        else if (x.t === 'cover') { await pick(); await turn(); await tap('[data-fc="' + x.row + ':' + x.idx + '"]'); await after(); }
        else if (x.t === 'river') { await pick(); await tap('.slot.rs.tgt'); }
        else if (x.t === 'give' && (await pick(), await p.$('[data-near="give"]'))) { await tap('[data-near="give"]'); await tap('.win [data-gv]:nth-child(' + (await p.evaluate(x => ED.legalMoves(EDUI.G).filter(m => m.t === 'give' && m.card === x.card).findIndex(m => m.to === x.to) + 1, x)) + ')'); }
        else if (x.t === 'give') { await tap('[data-seat="' + x.to + '"]'); await tap('.win [data-do]'); }
        else if (x.t === 'gem') { for (const id of x.cards) await tap('[data-hand="' + id + '"]'); await tap(x.to === 'B' ? '[data-sx="bstage"]' : '[data-rec="' + x.rec + '"]'); await after(); }
        else if (x.t === 'stop') await tap('[data-sb]');
        else if (x.t === 'draw') { await tap('.sdraw'); await tap('.win [data-dr="' + x.seat + '"]'); }
        else if (x.t === 'pick') { if (!s.win) await tap('[data-sb]'); await tap('.win [data-ak="' + m.i + '"]'); }
        else if (x.t === 'ab') { await pick(); if (x.rec) { await tap('[data-rec="' + x.rec + '"]'); await after(); } else if (x.off) await tap('[data-use]', true); else if (x.idx != null && await p.$('[data-near="swap"]')) { await tap('[data-near="swap"]'); await tap('.win [data-sw="' + (await p.evaluate(x => ED.legalMoves(EDUI.G).filter(m => m.t === 'ab' && m.card === x.card).findIndex(m => m.row === x.row && m.idx === x.idx), x)) + '"]'); } else if (x.idx != null) { await tap('[data-fc="' + x.row + ':' + x.idx + '"]'); } else if (x.take) { for (const id of x.take) if ((await S()).key === s.key) await tap('[data-coil][data-cid="' + id + '"]'); } else if (x.draw) { await tap('[data-use].tgt', true); for (const q of x.draw) await tap(await p.evaluate(q => q === EDUI.me, q) ? '[data-pile="' + q + '"]' : '[data-seat="' + q + '"]'); } else await tap(await p.evaluate(() => !!document.querySelector('[data-crown].tgt')) ? '[data-crown]' : '[data-use]', true); }
        if (x.t === 'st') continue; const k = (await S()).key; if (k === s.key) { await p.waitForTimeout(60); if ((await S()).key === s.key) throw new Error('nothing happened'); }
      }
      const e = await S(); if (!e.over) throw new Error('no end after ' + n + ' moves'); await p.waitForSelector('.win.end', { timeout: 9000 }).catch(() => 0); if (!(await p.$('.win.end'))) throw new Error('no end window'); if (shots) await p.screenshot({ path: path.join(shots, c.id + '-' + w + '-end.png') }); why = e.over + ' after ' + n + ' own moves: ' + e.why;
    } catch (e) { bad++; why = 'FAIL at move ' + n + ' ' + JSON.stringify(m && m.m) + ': ' + e.message.split('\n')[0] + ' line: ' + await p.evaluate(() => (document.querySelector('.line') || {}).textContent).catch(() => ''); await p.screenshot({ path: '/tmp/tapfail-' + c.id.replace('+', 'p') + '.png' }).catch(() => 0); }
    if (err.length) { bad++; why += ' PAGE ERRORS ' + [...new Set(err)].slice(0, 3).join(' | '); }
    console.log(c.id.padEnd(9), size, why, '[' + Object.keys(kinds).join(' ') + ']', Math.round((Date.now() - t0) / 1000) + 's'); await ctx.close();
  };
  const next = async () => { while (todo.length) await run(todo.shift()); }; await Promise.all([1, 2, 3, 4].map(next));
  LAW.d.sort((a, b) => a - b); console.log('laws ' + size + ': touches ' + LAW.t + ', median ' + LAW.d[LAW.d.length >> 1] + ' px, far ' + LAW.d.filter(x => x > (w < 900 ? 362 : 700)).length + ' ' + JSON.stringify(FAR) + ', waits ' + LAW.waits + ', silent ' + LAW.silent.length + ' ' + LAW.silent.slice(0, 5).join(' | '));
  console.log(bad ? 'FAILED ' + bad : 'tap-play OK'); await b.close(); process.exit(bad ? 1 : 0);
})();
