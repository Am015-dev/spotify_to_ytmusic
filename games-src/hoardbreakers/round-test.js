/* node round-test.js : which moments of a round are shown, and what the paper of my turn says of them */
const R = require('./src/round.js'), A = require('assert'); let n = 0; const t = (w, f) => { f(); n++; };
const E = 'tile card spawn acts act go mroll turn walk roll wound die xp loot give tile card spawn enc face mroll hurt acts act mroll hurt turn'.split(' ').map((e, i) => ({ e, h: i < 7 ? 0 : 1, k: 'newt', n: 2 })); E[E.length - 1].h = 0; E[E.length - 2].h = 0; const boss = k => k === 'chief';
t('three at most, in order, mine first', () => { const L = R.cut(E, 0, boss), p = R.pick(L, 3); A.equal(p.length, 3); A.equal(p[0], 0); A.deepEqual(p, p.slice().sort((a, b) => a - b)); A(p.includes(L.findIndex(q => q.ev.some(e => e.e === 'hurt' && e.h === 0)))); });
t('nothing is lost by the cut', () => A.deepEqual([].concat(...R.cut(E, 0, boss).map(p => p.ev)), E));
t('who falls is always shown', () => { const L = R.cut(E.concat([{ e: 'act' }, { e: 'hurt', h: 1, n: 1, down: true }]), 0, boss); A(R.pick(L, 1)[0] === L.length - 1); });
t('small things are not shown', () => A.deepEqual(R.pick(R.cut([{ e: 'acts' }, { e: 'act' }, { e: 'go' }, { e: 'turn', h: 1 }, { e: 'walk' }], 0, boss), 3), []));
const o = { me: 0, brief: { poison: 'I lose 1' }, cond: { poison: ['poisoned'] }, source: w => w && 'm:' + w, here: () => 1, near: () => 0 };
t('one cause a row, in the order it happened, the losses add up', () => { const L = R.rows({ ...o, news: [{ cond: 'poison', on: 1, i: 0, by: 'viper' }, { i: 1, n: 1, w: 'c', hp: 2 }, { i: 0, n: 1, w: 'a', hp: 4 }, { i: 0, n: 1, w: 'a', hp: 3 }, { cond: 'poison', on: 0, i: 0 }] }); A.equal(L.length, 5); A.deepEqual(L[0].l, ['m:viper']); A.deepEqual(L.map(r => r.t).filter(Boolean), ['3 \u2192 2', '5 \u2192 4', '4 \u2192 3']); });
t('three that count most, still in order', () => { const L = R.rows({ ...o, news: [{ come: 'x' }, { i: 0, n: 1, w: 'a', hp: 4 }, { enc: 'e' }, { i: 1, n: 5, w: 'b', hp: 0 }, { miss: 'q', i: 0 }] }); A.deepEqual(R.best(L, 3), [L[0], L[1], L[3]]); });
t('beaten is not also hurt', () => { const L = R.rows({ ...o, news: [{ hit: 'v', uid: 3, n: 1, h: 1 }, { beat: 'v', uid: 3, h: 1 }] }); A.equal(L.length, 1); A.equal(L[0].w, 'beat'); });
console.log('round-test', n, 'of', n);
