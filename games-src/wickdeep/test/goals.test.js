// node test/goals.test.js: secret goal deal. Without the list nothing changes; with it, no listed goal is dealt and the two dealt goals differ. (after build.py not needed: loads src/ directly)
const test = require('node:test'), assert = require('node:assert');
const { D, E, C } = require('./load'), T = E._t;

test('goalsFor without the list is unchanged', () => {
  const n = D.GOAL.length;
  for (let seed = 0; seed <= 500; seed++) {
    const a = seed % n, b = (a + 1 + (Math.floor(seed / n) % (n - 1))) % n;
    assert.deepStrictEqual(C.goalsFor(seed), [D.GOAL[a].id, D.GOAL[b].id], 'seed ' + seed);
    assert.deepStrictEqual(C.goalsFor(seed, []), C.goalsFor(seed), 'empty list, seed ' + seed);
  }
});

test('two different goals always, with and without a list', () => {
  const lists = [undefined, [], ['b20'], ['b30'], ['b20', 'b30']];
  for (const bad of lists) for (let seed = 0; seed <= 500; seed++) {
    const g = C.goalsFor(seed, bad);
    assert.strictEqual(g.length, 2);
    assert.notStrictEqual(g[0], g[1], 'seed ' + seed + ' list ' + JSON.stringify(bad));
  }
});

test('no listed goal is ever dealt, seeds 0 to 500', () => {
  const lists = [['b20'], ['b30'], ['b20', 'b30']];
  for (const bad of lists) for (let seed = 0; seed <= 500; seed++) {
    for (const id of C.goalsFor(seed, bad)) assert.ok(bad.indexOf(id) < 0, id + ' dealt at seed ' + seed + ' with ' + JSON.stringify(bad));
  }
});

