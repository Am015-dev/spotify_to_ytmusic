// node test/walls.test.js: one position per rule the printed plans of the road need (walls.js, pubrules.js).
const test = require('node:test'), assert = require('node:assert');
const { D, E, AI } = require('./load'); require('../src/pubevents.js'); require('../src/pubcamp.js');
const W = global.WDR, T = E._t, RC = (r, c) => E.K(c - (r - (r & 1)) / 2, r);
const game = (id, n, o) => { const G = E.newScenario(id, ['warden', 'ringer', 'lamp', 'ratter'].slice(0, n).map(cls => ({ cls, lvl: 5 })), Object.assign({ seed: 1 }, o)); G.pushAsk = false; G.blockAsk = false; return G; };
const open = G => { Object.keys(G.hex).forEach(k => { const h = G.hex[k]; if (h.t === 'door') { h.open = true; delete h.lock; h.rooms.forEach(r => T.reveal(G, r)); } }); G.dopen = null; return G; };
const bare = G => { G.figs = G.figs.filter(f => f.kind === 'hero'); return G; };
const foe = (G, m, k, elite) => { T.spawn(G, { k, L: { m }, elite }); return G.figs[G.figs.length - 1]; };
const plain = (G, k) => { const h = G.hex[k]; h.t = 'f'; delete h.ob; delete h.tr; h.coin = 0; };
// the wall sides read off the board pictures: [row, col, row, col]
const SIDES = {
  302: [[5, 4, 5, 3], [7, 4, 7, 3]], 305: [[7, 3, 8, 4], [8, 2, 9, 2], [11, 8, 11, 7], [13, 8, 13, 7]], 307: [[9, 3, 9, 2], [11, 3, 11, 2], [13, 3, 13, 2]], 309: [[0, 4, 0, 3], [2, 4, 2, 3], [6, 4, 6, 3], [8, 4, 8, 3]],
  312: [[2, 4, 2, 5], [4, 4, 4, 5], [8, 4, 8, 5], [10, 4, 10, 5]], 313: [[10, 2, 10, 3], [12, 2, 12, 3]], 315: [[9, 1, 9, 2], [9, 6, 9, 7], [13, 1, 13, 2], [13, 6, 13, 7]], 318: [[8, 5, 8, 4], [10, 5, 10, 4]],
  321: [[9, 3, 9, 2], [11, 3, 11, 2], [13, 3, 13, 2], [16, 5, 16, 4], [18, 5, 18, 4]], 325: [[9, 4, 9, 3], [13, 4, 13, 3]],
};
test('walls stand where the boards show them, and nowhere else', () => { const got = {}; D.PUB_LIST.forEach(s => { const G = game(s.id, 2), l = W.walls(G).map(w => [w.a, w.b].sort().join(' ')).sort(); if (l.length) got[s.id] = l; }); const want = {}; for (const id in SIDES) want[id] = SIDES[id].map(s => [RC(s[0], s[1]), RC(s[2], s[3])].sort().join(' ')).sort(); assert.deepStrictEqual(got, want); });
test('a wall stops walking, flying, jumping, range, sight and pushing: hero and foe alike', () => {
  const G = bare(open(game(302, 2))), a = RC(5, 4), b = RC(5, 3), h = E.heroes(G)[0]; [a, b].forEach(k => plain(G, k)); h.pos = a; E.heroes(G)[1].pos = RC(0, 6);
  assert.strictEqual(E.dist(a, b), 1); assert.strictEqual(E.dist(a, b, G), 2); assert.ok(E.rdist(G, a, b) === 2);
  for (const o of [{ hero: 1 }, { hero: 1, jump: 1 }, { fly: 1 }]) { assert.ok(!(b in E.reach(G, h, 1, o))); assert.ok(b in E.reach(G, h, 2, o)); }   // through the open door
  const m = foe(G, 'rat', b); assert.ok(!E.attackTargets(G, h, { t: 'atk', v: 2 }).length); assert.ok(!E.aoeOptions(G, h, { aoe: 'cleave2' in D.AOE ? 'cleave2' : Object.keys(D.AOE).find(k => D.AOE[k].melee) }).some(o => o.ids.includes(m.id)));
  assert.ok(!(a in E.reach(G, m, 1, {})) && !(a in E.reach(G, m, 1, { fly: 1 })));
  const p = RC(5, 5); h.pos = p; m.pos = a; T.shove(G, h, m, 1, 1); assert.notStrictEqual(m.pos, b);   // pushed at the wall: along it or not at all
  T.damage(G, h, 0, null);
});
test('nobody sees through a wall, and what appears does not appear behind it', () => {
  const G = bare(open(game(325, 2))), a = RC(9, 3), b = RC(9, 4), far = RC(9, 6), h = E.heroes(G)[0]; [a, b, far].forEach(k => plain(G, k)); assert.ok(!E.los(G, RC(9, 0), far)); assert.ok(!E.los(G, a, far)); assert.ok(E.los(G, b, far));
  h.pos = a; W.pub.Q(G); G.pr.at.x = a; W.pub.Q(G).place('rat 1n', '#x'); const m = G.figs[G.figs.length - 1]; assert.strictEqual(m.type, 'rat'); assert.strictEqual(E.rdist(G, a, m.pos), 1);
});
test('18: the four start spaces are the way out', () => { const G = game(318, 2); assert.deepStrictEqual(Object.keys(G.hex).filter(k => G.hex[k].ex).sort(), G.starts.slice().sort()); assert.ok(!E.goalState(G)); G.pr.chests = [7, 6]; G.pr.f = { 0: 1, 1: 1, 2: 1, 3: 1, 4: 1 }; assert.ok(E.goalState(G)); E.heroes(G)[0].pos = RC(8, 6); assert.ok(!E.goalState(G)); });
test('21: a table on two spaces is one thing: one pool, hit from both ends, 1 damage to everybody beside it', () => {
  const G = open(game(321, 2)), end = t => E.nb(t.pos2, G).find(k => G.hex[k] && !E.figAt(G, k) && E.dist(k, t.pos) === 2 && E.stand(G.hex[k])), t = G.figs.find(f => f.pos2 && end(f)), n = G.figs.filter(f => f.tag === 'table').length, [h, h2] = E.heroes(G); assert.strictEqual(n, 5); assert.strictEqual(t.max, 3);
  assert.strictEqual(E.figAt(G, t.pos), t); assert.strictEqual(E.figAt(G, t.pos2), t); G.figs = G.figs.filter(f => f.kind !== 'mon');
  h.pos = end(t); assert.ok(E.attackTargets(G, h, { t: 'atk', v: 1 }).includes(t)); h2.pos = RC(9, 0); const a = h.hp, b = h2.hp; assert.ok(!(t.pos2 in E.reach(G, h, 1, { hero: 1 })));
  T.damage(G, t, 3, h); assert.ok(!E.fig(G, t.id)); assert.strictEqual(h.hp, a - 1); assert.strictEqual(h2.hp, b); assert.ok(!E.figAt(G, t.pos2));
});
test('15: the eight tables too', () => { const G = open(game(315, 4)); assert.strictEqual(G.figs.filter(f => f.kind === 'obj' && f.pos2 && G.hex[f.pos2] && E.dist(f.pos, f.pos2) === 1).length, 8); });
test('5 and 21: one trap, two conditions, both in its words', () => {
  [[305, 'Muddle and Poison', ['mud', 'poi']], [321, 'Poison and Wound', ['poi', 'wnd']]].forEach(([id, words, c]) => { const G = bare(open(game(id, 2))), k = Object.keys(G.hex).find(x => G.hex[x].tc2), h = E.heroes(G)[0]; assert.strictEqual(W.pub.trap(G, G.hex[k]), words); h.pos = E.nb(k, G).find(x => G.hex[x] && E.stand(G.hex[x]) && G.hex[x].t !== 'trap'); const hp = h.hp; T.walk(G, h, [k], {}); assert.ok(h.cond[c[0]] && h.cond[c[1]]); assert.strictEqual(h.hp, hp); assert.strictEqual(G.hex[k].t, 'f'); });
});
test('23: only two blue fans stay for the second round, none for the third; a hero in the stands who hurts a foe loses the nearest one', () => {
  const G = game(323, 3), blue = () => G.figs.filter(f => f.tag === 'fan' && f.team === 'h').length; G.figs.filter(f => f.tag === 'fan').forEach(f => { f.team = 'h'; }); const m = G.figs.find(f => f.kind === 'mon'), l = E.heroes(G).find(h => h.cls !== 'ringer'); T.damage(G, m, 1, l); assert.strictEqual(blue(), 7);
  G.figs = G.figs.filter(f => f.kind !== 'mon'); W.pub.run(G, 'start'); assert.strictEqual(blue(), 2); assert.strictEqual(G.figs.filter(f => f.kind === 'mon').length, 3); G.figs = G.figs.filter(f => f.kind !== 'mon'); G.round++; W.pub.run(G, 'start'); assert.strictEqual(blue(), 0);
});
test('20: a letter is looted like a coin; the gift is written down by the campaign, the crates are not', () => {
  const G = bare(game(320, 2)), h = E.heroes(G)[0], at = l => Object.keys(G.hex).find(k => G.hex[k].lot === l), F = at('F'), A = at('A'); assert.ok(E.stand(G.hex[F])); h.pos = F; T.lootAround(G, h, 0); h.pos = A; T.lootAround(G, h, 0); W.pub.run(G, 'now');
  assert.deepStrictEqual(G.pr.looked, ['F', 'A']); assert.strictEqual(G.pr.goods, 1); assert.deepStrictEqual(G.trItems, [{ id: h.id, item: 'i32' }]); T.finish(G, false); assert.deepStrictEqual(G.done.looted, ['320F']); const N = game(320, 2, { looted: G.done.looted }), left = Object.values(N.hex).filter(x => x.lot).map(x => x.lot); assert.strictEqual(left.length, 11); assert.ok(!left.includes('F'));
});
test('25: a room falls with its doors: nobody enters, on foot or in the air; who was inside loses 10 and stands in the next room', () => {
  const G = open(game(325, 2)), h = E.heroes(G)[0], h2 = E.heroes(G)[1], d = RC(5, 1); bare(G); h.pos = d; h.hp = h.max = 30; h2.pos = RC(7, 2); W.pub.Q(G).collapse(1, 10); assert.strictEqual(h.hp, 20); assert.ok(h.pos !== d && G.hex[h.pos].t !== 'pit'); assert.ok(!E.stand(G.hex[d])); assert.ok(Object.keys(E.reach(G, h2, 9, { hero: 1, jump: 1 })).every(k => !G.hex[k].out)); assert.deepStrictEqual(E.checkInvariants(G), []);
  const N = game(325, 2); W.pub.Q(N).collapse(1, 10); assert.ok(E.heroes(N).every(x => x.pos && !N.hex[x.pos].out || x.exh));   // the door behind was still shut
});
test('10: the poison drifts one space left and comes in on the right', () => { const G = bare(open(game(310, 2))), at = () => Object.keys(G.hex).filter(k => G.hex[k].mark === 'A' && G.hex[k].t === 'trap'), rc = k => { const p = E.P(k); return [p[1], p[0] + (p[1] - (p[1] & 1)) / 2]; }, a = at().map(rc); W.pub.Q(G).trapsDown('A'); const b = at().map(rc), row = r => Object.keys(G.hex).map(rc).filter(x => x[0] === r).map(x => x[1]); const want = a.map(([r, c]) => [r, c === Math.min(...row(r)) ? Math.max(...row(r)) : c - 1].join()).sort(); assert.deepStrictEqual(b.map(String).sort(), want); });
test('11: the lever goes down when a turn ends on it, one spider at every B and C, the water moves the middle room one left, out one by one', () => {
  const G = bare(open(game(311, 3))), [h, h2, h3] = E.heroes(G), L = Object.keys(G.hex).find(k => G.hex[k].ob), X = Object.keys(G.hex).filter(k => G.hex[k].ex); assert.strictEqual(X.length, 5); h.pos = L; h2.pos = RC(9, 5); h3.pos = RC(1, 1); assert.ok(!(X[1] in E.reach(G, h2, 3, { hero: 1 })), 'the way out opens with the lever');
  W.turnEnd(G, h); W.pub.run(G, 'now'); const s = G.figs.filter(f => f.type === 'spider'); assert.strictEqual(s.filter(f => f.elite).length, 2); assert.strictEqual(s.length, 4); s.forEach(f => assert.ok(/B|C/.test(G.hex[f.pos].mark)));
  G.figs = G.figs.filter(f => f.kind === 'hero'); W.pub.run(G, 'end'); assert.strictEqual(h2.pos, RC(9, 4)); assert.strictEqual(h3.pos, RC(1, 1)); assert.strictEqual(h.pos, L);
  E.heroes(G).forEach(x => { x.pos = RC(9, 6); assert.ok(!E.goalState(G)); T.walk(G, x, [RC(9, 7)], {}); assert.ok(x.away && !x.pos); }); assert.ok(!W.lost(G, E.goal(G))); T.checkEnd(G); assert.ok(G.done.won); assert.ok(G.done.res.every(r => !r.exh));
});
test('13: a bat beside the slime at A every other round, from the round after the door on, while it lives', () => { const G = open(game(313, 2)), n = () => G.figs.filter(f => f.type === 'bat').length; W.pub.run(G, 'now'); const got = []; for (let i = 0; i < 4; i++) { const a = n(); G.round++; W.pub.run(G, 'start'); got.push(n() - a); } assert.deepStrictEqual(got, [1, 0, 1, 0]); G.figs = G.figs.filter(f => f.mk !== 'A'); G.round++; const a = n(); W.pub.run(G, 'start'); assert.strictEqual(n(), a); });
test('13 and 14: one hero down is not the end', () => [313, 314].forEach(id => { const G = game(id, 3); T.exhaust(G, E.heroes(G)[1], 'hp'); assert.ok(!W.lost(G, E.goal(G))); }));
test('17: from GAP to LAND for 4 moves, one way, for foes too; no shot crosses', () => {
  const G = game(317, 2), g1 = Object.keys(G.hex).filter(k => G.hex[k].gap === 1), g2 = Object.keys(G.hex).filter(k => G.hex[k].gap === 2), h = E.heroes(G)[0]; assert.strictEqual(g1.length + g2.length, 4); assert.ok(G.rev[G.hex[g2[0]].room]); h.pos = g1[0]; assert.strictEqual(E.reach(G, h, 4, { hero: 1 })[g2[1]].c, 4); assert.strictEqual(E.reach(G, h, 4, { hero: 1, jump: 1 })[g2[1]].c, 4); assert.ok(!(g2[0] in E.reach(G, h, 3, { hero: 1 }))); assert.strictEqual(E.rdist(G, g1[0], g2[0]), 99); assert.ok(!E.los(G, g1[0], g2[0])); h.pos = g2[0]; assert.ok(!(g1[0] in E.reach(G, h, null, { hero: 1 })));
  const F = AI.field(G, [g2[0]]); assert.strictEqual(F[g1[0]] > 0, true); assert.strictEqual(game(317, 4).figs.filter(f => f.type === 'ghoul').length, 6);
});
test('every space of every plan can be reached on foot', () => D.PUB_LIST.forEach(s => {
  const G = open(game(s.id, 4)); if (G.pr.f && D.SCEN[s.id].leave != null) G.pr.f[0] = 1; const q = G.starts.concat(E.heroes(G).map(h => h.pos)), seen = new Set(q); while (q.length) W.steps(G, q.shift()).forEach(k => { const h = G.hex[k]; if (h && !seen.has(k) && E.stand(h)) { seen.add(k); q.push(k); } });
  assert.ok(Object.values(G.hex).every(h => h.t === 'door' ? h.rooms.length : Number.isInteger(h.room)), s.id + ': a space without a room'); const lost = Object.keys(G.hex).filter(k => E.stand(G.hex[k]) && !seen.has(k)); assert.strictEqual(lost.length, s.id === 322 ? 2 : 0, s.id + ' ' + lost);   // 322: the board walls its two archers in
}));
