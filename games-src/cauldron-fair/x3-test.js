// Rules tests of box x3, the Night Distillers (switch still).   node x3-test.js     one line per test, exit 1 on a failure
const T = require('./tlib.js'); const CF = T.CF; const D = CF.DATA;
const tests = []; const test = (n, f) => tests.push([n, f]);
const eq = (a, b, m) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error((m || 'expected') + ': got ' + JSON.stringify(a) + ' want ' + JSON.stringify(b)); };
const yes = (c, m) => { if (!c) throw new Error(m || 'expected true'); };
const P = (G, s) => G.players[s], key = c => c.c + c.v, has = (G, s, k) => P(G, s).bag.filter(c => key(c) === k).length;
const S = o => Object.assign({ G: 1, B: 1, R: 1, Y: 1, P: 1, K: 0, T: 3 }, o);
// a table with the box: pat = my patient, x = other options of T.game
const X = (np, pat, sets, x) => T.game(np || 2, Object.assign({ still: true, setObj: S(sets), pats: [pat || 'thread'], round: 4 }, x));
const brew = (G, s, keys, n) => { T.order(G, s, keys); T.draw(G, s, n === undefined ? keys.length : n); };
const stopAll = G => { if (P(G, 0).st === 'draw' && !P(G, 0).q) T.stop(G, 0); T.stopOthers(G, 0); };
const keep = (s, q, ms) => q.h === 'ess' ? ms[0] : ms.find(m => m.yes === false || m.o === '' || (m.items && !m.items.length) || (m.t === 'ruby' && !m.drop && !m.flask));
const evening = (G, ans) => { stopAll(G); T.finish(G, (s, q, ms) => (ans && ans(s, q, ms)) || keep(s, q, ms)); T.inv(G); };
const glass = (id, n) => CF.PAT[id].glass[n];

