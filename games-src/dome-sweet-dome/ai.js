// Dome Sweet Dome: the rivals. choose(view, level, seed) gets engine.view(G, seat): its own cards, everything open, nothing else.
// Easy and Normal judge by a table of what things are worth. Hard plays practice games: closed cards by lot, everybody judges like Normal.
(function (root) {
  const node = typeof module !== 'undefined', E = node ? require('./engine.js') : DSDEngine, K = E.K, I = E.inner;
  // worth of a building beyond the people in it, in coins, if built early
  const EXTRA = { swapshop: 4, viewinn: 5, cradles: 4, spareparts: 1, turnips: 4, bigear: 2, compost: 2, thinkshed: 2, soup: 6, sandpit: 5, sunroof: 1, arrivals: 4, drawer: 4, stargazer: 4, deepshaft: 7, postoffice: 3, crawlways: 2, hummer: 5, cratehall: 3, tinquarry: 4, hamsters: 1, panicroom: -4, dock: 2, hole: 4, flasks: 4, copybooth: 5, towerblock: 2, huts: 2, seconddome: -4, fluff: 3, banner: 6, rustworks: 3, batteries: 4, sparkwheel: 5, rockclub: 3, glassgardens: 3, shredder: 2, gaswell: 3, windowbox: 3, cabbages: 5, stove: 3, echo: 3, brickoven: 7, garagelab: 2, belt: 4 };
  const SEAT = { stove: 5, batteries: 6, cradles: 6, drawer: 3, gaswell: 3, spareparts: 3, sunroof: 2, fluff: 3 }; // where a crate does something
  const late = G => Math.max(.15, 1 - G.mishap / 11), n = (p, G, id) => p.b.reduce((m, b) => m + (G.k[b.c] === id), 0), need = (G, p) => { const g = n(p, G, 'glassgardens'); return p.b.filter(b => G.k[b.c] !== 'banner' && !(g && b.cr)).length; };
  const worth = (G, c) => { const k = K[G.k[c]]; return k.people + EXTRA[k.id] * late(G) * 1.5; };
  const short = (G, p) => need(G, p) + 1 - p.meals, mealv = (G, p, m) => { const s = Math.max(0, short(G, p)); return Math.min(m, s) * 1.5 + Math.max(0, m - s) * (n(p, G, 'turnips') ? .9 : .35); };
  const planv = p => p.hand.length < 2 ? 2.2 : p.hand.length < 5 ? 1.5 : .6, coinv = (G, p, m) => m * (p.coins > 14 ? .6 : 1);
  const cratev = (G, p) => Math.max(0, ...p.b.map(b => seat(G, p, b))), seat = (G, p, b) => { const w = SEAT[G.k[b.c]] || 0; return (w ? w / (1 + b.cr * .5) : .6) + (n(p, G, 'glassgardens') && !b.cr ? 1.2 : 0) + (G.k[b.c] === 'sunroof' && b.cr % 2 ? 1 : 0); };
  const best = (L, f) => { let b = L[0], v = -1e9; for (const x of L) { const y = f(x); if (y > v) { v = y; b = x; } } return b; };
  function gainv(G, p, L) { // what a list of steps is worth
    let v = 0; for (const d of L) v += d[0] === 'coins' ? coinv(G, p, d[1]) : d[0] === 'meals' ? mealv(G, p, d[1]) : d[0] === 'people' ? d[1] * 1.1 : d[0] === 'draw' ? d[1] * planv(p) : d[0] === 'discard' ? -.7 * d[1] : d[0] === 'crates' ? d[1] * Math.min(3, cratev(G, p)) : d[0] === 'here' ? 2 * d[1] : d[0] === 'favour' ? 5 * late(G) : d[0] === 'act' ? actv(G, p, d[1]) : d[0] === 'losecoins' ? -d[1] : d[0] === 'losemeals' ? -d[1] * .8 : d[0] === 'lose' ? -d[1] : d[0] === 'any' ? 6 : d[0] === 'tin' ? (p.coins ? 2 : 5) : d[0] === 'percrate' ? 1.5 : d[0] === 'pick' ? Math.max(...d[1].map(x => gainv(G, p, x))) : d[0] === 'may' ? Math.max(0, gainv(G, p, d[3]) - 1.5) : d[0] === 'build' ? Math.max(0, buildv(G, p, d[1] || {})) : d[0] === 'rich' ? (p.coins > 9 ? 2 : 0) : d[0] === 'idea' ? .5 : 0; return v;
  }
  const buildv = (G, p, o) => { const L = I.buildable(G, p, o); return L.length ? Math.max(...L.map(c => net(G, p, c))) : 0; }, net = (G, p, c) => worth(G, c) - .9 * E.priceOf(G, p, c) - 1;
  function actv(G, p, a) {
    if (a === 'build') return buildv(G, p, {}); let v = gainv(G, p, E.ACT[a].do); if (!G.noAb) for (const b of p.b) { const on = K[G.k[b.c]].on[a]; if (on) v += gainv(G, p, on); }
    if (a === 'dig') { const w = p.hand.filter(c => E.priceOf(G, p, c) > p.coins); v += w.length ? 1.5 : p.hand.length ? 0 : -2; } return v;
  }
  function pick(G, s, L) { // Normal: one answer. Reads only what the seat knows.
    const p = G.p[s], q = p.ask; if (L.length === 1) return L[0]; const core = L.filter(x => x.a !== 'drawer'), dr = L.find(x => x.a === 'drawer');
    if (dr && (p.hand.length < 3 || q.k === 'raze' || q.k === 'losecrate' || q.k === 'window')) return dr; L = core; if (L.length === 1) return L[0];
    const keep = b => EXTRA[G.k[b.c]] * late(G) + b.cr * 1.2 - gainv(G, p, K[G.k[b.c]].lost) + (G.k[b.c] === 'banner' ? -3 : 0), B = c => p.b.find(b => b.c === c);
    switch (q.k) {
      case 'work': return best(L, x => actv(G, p, x.act));
      case 'build': return best(L, x => x.a === 'no' ? 0 : net(G, p, x.c));
      case 'discard': case 'foreman': case 'pass': return best(L, x => (q.k === 'foreman' ? 1 : -1) * (worth(G, x.c) - .8 * K[G.k[x.c]].cost));
      case 'place': return best(L, x => seat(G, p, B(x.c)));
      case 'losecrate': case 'sell': case 'piler': { const y = best(L.filter(x => x.c !== undefined), x => -seat(G, p, { ...B(x.c), cr: B(x.c).cr - 1 })); return q.k === 'piler' && q.n <= 0 || q.k === 'sell' && seat(G, p, { ...B(y.c), cr: B(y.c).cr - 1 }) > 2.5 ? L.find(x => x.a === 'no') : y; }
      case 'move': { const f = x => x.a === 'no' ? .3 : seat(G, p, B(x.to)) - seat(G, p, { ...B(x.c), cr: B(x.c).cr - 1 }); return best(L, f); }
      case 'raze': return best(L, x => -keep(B(x.c)) - (K[G.k[x.c]].people + p.people < q.n ? 5 : 0));
      case 'may': {
        const cost = x => x.a === 'raze' ? keep(B(x.c)) + (q.home ? -2 : 0) : x.a === 'crate' ? seat(G, p, { ...B(x.c), cr: B(x.c).cr - 1 }) : x.a === 'plan' ? worthPlan(G, p, x.c) * (q.res === 'plan' ? q.n : 1) : q.res === 'coins' ? .9 * q.n : q.res === 'people' ? 1.1 * q.n : q.res === 'here' ? 1 : p.meals - q.n >= need(G, p) ? .4 * q.n : 1.5 * q.n;
        const v = q.home ? 0 : gainv(G, p, q.then), lose = gainv(G, p, q.or); return best(L, x => x.a === 'no' ? lose : v - cost(x));
      }
      case 'pick': return best(L, x => gainv(G, p, q.of[x.i]));
      case 'order': return best(L, x => q.of[x.i].w === 'arrivals' ? 0 : 1);
      case 'favour': return best(L, x => ({ 'f-people': 2.4, 'f-coins': 2.2, 'f-meals': 1 + mealv(G, p, 2) / 2, 'f-plan': 1.4, 'f-crate': Math.min(3, cratev(G, p)) })[G.k[x.c]]);
      case 'mix': return best(L, x => { const left = p.meals - x.n; return left >= need(G, p) ? x.n : -100 + left; });
      case 'echo': return best(L, x => gainv(G, p, K[G.k[x.c]].play)); case 'again': return best(L, x => gainv(G, p, Object.values(K[G.k[x.c]].on)[0]));
      case 'oops': return L.find(x => x.a !== 'no'); case 'mince': return L[Math.min(p.coins, Math.max(0, short(G, p)))];
      case 'bury': { const u = L.find(x => x.a === 'unbury'); if (u && (p.under.length >= 2 || G.mishap >= 6)) return u; const h = L.filter(x => x.a === 'bury'); return h.length > 1 && G.mishap < 8 ? best(h, x => -worthPlan(G, p, x.c)) : L[L.length - 1]; }
    } return L[0];
  }
  const worthPlan = (G, p, c) => Math.max(.5, Math.min(3, (worth(G, c) - E.priceOf(G, p, c)) / 3)) * (p.hand.length > 4 ? .5 : 1);
  function finish(G, stop) { while (!G.over && G.turn < stop) { const s = E.asked(G)[0]; I.reply(G, s, pick(G, s, E.legal(G, s))); } }
  function score(G, s) { const all = G.p.map((_, i) => E.total(G, i)), me = all[s], top = Math.max(0, ...all.filter((_, i) => i !== s)); if (G.over && G.seats > 1) return (G.over.win.includes(s) ? 1 / G.over.win.length : 0) + (me - top) / 100; return G.seats === 1 ? (G.over && G.over.win.length ? 14 : G.mishap + G.extra) + me / 100 : (me > top ? .7 : .1) + (me - top) / 60; }
  const LEVEL = { easy: { slip: .3 }, normal: { slip: 0 }, hard: { slip: 0, n: 16 } }, DEEP = { work: 1, build: 1, raze: 1, may: 1, pick: 1, favour: 1, echo: 1, again: 1, bury: 1, foreman: 1 };
  function choose(v, level, seed) {
    const o = LEVEL[level], L = v.legal; if (L.length === 1) return L[0]; let r = (seed * 7919 + v.turn * 104729 + 13) | 0; const rnd = () => { r = Math.imul(r ^ r >>> 15, 0x2c1b3c6d) + 0x6D2B79F5 | 0; return (r >>> 0) / 4294967296; }; rnd();
    if (rnd() < o.slip) return L[Math.floor(rnd() * L.length)]; const base = pick(E.guess(v, 1), v.seat, L); if (!o.n || !DEEP[v.ask.k]) return base;
    const seen = new Set(), key = x => x.c !== undefined ? x.a + v.k[x.c] + (v.p[v.seat].b.find(b => b.c === x.c) || { cr: 0 }).cr : JSON.stringify(x);
    let C = L.filter(x => !seen.has(key(x)) && seen.add(key(x))).map(x => ({ x, t: x === base ? .02 : 0, n: 0 })); // twins count once
    for (let i = 0, step = o.n / 4; i < o.n && C.length > 1; i += step) { // the weaker half leaves after every quarter
      for (const c of C) for (let j = i; j < i + step; j++) { const G = E.guess(v, 1 + j * 7717 + (seed | 0)); I.reply(G, v.seat, c.x); finish(G, v.turn + 60); c.t += score(G, v.seat); c.n++; }
      C.sort((a, b) => b.t / b.n - a.t / a.n); C = C.slice(0, Math.max(2, C.length >> 1));
    } return C[0].x;
  }
  const API = { choose, pick, LEVEL, EXTRA }; if (node) module.exports = API; else root.DSDAi = API;
})(this);
