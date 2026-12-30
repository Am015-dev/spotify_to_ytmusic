// One test per rule: the state before, play, the state after. Expected numbers are typed here by hand from the rule book. node rules-test.js
const E = require('./engine.js'), A = require('./ai.js'), C = E.C, J = JSON.stringify; let ok = 0, bad = 0;
const t = (n, f) => { try { f(); ok++; } catch (e) { bad++; console.log('FAILED', n, '|', e.message); } }, is = (a, b, w = '') => { if (J(a) !== J(b)) throw new Error(`${w} got ${J(a)}, wanted ${J(b)}`); }, no = f => { let x; try { f(); x = 1; } catch (e) { } if (x) throw new Error('was allowed'); };
const track = o => { const T = Array(18).fill(''); for (const k in o) T[k] = o[k]; return T; }, on = T => Object.fromEntries(T.map((s, i) => [i, s]).filter(x => x[1]));
const move = (o, die, n, light, naps = {}) => { const T = track(o), ev = [], hit = E.inner.run(T, naps, die, n, light, ev); return { on: on(T), ev, hit }; };
const game = (o = {}) => { const G = E.newGame({ seats: o.seats || 4, seed: o.seed || 1, starter: 0 }); G.track = track(o.t || { 1: '01', 2: '234', 15: '56' }); return G; };
const near = (a, b, w) => { if (Math.abs(a - b) > 1e-9) throw new Error(`${w} got ${a}, wanted ${b}`); };
// shake until the wanted die falls: the seed is tried, the rules are not touched
const shake = (G, die, n, face) => { for (let r = 1; r < 5000; r++) { const H = JSON.parse(J(G)); H.rng = r; const ev = E.act(H, { a: 'shake' }), s = ev[0]; if (s.die === die && s.n === n && (!face || s.face === face)) { Object.assign(G, H); return ev; } } throw new Error('die never fell'); };
const pays = (ev, why) => ev.filter(e => e.e === 'pay' && e.why === why).map(e => [e.seat, e.n]);

// ---- counts and set-up ----
t('counts of the box', () => { is([C.track.spaces, C.racers.length, C.waffles.length, C.dice.map(d => d.count), C.dice[0].faces, C.dice[1].faces.length], [16, 5, 2, [5, 1], [1, 1, 2, 2, 3, 3], 6]); is([C.leg.tickets, C.leg.second, C.leg.rest, C.leg.shakes, C.leg.shakeCoin], [[5, 3, 2, 2], 1, -1, 5, 1]); is([C.finish.cardsPerSeat, C.finish.right, C.finish.rightLater, C.finish.wrong], [5, [8, 5, 3, 2], 1, -1]); is(C.coins, { 1: 50, 5: 30 }); });
for (const n of [3, 4, 5, 6, 7, 8]) t('set-up for ' + n, () => { for (let s = 1; s < 60; s++) { const G = E.newGame({ seats: n, seed: s }); is(G.p.map(p => [p.coins, p.hand.length, p.nap, p.mate]), Array(n).fill([3, 5, null, null])); G.track.forEach((x, i) => { if (/[0-4]/.test(x) && ![1, 2, 3].includes(i) || /[56]/.test(x) && ![14, 15, 16].includes(i)) throw new Error('start at ' + i); }); is(G.track.join('').split('').sort().join(''), '0123456'); } });
t('2 and 9 seats are not in the box', () => { no(() => E.newGame({ seats: 2 })); no(() => E.newGame({ seats: 9 })); });
t('start stacks come in any order', () => { const S = new Set(); for (let s = 1; s < 400; s++) for (const x of E.newGame({ seats: 4, seed: s }).track) if (/^(01|10|56|65)$/.test(x)) S.add(x); is(S.size, 4); });

