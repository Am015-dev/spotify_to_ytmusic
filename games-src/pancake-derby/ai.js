// Pancake Derby: the rivals. They get E.view(G, seat) only: own cards, all open things, never a hidden colour or the seed.
// choose(view, level, rand) -> one legal action. level: 'easy' | 'normal' | 'hard'. Every action gets a value in coins, the best one is taken.
(function (root) {
  const E = typeof module !== 'undefined' ? require('./engine.js') : PancakeDerby, { run, over } = E.inner, F = E.C.finish;
  const LV = {
    easy: { runs: 40, noise: 2.5, wait: 1, side: false, tempo: 0 },
    normal: { runs: 120, noise: 0.5, wait: 1, side: false, tempo: 0 },
    hard: { runs: 500, noise: 0, wait: 0, side: true, tempo: 0.5 },
  };
  const seedOf = V => { let h = 2166136261; for (const c of JSON.stringify(V)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); const g = { rng: h | 0 }; return () => E.inner.rnd(g); };
  // The same open table is looked at by several seats: work it out once. The dice of the trial races hang on the table alone, so a choice can be repeated.
  const legs = new Map(), races = new Map(), tableOf = V => V.track.join('.') + JSON.stringify([V.out.map(o => o.d).sort(), Object.entries(E.napkins(V)).map(([i, n]) => i + n.side)]);
  // chance of every racer to be first and last at the end of the whole race: played to the end many times with fresh dice
  function race(V, runs) {
    const key = runs + tableOf(V); if (races.has(key)) return races.get(key); const rand = seedOf(key), res = play(V, runs, rand); if (races.size > 50) races.clear(); races.set(key, res); return res;
  }
  function play(V, runs, rand) {
    const first = [0, 0, 0, 0, 0], last = [0, 0, 0, 0, 0], naps = E.napkins(V), gone = V.out.map(o => o.d);
    for (let i = 0; i < runs; i++) {
      const T = V.track.slice(); let bag = [0, 1, 2, 3, 4, 5].filter(d => !gone.includes(d)), nn = naps;
      while (!over(T)) { if (bag.length < 2) { bag = [0, 1, 2, 3, 4, 5]; nn = {}; } const d = bag.splice(Math.floor(rand() * bag.length), 1)[0]; run(T, nn, d, 1 + Math.floor(rand() * 3), rand() < .5); }
      const r = E.rank(T); first[r[0]] += 1 / runs; last[r[4]] += 1 / runs;
    }
    return { first, last };
  }
  const worth = (o, c, v) => v * o.first[c] + E.C.leg.second * o.second[c] + E.C.leg.rest * (1 - o.first[c] - o.second[c]);
  const odds = V => { const k = tableOf(V); if (!legs.has(k)) { if (legs.size > 200) legs.clear(); legs.set(k, E.odds(V)); } return legs.get(k); };
  const atPlace = (o, c, pos) => [o.first, o.second, o.third, o.fourth, o.last][pos - 1][c], placed = (o, c, pos) => 4 * atPlace(o, c, pos) - 1;   // +3 or -1
  const held = (o, t) => t.pos ? placed(o, t.c, t.pos) : worth(o, t.c, t.v);
  const mine = (V, o) => V.p[V.me].tickets.reduce((a, t) => a + held(o, t), 0);

  function values(V, level, rand) {
    const P = LV[level], L = E.legal(V), o = odds(V), me = V.p[V.me], R = me.hand.length ? race(V, P.runs) : null;
    const next = L.filter(x => x.a === 'ticket').map(x => worth(o, x.c, E.VAL[V.tickets[x.c]])).sort((a, b) => b - a)[0] || 0;
    const pay = (on, c) => { // coins of a right card: cards of others before it count as right about as often as a fair guess
      const p = R[on][c], k = V[on].filter(b => b.s !== V.me).length * Math.min(.6, p), tab = i => i < F.right.length ? F.right[i] : F.rightLater, f = Math.floor(k); return p * (tab(f) + (k - f) * (tab(f + 1) - tab(f))) + (1 - p) * F.wrong; };
    const list = L.map(x => { let v = 0;
      if (x.a === 'shake') v = E.C.leg.shakeCoin - P.tempo * Math.max(0, next - 1); // a shake hands the next seat the good ticket and fresh news
      if (x.a === 'ticket') v = worth(o, x.c, E.VAL[V.tickets[x.c]]);
      if (x.a === 'napkin') v = o.land[x.at] * E.C.napkin.coin - (me.nap ? o.land[me.nap.at] : 0);
      if (x.a === 'photo') v = 1.6 * Math.min(1, o.land[x.at]) - (V.cam ? 1.6 * Math.min(1, o.land[V.cam.at]) : 0);
      if (x.a === 'place') v = placed(o, x.c, x.pos) - (x.t < 0 ? 0 : held(o, me.tickets[x.t]));
      if (x.a === 'bet') v = pay(x.on, x.c) - P.wait;
      if (x.a === 'partner') v = Math.max(0, ...V.p[x.s].tickets.map(t => held(o, t)), V.p[x.s].shakes ? 1 : 0);
      return { x, v: v + P.noise * (rand() - .5) }; }).sort((a, b) => b.v - a.v);
    if (P.side && me.tickets.length) { // how a napkin bends the odds of my own tickets: exact, for the few best places
      const base = mine(V, o); for (const e of list.filter(e => e.x.a === 'napkin').slice(0, 8)) { const W = { ...V, p: V.p.map((p, i) => i === V.me ? { ...p, nap: { at: e.x.at, side: e.x.side } } : p) }; e.v += mine(V, odds(W)) - base; }
      list.sort((a, b) => b.v - a.v);
    }
    return list;
  }
  const choose = (V, level, rand = seedOf(V), skip = '') => values(V, level, rand).find(e => !skip.includes(e.x.a)).x;   // skip: moves the first game has not explained yet
  const api = { LV, choose, values, race };
  if (typeof module !== 'undefined') module.exports = api; else root.PancakeRivals = api;
})(typeof window !== 'undefined' ? window : globalThis);
