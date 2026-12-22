// Scenario replays through the pure engine: the ?scn= states (src/scn.js) and the journey stops (campaign.json), with their stop rules
// (setup.rule) and the wrong moves that must fail. Same seeds and setup steps as the browser versions.
const test = require('node:test'), assert = require('node:assert');
const E = require('../src/engine.js'), A = require('../src/ai.js'), D = require('../src/data.js'), CAMP = require('../campaign.json');
const tok = P => E.tokens(P);
const begin = seed => E.newGame(seed, 0);   // scn.js begin(): UI.newGame('easy', seed, 0)
const C = D.CARDS, COLS = ['w', 'u', 'g', 'r', 'k'];

test('scn oa-board: 25 spaces, 12 jewels on show, a gem to take', () => {
  const G = begin(5);
  assert.strictEqual(G.board.length, 25);
  assert.strictEqual(G.pyr.flat().filter(x => x !== null).length, 12);
  assert.ok(E.validMoves(G).some(m => m.t === 'take'));
});
test('scn oa-take: three in a line + Take gives 3 gems; a gap or gold fails', () => {
  const G = begin(9), run = E.validMoves(G).find(m => m.t === 'take' && m.cells.length === 3).cells, b = tok(G.pl[0]), cells = G.board.filter(Boolean).length;
  E.performMove(G, { t: 'take', cells: run });
  assert.strictEqual(tok(G.pl[0]), b + 3); assert.strictEqual(G.board.filter(Boolean).length, cells - 3);
  assert.strictEqual(G.log.filter(l => /^0 take/.test(l)).length, 1); assert.strictEqual(G.turn, 1);
  const H = begin(9), gold = H.board.indexOf('o');
  assert.throws(() => E.performMove(H, { t: 'take', cells: [0, 2] }), /illegal/, 'gap');
  assert.throws(() => E.performMove(H, { t: 'take', cells: [gold] }), /illegal/, 'gold');
  assert.throws(() => E.performMove(H, { t: 'take', cells: [0, 1, 2, 3] }), /illegal/, 'four');
});
test('scn oa-buy: the lit jewel is bought and paid for; an unaffordable one fails', () => {
  const G = begin(11); G.pl[0].t = { w: 2, u: 2, g: 2, r: 2, k: 1, p: 1, o: 0 };
  ['w', 'u', 'g', 'r', 'k', 'p'].forEach(c => { const n = c === 'p' || c === 'k' ? 1 : 2; for (let i = 0; i < n; i++) { let j = G.bag.indexOf(c); if (j >= 0) G.bag.splice(j, 1); else { j = G.board.indexOf(c); G.board[j] = null; } } });
  E.checkInvariants(G);
  const slot = G.pyr[0].findIndex(id => E.price(G.pl[0], id).ok), id = G.pyr[0][slot], b = tok(G.pl[0]);
  assert.ok(slot >= 0);
  const bad = G.pyr[2].findIndex(x => !E.price(G.pl[0], x).ok);
  if (bad >= 0) assert.throws(() => E.performMove(E.clone(G), { t: 'buy', l: 2, i: bad }), /illegal/, 'unaffordable Tiara');
  E.performMove(G, { t: 'buy', l: 0, i: slot });
  assert.ok(G.pl[0].cards.includes(id)); assert.ok(tok(G.pl[0]) < b || !Object.keys(E.card(id).c).length);
  E.checkInvariants(G);
});
test('scn oa-result: a game that is over offers no moves', () => {
  const G = begin(3); G.over = { winner: 0, how: 'crowns' };
  assert.deepStrictEqual(E.validMoves(G), []);
  assert.throws(() => E.performMove(G, { t: 'refill' }), /illegal/);
});