// ---- running and stacks ----
t('a racer runs alone', () => is(move({ 1: '0', 5: '1' }, 0, 2).on, { 3: '0', 5: '1' }));
t('who lies on top rides along, who lies below stays', () => { const x = move({ 5: '3012' }, 0, 3); is(x.on, { 5: '3', 8: '012' }); is(x.ev[0].carries, [1, 2]); });
t('a unit lands on top of the others', () => { const x = move({ 5: '01', 7: '3' }, 0, 2); is(x.on, { 7: '301' }); is(x.ev[1].how, 'over'); });
t('a racer carries a waffle too', () => is(move({ 5: '056' }, 0, 1).on, { 6: '056' }));
t('higher in the stack is ahead, waffles do not count', () => is(E.rank(track({ 3: '3541', 7: '6', 2: '02' })), [1, 4, 3, 2, 0]));

// ---- the waffles ----
t('waffles run backwards; the colour chooses', () => { is(move({ 9: '5', 12: '6' }, 5, 2, false).on, { 7: '5', 12: '6' }); is(move({ 9: '5', 12: '6' }, 5, 2, true).on, { 9: '5', 10: '6' }); });
t('only one carries racers: that one runs, whatever the colour', () => { const x = move({ 9: '503', 12: '6' }, 5, 1, true); is(x.on, { 8: '503', 12: '6' }); is(x.ev[0].why, 'carries'); is(move({ 9: '5', 12: '64' }, 5, 1, false).on, { 9: '5', 11: '64' }); });
t('racers below do not count as carried', () => is(move({ 9: '05', 12: '6' }, 5, 1, true).on, { 9: '05', 11: '6' }));
t('both carry racers: the colour chooses', () => { is(move({ 9: '50', 12: '61' }, 5, 1, true).on, { 9: '50', 11: '61' }); is(move({ 9: '5063' }, 5, 1, false).on, { 8: '5063' }); is(move({ 9: '5063' }, 5, 1, true).on, { 8: '63', 9: '50' }); });
t('one directly on the other: the upper one runs', () => { const x = move({ 9: '56' }, 5, 1, false); is(x.on, { 8: '6', 9: '5' }); is(x.ev[0].why, 'on top'); is(move({ 9: '0651' }, 5, 1, true).on, { 8: '51', 9: '06' }); });
t('a racer between them: not directly on top', () => is(move({ 9: '506' }, 5, 1, true).on, { 8: '506' }));

// ---- the napkin ----
const nap = (at, side, s = 2) => ({ [at]: { side, s } });
t('syrup: one more, on top', () => { const x = move({ 3: '01', 6: '2' }, 0, 2, 0, nap(5, 'syrup')); is(x.on, { 6: '201' }); is(x.hit, 5); });
t('crumbs: one back, underneath', () => { const x = move({ 3: '01', 4: '2' }, 0, 2, 0, nap(5, 'crumbs')); is(x.on, { 4: '012' }); is(x.ev[x.ev.length - 1].how, 'under'); });
t('crumbs with a 1: back under the own old stack', () => is(move({ 4: '20' }, 0, 1, 0, nap(5, 'crumbs')).on, { 4: '02' }));
t('waffles feel it the other way round', () => { is(move({ 9: '5', 8: '1', 12: '6' }, 5, 2, false, nap(7, 'crumbs')).on, { 8: '51', 12: '6' }); is(move({ 9: '5', 6: '1', 12: '6' }, 5, 2, false, nap(7, 'syrup')).on, { 6: '15', 12: '6' }); });
t('running over a napkin does nothing', () => is(move({ 3: '0' }, 0, 3, 0, nap(5, 'syrup')), { on: { 6: '0' }, ev: [{ e: 'move', who: 0, carries: [], from: 3, to: 6, why: 'die' }, { e: 'land', at: 6, how: 'alone', stack: [0] }], hit: 0 }));
t('syrup on 16 leads through the finish', () => is(move({ 15: '0' }, 0, 1, 0, nap(16, 'syrup')).on, { 17: '0' }));
t('the owner gets 1 coin at once, the napkin stays', () => { const G = game(); G.p[2].nap = { at: 4, side: 'syrup' }; const ev = shake(G, 0, 3); is(pays(ev, 'napkin'), [[2, 1]]); is([G.p[2].coins, G.p[2].nap.at, G.track[5]], [4, 4, '01']); });
t('where it may lie', () => { const G = game({ t: { 1: '01', 3: '234', 15: '56' } }); is(E.spots(G, 0), [2, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 16]); G.p[1].nap = { at: 8, side: 'syrup' }; is(E.spots(G, 0), [2, 4, 5, 6, 10, 11, 12, 13, 14, 16]); G.track[1] = ''; if (E.spots(G, 0).includes(1)) throw new Error('space 1'); });
t('lay it, move it, never leave it in place', () => { const G = game(); E.act(G, { a: 'napkin', at: 7, side: 'syrup' }); G.turn = 0; no(() => E.act(G, { a: 'napkin', at: 7, side: 'crumbs' })); const ev = E.act(G, { a: 'napkin', at: 8, side: 'crumbs' }); is([G.p[0].nap, ev[0].from], [{ at: 8, side: 'crumbs' }, 7]); });

