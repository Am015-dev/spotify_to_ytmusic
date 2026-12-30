// journey-rules.js: what a stop of the journey adds to a game: how well each rival thinks, how a boss bets, and when the goal is met (PDJR).
// No page here: the table, the rivals' own thread and journey-sim.js all use this one file. The dice and the rules are the engine's, for everybody the same.
(function (root) {
  const node = typeof module !== 'undefined', E = node ? require('../engine.js') : PancakeDerby, R = node ? require('../ai.js') : PancakeRivals, { rnd, at } = E.inner;
  // a rival's level is one number: how far off, in coins, he may judge a move. 0 judges as well as the game can, 10 is a guest who bets by the colours
  const level = n => { const k = 'j' + n; R.LV[k] = R.LV[k] || { runs: 120, noise: n, wait: n < .5 ? 0 : 1, side: false, tempo: n < .5 ? .5 : 0 }; return k; };
  // The bosses. Each has one habit, said on the card before the race, that can be seen on the table and used against him. It is only a wish for a move that is allowed anyway.
  const HABIT = {
    leader: (V, x) => x.a === 'ticket' && x.c === E.rank(V.track)[0] && V.p[V.me].tickets.filter(t => t.c === x.c).length < 2 ? 6 : 0,                                 // always bets on who is in front
    crumbs: (V, x) => { if (x.a !== 'napkin' || x.side !== 'crumbs') return 0; const i = at(V.track, '' + E.rank(V.track)[0]), n = V.p[V.me].nap, near = q => q > i && q < i + 4; return near(x.at) && !(n && near(n.at)) ? 6 : 0; }, // crumbs in front of the leader
    early: (V, x) => x.a === 'bet' && x.c === E.rank(V.track)[x.on === 'first' ? 0 : 4] && !V[x.on].some(b => b.s === V.me) ? 8 : 0,                                       // lays the race bets at once, on what it sees
    copy: (V, x) => { const mine = V.p[0].tickets, c = mine.length ? mine[mine.length - 1].c : -1; return x.a === 'ticket' && x.c === c && V.p[V.me].tickets.filter(t => t.c === c).length < mine.filter(t => t.c === c).length ? 6 : 0; } // whatever I bet on, it bets on too
  };
  const seed = V => { let h = 2166136261; for (const c of JSON.stringify(V)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); const g = { rng: h | 0 }; return () => rnd(g); };
  // q = {n: noise, boss: seat of the boss, habit}
  function choose(V, q, rand) {
    const L = R.values(V, level(q.n), rand || seed(V)); if (V.me === q.boss && q.habit) { for (const e of L) e.v += HABIT[q.habit](V, e.x); L.sort((a, b) => b.v - a.v); }
    if (q.wish) { for (const e of L) e.v += q.wish(V, e.x); L.sort((a, b) => b.v - a.v); } return L[0].x;   // wish: only the simulation's stand-in for a player
  }
  const plain = R.choose; R.choose = (V, lv, rand, skip) => lv && typeof lv === 'object' ? choose(V, lv, rand) : plain(V, lv, rand, skip);

  // ---- one stop ----
  function start(def, sd) {   // def.setup: {seats, photo, places, coins: [mine, theirs]}
    const s = def.setup, G = E.newGame({ seats: s.seats, seed: sd, photo: s.photo, places: s.places }); if (s.coins) G.p.forEach((p, i) => { p.coins = s.coins[i ? 1 : 0]; }); G.j = { wrong: 0, nap: 0, cam: 0, half: 0 }; return G;
  }
  const place = G => 1 + G.p.filter((p, i) => i && p.coins > G.p[0].coins).length;   // a shared place counts as the better one
  function note(G, legs) {   // legs: the race stops after so many; after every action: what the goal asks for
    const j = G.j; for (const e of G.ev) { if (e.e === 'pay' && !e.seat) { if (e.why === 'napkin') j.nap += e.n; if (e.why === 'photo') j.cam += e.n; if (e.why === 'leg') j.wrong += e.parts.filter(p => p.why === 'ticket' && p.n < 0).length; } if (e.e === 'newleg' && e.leg === legs + 1) { if (legs) j.half = place(G); } }
  }
  const ended = (G, goal) => G.phase === 'over' || !!(goal.legs && G.j.half);   // a race of two legs stops there
  function won(G, goal) {
    const j = G.j, p = goal.legs && j.half || place(G); return p <= (goal.top || 99) && (goal.wrong === undefined || j.wrong <= goal.wrong) && j.nap >= (goal.nap || 0) && j.cam >= (goal.cam || 0) && (!goal.foe || G.p[0].coins > G.p[1].coins);
  }
  const metrics = (G, goal) => ({ won: goal ? won(G, goal) : undefined, place: G.j.half && G.phase !== 'over' ? G.j.half : place(G), coins: G.p[0].coins, wrong: G.j.wrong, nap: G.j.nap, cam: G.j.cam });
  const api = { HABIT, choose, start, place, note, ended, won, metrics };
  if (node) module.exports = api; else root.PDJR = api;
})(typeof window !== 'undefined' ? window : globalThis);
