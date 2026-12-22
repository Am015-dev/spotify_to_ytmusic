// node --test games-src/wickdeep/test   (SIM_N=5000 by default; SIM_N=500 for a quick run)
const test = require('node:test'), assert = require('node:assert');
const { spawnSync } = require('child_process'), path = require('path');
const { D, E } = require('./load'), { play, run } = require('./sim');

function mk(sc) { const G = E.newScenario(sc || 1, [{ cls: 'warden' }, { cls: 'ringer' }], { seed: 11 }); Object.values(G.hex).forEach(h => { if (h.ob && h.ob.t === 'candle') h.ob.lit = 0; }); return G; }   // plain ground: a lit candle would add 1 (test/regions.test.js covers that)
function freeNear(G, k, n) { const out = []; const q = [k], seen = { [k]: 1 }; while (q.length && out.length < n) { const c = q.shift(); E.nb(c).forEach(x => { if (seen[x] || !G.hex[x]) return; seen[x] = 1; if (G.hex[x].t === 'f' && !E.figAt(G, x)) { out.push(x); q.push(x); } }); } return out; }
function mon(G, type, pos, hp) { const st = D.monStats(type, G.L, false); const f = { id: 'mt' + G.figs.length, kind: 'mon', team: 'm', type, elite: false, pos, hp: hp == null ? st.hp : hp, max: st.hp, cond: {}, rnd: {}, num: 9 + G.figs.length }; G.figs.push(f); return f; }

test('existing rules suite (661 checks: counts, initiative, halves, lost/persistent, rests, exhaustion, elements, modifiers, conditions, LOS, doors, campaign)', () => {
  const r = spawnSync(process.execPath, [path.join(__dirname, '..', 'rules-test.js')], { env: Object.assign({}, process.env, { QUICK: '1' }), encoding: 'utf8' });
  assert.strictEqual(r.status, 0, r.stdout.split('\n').filter(l => /FAIL/.test(l)).join('\n'));
});

test('20 monster types, each with its own 8-card ability deck (2 reshuffle cards, every card parses)', () => {
  assert.ok(Object.keys(D.MON).length >= 20);
  Object.keys(D.MON).forEach(t => {
    const deck = D.MDECK[D.MON[t].deck];
    assert.strictEqual(D.MON[t].deck, t, t + ' shares a deck');
    assert.strictEqual(deck.length, 8, t); assert.strictEqual(deck.filter(c => c.sh).length, 2, t);
    deck.forEach(c => assert.ok(E.parse(c.a).every(a => a.t !== '?'), t + ': ' + c.a));
  });
});

test('monster traits: healer, summoner, burrower, piercer, flyer, ranged, shielded, poisoner all present', () => {
  const all = Object.keys(D.MON).map(D.monTraits).flat().join(' ');
  ['Healer', 'Summoner', 'Burrower', 'Pierce', 'Flying', 'Ranged', 'Shield', 'Poisons', 'Retaliate'].forEach(t => assert.ok(all.includes(t), t));
});

test('healer: "h2 r3" heals the most hurt ally in range; plain "h2" heals itself', () => {
  const G = mk(1), spots = freeNear(G, G.starts[0], 3);
  const nun = mon(G, 'nun', spots[0]), rat = mon(G, 'wight', spots[1], 1);
  E.monsterStep(G, nun, E.parse('h2 r3')[0], [], { ai: 1 });
  assert.strictEqual(rat.hp, 3);
  nun.hp = 1; E.monsterStep(G, nun, E.parse('h2')[0], [], { ai: 1 });
  assert.strictEqual(nun.hp, 3);
});

test('summoner: "sum:rat" puts a new Mire Rat next to the Rat Mother', () => {
  const G = mk(1), spots = freeNear(G, G.starts[0], 2), m = mon(G, 'mother', spots[0]);
  const before = G.figs.filter(f => f.type === 'rat' && f.pos).length;
  E.monsterStep(G, m, E.parse('sum:rat')[0], [], { ai: 1 });
  const rats = G.figs.filter(f => f.type === 'rat' && f.pos);
  assert.strictEqual(rats.length, before + 1); assert.strictEqual(E.dist(rats[rats.length - 1].pos, m.pos), 1);
});

test('burrower moves like a flyer (ignores rocks and traps); lancer pierces 2 (elite 3)', () => {
  const G = mk(1), spots = freeNear(G, G.starts[0], 2);
  assert.ok(E.monInfo(G, mon(G, 'mole', spots[0])).fly);
  assert.strictEqual(E.monInfo(G, mon(G, 'lancer', spots[1])).pierce, 2);
  assert.strictEqual(D.monStats('lancer', 1, true).pierce, 3);
});

