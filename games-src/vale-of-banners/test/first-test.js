// The first game without a page: node test/first-test.js. It is the whole real game for two: every kind of tile comes, every stall and the back lane are full at
// each season, crates lie out, 5 seasons of 5 rounds, workers and silver as in a normal game; turn one can close a field with two dice, no tile lies in two
// places, and a turn offers a choice. Also checks the plan's numbers against the engine.
const VB = require('../load.js')(), assert = require('assert'), F = VB.FIRST; let turns = 0, choice = 0, castles = 0; const kinds = new Set(), games = 40;
const all = G => [].concat(G.bagB, G.black, ...Object.values(G.bag), ...Object.values(G.depots), ...G.P.map(p => p.store.concat(Object.values(p.estate)))).filter(Boolean).map(t => t.id);
for (let seed = 1; seed <= games; seed++) {
  const G = F.newGame(seed), N = VB.newGame({ n: 2, seed: seed, seats: [{ name: 'You', human: true }, { name: 'Tobin', ai: 'easy' }] }), key = F.key(), a = G.P[0]; assert.equal(VB.actor(G), 0);
  assert.equal(G.nPhases, 5); assert(!G.noBlack); assert.equal(G.rounds, N.rounds); assert.deepEqual([a.workers, G.P[1].workers, a.silver, G.P[1].silver], [1, 2, 1, 1], 'start stock');
  G.P.forEach((p, i) => assert.equal(Object.values(p.goods).reduce((x, y) => x + y, 0), 3, 'three crates for ' + i)); assert.deepEqual(all(G).sort(), all(N).sort(), 'the tiles of a normal game');
  const full = s => { for (let d = 1; d <= 6; d++) assert(G.depots[d].length === VB.depotSize(G) && G.depots[d].every(Boolean), 'season ' + s + ': stall ' + d + ' is full'); assert(G.black.length === VB.blackSize(G) && G.black.every(Boolean), 'season ' + s + ': the back lane is full'); assert(Object.values(G.goodsAt).some(g => g.length), 'crates lie out'); Object.values(G.depots).flat().forEach(t => kinds.add(t.t)); };
  full(1); const M0 = VB.validMoves(G), take = M0.find(m => m.k === 'take' && m.die === 0 && !m.w && G.depots[m.v][m.slot].t === key.col); assert(take, 'the first die reaches the tile'); assert(M0.some(m => m.k === 'workers') && M0.some(m => m.w), 'workers can be hired and used');
  VB.performMove(G, take); const now = VB.fields(G, 0).find(f => f.id === key.reg).now, put = VB.validMoves(G).find(m => m.k === 'place' && m.cell === key.i && m.die === 1 && !m.w); assert(put, 'the second die builds it');
  VB.performMove(G, put); assert(a.vp >= now && a.regDone[key.reg], 'the field is closed and pays what its tag said');
  for (let s = 1, k = 0; !G.over && k < 900; k++) {
    if (G.phase + 1 > s) { s = G.phase + 1; full(s); }
    const me = VB.actor(G) === 0, M = VB.validMoves(G); assert(M.length, 'never stuck'); if (me && !G.pend.length && !a.used[0] && !a.used[1]) { turns++; if (new Set(M.filter(m => !m.w).map(m => m.k + (m.v || '') + (m.slot == null ? '' : m.slot) + (m.cell || ''))).size > 2) choice++; }
    const m = me ? VB.aiMove(G, 'easy') : F.rival(G), t = m.k === 'place' && G.P[VB.actor(G)].store[m.s]; if (me && t && t.t === 'castle') castles++; assert(VB.performMove(G, m).ok);
    assert.equal(VB.checkInvariants(G).length, 0);
  }
  assert(G.over && G.phase >= 4, 'five seasons played'); assert.equal(new Set(all(G)).size, all(G).length, 'no tile twice');
  const before = JSON.stringify(G); VB.goals(G, 0); VB.race(G, 0); VB.stakes(G, 0); VB.wishes(G); assert.equal(JSON.stringify(G), before, 'the plan only looks');
}
assert.deepEqual([...kinds].sort(), ['bld', 'castle', 'know', 'mine', 'pas', 'ship'], 'every kind of tile comes'); assert(castles > 0);
assert(choice / turns > .8, 'most turns offer more than two things: ' + choice + ' of ' + turns); console.log('PASS ' + games + ' first games, a choice in ' + choice + ' of ' + turns + ' turns, castles built ' + castles);
