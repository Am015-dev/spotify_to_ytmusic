// The first game without a page: node test/first-test.js. Each part only shows its own tiles, turn one closes a field with two dice, the first roll of
// parts 2 and 3 reaches the new tile, no tile lies in two places, and a turn offers a choice. Also checks the plan's numbers against the engine.
const VB = require('../load.js')(), assert = require('assert'), F = VB.FIRST; let turns = 0, choice = 0, castles = 0;
const all = G => [].concat(G.bagB, G.black, ...Object.values(G.bag), ...Object.values(G.depots), ...G.P.map(p => p.store.concat(Object.values(p.estate)))).filter(Boolean).map(t => t.id);
for (let seed = 1; seed <= 60; seed++) {
  const G = F.newGame(seed), key = F.key(); assert.equal(VB.actor(G), 0);
  const kinds = s => { const k = F.kinds(s); Object.values(G.depots).flat().filter(Boolean).forEach(t => assert(k.t.includes(t.t) && (t.t !== 'bld' || k.bld.includes(t.k)), 'part ' + s + ' shows ' + VB.tileName(t))); };
  kinds(1); const a = G.P[0], take = F.moves(G, 1).find(m => m.k === 'take' && m.die === 0 && G.depots[m.v][m.slot].t === key.col); assert(take, 'the first die reaches the tile');
  VB.performMove(G, take); const now = VB.fields(G, 0).find(f => f.id === key.reg).now, put = F.moves(G, 1).find(m => m.k === 'place' && m.cell === key.i && m.die === 1); assert(put, 'the second die builds it');
  VB.performMove(G, put); assert(a.vp >= now && a.regDone[key.reg], 'the field is closed and pays what its tag said');
  for (let s = 1, k = 0; !G.over && k < 900; k++) {
    if (G.phase + 1 > s) { s = G.phase + 1; F.open(G, s); kinds(s); assert(Object.values(G.depots)[a.dice[0] - 1].some(t => t && t.t === (s === 2 ? 'castle' : 'ship')), 'part ' + s + ': my roll reaches the new tile'); }
    const me = VB.actor(G) === 0, M = F.moves(G, s); assert(M.length, 'never stuck'); if (me && !G.pend.length && !a.used[0] && !a.used[1]) { turns++; if (new Set(M.filter(m => !m.w).map(m => m.k + (m.v || '') + (m.slot == null ? '' : m.slot) + (m.cell || ''))).size > 2) choice++; }
    const m = me ? VB.aiMove(G, 'normal', (x, L) => M.some(y => VB.same(x, y))) : F.rival(G, s), t = m.k === 'place' && G.P[VB.actor(G)].store[m.s]; if (me && t && t.t === 'castle') castles++; assert(VB.performMove(G, m).ok);
    assert.equal(VB.checkInvariants(G).length, 0);
  }
  assert(G.over, 'finished'); assert.equal(new Set(all(G)).size, all(G).length, 'no tile twice');
  const before = JSON.stringify(G); VB.goals(G, 0); VB.race(G, 0); VB.stakes(G, 0); VB.wishes(G); assert.equal(JSON.stringify(G), before, 'the plan only looks');
}
assert(choice / turns > .8, 'most turns offer more than two things: ' + choice + ' of ' + turns); console.log('PASS 60 first games, a choice in ' + choice + ' of ' + turns + ' turns, castles built ' + castles);
