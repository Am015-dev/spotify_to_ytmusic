// Naive-human sweep: seat 0 takes the first move offered (first job, first pass/predict/signal option) and always plays the LAST legal card;
// the other seats are the normal computer. Random-ish taps must lose, so this win rate should stay low.
//   node naive.js [games=200] [players=4] [d=4] [level=normal] [mode=last|first]
const LD = require('./src/engine.js'); require('./src/ai.js');
const N = +process.argv[2] || 200, NP = +process.argv[3] || 4, D = +process.argv[4] || 4, LV = process.argv[5] || 'normal', MODE = process.argv[6] || 'last';
let won = 0, errs = 0;
for (let g = 0; g < N; g++) {
  try {
    const G = LD.newGame({ players: NP, seed: 500000 + g, mission: { kind: 'free', d: D }, ai: [null].concat(Array(NP - 1).fill(LV)) });
    let guard = 0;
    while (G.phase !== 'over' && guard++ < 4000) {
      if (LD.AI.step(G)) continue;
      const mv = LD.moves(G, 0); if (!mv.length) break;
      const pl = mv.filter(m => m.t === 'play');
      const m = G.phase === 'play' && pl.length ? (MODE === 'first' ? pl[0] : pl[pl.length - 1]) : (mv.find(x => x.t === 'nosig') || mv[0]);
      if (!LD.apply(G, 0, m).ok) break;
    }
    if (G.phase === 'over' && G.result.ok) won++;
  } catch (e) { errs++; if (errs < 3) console.log(e.message); }
}
console.log(JSON.stringify({ d: D, players: NP, level: LV, mode: MODE, games: N, naiveWinPct: +(100 * won / N).toFixed(1), errs }));
