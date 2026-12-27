// Every way a game can end reaches its end screen, every battle shows its result: node end-screens.spec.js [stage folder] [picture folder] [only]
// (build first: python3 ../scripts/build-all.py gloamwar --no-check --out <stage folder>). Real taps on a phone and a laptop.
const { chromium } = require('playwright'), gx = require('../scripts/gx-serve.js'), fs = require('fs');
const [stage, OUT, ONLY] = process.argv.slice(2), only = ONLY && new RegExp(ONLY); let bad = 0; const say = (ok, m) => { if (!ok) bad++; console.log((ok ? 'ok   ' : 'FAIL ') + m); };
// Points are counted at the end of a round, so the storms below are its last action.
// ---- the tables: each one move before its end. They run in the page; `play` is the move the player (or, with ai, the rival) makes.
const TABLES = {
  'furnace, harmless tile': { side: 'D', relic: 1, set: G => { G.F.taint = 5; G.F.road = 4; G.pool = [{ v: 0, r: 1 }]; }, play: m => m.a === 'cmove', win: 'D' },
  'corruption 12, a tile on the road': { side: 'D', set: G => { G.F.taint = 11; G.F.road = 2; G.pool = [{ v: 2, r: 1 }]; }, play: m => m.a === 'cmove', win: 'G' },
  'furnace, seen by the Night Court': { side: 'G', set: G => { G.F.taint = 5; G.F.road = 4; G.pool = [{ v: 0, r: 1 }]; }, play: m => m.a === 'cmove', ai: 1, win: 'D' },
  'corruption 12, seen by the Night Court': { side: 'G', set: G => { G.F.taint = 11; G.F.road = 2; G.pool = [{ v: 2, r: 1 }]; }, play: m => m.a === 'cmove', ai: 1, win: 'G' },
  'my storm takes the last points': { side: 'D', battle: ['D', 'corvel', 'corvel'], set: G => { G.used = { D: [true, true], G: [true, true] }; G.ctl.blackgate = 'D'; G.A.corvel = { au: [5, 5, 3] }; G.IN.corvel = { cv: [1, 0, 0] }; }, luck: 6, win: 'D' },
  'his storm takes the last points': { side: 'D', battle: ['G', 'citadel', 'citadel'], set: G => { G.used = { D: [true, true], G: [true, true] }; ['oakthrone', 'silverbough', 'hammerdeep', 'shieldkeep'].forEach(r => { G.ctl[r] = 'G'; }); G.A.citadel = { pt: [5, 5, 3] }; G.IN.citadel = { au: [1, 0, 0] }; }, luck: 6, win: 'G' },
  'my storm takes the last points, Night Court': { side: 'G', battle: ['G', 'citadel', 'citadel'], set: G => { G.used = { D: [true, true], G: [true, true] }; ['oakthrone', 'silverbough', 'hammerdeep', 'shieldkeep'].forEach(r => { G.ctl[r] = 'G'; }); G.A.citadel = { pt: [5, 5, 3] }; G.IN.citadel = { au: [1, 0, 0] }; }, luck: 6, win: 'G' },
  'a card brings corruption 12': { side: 'G', card: 1, set: G => { G.F.taint = 11; G.F.prog = 1; G.pool = [{ v: 3, r: 1 }]; }, win: 'G' },
  'his card brings corruption 12': { side: 'D', card: 1, ai: 1, set: G => { G.F.taint = 11; G.F.prog = 1; G.pool = [{ v: 3, r: 1 }]; }, win: 'G' }
};
const PAGE = () => {
  window.LAB = {
    table(side, set, act) {   // a full war, the first day over, nothing asked
      startGame({ side, level: 'easy', seed: 6 }); clearTimeout(UI.timer); const g = newGame({ seed: 6 }); g.pend = null; g.phase = 'act'; g.act = act; g.turn = 3; g.hand = { D: [], G: [] }; g.first = { told: {}, was: null }; FG.NOTES.forEach(n => { g.first.told[n[0]] = 1; });
      Object.keys(g.pol).forEach(n => { g.pol[n] = { s: 0, a: true }; }); g.dice = { D: ['C', 'C'], G: ['E', 'E'] }; g.used = { D: [false, false], G: [false, false] }; COMPANIONS.forEach(c => { if (c !== 'orrin') g.C[c] = 'dead'; }); g.C.orrin = 'dead'; g.C.wretch = 'F'; g.F.guide = 'wretch'; g.F.hid = true; g.F.loc = 'blackgate'; set(g); g.ev = [];
      ls('gw-save', { G: g, side, level: 'easy', mode: 'quick' }); },
    cardFor(g) {   // a card of the Night Court whose play can end this war
      const all = Object.keys(CARD).filter(c => CARD[c].deck[0] === 'G' && !CARD[c].x && !/^x/.test(c)); for (const c of all) { const h = aiClone(g); h.hand.G = [c]; const m = validMoves(h).find(m => m.a === 'card' && m.c === c); if (!m) continue; try { performMove(h, m); for (let i = 0; i < 12 && !h.win && h.pend; i++) performMove(h, validMoves(h)[0]); } catch (e) { continue; } if (h.win && h.win.side === 'G') return c; } return null; },
    fight(by, from, to, dice) {   // a battle through the real path of a move: staged, shown, applied (dice = the throws in order, the last one goes on)
      const P = performMove, d0 = d6; let k = 0, on = 0; window.d6 = () => dice[Math.min(k++, dice.length - 1)]; window.performMove = function (g, m) { if (m.t !== 'LAB') return P.apply(this, arguments); k = 0; startBattle(g, by, from, to, null, {}); return g; };
      const m = { t: 'LAB' }; if (by === UI.side) apply(m, false); else { const A = AI.move; let done = 0; AI.move = function () { if (!done) { done = 1; return m; } return A.apply(this, arguments); }; UI.hold = true; aiStep(); } },
    seen: [], watch() { setInterval(() => { const l = document.querySelector('.bscene .bline.over'); if (l && l.getClientRects().length && LAB.seen.indexOf(l.textContent) < 0) LAB.seen.push(l.textContent); const q = JSON.stringify([G && G.pend && G.pend.d && G.pend.d.stage, G && G.win && G.win.side, SIMPLE.pending, SIMPLE.mround, !!T2.bs, T2.bs && T2.bs.told, DIR.cur && DIR.cur.kind, !!DIR.waiting, (document.querySelector('.bscene .bline') || {}).textContent]); if (window.LABT && q !== LAB.q) { LAB.q = q; console.log('T ' + Math.round(performance.now()) + ' ' + q); } }, 60); }
  };
};
async function open(b, base, W, H, q = '') {
  const p = await (await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: W < 700 })).newPage(); p.errs = []; if (process.env.TRACE) { p.on('console', m => /^T /.test(m.text()) && console.log(m.text())); await p.addInitScript(() => { window.LABT = 1; }); } p.on('pageerror', e => p.errs.push(e.message));
  await p.goto(base + '/gloamwar/' + q); await p.waitForFunction(() => window.SIMPLE && window.DIR && window.FG && window.TB); await p.waitForTimeout(700); await p.evaluate(PAGE); return p;
}
const fn = f => '(' + f.toString() + ')';
async function lay(p, t, act) {   // put the table there the way a saved war comes back
  await p.evaluate(([side, set, act]) => LAB.table(side, eval(set), act), [t.side, fn(t.set), act]);
  await p.reload(); await p.waitForFunction(() => window.SIMPLE && window.DIR && window.FG && window.TB); await p.waitForTimeout(700); await p.evaluate(PAGE); await p.evaluate(() => { LAB.watch(); window._ai = AI.move; AI.move = () => null; resumeGame(); clearTimeout(UI.timer); }); await p.waitForTimeout(2200); await p.evaluate(() => { AI.move = window._ai; if (human(sideToAct(G))) step(); }); await p.waitForTimeout(500); if (act === t.side && !t.battle) await p.waitForFunction(() => T2.myTurn() && !DIR.busy() && !DIR.moving && !SIMPLE.pending && SIMPLE.cur, null, { timeout: 30000 });
}
async function tapOn(p, sel) { const e = await p.$(sel), q = e && await e.boundingBox(); if (!q || q.width < 4) return false; await p.touchscreen.tap(q.x + q.width / 2, q.y + q.height / 2); return true; }
async function player(p, ms) {   // someone who taps what the table offers: the bag, the gold button, the throw
  for (const t0 = Date.now(); Date.now() - t0 < ms;) { if (await p.evaluate(() => document.getElementById('res').classList.contains('on'))) return true; await p.waitForTimeout(650);
    for (const s of ['#t2bag', '.bscene .bbt.hand[data-ba]', '.bscene .bbt.gold', '.bscene .bbt[data-ba]', '#twActs .twr.gold', '#twActs .twr']) if (await tapOn(p, s)) break; }
  return false;
}
const now = p => p.evaluate(() => JSON.stringify({ win: G.win, ph: G.phase, pend: SIMPLE.pending, q: G.pend && [G.pend.h, G.pend.d && G.pend.d.stage], say: (document.getElementById('t2say') || {}).textContent, bag: !!document.getElementById('t2bag') }));

