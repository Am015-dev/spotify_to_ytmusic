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

test('13 monster types, each with its own 8-card ability deck (reshuffle cards in it, every card parses)', () => {
  const own = Object.keys(D.MON).filter(t => !D.MON[t].of);   // the road's variants of a kind (pub.js) are not kinds of their own
  assert.strictEqual(own.length, 13);
  own.forEach(t => {
    const deck = D.MDECK[D.MON[t].deck];
    assert.strictEqual(D.MON[t].deck, t, t + ' shares a deck');
    assert.strictEqual(deck.length, 8, t); assert.ok(deck.some(c => c.sh), t);
    deck.forEach(c => assert.ok(E.parse(c.a).every(a => a.t !== '?'), t + ': ' + c.a));
  });
});

test('stat sheets say what a foe always has: shield, poison, wound, muddle, aim, bursting', () => {
  const all = Object.keys(D.STAT).map(t => D.STAT[t].flat().map(D.statTraits)).flat(2).join(' ');
  ['Shield', 'Poisons', 'Wounds', 'Muddles', 'best counts', 'worse counts', 'Bursts'].forEach(t => assert.ok(all.includes(t), t));
});

test('healer: "h2 r3" heals the most hurt ally in range; plain "h2" heals itself', () => {
  const G = mk(1), spots = freeNear(G, G.starts[0], 3);
  const nun = mon(G, 'bat', spots[0], 3), rat = mon(G, 'wight', spots[1], 1);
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

test('push after the attacker fell to retaliate does not crash (regression, scenario 24 seed 24001)', () => {
  assert.doesNotThrow(() => play(21, 24001, 'greedy', 2));
  assert.doesNotThrow(() => play(19, 10098, 'greedy', 3));   // splash after the hero fell to retaliation
});

test('variety: every scenario fields 2+ kinds of foes with 3 heroes, all 13 kinds are used in the campaign', () => {
  const used = {};
  D.SCEN_LIST.forEach(sc => {
    const L = sc.legend, types = n => new Set(Object.keys(L).filter(k => L[k].m && L[k].n && L[k].n[n - 2] !== '-').map(k => L[k].m)).size;
    Object.keys(L).forEach(k => { if (L[k].m) used[L[k].m] = 1; });
    assert.ok(types(3) + (sc.boss ? 1 : 0) >= 2, 'scenario ' + sc.id + ' has ' + types(3) + ' types at 3 heroes');
  });
  assert.deepStrictEqual(Object.keys(D.MON).filter(t => !D.MON[t].of && !used[t]), []);
});

test('auto-play sim: seeded scenarios, greedy + random bots, no stuck/illegal states, every game ends, greedy win rate 30-80%', () => {
  const N = +process.env.SIM_N || 5000, o = run(N);
  assert.deepStrictEqual(o.errors.slice(0, 3), []);
  const wr = o.greedy.w / o.greedy.g;
  assert.ok(wr >= 0.3 && wr <= 0.8, 'greedy win rate ' + wr.toFixed(2));
});

test('printed pieces: ghoul death damage and elite monk hit points by level, Knell Engine heal by level, the Unlit calls Hush, ra1 range 3', () => {
  const boom = e => [0, 1, 2, 3, 4, 5, 6, 7].map(L => D.monStats('ghoul', L, e).boom);
  assert.deepStrictEqual(boom(false), [1, 2, 2, 3, 3, 3, 3, 4]);
  assert.deepStrictEqual(boom(true), [1, 3, 3, 4, 4, 5, 5, 5]);
  assert.strictEqual(D.monStats('monk', 6, true).hp, 13);
  const G = mk(1), spots = freeNear(G, G.starts[0], 3), rat = mon(G, 'rat', spots[1], 1); rat.max = 20; G.L = 7;
  const boss = { id: 'bz', kind: 'boss', team: 'm', type: 'engine', pos: spots[0], hp: 30, max: 30, cond: {}, rnd: {} }; G.figs.push(boss);
  E.monsterStep(G, boss, { t: 'special', v: 2 }, [], { ai: 1 });
  assert.strictEqual(rat.hp, 6);
  assert.ok(D.BOSS.unlit.sp[0].a.includes('sum:hush, sum2:hush'));
  assert.strictEqual(D.CARD.ra1.bot, 'm2, dig3');
});
