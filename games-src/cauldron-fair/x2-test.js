// Rules tests of box x2, the Hedge Aunts (switch aunts).   node x2-test.js     one line per test, exit 1 on a failure
const T = require('./tlib.js'); const CF = T.CF; const D = CF.DATA;
const tests = []; const test = (n, f) => tests.push([n, f]);
const eq = (a, b, m) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error((m || 'expected') + ': got ' + JSON.stringify(a) + ' want ' + JSON.stringify(b)); };
const yes = (c, m) => { if (!c) throw new Error(m || 'expected true'); };
const P = (G, s) => G.players[s], keep = (s, q, ms) => ms.find(m => m.yes === false || m.o === '' && m.t !== 'swap') || undefined;
const S = o => Object.assign({ G: 1, B: 1, R: 1, Y: 1, P: 1, K: 0, T: 1 }, o);
// a table with the box; a = the three aunts, x = other options of T.game
const X = (np, sets, a, x) => T.game(np || 2, Object.assign({ aunts: true, setObj: S(sets), auntSet: Object.assign({ s: 1, b: 1, g: 4 }, a), round: 4 }, x));
const brew = (G, s, keys, n) => { T.order(G, s, keys); T.draw(G, s, n === undefined ? keys.length : n); };
// everybody else stops, my seat stops, the evening runs with "keep" answers unless ans says otherwise
const evening = (G, ans) => { if (P(G, 0).st === 'draw' && !P(G, 0).q) T.stop(G, 0); T.stopOthers(G, 0); T.finish(G, (s, q, ms) => (ans && ans(s, q, ms)) || keep(s, q, ms)); T.inv(G); };
const key = c => c.c + c.v, has = (G, s, k) => P(G, s).bag.filter(c => key(c) === k).length;

