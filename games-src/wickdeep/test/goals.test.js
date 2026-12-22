// node test/goals.test.js: secret goal deal. Without the list nothing changes; with it, no listed goal is dealt and the two dealt goals differ. (after build.py not needed: loads src/ directly)
const test = require('node:test'), assert = require('node:assert');
const { D, C } = require('./load');

test('goalsFor without the list is unchanged', () => {
  const n = D.GOAL.length;
  for (let seed = 0; seed <= 500; seed++) {
    const a = seed % n, b = (a + 1 + (Math.floor(seed / n) % (n - 1))) % n;
    assert.deepStrictEqual(C.goalsFor(seed), [D.GOAL[a].id, D.GOAL[b].id], 'seed ' + seed);
    assert.deepStrictEqual(C.goalsFor(seed, []), C.goalsFor(seed), 'empty list, seed ' + seed);
  }
});

test('two different goals always, with and without a list', () => {
  const lists = [undefined, [], ['g11'], ['g18'], ['g11', 'g18']];
  for (const bad of lists) for (let seed = 0; seed <= 500; seed++) {
    const g = C.goalsFor(seed, bad);
    assert.strictEqual(g.length, 2);
    assert.notStrictEqual(g[0], g[1], 'seed ' + seed + ' list ' + JSON.stringify(bad));
  }
});

test('no listed goal is ever dealt, seeds 0 to 500', () => {
  const lists = [['g11'], ['g18'], ['g11', 'g18']];
  for (const bad of lists) for (let seed = 0; seed <= 500; seed++) {
    for (const id of C.goalsFor(seed, bad)) assert.ok(bad.indexOf(id) < 0, id + ' dealt at seed ' + seed + ' with ' + JSON.stringify(bad));
  }
});
