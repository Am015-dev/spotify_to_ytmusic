// Town layer: prosperity, reputation prices, events, personal quests (node --test games-src/wickdeep/test/town.test.js)
const test = require('node:test'), assert = require('node:assert');
const { D, E, AI, C, T } = require('./load.js');
test('every new camp has a town and a distinct personal quest per hero', () => {
  const c = C.newCamp(['warden', 'ringer', 'ratter', 'lamp'], 0);
  assert.ok(c.town); assert.strictEqual(T.prosLevel(c), 1);
  const qs = c.party.map(h => h.quest); assert.strictEqual(new Set(qs).size, 4); qs.forEach(q => assert.ok(T.QUEST_BY[q]));
  assert.strictEqual(T.EVENTS.length, 22); T.EVENTS.forEach(e => { assert.ok(e.a.t && e.b.t && e.text); });
});
test('a won scenario adds prosperity and queues a town event; resolving applies its effects', () => {
  const c = C.newCamp(['warden', 'ringer'], 0);
  const G = E.newScenario(1, C.partyFor(c, null), { seed: 3 }); let n = 0;
  while (!G.done && n++ < 6000) E.apply(G, AI.choose(G));
  assert.ok(G.done);
  const out = C.result(c, 1, G.done);
  if (G.done.won) {
    assert.strictEqual(c.town.pros, 1); assert.ok(T.EVENT_BY[c.town.pending]);
    const e = T.EVENT_BY[c.town.pending], pick = T.need(c, e.a) ? 'b' : 'a', o = e[pick], g0 = c.party[0].gold, r0 = c.town.rep;
    assert.strictEqual(T.resolve(c, pick), ''); assert.strictEqual(c.town.pending, null);
    assert.strictEqual(c.party[0].gold, Math.max(0, g0 + (o.fx.gold || 0))); assert.strictEqual(c.town.rep, r0 + (o.fx.rep || 0));
  }
  assert.ok(Array.isArray(out.quests));
});
test('prosperity levels restock the shop; reputation changes prices', () => {
  const c = C.newCamp(['warden'], 0), n0 = c.shop.length;
  T.applyFx(c, { pros: 9 }); assert.ok(T.prosLevel(c) >= 3); assert.ok(c.shop.length >= n0);
  assert.ok(c.shop.every(id => D.ITEM_BY[id]));
  c.town.rep = 9; const it = D.ITEM.find(i => i.cost >= 20), h = c.party[0]; h.items = []; h.gold = it.cost - 2;   // published ladder: reputation 7 to 10 is 2 gold off
  if (c.shop.indexOf(it.id) < 0) c.shop.push(it.id);
  assert.strictEqual(T.price(c, it.cost), it.cost - 2); assert.strictEqual(C.buy(c, h, it.id), ''); assert.strictEqual(h.gold, 0);
  c.town.rep = -12; assert.ok(T.price(c, 20) > 20);
});
test('a finished quest means retirement: a new hero class, +1 prosperity, no pay', () => {
  const c = C.newCamp(['warden', 'ringer'], 0), h = c.party[0]; h.quest = 'q1'; h.qp = { kills: 24 };
  const g = h.gold, ch = h.checks, p = c.town.pros;
  const out = T.after(c, 2, { won: false, res: [{ kills: 3, coins: 0, taken: 0, dealt: 0 }, { kills: 0 }] }, {});
  assert.strictEqual(out.quests.length, 1); assert.strictEqual(h.gold, g); assert.strictEqual(h.checks, ch); assert.strictEqual(c.town.pros, p + 1);
  assert.strictEqual(h.retire, 'q1'); assert.ok((c.unlockedCls || []).length === 1);
});
