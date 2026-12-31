// The Great Crumb Robbery: the rivals. choose(view, level, seed) gets engine.view(G, seat): open cards, its own cards, counts, nothing else.
// They deal the hidden cards at random, play the round to its end many times and take what turns out best on average.
(function (root) {
  const node = typeof module !== 'undefined', E = node ? require('./engine.js') : CREngine, { rnd, shuffle, isPlan } = E.inner;
  const LEVEL = { easy: { n: 2, slip: .3 }, normal: { n: 14, slip: 0 }, hard: { n: 160, slip: 0 } }, WISH = { grab: 4, dash: 2, climb: 1.5, pop: 1.5, shove: 1.5, whistle: .8, idea: 1.5, catch: 3, ride: 1.8 }, BAG = 330, NEED = 260;
  const each = (G, h) => (G.boxes || []).map(id => E.BOX[id]).filter(b => b[h]);
  const all = Object.entries(E.T.loot.bag.worth).flatMap(([v, n]) => Array(n).fill(+v));
  const copy = G => ({ ...G, tok: G.tok, b: G.b.map(b => ({ ...b, loot: b.loot.slice(), corks: b.corks.slice() })), p: G.p.map(p => ({ deck: p.deck.slice(), hand: p.hand.slice(), disc: p.disc.slice() })), train: G.train.map(c => ({ id: c.id, in: c.in.slice(), on: c.on.slice() })), tickets: G.tickets.slice(), stack: G.stack.slice(), pick: G.pick && G.pick.slice(), keep: G.keep && G.keep.slice(), x: G.x && JSON.parse(JSON.stringify(G.x)) });
  function guess(V, seed) { // a whole table that fits what this seat sees
    const G = copy(V); G.rng = seed; G.sim = true; G.ev = null; G.stack = V.stack.map(x => ({ ...x }));
    G.p.forEach((p, s) => {
      const seen = new Set(V.stack.slice(V.step).filter(x => x.s === s && x.c >= 0).map(x => x.c)); let L;
      if (s === V.me) L = V.p[s].pool.slice(); else { L = shuffle(G, V.c.map((_, c) => c).filter(c => V.c[c].s === s && !seen.has(c))); G.stack.forEach((x, i) => { if (i >= V.step && x.s === s && x.c < 0) x.c = L.pop(); }); L.push(...V.dead[s]); }
      shuffle(G, L); if (s !== V.me) { p.hand = L.splice(0, p.hand.length); p.disc = L.splice(0, p.disc.length); } p.deck = L;
      if (s !== V.me && V.phase === 'pick' && V.pick.includes(s) && !L.some(c => isPlan(G, c))) for (const pile of [p.disc, p.hand]) { const i = pile.findIndex(c => isPlan(G, c)); if (i >= 0) { [pile[i], L[0]] = [L[0], pile[i]]; break; } }   // whoever still has to pick has a plan card in the pile
    });
    // crumb bags: unknown ones get the worths that are left, bags on other laps get the pieces that are left
    const left = all.concat(Array(Math.max(0, V.tok.filter(t => t.k === 'bag').length - all.length)).fill(E.T.startBag)), hid = []; G.tok = V.tok.map(t => ({ ...t, seen: [] })); G.tok.forEach((t, i) => { if (t.k !== 'bag') return; if (t.v === null) hid.push(i); else { const j = left.indexOf(t.v); if (!t.x && j >= 0) left.splice(j, 1); } }); shuffle(G, left).forEach((v, i) => G.tok[hid[i]].v = v);
    const used = new Set([...G.train.flatMap(c => [...c.in, ...c.on]), ...G.b.flatMap(b => b.loot)]), free = shuffle(G, G.tok.map((_, i) => i).filter(i => G.tok[i].k === 'bag' && !used.has(i))); G.b.forEach(b => b.loot = b.loot.map(t => t < 0 ? free.pop() : t));
    each(G, 'guess').forEach(b => b.guess(G, V)); return G;
  }
  const worth = (G, t) => G.tok[t].k === 'bag' ? BAG : G.tok[t].v, rich = b => b.loot.length;
  function quick(G) { // a fair, fast choice while thinking ahead
    for (const q of each(G, 'quick')) { const i = q.quick(G); if (i !== undefined) return { a: 'choose', i }; }
    const { b, k, opts } = G.ask, me = G.b[b]; let best = 0, bv = -1e9;
    if (G.ask.hook) return { a: 'choose', i: Math.floor(rnd(G) * opts.length) };   // a box's own question
    for (let i = 0; i < opts.length; i++) {
      const o = opts[i]; let v = rnd(G) * 120;
      if (G.ask.hook || o.b === 'goose') { } else if (k === 'grab') v += worth(G, o.tok); else if (k === 'pop') v += G.b[o.b].seat === me.seat ? -500 : 60 * rich(G.b[o.b]);
      else if (k === 'shove') { const x = G.b[o.b]; v += (o.drop === 'tin' ? 1000 : o.drop === 'cherry' ? 500 : o.drop ? BAG : 0) * (x.seat === me.seat ? -1 : 1) + (o.keep ? 300 : 0) + (!x.roof && o.car === G.insp ? 120 : 0); }
      else if (k === 'whistle') { for (const x of G.b) if (x.car === o.car && !x.roof) v += x.seat === me.seat ? -200 : 100; }
      else if (o.car !== undefined && !o.coach && k !== 'ride') { for (const t of G.train[o.car][me.roof ? 'on' : 'in']) v += .5 * worth(G, t); if (me.roof) for (const t of G.train[o.car].in) v += .2 * worth(G, t); if (!me.roof && o.car === G.insp) v -= 250; }
      v = each(G, 'rate').reduce((a, q) => q.rate(G, G.ask, o, a), v); if (v > bv) { bv = v; best = i; }
    }
    return { a: 'choose', i: best };
  }
  function plan(G, s) {
    const H = G.p[s].hand, jolt = G.seq[G.at].sign === 'J'; let sum = 0, L = []; for (const c of H) if (isPlan(G, c) && !(jolt && /pop|shove/.test(G.c[c].k))) { const w = WISH[G.c[c].k]; sum += w; L.push(c, w); }
    if (!G.must && (!L.length || (L.length < 8 && rnd(G) < .35))) return { a: 'draw' }; let r = rnd(G) * sum; for (let i = 0; i < L.length; i += 2) if ((r -= L[i + 1]) <= 0) return { a: 'play', c: L[i] }; return { a: 'play', c: L[0] };
  }
  const kept = (G, s) => { const c = {}; return { a: 'keep', cards: G.p[s].hand.filter(x => isPlan(G, x) && WISH[G.c[x].k] >= 1.5 && (c[G.c[x].k] = (c[G.c[x].k] || 0) + 1) < 3).slice(0, G.expert ? 4 : 1) }; };
  const picked = (G, s) => E.legal(G, s).reduce((a, m) => WISH[G.c[m.c].k] > WISH[G.c[a.c].k] ? m : a);
  const covered = (G, s) => { const L = E.legal(G, s); return L[Math.floor(rnd(G) * L.length)]; };
  function finish(G) { let n = 0; while (G.phase !== 'stop' && G.phase !== 'over' && n++ < 400) { const s = E.toMove(G); E.act(G, s, G.phase === 'run' || G.phase === 'box' ? quick(G) : G.phase === 'keep' ? kept(G, s) : G.phase === 'pick' ? picked(G, s) : G.cover != null ? covered(G, s) : plan(G, s)); } return G; }
  const value = (G, me) => each(G, 'value').reduce((v, b) => b.value(G, me, v), plain(G, me));
  function plain(G, me) { // my crumbs against the others, with what corks, tickets and the place are worth
    const togo = 4 - G.round, W = Array(G.seats).fill(0);
    if (!togo) { const S = E.score(G), t = S.seats.map(x => x.crumbs), o = Math.max(...t.filter((_, s) => s !== me)); return (S.winners.includes(me) ? 1500 : 0) + Math.max(-3000, Math.min(1500, t[me] - o)); }
    const few = Math.min(...G.b.filter(b => !b.npc).map(b => b.corks.length));
    for (const b of G.b) { if (W[b.seat] === undefined) continue; let v = each(G, 'worth').reduce((a, q) => a + q.worth(G, G.b.indexOf(b)), 0); for (const t of b.loot) v += G.tok[t].v; v += 70 * (6 - b.corks.length) + (!G.duel && !b.npc && b.corks.length === few ? 200 : 0); v -= 25 * togo * b.hit; let near = 0; for (const t of G.train[b.car][b.roof ? 'on' : 'in']) near += worth(G, t); if (b.roof) for (const t of G.train[b.car].in) near += .4 * worth(G, t); W[b.seat] += v + .12 * Math.min(near, 1500); }
    let top = -1e9, sum = 0; W.forEach((w, s) => { if (s !== me) { sum += w; if (w > top) top = w; } }); return W[me] - .4 * top - .3 * sum / (G.seats - 1);
  }
  function choose(V, level, seed) {
    const me = V.me, o = each(V, 'level').reduce((o, b) => b.level(V, me, level, o), LEVEL[level]), r = { rng: (seed * 7919 + 13) | 0 }; let L = V.legal; if (L.length < 2) return L[0];
    if (V.phase === 'keep') return kept(V, me);
    if (V.phase === 'plan') { const got = new Set(); L = L.filter(m => { const c = V.c[m.c], k = m.a + (c ? c.k + c.b + (c.plus ? '+' : '') : '') + !!m.down + (m.a === 'flask' ? m.t : ''); return !got.has(k) && got.add(k); }); if (L.length < 2) return L[0]; }
    if (o.slip && rnd(r) < o.slip) return L[Math.floor(rnd(r) * L.length)];
    const sum = L.map(() => 0); for (let i = 0; i < o.n; i++) { const g = guess(V, (rnd(r) * 1e9) | 0); L.forEach((m, j) => { const G = copy(g); E.act(G, me, m); sum[j] += value(finish(G), me); }); }
    if (V.phase === 'run' || V.phase === 'box') { const have = new Set(V.b.filter(b => b.seat === me).flatMap(b => b.loot.map(t => V.tok[t] && V.tok[t].k))); L.forEach((m, j) => { const x = V.ask && V.ask.k === 'grab' && V.ask.opts[m.i]; if (x && V.tok[x.tok] && !have.has(V.tok[x.tok].k)) sum[j] += NEED * o.n; }); }   // among loot of about the same worth, take the kind I have none of: rivals then hold different things, and a shove is a real pick
    return L[sum.indexOf(Math.max(...sum))];
  }
  const API = { choose, guess, copy, value, LEVEL }; if (node) module.exports = API; else root.CRAi = API;
})(this);
