// Rumpus Cup: the rules, nothing else. Seeded, no page. State G is plain JSON; every happening in a match is an event in M.ev (who, what, why).
(function (root) {
  const node = typeof module !== 'undefined', CD = node ? require('./content/cards.json') : RC_CARDS, T = node ? require('./content/tour.json') : RC_TOUR;
  const K = {}; for (const c of CD.cards) { const [on, ...a] = c.fx.split(':'), key = a.length ? on : !c.fx ? '' : /^atk/.test(c.fx) ? 'atk' : 'now'; K[c.id] = { ...c, on: key, do: a.length ? a[0] : c.fx }; }
  const SETS = ['kitchen', 'orchestra', 'toybox', 'attic', 'weather', 'garden'], LV = ['A', 'B', 'C'];
  const START = CD.cards.filter(c => c.set === 'shore' && c.lv === 'S').flatMap(c => Array(c.n).fill(c.id));
  const copies = f => CD.cards.filter(f).flatMap(c => Array(c.n).fill(c.id));
  const rnd = G => { let t = G.rng = (G.rng + 0x6D2B79F5) | 0; t = Math.imul(t ^ t >>> 15, 1 | t); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const shuffle = (G, a) => { for (let i = a.length; i > 1;) { const j = Math.floor(rnd(G) * i--);[a[i], a[j]] = [a[j], a[i]]; } return a; };
  const make = (G, id) => { if (G.o) G.o.push(K[id]); return G.k.push(id) - 1; }, kind = (G, c) => G.o ? G.o[c] : K[G.k[c]]; // G.o: only in practice matches, for speed

  // ---- the game ----
  // seats: 1 to 8. An odd number gets the stand-in deck. robot: {level: 1..5 (4 and 5 only alone), solo: true adds the three extra cards (only alone)}
  function newGame(o) {
    const n = o.seats, L = (o.robot || {}).level || 1, solo = !!(o.robot || {}).solo;
    if (!(n >= 1 && n <= 8)) throw new Error('1 to 8 seats'); if (n > 1 && (L > 3 || solo)) throw new Error('levels 4, 5 and the extra cards are for one player'); if (L < 1 || L > 5) throw new Error('level 1 to 5');
    const G = { v: 1, rng: (o.seed || 1) | 0, seats: n, k: [], round: 1, phase: 'draft', p: [], m: [], hist: [] }; if (o.stake) G.stake = 1; // our own rule, off unless asked for: a bet worth one fan (settle)
    if (o.hold) G.hold = 1; // our own rule, off unless asked for: once a match a turned card may go under the pile (STEP.play)
    G.sets = o.sets ? o.sets.slice() : shuffle(G, SETS.slice()).slice(0, 5);
    if (G.sets.length !== 5 || new Set(G.sets).size !== 5 || G.sets.some(s => !SETS.includes(s))) throw new Error('five different sets of six');
    G.pile = {}; G.disc = {}; for (const l of LV) { G.pile[l] = shuffle(G, copies(c => c.lv === l && (c.set === 'shore' || G.sets.includes(c.set))).map(id => make(G, id))); G.disc[l] = []; }
    for (let i = 0; i < n; i++) G.p.push({ deck: START.map(id => make(G, id)), fans: 0, won: [] });
    const plans = T.plans[n + n % 2].map((_, i) => i);
    if (n % 2) { // the stand-in: start cards; per level one of them gives way to spare cards
      const deck = copies(c => c.set === 'driftwood' && c.lv === 'S'), spare = shuffle(G, copies(c => c.lv === 'R' || solo && c.lv === 'X'));
      ['stick', 'plank', 'log', 'beam'].slice(0, L - 1).forEach(id => { deck.splice(deck.indexOf(id), 1); for (let i = 0; i < (id === 'beam' ? 2 : 1); i++) deck.push(spare.pop()); });
      G.p.push({ bot: true, deck: deck.map(id => make(G, id)), fans: 0, won: [] }); const mine = shuffle(G, plans.slice(1)); G.p.forEach((p, i) => p.plan = p.bot ? 0 : mine[i]);
    } else { shuffle(G, plans); G.p.forEach((p, i) => p.plan = plans[i]); }
    const cups = T.rounds.map(r => shuffle(G, r.trophies.slice())); G.cups = {}; 'GRPY'.slice(0, G.p.length / 2).split('').forEach((v, i) => G.cups[v] = cups.map(r => r[i]));
    G.lot = shuffle(G, G.p.map((_, i) => i)); draftAll(G); return G;
  }
  const place = (G, s) => T.plans[G.p.length][G.p[s].plan][G.round - 1];
  const pairs = G => { const by = {}; G.p.forEach((_, s) => { const v = place(G, s); (by[v[0]] = by[v[0]] || [])[v[1] === 'L' ? 0 : 1] = s; }); return by; };
  const top = (G, l) => { if (G.from) return make(G, G.from[l][Math.floor(rnd(G) * G.from[l].length)]); if (!G.pile[l].length) { G.pile[l] = shuffle(G, G.disc[l]); G.disc[l] = []; } return G.pile[l].length ? G.pile[l].pop() : null; };
  const toss = (G, c) => { const l = kind(G, c).lv; if (G.disc[l]) G.disc[l].push(c); }; // start cards leave the game
  const draftAll = G => { G.phase = 'draft'; for (const p of G.p) p.d = p.bot ? null : { step: 'pile' }; };

  // ---- between the matches ----
  // Actions: {a:'pile',l} {a:'pick',c} {a:'swap'} {a:'cut',c} {a:'done'} and in a match {a:'answer',cards:[...]}
  function legal(G, s) {
    const m = G.m.find(m => m.ask && m.seat[m.ask.side] === s); if (m) return answers(m.ask);
    const p = G.p[s], d = p && p.d; if (!d) return []; const L = [];
    if (d.step === 'pile') return T.rounds[G.round - 1].choose.map(([l]) => ({ a: 'pile', l }));
    if (d.step === 'pick') { if (d.left) for (const c of d.hand) L.push({ a: 'pick', c }); if (d.swap && d.left && d.hand.length) L.push({ a: 'swap' }); L.push({ a: 'done' }); }
    if (d.step === 'pay') { for (const c of p.deck) if (d.pay.any || kind(G, c).set === 'weather') L.push({ a: 'cut', c }); if (d.pay.left === d.pay.n) L.push({ a: 'done' }); }
    if (d.step === 'trim') { for (const c of p.deck) L.push({ a: 'cut', c }); L.push({ a: 'done' }); }
    return L;
  }
  function act(G, s, x) {
    const m = G.m.find(m => m.ask && m.seat[m.ask.side] === s); if (m) { answer(G, m, x.cards); return settle(G); }
    const p = G.p[s], d = p.d; if (!legal(G, s).some(y => y.a === x.a && y.l === x.l && y.c === x.c)) throw new Error('not allowed: ' + JSON.stringify(x));
    const drop = () => { d.hand.forEach(c => toss(G, c)); d.hand = []; }, fill = n => { while (n--) { const c = top(G, d.l); if (c != null) d.hand.push(c); } }, next = () => { if (!d.left || !(d.hand.length)) { drop(); d.step = 'trim'; } else d.step = 'pick'; };
    if (x.a === 'pile') { d.l = x.l; d.left = T.rounds[G.round - 1].choose.find(([l]) => l === x.l)[1]; d.hand = []; d.swap = true; d.got = []; d.out = []; fill(T.draw); d.step = 'pick'; }
    else if (x.a === 'swap') { const n = d.hand.length; drop(); fill(n); d.swap = false; }
    else if (x.a === 'pick') {
      d.hand.splice(d.hand.indexOf(x.c), 1); p.deck.push(x.c); d.got.push(x.c); d.left--; const k = kind(G, x.c);
      if (k.on === 'pick' && k.do === 'fan') p.fans++;
      const need = k.do === 'cut1' ? 1 : k.do === 'cut2' ? 2 : 0;
      if (need && (d.hand.length) && p.deck.filter(c => need === 1 || kind(G, c).set === 'weather').length >= need) { d.pay = { n: need, left: need, any: need === 1 }; d.step = 'pay'; } else next();
    } else if (x.a === 'cut') {
      p.deck.splice(p.deck.indexOf(x.c), 1); d.out.push(x.c); toss(G, x.c);
      if (d.step === 'pay' && !--d.pay.left) { d.left++; delete d.pay; next(); }
    } else if (d.step === 'pay') { delete d.pay; next(); }
    else if (d.step === 'pick') { drop(); d.step = 'trim'; }
    else { d.step = 'ready'; if (G.stake) p.bet = x.bet || null; if (G.p.every(q => !q.d || q.d.step === 'ready')) kickoff(G); }
    return G;
  }
  function kickoff(G) {
    if (G.phase === 'lasttrim') { const [a, b] = G.final; G.phase = 'final'; G.m = [match(G, a, b, 'G')]; }
    else { G.phase = 'match'; G.m = Object.entries(pairs(G)).map(([v, [a, b]]) => match(G, a, b, v)); }
    G.p.forEach(p => p.d = null); G.m.forEach(m => run(G, m)); settle(G);
  }
  const best = p => p.won.length ? Math.max(...p.won.map(w => w.r)) : 0, points = p => p.fans + p.won.reduce((t, w) => t + w.f, 0);
  const table = G => G.p.map((_, s) => s).filter(s => !G.p[s].bot || G.seats === 1).sort((x, y) => points(G.p[y]) - points(G.p[x]) || G.p[y].won.length - G.p[x].won.length || best(G.p[y]) - best(G.p[x]) || G.lot[x] - G.lot[y]);
  function settle(G) { // all matches over: trophies, next round, final, end
    if (!/^(match|final)$/.test(G.phase) || G.m.some(m => !m.over)) return G;
    if (G.phase === 'final') { G.champ = G.m[0].seat[G.m[0].winner]; G.phase = 'over'; return G; }
    if (G.stake) G.m.forEach(m => m.seat.forEach((w, s) => { const p = G.p[w]; if (p.bet && pays(m, s).includes(p.bet)) { p.fans++; (m.paid = m.paid || [])[s] = 1; } })); // the bet, won or lost: the name I said took the raft twice = one fan more
    for (const m of G.m) { const w = m.seat[m.winner], f = G.cups[m.at][G.round - 1]; m.cup = f; if (!G.p[w].bot || G.seats === 1) G.p[w].won.push({ r: G.round, f }); G.hist.push({ r: G.round, at: m.at, seat: m.seat, win: w, why: m.why }); }
    const o = table(G), two = G.p.length === 2;
    if (two && (points(G.p[o[0]]) - points(G.p[o[1]]) >= T.lead || G.round === 7)) { G.champ = o[0]; G.early = G.round < 7; G.phase = 'over'; return G; }
    if (G.round === 7) { G.final = o.slice(0, 2); G.phase = 'lasttrim'; G.final.forEach(s => G.p[s].d = { step: 'trim', got: [], out: [] }); return G; }
    G.round++; draftAll(G); return G;
  }
  const toAct = G => G.p.map((_, s) => s).filter(s => legal(G, s).length);

  // ---- a match ----  sides 0 and 1; bench = places {n: name, c: [cards]}; an x is a card in play: {c, imm: bonus that stays, nx: bonus for this attack}
  function match(G, a, b, at) {
    const M = { seat: [a, b], at, deck: [a, b].map(s => shuffle(G, G.p[s].deck.slice())), bench: [[], []], home: [[], []], raft: null, line: [], next: [0, 0], q: [], hid: [], took: [{}, {}], ask: null, over: false, winner: null, why: null, ev: [] };
    const h = [a, b].map(s => best(G.p[s])), s = h[0] === h[1] ? (rnd(G) < .5 ? 0 : 1) : h[0] > h[1] ? 0 : 1;
    say(M, { e: 'start', side: s, why: h[0] === h[1] ? 'toss' : 'trophy' }); M.q.push(['open', s]); return M;
  }
  const say = (M, e) => { if (M.ev) M.ev.push(e); };
  const empty = (M, s) => T.bench - M.bench[s].length, benched = (M, s) => M.bench[s].flatMap(b => b.c);
  const base = (G, k) => k.do === 'round' ? G.round : k.p;
  const sets = (G, M, s) => new Set(benched(M, s).map(c => kind(G, c).set)).size;
  function parts(G, M, s, x, atk) { // the strength of a card in play, with the reasons
    const k = kind(G, x.c), b = base(G, k), P = [], add = (n, why) => { if (n) P.push([n, why]); };
    add(x.imm, G.k[x.c]);
    if (atk) { add(x.nx, 'kettledrum'); if (k.do === 'atk2') add(2, k.id); if (k.do === 'atkTrophies') add(G.p[M.seat[1 - s]].won.length, k.id); }
    else if (k.on === 'raft') add(k.do === 'empty' ? empty(M, s) : +k.do, k.id);
    for (const g of M.bench[s]) for (const c of g.c) {
      const h = kind(G, c); if (h.on === 'bench') add(gives(h.do, k, b, atk), h.id);
    }
    return { base: b, plus: P, sum: P.reduce((t, p) => t + p[0], b) };
  }
  function pow(G, M, s, x, atk) { // parts().sum without the list of reasons; rules-test.js compares the two
    const k = kind(G, x.c), b = base(G, k); let t = b + x.imm; if (atk) { t += x.nx; if (k.on === 'atk') t += k.do === 'atk2' ? 2 : G.p[M.seat[1 - s]].won.length; } else if (k.on === 'raft') t += k.do === 'empty' ? empty(M, s) : +k.do;
    for (const g of M.bench[s]) { const h = kind(G, g.c[0]); if (h.on === 'bench') t += g.c.length * gives(h.do, k, b, atk); } return t;
  }
  const gives = (d, k, b, atk) => d === 'raft' ? +!atk : d === 'allAtk' ? +atk : d === 'oneAtk' ? (atk && b === 1 ? 2 : 0) : d === 'orchestraAtk' ? +(atk && k.set === 'orchestra') : d === 'two' ? +(b === 2) : +(k.set === d);
  const sum = (G, M, s) => M.line.reduce((t, x) => t + pow(G, M, s, x, true), 0);
  const end = (M, loser, why) => { M.over = true; M.winner = 1 - loser; M.why = why; M.q = []; M.ask = null; say(M, { e: 'end', side: loser, winner: 1 - loser, why }); };
  function seatOne(G, M, s, c, why) { // onto the bench; same name shares a place; no place = lost
    const n = kind(G, c).name, g = M.bench[s].find(b => b.n === n); if (!g && !empty(M, s)) { M.home[s].push(c); say(M, { e: 'nobench', side: s, c, why }); end(M, s, 'bench'); return false; }
    if (g) g.c.push(c); else M.bench[s].push({ n, c: [c] }); say(M, { e: 'bench', side: s, c, why }); return true;
  }
  const lift = (M, s, c) => { const i = M.bench[s].findIndex(b => b.c.includes(c)), g = M.bench[s][i]; g.c.splice(g.c.indexOf(c), 1); if (!g.c.length) M.bench[s].splice(i, 1); };
  const own = (G, M, s, c) => G.p[M.seat[s]].deck.push(c); // a new card stays for the whole tournament
  const fans = (G, M, s, n, c) => { G.p[M.seat[s]].fans += n; say(M, { e: 'fans', side: s, n, c }); };
  function ask(G, M, a) { if (G.p[M.seat[a.side]].bot) { say(M, { e: 'skip', side: a.side, c: a.by }); return; } M.ask = a; } // the stand-in skips whatever needs a choice
  function pickBench(G, M, side, by, f, min, max, act, from = side) {
    const cards = benched(M, from).filter(c => f(kind(G, c))); if (!cards.length) return;
    if (min && new Set(cards.map(c => G.k[c])).size === 1 && !G.p[M.seat[side]].bot) return effectOn(G, M, { side, from, by, act }, [cards[0]]); // no real choice
    ask(G, M, { side, from, by, act, cards, min: Math.min(min, cards.length), max: Math.min(max, cards.length) });
  }
  const look = (G, M, side, by, act, n) => { const cards = M.deck[side].slice(-n).reverse(); if (cards.length > 1) ask(G, M, { side, from: side, by, act, cards, min: act === 'order' ? cards.length : 1, max: act === 'order' ? cards.length : 1 }); };
  const DO = { // s = side of the card, x = card in play
    perSet: (G, M, s, x) => x.imm = sets(G, M, s), perEmpty: (G, M, s, x) => x.imm = empty(M, s), perThree: (G, M, s, x) => x.imm = benched(M, s).filter(c => base(G, kind(G, c)) === 3).length,
    perAttic: (G, M, s, x) => x.imm = benched(M, s).filter(c => kind(G, c).set === 'attic').length, perTide: (G, M, s, x) => x.imm = benched(M, s).filter(c => G.k[c] === 'tide').length,
    perTheirB: (G, M, s, x) => x.imm = benched(M, 1 - s).filter(c => kind(G, c).lv === 'B').length, minusSets: (G, M, s, x) => x.imm = -sets(G, M, 1 - s),
    noShore: (G, M, s, x) => x.imm = benched(M, s).some(c => kind(G, c).set === 'shore') ? 0 : 2, anyOne: (G, M, s, x) => x.imm = benched(M, s).some(c => base(G, kind(G, c)) === 1) ? 3 : 0,
    anyGarden: (G, M, s, x) => x.imm = benched(M, s).some(c => kind(G, c).set === 'garden') ? 3 : 0, last2: (G, M, s, x) => x.imm = M.deck[s].length <= 1 ? 2 : 0,
    fewTrophies: (G, M, s, x) => { if (G.p[M.seat[s]].won.length <= 3) fans(G, M, s, 2, x.c); }, lastFans: (G, M, s, x) => { if (M.deck[s].length <= 1) fans(G, M, s, 2, x.c); },
    peek2: (G, M, s, x) => look(G, M, s, x.c, 'under', 2), order3: (G, M, s, x) => look(G, M, s, x.c, 'order', 3),
    sinkOne: (G, M, s, x) => look(G, M, s, x.c, 'under', 99), fetch: (G, M, s, x) => look(G, M, s, x.c, 'fetch', 99),
    dropLow: (G, M, s, x) => pickBench(G, M, s, x.c, k => base(G, k) <= 3, 0, 1, 'home'), drop2: (G, M, s, x) => pickBench(G, M, s, x.c, () => true, 0, 2, 'home'),
    liftBeginners: (G, M, s, x) => pickBench(G, M, s, x.c, k => k.id === 'beginner', 0, 2, 'lift'), liftTwo: (G, M, s, x) => pickBench(G, M, s, x.c, k => base(G, k) === 2, 1, 1, 'lift'),
    liftB: (G, M, s, x) => pickBench(G, M, s, x.c, k => k.lv === 'B', 1, 1, 'lift'), dropTheirs: (G, M, s, x) => pickBench(G, M, s, x.c, () => true, 0, 1, 'home', 1 - s),
    theyDrop: (G, M, s, x) => pickBench(G, M, 1 - s, x.c, () => true, 1, 1, 'home'), theyLift2: (G, M, s, x) => pickBench(G, M, 1 - s, x.c, k => base(G, k) === 2, 0, 1, 'lift'),
    mill: (G, M, s, x) => sendHome(M, 1 - s, M.deck[1 - s].pop(), x.c), dropBottom: (G, M, s, x) => sendHome(M, s, M.deck[s].shift(), x.c),
    addA: (G, M, s, x) => gift(G, M, s, 'A', x.c), giveA: (G, M, s, x) => gift(G, M, 1 - s, 'A', x.c), giveB: (G, M, s, x) => gift(G, M, 1 - s, 'B', x.c),
    underA2: (G, M, s, x) => { gift(G, M, s, 'A', x.c, true); gift(G, M, s, 'A', x.c, true); }
  };
  const sendHome = (M, s, c, by) => { if (c != null) { M.home[s].push(c); say(M, { e: 'home', side: s, c, by }); } };
  function gift(G, M, s, l, by, under) { const c = top(G, l); if (c == null) return; own(G, M, s, c); M.hid.push(c); if (under) M.deck[s].unshift(c); else M.deck[s].push(c); say(M, { e: 'gift', side: s, l, by, under: !!under }); }
  const STEP = {
    open(G, M, s) { const x = reveal(G, M, s, 'open'); if (!x) return; M.raft = { side: s, x, under: [] }; climbed(G, M, s, x.c); M.q.unshift(['effect', s, x], ['got', s], ['turn', 1 - s]); },
    turn(G, M, s) { M.line = []; M.q.push(['play', s]); if (M.ev) say(M, { e: 'turn', side: s, need: pow(G, M, 1 - s, M.raft.x, false) }); },
    play(G, M, s) { const x = reveal(G, M, s, 'attack'); if (!x) return; M.pend = { s, x }; M.q.unshift(['go', s]); if (G.hold && !(M.used || (M.used = []))[s] && M.deck[s].length && !G.p[M.seat[s]].bot) ask(G, M, { side: s, from: s, by: x.c, act: 'hold', cards: [x.c], min: 0, max: 1 }); },
    go(G, M, s) { const x = M.pend.x; M.pend = null; x.nx = M.next[s]; M.next[s] = 0; M.line.push(x); M.q.unshift(['effect', s, x], ['check', s]); },
    effect(G, M, s, x) { const k = kind(G, x.c); if (k.on === 'now') { DO[k.do](G, M, s, x); if (x.imm) say(M, { e: 'bonus', side: s, c: x.c, n: x.imm }); } },
    check(G, M, s) {
      const r = M.raft, need = pow(G, M, r.side, r.x, false), got = sum(G, M, s), won = got >= need;
      if (M.ev) say(M, { e: 'sum', side: s, got, need, won, cards: M.line.map(x => ({ c: x.c, ...parts(G, M, s, x, true) })), raft: { c: r.x.c, ...parts(G, M, r.side, r.x, false) } });
      if (won) M.q.push(['loss', 1 - s], ['got', s], ['splash', 1 - s], ['take', s], ['turn', 1 - s]); else M.q.push(['play', s]);
    },
    loss(G, M, s) {
      const x = M.raft.x, k = kind(G, x.c); if (M.ev) say(M, { e: 'knock', side: s, c: x.c, by: M.line.map(y => y.c), got: sum(G, M, 1 - s), need: pow(G, M, s, x, false) }); if (k.on !== 'loss') return;
      if (k.do === 'home') { M.raft.gone = true; sendHome(M, s, x.c, x.c); } else if (k.do === 'next2') { M.next[s] += 2; say(M, { e: 'next', side: s, c: x.c, n: 2 }); }
      else if (k.do === 'theirFan') fans(G, M, 1 - s, 1, x.c);
      else if (k.do === 'swapB') { M.raft.gone = true; const d = G.p[M.seat[s]].deck; d.splice(d.indexOf(x.c), 1); toss(G, x.c); say(M, { e: 'gone', side: s, c: x.c }); const c = top(G, 'B'); if (c != null) { own(G, M, s, c); sendHome(M, s, c, x.c); } }
      else DO[k.do](G, M, s, x);
    },
    splash(G, M, s) { const r = M.raft; for (const c of [...(r.gone ? [] : [r.x.c]), ...r.under]) if (!seatOne(G, M, s, c, 'knocked')) return; },
    take(G, M, s) { const x = M.line.pop(); M.raft = { side: s, x, under: M.line.map(y => y.c) }; M.line = []; x.nx = 0; climbed(G, M, s, x.c); if (M.ev) say(M, { e: 'raft', side: s, c: x.c, holds: pow(G, M, s, x, false) }); },
    got(G, M, s) { // the book: as soon as it takes the raft, so before the knocked cards look for a place; the taker is still the last card of the line then
      const x = M.line.length ? M.line[M.line.length - 1] : M.raft.x, k = kind(G, x.c); if (k.on !== 'got') return; if (k.do !== 'push') return fans(G, M, s, +k.do.slice(4), x.c);
      const c = M.deck[1 - s].pop(); if (c != null) { say(M, { e: 'pushed', side: 1 - s, c, by: x.c }); seatOne(G, M, 1 - s, c, 'pushed'); }
    }
  };
  const climbed = (G, M, s, c) => { const t = (M.took || (M.took = [{}, {}]))[s], n = kind(G, c).name; t[n] = (t[n] || 0) + 1; }; // how often a name took the raft
  const TWICE = 2, pays = (M, s) => Object.keys(M.took[s]).filter(n => M.took[s][n] >= TWICE); // the names a bet would have paid on
  function reveal(G, M, s, how) { if (!M.deck[s].length) { end(M, s, 'cards'); return null; } const c = M.deck[s].pop(); say(M, { e: 'play', side: s, c, how, left: M.deck[s].length }); return { c, imm: 0, nx: 0 }; }
  function run(G, M) { while (!M.over && !M.ask) { const [t, s, x] = M.q.shift(); STEP[t](G, M, s, t === 'effect' ? live(M, x) : undefined); } }
  const live = (M, x) => M.line.find(y => y.c === x.c) || (M.raft && M.raft.x.c === x.c ? M.raft.x : x); // after a save and load the copies are two objects
  function effectOn(G, M, a, cards) {
    const D = M.deck[a.side];
    if (a.act === 'home') cards.forEach(c => { lift(M, a.from, c); sendHome(M, a.from, c, a.by); });
    else if (a.act === 'lift') { cards.forEach(c => { lift(M, a.side, c); say(M, { e: 'lift', side: a.side, c, by: a.by }); }); D.push(...cards.slice().reverse()); }
    else { cards.forEach(c => D.splice(D.indexOf(c), 1)); if (a.act === 'under') D.unshift(cards[0]); else D.push(...cards.slice().reverse()); say(M, { e: 'peek', side: a.side, by: a.by, act: a.act, n: a.cards.length }); } // first named = first drawn
  }
  function answers(a) { const L = [], go = got => { if (got.length >= a.min) L.push({ a: 'answer', cards: got }); if (got.length < a.max) for (const c of a.cards) if (!got.includes(c) && (a.act === 'home' ? !got.length || a.cards.indexOf(c) > a.cards.indexOf(got[got.length - 1]) : true)) go([...got, c]); }; go([]); return L; }
  function answer(G, M, cards) {
    const a = M.ask; if (!Array.isArray(cards) || cards.length < a.min || cards.length > a.max || new Set(cards).size !== cards.length || cards.some(c => !a.cards.includes(c))) throw new Error('not allowed: ' + JSON.stringify(cards));
    M.ask = null; if (a.act === 'hold') { if (cards.length) under(M, a.side, cards[0]); } else if (cards.length) effectOn(G, M, a, cards); else say(M, { e: 'pass', side: a.side, by: a.by }); run(G, M);
  }

  function under(M, s, c) { M.pend = null; M.used[s] = 1; M.deck[s].unshift(c); M.q[0] = ['play', s]; say(M, { e: 'held', side: s, c }); } // the turned card goes under, the next one is turned
  // ---- what a seat may know ----
  function side(G, M, s) { // open table of a match for one side; its own question with the cards it is shown
    const o = 1 - s; return { k: G.k, round: G.round, won: [G.p[M.seat[s]].won.length, G.p[M.seat[o]].won.length], bench: [M.bench[s], M.bench[o]], left: [M.deck[s].length, M.deck[o].length], home: [M.home[s], M.home[o]], line: M.line, mine: M.raft && M.raft.side === s, attack: M.line.length > 0, ask: M.ask && M.ask.side === s ? M.ask : null,
      pile: M.ask && M.ask.side === s && M.ask.act === 'hold' ? M.deck[s].filter(c => !M.hid.includes(c)).sort((a, b) => a - b) : undefined,
      need: M.raft && M.raft.side !== s ? pow(G, M, o, M.raft.x, false) : 0, got: M.raft && M.raft.side !== s ? sum(G, M, s) : 0 };
  }
  function view(G, s) {
    const p = G.p[s], m = G.m.find(m => m.ask && m.seat[m.ask.side] === s), unseen = new Set(G.m.flatMap(m => m.over ? [] : m.hid.filter(c => m.deck[0].includes(c) || m.deck[1].includes(c)))), deck = p.deck.filter(c => !unseen.has(c)), known = new Set([...deck, ...(p.d && p.d.hand || [])]);
    const V = { seat: s, stake: G.stake, hold: G.hold, round: G.round, phase: G.phase, sets: G.sets, tables: G.p.length, deck, unseen: p.deck.length - deck.length, d: p.d, fans: p.fans, won: p.won, final: G.final, others: G.p.map((q, i) => ({ seat: i, bot: !!q.bot, fans: q.fans, won: q.won.map(w => G.p.length === 2 || i === s ? w : { r: w.r }) })), legal: legal(G, s), match: null };
    if (m) { V.match = side(G, m, m.ask.side); for (const x of [...m.bench.flat().flatMap(b => b.c), ...m.home.flat(), ...m.line.map(x => x.c), ...(m.raft ? [m.raft.x.c] : []), ...m.ask.cards]) known.add(x); }
    V.k = {}; known.forEach(c => V.k[c] = G.k[c]); if (V.match) V.match.k = V.k; return JSON.parse(JSON.stringify(V));
  }

  // a practice match between two lists of card ids, outside any tournament; choose(side view) answers the questions. For rivals that try out their deck.
  function duel(a, b, o) {
    const G = { rng: o.seed | 0, seats: 2, k: [], o: [], round: o.round, pile: {}, disc: { A: [], B: [], C: [] } }; G.p = [a, b].map((d, i) => ({ deck: d.map(id => make(G, id)), fans: 0, won: Array(o.won[i]).fill({ r: 0, f: 0 }) }));
    for (const l of LV) G.pile[l] = []; if (o.pool) G.from = o.pool; // practice draws a random card instead of shuffling whole piles
    const M = match(G, 0, 1, 'G'); M.ev = null; run(G, M); while (!M.over) answer(G, M, o.choose(side(G, M, M.ask.side)).cards);
    return { win: M.winner, fans: [G.p[0].fans, G.p[1].fans], why: M.why, paid: pays(M, 0) };
  }
  function check(G) { // every card is in exactly one place
    const all = [...LV.flatMap(l => [...G.pile[l], ...G.disc[l]]), ...G.p.flatMap(p => [...p.deck, ...(p.d && p.d.hand || [])])]; if (new Set(all).size !== all.length) throw new Error('a card is in two places');
    for (const m of G.m) if (!m.over || G.phase === 'match') for (const s of [0, 1]) { if (m.bench[s].length > T.bench) throw new Error('bench too long'); if (m.over) continue; const on = [...m.deck[s], ...benched(m, s), ...m.home[s], ...(m.pend && m.pend.s === s ? [m.pend.x.c] : []), ...(m.raft && m.raft.side === s ? [...(m.raft.gone ? [] : [m.raft.x.c]), ...m.raft.under] : m.line.map(x => x.c))].sort((x, y) => x - y), d = G.p[m.seat[s]].deck.slice().sort((x, y) => x - y); if (on.join() !== d.join()) throw new Error('match cards are not the deck'); }
    return true;
  }
  const API = { pays, K, SETS, START, T, copies, newGame, legal, act, toAct, view, side, duel, check, settle, points, table, place, pairs, inner: { match, run, answer, pow, parts, make, answers, base, kind } };
  if (node) module.exports = API; else root.RCEngine = API;
})(this);
