// Whole games, four processes: node sim.js [games per row=200]. Prints errors, length and who wins; "random" = seat 1 plays any legal move.
const cp = require('child_process'), N = +process.argv[2] || 200, PART = process.argv[3];
const R = [[2, 0, 'normal'], [3, 0, 'normal'], [4, 0, 'normal'], [5, 0, 'normal'], [2, 1, 'hard'], [3, 1, 'hard'], [4, 1, 'hard'], [5, 1, 'hard'], [3, 0, 'easy'], [4, 1, 'easy'], [3, 0, 'normal', 'random'], [3, 0, 'easy', 'random'], [2, 0, 'easy', 'random'], [2, 0, 'normal', 'random'], [3, 0, 'normal', 'easy'], [3, 0, 'normal', 'hard'], [3, 0, 'easy', 'hard'], [3, 1, 'normal', 'hard']];
if (PART === undefined) {
  let left = 4; const all = [], t = Date.now();
  for (let p = 0; p < 4; p++) cp.execFile('node', [__filename, N, p], { maxBuffer: 1e8 }, (e, out, err) => {
    if (e) { console.log(err); process.exitCode = 1; } else all.push(...JSON.parse(out)); if (--left) return;
    let bad = 0; all.sort((a, b) => a.i - b.i).forEach(x => { bad += x.bad.length; const [n, d, l, me] = R[x.i], q = f => x.len.sort((a, b) => a - b)[Math.floor(x.len.length * f)];
      console.log(`${n} seats ${d ? 'deep ' : 'plain'} ${l.padEnd(6)} seat 1 ${(me || l).padEnd(6)} | games ${x.games} | seat 1 wins ${Math.round(100 * x.won / x.games)}% | turns 10/50/90%: ${q(.1)}/${q(.5)}/${q(.9)} | searches per game ${(x.srch / x.games).toFixed(1)} | errors ${x.bad.length}`); x.bad.slice(0, 3).forEach(b => console.log('   ', b)); });
    console.log('errors', bad, '|', Math.round((Date.now() - t) / 1000) + ' s'); if (bad) process.exitCode = 1;
  });
} else {
  const E = require('./engine.js'), A = require('./ai.js'), P = require('./puzzle.js'), out = [];
  R.forEach(([seats, deep, lvl, me], i) => {
    if (i % 4 !== +PART) return; const x = { i, games: 0, won: 0, len: [], srch: 0, bad: [] };
    for (let g = 0; g < N; g++) {
      const seed = 5000 * i + g, G = E.newGame({ seats, deep: !!deep, seed }), r = P.rng(seed + 9), odd = g % seats; let n = 0;   // seat 1 of the table moves round, so nobody gains from starting
      while (G.winner === null && n++ < 3000) { const s = E.sideToAct(G), l = s === odd && me || lvl, V = E.view(G, s), m = l === 'random' ? V.moves[Math.floor(r() * V.moves.length)] : A.choose(V, l, seed + s); if (!E.performMove(G, m)) { x.bad.push(`seed ${seed}: refused ${JSON.stringify(m)}`); break; } }
      const b = E.checkInvariants(G); if (G.winner === null) b.push('no end'); b.forEach(y => x.bad.push(`seed ${seed}: ${y}`));
      x.games++; x.won += G.winner === odd; x.len.push(G.turn); x.srch += G.log.filter(e => e.e === 'search').length;
    }
    out.push(x);
  });
  console.log(JSON.stringify(out));
}
