// x2, the night the Inspector plays: he is a seat of his own with cards, two piles of six corks and five secret goals. A lock-up car with a cell, prisoners to free, a Bright Idea in every hand, a seventh raccoon.
// State G.x.x2 = {i: his raccoon number, s: his seat, piles, goals, open (shown), pals (behind the lock-up), caged, mail, caught, brawl, won, front (his corks lying before a raccoon), kept, queue, box}.
// A raccoon: out 'cell' (caught) or 'off' (fell off the train), pal: whose friend it freed. newGame: seats 3 to 8 with him; guard: 'me' puts him on seat 0.
(function (root) {
  const node = typeof module !== 'undefined', E = node ? require('../engine.js') : root.CREngine, I = E.inner, { rnd, shuffle, ev, range, gain, hitBy, isPlan } = I, SEVEN = [...E.WHO, 'skitter'], X = G => G.x.x2;
  E.T.extra = [{ id: 'skitter', name: 'Skitter', text: 'Climbs slantwise: to the other floor of this car or of the next one.', source: 'rule book' }];
  // the seven round cards whose signs can be read in the rule book. J: jolt, nobody lays Pop or Shove. keep: one card may stay in the hand for the next round
  const ROUNDS = [
    { id: 'g-rumour', set: '2-4', name: 'Whispers', signs: 'OOOJ', event: 'rumour', keep: true }, { id: 'h-lift', set: '5-6', name: 'Up It Goes', signs: 'OOTO', event: 'lift', keep: true }, { id: 'h-rumour', set: '5-6', name: 'Whispers', signs: 'OOJ', event: 'rumour', keep: true }, { id: 'h-reflex', set: '5-6', name: 'One More Go', signs: 'OTO', event: 'reflex' },
    { id: 'f-guilt', set: 'station', name: 'Station: A Soft Heart', signs: 'OOTO', event: 'guilt' }, { id: 'f-fall', set: 'station', name: 'Station: Mind the Edge', signs: 'OOTO', event: 'fall' }, { id: 'f-crime', set: 'station', name: 'Station: Locked In', signs: 'OOTO', event: 'crime' }];
  ROUNDS.forEach(r => { E.RC[r.id] = r; });
  const EVENTS = { rumour: 'One of the Inspector\'s goals is shown to all.', lift: 'All loot inside the Inspector\'s car goes to its roof.', reflex: 'After the run everybody may play one more card from the hand.', guilt: 'If the Inspector wins, the poorest raccoon wins with him.', fall: 'In this round a shove on a roof may throw somebody off the train. Who falls cannot win.', crime: 'Who sits in the cell at the end cannot win.', inspector: 'The Inspector may pop, then walk, without a card.', fine: 'Everybody inside or on the roof of the Inspector\'s car loses the smallest Crumb Bag.' };
  const GOALS = { face: ['Not a Scratch', 'Not shoved three times.'], proof: ['Cork Proof', 'At most two corks from any one raccoon.'], gold: ['Empty Popgun', 'One of the two cork piles is used up.'], mail: ['Safe Post', 'At least one mail sack is his, or lies on the train.'], cage: ['Full House', 'At least two prisoners are still locked up.'], each: ['One for Everybody', 'Every raccoon has one of his corks.'], rival: ['The Favourite', 'One raccoon has four of his corks.'] };
  const LAST = ['pop', 'climb', 'shove'], OWN = ['gold', 'sack', 'pal', 'shove', 'climb', 'pop'], BRAWL = [800, 500, 300], POSTER = 500, PAL = 200;
  Object.assign(E.WHY, { cell: 'locked in the cell', off: 'off the train', stung: 'his cork stops this plan', catch: 'nobody here to catch', copy: 'no plan to copy yet', free: 'nobody to set free' });
  const nothing = (G, b, k, w) => ev(G, 'nothing', { b, k, why: E.WHY[w] }), him = (G, i) => i === X(G).i, tail = G => G.train.length - 1, floor = (G, b) => G.train[b.car][b.roof ? 'on' : 'in'], card = G => E.RC[G.rounds[G.round]], falls = G => card(G).event === 'fall', sync = G => { G.insp = G.b[X(G).i].car; };
  const slant = (G, b) => [b.car - 1, b.car, b.car + 1].filter(c => c >= 0 && c < G.train.length).map(car => ({ roof: !b.roof, car })), slantTo = (G, i, o) => { const b = G.b[i], from = b.car; b.roof = !b.roof; b.car = o.car; ev(G, 'climb', { b: i, car: o.car, roof: b.roof, ...(from === o.car ? {} : { from }) }); };

  function setup(G, o) {
    const n = G.b.length, L = G.train.length, x = G.x.x2 = { i: n, s: n, piles: [], goals: [], open: [], pals: shuffle(G, SEVEN.slice()).slice(0, 3), caged: [], mail: [], caught: [], brawl: BRAWL.slice(), won: range(n + 1).map(() => []), front: range(n + 1).map(() => []), kept: range(n + 1).map(() => null), queue: null, box: [], tin: G.train[0].in[0] };
    G.train.push({ id: 'lockup', in: [], on: [] }); G.train[0].in = shuffle(G, [200, 1200]).map(v => G.tok.push({ k: 'sack', v, seen: [] }) - 1); G.b.forEach((b, i) => { b.car = L - 1 - i % 2; });
    const add = c => G.c.push(c) - 1; G.p.forEach((p, s) => { for (const c of p.deck.filter(c => G.c[c].k === 'whistle')) { p.deck.splice(p.deck.indexOf(c), 1); x.box.push(c); G.c[c].s = -1; } p.deck.push(add({ k: 'idea', b: s, s })); shuffle(G, p.deck); });
    G.b.push({ who: 'insp', npc: 'x2', seat: n, car: 0, roof: false, loot: [], corks: [], hit: 0 }); const his = (k, plus) => add({ k, b: n, s: n, ...(plus ? { plus: true } : {}) });
    G.p.push({ deck: shuffle(G, [his('dash'), his('dash'), his('climb'), his('pop'), his('pop'), his('pop'), his('dash', 1), his('climb', 1), his('catch'), his('catch')]), hand: [], disc: [], first: false }); x.piles = [0, 1].map(() => OWN.map(own => add({ k: 'cork', b: n, own })));
    x.goals = shuffle(G, [...shuffle(G, Object.keys(GOALS).filter(g => n > 3 || g !== 'each' && g !== 'rival')).slice(0, 3), ...shuffle(G, G.b.slice(0, n).map(b => '@' + b.who)).slice(0, 2)]); G.seats = n + 1; G.first = n;
    if (!o.rounds) { const pick = s => [...E.R.cards, ...ROUNDS].filter(c => c.set === s).map(c => c.id); G.rounds = [...shuffle(G, pick(n > 4 ? '5-6' : '2-4')).slice(0, 4), shuffle(G, pick('station'))[0]]; }
    if (o.guard === 'me') { G.c.forEach(c => { if (c.b !== undefined) c.b = (c.b + 1) % (n + 1); if (c.s >= 0) c.s = (c.s + 1) % (n + 1); }); G.tok.forEach(t => { t.seen = t.seen.map(s => s + 1); }); G.b.unshift(G.b.pop()); G.p.unshift(G.p.pop()); G.b.forEach((b, i) => { b.seat = i; }); x.i = x.s = G.first = 0; }
  }

  // ---- planning ----
  const more = G => G.phase === 'plan' && G.seq[G.at] && G.seq[G.at].more, plans = (G, s) => G.p[s].hand.filter(c => isPlan(G, c)), kindOf = (G, c) => G.c[c].k + G.c[c].b + (G.c[c].plus ? '+' : ''), distinct = (G, L) => { const got = new Set(); return L.filter(c => !got.has(kindOf(G, c)) && got.add(kindOf(G, c))); };
  const idea = (G, s) => [G.p[s].deck, G.p[s].disc].find(L => L.some(c => G.c[c].k === 'idea')), jolt = (G, c) => G.seq[G.at].sign === 'J' && (G.c[c].k === 'pop' || G.c[c].k === 'shove');
  function legal(G, s, L) {
    if (G.phase === 'keep' && !G.expert) return [{ a: 'keep', cards: [] }, ...distinct(G, G.p[s].hand).map(c => ({ a: 'keep', cards: [c] }))]; if (G.phase !== 'plan') return L;
    L = L.filter(m => m.a !== 'play' || !jolt(G, m.c)); if (more(G)) return [...L.filter(m => m.a === 'play'), { a: 'pass' }]; return idea(G, s) ? [...L, { a: 'seek' }] : L;
  }
  function act(G, s, m) {
    const p = G.p[s], no = w => { throw new Error('not allowed: ' + w); };
    if (G.phase === 'keep' && !G.expert) { if (m.a !== 'keep' || m.cards.length > 1 || m.cards.some(c => !p.hand.includes(c))) no('keep one card of your hand'); X(G).kept[s] = m.cards.length ? m.cards[0] : null; ev(G, 'keep', { s, n: m.cards.length }); G.keep.shift(); if (!G.keep.length) I.run(G); return true; }
    if (G.phase !== 'plan') return false; const q = G.seq[G.at], on = () => { G.at++; I.onward(G); return true; };
    if (q.more && (m.a === 'pass' || m.a === 'draw')) { ev(G, 'pass', { s, t: q.t }); return on(); }
    if (m.a === 'seek') { const L = idea(G, s), c = L && L.find(c => G.c[c].k === 'idea'); if (!L || q.more) no('no Bright Idea to look for'); L.splice(L.indexOf(c), 1); p.hand.push(c); shuffle(G, p.deck); ev(G, 'draw', { s, t: q.t, got: 1, seek: true }); return on(); }
    if (m.a === 'play' && p.hand.includes(m.c)) { if (jolt(G, m.c)) no('no Pop and no Shove on a jolting turn'); if (G.c[m.c].plus && q.sign === 'O' && plans(G, s).length > 1) G.seq = [...G.seq.slice(0, G.at + 1), { s, t: q.t, sign: 'O', more: true }, ...G.seq.slice(G.at + 1)]; }
    return false;
  }

  // ---- what a plan can do ----
  function shots(G, i) { // one raccoon, or two with one cork from each pile
    const x = X(G), all = I.inSight(G, i).filter(j => !G.b[j].out), P = [0, 1].filter(p => x.piles[p].length), top = p => G.c[x.piles[p][x.piles[p].length - 1]].own, same = P.length === 2 && top(0) === top(1), O = [], shy = I.spared(G, all), two = all.length > 2 ? shy.length > 1 ? shy : all : all; if (!P.length) return { none: 'corks' }; if (!all.length) return { none: 'pop' };
    for (const b of shy) for (const pile of same ? [0] : P) O.push({ b, pile }); if (P.length === 2) two.forEach((b, n) => two.slice(n + 1).forEach(b2 => { for (const pile of same ? [0] : P) O.push({ b, b2, pile }); })); return { opts: O };
  }
  function options(G, i, k, O) {
    const b = G.b[i]; if (him(G, i)) { if (k === 'pop') return shots(G, i); if (k !== 'catch') return O; const L = range(G.b.length).filter(j => j !== i && !G.b[j].out && G.b[j].car === b.car && G.b[j].roof === b.roof); return L.length ? { opts: L.map(b => ({ b })) } : { none: 'catch' }; }
    if (k === 'climb' && E.has(b, 'skitter')) return { opts: slant(G, b) };
    if (O.opts && falls(G)) { if (k === 'shove' && b.roof) { const got = new Set(); for (const o of O.opts.slice()) { const q = [o.b, o.drop, !!o.keep].join(); if (!got.has(q) && got.add(q)) O.opts.push({ b: o.b, drop: o.drop, off: true, ...(o.keep ? { keep: true } : {}) }); } } if (k === 'pop' && E.has(b, 'kickback')) for (const o of O.opts.slice()) if (G.b[o.b].roof && [0, tail(G)].includes(G.b[o.b].car)) O.opts.push({ b: o.b, off: true }); }
    return O;
  }

  // ---- carrying it out ----
  function fire(G, i, o) {
    const x = X(G), one = (j, p) => {
      const c = x.piles[p].pop(), own = G.c[c].own, b = G.b[j]; b.hit++; ev(G, 'pop', { b: i, at: j, left: x.piles[0].length + x.piles[1].length, ceiling: false, own }); if (LAST.includes(own)) { x.front[j].push(c); ev(G, 'sting', { b: j, own }); return; } G.p[b.seat].deck.push(c);
      if (own === 'pal' && b.pal) { x.caged.push(b.pal); ev(G, 'palgone', { b: j, pal: b.pal }); b.pal = null; } const t = own === 'sack' ? b.loot.find(t => G.tok[t].k === 'sack') : undefined; if (t !== undefined) { b.loot.splice(b.loot.indexOf(t), 1); x.mail.push(t); ev(G, 'sackgone', { b: j, tok: t, k: 'sack' }); }
    }; one(o.b, o.pile); if (o.b2 !== undefined) one(o.b2, 1 - o.pile);
  }
  function apply(G, i, k, o) {
    const b = G.b[i], x = X(G), t = G.b[o.b], fell = () => { t.out = 'off'; ev(G, 'off', { b: o.b, by: i }); };
    if (him(G, i)) { if (k === 'pop') { fire(G, i, o); return true; } if (k !== 'catch') return false; t.car = tail(G); t.roof = false; t.out = 'cell'; const first = !x.caught.includes(o.b); if (first) x.caught.push(o.b); ev(G, 'catch', { b: i, at: o.b, to: t.car, first }); return true; }
    if (k === 'climb' && o.car !== undefined) { slantTo(G, i, o); return true; }
    if (k === 'pop' && o.off) { hitBy(G, o.b, b.corks.pop(), i); ev(G, 'pop', { b: i, at: o.b, left: b.corks.length, ceiling: false }); fell(); return true; }
    if (k === 'shove' && (o.off || him(G, o.b))) {
      ev(G, 'shove', { b: i, at: o.b, to: o.off ? t.car : o.car }); if (o.drop) { const L = t.loot.filter(q => G.tok[q].k === o.drop), q = L[Math.floor(rnd(G) * L.length)]; t.loot.splice(t.loot.indexOf(q), 1); if (o.keep) { gain(G, i, q); ev(G, 'snatch', { b: i, from: o.b, tok: q, why: 'Quickpaw' }); } else { floor(G, b).push(q); ev(G, 'drop', { b: o.b, tok: q, k: o.drop, car: b.car, roof: b.roof }); } }
      if (him(G, o.b) && x.brawl.length) { const worth = x.brawl.shift(); x.won[i].push(worth); ev(G, 'brawl', { b: i, worth }); } if (o.off) fell(); else { t.car = o.car; ev(G, 'slide', { b: o.b, to: o.car, why: 'shoved' }); sync(G); } return true;
    }
    if (k === 'grab' && b.pal === b.who) { take(G, i, o.tok); const L = floor(G, b); if (L.length) G.ask = { s: b.seat, b: i, k: 'grab', hook: 'x2', what: 'second', opts: [...L.map(tok => ({ tok })), { skip: true }] }; return true; }
    return false;
  }
  function take(G, i, t) { const b = G.b[i], L = floor(G, b); L.splice(L.indexOf(t), 1); gain(G, i, t); ev(G, 'grab', { b: i, tok: t, k: G.tok[t].k, car: b.car, roof: b.roof }); }
  const ask = (G, i, k, what, opts, o = {}) => { const A = { s: G.b[i].seat, b: i, k, hook: 'x2', what, opts, ...o }; if (opts.length > 1) G.ask = A; else choose(G, A, opts[0]); };
  function step(G, st) {
    const c = G.c[st.c], i = c.b, b = G.b[i], x = X(G); if (b.out === 'off') { nothing(G, i, c.k, 'off'); return true; } if (b.out && c.k !== 'idea') { nothing(G, i, c.k, 'cell'); return true; }
    if (LAST.includes(c.k) && x.front[i].some(f => G.c[f].own === c.k)) { nothing(G, i, c.k, 'stung'); return true; } if (c.k !== 'idea') return false;
    if (b.out) ask(G, i, 'idea', 'cell', [{ roof: false }, { roof: true }]);
    else if (b.car === tail(G)) { const O = [...(b.pal ? [] : x.pals.map(pal => ({ pal }))), ...range(G.b.length).filter(j => G.b[j].out === 'cell').map(free => ({ free }))]; if (O.length) ask(G, i, 'idea', 'free', O); else nothing(G, i, 'idea', 'free'); }
    else { const L = G.stack.slice(0, G.step).map(q => G.c[q.c]).filter(q => q.k !== 'idea' && !him(G, q.b)), k = L.length && L[L.length - 1].k; if (!k) { nothing(G, i, 'idea', 'copy'); return true; } ev(G, 'copy', { b: i, k }); const O = E.options(G, i, k); if (O.none) nothing(G, i, k, O.none); else if (O.opts.length > 1) G.ask = { s: b.seat, b: i, k, opts: O.opts }; else E.inner.apply(G, i, k, O.opts[0]); }
    return true;
  }
  function choose(G, A, o) {
    const i = A.b, b = G.b[i], x = X(G);
    if (A.what === 'cell') { b.out = false; b.roof = o.roof; ev(G, 'escape', { b: i, car: b.car, roof: o.roof }); }
    else if (A.what === 'second') { if (!o.skip) take(G, i, o.tok); }
    else if (A.what === 'free' && o.pal) { x.pals.splice(x.pals.indexOf(o.pal), 1); b.pal = o.pal; ev(G, 'pal', { b: i, pal: o.pal }); }
    else if (A.what === 'free') { const f = G.b[o.free]; f.out = false; f.roof = b.roof; ev(G, 'escape', { b: o.free, car: f.car, roof: f.roof, by: i }); const got = new Set(), L = f.loot.filter(t => { const q = G.tok[t].k + G.tok[t].v; return !got.has(q) && got.add(q); }); if (L.length) ask(G, o.free, 'pay', 'pay', L.map(tok => ({ tok })), { to: i }); }
    else if (A.what === 'pay') { b.loot.splice(b.loot.indexOf(o.tok), 1); gain(G, A.to, o.tok); ev(G, 'snatch', { b: A.to, from: i, tok: o.tok, k: G.tok[o.tok].k, why: 'thanks' }); }
    else if (A.what === 'reflex') { if (o.skip) return; const p = G.p[A.s]; p.hand.splice(p.hand.indexOf(o.card), 1); G.stack.push({ c: o.card, s: A.s, t: 9, down: false }); }
    else if (!o.skip) E.inner.apply(G, i, A.k, o);   // his free pop and walk
  }
  // after the pile: the events that ask somebody
  function after(G) {
    const x = X(G), e = card(G).event; if (e !== 'reflex' && e !== 'inspector') return false; if (!x.queue) { x.queue = e === 'inspector' ? ['pop', 'dash'] : range(G.seats).map(k => (G.first + k) % G.seats); ev(G, 'event', { id: e }); }
    while (x.queue.length) {
      const q = x.queue.shift(); if (e === 'inspector') { if (G.b[x.i].out) continue; const O = E.options(G, x.i, q); if (O.none) continue; G.ask = { s: x.s, b: x.i, k: q, hook: 'x2', what: 'spare', tail: true, opts: [...O.opts, { skip: true }] }; return true; }
      const b = G.b[q], L = distinct(G, plans(G, q)).filter(c => !b.out || b.out === 'cell' && G.c[c].k === 'idea'); if (!L.length) continue; G.ask = { s: q, b: q, k: 'reflex', hook: 'x2', what: 'reflex', tail: true, opts: [...L.map(card => ({ card })), { skip: true }] }; return true;
    } return false;
  }
  function event(G, e) {
    const x = X(G), B = range(G.b.length).filter(i => !him(G, i) && G.b[i].out !== 'off'), g = G.b[x.i]; if (e === 'inspector') return true; if (e === 'reflex') { G.p.forEach(p => { if (G.expert) p.deck.push(...p.hand.splice(0)); }); return true; } if (!EVENTS[e] && e !== 'uproar') return false; ev(G, 'event', { id: e });
    if (e === 'lift') { const c = G.train[g.car], L = c.in.splice(0); c.on.push(...L); ev(G, 'lift', { car: g.car, L }); }
    else if (e === 'rumour') { const L = x.goals.slice(0, G.round + 1).filter(q => !x.open.includes(q)); if (L.length) { const goal = L[Math.floor(rnd(G) * L.length)]; x.open.push(goal); ev(G, 'rumour', { goal }); } }
    else if (e === 'uproar') I.ticket(G, B.filter(i => !G.b[i].roof), 'inside the train');
    else if (e === 'fine') for (const i of B.filter(i => !G.b[i].out && G.b[i].car === g.car)) { const b = G.b[i], t = b.loot.filter(t => G.tok[t].k === 'bag').sort((p, q) => G.tok[p].v - G.tok[q].v)[0]; if (t === undefined) ev(G, 'nothing', { event: e, b: i, why: E.WHY.nobag }); else { b.loot.splice(b.loot.indexOf(t), 1); floor(G, b).push(t); ev(G, 'fine', { b: i, tok: t, car: b.car, ...(b.roof ? {} : { inside: true }) }); } }
    return true;
  }

  // ---- the end ----
  const from = (G, s, b) => [...G.p[s].deck, ...G.p[s].hand, ...G.p[s].disc, ...G.stack.slice(G.step).filter(q => q.s === s).map(q => q.c), ...X(G).front[s]].filter(c => G.c[c].k === 'cork' && G.c[c].b === b).length;
  const foes = G => range(G.b.length).filter(j => !him(G, j)), loose = G => G.train.reduce((n, c) => n + [...c.in, ...c.on].filter(t => G.tok[t].k === 'sack').length, 0), most = G => Math.max(...foes(G).map(j => from(G, X(G).s, j)));
  const TEST = { face: G => X(G).brawl.length > 0, proof: G => most(G) < 3, gold: G => X(G).piles.some(p => !p.length), mail: G => X(G).mail.length + loose(G) > 0, cage: G => X(G).caged.length + X(G).pals.length > 1, each: G => foes(G).every(j => from(G, j, X(G).i)), rival: G => foes(G).some(j => from(G, j, X(G).i) > 3) };
  const reached = (G, g) => g[0] === '@' ? X(G).caught.some(j => G.b[j].who === g.slice(1)) : TEST[g](G), extra = (G, i) => (X(G).caught.includes(i) ? 0 : POSTER) + (G.b[i].pal ? PAL : 0) + X(G).won[i].reduce((a, v) => a + v, 0);
  function score(G, R) {
    const x = X(G), done = x.goals.map(g => reached(G, g)), n = done.filter(Boolean).length, F = foes(G), in_ = F.filter(j => G.b[j].out !== 'off' && !(card(G) && card(G).event === 'crime' && G.b[j].out)), S = R.seats; F.forEach(j => { S[G.b[j].seat].crumbs += S[G.b[j].seat].extra = extra(G, j); }); S[x.s].prize = S[x.s].crumbs = 0; R.guard = { s: x.s, goals: x.goals.slice(), done, n, won: n > 3 && !G.b[x.i].out };
    if (R.guard.won) { const low = Math.min(...F.map(j => S[j].crumbs)), L = F.filter(j => S[j].crumbs === low); R.winners = card(G) && card(G).event === 'guilt' && L.length === 1 ? [L[0], x.s].sort((a, b) => a - b) : [x.s]; }
    else { const top = Math.max(...in_.map(j => S[j].crumbs)), L = in_.filter(j => S[j].crumbs === top), few = Math.min(...L.map(j => S[j].hits)); R.winners = L.filter(j => S[j].hits === few); } return R;
  }

  // ---- for the computer players ----
  function guess(G, V) {
    const x = X(G), used = x.goals.filter(Boolean), at = s => used.filter(g => (g[0] === '@') === s).length, n = foes(G).length, aims = shuffle(G, Object.keys(GOALS).filter(g => !used.includes(g) && (n > 3 || g !== 'each' && g !== 'rival'))), names = shuffle(G, foes(G).map(j => '@' + G.b[j].who).filter(g => !used.includes(g))), rest = shuffle(G, [...aims.slice(0, 3 - at(false)), ...names.slice(0, 2 - at(true))]); x.goals = x.goals.map(g => g || rest.pop());
    const S = G.tok.filter(t => t.k === 'sack'), left = shuffle(G, [200, 1200].filter(v => !S.some(t => t.v === v))); S.forEach(t => { if (t.v === null) t.v = left.pop(); }); x.kept = x.kept.map((c, s) => c === -1 ? G.p[s].hand[0] === undefined ? null : G.p[s].hand[0] : c);
  }
  function hope(G, g) { // how near a goal is, 0 to 1
    const x = X(G), left = (4 - G.round) / 5; if (g[0] === '@') return reached(G, g) ? 1 : .45 * left + (G.b.some(b => b.who === g.slice(1) && b.car === G.b[x.i].car) ? .1 : 0);
    if (g === 'face') return [0, .4, .75, .95][x.brawl.length]; if (g === 'proof') return [.95, .85, .6, 0][Math.min(3, most(G))]; if (g === 'gold') return Math.pow(1 - Math.min(x.piles[0].length, x.piles[1].length) / 6, .8); if (g === 'mail') return x.mail.length ? 1 : [.25, .65, .85][loose(G)]; if (g === 'cage') { const c = x.caged.length, p = x.pals.length; return c > 1 ? 1 : c + p > 1 ? .75 : .25; }
    const F = foes(G).map(j => from(G, j, x.i)); return g === 'each' ? F.filter(Boolean).length / F.length : Math.min(1, Math.max(...F) / 4);
  }
  function value(G, me, v) {
    const x = X(G); if (G.round > 3) { const S = E.score(G); return me === x.s ? 700 * S.guard.n + (S.guard.won ? 2500 : 0) : v - (S.guard.won ? 1200 : 0); }
    const h = x.goals.reduce((a, g) => a + hope(G, g), 0); return me === x.s ? 1000 * h : v - 220 * h;
  }
  const worth = (G, i) => him(G, i) ? 0 : extra(G, i) - (G.b[i].out === 'cell' ? 350 : 0) - (G.b[i].out === 'off' ? 3000 : 0) + (G.b[i].pal ? 150 : 0);
  function quick(G) {
    const A = G.ask, O = A.opts, x = X(G), best = f => O.reduce((a, o, i) => { const v = f(o) + rnd(G) * 100; return v > a[0] ? [v, i] : a; }, [-1e9, 0])[1], val = t => G.tok[t].v;
    if (A.b === x.i && A.k === 'pop') return best(o => o.skip ? -200 : o.b2 !== undefined ? 200 : 0); if (A.k === 'catch') return best(o => (x.caught.includes(o.b) ? 0 : 200) + (x.goals.includes('@' + G.b[o.b].who) ? 400 : 0)); if (A.b === x.i && A.k === 'dash') return best(o => o.skip ? -100 : foes(G).filter(j => !G.b[j].out && G.b[j].car === o.car).length * 60);
    if (A.k === 'shove' && x.brawl.length) { const L = O.map((o, i) => o.b === x.i ? i : -1).filter(i => i >= 0); if (L.length && rnd(G) < .7) return L[Math.floor(rnd(G) * L.length)]; return undefined; }
    if (A.what === 'free') return best(o => o.pal ? o.pal === G.b[A.b].who ? 200 : 60 : 20 + 50 * G.b[o.free].loot.length); if (A.what === 'pay') return best(o => -val(o.tok)); if (A.what === 'second') return best(o => o.skip ? -500 : val(o.tok)); if (A.what === 'reflex') return best(o => o.skip ? -50 : 0); if (A.what === 'cell') return best(() => 0);
  }

  const shared = { options: (G, i, k, O) => k === 'climb' && E.has(G.b[i], 'skitter') ? { opts: slant(G, G.b[i]) } : O, apply(G, i, k, o) { if (k !== 'climb' || o.car === undefined) return false; slantTo(G, i, o); I.meet(G, i); return true; } }, seven = (o, n) => { const who = o.who || shuffle({ rng: (o.seed || 1) ^ 0x5bd1e995 }, SEVEN.slice()).slice(0, n); return { ...o, who, pool: SEVEN, bags: who.includes('skitter') ? 1 : 0 }; };
  E.box({ id: 'x2', name: 'The Inspector Plays', about: 'He is a player now, with cards, corks and five secret goals.', minSeats: 3, maxSeats: 8,
    before(o) { const n = o.seats - 1; if (!(n >= 2 && n <= 7)) throw new Error('3 to 8 seats with the Inspector'); return { ...seven(o, n), seats: n, single: true, nc: n > 4 ? 5 : 4 }; }, setup, legal, act, step, options, apply, choose, tail: after, event, score, guess, worth, value, quick,
    who: (G, L) => L.filter(i => !him(G, i)), meet: G => { sync(G); return []; }, keeps: G => card(G).event !== 'reflex' && G.round < 4 && (G.expert || !!card(G).keep),
    roundStart(G) { const x = X(G); x.kept.forEach((c, s) => { if (c !== null) { const p = G.p[s]; p.deck.splice(p.deck.indexOf(c), 1); p.hand.push(c); x.kept[s] = null; } }); },
    roundEnd(G) { const x = X(G); x.queue = null; x.front.forEach((L, i) => { if (L.length) { const d = G.p[G.b[i].seat].deck; d.push(...L.splice(0)); shuffle(G, d); } }); },
    view(G, V, s) { const x = V.x.x2; x.goals = x.goals.map((g, i) => s === x.s && i <= G.round || x.open.includes(g) || G.phase === 'over' ? g : null); x.kept = x.kept.map((c, i) => c === null || i === s ? c : -1); },
    check: G => { const x = X(G); return { cards: [...x.box, ...x.piles.flat(), ...x.front.flat()], loot: [x.tin, ...x.mail] }; } });
  E.box({ id: 'x2s', name: 'Skitter', about: 'A seventh raccoon that climbs slantwise.', minSeats: 2, maxSeats: 7, before: o => ({ ...seven(o, o.seats === 2 || o.seats === 3 && o.two ? 2 * o.seats : o.seats), ...(o.seats > 6 ? { nc: 6 } : {}) }), ...shared });
  const API = { ROUNDS, EVENTS, GOALS, SEVEN, BRAWL, POSTER, PAL, slant }; if (node) module.exports = API; else root.CRX2 = API;
})(this);
