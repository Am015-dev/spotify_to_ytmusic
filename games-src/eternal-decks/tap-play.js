// Plays whole games on the built page by real taps, one per configuration: node tap-play.js <filter|all> [402x724|2048x1146] [seed] [shot folder]
// The moves come from the teammates' own look-ahead, every tap goes through the screen; it fails when a tap changes nothing, on page errors and on games that do not end.
// 'j1', 'j9', 'j18' play a stop of the Journey the way a person comes to it: title, map, card, story, game, story, result (the stops before it count as won).
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), http = require('http');
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), f = u === '/' ? path.join(__dirname, 'eternal-decks.html') : path.join(__dirname, '../../games/eternal-decks', u); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': u === '/' ? 'text/html' : /webp$/.test(f) ? 'image/webp' : 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
const [, , filter = 'all', size = '402x724', seed = '7', shots] = process.argv, [w, h] = size.split('x').map(Number);
const CFG = []; for (const st of 'ABCDEF') CFG.push({ id: st, players: 2, stage: st }); for (const st of 'ABCDE') CFG.push({ id: st + '+', players: 3, stage: st, plus: true });
CFG.push({ id: 'practice', players: 2, mode: 'practice' }); for (const st of 'ABCDEF') CFG.push({ id: 'solo' + st, stage: st, mode: 'solo' }); CFG.push({ id: 'C-pro', players: 4, stage: 'C', level: 'pro' }, { id: 'E-pro', players: 3, stage: 'E', level: 'pro' }, { id: 'B-exp', players: 4, stage: 'B', level: 'expert' }, { id: 'D-exp', players: 3, stage: 'D', level: 'expert' });
const IDS = JSON.parse(fs.readFileSync(path.join(__dirname, 'campaign.json'))).chapters.map(c => c.id); IDS.forEach((id, i) => CFG.push({ id: 'j' + (i + 1), stop: i }));
(async () => {
  await new Promise(ok => srv.listen(0, ok)); const b = await chromium.launch(); let bad = 0;
  const todo = CFG.filter(c => filter === 'all' ? c.stop == null : filter.split(',').includes(c.id));
  const run = async c => {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: w < 900 }), p = await ctx.newPage(), err = [], kinds = {}; p.on('pageerror', e => err.push(e.message));
    if (c.stop != null) await p.addInitScript(s => { if (!localStorage.getItem('gns-campaign-eternal-decks')) localStorage.setItem('gns-campaign-eternal-decks', s); }, JSON.stringify({ v: 1, jr: 1, ch: Object.fromEntries(IDS.slice(0, c.stop).map(i => [i, { beaten: true, stars: 2 }])), unlocked: [], last: null }));
    await p.goto('http://127.0.0.1:' + srv.address().port + '/'); await p.waitForFunction('window.EDREADY'); await p.waitForTimeout(200);
    const snap = async k => { if (shots) await p.screenshot({ path: path.join(shots, c.id + '-' + w + '-' + k + '.png') }); }, talk = async tag => { let k = 0; while (await p.$('.gxs-go')) { if (k === 1 || k === 4) { await p.waitForTimeout(1200); await snap(tag + k); } await p.tap('.gxs-go'); k++; await p.waitForTimeout(150); } return k; };
    if (c.stop != null) {   // by taps to the table
      await p.tap('[data-go="journey"]'); await p.waitForSelector('.gxj-call .gxj-go'); await p.waitForTimeout(900); await snap('map'); await p.tap('.gxj-call .gxj-go'); await p.waitForSelector('.gxj-row .gxj-go'); await p.waitForTimeout(300); await snap('card'); await p.tap('.gxj-row .gxj-go'); await p.waitForSelector('.gxs-go'); await talk('before'); await p.waitForFunction(() => EDJ.mode === 'journey' && !EDUI.G.over); await p.waitForTimeout(500); await snap('table');
      await p.evaluate(s => { EDUI.speed = innerWidth > 900 ? 2 : 8; EDUI.auto = true; EDUI.sound = false; EDUI.G.seed = s * 977; }, +seed); if (await p.$('.win [data-ok]')) await p.tap('.win [data-ok]');
    } else await p.evaluate(c => { EDJ.hideTitle(); const U = EDUI; U.speed = innerWidth > 900 ? 2 : 8;   // faster than this and the flights end before they begin
      U.auto = true; U.sound = false; U.nosave = true; U.set(ED.newGame(c)); if (U.G.cur !== U.me) U.runAI(); }, { ...c, seed: +seed });
    const spot = (sel, last) => p.evaluate(({ sel, last }) => { const L = [...document.querySelectorAll(sel)].filter(e => e.getClientRects().length), e = last ? L[L.length - 1] : L[0]; if (!e) return null; if (e.style.transform || e.getAnimations().some(a => a.playState === 'running')) return 'moving'; if (e.closest('.win')) e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); for (const [fx, fy] of [[.5, .5], [.5, .2], [.5, .8], [.2, .5], [.8, .3]]) { const x = r.left + r.width * fx, y = r.top + r.height * fy, t = document.elementFromPoint(x, y); if (t && (t === e || e.contains(t))) return [x, y]; } return 'covered'; }, { sel, last });
    const tap = async (sel, last) => { let a = null, q = null; for (let i = 0; i < 40; i++) { q = await spot(sel, last); if (Array.isArray(q) && a && Math.abs(a[0] - q[0]) + Math.abs(a[1] - q[1]) < 0.5) break; a = Array.isArray(q) ? q : null; q = a ? 'moving' : q; await p.waitForTimeout(20); } if (!Array.isArray(q)) throw new Error('cannot tap ' + sel + ' (' + q + ')'); await p.touchscreen.tap(q[0], q[1]); await p.waitForTimeout(15); };   // a piece must lie still and free
    const S = () => p.evaluate(() => ({ over: EDUI.G.over, why: EDUI.G.why, mine: EDUI.G.cur === EDUI.me || !!EDUI.G.solo, busy: EDUI.busy, asks: EDUI.G.asks.length, win: !!document.querySelector('.win'), pend: EDUI.pend && EDUI.pend.k, key: JSON.stringify([EDUI.G.turn, EDUI.G.asks, EDUI.G.half, EDUI.G.seats.map(s => [s.hand.length, s.deck.length, s.draws]), EDUI.G.river.length, EDUI.G.over]) }));
    let n = 0, why = '', m = null, t0 = Date.now();
    try {
      for (; n < 400; n++) {
        let s; for (let i = 0; i < 1500; i++) { s = await S(); if (s.over || (s.mine && !s.busy)) break; await p.waitForTimeout(10); }
        if (s.over) break; if (!s.mine || s.busy) throw new Error('waits for ever');
        m = await p.evaluate(() => { const G = EDUI.G, L = ED.legalMoves(G); const b = EDBOT.teamMove(G); return { m: b, i: L.findIndex(x => JSON.stringify(x) === JSON.stringify(b)), flip: b.card ? !!EDUI.flip[b.card] : false, two: (G.seats[EDUI.me].hand.find(c => c.id === b.card) || { c: [] }).c }; });
        const x = m.m; kinds[x.t + (x.k ? ':' + x.k : '')] = 1;
        if (s.win && x.t !== 'pick') { await tap('.win .x, .win [data-ok]'); }
        if (shots && [3, 14].includes(n)) await p.screenshot({ path: path.join(shots, c.id + '-' + w + '-' + n + '.png') });
        const pick = async () => { await tap('[data-hand="' + x.card + '"]'); if (m.two && m.two.length > 1) { const f = await p.evaluate(id => !!EDUI.flip[id], x.card); if (f !== !!x.flip) await tap('[data-hand="' + x.card + '"]'); } };
        const after = async () => { for (let i = 0; i < 3; i++) { const q = await S(); if (q.pend === 'bonus') await tap('[data-plaque="' + x.bonusRow + '"]'); else if (q.pend === 'wake') { await tap('.eternal.sleep.tgt[data-eid="' + x.wake + '"]'); await tap(x.own ? '.win [data-alt]' : '.win [data-do]'); } else if (q.pend === 'gemTo') { if (typeof x.to === 'string') await tap('[data-own="' + x.to + '"]'); else { await tap('[data-woke="' + x.to + '"]'); await tap('.win [data-do]'); } } else break; } };
        if (x.t === 'field') { await pick(); await tap('[data-row="' + x.row + '"].tgt'); await after(); }
        else if (x.t === 'cover') { await pick(); await tap('[data-fc="' + x.row + ':' + x.idx + '"]'); await after(); }
        else if (x.t === 'river') { await pick(); await tap('.slot.rs.tgt'); }
        else if (x.t === 'give') { await pick(); await tap('[data-seat="' + x.to + '"]'); await tap('.win [data-do]'); }
        else if (x.t === 'gem') { for (const id of x.cards) await tap('[data-hand="' + id + '"]'); await tap(x.to === 'B' ? '[data-sx="bstage"]' : '[data-rec="' + x.rec + '"]'); await after(); }
        else if (x.t === 'stop') await tap('[data-sb]');
        else if (x.t === 'draw') { await tap('.sdraw'); await tap('.win [data-dr="' + x.seat + '"]'); }
        else if (x.t === 'pick') { if (!s.win) await tap('[data-sb]'); await tap('.win [data-ak="' + m.i + '"]'); }
        else if (x.t === 'ab') { await pick(); if (x.rec) { await tap('[data-rec="' + x.rec + '"]'); await after(); } else if (x.idx != null) { await tap('[data-fc="' + x.row + ':' + x.idx + '"]'); } else if (x.take) { for (const id of x.take) if ((await S()).key === s.key) await tap('[data-coil][data-cid="' + id + '"]'); } else if (x.draw) { await tap('[data-use].tgt', true); for (const q of x.draw) await tap(await p.evaluate(q => q === EDUI.me, q) ? '[data-pile="' + q + '"]' : '[data-seat="' + q + '"]'); } else await tap(await p.evaluate(() => !!document.querySelector('[data-crown].tgt')) ? '[data-crown]' : '[data-use]', true); }
        const k = (await S()).key; if (k === s.key) { await p.waitForTimeout(60); if ((await S()).key === s.key) throw new Error('nothing happened'); }
      }
      const e = await S(); if (!e.over) throw new Error('no end after ' + n + ' moves'); if (c.stop != null) { await p.waitForSelector('.gxs-go', { timeout: 9000 }); await talk('after'); await p.waitForSelector('.gxj-card', { timeout: 9000 }); await p.waitForTimeout(400); await snap('result'); if (e.over === 'win') { await p.tap('.gxj-row .gxj-go'); await p.waitForTimeout(1800); await snap('on'); } }
      else await p.waitForSelector('.win.end', { timeout: 9000 }).catch(() => 0); if (c.stop == null && !(await p.$('.win.end'))) throw new Error('no end window'); if (shots) await p.screenshot({ path: path.join(shots, c.id + '-' + w + '-end.png') }); why = e.over + ' after ' + n + ' own moves: ' + e.why;
    } catch (e) { bad++; why = 'FAIL at move ' + n + ' ' + JSON.stringify(m && m.m) + ': ' + e.message.split('\n')[0] + ' line: ' + await p.evaluate(() => (document.querySelector('.line') || {}).textContent).catch(() => ''); await p.screenshot({ path: '/tmp/tapfail-' + c.id.replace('+', 'p') + '.png' }).catch(() => 0); }
    if (err.length) { bad++; why += ' PAGE ERRORS ' + [...new Set(err)].slice(0, 3).join(' | '); }
    console.log(c.id.padEnd(9), size, why, '[' + Object.keys(kinds).join(' ') + ']', Math.round((Date.now() - t0) / 1000) + 's'); await ctx.close();
  };
  const next = async () => { while (todo.length) await run(todo.shift()); }; await Promise.all([1, 2, 3, 4].map(next));
  console.log(bad ? 'FAILED ' + bad : 'tap-play OK'); await b.close(); srv.close(); process.exit(bad ? 1 : 0);
})();
