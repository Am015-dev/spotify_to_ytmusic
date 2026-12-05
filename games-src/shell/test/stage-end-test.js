// node games-src/shell/test/stage-end-test.js : the shared stage card's pure helpers + Sunglaze's star rules and next-level resolution
const assert = require('assert');
const SE = require('../gx-stage-end.js');
let n = 0; const t = (name, f) => { f(); n++; console.log('ok', name); };
t('next: open, locked with reason, last', () => {
  const ids = ['a', 'b', 'c'];
  assert.deepStrictEqual(SE.next(ids, 0, () => true), { id: 'b', locked: false, why: '' });
  assert.deepStrictEqual(SE.next(ids, 1, () => false, id => 'beat ' + id), { id: 'c', locked: true, why: 'beat c' });
  assert.deepStrictEqual(SE.next(ids, 2, () => true), { last: true });
  assert.deepStrictEqual(SE.next(ids, -1, () => true), { last: true });
});
t('rows: one row per star, got flags, how defaults to text', () => {
  const r = SE.rows([{ text: 'Won' }, { text: 'Score 20+', how: 'Win with 20+' }, { text: 'Win by 5+' }], [true, false, true]);
  assert.deepStrictEqual(r.map(x => x.got), [true, false, true]); assert.strictEqual(r[0].how, 'Won'); assert.strictEqual(r[1].how, 'Win with 20+');
  assert.deepStrictEqual(SE.rows([{ text: 'x' }]).map(x => x.got), [false]);
});
t('strip: window keeps the current node inside and stays within bounds', () => {
  const nodes = Array.from({ length: 26 }, (_, i) => ({ label: i + 1 }));
  for (const i of [0, 1, 12, 24, 25]) { const s = SE.strip(nodes, i, 7); assert.ok(s.items.length === 7 && i >= s.from && i < s.from + 7, 'i=' + i); }
  assert.strictEqual(SE.strip(nodes.slice(0, 3), 2, 7).items.length, 3);
});
// Sunglaze: stars = won + score >= s2 + margin >= m3; the next level opens on a win; a boss waits for GATE stars in its area
const Q = require('../../azul/game/src/quest-core.js'); Q.setTable(require('../../azul/quest-levels.json'));
const fake = (you, riv, win) => ({ over: { win: win ? [0] : [1] }, pl: [{ i: 0, score: you }, { i: 1, score: riv }] });
const ids = Q.table().map(R => R.id), d11 = Q.level(Q.table()[0]), f11 = Q.applyMods(d11);
t('sunglaze stars: 1, 2 (score), 3 (score + margin), 0 on a loss', () => {
  assert.strictEqual(Q.result(d11, fake(12, 10, 1), f11).stars, 1);
  assert.strictEqual(Q.result(d11, fake(f11.s2, f11.s2 - 1, 1), f11).stars, 2);
  assert.strictEqual(Q.result(d11, fake(40, 10, 1), f11).stars, 3);
  assert.strictEqual(Q.result(d11, fake(9, 20, 0), f11).stars, 0);
});
t('sunglaze next level: opens after a win, boss gated, last level is last', () => {
  const st = Q.fresh(); const open = id => Q.unlocked(st, id);
  assert.strictEqual(SE.next(ids, 0, open).locked, true);
  Q.record(st, d11, Q.result(d11, fake(12, 10, 1), f11), f11);
  assert.deepStrictEqual(SE.next(ids, 0, open), { id: '1-2', locked: false, why: '' });
  for (let i = 0; i < 25; i++) st.stars[ids[i]] = 1;
  const b = SE.next(ids, 24, open); assert.strictEqual(b.id, '1-B'); assert.strictEqual(b.locked, true);
  for (let i = 0; i < 25; i++) st.stars[ids[i]] = 3; assert.strictEqual(SE.next(ids, 24, open).locked, false);
  assert.deepStrictEqual(SE.next(ids, ids.length - 1, open), { last: true });
});
console.log(n + ' tests passed');