test('switch off: no pennies, no Moonbell, no orange 6, four players at most', () => {
  const G = CF.newGame({ players: 5, seed: 1, setMode: 6 }); eq([G.np, G.aunts, P(G, 0).pen, G.supply.T1, G.supply.O6, G.sets.B], [4, undefined, undefined, undefined, undefined, 4]);
});
test('box: 151 more chips, 25 Moonbells, 20 orange 6, chip count holds', () => {
  const G = CF.newGame({ players: 5, seed: 2, aunts: true }); eq(Object.values(D.X2.supply).reduce((a, b) => a + b, 0), 151); eq([CF.supplyOf(G).T1, CF.supplyOf(G).O6, CF.supplyOf(G).O1, CF.supplyOf(G).W1], [25, 20, 32, 25]); T.inv(G);
});
test('five players: five bags of 9 chips, a white 1 for all on day 6, neighbours go round', () => {
  const G = CF.newGame({ players: 5, seed: 3, aunts: true, firstCard: 'lucky7' }); eq(G.players.map(p => p.bag.length), [9, 9, 9, 9, 9]); eq(CF.supplyOf(G).W1 >= 25, true);
  const H = X(5, { K: 0 }); brew(H, 0, ['K1']); for (const s of [1, 4]) brew(H, s, ['O1']); evening(H); eq(P(H, 0).rubies, 2, 'more moths than both neighbours');
});
test('set-up: three pennies each, one aunt of each kind', () => {
  const G = CF.newGame({ players: 3, seed: 4, aunts: true }); eq(G.players.map(p => p.pen), [{ s: 1, b: 1, g: 1 }, { s: 1, b: 1, g: 1 }, { s: 1, b: 1, g: 1 }]); yes(['s', 'b', 'g'].every(k => G.aunts[k] >= 1 && G.aunts[k] <= 4)); eq(['s', 'b', 'g'].map(k => Object.keys(D.X2.aunts[k]).length), [4, 4, 4]);
});
test('prices: sets 5 and 6, orange 3 and 22, Moonbell 8 and 10', () => {
  const pr = (c, s) => D.BOOKS[c][s].price; eq([pr('G', 5), pr('G', 6), pr('B', 5), pr('B', 6), pr('R', 5), pr('R', 6), pr('Y', 5), pr('Y', 6)], [[5, 9, 16], [4, 8, 14], [8, 15, 19], [5, 10, 18], [6, 11, 18], [7, 11, 17], [10, 14, 20], [8, 12, 18]]);
  eq([pr('P', 5), pr('P', 6), pr('K', 5), pr('K', 6), pr('T', 1), pr('T', 2)], [[9], [16], [10], [9], [8], [10]]); const G = X(); eq([CF.price(G, 'O', 1), CF.price(G, 'O', 6)], [3, 22]);
});
test('orange 6 is sold and moves 6; orange is never swapped for a bigger chip', () => {
  const G = X(); brew(G, 0, ['O6', 'O6', 'O6', 'O6']); eq(T.pot(G, 0), ['O6@6', 'O6@12', 'O6@18', 'O6@24']); eq(CF.upgrades(G, P(G, 0).pot), []); evening(G, (s, q, ms) => q.h === 'shop' && s === 0 ? null : null);
  const H = X(); brew(H, 0, ['O6', 'O6', 'O6', 'O6', 'O6']); T.stop(H, 0); T.stopOthers(H, 0); T.finish(H, (s, q, ms) => q.h === 'shop' && s === 0 ? ms.find(m => m.items.length === 1 && m.items[0] === 'O6') : keep(s, q, ms)); eq(has(H, 0, 'O6'), 6);
});
test('free mix: every colour may have its own book', () => { const G = X(2, { G: 5, B: 2, R: 6, Y: 1, P: 3, K: 6, T: 2 }); eq(['G', 'B', 'R', 'Y', 'P', 'K', 'T'].map(c => CF.effOf(G, c)), ['g5', 'b2', 'r6', 'y1', 'p3', 'k6', 't2']); });
// ---------- brewing powers ----------
test('blue 5: points equal to its number with at least that many orange chips in the pot', () => {
  const G = X(2, { B: 5 }); brew(G, 0, ['O1', 'O6', 'B2']); eq(P(G, 0).vp, 2); const H = X(2, { B: 5 }); brew(H, 0, ['O1', 'O1', 'O1', 'B4']); eq(P(H, 0).vp, 0);
});
test('blue 6: a ruby for each white 1 among the last 1, 2 or 4 chips', () => {
  const G = X(2, { B: 6 }); brew(G, 0, ['W1', 'W1', 'W2', 'W1', 'O1', 'B4']); eq(P(G, 0).rubies, 1 + 2); const H = X(2, { B: 6 }); brew(H, 0, ['W1', 'O1', 'B1']); eq(P(H, 0).rubies, 1);
});
test('red 5: moves as far as the biggest red in the pot', () => { const G = X(2, { R: 5 }); brew(G, 0, ['R1', 'R4', 'R1', 'R2']); eq(T.pot(G, 0), ['R1@1', 'R4@5', 'R1@9', 'R2@13']); });
test('red 6: one more chip is laid aside and placed later in the brew, with its power', () => {
  const G = X(2, { R: 6, B: 3 }); brew(G, 0, ['R1', 'B4', 'O1', 'O1'], 1); eq(P(G, 0).aside.map(key), ['B4']); T.draw(G, 0); T.ok(G, 0, { t: 'aside', i: P(G, 0).aside[0].i }); eq(T.pot(G, 0), ['R1@1', 'O1@2', 'B4@6']); T.inv(G);
});
test('red 6: a chip still aside must be placed after the stop; a white one can explode the pot then', () => {
  const G = X(2, { R: 6 }); brew(G, 0, ['W3', 'W3', 'R1', 'W3', 'O1'], 3); T.stop(G, 0); eq(P(G, 0).q.h, 'asidep'); eq(CF.moves(G, 0).length, 1); T.answer(G, 0, { t: 'asidep' }); eq([P(G, 0).boom, P(G, 0).st, P(G, 0).pot.length], [true, 'done', 4]);
});
test('red 6: also placed after an explosion', () => { const G = X(2, { R: 6 }, { s: 2 }); brew(G, 0, ['R1', 'O6', 'W3', 'W3', 'W3'], 1); T.draw(G, 0, 3); yes(P(G, 0).boom); T.answer(G, 0, { t: 'asidep' }); eq(T.pot(G, 0).pop(), 'O6@16'); eq(P(G, 0).st, 'done'); });
test('yellow 5: moves its number plus the number of a borrowed chip, which goes back', () => { const G = X(2, { Y: 5 }); brew(G, 0, ['Y2', 'R4', 'O1'], 1); eq(T.pot(G, 0), ['Y2@6']); eq(P(G, 0).bag.length, 2); const H = X(2, { Y: 5 }); brew(H, 0, ['Y1', 'T1', 'O1'], 1); eq(T.pot(H, 0), ['Y1@2']); });
test('yellow 6: exactly 1 ruby for 3 more spaces, or none', () => {
  const G = X(2, { Y: 6 }); brew(G, 0, ['Y1', 'O1'], 1); T.answer(G, 0, { yes: true }); eq([T.pot(G, 0), P(G, 0).rubies, P(G, 0).q], [['Y1@4'], 0, null]); T.draw(G, 0); eq(T.pot(G, 0)[1], 'O1@5');
  const H = X(2, { Y: 6 }, {}, { rubies: 0 }); brew(H, 0, ['Y1', 'O1'], 1); eq(P(H, 0).q, null);
});
test('Moonbell 1: rat stone spaces plus 1, at most 4', () => { const G = X(); P(G, 0).droplet = 2; P(G, 0).rat = 4; brew(G, 0, ['T1']); eq(T.pot(G, 0), ['T1@7']); const H = X(); P(H, 0).rat = 6; brew(H, 0, ['T1']); eq(T.pot(H, 0), ['T1@10']); const I = X(); brew(I, 0, ['T1']); eq(T.pot(I, 0), ['T1@1']); });
test('Moonbell 2: number and power of the last coloured chip; white is skipped; none yet: 1', () => {
  const G = X(2, { T: 2, B: 4 }); brew(G, 0, ['T1', 'B4', 'W1', 'T1', 'T1']); eq(T.pot(G, 0), ['T1@1', 'B4@5', 'W1@6', 'T1@10', 'T1@14']);
  const H = X(2, { T: 2, G: 1 }); brew(H, 0, ['G1', 'O1', 'G1', 'T1']); evening(H); eq(P(H, 0).rubies >= 3, true, 'the bell counts as a green chip in the evening');
});
// ---------- bowl ----------
test('bowl: chips after a full pot go into the bowl, no power, half their sum in points; white still explodes', () => {
  const full = ['O6', 'O6', 'O6', 'O6', 'O6', 'O6', 'O6', 'O6', 'O6']; const G = X(2, { B: 3 }); brew(G, 0, full.concat(['B4', 'R1'])); eq(P(G, 0).pot.filter(c => c.o).map(key), ['B4', 'R1']); eq(P(G, 0).rubies, 1); eq(CF.spaceOf(P(G, 0)), D.SPOON);
  T.dieOff(); evening(G); eq(P(G, 0).vp, 15 + 2); const H = X(2, {}, { s: 2 }); brew(H, 0, full.concat(['W3', 'W3', 'W3'])); yes(P(H, 0).boom);
});
test('bowl: a power for the next chip is lost when its chip fills the pot', () => { const G = X(2, { Y: 2 }); P(G, 0).droplet = 50; brew(G, 0, ['Y4', 'O1']); eq(P(G, 0).pot[1].o, 1); eq(P(G, 0).f.dbl, false); });
test('bowl: a cover from before the last space goes on, chip by chip, over chips in the bowl', () => {
  const G = X(2, { B: 2 }, { s: 3 }); P(G, 0).droplet = 47; brew(G, 0, ['B4', 'O1', 'W3', 'W3', 'W3', 'O1'], 5); yes(P(G, 0).pot.filter(c => c.o).length >= 3 && P(G, 0).boom && P(G, 0).prot, 'exploded on the fourth covered chip');
});
test('bowl: Peek and Pick and a red chip from beside the pot go into the bowl of a full pot, without exploding it', () => {
  const G = X(2, {}, {}, { card: 'peek' }); P(G, 0).droplet = 51; brew(G, 0, ['O1', 'W3', 'W3', 'W3', 'O1'], 3); T.stop(G, 0); T.answer(G, 0, { t: 'peek', idx: P(G, 0).hold.findIndex(c => c.c === 'W') }); eq([P(G, 0).pot.map(c => c.o || 0), P(G, 0).boom, CF.bowlSum(P(G, 0))], [[0, 1, 1, 1], false, 9]);
  const H = X(2, { R: 2 }); P(H, 0).droplet = 50; brew(H, 0, ['R4', 'O6']); T.stop(H, 0); T.answer(H, 0, { t: 'side', o: 'place' }); eq([T.pot(H, 0), CF.bowlSum(P(H, 0))], [['O6@52', 'R4@52'], 4]);
});
test('green 5: a chip in the bowl is not in the pot, it cannot start the next day', () => { const G = X(2, { G: 5 }); P(G, 0).droplet = 51; brew(G, 0, ['G4', 'R2']); let o = null; evening(G, (s, q, ms) => { if (q.h === 'g5') { o = ms.map(m => m.o); return ms[0]; } }); eq(o, ['', 'G4']); });
test('bronze 4: exploded and the points taken, the coins of the rubies alone may still be spent', () => {
  for (const o of ['vp', 'buy']) { const G = X(2, {}, { s: 3, b: 4 }, { rubies: 4 }); brew(G, 0, ['O6', 'W3', 'W3', 'W3']); yes(P(G, 0).boom); const c = []; let v = 0; evening(G, (s, q, ms) => { if (s) return; if (q.h === 'de') { v = o === 'vp' ? q.d.vp : 0; return ms.find(m => m.o === o); } if (q.h === 'coins') return ms.find(m => m.yes); if (q.h === 'shop') { c.push(q.d.coins); return ms.find(m => m.items.join() === 'O1'); } }); eq([c, P(G, 0).vp, P(G, 0).rubies], [[(o === 'buy' ? D.COINS[16] : 0) + 10], v, 5], o); }
});
// ---------- silver ----------
test('silver 1: after an explosion with a full flask the white chip goes back and the brew goes on', () => {
  const G = X(2, {}, { s: 1 }); brew(G, 0, ['W3', 'W3', 'W3', 'O1'], 3); eq(P(G, 0).q.h, 's1'); T.answer(G, 0, { yes: true }); eq([P(G, 0).boom, P(G, 0).flask, P(G, 0).pen.s, P(G, 0).pot.length, P(G, 0).st], [false, false, 0, 2, 'draw']); T.draw(G, 0); T.inv(G);
  const H = X(2, {}, { s: 1 }); P(H, 0).flask = false; brew(H, 0, ['W3', 'W3', 'W3']); eq([P(H, 0).q, P(H, 0).st], [null, 'done'], 'an empty flask: no help'); const I = X(2, {}, { s: 1 }); brew(I, 0, ['W3', 'W3', 'W3']); T.answer(I, 0, { yes: false }); eq([P(I, 0).boom, P(I, 0).pen.s, P(I, 0).st], [true, 1, 'done']);
});
test('silver 2: draw 6, place any in any order with their powers, the rest go back', () => {
  const G = X(2, { B: 3 }, { s: 2 }); T.order(G, 0, ['O1', 'W3', 'G4', 'B1', 'W1', 'R1', 'O1', 'O1']); T.ok(G, 0, { t: 'aunt' }); eq([P(G, 0).six.length, P(G, 0).q.h, P(G, 0).pen.s], [6, 'six', 0]); const pick = k => T.ok(G, 0, { t: 'six', i: P(G, 0).six.find(c => key(c) === k).i });
  pick('G4'); pick('B1'); eq(T.pot(G, 0), ['G4@4', 'B1@5']); eq(P(G, 0).rubies, 2, 'blue on a ruby space'); T.ok(G, 0, { t: 'six', i: -1 }); eq([P(G, 0).six.length, P(G, 0).bag.length], [0, 6]); T.inv(G);
});
test('silver 2: an explosion ends it and the rest go back', () => { const G = X(2, {}, { s: 2 }); brew(G, 0, ['W3', 'W3', 'W3', 'O1', 'O1'], 2); T.ok(G, 0, { t: 'aunt' }); T.ok(G, 0, { t: 'six', i: P(G, 0).six.find(c => key(c) === 'W3').i }); eq([P(G, 0).boom, P(G, 0).six.length, P(G, 0).bag.length], [true, 0, 2]); T.inv(G); });
test('silver 3: one or both of the last two white chips go back, gaps stay, not after an explosion', () => {
  const G = X(2, {}, { s: 3 }); brew(G, 0, ['W3', 'W1', 'O1', 'W2', 'O1', 'O1'], 5); T.ok(G, 0, { t: 'aunt', w: 'both' }); eq(T.pot(G, 0), ['W3@3', 'O1@5', 'O1@8']); yes(T.bad(G, 0, { t: 'aunt', w: 'last' }), 'the penny is spent'); T.inv(G);
  const H = X(2, {}, { s: 3 }); brew(H, 0, ['W1', 'W2', 'O1', 'O1'], 3); T.ok(H, 0, { t: 'aunt', w: 'prev' }); eq(T.pot(H, 0), ['W2@3', 'O1@4']); const I = X(2, {}, { s: 3 }); brew(I, 0, ['W3', 'W3', 'W3']); yes(T.bad(I, 0, { t: 'aunt', w: 'last' }));
});
test('silver 4: an exploded pot still gets the die, points and shopping', () => {
  const G = X(2, {}, { s: 4 }); brew(G, 0, ['G4', 'G4', 'W3', 'W3', 'W3']); T.stopOthers(G, 0); eq(P(G, 0).q.h, 's4'); let shop = 0; T.finish(G, (s, q, ms) => { if (q.h === 's4') return ms.find(m => m.yes); if (q.h === 'shop' && s === 0) shop++; if (q.h === 'de') throw new Error('no choice'); return keep(s, q, ms); });
  eq([P(G, 0).vp, shop, G.hist.find(h => h.seat === 0).die.length], [D.VP[18], 1, 1]);
});
// ---------- bronze ----------
test('bronze 1: the last two chips, or one chip anywhere, one size up; the pot does not move', () => {
  const G = X(2, {}, { b: 1 }); brew(G, 0, ['R2', 'O1', 'G1', 'B2']); let o = null; T.stop(G, 0); T.stopOthers(G, 0); T.finish(G, (s, q, ms) => { if (q.h === 'polish' && s === 0) { o = ms.map(m => m.o); return ms.find(m => m.o === 'both'); } return keep(s, q, ms); });
  eq(o, ['', 'both', 'R2', 'G1', 'B2']); eq([has(G, 0, 'G2'), has(G, 0, 'B4'), has(G, 0, 'G1'), has(G, 0, 'R2'), P(G, 0).pen.b], [1, 1, 0, 1, 0]); T.inv(G);
});
test('bronze 1: also after an explosion with points chosen', () => { const G = X(2, {}, { b: 1, s: 2 }); brew(G, 0, ['G1', 'O6', 'W3', 'W3', 'W3']); T.stopOthers(G, 0); let n = 0; T.finish(G, (s, q, ms) => { if (q.h === 'de') return ms.find(m => m.o === 'vp'); if (q.h === 'polish') { n++; return ms.find(m => m.o === 'G1'); } return keep(s, q, ms); }); eq([n, has(G, 0, 'G2')], [1, 1]); });
test('bronze 2: double coins; on the last day double points for coins', () => {
  const G = X(2, {}, { b: 2 }); brew(G, 0, ['O6', 'O6']); T.stop(G, 0); T.stopOthers(G, 0); let c = 0; T.finish(G, (s, q, ms) => { if (q.h === 'coins' && s === 0) return ms.find(m => m.yes); if (q.h === 'shop' && s === 0) c = q.d.coins; return keep(s, q, ms); }); eq(c, 26);
  const H = X(2, {}, { b: 2 }, { round: 9 }); T.order(H, 0, ['O6', 'O6']); T.order(H, 1, ['O1']); T.run9(H, [2, 1]); T.finish(H, (s, q, ms) => q.h === 'coins' && s === 0 ? ms.find(m => m.yes) : keep(s, q, ms)); eq(P(H, 0).vp, 2 + 5 + 4 + (P(H, 0).endVp || 0), 'points, 26 coins, two unspent pennies');
});
test('bronze 3: one of the chips just bought once more, free', () => { const G = X(2, {}, { b: 3 }); brew(G, 0, ['O6', 'O6']); T.stop(G, 0); T.stopOthers(G, 0); T.finish(G, (s, q, ms) => s === 0 && q.h === 'shop' ? ms.find(m => m.items.join() === 'O1,G1' || m.items.join() === 'G1,O1') : s === 0 && q.h === 'again' ? ms.find(m => m.o === 'G1') : keep(s, q, ms)); eq([has(G, 0, 'G1'), has(G, 0, 'O1')], [2, 2], 'one O1 is from the die'); T.inv(G); });
test('bronze 4: 2 more coins for each ruby, the rubies stay', () => { const G = X(2, {}, { b: 4 }, { rubies: 3 }); brew(G, 0, ['O6']); T.stop(G, 0); T.stopOthers(G, 0); let c = 0; T.finish(G, (s, q, ms) => { if (q.h === 'coins' && s === 0) return ms.find(m => m.yes); if (q.h === 'shop' && s === 0) c = q.d.coins; return keep(s, q, ms); }); eq([c, P(G, 0).rubies], [7 + 6, 3]); });
// ---------- gold ----------
test('gold 1: points for colours in the pot: 1 to 4 = 3, then 4, 7, 10, 14', () => {
  const G = X(2, {}, { g: 1 }); const at = ks => { T.order(G, 0, []); P(G, 0).pot = ks.map(k => ({ c: k[0], v: 1 })); const n = CF.goldPts(G, P(G, 0)); P(G, 0).pot = []; return n; };
  eq([at(['W1']), at(['O1', 'O1']), at(['O1', 'G1', 'B1', 'R1']), at(['O1', 'G1', 'B1', 'R1', 'Y1']), at(['O1', 'G1', 'B1', 'R1', 'Y1', 'P1']), at(['O1', 'G1', 'B1', 'R1', 'Y1', 'P1', 'K1']), at(['O1', 'G1', 'B1', 'R1', 'Y1', 'P1', 'K1', 'T1'])], [0, 3, 3, 4, 7, 10, 14]);
});
test('gold 1 and 2 also after an explosion with shopping chosen', () => { const G = X(2, {}, { g: 1, s: 2 }); brew(G, 0, ['O6', 'W3', 'W3', 'W3']); T.stopOthers(G, 0); T.finish(G, (s, q, ms) => q.h === 'de' ? ms.find(m => m.o === 'buy') : q.h === 'gold' && s === 0 ? ms.find(m => m.yes) : keep(s, q, ms)); eq([P(G, 0).vp, P(G, 0).pen.g], [3, 0]); });
test('gold 2: 2 points for each coloured 2, 4, 6, purple and Moonbell left in the bag', () => { const G = X(2, {}, { g: 2 }); T.order(G, 0, ['O1', 'O6', 'G2', 'B4', 'P1', 'T1', 'W3', 'K1', 'R1']); T.draw(G, 0); eq(CF.goldPts(G, P(G, 0)), 10); });
test('gold 3: as many rubies as the points of the space, instead of the ruby and of the extra ruby card', () => { const G = X(2, {}, { g: 3 }, { card: 'spark' }); brew(G, 0, ['O6', 'O6', 'O6', 'O1']); eq(D.RUBY[20], 1); evening(G, (s, q, ms) => q.h === 'gold' ? ms.find(m => m.yes) : q.h === 'ruby' ? ms.find(m => !m.drop && !m.flask) : null); eq(P(G, 0).rubies, 1 + D.VP[20]); });
test('gold 4: this evening a droplet step and the flask cost 1 ruby each', () => { const G = X(2, {}, { g: 4 }, { rubies: 3 }); P(G, 0).flask = false; brew(G, 0, ['O1']); evening(G, (s, q, ms) => s === 0 && q.h === 'gold' ? ms.find(m => m.yes) : s === 0 && q.h === 'ruby' ? ms.find(m => m.drop === 2 && m.flask) : null); eq([P(G, 0).rubies, P(G, 0).droplet, P(G, 0).flask], [0, 2, true]); });
test('an unspent penny is 2 points at the end; more than one penny may be spent on one day', () => {
  const G = X(2, {}, {}, { round: 9 }); T.order(G, 0, ['O1']); T.order(G, 1, ['O1']); T.run9(G, [1, 1]); T.finish(G, keep); eq(G.phase, 'over'); eq(P(G, 0).penVp, 6);
  const H = X(2, {}, { s: 3, b: 2, g: 1 }); brew(H, 0, ['W1', 'O6', 'O1'], 2); T.ok(H, 0, { t: 'aunt', w: 'last' }); evening(H, (s, q, ms) => s === 0 ? ms.find(m => m.yes) : null); eq(P(H, 0).pen, { s: 0, b: 0, g: 0 });
});
// ---------- evening powers ----------
test('green 5: a chip not bigger than the last green starts the next day in the pot, with its power', () => {
  const G = X(2, { G: 5, B: 3 }); brew(G, 0, ['B2', 'O6', 'G2']); G.force = 'lucky7'; let o = null; evening(G, (s, q, ms) => { if (q.h === 'g5') { o = ms.map(m => m.o); return ms.find(m => m.o === 'B2'); } }); eq(o, ['', 'B2', 'G2']); eq([G.round, T.pot(G, 0)], [5, ['B2@' + (CF.startPos(P(G, 0)) + 2)]]); T.inv(G);
});
test('green 6: the bonus die once for each green among the last two', () => { const G = X(2, { G: 6 }); brew(G, 0, ['O1', 'G1', 'G1']); evening(G); eq(G.hist.find(h => h.seat === 0).die.length, 1 + 2); });
test('purple 5: shop for the points under the purple chips, apart from the normal shop; last day 5 to 1', () => {
  const G = X(2, { P: 5 }); brew(G, 0, ['O6', 'O6', 'O6', 'P1', 'P1']); const c = []; evening(G, (s, q) => { if (s === 0 && q.h === 'shop') c.push(q.d.coins); }); eq(c, [D.VP[19] + D.VP[20], D.COINS[21]]);
});
test('purple 6: each purple scores the number on the next chip', () => { const G = X(2, { P: 6 }); brew(G, 0, ['P1', 'R4', 'P1', 'P1']); evening(G); eq(P(G, 0).vp, D.VP[8] + 4 + 1); });
test('black 5: a bought black chip goes left and moves my droplet; rubies for the moths next door and for my own last ones', () => {
  const G = X(3, { K: 5 }); brew(G, 0, ['O6', 'K1']); brew(G, 1, ['K1', 'K1', 'O1']); T.stop(G, 0); T.stop(G, 1); T.stopOthers(G, 0); const b1 = has(G, 1, 'K1'); T.finish(G, (s, q, ms) => s === 0 && q.h === 'shop' ? (ms.find(m => m.items.join() === 'K1') || undefined) : keep(s, q, ms));
  eq([P(G, 0).rubies, P(G, 1).rubies], [1 + 2 + 1, 1 + 1]); T.inv(G); const H = X(3, { K: 5 }); brew(H, 0, ['O6', 'O6']); evening(H, (s, q, ms) => s === 0 && q.h === 'shop' ? ms.find(m => m.items.join() === 'K1') : null); eq([has(H, 0, 'K1'), has(H, 1, 'K1'), P(H, 0).droplet], [0, 1, 1]);
});
test('black 5: a black chip from a fortune card also goes left, once', () => { const G = X(3, { K: 5 }); G.force = 'pick'; CF._.startRound(G); T.answer(G, 0, { o: 'K1' }); eq([P(G, 0).q, has(G, 0, 'K1'), has(G, 1, 'K1'), P(G, 0).droplet], [null, 0, 1, 1]); T.inv(G); });
test('black 6: furthest black chip a droplet step, second a ruby, ties all, one maker can get both', () => {
  const G = X(3, { K: 6 }); brew(G, 0, ['K1', 'K1']); brew(G, 1, ['K1']); T.stop(G, 1); evening(G); eq([P(G, 0).droplet, P(G, 0).rubies, P(G, 1).droplet, P(G, 1).rubies], [1, 2, 0, 2]);
});
test('test tubes and aunts together: a step from a black chip may go to the tubes', () => { const G = X(2, { K: 6 }); G.opts.tubes = true; brew(G, 0, ['K1']); T.stop(G, 0); T.stopOthers(G, 0); let t = 0; T.finish(G, (s, q, ms) => { if (q.h === 'tube' && s === 0) { t++; return ms.find(m => m.k === 1); } return keep(s, q, ms); }); eq([t, P(G, 0).tube], [1, 1]); });
test('hidden: others see how many chips of Aunt Rummage I hold, not which', () => { const G = X(2, {}, { s: 2 }); T.order(G, 0, ['O1', 'O1', 'G1', 'O1', 'O1', 'O1', 'O1']); T.ok(G, 0, { t: 'aunt' }); const v = require('./src/netstrip.js'); global.CF = CF; const w = v(G, 1); eq(w.players[0].six, [0, 0, 0, 0, 0, 0]); eq(w.aunts, G.aunts); eq(v(G, 0).players[0].six.length, 6); });

let bad = 0; for (const [n, f] of tests) { try { f(); console.log('PASS ' + n); } catch (e) { bad++; console.log('FAIL ' + n + '\n     ' + e.message); } }
console.log('\n' + (tests.length - bad) + ' passed, ' + bad + ' failed (' + tests.length + ' tests)'); process.exit(bad ? 1 : 0);
