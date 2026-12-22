// Fair-play sims (slow; run in shards): node tests/fair-sim.js seat|advice <games> <shard> <shards>  -> JSON line
//  seat:   normal vs normal, 2 players, seeds 1..N, maps A-D: seat-0 win share must be 50% within the 95% band.
//  advice: the suggested starting hand (play.js suggestKeep = the normal AI's keep) vs a random keep, rest played by the normal AI,
//          seats alternate; following the advice must win >= the bot baseline (50%).
const WH = require('../src/engine.js'), AI = require('../src/ai.js');
const [mode, N, shard, shards] = [process.argv[2], +process.argv[3], +process.argv[4] || 0, +process.argv[5] || 1];
function rng(seed) { let v = seed >>> 0 || 1; return () => (v = (v * 1103515245 + 12345) % 2147483648) / 2147483648; }
let w = [0, 0], tie = 0, games = 0, adv = 0, rnd = 0, turns = 0;
for (let i = shard; i < N; i += shards) {
  const seed = 4000 + i, G = WH.newGame({ players: 2, seed, map: 'ABCDEFGHIJ'[i % 10], seats: [{ ai: 'normal' }, { ai: 'normal' }] });
  const randSeat = mode === 'advice' ? i % 2 : -1, r = rng(seed * 7 + 1); let k = 0;
  while (!G.over && k++ < 40000) {
    const s = WH.toMove(G), t = G.pend[G.pend.length - 1], L = WH.legal(G);
    WH.apply(G, s === randSeat && t.k === 'keep' ? L[Math.floor(r() * L.length)] : AI.choose(G, 'normal'));
  }
  games++; turns += G.turn;
  if (Array.isArray(G.winner)) tie++; else { w[G.winner]++; if (randSeat >= 0) { if (G.winner === randSeat) rnd++; else adv++; } }
}
console.log(JSON.stringify({ mode, games, w, tie, adv, rnd, turns }));