// ---- actions and turns ----
t('tickets come 5, 3, 2, 2, then none', () => { const G = game(); for (const v of [5, 3, 2, 2]) is(E.act(G, { a: 'ticket', c: 3 })[0].v, v); no(() => E.act(G, { a: 'ticket', c: 3 })); });
t('one seat may hold several tickets, one colour too', () => { const G = game(); E.act(G, { a: 'ticket', c: 3 }); G.turn = 0; E.act(G, { a: 'ticket', c: 3 }); is(G.p[0].tickets, [{ c: 3, v: 5 }, { c: 3, v: 3 }]); });
t('one action, then the next seat', () => { const G = game({ seats: 3 }), w = []; for (let c = 0; c < 4; c++) { w.push(G.turn); E.act(G, { a: 'ticket', c }); } is(w, [0, 1, 2, 0]); });
t('a die leaves the shaker', () => { const G = game(), d = []; for (let i = 0; i < 4; i++) d.push(E.act(G, { a: 'shake' })[0].die); is(new Set(d).size, 4); is(G.out.map(o => o.d), d); });
t('every die and face is equally likely', () => { const n = {}; for (let s = 1; s <= 18000; s++) { const G = game(); G.rng = s * 7919; const e = E.act(G, { a: 'shake' })[0], k = e.die + (e.face || '') + e.n; n[k] = (n[k] || 0) + 1; } is(Object.keys(n).length, 21); for (const k in n) { const want = k.length > 2 ? 500 : 1000; if (Math.abs(n[k] - want) > 5 * Math.sqrt(want)) throw new Error(k + ' ' + n[k]); } });
t('a finish card is played once, for good, and its colour stays secret', () => { const G = game(), ev = E.act(G, { a: 'bet', on: 'first', c: 2 }); is(ev, [{ e: 'bet', seat: 0, on: 'first', place: 1 }]); is([G.p[0].hand, G.first], [[0, 1, 3, 4], [{ s: 0, c: 2 }]]); G.turn = 0; no(() => E.act(G, { a: 'bet', on: 'last', c: 2 })); });