test('set-up: 3 of 8 patients, everybody picks one, the same one is allowed, then day 1 starts', () => {
  const G = CF.newGame({ players: 3, seed: 5, still: true }); eq([G.patients.length, new Set(G.patients).size, D.X3.patients.length, G.fcard, CF.pending(G)], [3, 3, 8, null, [0, 1, 2]]); eq(CF.moves(G, 0).map(m => m.o), G.patients);
  for (const s of [0, 1, 2]) T.ok(G, s, { t: 'patient', o: G.patients[0] }); eq(G.players.map(p => p.pat), [G.patients[0], G.patients[0], G.patients[0]]); yes(!!G.fcard); T.inv(G);
});
test('switch off: nothing of the box is there', () => { const G = CF.newGame({ players: 2, seed: 5 }); eq([G.patients, P(G, 0).pat, G.supply.T1, G.fdeck.length + G.fdisc.length], [undefined, undefined, undefined, 24]); });
test('box: 30 Moonbells, sold at the page price, with the first box 55', () => { const G = X(); eq([CF.supplyOf(G).T1, CF.price(G, 'T', 1), CF.shopColors(G).includes('T')], [30, 11, true]); eq([3, 4, 5, 6].map(i => D.BOOKS.T[i].price[0]), [11, 16, 10, 12]); eq(CF.supplyOf(T.game(5, { aunts: true, still: true })).T1, 55); });
test('fortune deck: the readable new cards join, the penny card only with the aunts', () => { const n = o => CF.cardsOf(CF.newGame(Object.assign({ players: 2, seed: 1 }, o))).length; eq([n({}), n({ still: true }), n({ still: true, aunts: true }), n({ aunts: true })], [24, 26, 27, 24]); });
test('Moonbell pages: any page with any set', () => { const G = CF.newGame({ players: 2, seed: 1, still: true, setMode: 2, sets: S({ T: 6, G: 2 }) }); eq([CF.effOf(G, 'T'), CF.effOf(G, 'G')], ['t6', 'g2']); for (let s = 0; s < 30; s++) { const t = CF.newGame({ players: 2, seed: s, still: true }).sets.T; yes(t >= 3 && t <= 6); } });
// ---------- the essence phase ----------
test('essence: one space for each colour in the pot, white not counted', () => { const G = X(2, 'thread', { B: 3 }); brew(G, 0, ['R1', 'R1', 'O1', 'B1', 'W2']); eq(CF.essenceOf(G, P(G, 0)), 3); });
test('essence: whites exactly 7 one more, each exploded neighbour one more', () => {
  const G = X(3); brew(G, 0, ['O1', 'W3', 'W3', 'W1']); eq(CF.essenceOf(G, P(G, 0)), 2); P(G, 1).boom = true; eq(CF.essenceOf(G, P(G, 0)), 3); P(G, 2).boom = true; eq(CF.essenceOf(G, P(G, 0)), 4);
  const H = X(2); brew(H, 0, ['O1']); P(H, 1).boom = true; eq(CF.essenceOf(H, P(H, 0)), 2, 'two makers: at most one');
});
test('essence: also for an exploded pot; the marker starts from 0 every day', () => { const G = X(2, 'kite'); P(G, 0).ess = 0; brew(G, 0, ['O1', 'W3', 'W3', 'W3']); T.stopOthers(G, 0); T.finish(G, keep); eq([G.hist.find(h => h.seat === 0).boom, G.events.filter(e => e.t === 'essence' && e.seat === 0).map(e => e.ess)], [true, [1]]); eq(P(G, 0).ess, 1); });
test('a lower glass may be taken before the bonus', () => { const G = X(2, 'goose'); brew(G, 0, ['O1', 'G1', 'R1']); stopAll(G); eq(P(G, 0).q.h, 'ess'); eq(CF.moves(G, 0).map(m => m.n), [3, 2, 1]); T.answer(G, 0, { n: 1 }); eq(P(G, 0).rubies >= 2, true); eq(P(G, 0).ess, 1); });
test('glasses: points at once, a rat stone is one space more next day, also for the leader', () => {
  const G = X(2, 'root'); G.force = 'lucky7'; P(G, 0).vp = 30; brew(G, 0, ['G1']); evening(G); eq([P(G, 0).rat - P(G, 0).droplet, P(G, 0).ratTails], [1, 1]); const H = X(2, 'kite', { T: 3 }); const v0 = P(H, 0).vp; brew(H, 0, ['O1', 'G1', 'R1', 'T1', 'T1', 'T1']); evening(H); yes(H.log.some(l => /Kite Ears/.test(l.t)), 'points from the glass');
});
test('the 8 essence cards: every glass as printed', () => {
  eq([1, 2, 10].map(n => glass('jitters', n)), ['rat', 'n1', 'n10']); eq([1, 2, 9, 10].map(n => glass('tune', n)), ['n1', 'n1 rat', 'n5', 'n6']); eq(D.X3.patients.find(p => p.id === 'tooth').glass.slice(2).map(x => +x.slice(1)), [3, 4, 5, 6, 7, 8, 10, 12, 14]);
  for (const id of ['root', 'camel']) eq(CF.PAT[id].glass, ['', 'rat', '', 'rat', '', 'rat', '', 'vp1', 'vp1', 'vp2', 'vp2']); eq(CF.PAT.thread.glass.slice(1, 7).join(''), '');
});
test('last day: no bonus, 1 point for each space reached', () => { const G = X(2, 'goose', {}, { round: 9 }); T.order(G, 0, ['O1', 'G1', 'R1']); T.order(G, 1, ['O1']); T.run9(G, [3, 1]); T.finish(G, keep); yes(G.log.some(l => /3 points \(essence, last day\)/.test(l.t))); eq(G.phase, 'over'); });
// ---------- patients ----------
test('The Jitters: next day that many chips are drawn first, white goes back, the rest may be placed instead of drawing', () => {
  const G = X(2, 'jitters'); T.order(G, 0, ['W1', 'G2', 'O1', 'W3']); P(G, 0).openN = 3; G.phase = 'prep'; G.players.forEach(p => { p.q = null; }); CF._.adv(G); eq([P(G, 0).open.map(key), P(G, 0).bag.length], [['G2', 'O1'], 2]);
  T.ok(G, 0, { t: 'open', i: P(G, 0).open[0].i }); eq(T.pot(G, 0), ['G2@2']); T.stop(G, 0); eq(P(G, 0).bag.length, 3, 'the last open chip goes back'); T.inv(G);
});
test('The Jitters: not after an explosion; red chips of red book 2 wait beside the pot', () => {
  const G = X(2, 'jitters', { R: 2 }); T.order(G, 0, ['R1', 'G2', 'O1', 'W3', 'W3', 'W3']); P(G, 0).openN = 3; G.phase = 'prep'; CF._.adv(G); eq([P(G, 0).side.map(key), P(G, 0).open.length], [['R1'], 2]); T.draw(G, 0, 3); yes(P(G, 0).boom); eq(P(G, 0).open.length, 0); yes(T.bad(G, 0, { t: 'open', i: 1 }));
});
test('Stuck Tune: that many more chips go into the pot at once, with their powers, and cannot explode it', () => {
  const G = X(2, 'tune', { B: 3 }); brew(G, 0, ['W3', 'W3', 'O1', 'G1', 'R1', 'B1', 'W3', 'O1'], 6); while (P(G, 0).q) T.ok(G, 0, { t: 'crow', idx: -1 }); const n = P(G, 0).pot.length, e = CF.essenceOf(G, P(G, 0)); eq(e, 4);
  stopAll(G); eq(P(G, 0).pot.length, n + 2); eq([P(G, 0).boom, CF.whiteSum(P(G, 0))], [false, 9]); T.finish(G, keep); T.inv(G);
});
test('Stuck Tune with red book 2: a red chip counts as one of the drawn chips', () => { const G = X(2, 'tune', { R: 2 }); brew(G, 0, ['O1', 'R1', 'O1'], 1); stopAll(G); eq(P(G, 0).q.h, 'side'); T.answer(G, 0, { o: 'keep' }); eq([G.hist.find(h => h.seat === 0).pot, P(G, 0).side.length], [['O1'], 1]); });
test('Root Nose: one more orange 1 at the start; an orange chip goes to the next ruby space for 2 essence', () => {
  const G0 = CF.newGame({ players: 2, seed: 9, still: true, patients: ['root', 'kite', 'tune'] }); T.ok(G0, 0, { t: 'patient', o: 'root' }); eq(P(G0, 0).bag.length, 10); const G = X(2, 'root'); P(G, 0).ess = 3; brew(G, 0, ['O1', 'O1', 'O1'], 1); T.answer(G, 0, { yes: true }); eq([T.pot(G, 0), P(G, 0).ess], [['O1@5'], 1]); T.draw(G, 0); eq(P(G, 0).q, null, 'not enough essence');
});
test('Kite Ears: a white chip moves double for 2 essence or goes back for 3; not the exploding one', () => {
  const G = X(2, 'kite'); P(G, 0).ess = 5; brew(G, 0, ['O1', 'W3', 'W2', 'O1'], 2); T.answer(G, 0, { o: 'double' }); eq([T.pot(G, 0), P(G, 0).ess], [['O1@1', 'W3@7'], 3]); T.draw(G, 0); T.answer(G, 0, { o: 'back' }); eq([T.pot(G, 0), P(G, 0).ess, P(G, 0).bag.length], [['O1@1', 'W3@7'], 0, 2]);
  const H = X(2, 'kite'); P(H, 0).ess = 9; brew(H, 0, ['W3', 'W3', 'W3'], 1); for (let i = 0; i < 2; i++) { T.answer(H, 0, { o: '' }); T.draw(H, 0); } eq([P(H, 0).boom, P(H, 0).q], [true, null]);
});
test('Goose Stare: ten prizes, one for each glass', () => {
  const at = (n, f) => { const G = X(2, 'goose'); brew(G, 0, ['G1', 'R1', 'O1']); P(G, 0).flask = false; stopAll(G); P(G, 0).q = { h: 'ess', d: { max: 10 } }; T.ok(G, 0, { t: 'ess', n }); return f(P(G, 0), G); };
  eq(at(1, p => p.rubies), 2 + 0); eq(at(2, p => p.newChips.map(key)[0]), 'O1'); eq(at(4, p => p.flask), true); eq(at(5, p => p.newChips.map(key)[0]), 'R1'); eq(at(6, p => p.rubies), 4); eq(at(7, (p, G) => G.events.filter(e => e.t === 'die' && e.seat === 0).length >= 2), true); eq(at(8, p => p.droplet), 2); eq(at(10, (p, G) => G.events.filter(e => e.t === 'die' && e.seat === 0).length >= 4), true);
  at(3, (p, G) => { eq(p.q.d.opts.map(o => o.from + o.to), ['G1G2', 'R1R2']); T.answer(G, 0, { to: 'G2' }); eq(p.newChips.map(key)[0], 'G2'); }); at(9, p => eq(p.q.d.opts.map(o => o.to), ['G4', 'R4']));
});
test('Camel Back: a chip on a ruby space pays for 2 essence: 1 ruby, 2 or black die, 3 or purple yellow 1, 4 or Moonbell 3 points', () => {
  const at = (k, d) => { const G = X(2, 'camel', { T: 5 }); P(G, 0).ess = 4; P(G, 0).droplet = 5 - d; T.order(G, 0, [k, 'O1']); T.draw(G, 0); if (P(G, 0).q && P(G, 0).q.h === 't5') T.answer(G, 0, { o: '' }); const pay = P(G, 0).q && P(G, 0).q.h === 'camel' ? P(G, 0).q.d.pay : ''; if (pay) { T.answer(G, 0, { yes: true }); eq(P(G, 0).ess, 2); } T.inv(G); return pay; };
  eq([at('G1', 1), at('G2', 2), at('K1', 1), at('W3', 3), at('P1', 1), at('G4', 4), at('T1', 1), at('O1', 2)], ['ruby', 'die', 'die', 'Y1', 'Y1', 'vp3', 'vp3', '']);
});
test('Camel Back: red chips of red book 2 added after the stop pay nothing', () => { const G = X(2, 'camel', { R: 2 }); P(G, 0).ess = 4; P(G, 0).droplet = 3; brew(G, 0, ['R1', 'O1', 'G1'], 2); T.stop(G, 0); T.answer(G, 0, { o: 'place' }); eq(T.pot(G, 0), ['O1@4', 'R1@5']); eq([P(G, 0).ess, P(G, 0).st], [P(G, 0).ess, 'done']); eq(P(G, 0).q && P(G, 0).q.h === 'camel', null); });
test('Lost Thread: starts with a blue 1 and a red 1 more; coloured chips go back for their number, never white or Moonbell', () => {
  const G0 = CF.newGame({ players: 2, seed: 9, still: true, patients: ['thread', 'kite', 'tune'] }); T.ok(G0, 0, { t: 'patient', o: 'thread' }); eq(P(G0, 0).bag.length, 11); const G = X(2, 'thread'); P(G, 0).ess = 3; brew(G, 0, ['O1', 'G2', 'W1', 'T1', 'G4', 'O1'], 5);
  eq(CF.moves(G, 0).filter(m => m.t === 'lost').map(m => m.o), ['O1', 'G2']); T.ok(G, 0, { t: 'lost', o: 'G2' }); eq([T.pot(G, 0), P(G, 0).ess], [['O1@1', 'W1@4', 'T1@5', 'G4@9'], 1]); T.inv(G);
});
test('Long Tooth: one more chip for the coins of the glass, at once', () => { const G = X(2, 'tooth'); brew(G, 0, ['O1', 'G1', 'R1']); stopAll(G); T.answer(G, 0, { n: 3 }); eq([P(G, 0).q.h, P(G, 0).q.d.coins], ['shop', 4]); yes(CF.moves(G, 0).every(m => m.items.length < 2)); T.ok(G, 0, { t: 'buy', items: ['G1'] }); eq(P(G, 0).newChips.map(key)[0], 'G1'); T.finish(G, keep); T.inv(G); });
// ---------- Moonbell pages ----------
test('Moonbell 3: moves 1 and brings 1 more essence each', () => { const G = X(2, 'thread', { T: 3 }); brew(G, 0, ['T1', 'T1', 'O1']); eq([T.pot(G, 0), CF.essenceOf(G, P(G, 0))], [['T1@1', 'T1@2', 'O1@3'], 4]); });
test('Moonbell 4: as many spaces as colours, itself counted, white not', () => { const G = X(2, 'thread', { T: 4 }); brew(G, 0, ['T1', 'O1', 'G1', 'W1', 'T1']); eq(T.pot(G, 0), ['T1@1', 'O1@2', 'G1@3', 'W1@4', 'T1@7']); });
test('Moonbell 5: moves 1, then one coloured chip may go back, the others stay', () => { const G = X(2, 'thread', { T: 5 }); brew(G, 0, ['G2', 'W1', 'T1', 'O1'], 3); eq(CF.moves(G, 0).map(m => m.o), ['', 'G2', 'T1']); T.answer(G, 0, { o: 'G2' }); eq(T.pot(G, 0), ['W1@3', 'T1@4']); T.inv(G); });
test('Moonbell 6: as many spaces as white in the pot, at least 1', () => { const G = X(2, 'thread', { T: 6 }); brew(G, 0, ['T1', 'W3', 'W2', 'T1']); eq(T.pot(G, 0), ['T1@1', 'W3@4', 'W2@6', 'T1@11']); });
// ---------- cards ----------
test('card The Last Drop: essence rises by the last chip', () => { const G = X(2, 'thread', {}, { card: 'lastdrop' }); brew(G, 0, ['O1', 'G4']); eq(CF.essenceOf(G, P(G, 0)), 2 + 4); });
test('card The Best Nose: the most essence rolls the die or fills the flask, ties all', () => { const G = X(2, 'thread', {}, { card: 'bestnose' }); P(G, 0).flask = false; brew(G, 0, ['O1', 'G1']); stopAll(G); eq(P(G, 0).q.h, 'nose'); T.answer(G, 0, { o: 'flask' }); eq(P(G, 0).flask, true); });
test('card A Penny\'s Worth: one penny for any chip', () => { const G = T.game(2, { still: true, aunts: true, round: 4 }); G.force = 'pennyworth'; CF._.startRound(G); CF._.adv(G); eq(P(G, 0).q.h, 'pennyw'); T.answer(G, 0, { o: 'Y4', k: 'b' }); eq([has(G, 0, 'Y4'), P(G, 0).pen], [1, { s: 1, b: 0, g: 1 }]); T.inv(G); });
test('both boxes: five makers, aunts, bowls and patients together', () => {
  const G = CF.newGame({ players: 5, seed: 77, aunts: true, still: true, ai: ['normal', 'normal', 'normal', 'normal', 'normal'] }); let n = 0; while (G.phase !== 'over' && n++ < 4000) for (const s of CF.pending(G)) { const m = Object.assign({}, CF.AI.choose(G, s)); delete m.label; T.ok(G, s, m); } eq(G.phase, 'over'); T.inv(G);
});
test('hidden: open chips are public, the number of the tune is not a secret, bags stay hidden', () => { global.CF = CF; const v = require('./src/netstrip.js'), G = X(2, 'jitters'); P(G, 0).ess = 4; const w = v(G, 1); eq([w.players[0].pat, w.players[0].ess, w.players[0].bag.every(c => c === 0)], ['jitters', 4, true]); });

let bad = 0; for (const [n, f] of tests) { try { f(); console.log('PASS ' + n); } catch (e) { bad++; console.log('FAIL ' + n + '\n     ' + (e.stack || e.message).split('\n').slice(0, 3).join(' | ')); } }
console.log('\n' + (tests.length - bad) + ' passed, ' + bad + ' failed (' + tests.length + ' tests)'); process.exit(bad ? 1 : 0);