test('push after the attacker fell to retaliate does not crash (regression, scenario 24 seed 24001)', () => {
  assert.doesNotThrow(() => play(21, 24001, 'greedy', 2));
  assert.doesNotThrow(() => play(19, 10098, 'greedy', 3));   // splash after the hero fell to retaliation
});

test('variety: every scenario fields 3+ monster types with 3 heroes (2+ with 2), all 20 types used in the campaign', () => {
  const used = {};
  D.SCEN_LIST.forEach(sc => {
    const L = sc.legend, types = n => new Set(Object.keys(L).filter(k => L[k].m && L[k].n && L[k].n[n - 2] !== '-').map(k => L[k].m)).size;
    Object.keys(L).forEach(k => { if (L[k].m) used[L[k].m] = 1; });
    assert.ok(types(3) + (sc.boss ? 1 : 0) >= 3, 'scenario ' + sc.id + ' has ' + types(3) + ' types at 3 heroes');
    assert.ok(types(2) + (sc.boss ? 1 : 0) >= 2, 'scenario ' + sc.id);
  });
  assert.deepStrictEqual(Object.keys(D.MON).filter(t => !used[t]), []);
});

test('auto-play sim: seeded scenarios, greedy + random bots, no stuck/illegal states, every game ends, greedy win rate 30-80%', () => {
  const N = +process.env.SIM_N || 5000, o = run(N);
  assert.deepStrictEqual(o.errors.slice(0, 3), []);
  const wr = o.greedy.w / o.greedy.g;
  assert.ok(wr >= 0.3 && wr <= 0.8, 'greedy win rate ' + wr.toFixed(2));
});

function hitWithItem(itemId) {
  const G = mk(1), r0k = G.starts[2], adj = E.nb(r0k).find(k => G.hex[k] && !E.figAt(G, k) && G.hex[k].t === 'f');
  G.figs.push({ id: 'mz', kind: 'mon', team: 'm', type: 'rat', pos: adj, hp: 30, max: 30, cond: {}, rnd: {}, num: 9 }); G.figs[0].pos = r0k;
  G.figs[0].items = [{ id: itemId, st: 'ok' }]; G.md.rat = G.md.rat || { fam: 'rat', draw: [0, 1, 2, 3, 4, 5, 6, 7], disc: [], cur: null, resh: false, acted: false };
  E.apply(G, { t: 'sel', id: 'h0', cards: ['ww09', 'ww01'] }); E.apply(G, { t: 'sel', id: 'h1', cards: ['br07', 'br04'] });
  while (G.ask && G.ask.id !== 'h0' && !G.done) E.apply(G, require('./load').AI.choose(G));
  E.apply(G, { t: 'half', c: 'ww09', h: 'top' });
  if (G.ask.h === 'target') { E.apply(G, { t: 'item', i: 0 }); E.apply(G, { t: 'tgt', id: 'mz' }); }
  return { G, mz: E.fig(G, 'mz'), h: E.fig(G, 'h0') };
}
test('items with their own effects: condition on hit, pierce, bless; 42 items in 6 slots', () => {
  assert.ok(D.ITEM.length >= 42);
  ['head', 'body', 'legs', 'hand', 'two', 'small'].forEach(s => assert.ok(D.ITEM.some(i => i.slot === s), s));
  const p = hitWithItem('i32'); assert.ok(p.mz.cond.poi, 'Viper Fang poisons');
  assert.ok(!(p.h.armed || []).length, 'on-hit item effect is spent with the attack');
  const w = hitWithItem('i33'); assert.ok(w.mz.cond.wnd, 'Barbed Hook wounds');
  const G = mk(1), f = G.figs[0], n0 = f.amd.draw.length; f.items = [{ id: 'i38', st: 'ok' }];
  E.apply(G, { t: 'sel', id: 'h0', cards: ['ww09', 'ww01'] }); E.apply(G, { t: 'sel', id: 'h1', cards: ['br07', 'br04'] });
  while (G.ask && G.ask.id !== 'h0') E.apply(G, require('./load').AI.choose(G));
  E.apply(G, { t: 'item', i: 0 }); assert.strictEqual(f.amd.draw.length, n0 + 1); assert.ok(f.amd.draw.some(c => c.bless));
});
