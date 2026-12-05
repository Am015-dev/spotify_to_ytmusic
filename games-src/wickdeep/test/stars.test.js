// node --test games-src/wickdeep/test/stars.test.js : scenario stars and the next scenario (shared stage card, shell/gx-stage-end.js)
const test = require('node:test'), assert = require('node:assert');
const { D, C } = require('./load.js');
const SE = require('../../shell/gx-stage-end.js');
const g = Object.keys(D.GOAL_BY)[0], gl = D.GOAL_BY[g];
const res = (exh, goalOk) => ({ id: 'h0', exh, goal: goalOk ? g : null, xp: 0, gold: 0, coins: 0, kills: 0 });
test('stars: loss 0, win 1, no exhaust 2, all goals 3', () => {
  assert.deepStrictEqual(C.starFlags({ won: false, res: [res(false, true)] }), [false, false, false]);
  assert.deepStrictEqual(C.starFlags({ won: true, res: [res(true, false)] }), [true, false, false]);
  assert.deepStrictEqual(C.starFlags({ won: true, res: [res(false, false), res(false, false)] }), [true, true, false]);
});
test('result stores the best stars and reports new ones', () => {
  const c = C.newCamp(['brute', 'tinker'].filter(k => D.HERO[k]).length === 2 ? ['brute', 'tinker'] : Object.keys(D.HERO).slice(0, 2), 1);
  const id = C.available(c)[0];
  const r1 = C.result(c, id, { won: true, round: 5, res: [res(false, false)], items: [] });
  assert.strictEqual(r1.stars, 2); assert.strictEqual(c.stars[id], 2);
  const r2 = C.result(c, id, { won: true, round: 5, res: [res(true, false)], items: [] });
  assert.strictEqual(r2.stars, 1); assert.strictEqual(c.stars[id], 2, 'best kept');
});
test('next scenario: lowest open, not done; null when none', () => {
  const c = C.newCamp(Object.keys(D.HERO).slice(0, 2), 1); const first = C.nextScen(c);
  assert.ok(first != null && !c.done[first]);
  C.result(c, first, { won: true, round: 5, res: [res(false, false)], items: [] });
  const nx = C.nextScen(c); assert.ok(nx == null || (nx !== first && !c.done[nx]));
  c.unlocked.forEach(id => { c.done[id] = true; }); assert.strictEqual(C.nextScen(c), null);
  assert.deepStrictEqual(SE.next([1, 2], 1, () => true), { last: true });
});
