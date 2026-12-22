// The published turn, step by step: one block per step, in the order of the rule book. Run: node turn-test.js
const fs = require('fs'), vm = require('vm'), path = require('path'), X = vm.createContext({ console, Math, Date, JSON });
['data', 'track', 'engine', 'ai'].forEach(f => vm.runInContext(fs.readFileSync(path.join(__dirname, 'src', f + '.js'), 'utf8'), X, { filename: f }));
const J = JSON.stringify; let n = 0, bad = 0; const T = (name, got, want) => { n++; if (J(got) !== J(want)) { bad++; console.log(`FAIL ${name}: expected ${J(want)} got ${J(got)}`); } }, cnt = (a, x) => a.filter(y => y === x).length;
/* car 0 is mine; corners of the first circuit: 12 (limit 7), 33 (3), 49 (3), 57 (2) */
function at(o) {
  const G = X.newGame({ track: 'canyon', n: o.cars || 3, humans: 1, seed: 5 }), c = G.cars[0]; G.cars.forEach((k, i) => { k.pos = (o.others || [])[i - 1] ?? 60 + i; k.spot = 0; });
  Object.assign(c, { pos: 0, gear: 1, eng: 6, hand: ['1', '2', '3', '4', '1', '2', 'H'], deck: Array(12).fill('1'), disc: [] }, o.me); G.adr = o.last ? [0] : []; return { G, c };
}
const go = (q, gear, cards) => { q.c.plan = { gear, cards, boost: false }; q.G.phase = 'resolve'; q.G.order = [0]; q.G.ri = 0; q.ev = X.resolveNext(q.G); return q; }, ids = q => (q.G.pend && q.G.pend.opts || []).map(y => y.id), kinds = ev => ev.map(e => e.t);
let q;
/* 1 gear */
q = at({ me: { gear: 2 } }); T('1 gear: 1 to 4, one step free, two steps 1 heat', X.gearOpts(q.c), [{ g: 1, cost: 0 }, { g: 2, cost: 0 }, { g: 3, cost: 0 }, { g: 4, cost: 1 }]);
q = go(at({ me: { gear: 1 } }), 3, ['1', '1', '1']); T('1 gear: the heat goes from the engine to the discard', [q.c.gear, q.c.eng, cnt(q.c.disc, 'H')], [3, 5, 1]);
/* 2 cards */
q = at({}); q.G.phase = 'plan'; T('2 cards: as many as the gear, never heat', [X.planError(q.c, { gear: 2, idx: [0] }), X.planError(q.c, { gear: 2, idx: [0, 6] }), X.planError(q.c, { gear: 2, idx: [0, 1] })], ['count', 'card', '']);
q = go(at({ me: { gear: 1, hand: ['H', 'H', 'H', 'H', 'H', 'H'] } }), 3, ['4']); T('2 cards: too few: the two gears are still paid, no move, gear 1, hand back to 7', [q.c.pos, q.c.gear, q.c.eng, q.c.hand.length, kinds(q.ev)], [0, 1, 5, 7, ['shift', 'stall', 'done']]);
{ const G = X.newGame({ track: 'canyon', n: 4, humans: 1, seed: 8 }); X.commitRivals(G); T('2 cards: everybody has chosen before the first car moves', [G.cars.slice(1).every(c => c.plan), G.cars.every(c => c.pos < 0)], [true, true]); X.submitPlan(G, 0, { gear: 1, idx: [G.cars[0].hand.findIndex(x => x !== 'H')] }); X.startResolve(G); T('2 cards: then car by car from the front', G.order, X.racing(G)); }
/* 3 reveal and move */
q = go(at({ me: { deck: ['3', 'u:five', 'H'] } }), 2, ['4', 'X']); T('3 reveal: a stress card flips to the next 1 to 4; the car has moved before any reaction', [q.c.pos, q.c.disc, q.G.pend.t], [7, ['H', 'u:five'], 'react']);
q = go(at({ others: [4, 4] }), 1, ['4']); T('3 move: a full space: the first free one behind it, the speed stays 4', [q.c.pos, q.c.pl2.speed], [3, 4]);
/* 4 help for the last car */
q = go(at({ last: true, me: { hand: ['H', 'H'] } }), 3, ['1', '1', '1']); T('4 last car: 1 further and 1 cooling, also in gear 3', ids(q).filter(x => /adr/.test(x)).sort(), ['adr', 'adrcool']); X.fullDo(q.G, 'adr'); T('4 last car: the space counts as speed', [q.c.pos, q.c.pl2.speed], [4, 4]);
{ const who = k => { const G = X.newGame({ track: 'canyon', n: k, humans: 0, seed: 2 }); G.cars.forEach((c, i) => { c.pos = 40 - i * 2; }); return X.adrenalineFor(G); }; T('4 last car: one of 4, two of 5', [who(4), who(5)], [[3], [3, 4]]); }
/* 5 reactions */
q = go(at({ me: { hand: ['H', 'H', 'H', 'H'], eng: 0 } }), 1, ['2']); T('5 react: gear 1 cools 3; no boost without heat, cooling first makes it possible', [q.G.pend.opts.find(y => y.id === 'cool').n, X.fullDo(q.G, 'cool').length, q.c.eng, ids(q).includes('boost')], [3, 1, 3, true]);
X.fullDo(q.G, 'boost'); T('5 react: boost costs 1 heat, moves on', [q.c.eng, q.c.pos], [2, 3]); T('5 react: no second boost', ids(q).includes('boost'), false);
q = go(at({ me: { hand: ['H', 'H'] } }), 2, ['1', '1']); T('5 react: gear 2 cools 1', q.G.pend.opts.find(y => y.id === 'cool').n, 1); q = go(at({ me: { hand: ['H'] } }), 3, ['1', '1', '1']); T('5 react: gear 3 cools nothing', ids(q).includes('cool'), false);
q = go(at({ me: { pos: 32, hand: [] } }), 1, ['3']); q.ev = X.fullDo(q.G, 'boost'); T('5 react: the boost counts as speed: 3 + 1 in a 3 corner', q.ev.find(e => e.t === 'corner').cost, 1);
/* 6 slipstream */
const end = q => { while (q.G.pend && q.G.pend.t === 'react') q.ev = X.fullDo(q.G, 'end'); return q; };
q = end(go(at({ others: [5, 30] }), 1, ['4'])); T('6 slipstream: right behind a car, after the reactions, 2 spaces', [q.G.pend.t, q.G.pend.opts], ['slip', [{ n: 2, L: 6 }]]); q = end(go(at({ others: [4, 30] }), 1, ['4'])); T('6 slipstream: beside a car', q.G.pend.t, 'slip'); q = end(go(at({ others: [6, 30] }), 1, ['4'])); T('6 slipstream: not with a gap', q.G.pend.t, 'disc');
q = end(go(at({ others: [33, 60], me: { pos: 28 } }), 1, ['4'])); q.ev = X.fullSlip(q.G, 2); T('6 slipstream: a corner crossed by it counts, at the speed without it', [q.c.pos, q.ev.find(e => e.t === 'corner')], [34, { t: 'corner', car: 0, idx: 33, limit: 3, speed: 4, cost: 1, p: 33 }]);
q = end(go(at({ others: [137, 60], me: { pos: 133 } }), 1, ['3'])); T('6 slipstream: never over the finish line', q.G.pend.t, 'disc');
/* 7 corners */
q = end(go(at({ me: { pos: 48, gear: 3 } }), 3, ['4', '4', '1'])); T('7 corners: each one paid by itself: 9 in a 3 and a 2 is 6 + 7: the first is paid, the second is a spin', [kinds(q.ev).filter(t => t === 'corner' || t === 'spin'), q.c.pos, q.c.eng, q.c.gear, cnt(q.c.hand, 'X')], [['corner', 'spin'], 56, 0, 1, 2]);
q = end(go(at({ me: { pos: 32, eng: 1 } }), 1, ['4'])); T('7 corners: exactly enough heat is enough', [q.c.pos, q.c.eng], [36, 0]);
q = end(go(at({ me: { pos: 32, eng: 0, gear: 2 } }), 2, ['4', '1'])); T('7 corners: a spin in gear 2 is 1 stress, straight to the hand', [q.c.pos, q.c.gear, cnt(q.c.hand, 'X')], [32, 1, 1]);
/* 8 discard, 9 refill */
q = end(go(at({ me: { hand: ['1', '4', 'H', 'X'] } }), 1, ['2'])); T('8 discard: comes after the corners; never heat or stress', [q.G.pend.t, X.discardChoice(q.G, 0, [2]), X.discardChoice(q.G, 0, [3])], ['disc', 'card', 'card']);
X.discardChoice(q.G, 0, [1]); T('9 refill: thrown and played cards on the discard, hand back to 7', [q.c.disc.slice().sort(), q.c.hand.length, q.c.hand.slice(0, 3)], [['2', '4'], 7, ['1', 'H', 'X']]);
q = end(go(at({ me: { hand: ['1'], deck: ['1'], disc: ['3', '3', '3', '3', '3', '3'] } }), 1, ['2'])); X.discardChoice(q.G, 0, []); T('9 refill: an empty deck: the discard is shuffled and drawn on', [q.c.hand.length, q.c.deck.length + q.c.disc.length], [7, 2]);
console.log(bad ? `FAIL turn-test: ${bad} of ${n}` : `PASS turn-test: ${n} checks, steps 1 to 9`); process.exit(bad ? 1 : 0);
