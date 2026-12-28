// Finds a deal of the practice yard for the first game: I pick first; round 1 shows a walking and a turning card, round 2 two cards of the colour of that walking card, and hitting cards come too.
const E = require('../src/engine.js'), C = E.D.CARD, k = f => p => p.filter(x => f(C[x]));
for (let s = 1, n = 0; n < 8 && s < 200000; s++) {
  const g = E.newGame({ mission: 0, level: 'easy', cadets: ['okko', 'dorrit'], seed: s, sand: false }), P = [];
  while (g.q && g.G.round < 4) { if (g.q.k === 'pick' && !P[g.G.round]) P[g.G.round] = { who: g.q.who, c: g.G.pool.slice() }; E.answer(g, 0); }
  const a = P[1], b = P[2], c = P[3]; if (!a || !b || !c || a.who) continue; const w = k(x => x.id === 'lance' || x.id === 'tilt')(a.c), t = k(x => x.id === 'drum' || x.id === 'boiler')(a.c); if (w.length !== 1 || t.length !== 1) continue;
  if (k(x => x.el === C[w[0]].el)(b.c).length < 2 || k(x => x.kind === 'turn')(b.c).length < 1 || k(x => x.kind === 'attack')(b.c).length < 1 || k(x => x.kind === 'attack')(c.c).length < 2) continue;
  n++; console.log(s, P.slice(1, 4).map(p => p.who + ':' + p.c.join(',')).join('  '));
}