(async () => {
  const s = await gx.startServer({ stage }), b = await chromium.launch(fs.existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {});
  const shot = async (p, n) => { if (OUT) await p.screenshot({ path: OUT + '/' + n.replace(/[^\w]+/g, '-') + '.png' }); };
  for (const [W, H] of [[402, 724], [1366, 768]]) for (const [name, t] of Object.entries(TABLES)) {
    const tag = W + ' ' + name; if (only && !only.test(tag)) continue; const p = await open(b, s.base, W, H), mover = t.battle ? t.battle[0] : t.card ? 'G' : 'D';
    await lay(p, t, mover);
    const did = await p.evaluate(([t, play]) => {
      if (t.battle) { LAB.fight(...t.battle, [t.luck]); return true; }
      if (t.card) { const c = LAB.cardFor(G); if (!c) return 'no card ends it'; G.hand.G = [c]; }
      const m = validMoves(G).find(t.card ? m => m.a === 'card' : eval(play)); if (!m) return 'no such move'; if (t.ai) { const A = AI.move; AI.move = function () { AI.move = A; return m; }; UI.hold = true; aiStep(); } else if (t.relic) return true; else T2.play(m); return true;
    }, [Object.assign({}, t, { set: 0, play: 0 }), t.play ? fn(t.play) : '']);
    if (did !== true) { say(false, tag + ': ' + did); await p.context().close(); continue; }
    if (t.relic) { await p.evaluate(() => PH.look([G.F.loc], .5)); await p.waitForTimeout(900); await tapOn(p, '#company'); await p.waitForTimeout(700); if (OUT) await shot(p, 'slip ' + tag); await tapOn(p, '#twActs .twr.gold'); await p.waitForTimeout(1500); await shot(p, 'end ' + tag + ' tile'); say(!/You won/.test(await p.evaluate(() => (document.getElementById('t2say') || {}).textContent || '')), tag + ': the tile comes before the result'); }
    const done = await player(p, 32000), w = await p.evaluate(() => G.win && G.win.side); await p.waitForTimeout(300); say(done && w === t.win && !p.errs.length, tag + ': end screen' + (done ? '' : ' never came ' + await now(p)) + (w === t.win ? '' : ', winner ' + w) + ' ' + p.errs.join(' | ')); await shot(p, 'end ' + tag);
    if (t.battle) { const l = await p.evaluate(() => LAB.seen); say(l.length > 0, tag + ': the battle tells how it ended (' + l.join(' / ') + ')'); }
    await p.context().close();
  }
  // ---- he stops right after I chose my last loss
  for (const [W, H] of [[402, 724], [1366, 768]]) { const tag = W + ' he stops after my loss'; if (only && !only.test(tag)) continue; const p = await open(b, s.base, W, H);
    await lay(p, { side: 'D', set: G => { G.A.fords = { va: [3, 2, 0] }; delete G.IN.fords; Object.keys(G.C).forEach(c => { if (G.C[c] === 'fords') G.C[c] = 'dead'; }); G.A.fernlea = undefined; delete G.A.fernlea; const n = REG.fords.adj.find(r => !G.A[r]); G.A[n] = { pt: [5, 1, 1] }; G.flags._n = n; } }, 'G');
    await p.evaluate(() => { const A = AI.move; AI.move = function (g) { const m = g.pend && g.pend.h === 'battle' && validMoves(g).find(x => x.t === 'cease'); return m || A.apply(this, arguments); }; LAB.fight('G', G.flags._n, 'fords', [6, 2]); });
    let cas = 0, line = ''; for (const t0 = Date.now(); Date.now() - t0 < 32000;) { const q = await p.evaluate(() => ({ st: G.pend && G.pend.h === 'battle' && G.pend.d.stage, seen: LAB.seen.join(' / ') })); if (q.st === 'cas') cas = 1; if (!q.st && cas) { await p.waitForTimeout(1200); line = await p.evaluate(() => LAB.seen.join(' / ')); await shot(p, tag); break; } await p.waitForTimeout(450);
      for (const c of ['.bscene .bbt.hand[data-ba]', '.bscene .bbt.gold', '.bscene .bbt[data-ba]']) if (await tapOn(p, c)) break; }
    say(cas && /You hold/.test(line), tag + ': ' + (cas ? 'the result reads "' + line + '"' : 'no loss was asked ' + await now(p))); await p.waitForTimeout(3500); say(await p.evaluate(() => !SIMPLE.pending && !document.querySelector('.bscene')), tag + ': then the war goes on'); await p.context().close(); }
  // ---- the slip beside what I touched, and a row of three answers
  for (const [W, H] of [[1366, 768], [2048, 1085]]) { const tag = W + ' slip'; if (only && !only.test(tag)) continue; const p = await open(b, s.base, W, H); await lay(p, { side: 'D', set: TABLES['furnace, harmless tile'].set }, 'D'); await tapOn(p, '#company'); await p.waitForTimeout(900);
    const q = await p.evaluate(() => ({ at: document.body.classList.contains('slipat'), b: [...document.querySelectorAll('#twActs .twr')].map(e => { const r = e.getBoundingClientRect(), t = e.querySelector('b'), c = t.getBoundingClientRect(); return { t: t.textContent, w: Math.round(r.width), h: Math.round(r.height), in: c.left >= r.left && c.right <= r.right + 1 && e.scrollWidth <= e.clientWidth + 1, ln: Math.round(c.height / parseFloat(getComputedStyle(t).lineHeight)) }; }) })); await shot(p, tag);
    say(q.at && q.b.length === 2 && q.b.every(x => x.w >= 90 && x.h >= 44 && x.in && x.ln === 1), tag + ': both answers readable ' + JSON.stringify(q.b));
    const r = await p.evaluate(() => { document.body.classList.remove('slipat'); const a = document.getElementById('twActs'); a.innerHTML = ['Roll your dice', 'Enter the Furnace Road', 'Rest in Porthmos'].map(t => '<button class="twr"><span class="twt"><b>' + t + '</b><em>A longer line that says what it is worth here</em></span></button>').join(''); const e = [...a.children].map(x => x.getBoundingClientRect().top); return [getComputedStyle(a).flexWrap, Math.max(...e) - Math.min(...e)]; });
    say(r[0] === 'nowrap' && r[1] < 2, tag + ': three answers stay in one row ' + r); await p.context().close(); }
  // ---- the words
  if (!only || only.test('words')) { const p = await open(b, s.base, 402, 724); await lay(p, { side: 'D', set: TABLES['furnace, harmless tile'].set }, 'D');
    const w = await p.evaluate(() => { const o = {}, cap = (x, k) => PH.didSay(DIR.say1({ k, x, s: 'G' }, 'G')); o.near = cap(NATIONS.sh.n + ' steps toward war', 'pol'); o.stir = cap('Envoys stir ' + NATIONS.sh.n + ' (1 from war)', 'pol'); o.war = cap(NATIONS.sh.n + ' goes to war', 'war'); o.back = cap(NATIONS.au.n + ' steps back from war', 'pol');
      const line = (side, scn) => { const g = G; G = Object.assign({}, G, { win: { side, why: 'vp' }, scn }); SIMPLE.pending = null; try { return T2.line(); } finally { G = g; } }; o.wonWar = line('D', null); o.lostWar = line('G', null); o.wonCh = line('D', { side: 'D', goal: {} }); o.lostCh = line('G', { side: 'D', goal: {} }); return o; });
    say(w.near === 'One step closer to war' && w.stir === w.near && w.war === 'He called them to war' && !/called/.test(w.back), 'words: 2 steps to 1 is no call to war ' + JSON.stringify([w.near, w.stir, w.war, w.back]));
    say(/war/.test(w.wonWar + w.lostWar) && !/chapter/.test(w.wonWar + w.lostWar) && /this war/.test(w.wonWar) && /this war/.test(w.lostWar) && /chapter/.test(w.wonCh) && /chapter/.test(w.lostCh), 'words: a war is no chapter ' + JSON.stringify([w.wonWar, w.lostWar, w.wonCh, w.lostCh])); await p.context().close(); }
  if (!only || only.test('words')) {   // one name for the Watch in all sources a player reads (names.js = the old names, story prose may say hunter)
    const dir = __dirname + '/src/', hit = []; for (const f of fs.readdirSync(dir).filter(f => /\.(js|html)$/.test(f) && !/^(names|scn)\.js$/.test(f))) { const t = fs.readFileSync(dir + f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[\s;}])\/\/[^\n]*/g, '$1');
      for (const m of f.endsWith('.js') ? t.match(/'(?:\\.|[^'\\\n])*'/g) || [] : (t.match(/(?:title|aria-label|content)="[^"]*"/g) || [])) if (/\bhunt(s|ed|ing)?\b/i.test(m) && /[A-Z]| hunt|hunt /.test(m.slice(1, -1)) && !/^'[#.]|^'on hunt|class=|data-key/.test(m)) hit.push(f + ' ' + m.slice(0, 70)); }
    const C = require('./campaign.json'); C.chapters.forEach((c, i) => { if (/\bhunts?\b/i.test(c.goal.text + JSON.stringify(c.unlock || ''))) hit.push('chapter ' + i); }); say(!hit.length, 'words: only "the Watch" is read ' + hit.join(' | ')); }
  await b.close(); s.close(); console.log(bad ? bad + ' FAILED' : 'all passed'); process.exit(bad ? 1 : 0);
})();
