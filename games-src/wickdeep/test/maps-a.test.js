// node --test test/maps-a.test.js: the printed floor plans of adventures 1-9 (src/maps-a.js).
const test = require('node:test'), assert = require('node:assert'), { D, E, C, AI } = require('./load');
const party = n => ['warden', 'ringer', 'lamp', 'ratter'].slice(0, n).map(c => ({ cls: c, lvl: 1 }));
for (let n = 1; n <= 9; n++) test('adventure ' + n, () => {
  const s = D.SCEN[300 + n]; assert.ok(s.printed);
  for (const np of [2, 3, 4]) {
    const G = E.newScenario(300 + n, party(np), { seed: 1 }), H = G.hex;
    // every space is reached from the start, a room being left only by its door
    const seen = new Set(G.starts), q = [...G.starts];
    for (let i = 0; i < q.length; i++) E.nb(q[i]).forEach(k => { const a = H[q[i]], b = H[k]; if (b && !seen.has(k) && b.t !== 'o' && (a.t === 'door' || b.t === 'door' || a.room === b.room)) { seen.add(k); q.push(k); } });
    const cut = Object.keys(H).filter(k => H[k].t !== 'o' && !seen.has(k)); assert.deepEqual(cut, [], np + ' heroes: spaces cut off');
    assert.ok(G.starts.length >= 4, 'start spaces');
    // foes of every room, this party size: the spots on the plan add up to the adventure's table
    const name = (m, e) => m + (e ? ' elite' : ''), want = {}, got = {};
    Object.keys(s.foes).forEach(c => { want[c] = String(s.foes[c]).split(';').flatMap(p => { const [, m, rest] = /^\s*(\w+)\s+(.*)$/.exec(p), x = rest.split('/'); return (x[np - 2] || x[0]).trim().split('+').flatMap(y => { const z = /^(\d+)([ne])$/.exec(y.trim()); return z ? Array(+z[1]).fill(name(m, z[2] === 'e')) : []; }); }).sort(); got[c] = []; });
    G.place.filter(p => p.L.m).forEach(p => got['abcde'[(p.L.born || 1) - 1]].push(name(p.L.m, p.elite)));
    Object.values(got).forEach(l => l.sort()); assert.deepEqual(got, want, np + ' heroes');
  }
});
test('adventure 5: the green trap muddles and poisons', () => {
  const G = E.newScenario(305, party(2), { seed: 1 }), k = Object.keys(G.hex).find(x => G.hex[x].tc2), h = E.heroes(G)[0]; assert.ok(k);
  const from = E.nb(k).find(x => G.hex[x] && G.hex[x].t === 'f'); h.pos = from; E._t.walk(G, h, [k], {}); assert.ok(h.cond.mud && h.cond.poi);
});
