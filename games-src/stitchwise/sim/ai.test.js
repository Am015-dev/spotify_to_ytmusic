// Computer skill scale and styles. node --test sim/ai.test.js (under 60 seconds)
const test = require('node:test'), assert = require('node:assert');
const L = require('./lib.js');

// one full game: seat 0 plays a, seat 1 plays b; swCheck after every move
function game(a, b, seed) {
  const G = L.swNew({ seed, first: seed % 2 }), rnd = L.swRng(seed + 3);
  let n = 0;
  while (!G.over) {
    if (++n > 400) throw new Error(`stuck seed ${seed}`);
    const s = L.swWho(G), m = L.aiMove(G, s === 0 ? a : b, rnd);
    const r = L.swApply(G, m);
    if (!r.ok) throw new Error(`illegal ${JSON.stringify(m)} (${r.why}) seed ${seed}`);
    const e = L.swCheck(G);
    if (e) throw new Error(`invariant ${e} seed ${seed}`);
  }
  return G;
}

// share of games won by a, alternating seats; seeds are fixed so the result is repeatable
function winShare(a, b, games, base) {
  let w = 0;
  for (let i = 0; i < games; i++) {
    const seat = i % 2, G = seat === 0 ? game(a, b, base + i) : game(b, a, base + i);
    if (L.swWinner(G) === seat) w++;
  }
  return w / games;
}

test('k 100 beats k 50 and k 50 beats k 0', () => {
  assert.ok(winShare(L.aiSkill(100), L.aiSkill(50), 40, 3000) > .5, 'k100 vs k50');
  assert.ok(winShare(L.aiSkill(50), L.aiSkill(0), 40, 4000) > .5, 'k50 vs k0');
});

test('k 100 plays the same moves as hard', () => {
  for (let i = 0; i < 4; i++) {
    const seed = 500 + i, first = i % 2;
    const A = L.swNew({ seed, first }), B = L.swNew({ seed, first }), rA = L.swRng(9), rB = L.swRng(9);
    let n = 0;
    while (!A.over) {
      if (++n > 400) throw new Error('stuck');
      const m1 = L.aiMove(A, 'hard', rA), m2 = L.aiMove(B, L.aiSkill(100), rB);
      assert.deepStrictEqual(m2, m1, `seed ${seed} move ${n}`);
      L.swApply(A, m1); L.swApply(B, m2);
    }
  }
});

test('the skill scale has the stated end points', () => {
  assert.deepStrictEqual(L.aiSkill(0), { n: 34, g: .35, r: 0, l: 1, p: 1, st: null });
  assert.deepStrictEqual(L.aiSkill(100), { n: 0, g: 0, r: .55, l: 0, p: 0, st: null });
  assert.ok(L.aiSkill(50).n > 0 && L.aiSkill(50).n < 34, 'noise falls smoothly');
});

test('styles stay in the band: each wins 42 percent or more against k 100 without a style', () => {
  for (const st of ['big', 'thrift', 'rich', 'tidy', 'quick']) {
    const share = winShare(L.aiSkill(100, st), L.aiSkill(100), 40, 6000);
    assert.ok(share >= .42, `${st} wins ${(share * 100).toFixed(1)} percent`);
  }
});