// ---- the end of a leg ----
const lastShake = (G, die, n) => { G.out = [0, 1, 2, 3, 4, 5].filter(d => d !== die).slice(0, 4).map(d => ({ d, n: 1 })); return shake(G, die, n); };
t('the leg ends with the fifth die, one stays inside', () => { const G = game(); let ev; for (let i = 0; i < 5; i++) ev = E.act(G, { a: 'shake' }); is([ev.some(e => e.e === 'legend' && e.why === 'shaker'), G.leg, G.out, G.p.map(p => p.shakes)], [true, 2, [], [0, 0, 0, 0]]); is([G.starter, G.turn], [1, 1]); });
t('the example of the rule book: 5 + 2 + 1 - 1 + 1 + 1 = 9', () => { const G = game({ t: { 11: '231', 7: '4', 9: '50', 5: '6' } }); G.turn = 1; G.p[0].tickets = [{ c: 1, v: 5 }, { c: 1, v: 2 }, { c: 3, v: 5 }, { c: 0, v: 2 }]; G.p[0].shakes = 2; const ev = lastShake(G, 4, 1); is(pays(ev, 'leg'), [[0, 9], [1, 1]]); is(G.p[0].coins, 12); });
t('second gives 1 on every ticket, third to fifth cost 1', () => { const G = game({ t: { 9: '4', 8: '3', 7: '2', 6: '1', 2: '0', 15: '56' } }); G.p[1].tickets = [{ c: 3, v: 5 }, { c: 3, v: 2 }]; G.p[2].tickets = [{ c: 2, v: 5 }, { c: 1, v: 3 }, { c: 0, v: 2 }]; const ev = lastShake(G, 0, 1); is(pays(ev, 'leg'), [[0, 1], [1, 2], [2, -3]]); });
t('nobody falls under 0', () => { const G = game({ t: { 9: '4', 8: '3', 7: '2', 2: '01', 15: '56' } }); G.p[1].coins = 1; G.p[1].tickets = [{ c: 2, v: 5 }, { c: 2, v: 3 }]; const ev = lastShake(G, 0, 1); is(G.p[1].coins, 0); is(ev.find(e => e.seat === 1).asked, -2); });
t('a leg is added up first, then paid', () => { const G = game({ t: { 9: '4', 8: '3', 7: '2', 2: '01', 15: '56' } }); G.p[1].coins = 0; G.p[1].tickets = [{ c: 2, v: 5 }, { c: 4, v: 3 }]; lastShake(G, 0, 1); is(G.p[1].coins, 2); });
t('afterwards all goes back', () => { const G = game({ seats: 6 }); E.act(G, { a: 'ticket', c: 0 }); E.act(G, { a: 'napkin', at: 9, side: 'syrup' }); E.act(G, { a: 'partner', s: 0 }); lastShake(G, 0, 1); is([G.tickets, G.out, G.p.map(p => [p.tickets.length, p.shakes, p.nap, p.mate])], [[0, 0, 0, 0, 0], [], Array(6).fill([0, 0, null, null])]); });
t('left of the last shaker starts', () => { const G = game(); G.turn = 3; lastShake(G, 0, 1); is(G.turn, 0); });

// ---- partners ----
t('partners only from 6 seats', () => { is(E.legal(game({ seats: 5 })).some(x => x.a === 'partner'), false); is(E.legal(game({ seats: 6 })).filter(x => x.a === 'partner').length, 5); });
t('no refusing, one partner a leg', () => { const G = game({ seats: 6 }); E.act(G, { a: 'partner', s: 3 }); is([G.p[0].mate, G.p[3].mate], [3, 0]); is(E.legal(G).filter(x => x.a === 'partner').map(x => x.s), [2, 4, 5]); G.turn = 3; is(E.legal(G).some(x => x.a === 'partner'), false); });
t('each copies one ticket of the other, the owner keeps all', () => { const G = game({ seats: 6, t: { 9: '4', 8: '3', 7: '2', 2: '01', 15: '56' } }); E.act(G, { a: 'partner', s: 3 }); G.p[0].tickets = [{ c: 4, v: 5 }, { c: 4, v: 3 }]; G.p[3].shakes = 2; G.turn = 1; const ev = lastShake(G, 0, 1); is(pays(ev, 'leg'), [[0, 9], [1, 1], [3, 7]]); });
t('a bad ticket is not copied', () => { const G = game({ seats: 6, t: { 9: '4', 8: '3', 7: '2', 2: '01', 15: '56' } }); E.act(G, { a: 'partner', s: 3 }); G.p[0].tickets = [{ c: 2, v: 5 }]; G.turn = 1; const ev = lastShake(G, 0, 1); is(pays(ev, 'leg'), [[0, -1], [1, 1]]); });

