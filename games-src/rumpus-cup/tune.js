// Balance pieces. node tune.js <kind> <games> <base seed>: prints one JSON line. Kinds: see TABLES. sim.js runs them side by side.
const E = require('./engine.js'), A = require('./ai.js');
const step = (G, s) => G.p[s].d && G.p[s].d.step;
// three ways to play without thinking
const RANDOM = {
  taps: (L, r) => L[Math.floor(r() * L.length)], // every legal touch equally likely, throwing out included
  keep: (L, r, st) => st === 'trim' ? L[L.length - 1] : takes(L, r), // takes all cards it may, never throws one out
  start: (L, r, st, G, s) => { if (st !== 'trim') return takes(L, r); const c = L.filter(x => x.a === 'cut' && E.K[G.k[x.c]].id === 'beginner'); return c.length && r() < .6 ? c[0] : L[L.length - 1]; } // random cards, but throws Beginners out
};
const takes = (L, r) => { const P = L.filter(x => x.a !== 'done' && x.a !== 'swap'); const Q = P.length ? P : L; return Q[Math.floor(r() * Q.length)]; };
function play(o) { // o: {seats, who: level or RANDOM name for seat 0, rest, robot, seed}
  let t = o.seed * 7 + 1; const r = () => (t = (t * 48271) % 2147483647) / 2147483647, G = E.newGame({ seats: o.seats, seed: o.seed, robot: o.robot }); let i = 0;
  while (G.phase !== 'over') { const s = E.toAct(G)[0]; if (s == null) throw new Error('stuck'); if (++i > 6000) throw new Error('endless'); const w = s ? o.rest : o.who, L = RANDOM[w] && E.legal(G, s); E.act(G, s, L ? RANDOM[w](L, r, step(G, s), G, s) : A.choose(E.view(G, s), w, o.seed * 1000 + i)); if (o.check) E.check(G); }
  return { G, i };
}
if (require.main === module) {
  const [, , kind, N, base] = process.argv, [seats, who, rest, lv, solo] = kind.split(','), out = { kind, n: 0, win: 0, final: 0, bad: 0, rounds: 0, why: {}, deck: 0, t: Date.now() };
  for (let g = 0; g < +N; g++) { try { const { G } = play({ seats: +seats, who, rest, seed: +base + g, robot: { level: +lv || 1, solo: !!solo }, check: !rest || rest === 'keep' }); out.n++; out.win += G.champ === 0; out.final += (G.final || []).includes(0); out.rounds += G.round; out.deck += G.p[0].deck.length; for (const h of G.hist) out.why[h.why] = (out.why[h.why] || 0) + 1; } catch (e) { out.bad++; out.err = e.message; } }
  out.t = Date.now() - out.t; console.log(JSON.stringify(out));
}
module.exports = { play };
