// Auto-play sim: seeded scenarios, half played by the greedy helper AI, half by a random legal-move bot.
// Checks every move is legal, invariants hold after every move, and every game ends. Returns win rates.
const { D, E, AI } = require('./load');
function rng(s) { return () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x80000000; }; }
function play(scId, seed, bot, nHeroes) {
  const cls = D.HERO_ORDER.slice(0, nHeroes), lvl = Math.min(9, 1 + Math.floor((scId - 1) / 3));
  const G = E.newScenario(scId, cls.map(c => ({ cls: c, lvl })), { seed, hands: !!process.env.HANDS }), r = rng(seed);
  let n = 0;
  while (!G.done) {
    if (++n > 20000 || G.round > 60) throw new Error('did not end: sc ' + scId + ' seed ' + seed + ' ask ' + (G.ask && G.ask.h));
    const legal = E.validMoves(G); if (!legal.length) throw new Error('stuck (no legal move): sc ' + scId + ' seed ' + seed + ' ask ' + JSON.stringify(G.ask));
    let m;
    if (bot === 'greedy') { m = AI.choose(G); if (!legal.some(x => JSON.stringify(x) === JSON.stringify(m))) throw new Error('illegal ' + JSON.stringify(m) + ' sc ' + scId + ' seed ' + seed); }
    else m = legal[Math.floor(r() * legal.length)];
    E.apply(G, m); G.ev = [];
    const inv = E.checkInvariants(G); if (inv.length) throw new Error('invariant: ' + inv.join('; ') + ' sc ' + scId + ' seed ' + seed);
  }
  return { won: !!G.done.won, rounds: G.round };
}
function run(N) {
  const out = { greedy: { g: 0, w: 0 }, random: { g: 0, w: 0 }, errors: [] , rounds: 0};
  for (let i = 0; i < N; i++) {
    const sc = D.SCEN_LIST[i % D.SCEN_LIST.length].id, bot = (Math.floor(i / D.SCEN_LIST.length) % 2) ? 'random' : 'greedy', seed = 7000 + i;
    try { const r = play(sc, seed, bot, 2 + (i % 3 === 2 ? 1 : 0)); out[bot].g++; if (r.won) out[bot].w++; out.rounds += r.rounds; }
    catch (e) { out.errors.push(e.message); }
  }
  return out;
}
module.exports = { play, run };
if (require.main === module) { const t = Date.now(), o = run(+process.argv[2] || 200); console.log(JSON.stringify({ greedy: o.greedy, random: o.random, errors: o.errors.length, first: o.errors.slice(0, 3), avgRounds: +(o.rounds / (+process.argv[2] || 200)).toFixed(1), s: (Date.now() - t) / 1000 })); }