// ---- the end of the game ----
const end = (o = {}) => { const G = game({ t: { 16: '12', 10: '3', 8: '04', 5: '56' }, ...o }); return G; };
t('through the finish: over at once, one last leg count', () => { const G = end(); G.p[1].tickets = [{ c: 2, v: 5 }]; const ev = shake(G, 1, 1); is([G.phase, G.turn, G.track[17]], ['over', null, '12']); is(ev.find(e => e.e === 'legend').why, 'finish'); is(pays(ev, 'leg'), [[0, 1], [1, 5]]); no(() => E.act(G, { a: 'shake' })); });
t('finish cards 8, 5, 3, 2, 1, 1 in the order laid; wrong ones cost 1', () => { const G = end({ seats: 8 }); G.first = [{ s: 0, c: 3 }, ...[1, 2, 3, 4, 5, 6].map(s => ({ s, c: 2 }))]; is(pays(shake(G, 1, 1), 'bet'), [[0, -1], [1, 8], [2, 5], [3, 3], [4, 2], [5, 1], [6, 1]]); });
t('the last one is the lowest of the hindmost stack', () => { const G = end(); G.last = [{ s: 1, c: 0 }, { s: 2, c: 4 }, { s: 3, c: 0 }]; is(pays(shake(G, 1, 1), 'bet'), [[1, 8], [2, -1], [3, 5]]); });
t('cards are paid one by one: a debt is forgiven before a win', () => { const G = end(); G.p[2].coins = 0; G.first = [{ s: 2, c: 3 }, { s: 2, c: 2 }]; shake(G, 1, 1); is(G.p[2].coins, 8); });
t('a waffle over the line ends it too; its riders are the last', () => { const G = game({ t: { 2: '510', 1: '4', 9: '3', 8: '2', 12: '6' } }); const ev = shake(G, 5, 2, 'dark'); is([G.phase, G.track[0]], ['over', '510']); is(ev.find(e => e.e === 'end').rank, [3, 2, 4, 0, 1]); is(ev.find(e => e.e === 'cross').way, 'backwards'); });
t('a tie is shared', () => { const G = end(); G.p.forEach((p, i) => p.coins = [4, 5, 5, 1][i]); shake(G, 1, 1); is(G.winners, [0, 1, 2]); });

t('a waffle alone over the line ends it as well', () => { const G = game({ t: { 1: '5', 4: '01234', 12: '6' } }); shake(G, 5, 1, 'dark'); is([G.phase, G.track[0]], ['over', '5']); });
t('the fifth die through the finish: the leg is counted once', () => { const G = end(); const ev = lastShake(G, 1, 1); is(ev.filter(e => e.e === 'legend').map(e => e.why), ['finish']); is(pays(ev, 'leg'), [[0, 1]]); is(ev.some(e => e.e === 'newleg'), false); });
t('finish cards stay when a leg is over', () => { const G = game(); E.act(G, { a: 'bet', on: 'last', c: 2 }); lastShake(G, 0, 1); is([G.leg, G.last, G.p[0].hand], [2, [{ s: 0, c: 2 }], [0, 1, 3, 4]]); });
t('a waffle on a napkin pays its owner too', () => { const G = game({ t: { 4: '01234', 9: '5', 12: '6' } }); G.p[3].nap = { at: 7, side: 'syrup' }; const ev = shake(G, 5, 2, 'dark'); is([pays(ev, 'napkin'), G.track[6]], [[[3, 1]], '5']); });
t('which roll is which start space', () => { for (let s = 1; s < 60; s++) { const g = { rng: s }, r3 = () => 1 + Math.floor(E.inner.rnd(g) * 3), G = E.newGame({ seats: 4, seed: s }), r = [0, 1, 2, 3, 4].map(r3); r.forEach((n, c) => is(E.inner.at(G.track, '' + c), n)); for (let i = 0; i < 4; i++) E.inner.rnd(g); // the lot of the stacks
  const w = E.inner.rnd(g) < .5 ? ['6', '5'] : ['5', '6']; w.forEach(id => is(E.inner.at(G.track, id), { 1: 16, 2: 15, 3: 14 }[r3()])); } });

