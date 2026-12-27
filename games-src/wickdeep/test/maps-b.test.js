// Printed floor plans of road adventures 10 to 17 (src/maps-b.js): every space reachable, foes per number of heroes as printed, rooms kept apart by walls.
// node test/maps-b.test.js          the checks
// node test/maps-b.test.js games 3  also N bot games per map and party size 2, 3, 4 in turn
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const { D, E } = require('./load');
const ids = [310, 311, 312, 313, 314, 315, 316, 317];
// the printed counts per room are the ones src/pub.js has always had: read them before the floor plans replace them
const printed = {}; fs.readFileSync(path.join(__dirname, '../src/pub.js'), 'utf8').split(/(?=\n  add\(\d+,)/).forEach(t => {
  const n = /^\n  add\((\d+),/.exec(t), f = /foes: (\{[^}]*\})/.exec(t); if (n && f) printed[300 + +n[1]] = vm.runInNewContext('(' + f[1] + ')');
});
const ROOMS = { 310: 3, 311: 3, 312: 2, 313: 3, 314: 2, 315: 3, 316: 1, 317: 3 };
const MARKS = { 310: {}, 311: { B: 2, C: 2 }, 312: { A: 1, B: 1 }, 316: { A: 3, B: 4, C: 2, E: 1 }, 317: { A: 2, B: 2, C: 1 } };
const tally = (o, m, e) => { const k = m + (e ? ' e' : ' n'); o[k] = (o[k] || 0) + 1; };
ids.forEach(id => {
  assert(D.SCEN[id].printed, id + ': floor plan not loaded');
  [2, 3, 4].forEach(np => {
    const G = E.newScenario(id, D.HERO_ORDER.slice(0, np).map(c => ({ cls: c, lvl: 3 })), { seed: 1 }), at = id + ' with ' + np;
    const want = {}, got = {};
    Object.values(printed[id]).forEach(t => global.WDR.pub.foes(t, np).forEach(x => tally(want, x.m, x.e)));
    G.figs.filter(f => f.kind === 'mon' && !(id === 315 && f.type === 'hush')).forEach(f => tally(got, f.type, f.elite));   // 315: the first table already lets one out at four heroes
    G.place.filter(p => p.L.m && !G.rev[G.hex[p.k].room]).forEach(p => tally(got, p.L.m, p.elite));
    if (id === 317 && np === 4) { assert.strictEqual(got['ghoul n'], 1); got['ghoul n'] = 2; }   // printed 7 Chain Ghouls, the box has 6 figures: the last normal one stays out
    assert.deepStrictEqual(got, want, at + ': foes');
    assert.strictEqual(G.rooms, ROOMS[id], at + ': rooms');
    const blocked = new Set(G.place.filter(p => p.L.obj).map(p => p.k).concat(G.figs.filter(f => f.kind === 'obj').map(f => f.pos))); G.figs.forEach(f => f.pos2 && blocked.add(f.pos2));
    const free = k => { const h = G.hex[k]; return h && h.t !== 'o' && h.t !== 'pit' && !blocked.has(k); };
    G.starts.forEach(s => {
      const seen = new Set([s]), q = [s];
      while (q.length) global.WDR.steps(G, q.pop()).forEach(k => { if (free(k) && !seen.has(k)) { seen.add(k); q.push(k); } });
      const lost = Object.keys(G.hex).filter(k => free(k) && !seen.has(k)); assert.strictEqual(lost.length, 0, at + ': unreachable ' + lost);
      blocked.forEach(k => assert(E.nb(k, G).some(n => seen.has(n)), at + ': a table or pillar nobody can reach ' + k));
    });
    assert(G.starts.length >= np, at + ': start spaces');
    const marks = {}; Object.values(G.hex).forEach(h => { if (h.mark && h.t !== 'trap') marks[h.mark] = (marks[h.mark] || 0) + 1; });
    Object.entries(MARKS[id] || {}).forEach(([m, n]) => assert.strictEqual(marks[m], n, at + ': mark ' + m));
  });
});
console.log('maps-b: ' + ids.length + ' floor plans, 2/3/4 heroes: PASS');
if (process.argv[2] === 'games') {
  const { play } = require('./road'), N = +process.argv[3] || 3, only = process.argv[4] ? process.argv[4].split(',').map(Number) : ids;
  only.forEach(id => {
    const out = [];
    for (let i = 0; i < N; i++) {
      const np = 2 + i % 3, t = Date.now();
      try { const { G, far } = play(id, np, 11 + i, 0, 'plan'); out.push(np + 'h ' + (G.done ? G.done.won ? 'won' : 'lost' : 'no end') + ' r' + G.round + ' ' + Math.round(100 * far) + '% ' + Math.round((Date.now() - t) / 1000) + 's'); }
      catch (e) { out.push(np + 'h ERROR ' + e.message); }
    }
    console.log(id, out.join(' | '));
  });
}
