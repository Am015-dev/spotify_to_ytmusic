// The journey's win rates by simulation. The player's seat is a sensible beginner: the Easy player, who in every second turn goes for what the goal asks.
//   node journey-sim.js <stops: all | s01,s08> [games=30] [level=all | easy | medium | hard] [skill for the rivals, to try one out]
// Own goals (no rival can stop them): the round in which the goal is met, and the share of games inside each level's limit. Boss games: won or not.  TAPS=1 in front: random taps instead (law 3).
const WH = require('./src/engine.js'), AI = require('./src/ai.js'), SC = require('./src/scenarios.js');
const list = SC.chapters().map(c => c.id), ids = !process.argv[2] || process.argv[2] === 'all' ? list : process.argv[2].split(','), N = +process.argv[3] || 30, LV = ['easy', 'medium', 'hard'], lv = process.argv[4] || 'all', T = process.argv[5];
const tests = c => c.goal.tests.filter(t => !['won', 'appeal'].includes(t.m));
function goalPick(G, c, L) {   // the move that raises the goal's own numbers the most
  const t = tests(c); if (!t.length || L.length < 2 || (G.turn + G.seed) % 2) return null;
  const score = m => t.reduce((a, x) => a + Math.min(x.v, m[x.m] || 0), 0), base = score(SC.metrics(G)); let best = null, bg = 0;
  L.forEach(m => { const x = WH.clone(G); try { WH.apply(x, m); let k = 0; while (!x.over && k++ < 14 && x.pend.length && x.pend[x.pend.length - 1].seat === 0 && x.pend[x.pend.length - 1].k !== 'turn') { const l = WH.legal(x); let b = 0, bv = -1; l.slice(0, 40).forEach((mv, i) => { const y = WH.clone(x); WH.apply(y, mv); const v = score(SC.metrics(y)); if (v > bv) { bv = v; b = i; } }); WH.apply(x, l[b]); } } catch (e) { return; }
    const g = score(SC.metrics(x)) - base; if (g > bg) { bg = g; best = m; } });
  return best;
}
const L0 = WH.legal; WH.legal = G => SC.filter(G, L0(G));   // closed features stay closed
function game(c, k, g) {
  const o = { seed: 5000 + g * 7919 + c.id.charCodeAt(2) * 131, lv: k }, s = SC.setup(c.id, {}, o), G = s.tweak(WH.newGame(s.opts)); if (T != null) G.seats.forEach((x, i) => { if (i) x.skill = +T; });
  const boss = c.goal.tests[0].m === 'won', top = 70; let r = 7 + g; if (!boss) G.scn.lim = top; let n = 0;
  while (!G.over && n++ < 40000) {
    const e = G.pend[G.pend.length - 1], me = e.seat === 0;
    if (!boss && me && e.k === 'turn') { const x = SC.goal(G, c.id); if (x.done) return x.m.rounds; if (x.m.rounds >= top) return 99; }
    if (!me && !boss && e.k !== 'keep') { WH.apply(G, AI.choose(G, 'easy')); continue; }
    const L = WH.legal(G); WH.apply(G, !me ? AI.choose(G, 'normal') : process.env.TAPS ? L[Math.floor((r = r * 16807 % 2147483647) / 2147483647 * L.length)] : goalPick(G, c, L) || AI.choose(G, 'easy'));
  }
  if (!boss) { const x = SC.goal(G, c.id); return x.done ? x.m.rounds : 99; }
  const m = SC.metrics(G); return m.won && m.rounds <= c.goal.lims[k] ? m.rounds : 100 + m.rounds;
}
ids.forEach(id => { const c = SC.chap(id), t0 = Date.now();
  if (c.goal.tests[0].m !== 'won') { const a = Array.from({ length: N }, (_, g) => game(c, 1, g)).sort((x, y) => x - y), q = p => a[Math.min(N - 1, Math.floor(p * N))]; console.log(`${id} ${c.title}: ${c.goal.lims.map(l => Math.round(100 * a.filter(x => x <= l).length / N)).join(' | ')}   rounds needed ${[.35, .4, .45, .5, .55, .6, .65, .7, .75, .8, .85, .9, .95].map(p => Math.round(p * 100) + '%:' + q(p)).join(' ')}   ${((Date.now() - t0) / N / 1000).toFixed(1)}s a game`); return; }
  LV.forEach((l, k) => { if (lv !== 'all' && lv !== l) return; const a = Array.from({ length: N }, (_, g) => game(c, k, g)); console.log(`${id} ${c.title} ${l}${T != null ? ' skill ' + T : ''}: ${Math.round(100 * a.filter(x => x < 99).length / N)}%   ${Math.round(a.reduce((x, y) => x + y % 100, 0) / N)} rounds   ${((Date.now() - t0) / N / 1000).toFixed(1)}s a game`); });
});
