// node test/maps-c.test.js: the floor plans of road adventures 18 to 25 (src/maps-c.js). Every space reachable, rooms as walled, foes per hero count as printed.
const test = require('node:test'), assert = require('node:assert');
const { D, E } = require('./load');
require('../src/pubevents.js'); require('../src/pubcamp.js');
const party = n => ['warden', 'ringer', 'lamp', 'ratter'].slice(0, n).map(cls => ({ cls, lvl: 5 }));
const game = (id, n) => E.newScenario(id, party(n), { seed: 1, looted: [] });
// printed foes for 2 / 3 / 4 heroes: 'normal+elite' per kind
const WANT = {
  318: {}, 319: { rat: ['3+1', '3+4', '2+8'], bandit: ['3+0', '3+0', '3+0'], mother: ['6+4', '7+7', '0+14'] },
  320: { thrall: ['2+0', '1+1', '2+1'] },
  321: { thrall: ['3+0', '2+1', '0+3'], spiderA: ['0+2', '0+3', '0+4'] },
  322: { spider: ['0+2', '4+1', '2+3'], banditB: ['2+0', '1+1', '0+2'] },
  323: { mother: ['2+2', '2+2', '2+2'] },
  324: { hush: ['2+0', '3+0', '4+0'], thrall: ['2+0', '3+0', '2+1'] },
  325: { monk: ['3+1', '5+1', '8+1'], rat: ['4+2', '6+3', '2+7'], bandit: ['1+0', '2+0', '2+0'] },
};
const BOXES = { 319: 4, 320: 12, 321: 5, 324: 3, 325: 12 };   // nests, goods, tables, wards, pillars
const ROOMS = { 318: 5, 319: 4, 321: 5, 325: 5 };

for (const id of Object.keys(WANT).map(Number)) {
  test(id + ': foes per hero count', () => {
    for (const n of [2, 3, 4]) {
      const G = game(id, n), got = {};
      G.place.filter(p => p.L.m).forEach(p => { const c = got[p.L.m] = got[p.L.m] || [0, 0]; c[p.elite ? 1 : 0]++; });
      const want = {}; for (const k in WANT[id]) want[k] = WANT[id][k][n - 2];
      for (const k in got) got[k] = got[k].join('+');
      assert.deepStrictEqual(got, want, n + ' heroes');
      for (const p of G.place) assert.ok(p.k && G.hex[p.k], 'a foe or thing without a space');
    }
  });
  test(id + ': every space reachable, things and rooms', () => {
    const G = game(id, 4), keys = Object.keys(G.hex), floor = keys.filter(k => G.hex[k].t !== 'o' || G.hex[k].ob);
    const seen = new Set(keys.filter(k => G.starts.includes(k) || G.figs.some(f => f.cls === 'ringer' && f.pos === k && id === 323))), q = [...seen];
    while (q.length) for (const y of E.nb(q.shift(), G)) if (G.hex[y] && (G.hex[y].t !== 'o' || G.hex[y].ob) && !seen.has(y)) { seen.add(y); q.push(y); }
    assert.strictEqual(floor.filter(k => !seen.has(k)).length, id === 322 ? 2 : 0);   // 322: the board walls its two archers in
    if (BOXES[id]) assert.strictEqual(G.place.filter(p => p.L.obj).length + keys.filter(k => G.hex[k].lot).length, BOXES[id]);
    if (ROOMS[id]) assert.strictEqual(new Set(keys.filter(k => G.hex[k].t !== 'door').map(k => G.hex[k].room)).size, ROOMS[id]);
    assert.ok(G.starts.length >= (id === 323 ? 3 : 4));
    E.heroes(G).forEach(h => assert.ok(h.pos && G.rev[G.hex[h.pos].room], h.cls + ' stands in an unseen room'));
    assert.strictEqual(E.checkInvariants(G).filter(x => !/hand size/.test(x)).length, 0);
  });
}
test('318: four chests, fifteen coins', () => { const G = game(318, 4), h = Object.values(G.hex); assert.deepStrictEqual(h.filter(x => x.tr).map(x => x.tr).sort((a, b) => a - b), [2, 6, 7, 13]); assert.strictEqual(h.filter(x => x.coin).length, 15); assert.strictEqual(h.filter(x => x.ex).length, 4); });
test('322: the golem has heroes x the life of an elite one', () => { for (const n of [2, 3, 4]) { const G = game(322, n), b = G.figs.find(f => f.kind === 'boss'); assert.strictEqual(b.max, n * D.monStats('ogre', G.L, true).hp); } });
test('324: black sand on the far seven rows; 323: the fence parts ring and stands', () => {
  const rows = (G, f) => [...new Set(Object.keys(G.hex).filter(k => f(G.hex[k])).map(k => E.P(k)[1]))].sort((a, b) => a - b);
  assert.deepStrictEqual(rows(game(324, 2), h => h.sand), [0, 1, 2, 3, 4, 5, 6]);
  const G = game(323, 4); assert.strictEqual(G.figs.filter(f => f.tag === 'fan').length, 8);
  assert.ok(E.P(G.figs.find(f => f.cls === 'ringer').pos)[1] < 8); G.figs.filter(f => f.kind === 'hero' && f.cls !== 'ringer').forEach(f => assert.ok(E.P(f.pos)[1] > 7));
});
