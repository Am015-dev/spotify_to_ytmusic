// Pancake Derby: the rules, nothing else. Seeded, no page. State G is plain JSON; act() returns what happened as events (who, what, why).
// Track T: 18 strings, one per space, each a stack from bottom to top. '0'-'4' racers, '5' dark and '6' light waffle. T[0] = over the line backwards, T[17] = through the finish.
(function (root) {
  const C = typeof module !== 'undefined' ? require('./content/game.json') : PD_GAME;
  const N = C.track.spaces, GOAL = N + 1, GREY = 5, SHAKES = C.leg.shakes, VAL = C.leg.tickets, SIDE = C.napkin.sides;
  const rnd = G => { let t = G.rng = (G.rng + 0x6D2B79F5) | 0; t = Math.imul(t ^ t >>> 15, 1 | t); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const int = (G, n) => Math.floor(rnd(G) * n), shuffle = (G, a) => { for (let i = a.length; i > 1;) { const j = int(G, i--);[a[i], a[j]] = [a[j], a[i]]; } return a; };

  // ---- the race ----
  const at = (T, id) => { for (let i = 0; i <= GOAL; i++) if (T[i].includes(id)) return i; return -1; };
  const rank = T => { const r = []; for (let i = GOAL; i >= 0; i--) for (let k = T[i].length; k--;) if (T[i][k] < '5') r.push(+T[i][k]); return r; }; // racers, first to last
  // which waffle runs: [id, why]
  function waffle(T, light) {
    const s5 = T[at(T, '5')], s6 = T[at(T, '6')];
    if (s5.includes('56')) return ['6', 'on top']; if (s5.includes('65')) return ['5', 'on top'];
    const load = (s, id) => /[0-4]/.test(s.slice(s.indexOf(id) + 1)), a = load(s5, '5'), b = load(s6, '6');
    return a !== b ? [a ? '5' : '6', 'carries'] : [light ? '6' : '5', 'colour'];
  }
  // One die: changes T. naps[space] = {side, s}. Returns the space of the napkin that was hit, or 0. ev collects the story if given.
  function run(T, naps, die, n, light, ev) {
    let id = '' + die, why = 'die', dir = 1; if (die === GREY) { [id, why] = waffle(T, light); dir = -1; if (ev) ev.push({ e: 'waffle', who: +id, why, face: light ? 'light' : 'dark' }); }
    const from = at(T, id), k = T[from].indexOf(id), unit = T[from].slice(k); T[from] = T[from].slice(0, k);
    const go = (a, b, how) => { const to = Math.max(0, Math.min(GOAL, b)), cross = to === 0 || to === GOAL, under = how === 'crumbs', on = T[to]; T[to] = under ? unit + on : on + unit;
      if (ev) { ev.push({ e: 'move', who: +id, carries: unit.slice(1).split('').map(Number), from: a, to, why: how }); ev.push(cross ? { e: 'cross', who: +id, way: to ? 'finish' : 'backwards' } : { e: 'land', at: to, how: !on ? 'alone' : under ? 'under' : 'over', stack: T[to].split('').map(Number) }); } };
    const to = from + dir * n, nap = naps[to]; if (!nap) { go(from, to, 'die'); return 0; }
    if (ev) { ev.push({ e: 'move', who: +id, carries: unit.slice(1).split('').map(Number), from, to, why: 'die' }); ev.push({ e: 'napkin', at: to, side: nap.side, owner: nap.s }); }
    go(to, to + dir * SIDE[nap.side], nap.side); return to;
  }
  const over = T => !!(T[0] || T[GOAL]);

  // Exact chances for the rest of this leg: every order of the dice still in the shaker and every face, one die always stays in. Same positions are counted once.
  // {first, second, last: [5 chances], land: [chance-weighted hits per napkin space / stops per space], end: chance that the race ends in this leg}
  function odds(G) {
    const naps = napkins(G), memo = new Map(), left = SHAKES - G.out.length, mask = G.out.reduce((m, d) => m & ~(1 << d.d), 63), W = 15 + GOAL + 2;
    const leaf = (T, v, p) => { const r = rank(T); v[r[0]] += p; v[5 + r[1]] += p; v[10 + r[4]] += p; v[W + r[2]] += p; v[W + 5 + r[3]] += p; if (over(T)) v[W - 1] += p; };
    const rec = (T, m, n) => {
      const key = m + T.join('.'); let v = memo.get(key); if (v) return v; v = new Float64Array(W + 10); if (!n || over(T)) { leaf(T, v, 1); return v; } let k = 0; for (let d = 0; d < 6; d++) k += m >> d & 1;
      for (let d = 0; d < 6; d++) if (m >> d & 1) for (let f = 0; f < (d === GREY ? 6 : 3); f++) {
        const U = T.slice(), p = 1 / k / (d === GREY ? 6 : 3), w = at(T, d === GREY ? waffle(T, f > 2)[0] : '' + d), stop = w + (d === GREY ? -1 : 1) * (f % 3 + 1); run(U, naps, d, f % 3 + 1, f > 2);
        if (n === 1 || over(U)) leaf(U, v, p); else { const x = rec(U, m & ~(1 << d), n - 1); for (let i = 0; i < W + 10; i++) v[i] += p * x[i]; } if (stop > 0 && stop < GOAL) v[15 + stop] += p;
      }
      memo.set(key, v); return v;
    };
    const v = Array.from(rec(G.track, mask, left)); return { first: v.slice(0, 5), second: v.slice(5, 10), third: v.slice(W, W + 5), fourth: v.slice(W + 5, W + 10), last: v.slice(10, 15), land: v.slice(15, 15 + GOAL), end: v[W - 1] };
  }

  // ---- the game ----
  // seats 3 to 8. A page fills empty chairs with rivals; the engine does not know who is a person.
  function newGame(o) {
    const n = o.seats; if (!(Number.isInteger(n) && n >= C.seats.min && n <= C.seats.max)) throw new Error('3 to 8 seats');
    const G = { v: 1, rng: (o.seed || 1) | 0, seats: n, track: Array(GOAL + 1).fill(''), out: [], leg: 1, tickets: Array(5).fill(0), first: [], last: [], p: [], phase: 'play', ev: [] };
    const roll = [0, 1, 2, 3, 4].map(() => 1 + int(G, 3)); for (const c of shuffle(G, [0, 1, 2, 3, 4])) G.track[C.start.racers[roll[c]]] += c;
    for (const w of shuffle(G, [5, 6])) G.track[C.start.waffles[1 + int(G, 3)]] += w;
    for (let i = 0; i < n; i++) G.p.push({ coins: C.start.coins, tickets: [], shakes: 0, hand: [0, 1, 2, 3, 4], nap: null, mate: null });
    G.starter = G.turn = o.starter === undefined ? int(G, n) : o.starter;
    if (o.photo) { G.photo = true; G.cam = null; }                                  // box x1: the camera
    if (o.places) { G.spare = PLACES.slice(); G.under = Array(5).fill(0); }          // box x2: bets on a place; under = tickets taken from the bottom of a pile
    G.ev = [{ e: 'start', track: G.track.slice(), starter: G.starter }]; return G;
  }
  const PLACES = [2, 3, 4, 5], left = (G, c) => VAL.length - G.tickets[c] - (G.under ? G.under[c] : 0);
  const napkins = G => { const o = {}; G.p.forEach((p, s) => { if (p.nap) o[p.nap.at] = { side: p.nap.side, s }; }); return o; };
  const spots = (G, s) => { const o = {}; G.p.forEach((p, i) => { if (p.nap && i !== s) o[p.nap.at] = 1; }); const own = G.p[s].nap, L = [];
    for (let i = 1; i <= N; i++) if (!C.track.noNapkinOn.includes(i) && !G.track[i] && !(G.cam && G.cam.at === i) && !o[i] && !o[i - 1] && !o[i + 1] && !(own && own.at === i)) L.push(i); return L; };
  // Actions of the seat whose turn it is: {a:'ticket',c} {a:'shake'} {a:'napkin',at,side} {a:'bet',on:'first'|'last',c} {a:'partner',s}
  function legal(G) {
    if (G.phase !== 'play') return []; const s = G.turn, p = G.p[s], L = [{ a: 'shake' }];
    for (let c = 0; c < 5; c++) if (left(G, c) > 0) L.push({ a: 'ticket', c });
    if (G.photo && (!G.cam || G.cam.s === s)) { const naps = napkins(G); for (let i = 1; i <= N; i++) if (!G.track[i] && !naps[i] && !(G.cam && G.cam.at === i)) L.push({ a: 'photo', at: i }); }
    if (G.spare) for (const pos of G.spare) { p.tickets.forEach((t, i) => { if (!t.pos) L.push({ a: 'place', pos, c: t.c, t: i }); }); for (let c = 0; c < 5; c++) if (left(G, c) > 0) L.push({ a: 'place', pos, c, t: -1 }); }
    for (const i of spots(G, s)) for (const side of Object.keys(SIDE)) L.push({ a: 'napkin', at: i, side });
    for (const c of p.hand) for (const on of ['first', 'last']) L.push({ a: 'bet', on, c });
    if (G.seats >= C.seats.partnersFrom && p.mate === null) G.p.forEach((q, i) => { if (i !== s && q.mate === null) L.push({ a: 'partner', s: i }); });
    return L;
  }
  const same = (x, y) => x.a === y.a && x.c === y.c && x.at === y.at && x.side === y.side && x.on === y.on && x.s === y.s && x.pos === y.pos && x.t === y.t;
  function act(G, x) {
    if (!legal(G).some(y => same(x, y))) throw new Error('not allowed: ' + JSON.stringify(x));
    const s = G.turn, p = G.p[s], ev = G.ev = []; G.turn = (s + 1) % G.seats;
    if (x.a === 'ticket') { const v = VAL[G.tickets[x.c]++]; p.tickets.push({ c: x.c, v }); ev.push({ e: 'ticket', seat: s, c: x.c, v }); }
    if (x.a === 'napkin') { ev.push({ e: 'lay', seat: s, at: x.at, side: x.side, from: p.nap ? p.nap.at : null }); p.nap = { at: x.at, side: x.side }; }
    if (x.a === 'photo') { ev.push({ e: 'camera', seat: s, at: x.at, from: G.cam ? G.cam.at : null }); G.cam = { s, at: x.at }; }
    if (x.a === 'place') { let t = p.tickets[x.t]; if (x.t < 0) { t = { c: x.c, v: VAL[VAL.length - 1 - G.under[x.c]++] }; p.tickets.push(t); } t.pos = x.pos; G.spare.splice(G.spare.indexOf(x.pos), 1); ev.push({ e: 'place', seat: s, c: x.c, pos: x.pos, v: t.v, fresh: x.t < 0 }); }
    if (x.a === 'bet') { p.hand.splice(p.hand.indexOf(x.c), 1); G[x.on].push({ s, c: x.c }); ev.push({ e: 'bet', seat: s, on: x.on, place: G[x.on].length }); } // the colour stays secret: not in the event
    if (x.a === 'partner') { p.mate = x.s; G.p[x.s].mate = s; ev.push({ e: 'partner', seat: s, with: x.s }); }
    if (x.a === 'shake') {
      const inside = [0, 1, 2, 3, 4, GREY].filter(d => !G.out.some(o => o.d === d)), d = inside[int(G, inside.length)], f = int(G, 6), n = f % 3 + 1, light = d === GREY ? f > 2 : undefined;
      p.shakes++; ev.push({ e: 'shake', seat: s, die: d, n, ...(d === GREY ? { face: light ? 'light' : 'dark' } : {}) }); const naps = napkins(G), hit = run(G.track, naps, d, n, light, ev);
      if (hit) pay(G, naps[hit].s, C.napkin.coin, { why: 'napkin', at: hit }); if (G.cam) snap(G, ev); G.out.push({ d, n, ...(d === GREY ? { light } : {}) });
      const end = over(G.track); if (end || G.out.length === SHAKES) scoreLeg(G, s, end);
    }
    return ev;
  }
  // the photo: the group that ran ends its run on the camera's slice; 1 coin for each pancake in that group (waffles are not counted), and the camera goes back
  function snap(G, ev) { const m = ev.filter(e => e.e === 'move').pop(), n = [m.who].concat(m.carries).filter(q => q < 5).length; if (m.to !== G.cam.at || !n) return; const s = G.cam.s; ev.push({ e: 'photo', at: m.to, owner: s, n }); G.cam = null; pay(G, s, n, { why: 'photo', at: m.to }); }
  // nobody falls under 0: what is missing is forgiven
  function pay(G, s, n, o) { const p = G.p[s], got = Math.max(-p.coins, n); p.coins += got; G.ev.push({ e: 'pay', seat: s, n: got, ...(got !== n ? { asked: n } : {}), ...o, coins: p.coins }); }
  const worth = (t, r) => t.pos ? (r[t.pos - 1] === t.c ? 3 : -1) : r[0] === t.c ? t.v : r[1] === t.c ? C.leg.second : C.leg.rest;
  function scoreLeg(G, s, end) {
    const r = rank(G.track); G.ev.push({ e: 'legend', leg: G.leg, why: end ? 'finish' : 'shaker', rank: r });
    const sums = G.p.map((p, i) => { const parts = p.tickets.map(t => ({ why: 'ticket', c: t.c, v: t.v, ...(t.pos ? { pos: t.pos } : {}), place: r.indexOf(t.c) + 1, n: worth(t, r) })); if (p.shakes) parts.push({ why: 'shakes', n: p.shakes * C.leg.shakeCoin });
      if (p.mate !== null) { const q = G.p[p.mate], best = q.tickets.map(t => ({ why: 'partner', from: p.mate, c: t.c, v: t.v, ...(t.pos ? { pos: t.pos } : {}), n: worth(t, r) })).concat(q.shakes ? [{ why: 'partner', from: p.mate, shake: true, n: C.leg.shakeCoin }] : []).sort((a, b) => b.n - a.n)[0]; if (best && best.n > 0) parts.push(best); } // the best one is always the right choice, so nobody is asked
      return parts; });
    sums.forEach((parts, i) => { if (parts.length) pay(G, i, parts.reduce((a, b) => a + b.n, 0), { why: 'leg', parts }); });
    for (const p of G.p) { p.tickets = []; p.shakes = 0; p.nap = null; p.mate = null; } G.tickets = Array(5).fill(0); G.out = []; if (G.photo) G.cam = null; if (G.spare) { G.spare = PLACES.slice(); G.under = Array(5).fill(0); }
    if (end) return finish(G, r); G.starter = G.turn = (s + 1) % G.seats; G.leg++; G.ev.push({ e: 'newleg', leg: G.leg, starter: G.starter });
  }
  function finish(G, r) {
    for (const [on, c] of [['first', r[0]], ['last', r[4]]]) { let k = 0; G.ev.push({ e: 'open', on, c }); G[on].forEach((b, i) => { const ok = b.c === c, n = !ok ? C.finish.wrong : k < C.finish.right.length ? C.finish.right[k] : C.finish.rightLater; if (ok) k++; pay(G, b.s, n, { why: 'bet', on, c: b.c, card: i + 1, ...(ok ? { right: k } : {}) }); }); }
    const top = Math.max(...G.p.map(p => p.coins)); G.phase = 'over'; G.turn = null; G.winners = G.p.flatMap((p, i) => p.coins === top ? [i] : []); G.ev.push({ e: 'end', winners: G.winners, coins: G.p.map(p => p.coins), rank: r });
  }
  // What seat s may know: no seed, no colours of other seats' face-down cards or hands (only how many).
  const view = (G, s) => { const V = JSON.parse(JSON.stringify(G)); delete V.rng; V.me = s; V.p.forEach((p, i) => { if (i !== s) p.hand = p.hand.length; }); if (G.phase === 'play') for (const on of ['first', 'last']) V[on].forEach(b => { if (b.s !== s) b.c = null; }); return V; };

  const api = { C, N, GOAL, GREY, VAL, PLACES, left, worth, newGame, legal, act, odds, rank, view, spots, napkins, inner: { run, waffle, at, over, rnd } };
  if (typeof module !== 'undefined') module.exports = api; else root.PancakeDerby = api;
})(typeof window !== 'undefined' ? window : globalThis);
