// Seeded bots for self-play: random, greedy (one move ahead on the AI's own evaluation) and the game's AI at any level.
const E = require('../src/engine.js'), A = require('../src/ai.js');
function rng(seed) { let r = (seed * 2654435761) >>> 0; return () => { r = (r + 0x6D2B79F5) | 0; let t = Math.imul(r ^ (r >>> 15), r | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
// returns the next move list for the side to act (AI plans can be several moves)
function decide(kind, G, rand) {
  const vs = E.validMoves(G);
  // greedy plays 1 move in 10 at random: pure greedy pairs can loop forever (take 2, return 2, both sides, every turn)
  if (kind === 'random' || (kind === 'greedy' && rand() < 0.1)) return [vs[Math.floor(rand() * vs.length)]];
  if (kind === 'greedy') {
    const p = G.turn; let best = vs[0], bv = -Infinity;
    for (const m of vs) { const H = E.clone(G); E.performMove(H, m, true); const v = A.evalFor(H, p); if (v > bv) { bv = v; best = m; } }
    return [best];
  }
  return A.pick(G, kind);   // 'easy' | 'normal' | 'hard'
}
module.exports = { rng, decide, E, A };