// ---- exact chances: counted again by a plain, slow count of all orders and faces, written apart from odds() ----
const slow = G => { const naps = E.napkins(G), r = { first: Array(5).fill(0), second: Array(5).fill(0), last: Array(5).fill(0), land: Array(17).fill(0), end: 0 };
  const go = (T, bag, k, p) => { if (T[0] || T[17] || !k) { const q = E.rank(T); r.first[q[0]] += p; r.second[q[1]] += p; r.last[q[4]] += p; if (T[0] || T[17]) r.end += p; return; }
    for (const d of bag) for (const f of C.dice[d === 5 ? 1 : 0].faces) { const U = T.slice(), ev = []; E.inner.run(U, naps, d, d === 5 ? f[1] : f, d === 5 && f[0] === 'light', ev); const q = p / bag.length / 6, m = ev.find(e => e.e === 'move'); if (m.to > 0 && m.to < 17) r.land[m.to] += q; go(U, bag.filter(x => x !== d), k - 1, q); } };
  go(G.track, [0, 1, 2, 3, 4, 5].filter(d => !G.out.some(o => o.d === d)), 5 - G.out.length, 1); return r; };
const both = (n, G) => t('odds: ' + n, () => { const a = E.odds(G), b = slow(G); for (const k of ['first', 'second', 'last', 'land']) a[k].forEach((x, i) => near(x, b[k][i], k + i)); near(a.end, b.end, 'end'); near(a.first.reduce((x, y) => x + y), 1, 'sum'); });
{ const G = game({ t: { 1: '01', 2: '23', 3: '4', 15: '56' } }); G.out = [{ d: 0, n: 1 }, { d: 5, n: 1 }]; both('three dice to come', G); }
{ const G = game({ t: { 6: '015', 7: '23', 5: '46' } }); G.out = [{ d: 2, n: 1 }]; G.p[1].nap = { at: 9, side: 'crumbs' }; G.p[2].nap = { at: 4, side: 'syrup' }; both('four dice, waffle in the pack, two napkins', G); }
{ const G = game({ t: { 15: '013', 14: '24', 2: '56' } }); G.out = [{ d: 0, n: 1 }, { d: 1, n: 1 }]; both('near the finish, both ends', G); }
t('odds by hand: one die to come of two', () => { const G = game({ t: { 5: '0', 4: '1', 3: '234', 12: '5', 14: '6' } }); G.out = [0, 2, 3, 4].map(d => ({ d, n: 1 })); const o = E.odds(G); near(o.first[1], .5, 'Matcha'); near(o.first[0], .5, 'Blueberry'); near(o.land[5], 1 / 6, 'space 5'); near(o.land[11], 2 / 12, 'space 11'); }); // Matcha: 1, 2 or 3 all lead; waffles: no change
t('odds do not touch the game', () => { const G = game(), b = J(G); E.odds(G); is(J(G), b); });