// ---- journey stops: E.chapterSetup as story.js start() calls it, on the seed of the stop
const chapter = def => { const s = def.setup || {}, G = E.newGame(s.seed, s.first || 0); return E.chapterSetup(G, s, def.twist, def.opponent.ai); };
const rule = c => (c.setup && c.setup.rule) || {};
const find = f => { const c = CAMP.chapters.find(f); assert.ok(c, 'a stop with that rule'); return c; };
const sameColourPair = (a, b) => assert.notStrictEqual(C[a].b, C[b].b, 'the two starting jewels have different colours');
// a level-1 jewel with a normal colour, no power, bonus 1 and cr crowns
const startJewel = (id, cr) => { const c = C[id]; return c.lvl === 1 && COLS.includes(c.b) && !c.ab && c.n === 1 && c.cr === cr; };
// the take of 3 in a row, with the holder's tokens set by moving them off the board (keeps the counts legal)
function give(G, p, col, n) { for (let i = 0; i < n; i++) { const s = G.board.indexOf(col); assert.ok(s >= 0, 'a ' + col + ' on the board'); G.board[s] = null; G.pl[p].t[col]++; } }
// three crowns for me, with the three top-crown jewels taken out of the deck and the pyramid
function threeCrowns(G) {
  const ids = C.filter(c => c.cr >= 1).slice(0, 3).map(c => c.id), P = G.pl[0];
  P.cards = ids.slice(); G.decks = G.decks.map(d => d.filter(x => !ids.includes(x)));
  G.pyr = G.pyr.map((r, l) => r.map(x => ids.includes(x) ? (G.decks[l].length ? G.decks[l].pop() : null) : x));
  return E.validMoves(G).find(m => m.t === 'take');
}

