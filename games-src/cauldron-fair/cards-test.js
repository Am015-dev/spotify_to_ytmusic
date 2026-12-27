// Fortune cards of box x3 against content/x3.json, the rack's second side against content/x1.json, green book 5.   node cards-test.js
const T = require('./tlib.js'); const CF = T.CF, D = CF.DATA; const X3 = require('./content/x3.json'), X1 = require('./content/x1.json');
const tests = []; const test = (n, f) => tests.push([n, f]);
const eq = (a, b, m) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error((m || 'expected') + ': got ' + JSON.stringify(a) + ' want ' + JSON.stringify(b)); };
const yes = (c, m) => { if (!c) throw new Error(m || 'expected true'); };
const P = (G, s) => G.players[s], key = c => c.c + c.v, has = (G, s, k) => P(G, s).bag.filter(c => key(c) === k).length;
const card = (G, id) => { G.force = id; CF._.startRound(G); CF._.adv(G); };
const G0 = o => T.game(2, Object.assign({ round: 4 }, o));
const AUNTS = o => G0(Object.assign({ aunts: true, auntSet: { s: 1, b: 1, g: 1 } }, o));
// play one evening for seat 0 with `coins` in the glass; `at` sees the shop question
const shop = (G, coins, at) => { T.order(G, 0, ['G4', 'G4']); T.draw(G, 0, 2); T.stop(G, 0); T.stopOthers(G, 0); let seen = 0; T.finish(G, (s, q, ms) => { if (s === 0 && q.h === 'shop' && !seen++) { if (coins) q.d.coins = coins; return at(q); } return ms.find(m => m.t !== 'buy' || !m.items.length); }); eq(seen, 1, 'shopped'); };
const play = G => { let n = 0; while (G.phase !== 'over' && n++ < 9000) for (const s of CF.pending(G)) { const l = CF.moves(G, s), m = Object.assign({}, CF.AI.choose(G, s)); yes(l.length, 'no move'); delete m.label; T.ok(G, s, m); T.inv(G); } yes(G.phase === 'over', 'stuck'); return G; };