// ---- the rivals ----
t('a seat sees no hidden colour and no seed', () => { const G = game(); E.act(G, { a: 'bet', on: 'first', c: 2 }); const V = E.view(G, 1); is([V.rng, V.first, V.p[0].hand, V.p[1].hand], [undefined, [{ s: 0, c: null }], 4, [0, 1, 2, 3, 4]]); is(E.view(G, 0).first[0].c, 2); });
for (const lv of ['easy', 'normal', 'hard']) t(lv + ': swapping what is hidden changes nothing', () => { for (let s = 1; s < 5; s++) { const G = game({ seats: 6, seed: s }), H = game({ seats: 6, seed: s + 50 }); for (const [X, c] of [[G, 1], [H, 4]]) { E.act(X, { a: 'bet', on: 'first', c }); X.turn = 2; } const a = A.choose(E.view(G, 2), lv); H.starter = G.starter; H.ev = G.ev; is(A.choose(E.view(H, 2), lv), a); is(E.legal(G).some(x => J(x) === J(a)), true); } });
t('the same seed gives the same game', () => { const play = () => { const G = E.newGame({ seats: 3, seed: 9 }); while (G.phase === 'play') E.act(G, A.choose(E.view(G, G.turn), 'easy')); return J(G); }; is(play(), play()); });
t('every event names its reason', () => { for (let s = 1; s < 40; s++) { const G = E.newGame({ seats: 6, seed: s }), g = { rng: s }; while (G.phase === 'play') { const L = E.legal(G); for (const e of E.act(G, L[Math.floor(E.inner.rnd(g) * L.length)])) if (['move', 'pay', 'waffle', 'legend'].includes(e.e) && !e.why) throw new Error(J(e)); } } });
// ---- the rule book read again, 30 Dec ----
t('a waffle booed by crumbs goes underneath, one slice back the other way', () => { const x = move({ 9: '5', 8: '1', 12: '6' }, 5, 2, false, nap(7, 'crumbs')); is(x.on, { 8: '51', 12: '6' }); is(x.ev[x.ev.length - 1].how, 'under'); });
t('a debt at the leg count is forgiven on the sum, a later napkin coin is kept', () => { const G = game({ t: { 9: '4', 8: '3', 7: '2', 2: '01', 15: '56' } }); G.p[1].coins = 0; G.p[1].tickets = [{ c: 0, v: 5 }]; lastShake(G, 0, 1); is(G.p[1].coins, 0); });

// ---- box x1: the camera ----
const cam = (o = {}) => { const G = E.newGame({ seats: o.seats || 4, seed: 1, starter: 0, photo: true, places: o.places }); G.track = track(o.t || { 3: '012', 4: '3', 6: '4', 15: '56' }); return G; };
t('boxes off: the game is move for move the base game', () => { const a = E.newGame({ seats: 6, seed: 5 }), b = E.newGame({ seats: 6, seed: 5, photo: false, places: false }); is(a, b); is(E.legal(a).some(x => x.a === 'photo' || x.a === 'place'), false); });
t('camera: only on an empty slice, no napkin there afterwards', () => { const G = cam(); G.p[1].nap = { at: 9, side: 'syrup' }; is(E.legal(G).filter(x => x.a === 'photo').map(x => x.at), [1, 2, 5, 7, 8, 10, 11, 12, 13, 14, 16]); E.act(G, { a: 'photo', at: 7 }); is(G.cam, { s: 0, at: 7 }); is(E.spots(G, 1).includes(7), false); });
t('camera: nobody else may take it, the holder may move it', () => { const G = cam(); E.act(G, { a: 'photo', at: 7 }); is(E.legal(G).some(x => x.a === 'photo'), false); G.turn = 0; is(E.legal(G).some(x => x.a === 'photo' && x.at === 7), false); E.act(G, { a: 'photo', at: 8 }); is(G.cam, { s: 0, at: 8 }); });
t('camera: 1 coin for each pancake of the group that stops there, then it goes back', () => { const G = cam(); E.act(G, { a: 'photo', at: 5 }); const ev = shake(G, 0, 2); is(pays(ev, 'photo'), [[0, 3]]); is([G.p[0].coins, G.cam], [6, null]); is(E.legal(G).some(x => x.a === 'photo'), true); });
t('camera: running past it gives nothing', () => { const G = cam(); E.act(G, { a: 'photo', at: 5 }); const ev = shake(G, 0, 3); is(pays(ev, 'photo'), []); is(G.cam, { s: 0, at: 5 }); });
t('camera: the slice a napkin pushes to counts, waffles are not counted', () => { const G = cam({ t: { 3: '05', 12: '6', 9: '4123' } }); G.cam = { s: 2, at: 6 }; G.p[1].nap = { at: 5, side: 'syrup' }; const ev = shake(G, 0, 2); is(pays(ev, 'photo'), [[2, 1]]); });
t('camera: back to the box when the leg ends', () => { const G = cam(); G.cam = { s: 2, at: 11 }; lastShake(G, 4, 1); is([G.leg, G.cam], [2, null]); });

