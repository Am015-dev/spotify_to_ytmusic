// The Great Crumb Robbery: the rules, nothing else. Seeded, no page. State G is plain JSON; every happening is an event in G.ev (who, what, why).
// Places: car 0 is the engine, the last car is the tail; roof true or false. A raccoon is b = {who, seat, car, roof, loot, corks, hit}.
(function (root) {
  const node = typeof module !== 'undefined', T = node ? require('./content/train.json') : CR_TRAIN, R = node ? require('./content/rounds.json') : CR_ROUNDS;
  const WHO = T.raccoons.map(r => r.id), RC = {}; for (const r of R.cards) RC[r.id] = r;
  const WHY = { // why a step of a plan comes to nothing
    pop: 'nobody in sight to pop', corks: 'no corks left', shove: 'nobody here to shove', grab: 'nothing here to grab', dimple: 'Dimple is spared, somebody else can be picked', edge: 'the train ends here',
    tickets: 'not enough tickets left, so nobody gets one', nobag: 'no crumb bag to lose', nobody: 'nobody is there', empty: 'no crumb bag lies here', still: 'the Inspector is at the tail already'
  };
  const rnd = G => { let t = G.rng = (G.rng + 0x6D2B79F5) | 0; t = Math.imul(t ^ t >>> 15, 1 | t); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const shuffle = (G, a) => { for (let i = a.length; i > 1;) { const j = Math.floor(rnd(G) * i--);[a[i], a[j]] = [a[j], a[i]]; } return a; };
  const ev = (G, e, o) => { if (G.ev) G.ev.push({ e, ...o }); };
  const range = n => Array.from({ length: n }, (_, i) => i);
  // ---- boxes: boxes/<id>.js calls CREngine.box({id, ...hooks}). G.boxes = ids in play, G.x = their state (plain JSON).
  // hooks, all optional: setup(G,o)  legal(G,s,L)->L  act(G,s,m)->true if taken  roundStart(G)  roundEnd(G)  turn(G)->true if this planning turn is played
  // step(G,{c,s,down})->true if this plan is handled (set G.ask with hook:<box id> to ask)  choose(G,ask,opt)  options(G,i,k,O)->O  hit(G,i,card,by)->true if taken
  // drop/apply(G,i,k,o)->true if carried out  inSight(G,i,L)->L  meet(G,by,L)->L (who flees)  score(G,result)->result  end(G,result)->result (after all scores)  check(G)->{cards:[],loot:[]}
  // event(G,id)->true if it is this box's  view(G,V,s)  pending(G)->true if it asks: called before every step and after the event and the round end; its ask has free:true (no plan card is used up)
  // A box may ask before the first round: setup sets G.phase='box' and G.ask, choose() goes on and calls inner.startRound at last. Round cards of a box: cards: [{id, set, name, signs, event, keep}] in its definition (keep: cards that may stay in the hand).
  // Marks on a raccoon a box may set: out (not on the train), dull (no power), less (cards fewer at the start of a round), open (never lays face down).
  // before(o)->o (set-up wishes: single = no pairs, nc = number of cars, pool = raccoons to draw from, bags = extra bags of 250)  who(G,L)->L (whom an event means). For ai.js: guess(G,V) worth(G,i) value(G,me,v)->v quick(G)->choice  rate(G,ask,opt,v)->v (one answer, while thinking ahead)
  const BOX = {}, box = b => { BOX[b.id] = b; for (const c of b.cards && b.cards[0] && b.cards[0].signs ? b.cards : []) RC[c.id] = c; return b; };
  const each = (G, h) => (G.boxes || []).map(id => BOX[id]).filter(b => b[h]);
  const first = (G, h, ...a) => each(G, h).some(b => b[h](G, ...a));
  const pipe = (G, h, v, ...a) => each(G, h).reduce((x, b) => b[h](G, ...a, x), v);
  const has = (b, p) => !b.npc && !b.dull && (b.who === p || b.pal === p);   // pal: a freed prisoner lends his raccoon's power (x2)
  const power = b => b.npc || b.dull ? '' : b.who;   // a raccoon run by the game has no power of the six

  // ---- the game ----
  // seats 2 to 6. Two raccoons each (G.duel): 2 seats, or 3 with two: true. who: raccoon ids, seat by seat (duel: seat 0, 0, 1, 1). back: duel, per seat which of the two starts in the last car. expert: true = own discard pile.
  const TEAM = ['hush', 'ledger', 'dimple'];   // duel: each pair is one of these and one of the others
  function newGame(o) {
    for (const id of o.boxes || []) if (BOX[id] && BOX[id].before) o = BOX[id].before(o);
    const POOL = o.pool || WHO, n = o.seats, duel = !o.single && (n === 2 || n === 3 && !!o.two), nb = duel ? 2 * n : n, nc = o.nc || (duel && (n === 3 || o.long) ? T.duelCars : T.carsFor[n]);   // long: two seats on the four-car train, only for a page that has no three-car picture if (!(n >= 2 && n <= 6)) throw new Error('2 to 6 seats');
    const G = { v: 1, rng: (o.seed || 1) | 0, seats: n, duel, expert: !!o.expert, round: 0, phase: 'plan', ev: [], c: [], tok: [], b: [], p: [], stack: [], step: 0, ask: null };
    let who = o.who && o.who.slice(); if (!who) { if (duel) { const a = shuffle(G, TEAM.slice()), x = shuffle(G, WHO.filter(w => !TEAM.includes(w))); who = range(n).flatMap(s => shuffle(G, [a[s], x[s]])); } else who = shuffle(G, POOL.slice()).slice(0, nb); }
    if (duel && who.length === nb && range(n).some(s => TEAM.includes(who[2 * s]) === TEAM.includes(who[2 * s + 1]))) throw new Error('each pair: one of ' + TEAM.join(', ') + ' and one other');
    const cars = o.cars ? o.cars.slice() : shuffle(G, T.cars.map(c => c.id)).slice(0, nc);
    if (who.length !== nb || new Set(who).size !== nb || who.some(w => !POOL.includes(w))) throw new Error('one different raccoon each');
    if (cars.length !== nc || new Set(cars).size !== cars.length) throw new Error(nc + ' different cars');
    // loot: every seat's raccoon gets a bag of 250, the other bags are mixed face down
    const bags = Object.entries(T.loot.bag.worth).flatMap(([v, k]) => Array(k + (+v === T.startBag && o.bags || 0)).fill(+v)); bags.splice(0, bags.length, ...bags.filter(v => v !== T.startBag), ...bags.filter(v => v === T.startBag));
    const start = range(nb).map(() => bags.pop()); shuffle(G, bags);
    const tok = (k, v, seen) => G.tok.push({ k, v, seen }) - 1, own = start.map(v => tok('bag', v, []));
    const rest = bags.map(v => tok('bag', v, [])), cherry = range(6).map(() => tok('cherry', 500, [])), tins = [0, 1].map(() => tok('tin', 1000, []));
    G.train = [{ id: 'engine', in: [tins[0]], on: [] }, ...cars.map(id => { const c = T.cars.find(c => c.id === id); if (!c) throw new Error('no car ' + id); return { id, in: [...rest.splice(0, c.bag), ...cherry.splice(0, c.cherry)], on: [] }; })];
    G.spare = tins[1]; G.insp = 0; G.tickets = range(T.tickets).map(() => G.c.push({ k: 'ticket' }) - 1);
    who.forEach((w, i) => { const s = duel ? i >> 1 : i; G.tok[own[i]].seen.push(s); G.b.push({ who: w, seat: s, car: 0, roof: false, loot: [own[i]], corks: range(T.corks).map(() => G.c.push({ k: 'cork', b: i }) - 1), hit: 0 }); });
    for (let s = 0; s < n; s++) {
      const mine = range(nb).filter(i => G.b[i].seat === s), deck = [];
      for (const i of mine) for (const a of T.actions) for (let j = 0; j < (duel ? a.duel || (a.id === 'whistle' && i === mine[0] ? T.duelWhistles : 0) : a.n); j++) deck.push(G.c.push({ k: a.id, b: i, s }) - 1);
      G.p.push({ deck: shuffle(G, deck), hand: [], disc: [], first: false });
    }
    G.first = Math.floor(rnd(G) * n);
    const last = cars.length, back = duel && (o.back || range(n).map(() => rnd(G) < .5 ? 0 : 1)); // first seat in the tail, the next one car on, and so on; duel: each pair has one in both, and chooses which
    G.b.forEach((b, i) => { b.car = duel ? last - +(i % 2 !== back[b.seat]) : last - ((b.seat - G.first + n) % n) % 2; });
    const pool = [...R.cards, ...(o.boxes || []).flatMap(id => (BOX[id] && BOX[id].cards || []).filter(c => c.signs))], set = pool.filter(c => c.set === (n > 4 ? '5-6' : '2-4')).map(c => c.id), ends = pool.filter(c => c.set === 'station').map(c => c.id);
    G.rounds = o.rounds ? o.rounds.slice() : [...shuffle(G, set).slice(0, 4), shuffle(G, ends)[0]];
    if (o.boxes && o.boxes.length) { for (const id of o.boxes) if (!BOX[id]) throw new Error('no box ' + id); G.boxes = o.boxes.slice(); G.x = {}; each(G, 'setup').forEach(b => b.setup(G, o)); }
    if (G.phase !== 'box') startRound(G); return G;
  }

  function take(G, s, n) { // cards from the own pile; only expert play turns the discard pile over
    const p = G.p[s]; let got = 0;
    while (got < n) { if (!p.deck.length) { if (!G.expert || !p.disc.length) break; p.deck = shuffle(G, p.disc); p.disc = []; ev(G, 'mix', { s }); } p.hand.push(p.deck.pop()); got++; }
    return got;
  }
  const isPlan = (G, c) => G.c[c].s !== undefined;
  function startRound(G) {
    const card = RC[G.rounds[G.round]]; G.phase = 'plan'; G.stack = []; G.step = 0; G.at = 0; G.seq = []; delete G.kept;
    card.signs.split('').forEach((sign, t) => { for (let i = 0; i < G.seats; i++) { const s = (G.first + (sign === 'R' ? G.seats - i : i)) % G.seats; for (let j = 0; j < (sign === 'D' ? 2 : 1); j++) G.seq.push({ s, t, sign }); } });
    ev(G, 'round', { n: G.round + 1, card: card.id, first: G.first });
    each(G, 'roundStart').forEach(b => b.roundStart(G));
    G.cover = null; G.pick = duel(G) ? range(G.seats).map(i => (G.first + i) % G.seats).filter(s => G.p[s].deck.some(c => isPlan(G, c))) : [];
    if (G.pick.length) G.phase = 'pick'; else deal(G);
  }
  // planning turns nobody at the table takes, then the run when the last card lies
  function onward(G) {
    while (G.phase === 'plan') {
      if (G.at === G.seq.length) { if (room(G) && G.round < 4) { if (!G.expert) G.kept = true; G.phase = 'keep'; G.keep = range(G.seats).map(i => (G.first + i) % G.seats); } else run(G); }
      else if (first(G, 'turn')) G.at++; else break;
    }
  }
  const room = G => RC[G.rounds[G.round]].late ? 0 : G.expert ? 99 : RC[G.rounds[G.round]].keep || 0;   // how many cards stay in the hand for the next round; late: the hand is still used after the run
  const duel = G => G.duel, pair = (G, s) => G.b.filter(b => b.seat === s);
  function deal(G) {
    G.phase = 'plan';
    for (let s = 0; s < G.seats; s++) {
      const p = G.p[s], ledger = pair(G, s).some(b => has(b, 'ledger')), size = T.hand + (ledger ? 1 : 0) + (G.duel ? 1 : 0) - pair(G, s).filter(b => b.less).length, got = take(G, s, size - p.hand.length); ev(G, 'hand', { s, got, ledger });
    }
    onward(G);
  }

  // ---- what a seat may do now ----
  // {a:'play', c, down} {a:'draw'} | {a:'choose', i} (i = place in G.ask.opts) | {a:'keep', cards} (expert: any plan cards of the hand)
  const toMove = G => G.phase === 'plan' ? G.seq[G.at].s : G.phase === 'pick' ? G.pick[0] : G.phase === 'keep' ? G.keep[0] : G.phase === 'run' || G.phase === 'box' ? G.ask.s : -1;
  function legal(G, s) { if (toMove(G) !== s) return []; const L = pipe(G, 'legal', base(G, s), s); return G.must ? L.filter(m => m.a === 'play') : L; }   // must: plan cards still owed in this turn (x1, after a flask)
  function base(G, s) {
    if (G.phase === 'run' || G.phase === 'box') return G.ask.opts.map((_, i) => ({ a: 'choose', i }));
    if (G.phase === 'pick') { const got = new Set(); return G.p[s].deck.slice().sort((x, y) => x - y).filter(c => isPlan(G, c) && !got.has(G.c[c].k + G.c[c].b) && got.add(G.c[c].k + G.c[c].b)).map(c => ({ a: 'pick', c })); }
    const H = G.p[s].hand.filter(c => isPlan(G, c)); if (G.phase === 'keep') { const got = new Set(); return [{ a: 'keep', cards: [] }, ...(!G.expert ? H.filter(c => !got.has(G.c[c].k + G.c[c].b) && got.add(G.c[c].k + G.c[c].b)).map(c => ({ a: 'keep', cards: [c] })) : H.length ? [{ a: 'keep', cards: H }] : [])]; }
    const q = G.seq[G.at], L = [];
    if (G.cover != null) return [...covers(G, s).map(c => ({ a: 'play', c })), { a: 'pass' }];
    for (const c of H) { L.push({ a: 'play', c }); if (q.t === 0 && q.sign !== 'T' && hasHush(G, s)) L.push({ a: 'play', c, down: true }); }
    L.push({ a: 'draw' }); return L;
  }
  const hasHush = (G, s) => pair(G, s).some(b => has(b, 'hush'));
  // cover (two each): after a pop on an open turn the other raccoon may lay one card too, never the whistle
  const covers = (G, s) => G.p[s].hand.filter(c => isPlan(G, c) && G.c[c].b !== G.cover && G.c[c].k !== 'whistle');
  function act(G, s, m) {
    const no = w => { throw new Error('not allowed: ' + w); }; if (toMove(G) !== s) no('not your go'); const p = G.p[s];
    if (first(G, 'act', s, m)) return G;
    if (G.phase === 'pick') {
      if (m.a !== 'pick' || !p.deck.includes(m.c) || !isPlan(G, m.c)) no('pick a plan card of your own'); p.deck.splice(p.deck.indexOf(m.c), 1); p.hand.push(m.c); shuffle(G, p.deck); ev(G, 'pick', { s }); G.pick.shift(); if (!G.pick.length) deal(G);
    } else if (G.phase === 'plan') {
      const q = G.seq[G.at], covering = G.cover != null; let again = false;
      if (m.a === 'draw' && !covering) ev(G, 'draw', { s, t: q.t, got: take(G, s, T.draw) });
      else if (m.a === 'pass' && covering) ev(G, 'pass', { s, t: q.t });
      else if (m.a === 'play') {
        const i = p.hand.indexOf(m.c); if (i < 0 || !isPlan(G, m.c) || covering && !covers(G, s).includes(m.c)) no('no such plan card'); const C = G.c[m.c], hush = !!m.down && q.sign !== 'T'; if (hush && (covering || q.t !== 0 || !hasHush(G, s))) no('only Hush, only on the first turn');
        p.hand.splice(i, 1); const down = (hush || q.sign === 'T') && !G.b[C.b].open; G.stack.push({ c: m.c, s, t: q.t, down }); ev(G, 'play', { s, t: q.t, down, why: hush ? 'Hush' : down ? 'tunnel' : 'open', ...(covering ? { cover: true } : {}), ...(down ? {} : { k: C.k, b: C.b }) });
        if (G.duel && !covering && !down && q.sign === 'O' && C.k === 'pop') { G.cover = C.b; again = covers(G, s).length > 0; }
      } else no(m.a);
      if (again) return G; G.cover = null;
      G.at++; onward(G);
    } else if (G.phase === 'keep') {
      if (m.a !== 'keep' || m.cards.length > room(G) || new Set(m.cards).size !== m.cards.length || m.cards.some(c => !p.hand.includes(c))) no('keep cards of your hand');
      (G.expert ? p.disc : p.deck).push(...p.hand.filter(c => !m.cards.includes(c))); p.hand = m.cards.slice(); ev(G, 'keep', { s, n: p.hand.length }); G.keep.shift(); if (!G.keep.length) run(G);
    } else { const o = m.a === 'choose' && G.ask.opts[m.i]; if (!o) no('no such choice'); const A = G.ask; G.ask = null; if (A.hook) BOX[A.hook].choose(G, A, o); else apply(G, A.b, A.k, o); if (!G.ask && G.phase === 'run') { if (!A.free) done(G); run(G); } }
    return G;
  }

  // ---- running the plans ----
  const here = (G, b) => G.train[b.car][b.roof ? 'on' : 'in'];
  const spared = (G, L) => { const o = L.filter(i => !has(G.b[i], 'dimple')), p = o.length ? o : L.filter(i => power(G.b[i]) !== 'dimple'); return p.length ? p : L; };
  function inSight(G, i) { // everybody raccoon i could pop, before Dimple's rule
    const me = G.b[i], L = [], at = (car, roof) => { let n = 0; G.b.forEach((x, j) => { if (j !== i && !x.out && x.car === car && x.roof === roof) { L.push(j); n++; } }); return n; };
    if (me.roof) { for (const d of [-1, 1]) for (let c = me.car + d; c >= 0 && c < G.train.length; c += d) if (at(c, true)) break; } else { at(me.car - 1, false); at(me.car + 1, false); }
    if (has(me, 'upshot')) at(me.car, !me.roof); return pipe(G, 'inSight', L, i);
  }
  const options = (G, i, k) => pipe(G, 'options', plain(G, i, k), i, k);
  function plain(G, i, k) { // every way to carry out plan card k; {none: reason} when there is none
    const b = G.b[i], N = G.train.length, near = c => [c - 1, c + 1].filter(x => x >= 0 && x < N);
    if (k === 'dash') return { opts: b.roof ? range(N).filter(c => c !== b.car && Math.abs(c - b.car) < 4).map(car => ({ car })) : near(b.car).map(car => ({ car })) };
    if (k === 'climb') return { opts: [{ roof: !b.roof }] };
    if (k === 'whistle') return { opts: near(G.insp).map(car => ({ car })) };
    if (k === 'grab') { const L = here(G, b); return L.length ? { opts: L.map(tok => ({ tok })) } : { none: 'grab' }; }
    if (k === 'pop') { if (!b.corks.length) return { none: 'corks' }; const all = inSight(G, i), L = spared(G, all); return L.length ? { opts: L.map(b => ({ b })), spared: L.length < all.length } : { none: 'pop' }; }
    const all = range(G.b.length).filter(j => j !== i && !G.b[j].out && G.b[j].car === b.car && G.b[j].roof === b.roof), L = spared(G, all), opts = []; if (!L.length) return { none: 'shove' };
    for (const j of L) { const kinds = [...new Set(G.b[j].loot.map(t => G.tok[t].k).filter(k => k !== 'stake' && k !== 'out' && k !== 'wanted'))]; for (const drop of kinds.length ? kinds : [null]) for (const car of near(b.car)) { opts.push({ b: j, drop, car }); if (drop === 'bag' && has(b, 'quickpaw')) opts.push({ b: j, drop, car, keep: true }); } }
    return { opts, spared: L.length < all.length };
  }
  function ticket(G, L, why) { // all of them or none; a pile that is too small leaves the game
    if (!L.length) return; if (G.tickets.length < L.length) { if (G.tickets.length) ev(G, 'noticket', { all: L, why: WHY.tickets }); return; }
    for (const i of L) { hitBy(G, i, G.tickets.pop(), -1); ev(G, 'ticket', { b: i, why }); }
  }
  const hitBy = (G, i, c, by) => { G.b[i].hit++; if (!first(G, 'hit', i, c, by)) G.p[G.b[i].seat].deck.push(c); };
  function meet(G, by = -1) { // nobody stays inside with the Inspector; by: whose plan brought them together
    const L = pipe(G, 'meet', range(G.b.length).filter(i => !G.b[i].out && G.b[i].car === G.insp && !G.b[i].roof), by); for (const i of L) { G.b[i].roof = true; ev(G, 'flee', { b: i, car: G.insp, why: 'the Inspector is in this car' }); } ticket(G, L, 'met the Inspector');
  }
  const gain = (G, i, t) => { const s = G.b[i].seat; G.b[i].loot.push(t); if (!G.tok[t].seen.includes(s)) G.tok[t].seen.push(s); };
  function apply(G, i, k, o) {
    if (first(G, 'apply', i, k, o)) return;
    const b = G.b[i], from = b.car;
    if (k === 'dash') { b.car = o.car; ev(G, 'dash', { b: i, from, to: o.car, roof: b.roof }); meet(G, i); }
    else if (k === 'climb') { b.roof = !b.roof; ev(G, 'climb', { b: i, car: b.car, roof: b.roof }); meet(G, i); }
    else if (k === 'whistle') { const f = G.insp; G.insp = o.car; ev(G, 'inspector', { b: i, from: f, to: o.car, why: 'whistle' }); meet(G, i); }
    else if (k === 'grab') { const L = here(G, b); L.splice(L.indexOf(o.tok), 1); gain(G, i, o.tok); ev(G, 'grab', { b: i, tok: o.tok, k: G.tok[o.tok].k, car: b.car, roof: b.roof }); }
    else if (k === 'pop') {
      const x = G.b[o.b]; hitBy(G, o.b, b.corks.pop(), i); ev(G, 'pop', { b: i, at: o.b, left: b.corks.length, ceiling: x.car === b.car });
      if (has(b, 'kickback')) { const to = x.car + Math.sign(x.car - b.car); if (to < 0 || to >= G.train.length) ev(G, 'stay', { b: o.b, why: WHY.edge }); else { x.car = to; ev(G, 'slide', { b: o.b, to, why: 'Kickback' }); meet(G, i); } }
    } else {
      const x = G.b[o.b]; ev(G, 'shove', { b: i, at: o.b, to: o.car });
      if (o.drop) { const L = x.loot.filter(t => G.tok[t].k === o.drop), t = L[Math.floor(rnd(G) * L.length)]; x.loot.splice(x.loot.indexOf(t), 1); if (o.keep) { gain(G, i, t); ev(G, 'snatch', { b: i, from: o.b, tok: t, why: 'Quickpaw' }); } else { here(G, b).push(t); ev(G, 'drop', { b: o.b, tok: t, k: o.drop, car: b.car, roof: b.roof }); } }
      else ev(G, 'nodrop', { b: o.b, why: 'has no loot to drop' });
      x.car = o.car; ev(G, 'slide', { b: o.b, to: o.car, why: 'shoved' }); meet(G, i);
    }
  }
  const done = G => { const { c, s } = G.stack[G.step++]; G.p[s][G.expert ? 'disc' : 'deck'].push(c); };
  function run(G) {
    G.phase = 'run';
    for (; ;) {
      if (first(G, 'pending')) return; if (G.step >= G.stack.length) break;
      const { c, s, down } = G.stack[G.step], { k, b } = G.c[c]; ev(G, 'step', { i: G.step, s, b, k, down });
      if (first(G, 'step', G.stack[G.step])) { if (G.ask) return; done(G); continue; }
      const O = options(G, b, k); if (O.spared) ev(G, 'spared', { why: WHY.dimple });
      if (O.none) { ev(G, 'nothing', { b, k, why: WHY[O.none] }); done(G); continue; }
      if (O.opts.length > 1) { G.ask = { s, b, k, opts: O.opts }; return; }
      apply(G, b, k, O.opts[0]); if (G.ask) return; done(G);
    }
    endRound(G);
  }

  // ---- after the plans ----
  function event(G, e) {
    const B = pipe(G, 'who', range(G.b.length).filter(i => !G.b[i].out)), up = B.filter(i => G.b[i].roof), inn = B.filter(i => !G.b[i].roof), tail = G.train.length - 1, none = why => ev(G, 'nothing', { event: e, why }); ev(G, 'event', { id: e }); if (first(G, 'event', e)) return;
    const roofInsp = up.filter(i => G.b[i].car === G.insp), slide = (i, to) => { if (to < 0 || to > tail || to === G.b[i].car) return ev(G, 'stay', { b: i, why: to < 0 ? WHY.edge : 'is there already' }); G.b[i].car = to; ev(G, 'slide', { b: i, to, why: e }); };
    if (e === 'inspector') { if (!roofInsp.length) none(WHY.nobody); ticket(G, roofInsp, 'on the Inspector\'s roof'); if (G.insp === tail) none(WHY.still); else { G.insp++; ev(G, 'inspector', { from: G.insp - 1, to: G.insp, why: e }); meet(G); } }
    else if (e === 'branch') { if (!up.length) none(WHY.nobody); up.forEach(i => slide(i, tail)); }
    else if (e === 'brake') { if (!up.length) none(WHY.nobody); up.forEach(i => slide(i, G.b[i].car - 1)); }
    else if (e === 'tin') { G.train[G.insp].in.push(G.spare); ev(G, 'tin', { tok: G.spare, car: G.insp }); G.spare = null; }
    else if (e === 'uproar') { if (!inn.length) none(WHY.nobody); ticket(G, inn, 'inside the train'); }
    else if (e === 'alone') for (const i of B) {
      const b = G.b[i]; if (B.some(j => j !== i && G.b[j].car === b.car && G.b[j].roof === b.roof)) continue; const L = here(G, b), t = L.find(t => G.tok[t].k === 'bag');
      if (t === undefined) ev(G, 'nothing', { event: e, b: i, why: WHY.empty }); else { L.splice(L.indexOf(t), 1); gain(G, i, t); ev(G, 'grab', { b: i, tok: t, k: 'bag', car: b.car, roof: b.roof, why: e }); }
    }
    else if (e === 'fine') { if (!roofInsp.length) none(WHY.nobody); for (const i of roofInsp) { const b = G.b[i], L = b.loot.filter(t => G.tok[t].k === 'bag').sort((x, y) => G.tok[x].v - G.tok[y].v); if (!L.length) ev(G, 'nothing', { event: e, b: i, why: WHY.nobag }); else { b.loot.splice(b.loot.indexOf(L[0]), 1); G.train[b.car].on.push(L[0]); ev(G, 'fine', { b: i, tok: L[0], car: b.car }); } } }
    else if (e === 'tip') { const L = B.filter(i => G.b[i].car === 0); if (!L.length) none(WHY.nobody); for (const i of L) { G.b[i].tip = 250; ev(G, 'tip', { b: i, worth: 250 }); } }
  }
  function endRound(G) {
    const e = RC[G.rounds[G.round]].event;   // G.end: 1 the event is done, 2 the boxes are done; a box may ask after each
    if (!G.end) { G.end = 1; if (e) event(G, e); if (first(G, 'pending')) return; }
    if (G.end === 1) { G.end = 2; each(G, 'roundEnd').forEach(b => b.roundEnd(G)); if (first(G, 'pending')) return; }
    delete G.end;
    if (G.over) return finish(G);
    if (G.sim) { G.phase = 'stop'; return; } // a rival thinking ahead stops here
    if (!G.expert) for (const p of G.p) { p.deck = shuffle(G, G.kept ? p.deck : [...p.deck, ...p.hand]); if (!G.kept) p.hand = []; }
    if (++G.round === 5) return finish(G);
    G.first = (G.first + 1) % G.seats; startRound(G);
  }
  function finish(G) { G.phase = 'over'; G.result = score(G); ev(G, 'over', { winners: G.result.winners }); }
  function score(G) { // the prize goes to everybody with the fewest corks left; two each: to the pair that gave the most corks to the others (not to its own partner)
    const few = Math.min(...G.b.filter(b => !b.npc).map(b => b.corks.length)), seats = range(G.seats).map(s => ({ crumbs: 0, prize: 0, hits: 0 }));
    const given = range(G.seats).map(s => pair(G, s).reduce((a, b) => a + T.corks - b.corks.length, 0) - [...G.p[s].deck, ...G.p[s].hand, ...G.p[s].disc].filter(c => G.c[c].k === 'cork' && G.b[G.c[c].b].seat === s).length), most = Math.max(...given);
    for (const b of G.b.filter(b => !b.npc)) { const x = seats[b.seat]; x.hits += b.hit; x.crumbs += (b.tip || 0) + b.loot.reduce((a, t) => a + G.tok[t].v, 0); if (!G.duel && b.corks.length === few) x.prize += T.prize.worth; }
    seats.forEach((x, s) => { if (G.duel && given[s] === most) x.prize = T.prize.worth; x.crumbs += x.prize; });
    const top = Math.max(...seats.map(x => x.crumbs)), rich = range(G.seats).filter(s => seats[s].crumbs === top), least = Math.min(...rich.map(s => seats[s].hits));
    return pipe(G, 'end', pipe(G, 'score', { most: G.duel ? most : T.corks - few, seats, winners: rich.filter(s => seats[s].hits === least) }));
  }

  // ---- what seat s can see: open cards, own cards, counts. Hidden things are -1 or null ----
  function view(G, s) {
    const V = JSON.parse(JSON.stringify({ ...G, ev: undefined })); delete V.rng; V.me = s; V.legal = legal(G, s); V.rounds = G.rounds.map((r, i) => i <= G.round ? r : null);
    V.p.forEach((p, i) => { const own = i === s, hide = L => L.map(() => -1); p.pool = own ? p.deck.slice().sort((x, y) => x - y) : null; p.deck = hide(p.deck); if (!own) { p.hand = hide(p.hand); p.disc = hide(p.disc); } });
    V.stack.forEach((x, i) => { if (x.down && x.s !== s && i >= G.step && !(G.ask && !G.ask.free && i === G.step)) x.c = -1; });
    V.tok.forEach(t => { if ((t.k === 'bag' || t.k === 'sack') && !t.seen.includes(s)) t.v = null; delete t.seen; });
    V.b.forEach(b => { if (b.seat !== s) b.loot = b.loot.map(t => G.tok[t].k === 'bag' ? -1 : t); });
    // whose cork or ticket went into whose cards was seen by all
    V.dead = G.p.map((p, i) => [...p.deck, ...p.hand, ...p.disc].filter(c => !isPlan(G, c)).sort((x, y) => x - y)); each(G, 'view').forEach(b => b.view(G, V, s)); return V;
  }
  function check(G) { // every piece in exactly one place
    const cards = [...G.tickets, ...G.b.flatMap(b => b.corks), ...G.p.flatMap(p => [...p.deck, ...p.hand, ...p.disc]), ...G.stack.slice(G.step).map(x => x.c), ...each(G, 'check').flatMap(b => b.check(G).cards || [])], tk = [...G.train.flatMap(c => [...c.in, ...c.on]), ...G.b.flatMap(b => b.loot), ...(G.spare === null ? [] : [G.spare]), ...each(G, 'check').flatMap(b => b.check(G).loot || [])], bad = [];
    if (new Set(cards).size !== cards.length) bad.push('card twice'); if (cards.length !== G.c.length) bad.push('card missing'); if (new Set(tk).size !== tk.length) bad.push('loot twice');
    if (G.phase !== 'over' && pipe(G, 'meet', range(G.b.length).filter(i => !G.b[i].out && !G.b[i].roof && G.b[i].car === G.insp), -2).length) bad.push('inside with the Inspector'); if (G.b.some(b => b.car < 0 || b.car >= G.train.length)) bad.push('off the train'); return bad;
  }
  const API = { box, BOX, power, has, newGame, legal, act, toMove, view, check, score, options, T, R, RC, WHO, WHY, TEAM, inner: { onward, take, spared, pipe, first, power, event, run, endRound, startRound, rnd, shuffle, isPlan, meet, apply, ev, ticket, gain, hitBy, here, inSight, done, range } };
  if (node) { module.exports = API; const fs = require('fs'), dir = __dirname + '/boxes'; if (fs.existsSync(dir)) for (const f of fs.readdirSync(dir).sort()) if (f.endsWith('.js') && !/-test\.js$|^lib/.test(f)) require(dir + '/' + f); } else root.CREngine = API;
})(this);