test('stops: there are 20 journey stops, each sets up a legal state, and both players start the same', () => {
  assert.strictEqual(CAMP.chapters.length, 20);
  CAMP.chapters.forEach(c => {
    const G = chapter(c), [a, b] = G.pl;
    E.checkInvariants(G);
    assert.strictEqual(a.cards.length, b.cards.length, c.id + ' same jewels');
    assert.strictEqual(tok(a), tok(b), c.id + ' same tokens');
    assert.strictEqual(a.roy.length + a.res.length, b.roy.length + b.res.length, c.id + ' same patrons and kept');
    assert.deepStrictEqual(G.sty, c.opponent.ai ? { 1: c.opponent.ai } : null, c.id + ' rival style');
    if (!['win', 'hand', 'keep', 'royals'].some(k => k in rule(c))) assert.strictEqual(G.rule, undefined, c.id + ' no rule object');
  });
});
test('stops: a quick game has no rule keys, and the first stop has no rule', () => {
  const G = begin(1);
  assert.ok(!('rule' in G)); assert.ok(!('sty' in G) || G.sty === null || G.sty === undefined);
  const c1 = CAMP.chapters[0], H = chapter(c1);
  assert.strictEqual(H.rule, undefined); assert.deepStrictEqual(Object.keys(rule(c1)), []);
});
test('rule win: 12 points win the stop (and not one point before), with the game\'s target', () => {
  const c = find(x => rule(x).win && rule(x).win.pts === 12), G = chapter(c), P = G.pl[0];
  assert.deepStrictEqual(G.rule.win, { pts: 12, crowns: 6, colour: 7 });
  P.cards = []; let won = null, before = null;
  for (const card of C) {
    if (card.cr || E.points(P) >= 12) continue;   // only crown-free jewels: points climb without a crown win
    P.cards.push(card.id);
    if (E.colourPts(P, card.b) >= 7) { P.cards.pop(); continue; }   // stay under the colour target
    if (E.points(P) >= 12) { won = E.winOf(P, G); before = E.points(P); break; }
  }
  assert.strictEqual(won, 'points'); assert.ok(before >= 12 && before < 20, 'won at ' + before + ' points');
  assert.strictEqual(E.winOf(P), null, 'the default target (20) is not yet reached');
});
test('rule hand 8: a take that leaves 10 tokens returns down to 8, then the turn passes', () => {
  const c = find(x => rule(x).hand === 8), G = chapter(c), P = G.pl[0];
  give(G, 0, 'w', 4); give(G, 0, 'u', 3);
  assert.strictEqual(tok(P), 7);
  E.performMove(G, E.validMoves(G).find(m => m.t === 'take' && m.cells.length === 3));
  assert.ok(G.pend && G.pend.h === 'disc' && G.pend.n === 2, 'two over the 8 limit');
  E.performMove(G, E.validMoves(G).find(m => m.t === 'disc'));
  assert.ok(G.pend && G.pend.h === 'disc' && G.pend.n === 1 && tok(P) === 9, 'one more to return');
  E.performMove(G, E.validMoves(G).find(m => m.t === 'disc'));
  assert.strictEqual(tok(P), 8); assert.strictEqual(G.pend, null); assert.strictEqual(G.turn, 1);
  E.checkInvariants(G);
});
test('rule keep 0: nobody may keep a jewel, even with gold on the board', () => {
  const c = find(x => rule(x).keep === 0), G = chapter(c);
  assert.ok(G.board.includes('o'), 'gold is on the board');
  assert.ok(!E.validMoves(G).some(m => m.t === 'reserve'), 'mine: no keep');
  G.turn = 1; assert.ok(!E.validMoves(G).some(m => m.t === 'reserve'), 'the rival: no keep');
});
test('rule keep 1: one kept jewel, then no more', () => {
  const c = find(x => rule(x).keep === 1), G = chapter(c), p = G.turn;
  const first = E.validMoves(G).find(m => m.t === 'reserve');
  assert.ok(first, 'a keep is possible at the start');
  E.performMove(G, first);
  assert.strictEqual(G.pl[p].res.length, 1);
  G.turn = p; assert.ok(!E.validMoves(G).some(m => m.t === 'reserve'), 'no second keep');
  E.checkInvariants(G);
});
test('rule ring 1: each player starts with one level-1 jewel of a normal colour, no power, no crown, bonus 1, different colours', () => {
  const c = find(x => rule(x).ring === 1), G = chapter(c), [a, b] = G.pl;
  assert.strictEqual(a.cards.length, 1); assert.strictEqual(b.cards.length, 1);
  assert.ok(startJewel(a.cards[0], 0) && startJewel(b.cards[0], 0), 'both are plain level-1 bonus jewels');
  sameColourPair(a.cards[0], b.cards[0]);
  E.checkInvariants(G);
});
test('rule crownRing 1: each player starts with one level-1 jewel of a normal colour with exactly 1 crown, different colours', () => {
  const c = find(x => rule(x).crownRing === 1), G = chapter(c), [a, b] = G.pl;
  assert.strictEqual(a.cards.length, 1); assert.strictEqual(b.cards.length, 1);
  assert.ok(startJewel(a.cards[0], 1) && startJewel(b.cards[0], 1), 'both have exactly 1 crown');
  sameColourPair(a.cards[0], b.cards[0]);
  E.checkInvariants(G);
});
test('rule fav 1: each player holds exactly 1 privilege, taken from the supply', () => {
  const c = find(x => rule(x).fav === 1), G = chapter(c);
  assert.strictEqual(G.pl[0].fav, 1); assert.strictEqual(G.pl[1].fav, 1); assert.strictEqual(G.fav, 1);
  E.checkInvariants(G);
});
test('rule gold 1: one gold token from the board to each player', () => {
  const c = find(x => rule(x).gold === 1), G = chapter(c);
  assert.strictEqual(G.pl[0].t.o, 1); assert.strictEqual(G.pl[1].t.o, 1);
  assert.strictEqual(G.board.filter(t => t === 'o').length, D.COUNTS.gold - 2);
  E.checkInvariants(G);
});
test('rule board 9: only the first 9 spiral spaces keep their tokens; the rest go back to the bag, which is shuffled', () => {
  const c = find(x => rule(x).board === 9), G = chapter(c);
  const on = G.board.map((t, i) => t ? i : -1).filter(i => i >= 0).sort((x, y) => x - y);
  assert.deepStrictEqual(on, D.SPIRAL.slice(0, 9).slice().sort((x, y) => x - y));
  assert.strictEqual(G.bag.length, D.COUNTS.gem * 5 + D.COUNTS.pearl + D.COUNTS.gold - 9);
  E.checkInvariants(G);
});
test('rule royals 0: no patron exists, so three crowns ask no patron question (the same stop with patrons does)', () => {
  const c = find(x => rule(x).royals === 0), G = chapter(c);
  assert.deepStrictEqual(G.royals, []); assert.strictEqual(G.rule.noRoyals, 1);
  G.turn = 0; const take = threeCrowns(G);
  E.performMove(G, take);
  assert.strictEqual(G.pend, null, 'no patron question'); assert.strictEqual(G.turn, 1); assert.strictEqual(G.pl[0].roy.length, 0);
  E.checkInvariants(G);
  const H = E.newGame(c.setup.seed, c.setup.first || 0), t2 = threeCrowns(H);
  E.performMove(H, t2);
  assert.ok(H.pend && H.pend.h === 'royal', 'control: with patrons the question comes');
});
test('stops: every journey stop ends with the rival at its skill, at both ends of the skill range', () => {
  CAMP.chapters.forEach(c => [c.opponent.skill[1], 0, 1].forEach(skill => {
    const G = chapter(c);
    while (!G.over && G.n < 400) {
      A.pick(G, G.turn ? skill : .45).forEach(m => E.performMove(G, m));
      E.checkInvariants(G);
    }
    assert.ok(G.over, c.id + ' ends');
  }));
});
