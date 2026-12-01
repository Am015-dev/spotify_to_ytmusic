// Scenario replays through the pure engine: the ?scn= states (src/scn.js) and every story chapter (campaign.json), with their scripted
// solutions and the wrong moves that must fail. Same seeds and setup steps as the browser versions.
const test = require('node:test'), assert = require('node:assert');
const E = require('../src/engine.js'), A = require('../src/ai.js'), CAMP = require('../campaign.json');
const tok = P => E.tokens(P);
const begin = seed => E.newGame(seed, 0);   // scn.js begin(): UI.newGame('easy', seed, 0)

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

// story chapters: GXC.resolve (shell/gx-campaign.js) for the easier variant, then E.chapterSetup as story.js start() does
const LEVELS = ['easy', 'normal', 'hard'];
function resolve(c, easy) {
  const d = JSON.parse(JSON.stringify(c));
  if (easy) { const e = c.easier || {}, lv = LEVELS.indexOf(c.opponent.aiLevel); d.opponent.aiLevel = e.aiLevel || (lv > 0 ? LEVELS[lv - 1] : c.opponent.aiLevel); d.twist = 'twist' in e ? e.twist : null; if (e.setup) Object.assign(d.setup, e.setup); }
  return d;
}
function chapter(def) { const s = def.setup || {}, G = E.newGame(s.seed, s.first || 0); return E.chapterSetup(G, s, def.twist, def.opponent.ai); }
test('story: every chapter (normal and easier) sets up a legal state with its twist', () => {
  CAMP.chapters.forEach(c => [false, true].forEach(easy => {
    const d = resolve(c, easy), G = chapter(d);
    E.checkInvariants(G);
    const tw = d.twist && d.twist.id;
    if (tw === 'rival-gems') assert.strictEqual(E.tokens(G.pl[1]), d.twist.param, c.id + ' rival gems');
    if (tw === 'rival-favours') assert.ok(G.pl[1].fav >= d.twist.param, c.id + ' rival favours');
    if (tw === 'rival-ring') assert.strictEqual(G.pl[1].cards.length, d.twist.param, c.id + ' rival ring');
    if (d.setup.favours) assert.ok(G.pl[0].fav >= d.setup.favours, c.id + ' my favours');
    assert.deepStrictEqual(G.sty, d.opponent.ai ? { 1: d.opponent.ai } : null);
  }));
});
test('story: chapter 1 is won by the scripted solution (hard plan for me, one move at a time), and every chapter ends', () => {
  CAMP.chapters.forEach((c, k) => {
    const d = resolve(c, false), G = chapter(d);
    while (!G.over && G.n < 400) { const seq = A.pick(G, G.turn === 0 ? 'hard' : d.opponent.aiLevel); if (G.turn === 0) E.performMove(G, seq[0]); else seq.forEach(m => E.performMove(G, m)); E.checkInvariants(G); }
    assert.ok(G.over, c.id + ' ends');
    if (k === 0) assert.strictEqual(G.over.winner, 0, 'chapter 1 won');
  });
});
