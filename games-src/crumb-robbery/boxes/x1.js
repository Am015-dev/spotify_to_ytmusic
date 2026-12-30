// x1, the Midnight Coach: a toy coach rolls beside the train. Horses to ride, eight guests to take along, cocoa flasks, the Goose on her Cake Tin, new round cards.
// State G.x.x1: coach (the car it stands beside), guard (-1 on the coach roof, else the car whose roof she walks), horses [car], guests [waiting], in / on (loot in and on the coach), half {flask: 1}, gone [empty flasks], hit0 (hits when the round began).
// A raccoon: out 'coach' (in it or on its roof; its car is the coach's), 'horse' (still arriving), 'gone' (rode away for good); guest: whom it took.
(function (root) {
  const node = typeof module !== 'undefined', E = node ? require('../engine.js') : root.CREngine, { ev, range, shuffle, rnd, meet, ticket, hitBy, gain, isPlan, take: draw, onward, startRound } = E.inner, X = G => G.x.x1;
  const GUESTS = [
    { id: 'pup', short: 'A ticket for you every round.', name: 'Yapping Pup', ransom: 1000, text: 'Bites you every round: a ticket goes into your cards.' },
    { id: 'pig', short: 'Pays only with a Cake Tin.', name: 'Piggy Bank', ransom: 1000, need: 'tin', text: 'Pays only if you own a Cake Tin.' },
    { id: 'owl', short: 'One card less each round.', name: 'Sleepy Owl', ransom: 900, text: 'You start each round with one card less.' },
    { id: 'goat', short: 'No more shoving.', name: 'Strict Goat', ransom: 800, text: 'You cannot shove any more.' },
    { id: 'hen', short: 'No more riding.', name: 'Nervous Hen', ransom: 700, text: 'You cannot ride any more.' },
    { id: 'granny', short: 'Roofs: one car at a time.', name: 'Granny Tortoise', ransom: 500, per: 'cherry', text: 'On roofs you run one car, not three. Pays for each cherry you own.' },
    { id: 'magpie', short: 'Your own power is gone.', name: 'Card Magpie', ransom: 250, per: 'bag', text: 'You lose your own power. Pays for each crumb bag you own.' },
    { id: 'frog', short: 'No hidden plans.', name: 'Flash Frog', ransom: 200, per: 'cork', text: 'You never plan face down. Pays for each cork the others gave you.' }
  ], GU = {}; for (const g of GUESTS) GU[g.id] = g;
  // the turn signs of the other five cards of this box are not public: they are left out, not guessed
  const CARDS = [
    { id: 'x1s-faster', set: '2-4', name: 'Full Steam', signs: 'OTO', event: 'faster', keep: 1 },
    { id: 'x1b-pant', set: '5-6', name: 'Tired Horses', signs: 'ZOD', event: 'pant' },
    { id: 'x1b-shot', set: '5-6', name: 'Cocoa for the Inspector', signs: 'OTTO', event: 'shot', keep: 1 },
    { id: 'x1b-faster', set: '5-6', name: 'Full Steam', signs: 'OOTO', event: 'faster', keep: 1 },
    { id: 'x1b-rage', set: '5-6', name: 'The Goose Hisses', signs: 'OTZO', event: 'rage', keep: 1 },
    { id: 'x1e-share', set: 'station', name: 'Station: Fair Shares', signs: 'OOTO', event: 'share' },
    { id: 'x1e-escape', set: 'station', name: 'Station: Get Away', signs: 'OOTOO', event: 'escape' },
    { id: 'x1e-mortal', set: 'station', name: 'Station: Sore Paws', signs: 'OOTO', event: 'mortal' }
  ];
  const EVENTS = {
    pant: 'The horse nearest the tail stays behind. With 5 or 6 raccoons: two horses.', shot: 'If a flask lies inside the Inspector\'s car he drinks it and walks one car towards the tail. After an old flask he walks to the last car.',
    faster: 'Everybody on a roof of the train, the horses, the coach and the Goose move one car towards the tail.', rage: 'Everybody in or on the coach, and in or on the car beside it, gets a ticket.',
    share: 'Whoever ends beside others in the same place shares each Cake Tin with them.', escape: 'Whoever ends on the train is caught and cannot win. End in or on the coach, or ride away.', mortal: 'Every cork and ticket taken in this last round costs 150 crumbs.'
  };
  Object.assign(E.WHY, { ride: 'no horse beside this car', hen: 'the hen will not ride', goat: 'the goat forbids shoving', coachin: 'the coach has no way through: climb or ride', gone: 'has ridden away' });
  const inC = b => b.out === 'coach', near = (G, c) => [c - 1, c + 1].filter(x => x >= 0 && x < G.train.length), lastRound = (G, e) => G.round >= 4 && E.RC[G.rounds[4]].event === e;
  const floor = (G, b) => inC(b) ? X(G)[b.roof ? 'on' : 'in'] : G.train[b.car][b.roof ? 'on' : 'in'], spot = b => inC(b) ? { coach: true } : {};
  const reach = b => b.guest === 'granny' ? 1 : 3, mates = (G, i) => range(G.b.length).filter(j => { const a = G.b[i], b = G.b[j]; return j !== i && b.car === a.car && b.roof === a.roof && (b.out || '') === (a.out || ''); });
  const spare = (G, L) => { const o = L.filter(i => i === 'goose' || !E.has(G.b[i], 'dimple')); return o.length ? o : L; };

  function takeGuest(G, i, id) { const b = G.b[i], L = X(G).guests; if (L.includes(id)) L.splice(L.indexOf(id), 1); b.guest = id; if (id === 'magpie') b.dull = 1; if (id === 'owl') b.less = 1; if (id === 'frog') b.open = 1; ev(G, 'guest', { b: i, guest: id }); }
  function board(G, i, roof) { const b = G.b[i]; b.out = 'coach'; b.car = X(G).coach; b.roof = roof; }
  const alight = (b, car, roof) => { delete b.out; b.car = car; b.roof = roof; };

  // ---- the arrival on horseback: everybody secretly in or on, car by car from the tail ----
  function arrive(G) {
    const x = X(G);
    for (; ;) {
      if (!x.wait.length) { delete x.sel; const far = Math.max(...G.b.map(b => b.car)), L = G.b.filter(b => b.car === far && !b.npc); G.first = L[Math.floor(rnd(G) * L.length)].seat; G.ask = null; return startRound(G); }
      if (x.at === 1) { enter(G, x.wait.slice(), 1); continue; }
      if (x.wait.length === 1) { const b = x.wait[0]; G.ask = { s: G.b[b].seat, b, hook: 'x1', k: 'arrive', opts: range(x.at).map(i => ({ car: x.at - i })) }; return; }
      const b = x.wait[x.sel.length]; if (b !== undefined) { G.ask = { s: G.b[b].seat, b, hook: 'x1', k: 'arrive', at: x.at, opts: [{ in: true }, { in: false }] }; return; }
      const L = x.wait.filter((_, i) => x.sel[i] === null ? rnd(G) < .5 : x.sel[i]); x.sel = []; ev(G, 'gallop', { car: x.at, n: x.wait.length - L.length }); enter(G, L, x.at); x.at--; x.wait.forEach(i => { G.b[i].car = x.at; });
    }
  }
  function enter(G, L, car) { const x = X(G); for (const i of L) { alight(G.b[i], car, false); x.horses.push(car); ev(G, 'arrive', { b: i, car }); } x.wait = x.wait.filter(i => !L.includes(i)); }

  // ---- what a plan can do ----
  function options(G, i, k, O) {
    const b = G.b[i], x = X(G), c = b.car, no = none => ({ none });
    if (k === 'ride') {
      if (b.guest === 'hen') return no('hen'); if (!x.horses.includes(c)) return no('ride');
      return { opts: [...range(G.train.length).filter(d => Math.abs(d - c) < 4).map(car => ({ car })), ...(Math.abs(x.coach - c) < 4 ? [{ car: x.coach, coach: true }] : []), ...(lastRound(G, 'escape') ? [{ car: c, away: true }] : [])] };
    }
    if (k === 'dash') {
      if (inC(b)) return b.roof ? { opts: range(G.train.length).filter(d => Math.abs(d - c) + 1 <= reach(b)).map(car => ({ car })) } : no('coachin');
      if (!b.roof) return O; const L = O.opts.filter(o => Math.abs(o.car - c) <= reach(b)); if (Math.abs(x.coach - c) + 1 <= reach(b)) L.push({ car: x.coach, coach: true }); return { opts: L };
    }
    if (k === 'grab' && inC(b)) { const L = floor(G, b).filter(t => !(b.roof && x.guard < 0 && t === x.tin)); return L.length ? { opts: L.map(tok => ({ tok })) } : no('grab'); }
    if (k === 'shove') {
      if (b.guest === 'goat') return no('goat'); const beside = !inC(b) && c === x.coach; if (!inC(b) && !beside) return O;
      const all = [...(inC(b) && b.roof && x.guard < 0 ? ['goose'] : []), ...mates(G, i)], L = spare(G, all), opts = []; if (!L.length) return no('shove');
      for (const j of L) {
        if (j === 'goose') { opts.push({ b: 'goose', car: c }); continue; }
        const kinds = [...new Set(G.b[j].loot.map(t => G.tok[t].k).filter(k => k !== 'stake' && k !== 'out'))], to = inC(b) ? [{ car: c }] : [...near(G, c).map(car => ({ car })), { car: c, coach: true }];
        for (const drop of kinds.length ? kinds : [null]) for (const o of to) { opts.push({ b: j, drop, ...o }); if (drop === 'bag' && E.has(b, 'quickpaw')) opts.push({ b: j, drop, ...o, keep: true }); }
      }
      return { opts, spared: L.length < all.length };
    }
    return O;
  }
  function inSight(G, i, L) {
    const b = G.b[i], x = X(G), on = (f) => range(G.b.length).filter(j => j !== i && f(G.b[j])), up = E.has(b, 'upshot');
    if (inC(b)) return [...on(q => b.roof ? !q.out && q.roof : !q.out && !q.roof && q.car === x.coach), ...(up ? on(q => inC(q) && q.roof !== b.roof) : [])];
    if (!b.roof) return b.car === x.coach ? [...L, ...on(q => inC(q) && !q.roof)] : L;
    const hidden = q => x.guard >= 0 && q.roof && (x.guard - b.car) * (q.car - b.car) > 0 && Math.abs(q.car - b.car) > Math.abs(x.guard - b.car);
    return [...L.filter(j => !hidden(G.b[j])), ...on(q => inC(q) && q.roof)];
  }
  const passed = (G, i) => { if (G.b[i].npc) return; ev(G, 'hiss', { b: i, car: X(G).guard }); ticket(G, [i], 'ran past the Goose'); };
  function apply(G, i, k, o) {
    const b = G.b[i], x = X(G), from = b.car;
    if (k === 'ride') {
      if (o.away) { b.out = 'gone'; b.roof = false; x.horses.splice(x.horses.indexOf(from), 1); ev(G, 'away', { b: i, car: from }); return true; }
      x.horses[x.horses.indexOf(from)] = o.car; if (o.coach) board(G, i, false); else alight(b, o.car, false); ev(G, 'ride', { b: i, from, to: o.car, ...spot(b) }); meet(G, i); return true;
    }
    if (k === 'dash' && b.roof) {
      const was = inC(b), g = x.guard, past = g >= 0 && (o.coach ? true : was ? o.car !== g : (g - from) * (g - o.car) < 0);
      if (o.coach) board(G, i, true); else alight(b, o.car, true); ev(G, 'dash', { b: i, from, to: o.car, roof: true, ...spot(b) }); if (past) passed(G, i); return true;
    }
    if (k === 'climb' && inC(b)) { b.roof = !b.roof; ev(G, 'climb', { b: i, car: b.car, roof: b.roof, coach: true }); return true; }
    if (k === 'grab' && inC(b)) { const L = floor(G, b); L.splice(L.indexOf(o.tok), 1); gain(G, i, o.tok); ev(G, 'grab', { b: i, tok: o.tok, k: G.tok[o.tok].k, car: b.car, roof: b.roof, coach: true }); return true; }
    if (k === 'pop' && (inC(b) || inC(G.b[o.b]))) { hitBy(G, o.b, b.corks.pop(), i); ev(G, 'pop', { b: i, at: o.b, left: b.corks.length, ceiling: inC(b) && inC(G.b[o.b]) }); return true; }
    if (k === 'shove' && o.b === 'goose') { x.guard = x.coach; ev(G, 'goose', { b: i, to: x.coach }); return true; }
    if (k === 'shove' && (inC(b) || o.coach)) {
      const q = G.b[o.b]; ev(G, 'shove', { b: i, at: o.b, to: o.car, ...(o.coach ? { coach: true } : {}) });
      if (o.drop) { const L = q.loot.filter(t => G.tok[t].k === o.drop), t = L[Math.floor(rnd(G) * L.length)]; q.loot.splice(q.loot.indexOf(t), 1); if (o.keep) { gain(G, i, t); ev(G, 'snatch', { b: i, from: o.b, tok: t, why: 'Quickpaw' }); } else { floor(G, b).push(t); ev(G, 'drop', { b: o.b, tok: t, k: o.drop, car: b.car, roof: b.roof, ...spot(b) }); } }
      else ev(G, 'nodrop', { b: o.b, why: 'has no loot to drop' });
      if (o.coach) board(G, o.b, q.roof); else alight(q, o.car, q.roof); ev(G, 'slide', { b: o.b, to: o.car, why: 'shoved', ...spot(q) }); meet(G, i); return true;
    }
    return false;
  }

  // ---- choices nobody planned: who meets the Goose runs, who enters the coach takes a guest ----
  function pending(G) {
    const x = X(G); if (G.step === 0) reveal(G);
    for (let i = 0; i < G.b.length; i++) {
      const b = G.b[i];
      if (!b.npc && !b.out && b.roof && b.car === x.guard) {
        ev(G, 'hiss', { b: i, car: b.car }); ticket(G, [i], 'met the Goose'); const L = near(G, b.car).map(car => ({ car }));
        if (L.length > 1) { G.ask = { s: b.seat, b: i, hook: 'x1', k: 'scare', free: true, opts: L }; return true; } choose(G, { b: i, k: 'scare' }, L[0]);
      }
      if (!b.npc && inC(b) && !b.roof && !b.guest && x.guests.length) { if (x.guests.length > 1) { G.ask = { s: b.seat, b: i, hook: 'x1', k: 'guest', free: true, opts: x.guests.map(guest => ({ guest })) }; return true; } takeGuest(G, i, x.guests[0]); }
    }
    return false;
  }
  function choose(G, A, o) {
    const x = X(G); if (A.k === 'guest') return takeGuest(G, A.b, o.guest);
    if (A.k === 'scare') { const b = G.b[A.b]; b.car = o.car; return ev(G, 'slide', { b: A.b, to: o.car, why: 'goose' }); }
    if (o.car) enter(G, [A.b], o.car); else x.sel.push(o.in); arrive(G);
  }

  // ---- planning: flasks, all at once, and what guests forbid ----
  const flasks = (G, s) => G.b.filter(b => b.seat === s).flatMap(b => b.loot.filter(t => G.tok[t].k === 'flask'));
  function legal(G, s, L) {
    if (G.phase !== 'plan') return L; const q = G.seq[G.at]; if (q.sign === 'Z' || q.again) L = L.filter(m => !m.down); L = L.filter(m => !m.down || !G.b[G.c[m.c].b].open);
    if (q.sign !== 'O' || G.cover != null || G.must) return L;
    const P = G.p[s], plans = P.hand.filter(c => isPlan(G, c)).length, got = new Set(); return [...L, ...flasks(G, s).filter(t => { const k = !!G.tok[t].old + '' + X(G).half[t]; return (G.tok[t].old ? plans > 1 : plans + P.deck.length) && !got.has(k) && got.add(k); }).map(t => ({ a: 'flask', t }))];
  }
  function act(G, s, m) {
    if (G.phase !== 'plan') return false; const x = X(G), P = G.p[s], q = G.seq[G.at], no = () => { throw new Error('not allowed: ' + m.a); };
    if (m.a === 'flask') {
      if (!legal(G, s, []).some(o => o.t === m.t || G.tok[o.t] && G.tok[o.t].old === G.tok[m.t].old) || !flasks(G, s).includes(m.t)) no(); const old = G.tok[m.t].old, i = G.b.findIndex(b => b.loot.includes(m.t)), empty = !!x.half[m.t];
      if (empty) { const L = G.b[i].loot; L.splice(L.indexOf(m.t), 1); delete x.half[m.t]; x.gone.push(m.t); } else x.half[m.t] = 1;
      const got = old ? 0 : draw(G, s, 3); ev(G, 'flask', { s, b: i, tok: m.t, old, empty, got }); G.must = old ? 2 : 1; if (old) G.seq.splice(G.at + 1, 0, { ...q, again: true });
      if (!P.hand.some(c => isPlan(G, c))) { delete G.must; G.at++; onward(G); } return true;
    }
    if (G.must) { if (m.a !== 'play') no(); if (P.hand.includes(m.c) && !--G.must) delete G.must; return false; }
    if (q.sign !== 'Z') return false;
    if (m.a === 'play') { const i = P.hand.indexOf(m.c); if (i < 0 || !isPlan(G, m.c) || m.down) no(); P.hand.splice(i, 1); G.stack.push({ c: m.c, s, t: q.t, down: true, z: 1 }); ev(G, 'play', { s, t: q.t, down: true, why: 'all at once' }); G.at++; onward(G); return true; }
    return false;
  }
  function reveal(G) { const q = G.seq[G.at], L = G.stack.filter(y => y.z && !(q && q.t === y.t)); if (L.length) { L.forEach(y => { y.down = false; delete y.z; }); ev(G, 'reveal', { n: L.length }); } return false; }   // all at once: the turn is over, the cards are turned

  // ---- after the plans ----
  function event(G, e) {
    const x = X(G), tail = G.train.length - 1, on = f => range(G.b.length).filter(i => f(G.b[i]));
    if (e === 'pant') { x.horses.sort((a, b) => a - b); const L = x.horses.splice(-(G.seats > 4 ? 2 : 1)); ev(G, 'tired', { cars: L }); }
    else if (e === 'shot') {
      const L = G.train[G.insp].in, t = L.find(t => G.tok[t].k === 'flask'); if (t === undefined) ev(G, 'nothing', { event: e, why: 'no flask lies in his car' });
      else { L.splice(L.indexOf(t), 1); x.gone.push(t); delete x.half[t]; ev(G, 'drink', { tok: t, car: G.insp, old: G.tok[t].old }); for (let n = G.tok[t].old ? tail : 1; n && G.insp < tail; n--) { G.insp++; ev(G, 'inspector', { from: G.insp - 1, to: G.insp, why: e }); meet(G); } }
    }
    else if (e === 'faster') { for (const i of on(b => !b.out && b.roof && b.car < tail)) { G.b[i].car++; ev(G, 'slide', { b: i, to: G.b[i].car, why: e }); } x.horses = x.horses.map(c => Math.min(tail, c + 1)); ev(G, 'horses', { horses: x.horses.slice() }); roll(G); }
    else if (e === 'rage') ticket(G, on(b => inC(b) || !b.out && b.car === x.coach), 'the Goose is angry');
    else return ['share', 'escape', 'mortal'].includes(e); return true;
  }
  function roll(G) { // coach and Goose one car towards the tail
    const x = X(G); if (x.coach === G.train.length - 1) return; const from = x.coach++; if (x.guard >= 0) x.guard = x.coach; G.b.forEach(b => { if (inC(b)) b.car = x.coach; }); ev(G, 'coach', { from, to: x.coach, guard: x.guard, horses: x.horses.slice() });
  }
  function ransom(G, i) {
    const b = G.b[i], g = GU[b.guest]; if (!g) return 0; const n = k => b.loot.filter(t => G.tok[t].k === k).length, P = G.p[b.seat];
    return g.need ? (n(g.need) ? g.ransom : 0) : g.per === 'cork' ? g.ransom * [...P.deck, ...P.hand, ...P.disc].filter(c => c >= 0 && G.c[c].k === 'cork' && G.b[G.c[c].b].seat !== b.seat).length : g.per ? g.ransom * n(g.per) : g.ransom;
  }
  function score(G, res) {
    const S = res.seats, x = X(G); S.forEach(s => Object.assign(s, { ransom: 0, sore: 0, shared: 0 })); G.b.forEach((b, i) => { S[b.seat].ransom += ransom(G, i); });
    if (lastRound(G, 'share')) G.b.forEach((b, i) => { const L = b.out === 'gone' ? [] : mates(G, i), tins = b.loot.filter(t => G.tok[t].k === 'tin'); if (L.length) for (const t of tins) { const part = Math.floor(G.tok[t].v / (L.length + 1)); S[b.seat].shared += part - G.tok[t].v; L.forEach(j => { S[G.b[j].seat].shared += part; }); } });
    if (lastRound(G, 'mortal')) G.b.forEach((b, i) => { S[b.seat].sore += 150 * (b.hit - (x.hit0[i] || 0)); });
    if (lastRound(G, 'escape')) S.forEach((s, k) => { s.caught = G.b.every(b => b.seat !== k || !b.out); });
    S.forEach(s => { s.crumbs += s.ransom + s.shared - s.sore; }); const F = range(S.length).filter(s => !S[s].caught), top = Math.max(...F.map(s => S[s].crumbs)), rich = F.filter(s => S[s].crumbs === top), least = Math.min(...rich.map(s => S[s].hits));
    res.winners = rich.filter(s => S[s].hits === least); return res;
  }

  // ---- for the computer players: what an answer is worth while thinking ahead, and what a place is worth ----
  const likely = (G, i, id) => { const b = G.b[i], g = GU[id], n = k => b.loot.filter(t => G.tok[t].k === k).length; return (g.need ? (n('tin') ? 1000 : 250) : g.per === 'cork' ? 450 : g.per ? g.ransom * (n(g.per) + .5) : g.ransom) - { pup: 45, owl: 90, goat: 40, hen: 40, granny: 60, magpie: 60, frog: 10, pig: 0 }[id] * (4 - G.round); };
  function rate(G, A, o, v) {
    const b = G.b[A.b], x = X(G), pull = c => G.train[c].in.reduce((a, t) => a + (G.tok[t].k === 'bag' ? 330 : G.tok[t].v || 90), 0);
    if (A.k === 'guest') return v + likely(G, A.b, o.guest); if (A.k === 'arrive') return v * 5; if (A.k === 'scare') return v + .3 * pull(o.car);
    if (A.k === 'shove' && o.b === 'goose') return v + 700;
    if (A.k !== 'ride' && !(A.k === 'dash' && o.coach)) return v;
    if (o.away) return v + 1500; if (o.coach) return v + (!b.guest && x.guests.length ? A.k === 'ride' ? 800 : 500 : 60) + (lastRound(G, 'escape') ? 1500 : 0) + (A.k === 'dash' && x.on.length ? 400 : 0) - (A.k === 'dash' && x.guard >= 0 ? 60 : 0); return v + .5 * pull(o.car) - (o.car === G.insp ? 250 : 0);
  }
  const worth = (G, i) => { const b = G.b[i], x = X(G); return (b.guest ? likely(G, i, b.guest) : 0) + 60 * b.loot.filter(t => G.tok[t].k === 'flask').length + (inC(b) && !b.guest && b.roof && x.guests.length ? 150 : 0) + (x.horses.includes(b.car) ? 25 : 0); };

  E.box({ id: 'x1', name: 'The Midnight Coach', about: 'A coach rolls beside the train: horses to ride, guests who pay, cocoa, and a Goose on a Cake Tin.', guests: GUESTS, cards: CARDS, events: EVENTS, take: takeGuest, ransom, rate, worth,
    setup(G, o) {
      const nb = G.b.length, tail = G.train.length - 1, x = G.x.x1 = { coach: 0, guard: -1, horses: [], in: [], on: [], half: {}, gone: [], hit0: [], guests: shuffle(G, GUESTS.map(g => g.id)).slice(0, G.seats - 1 - G.b.filter(b => b.npc).length), wait: range(nb).filter(i => !G.b[i].npc) /* the Inspector as a player (x2) starts in the engine */, at: tail, sel: [] };
      x.tin = G.tok.push({ k: 'tin', v: 1000, seen: [] }) - 1; x.on.push(x.tin); const F = shuffle(G, [true, false, false, false, false, false]); G.train.forEach((c, i) => { if (i) c.in.push(G.tok.push({ k: 'flask', old: F[i - 1], v: 0, seen: [] }) - 1); });
      for (let i = 0; i < 3; i++) G.tickets.push(G.c.push({ k: 'ticket' }) - 1); G.b.forEach((b, i) => { G.p[b.seat].deck.push(G.c.push({ k: 'ride', b: i, s: b.seat }) - 1); }); G.p.forEach(p => shuffle(G, p.deck));
      if (o.places) { o.places.forEach((c, i) => { G.b[i].car = c; G.b[i].roof = false; x.horses.push(c); }); delete x.sel; x.wait = []; return; }
      G.b.forEach(b => { if (b.npc) return; b.out = 'horse'; b.car = tail; }); G.phase = 'box'; G.seq = []; G.at = 0; arrive(G);
    },
    options, inSight, apply, pending, choose, legal, act, event, score, turn: reveal,
    step(G, q) { const b = G.c[q.c].b; if (G.b[b].out !== 'gone') return false; ev(G, 'nothing', { b, k: G.c[q.c].k, why: E.WHY.gone }); return true; },
    roundStart(G) { const x = X(G); x.hit0 = G.b.map(b => b.hit); G.b.forEach((b, i) => { if (b.guest === 'pup') { ticket(G, [i], 'the pup bites'); shuffle(G, G.p[b.seat].deck); } }); },
    roundEnd(G) {
      if (E.RC[G.rounds[G.round]].event === 'alone') G.b.forEach((b, i) => { if (!inC(b) || mates(G, i).length) return; const L = floor(G, b), t = L.find(t => G.tok[t].k === 'bag'); if (t !== undefined) { L.splice(L.indexOf(t), 1); gain(G, i, t); ev(G, 'grab', { b: i, tok: t, k: 'bag', car: b.car, roof: b.roof, why: 'alone', coach: true }); } });
      roll(G);
    },
    view(G, V, s) { const x = V.x.x1; if (x.sel) x.sel = x.sel.map((v, i) => G.b[x.wait[i]].seat === s ? v : null); V.tok.forEach((t, i) => { if (t.k === 'flask' && !G.tok[i].seen.includes(s) && !x.half[i] && !x.gone.includes(i)) t.old = null; }); },
    check(G) { const x = X(G); return { loot: [...x.in, ...x.on, ...x.gone] }; }
  });
})(this);
