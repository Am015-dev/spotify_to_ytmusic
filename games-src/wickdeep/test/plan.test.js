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
