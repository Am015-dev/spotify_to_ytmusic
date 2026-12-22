// Computer plays for the stop rule and uses its tool. node --test sim/airule.test.js (under 60 seconds)
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const L = require('./lib.js');

const journey = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'journey.json'), 'utf8'));
const stop = n => journey.stops[n - 1];
// level: a skill object; norule switches the stop-rule value off for the comparison
const ai = (norule) => Object.assign(L.aiSkill(100), { norule: !!norule });

// one game with swCheck after every move; returns the final state
function play(rule, a, b, seed, tool) {
  const G = L.swNew({ seed, first: seed % 2, rule, tool });
  const rnd = L.swRng(seed + 7);
  let n = 0, used = 0;
  while (!G.over) {
    if (++n > 400) throw new Error(`stuck seed ${seed}`);
    const s = L.swWho(G), m = L.aiMove(G, s === 0 ? a : b, rnd);
    if (m && m.t === 'tool') used++;
    const r = L.swApply(G, m);
    if (!r.ok) throw new Error(`illegal ${JSON.stringify(m)} (${r.why}) seed ${seed}`);
    const e = L.swCheck(G);
    if (e) throw new Error(`invariant ${e} seed ${seed}`);
  }
  G.used = used;
  return G;
}

// the rule-aware computer (aware) and the same computer without the rule value (plain) play each other, seats alternating.
// Strong play fills nearly everything in the end, so the test looks at who wins and at what the rule pays.
for (const n of [9, 15, 24, 30]) {
  test(`stop ${n}: the rule-aware computer earns more from the rule`, () => {
    const rule = stop(n).rule; let aware = 0, plain = 0;
    for (let i = 0; i < 60; i++) {
      const seat = i % 2, A = ai(false), P = ai(true), G = seat === 0 ? play(rule, A, P, 100 * n + i) : play(rule, P, A, 100 * n + i);
      const pay = s => n === 15 ? L.swStats(G, s).dry : L.swScore(G, s).ex.reduce((a, x) => a + x[1], 0);
      aware += pay(seat); plain += pay(1 - seat);
    }
    console.log(`stop ${n}: aware ${aware / 60} plain ${plain / 60}`);
    assert.ok(aware > plain, `stop ${n}: aware ${aware} vs plain ${plain}`);
  });
}

test('stop 20: the computer uses its tool in most games', () => {
  const rule = stop(20).rule;
  let used = 0;
  for (let i = 0; i < 20; i++) {
    const G = play(rule, ai(false), ai(false), 2100 + i, ['thimble', 'thimble']);
    if (G.used > 0) used++;
  }
  assert.ok(used >= 11, `tool used in ${used} of 20 games`);
});

journey.stops.forEach((st, idx) => {
  test(`stop ${idx + 1}: two full games with no illegal move`, () => {
    for (let g = 0; g < 2; g++) play(st.rule, ai(false), ai(false), 7000 + idx * 10 + g, null);
  });
});
