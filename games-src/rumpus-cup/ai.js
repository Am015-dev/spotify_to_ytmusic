// Rumpus Cup: the rivals. choose(view, level, seed) gets engine.view(G, seat): its own deck and offer, the open table, nothing else.
// They judge a deck by playing practice matches against typical decks of the round (field.json: decks seen in practice cups, not the decks of this game).
(function (root) {
  const node = typeof module !== 'undefined', E = node ? require('./engine.js') : RCEngine, K = E.K; let F = node ? require('./field.json') : RC_FIELD;
  const HELP = k => k.on === 'bench', LEVEL = {
    easy: { n: 10, slip: .2, cuts: 2, swap: 0, six: 0 }, normal: { n: 60, slip: 0, cuts: 3, swap: .02, six: 0 }, hard: { n: 240, slip: 0, cuts: 9, swap: .05, six: 1 }
  };
  const helps = (h, k, atk) => { const d = h.do; return d === 'raft' ? !atk : d === 'allAtk' ? atk : d === 'oneAtk' ? atk && k.p === 1 ? 2 : 0 : d === 'orchestraAtk' ? atk && k.set === 'orchestra' : d === 'two' ? k.p === 2 : k.set === d; };
  function est(S, c) { // rough strength of a card if I play it next
    const k = K[S.k[c]]; let p = k.do === 'round' ? S.round : k.p; if (k.do === 'atk2') p += 2; else if (k.do === 'atkTrophies') p += S.won[1]; else if (k.do === 'perEmpty') p += 6 - S.bench[0].length; else if (k.do === 'anyOne' || k.do === 'anyGarden') p += 2;
    for (const b of S.bench[0]) for (const h of b.c) { const q = K[S.k[h]]; if (HELP(q)) p += +helps(q, k, true); } return p;
  }
  // "under the pile, once": play a helper, and a card that takes the raft with at most 1 to spare; the first other card goes under
  function holds(S) { const c = S.ask.cards[0], spare = est(S, c) - (S.need - S.got); return !HELP(K[S.k[c]]) && !(spare === 0 || spare === 1); }
  function answer(S) { // a question inside a match
    if (S.ask.act === 'hold') return holds(S) ? S.ask.cards : [];
    const a = S.ask, d = S.mine ? 0 : S.need - S.got, by = (f, L = a.cards) => L.slice().sort((x, y) => f(y) - f(x)), e = {}; for (const c of a.cards) e[c] = est(S, c);
    if (a.act === 'under') { if (a.cards.length > 2) { const three = a.cards.slice(0, 3); return [by(c => -e[c], three)[0]]; } const [x, y] = by(c => e[c]); return [d > 0 && e[y] >= d ? x : y]; }
    if (a.act === 'fetch') return [by(c => e[c])[0]];
    if (a.act === 'order') { if (d <= 0) return by(c => e[c]); let best = null, bv = -1e9; for (const { cards } of E.inner.answers(a)) { let t = 0, i = 0; while (i < cards.length && t < d) t += e[cards[i++]]; const v = -(t < d ? 50 : i * 10) - (t - d) * .5; if (v > bv) { bv = v; best = cards; } } return best; }
    const place = c => S.bench[a.from === a.side ? 0 : 1].find(b => b.c.includes(c));
    if (a.act === 'home' && a.from !== a.side) { const h = by(c => place(c).c.length, a.cards.filter(c => HELP(K[S.k[c]]))); return h.length ? [h[0]] : []; }
    if (a.act === 'home') { // free whole places, helpers last
      const cost = c => (HELP(K[S.k[c]]) ? 3 : 0) + place(c).c.length, L = by(c => -cost(c)), out = []; for (const c of L) { const g = place(c).c; if (out.length + g.length <= a.max && !out.includes(c) && g.every(x => a.cards.includes(x)) && (!HELP(K[S.k[c]]) || S.bench[0].length > 4)) out.push(...g); }
      return out.length || !a.min ? out : [L[0]];
    }
    const L = by(c => e[c]); if (a.min) return [L[0]]; // lift onto the deck
    const g = place(L[0]).c; return g.length <= a.max && S.bench[0].length > 2 ? g.filter(c => a.cards.includes(c)) : [];
  }
  const pol = S => ({ cards: answer(S) }), CUP = [2, 2.5, 3.5, 5.5, 6, 7, 9.5, 9.5];
  const pools = {}; function pool(sets) { const key = sets.join(); return pools[key] = pools[key] || Object.fromEntries(['A', 'B'].map(l => [l, E.copies(c => c.lv === l && (c.set === 'shore' || sets.includes(c.set)))])); }
  function worth(V, deck, n, seed) { // share of practice matches won now and next round, plus the fans of the cards
    const last = V.phase === 'lasttrim', r = last ? 8 : V.round, P = pool(V.sets); let t = 0; const mine = V.won.length;
    for (let i = 0; i < n; i++) { const q = last || i % 3 ? r : Math.min(8, r + 1), f = F[q - 1], foe = f[(i * 7 + seed) % f.length], R = E.duel(deck, foe, { seed: seed * 1000 + i * 77, round: Math.min(7, q), won: [mine, Math.round((q - 1) / 2)], choose: pol, pool: P }); t += (R.win === 0) + (last ? 0 : Math.min(6, R.fans[0]) / CUP[q - 1] * .8); }
    return t / n;
  }
  const without = (D, id) => { const a = D.slice(); a.splice(a.indexOf(id), 1); return a; };
  // the bet (stake only): the name that most often takes the raft twice in practice matches. Easy takes the one it has most of
  function bet(V, level, seed) {
    const D = V.deck.map(c => V.k[c]); if (!D.length) return null; const many = id => D.filter(q => K[q].name === K[id].name).length, most = K[D.slice().sort((a, b) => many(b) - many(a) || K[b].p - K[a].p)[0]].name; if (level === 'easy') return most;
    const r = V.phase === 'lasttrim' ? 8 : V.round, f = F[r - 1], P = pool(V.sets), n = LEVEL[level].n * 2, t = {};
    for (let i = 0; i < n; i++) { const R = E.duel(D, f[(i * 7 + seed) % f.length], { seed: seed * 911 + i * 53, round: Math.min(7, r), won: [V.won.length, Math.round((r - 1) / 2)], choose: pol, pool: P }); for (const n of R.paid) t[n] = (t[n] || 0) + 1; }
    return Object.keys(t).sort((a, b) => t[b] - t[a])[0] || most;
  }
  function choose(V, level, seed) {
    const a = pickOne(V, level, seed); return V.stake && !V.match && a.a === 'done' && V.d.step === 'trim' ? { a: 'done', bet: bet(V, level, seed) } : a;
  }
  function pickOne(V, level, seed) {
    const o = LEVEL[level], rnd = (() => { let s = (seed * 7919 + 13) | 0; return () => (s = Math.imul(s ^ s >>> 15, 0x2c1b3c6d) + 0x6D2B79F5 | 0, (s >>> 0) / 4294967296); })();
    const L = V.legal; if (V.match) { return o.slip && rnd() < o.slip ? L[Math.floor(rnd() * L.length)] : { a: 'answer', cards: answer(V.match) }; }
    const d = V.d, D = V.deck.map(c => V.k[c]), sd = 1 + Math.floor(rnd() * 900), W = x => worth(V, x, o.n, sd), one = a => { const s = new Set(); return a.filter(x => !s.has(V.k[x.c]) && s.add(V.k[x.c])); };
    if (d.step === 'pile') return L.length > 1 ? L[V.round === 6 ? o.six : 1] : L[0];
    if (d.step === 'pick') {
      const P = one(L.filter(x => x.a === 'pick')); if (!P.length) return { a: 'done' }; if (o.slip && rnd() < o.slip) return P[Math.floor(rnd() * P.length)];
      const now = W(D), s = P.map(x => [x, W([...D, V.k[x.c]]) + (V.round < 3 ? K[V.k[x.c]].p * .01 : 0)]).sort((x, y) => y[1] - x[1])[0];
      if (s[1] - now < o.swap && L.some(x => x.a === 'swap')) return { a: 'swap' };
      return s[1] < now - (level === 'hard' ? 0 : .03) ? { a: 'done' } : s[0];
    }
    const cuts = one(L.filter(x => x.a === 'cut')), stop = L.find(x => x.a === 'done');
    if (d.step === 'trim' && (d.out.length >= o.cuts || D.length < 5)) return stop;
    const now = W(D), s = cuts.map(x => [x, W(without(D, V.k[x.c]))]).sort((x, y) => y[1] - x[1])[0];
    return stop && (!s || s[1] < now + (d.step === 'pay' ? -.02 : level === 'easy' ? .05 : .004)) ? stop : s[0];
  }
  const API = { holds, choose, bet, answer, worth, LEVEL, setField: f => F = f }; if (node) module.exports = API; else root.RCAi = API;
})(this);
