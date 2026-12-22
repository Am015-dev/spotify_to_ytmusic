// The test-tube side: how good are the ways to use the droplet steps? Usage: node tubes-sim.js <A> <B> [games=300] [seed=1] [players=2]
// A and B: "normal" (the computer's own choice), "pot" (always the pot droplet), "tubes" (always the tubes), or a number (the computer with that weight for later glasses).
const CF = require('./src/engine.js'); require('./src/ai.js');
const [A = 'normal', B = 'pot', N = 300, S = 1, NP = 2] = process.argv.slice(2); let win = 0, n = 0, sa = 0, sb = 0, tube = 0; const end = {};
for (let g = 0; g < +N; g++) {
  const me = g % NP, G = CF.newGame({ players: +NP, seed: S * 100000 + g, ai: Array(+NP).fill('normal'), setMode: [1, 2, 3, 4, 'random'][g % 5], tubes: true }); let c = 0;
  while (G.phase !== 'over' && c++ < 5000) for (const s of CF.pending(G)) {
    const how = s === me ? A : B, q = G.players[s].q; CF.AI.setTubeAhead(isNaN(how) ? CF.AI.TUBE_AHEAD : +how);
    const legal = CF.moves(G, s); const m = q && /^tube/.test(q.h) && how === 'pot' ? legal[0] : q && /^tube/.test(q.h) && how === 'tubes' ? legal[legal.length - 1] : CF.AI.choose(G, s);
    const r = CF.apply(G, s, m); if (!r.ok) throw new Error(r.error); }
  const e = CF.checkInvariants(G); if (e.length || G.phase !== 'over') throw new Error('seed ' + g + ' ' + e.join(';') + ' ' + G.phase);
  n++; if (G.winners.includes(me)) win += 1 / G.winners.length; sa += G.players[me].vp; sb += G.players[(me + 1) % NP].vp; tube += G.players[me].tube; end[G.players[me].tube] = (end[G.players[me].tube] || 0) + 1;
}
console.log(A, 'against', B + ':', (100 * win / n).toFixed(1) + '% wins,', (sa / n).toFixed(1), 'to', (sb / n).toFixed(1), 'points, glass reached', (tube / n).toFixed(1), JSON.stringify(end));
