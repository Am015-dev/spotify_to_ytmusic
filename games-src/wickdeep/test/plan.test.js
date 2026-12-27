// The Hint's planner (src/plan.js): it changes nothing, sees no face-down card, finishes what is weak, and the goal waits for a rule that is due. node --test test/plan.test.js
const test = require('node:test'), assert = require('node:assert'), { D, E, PLAN } = require('./load.js'), road = require('./road.js'), R = globalThis.WDR.pub;
const start = (id, np) => road.start(id, np || 2, 1, -1), O = { seed: 7, pairs: 6, samples: 1 }, state = G => JSON.stringify(Object.assign({}, G, { dopen: 0 }));   // dopen: a list of open doors worked out on first use

test('planning changes nothing in the game', () => {
  const G = start(302); for (let i = 0; i < 12; i++) { const was = state(G), m = PLAN.choose(G, O); assert.ok(state(G) === was); E.apply(G, m); G.ev = []; }
});
test('the order of the face-down cards makes no difference: it never peeks', () => {
  const G = start(304, 3); let n = 0;
  for (let i = 0; i < 14; i++) { const H = E.clone(G); Object.values(H.md).forEach(d => d.draw.reverse()); H.mamd.draw.reverse(); H.figs.forEach(f => f.amd && f.amd.draw.reverse()); const m = PLAN.choose(G, O); assert.deepStrictEqual(PLAN.choose(H, O), m, 'step ' + i); n++; E.apply(G, m); G.ev = []; }
  assert.strictEqual(n, 14);
});
test('the hero I ask for is the hero who gets the cards; what others picked stays', () => {
  const G = start(303, 3), a = PLAN.choose(G, Object.assign({ id: 'h2' }, O)); assert.strictEqual(a.id, 'h2'); E.apply(G, a); assert.strictEqual(PLAN.choose(G, Object.assign({ id: 'h1' }, O)).id, 'h1');
});
test('a time limit is kept (it may only end the look at the plan it is at)', () => { const G = start(306, 4), t = Date.now(); assert.ok(PLAN.choose(G, { ms: 100 })); assert.ok(Date.now() - t < 1500); });
test('beating the last foe of a room, and opening the next, is worth more than waiting', () => {
  const G = start(306), foes = G.figs.filter(f => f.team === 'm'); foes.slice(1).forEach(f => G.figs.splice(G.figs.indexOf(f), 1)); const v = PLAN.value(G); G.figs.splice(G.figs.indexOf(foes[0]), 1); assert.ok(PLAN.value(G) > v);
  const H = E.clone(G); H.hex[Object.keys(H.hex).find(k => H.hex[k].t === 'door')].open = true; assert.ok(PLAN.value(H) > PLAN.value(G));
});
test('adventure 4: the blow that breaks the last stone does not win before the last foes have come', () => {
  const G = start(304); G.figs = G.figs.filter(f => f.team === 'h'); G.pr.f[0] = 1; G.pr.gone.stone = 4; assert.ok(!E.goalState(G)); R.run(G, 'now'); assert.ok(G.figs.some(f => f.team === 'm')); G.figs = G.figs.filter(f => f.team === 'h'); assert.ok(E.goalState(G));
});
// an empty floor: the round is for walking
const { AI } = require('./load.js'), clearFloor = G => { G.figs = G.figs.filter(f => f.team === 'h'); }, open = (G, k) => { G.hex[k].open = true; G.dopen = null; G.hex[k].rooms.forEach(r => E._t.reveal(G, r)); }, shut = G => Object.keys(G.hex).filter(k => G.hex[k].t === 'door' && !G.hex[k].open);
const far = (G, h) => AI.field(G, AI.goalHexes(G))[h.pos];
test('adventure 17: seeing the boss costs nothing, both helpers open the last door and nobody rests before it', () => {
  const G = start(317); clearFloor(G); G.place = G.place.filter(p => p.L.boss); const d = shut(G)[0], h = E.heroes(G)[0], o = E.heroes(G)[1], free = Object.keys(G.hex).filter(k => E.seen(G, k) && G.hex[k].t === 'f' && !E.figAt(G, k)), F = AI.field(G, [d]); free.sort((a, b) => (F[a] || 99) - (F[b] || 99)); h.pos = free[0]; o.pos = free[1];
  const H = E.clone(G); open(H, d); assert.ok(PLAN.value(H) > PLAN.value(G), 'opened ' + PLAN.value(H) + ' shut ' + PLAN.value(G));
  [G, E.clone(G)].forEach((S, i) => { E.heroes(S).forEach(x => { x.disc = x.hand.splice(5); }); let n = 0; while (S.round < 3 && !S.hex[d].open && n++ < 80) { const m = i ? AI.plan(S) : PLAN.choose(S, O); assert.ok(!/rest/.test(m.t), 'rests'); E.apply(S, m); S.ev = []; } assert.ok(S.hex[d].open); });
});
test('adventure 18: a chest is worth its guard, and every turn on an empty floor leads nearer to one', () => {
  const G = start(318); let n = 0, was = {}; shut(G).forEach(k => open(G, k)); E.heroes(G).forEach(h => { was[h.id] = far(G, h); }); while (G.round < 4 && !G.pr.chests.length && !G.figs.some(f => f.team === 'm') && n++ < 200) { E.apply(G, PLAN.choose(G, O)); G.ev = []; } assert.ok(G.pr.chests.length || E.heroes(G).every(h => far(G, h) < was[h.id]));
});
test('a rest on an empty floor gives away the weakest card for a fight, not the best blow', () => {
  const G = start(302), h = E.heroes(G)[0]; clearFloor(G); h.disc = h.hand.splice(0); G.ask = { h: 'lrest', id: h.id }; const w = c => AI.halfValue(G, h, D.CARD[c].top, 1, 1) + AI.halfValue(G, h, D.CARD[c].bot, 0, 1), c = AI.choose(G).c; assert.ok(h.disc.every(x => w(x) >= w(c)));
});
test('where the boss alone decides (17, 22) the helper goes for the boss; elsewhere he does not outweigh the goal', () => {
  const alone = D.PUB_LIST.filter(s => R.alone({ sc: s.id })).map(s => s.pub); assert.deepStrictEqual(alone, [17, 22]);
  const G = start(322, 3), hurt = type => { const H = E.clone(G), f = H.figs.find(x => x.type === type); f.hp -= 2; return PLAN.value(H) - PLAN.value(G); }; assert.ok(hurt('matron') > hurt('banditB'));
});
test('one thing left to break (12): walking to it is worth more, however far the friends are behind', () => {
  const G = start(312, 3), o = G.figs.find(f => f.kind === 'obj'); clearFloor(G); if (!G.figs.includes(o)) G.figs.push(o); G.place = [];
  const F = AI.field(G, AI.spots([o])), far = Object.keys(F).filter(k => F[k] >= 7 && !E.figAt(G, k)), near = Object.keys(F).find(k => F[k] === 4 && !E.figAt(G, k)), h = E.heroes(G); h.forEach((x, i) => { x.pos = far[i]; });
  const v = PLAN.value(G); h[0].pos = near; assert.ok(PLAN.value(G) > v);
});