// ---- each of the 32 conditions, met and not met, counted by the engine from what really happens
const hx = (r, c) => (c - (r - (r & 1)) / 2) + ',' + r, MID = hx(4, 5), NEAR = E.nb(MID), FAR = hx(4, 9);
let SID = 970;
function arena(foes, o) {
  o = o || {}; const id = SID++; D.SCEN[id] = { id, n: 't', map: ['.S.S.......'].concat(Array.from({ length: 8 }, () => '...........')), legend: {}, goal: { t: 'survive', n: 99 }, intro: [], lines: {} };
  const G = E.newScenario(id, ['warden', 'ringer'].map(cls => ({ cls, lvl: 1, items: o.items || [] })), { seed: 5, hands: true }), f = E.fig(G, 'h0'), g = E.fig(G, 'h1'); f.pos = MID; g.pos = hx(8, 1);
  G.nocoin = o.coins ? 0 : 1; G.mamd.draw = Array.from({ length: 40 }, () => ({ v: 0 })); f.amd.draw = G.mamd.draw.slice(); g.amd.draw = G.mamd.draw.slice();
  const ms = (foes || []).map(([type, k, hp, x]) => { const m = Object.assign({ id: 'm' + (G.uid++), kind: 'mon', team: 'm', type, elite: false, pos: k, hp, max: hp, cond: {}, rnd: {}, num: G.uid }, x); G.figs.push(m); return m; });
  G.gt = {}; f.sel = f.hand.slice(0, 2); G.cur = f.id; G.act = { id: f.id, step: 'first', used: [], q: [], i: 0 }; G.ask = { h: 'first', id: f.id }; return { G, f, g, ms };
}
const end = (G) => { T.finish(G, true); return G.done.res; };
const met = (n, G, who) => D.GOAL_BY['b' + String(n).padStart(2, '0')].test(end(G)[who || 0]);
const hit = (G, a, t, v, o) => T.doAttack(G, a, t, Object.assign({ t: 'atk', v }, o || {}));
const lostHalf = (G, f) => { G.act = { id: f.id, step: 'first', used: [], q: [], i: 0, cur: { c: f.hand[0], h: 'top', lost: true, did: true } }; T.cardDone(G, f); };
const over = (G, f) => { G.act = null; T.endHeroTurn(G, f); };
const CASE = {
  1: [n => { const { G, f, ms } = arena([['ogre', NEAR[0], 9]]); hit(G, ms[0], f, 6); G.ask = G.pend; G.pend = null; E.apply(G, E.validMoves(G).find(m => m.t === 'block')); return met(n, G); }, n => { const { G, f, ms } = arena([['ogre', NEAR[0], 9]]); hit(G, ms[0], f, 3); G.ask = G.pend; G.pend = null; if (G.ask) E.apply(G, E.validMoves(G).find(m => /^block/.test(m.t)) || { t: 'take' }); return met(n, G); }],
  2: [n => { const { G, f } = arena(); f.pos = hx(4, 0); over(G, f); return met(n, G); }, n => { const { G, f } = arena(); over(G, f); return met(n, G); }],
  3: [n => { const { G, g } = arena(); g.coins = 2; return met(n, G); }, n => met(n, arena().G)],
  4: [n => { const { G, f, g, ms } = arena([['ogre', NEAR[0], 9]]); g.pos = NEAR[1]; hit(G, g, ms[0], 2); hit(G, f, ms[0], 20); return met(n, G); }, n => { const { G, f, ms } = arena([['ogre', NEAR[0], 9]]); hit(G, f, ms[0], 20); return met(n, G); }],
  5: [n => { const { G, f } = arena(); T.walk(G, f, [NEAR[0]], {}); return met(n, G); }, n => { const { G, f } = arena([['ogre', NEAR[3], 9]]); T.walk(G, f, [NEAR[0]], {}); return met(n, G); }],
  6: [n => { const { G, f, ms } = arena([['rat', NEAR[0], 1]]); hit(G, f, ms[0], 5); return met(n, G); }, n => { const { G, f, g, ms } = arena([['rat', NEAR[0], 1], ['rat', NEAR[1], 1]]); g.pos = NEAR[2]; hit(G, f, ms[0], 5); hit(G, g, ms[1], 5); return met(n, G); }],
  7: [n => met(n, arena().G), n => { const { G, f, ms } = arena([['ogre', NEAR[0], 9]]); hit(G, ms[0], f, 6); G.ask = G.pend; G.pend = null; E.apply(G, E.validMoves(G).find(m => m.t === 'block')); return met(n, G); }],
  8: [n => met(n, arena().G), n => { const { G, f } = arena(); T.damage(G, f, Math.floor(f.max / 2) + 1, null, true); return met(n, G); }],
  9: [n => { const { G, f } = arena(); f.coins = 2; return met(n, G); }, n => { const { G, f, g } = arena(); f.coins = g.coins = 2; return met(n, G); }],
  10: [n => met(n, arena().G), n => { const { G, f } = arena(); T.damage(G, f, 1, null, true); return met(n, G); }],
  11: [n => { const { G, f, ms } = arena([['rat', NEAR[0], 1]]); f.cond.mud = 1; hit(G, f, ms[0], 5); return met(n, G); }, n => { const { G, f, ms } = arena([['rat', NEAR[0], 1]]); hit(G, f, ms[0], 5); return met(n, G); }],
  12: [n => { const { G, f } = arena(); lostHalf(G, f); T.tally(G, { e: 'turn', id: 'h0' }); lostHalf(G, f); return met(n, G); }, n => { const { G, f } = arena(); lostHalf(G, f); f.lrests = 1; lostHalf(G, f); return met(n, G); }],
  13: [n => { const { G, f, ms } = arena([['ogre', NEAR[0], 9]]); f.lrest = true; G.blockAsk = false; hit(G, ms[0], f, 2); return met(n, G); }, n => { const { G, f, ms } = arena([['ogre', NEAR[0], 9]]); G.blockAsk = false; hit(G, ms[0], f, 2); return met(n, G); }],
  14: [n => { const { G, f } = arena(); f.hp = 3; return met(n, G); }, n => { const { G, f } = arena(); f.hp = 4; return met(n, G); }],
  15: [n => { const { G, f, ms } = arena([['rat', NEAR[0], 1]], { coins: 1 }); hit(G, f, ms[0], 5); T.lootAround(G, f, 1); return met(n, G); }, n => { const { G, f, ms } = arena([['rat', NEAR[0], 1]], { coins: 1 }); hit(G, f, ms[0], 5); T.tally(G, { e: 'turn', id: 'h0' }); T.lootAround(G, f, 1); return met(n, G); }],
  16: [n => { const { G, f, ms } = arena([['rat', NEAR[0], 1]]); hit(G, f, ms[0], 5); return met(n, G); }, n => { const { G, f, ms } = arena([['rat', NEAR[0], 1], ['rat', NEAR[1], 1]]); T.damage(G, ms[0], 9, null); hit(G, f, ms[1], 5); return met(n, G); }],
  17: [n => { const { G, f } = arena(); f.kills = 3; return met(n, G); }, n => { const { G, f } = arena(); f.kills = 4; return met(n, G); }],
  18: [2, 1].map(k => n => { const { G, f } = arena([['ogre', NEAR[0], 9], ['ogre', NEAR[1], 9]].slice(0, k)); G.hex[NEAR[3]].coin = 1; G.act = { id: f.id, step: 'first', used: [f.hand[0]], q: E.parse('L1'), i: 0, hist: [], cur: { c: f.hand[0], h: 'bot' } }; T.runActions(G, f); return met(n, G); }),
  19: [3, 2].map(k => n => { const { G, f, ms } = arena([0, 1, 2].slice(0, k).map(i => ['rat', NEAR[i], 9])); G.blockAsk = false; ms.forEach(m => hit(G, m, f, 0)); return met(n, G); }),
  20: [false, true].map(elite => n => { const { G, f, ms } = arena([['rat', NEAR[0], 1, { elite }]]); hit(G, f, ms[0], 5); return met(n, G); }),
  21: ['i10', 'i11'].map(it => n => { const { G, f } = arena([], { items: [it] }); T.tally(G, { e: 'item', id: f.id, item: it }); return met(n, G); }),
  22: [n => { const { G, f } = arena(); lostHalf(G, f); lostHalf(G, f); return met(n, G); }, n => { const { G, f } = arena(); lostHalf(G, f); return met(n, G); }],
  23: [n => { const { G, f } = arena(); over(G, f); return met(n, G); }, n => { const { G, f, g } = arena(); g.pos = NEAR[0]; over(G, f); return met(n, G); }],
  24: [5, 4].map(k => n => { const { G, f } = arena(); f.kills = k; return met(n, G); }),
  25: [0, 1].map(k => n => { const { G, f } = arena(); if (k) T.finishLongRest(G, f, null); return met(n, G); }),
  26: [n => { const { G, f, g } = arena(); g.pos = NEAR[0]; over(G, f); return met(n, G); }, n => { const { G, f } = arena(); over(G, f); return met(n, G); }],
  27: [n => { const { G, f, ms } = arena([['ogre', NEAR[0], 9], ['rat', hx(4, 8), 1]]); hit(G, f, ms[1], 5, { r: 4 }); return met(n, G); }, n => { const { G, f, ms } = arena([['ogre', NEAR[0], 9], ['rat', NEAR[1], 1]]); hit(G, f, ms[1], 5); return met(n, G); }],
  28: [n => met(n, arena().G), n => { const { G, f } = arena(); E.apply(G, { t: 'half', c: f.sel[0], h: 'top', basic: 1 }); return met(n, G); }],
  29: [0, 1].map(k => n => { const { G } = arena(); if (k) T.tally(G, { e: 'srest', id: 'h0' }); return met(n, G); }),
  30: [1, 0].map(k => n => { const { G, f } = arena(); if (k) T.tally(G, { e: 'reveal', room: G.hex[MID].room }); over(G, f); return met(n, G); }),
  31: [1, 0].map(k => n => { const { G, f, ms } = arena([['ogre', NEAR[0], 9]]); if (k) f.cond.poi = 1; T.addCond(G, ms[0], 'mud'); return met(n, G); }),
  32: [n => { const { G, f } = arena(); T.exhaust(G, f, 'cards'); return met(n, G); }, n => { const { G, f, g } = arena(); T.exhaust(G, g, 'cards'); T.exhaust(G, f, 'cards'); return met(n, G); }]
};
D.GOAL.forEach((x, i) => test(x.id + ' ' + x.text, () => { assert.strictEqual(x.c, 1); assert.ok(CASE[i + 1][0](i + 1), 'met'); assert.ok(!CASE[i + 1][1](i + 1), 'not met'); }));
test('a save that holds an old goal id still ends', () => { const c = C.newCamp(['warden', 'ringer']); assert.ok(C.result(c, 1, { won: true, round: 3, res: [{ xp: 0, gold: 0, goal: 'g14' }, { xp: 0, gold: 0 }] }).won); });
