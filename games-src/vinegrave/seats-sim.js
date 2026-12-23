// Play as it stands (every box on) with 1, 3 or 4 players, the climb drawn from all eight: random touches and always the hint against Normal, none may get stuck.
// node seats-sim.js [players 1|2|3|4] [games=40] [random|hint]
const VG = require('./src/engine.js'), { mover } = require('./balance.js'), np = +process.argv[2] || 3, N = +process.argv[3] || 40, kind = process.argv[4] || 'random';
let win = 0, mine = 0, best = 0, bad = 0; const T = [0, 0, 'mimic', 'ember', 'cascade', 'root', 'night', 'day'];
for (let g = 0; g < N; g++) {
  const me = np > 1 ? g % np : 0, tr = T[g % T.length], G = VG.newGame({ np, side: g % T.length === 1 ? 2 : 1, seed: 9500 + g, seats: Array.from({ length: np }, (_, i) => ({ name: 'P' + i, style: 'mixed' })), solo: np === 1, rivalLevel: 2, x4: true, x5: true, x7: true, red: true, lead5: true, lead4: true, leaders: true, track: tr }), a = mover(kind), b = mover('normal'); let n = 0;
  try { while (G.phase === 'play' && n++ < 4000) { const m = (VG.actor(G) === me ? a : b)(G); if (!VG.apply(G, m).ok) throw new Error('illegal ' + JSON.stringify(m)); } if (G.phase === 'play') throw new Error('stuck'); } catch (e) { bad++; console.log('BAD', g, tr, e.message); continue; }
  const S = G.p.map((p, i) => VG.score(G, i).total); win += G.winner === me ? 1 : 0; mine += S[me]; best += Math.max(0, ...S.filter((_, i) => i !== me));
}
console.log(`${np} players, ${kind}: won ${win} of ${N}, points ${(mine / N).toFixed(0)} (best rival ${(best / N).toFixed(0)}), faults ${bad}`); process.exit(bad ? 1 : 0);