const NEW = { 'card-aunt-guest': 'auntguest', 'card-twofold-sale': 'twofold', 'card-red-offer': 'redoffer', 'card-nosy-neighbour': 'nosy', 'card-rat-trade': 'rattrade', 'card-ruby-draw': 'rubydraw', 'card-rat-hire': 'rathire', 'card-kind-return': 'kindreturn', 'card-rat-coin': 'ratcoin' };
test('20 fortune cards of box x3, one of each; the 9 of content/x3.json by kind and need', () => {
  eq([D.X3.fortune.length, new Set(D.X3.fortune.map(f => f.id)).size, X3.cards.length, D.X3.fortune.length - X3.cards.length], [20, 20, 9, 11]);
  for (const c of X3.cards) { const f = D.X3.fortune.find(x => x.id === NEW[c.key]); yes(f, c.key); eq([f.kind, !!f.both, c.copies], [/lasts the day/.test(c.kind) ? 'blue' : 'purple', /needs the aunts/.test(c.kind), 1], c.key);
    eq((f.text.match(/\d+/g) || []), (c.text.match(/\d+/g) || []), c.key + ' numbers'); }
  eq(CF.cardsOf(CF.newGame({ players: 2, seed: 1, still: true, aunts: true })).length, 44);
});
test('visiting aunt: a tile not in this game, free, once', () => {
  const G = AUNTS(); card(G, 'auntguest'); yes(G.aunts[G.guest.k] !== G.guest.n); eq(G.players.map(p => p.guest), [1, 1]);
  G.guest = { k: 's', n: 3 }; T.order(G, 0, ['W1', 'O1']); T.draw(G, 0, 1); T.answer(G, 0, { t: 'aunt', n: 3, w: 'last' }); eq([P(G, 0).pot.length, P(G, 0).pen.s, P(G, 0).guest], [0, 1, 0]); T.inv(G);
});
test('two for one: the cheaper of two comes twice', () => { const G = G0(); G.fcard = 'twofold'; shop(G, 30, () => ({ t: 'buy', items: ['B2', 'O1'] })); eq([has(G, 0, 'B2'), has(G, 0, 'O1') - (G.used.die_orange || 0), G.used.twofold], [1, 2, 1]); T.inv(G); });
test('red offer: ruby, die and rat stone 3, or a red 2', () => { const G = G0(); card(G, 'redoffer'); const r = P(G, 0).rubies, rat = Math.max(P(G, 0).rat, P(G, 0).droplet); T.answer(G, 0, { o: 'mix' }); eq([P(G, 0).rubies, P(G, 0).rat], [r + 1, rat + 3]); T.answer(G, 1, { o: 'R2' }); eq(has(G, 1, 'R2'), 1); });
test('nosy neighbour: the card holder chooses', () => {
  const G = G0(); card(G, 'nosy'); const h = G.start, l = 1 - h, n = has(G, l, 'W1'); eq(CF.pending(G), [h]); T.answer(G, h, { o: 'white' }); eq(has(G, l, 'W1'), n - 1);
  const H = G0(); card(H, 'nosy'); T.answer(H, H.start, { o: 'gift' }); const s = 1 - H.start; eq(CF.pending(H), [s]); T.answer(H, s, { o: 'G4' }); eq(has(H, s, 'G4'), 1);
});
test('rat trade: 2, 4, 6 spaces for a 1, 2, 4 chip, never purple', () => { const G = G0({ vp: [0, 30] }); card(G, 'rattrade'); const p = P(G, 0), t = p.rat - p.droplet; yes(t >= 6); yes(!CF.moves(G, 0).some(m => /^P/.test(m.o))); T.answer(G, 0, { o: 'G4' }); eq([p.rat - p.droplet, has(G, 0, 'G4')], [t - 6, 1]); });
test('ruby draw: rubies equal to the number drawn', () => { const G = G0({ rubies: 0 }); card(G, 'rubydraw'); for (const p of G.players) { yes(p.rubies >= 1 && p.rubies <= 3); eq(p.bag.length, 9); } });
test('rats for hire: 1 ruby a space, up to 3', () => { const G = G0({ rubies: 5 }); card(G, 'rathire'); eq(CF.moves(G, 0).map(m => m.n), [0, 1, 2, 3]); const at = Math.max(P(G, 0).rat, P(G, 0).droplet); T.answer(G, 0, { n: 3 }); eq([P(G, 0).rubies, P(G, 0).rat], [2, at + 3]); });
test('kind return: the white 3 goes back once, the left neighbour gets 2 rubies', () => { const G = G0({ rubies: 0 }); G.fcard = 'kindreturn'; T.order(G, 0, ['W3', 'O1', 'W3']); T.draw(G, 0, 2); T.answer(G, 0, { t: 'kindback' }); eq([T.pot(G, 0).length, P(G, 0).bag.length, P(G, 1).rubies], [1, 2, 2]); T.draw(G, 0, 2); yes(!CF.moves(G, 0).some(m => m.t === 'kindback')); T.inv(G); });
test('rat coppers: one coin more for each rat tail to the leader', () => { const G = G0({ vp: [0, 30] }); G.fcard = 'ratcoin'; let got, want; shop(G, 0, q => { got = q.d.coins; want = P(G, 0).res.coins + D.ratTails(P(G, 0).vp, 30); return { t: 'buy', items: [] }; }); yes(want > 0); eq(got, want); });
test('green 5: one chip for every green among the last two', () => {
  const G = AUNTS({ setObj: { G: 5, B: 1, R: 1, Y: 1, P: 1, K: 0, T: 1 } }); T.order(G, 0, ['O1', 'G1', 'G2']); T.draw(G, 0, 3); T.stop(G, 0); T.stopOthers(G, 0); let n = 0;
  T.finish(G, (s, q, ms) => { if (s === 0 && q.h === 'g5') { n++; return ms[ms.length - 1]; } return ms.find(m => m.t !== 'buy' || !m.items.length); }); eq(n, 2); eq(P(G, 0).pot.length, 2, 'both start the next day'); T.inv(G);
});
test('rack second side: the 13 glasses, points bought while shopping, nothing at the end', () => {
  eq(D.RACK2, X1.cards.find(c => c.key === 'rack-side-shop').glasses); eq(D.RACK, X1.cards.find(c => c.key === 'rack-side-score').glasses);
  const G = G0({ rack: 'shop' }); eq(!!G.opts.rackShop, true); P(G, 0).tube = 4; let v;
  shop(G, 17, () => { eq(CF.moves(G, 0).find(m => !m.items.length && m.vp).vp, 2); yes(T.bad(G, 0, { t: 'buy', items: [], vp: 3 })); v = P(G, 0).vp; return { t: 'buy', items: ['O1'], vp: 1 }; }); eq(P(G, 0).vp, v + 1);
  const H = play(CF.newGame({ players: 2, seed: 4, rack: 2, ai: ['normal', 'normal'] })); yes(H.players.every(p => p.rackVp === undefined)); yes(H.used.rackbuy > 0, 'bots buy points');
});
test('20 computer games with all boxes and every new card forced: none stuck', () => {
  const ids = Object.values(NEW);
  for (let g = 0; g < 20; g++) { const np = 2 + g % 4, G = CF.newGame({ players: np, seed: 900 + g, aunts: true, still: true, rack: g % 2 ? 'shop' : true, setMode: g % 3 ? 'random' : 5, firstCard: ids[g % 9], ai: Array(np).fill(g % 3 ? 'normal' : 'easy') }); play(G); }
});
let bad = 0; for (const [n, f] of tests) { try { f(); console.log('PASS ' + n); } catch (e) { bad++; console.log('FAIL ' + n + '\n     ' + e.message); } }
console.log('\n' + (tests.length - bad) + ' passed, ' + bad + ' failed (' + tests.length + ' tests)'); process.exit(bad ? 1 : 0);
