// The Old Well: 150 layings of each depth come out right, differ from each other, and the computer heroes can finish them. node test/delve.test.js
const assert = require('node:assert'), { D, E, AI } = require('./load'); const seen = {}, goals = {}, regs = {}; let t0 = Date.now(), win = [0, 0, 0], n = [0, 0, 0];
for (let s = 1; s <= 150; s++) for (const d of [1, 2, 3]) {
  const x = D.mkDelve(s * 37, d); assert.ok(x, 'no laying for seed ' + s + ' depth ' + d); const k = x.reg + x.map.join('|'); assert.ok(!seen[k], 'same dungeon twice'); seen[k] = 1; goals[x.goal.t] = 1; regs[x.reg] = 1;
  assert.deepEqual(D.mkDelve(s * 37, d).map, x.map, 'the same seed lays the same rooms');
  if (s <= 24) { const G = E.newScenario(200 + d, ['warden', 'ringer', 'lamp'].map(c => ({ cls: c, lvl: d + 1 })), { seed: s }); let i = 0; while (!G.done) { assert.ok(++i < 9000, 'stuck seed ' + s); E.apply(G, AI.choose(G)); G.ev = []; const v = E.checkInvariants(G); assert.ok(!v.length, v.join()); } n[d - 1]++; win[d - 1] += G.done.won ? 1 : 0; }
}
assert.ok(Object.keys(goals).length >= 4 && Object.keys(regs).length === 11); console.log('delve ok: 450 dungeons,', Object.keys(goals).join(' '), '· won by depth', win.map((w, i) => Math.round(w / n[i] * 100) + '%').join(' '), (Date.now() - t0) / 1000 + ' s');