// ---- box x2: bets on a place ----
const pl = (o = {}) => cam({ places: true, t: { 9: '4', 8: '3', 7: '2', 2: '01', 15: '56' }, ...o });   // 4, 3, 2, 1, 0 from first to last
t('place bet: a tile covers a ticket I hold, or takes the lowest of a pile', () => { const G = pl(); E.act(G, { a: 'ticket', c: 2 }); G.turn = 0; E.act(G, { a: 'place', pos: 3, c: 2, t: 0 }); is(G.p[0].tickets, [{ c: 2, v: 5, pos: 3 }]); G.turn = 0; const ev = E.act(G, { a: 'place', pos: 4, c: 1, t: -1 }); is([ev[0].v, G.p[0].tickets[1], G.under[1], G.spare], [2, { c: 1, v: 2, pos: 4 }, 1, [2, 5]]); });
t('place bet: each tile once a leg, one tile on a ticket', () => { const G = pl(); E.act(G, { a: 'place', pos: 2, c: 3, t: -1 }); is(E.legal(G).some(x => x.pos === 2), false); G.turn = 0; is(E.legal(G).some(x => x.a === 'place' && x.t === 0), false); });
t('place bet: the pile is shorter from below', () => { const G = pl(); E.act(G, { a: 'place', pos: 2, c: 3, t: -1 }); for (const v of [5, 3, 2]) { G.turn = 0; is(E.act(G, { a: 'ticket', c: 3 })[0].v, v); } no(() => E.act(G, { a: 'ticket', c: 3 })); is(E.legal(G).some(x => x.a === 'place' && x.c === 3 && x.t < 0), false); });
t('place bet: 3 on the exact place, else minus 1; all goes back', () => { const G = pl(); G.p[0].tickets = [{ c: 2, v: 5, pos: 3 }, { c: 3, v: 3, pos: 2 }, { c: 4, v: 2, pos: 5 }]; G.spare = []; const ev = lastShake(G, 0, 1); is(ev.find(e => e.why === 'leg').parts.map(q => q.n), [3, 3, -1, 1]); is([G.spare, G.under], [[2, 3, 4, 5], [0, 0, 0, 0, 0]]); });
t('place bet: a partner may copy it', () => { const G = pl({ seats: 6 }); E.act(G, { a: 'partner', s: 3 }); G.p[3].tickets = [{ c: 2, v: 2, pos: 3 }]; G.turn = 1; const ev = lastShake(G, 0, 1); is(pays(ev, 'leg'), [[0, 3], [1, 1], [3, 3]]); });
t('odds of 3rd and 4th add up', () => { const o = E.odds(pl()); for (const k of ['first', 'second', 'third', 'fourth', 'last']) near(o[k].reduce((a, b) => a + b), 1, k); });
for (const lv of ['easy', 'normal', 'hard']) t(lv + ': a whole game with both boxes uses them and ends', () => { const used = new Set(); for (let s = 1; s < 9; s++) { const G = E.newGame({ seats: 6, seed: s, photo: true, places: true }); let k = 0; while (G.phase === 'play' && ++k < 900) { const x = A.choose(E.view(G, G.turn), lv); used.add(x.a); E.act(G, x); } is(G.phase, 'over'); } if (lv === 'normal' && (!used.has('photo') || !used.has('place'))) throw new Error('not used: ' + [...used]); });
console.log(ok + ' passed, ' + bad + ' failed'); process.exit(bad ? 1 : 0);
