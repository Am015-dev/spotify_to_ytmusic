// Tests for src/journey-core.js (progress only; no page, no clock, no Math.random).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const JYC = require('../src/journey-core.js');

const DATA = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'journey.json'), 'utf8'));
JYC.init(DATA);

const LOSE = { won: false };
const WIN = { won: true };

function playLoss(st, i, level = 'medium') {
  return JYC.finish(st, i, level, LOSE);
}

test('fresh state has the spec shape and starts on Medium', () => {
  const st = JYC.fresh();
  assert.equal(st.v, 1);
  assert.equal(st.lvl, 1);
  assert.deepEqual(st.done, {});
  assert.equal(st.coins, 0);
  assert.deepEqual(st.own, {});
  assert.equal(st.tool, null);
  assert.deepEqual(st.look, { cloth: null, border: null, button: null, token: null, thread: null });
  assert.equal(st.seen, 0);
});

test('save then load round-trips a played state', () => {
  const st = JYC.fresh();
  JYC.finish(st, 0, 'medium', WIN);
  st.coins += 100;
  JYC.buy(st, 'thimble');
  JYC.wear(st, 'thimble');
  const back = JYC.load(JYC.save(st));
  assert.deepEqual(back.done, st.done);
  assert.equal(back.coins, st.coins);
  assert.deepEqual(back.own, st.own);
  assert.equal(back.tool, 'thimble');
});

test('finish pays the stop once plus one coin per new star', () => {
  const st = JYC.fresh();
  const r = JYC.finish(st, 0, 'medium', { won: true, empty: 0, margin: 99 });
  assert.equal(r.won, true);
  assert.equal(r.first, true);
  // stop 0 goals: empty<=40 and margin>=12 both hold, so 3 stars
  assert.equal(r.stars, 7);
  assert.equal(r.fresh, 7);
  assert.equal(r.coins, 6 + 3);
  assert.equal(st.coins, 9);
  // replay adds no pay and no new stars
  const again = JYC.finish(st, 0, 'medium', { won: true, empty: 0, margin: 99 });
  assert.equal(again.first, false);
  assert.equal(again.fresh, 0);
  assert.equal(again.coins, 0);
  assert.equal(st.coins, 9);
});

test('a lost stop still pays its 6 coins and keeps goal stars', () => {
  const st = JYC.fresh();
  const r = JYC.finish(st, 0, 'easy', { won: false, empty: 10, margin: -3 });
  assert.equal(r.won, false);
  assert.equal(r.stars, 2); // first goal (empty <= 40) only
  assert.equal(st.coins, 6 + 1);
  assert.equal(st.done[0].w, -1);
  assert.equal(st.done[0].l, 1);
});

test('best level won is kept and grows only', () => {
  const st = JYC.fresh();
  JYC.finish(st, 0, 'hard', WIN);
  JYC.finish(st, 0, 'easy', WIN);
  assert.equal(st.done[0].w, 2);
  JYC.finish(st, 0, 'medium', LOSE);
  assert.equal(st.done[0].w, 2);
});

test('two losses in a row open the next stop', () => {
  const st = JYC.fresh();
  assert.equal(JYC.isOpen(st, 1), false);
  const first = playLoss(st, 0);
  assert.equal(first.opened, false);
  assert.equal(JYC.isOpen(st, 1), false);
  const second = playLoss(st, 0);
  assert.equal(second.opened, true);
  assert.equal(second.canGo, true);
  assert.equal(JYC.isOpen(st, 1), true);
});

test('a win opens the next stop straight away', () => {
  const st = JYC.fresh();
  const r = JYC.finish(st, 0, 'medium', WIN);
  assert.equal(r.opened, true);
  assert.equal(JYC.isOpen(st, 1), true);
  assert.equal(JYC.isOpen(st, 2), false);
});

test('next() follows wins, then left-behind stops, then never played stops', () => {
  const st = JYC.fresh();
  assert.equal(JYC.next(st), 0);
  JYC.finish(st, 0, 'medium', WIN);
  assert.equal(JYC.next(st), 1);
  playLoss(st, 1);
  playLoss(st, 1);
  // stop 1 has two losses but stop 2 was never played, so it is not left behind yet
  assert.equal(JYC.next(st), 1);
  JYC.finish(st, 2, 'medium', LOSE);
  // now stop 1 counts as left behind
  assert.equal(JYC.next(st), 2);
});

test('next() returns -1 when every stop has a win', () => {
  const st = JYC.fresh();
  for (let i = 0; i < DATA.stops.length; i++) JYC.finish(st, i, 'medium', WIN);
  assert.equal(JYC.next(st), -1);
  assert.equal(JYC.count(st), DATA.stops.length);
});

test('setup gives the rival skill per level, easier minus 15, and the first player', () => {
  const st = JYC.fresh();
  const opt = (i) => JYC.setup(st, i, {});
  const sk = DATA.stops[0].skill || [20, 45, 70];
  st.lvl = 0; assert.equal(opt(0).k, sk[0]);
  st.lvl = 1; assert.equal(opt(0).k, sk[1]);
  st.lvl = 2; assert.equal(opt(0).k, sk[2]);
  st.lvl = 1;
  const easy = JYC.setup(st, 0, { easier: true });
  assert.equal(easy.k, Math.max(0, sk[0] - 15));
  assert.equal(JYC.setup(st, 0, {}).first, 0);
  assert.equal(JYC.setup(st, 1, {}).first, 1);
  assert.equal(JYC.setup(st, 2, {}).first, 0);
});

test('setup uses the missing-skill defaults when a stop has no skill', () => {
  const data = JSON.parse(JSON.stringify(DATA));
  delete data.stops[0].skill;
  JYC.init(data);
  const st = JYC.fresh();
  st.lvl = 2;
  assert.equal(JYC.setup(st, 0, {}).k, 70);
  st.lvl = 0;
  assert.equal(JYC.setup(st, 0, {}).k, 20);
  st.lvl = 1;
  assert.equal(JYC.setup(st, 0, {}).k, 45);
  JYC.init(DATA);
});

test('setup gives the tool to both when the rule holds one, else mine', () => {
  const st = JYC.fresh();
  st.tool = 'needle';
  const toolStop = DATA.stops.findIndex(s => s.rule && s.rule.tool);
  const withRule = JYC.setup(st, toolStop, {});
  assert.deepEqual(withRule.tool, ['thimble', 'thimble']);
  const plain = JYC.setup(st, 0, {});
  assert.deepEqual(plain.tool, ['needle', null]);
});

test('setup returns null for a stop that does not exist', () => {
  assert.equal(JYC.setup(JYC.fresh(), 99, {}), null);
});

test('the market: buy, refund gives full price back, wear toggles', () => {
  const st = JYC.fresh();
  st.coins = 100;
  assert.equal(JYC.buy(st, 'thimble'), true);
  assert.equal(st.coins, 92);
  assert.equal(JYC.buy(st, 'thimble'), false);
  assert.equal(JYC.refund(st, 'thimble'), true);
  assert.equal(st.coins, 100);
  assert.equal(st.own.thimble, undefined);
  assert.equal(JYC.buy(st, 'thimble'), true);
  assert.equal(JYC.wear(st, 'thimble'), true);
  assert.equal(st.tool, 'thimble');
  JYC.buy(st, 'needle');
  JYC.wear(st, 'needle');
  assert.equal(st.tool, 'needle'); // one tool at a time
  JYC.wear(st, 'needle');
  assert.equal(st.tool, null); // the same again takes it off
  JYC.wear(st, 'thimble');
  JYC.refund(st, 'thimble');
  assert.equal(st.tool, null);
});

test('looks: one per kind, wear toggles, refund clears the look', () => {
  const st = JYC.fresh();
  st.coins = 100;
  JYC.buy(st, 'sea');
  JYC.buy(st, 'harvest');
  JYC.wear(st, 'sea');
  assert.equal(st.look.cloth, 'sea');
  JYC.wear(st, 'harvest');
  assert.equal(st.look.cloth, 'harvest');
  JYC.wear(st, 'harvest');
  assert.equal(st.look.cloth, null);
  JYC.wear(st, 'sea');
  JYC.refund(st, 'sea');
  assert.equal(st.look.cloth, null);
});

test('buy refuses without the coins and unknown ids', () => {
  const st = JYC.fresh();
  assert.equal(JYC.buy(st, 'thimble'), false);
  assert.equal(JYC.buy(st, 'nope'), false);
  assert.equal(JYC.buy(st, '__proto__'), false);
  assert.equal(JYC.wear(st, 'thimble'), false);
  assert.equal(JYC.refund(st, 'thimble'), false);
});

test('all 180 coins of a player who loses every stop buy the whole market', () => {
  const st = JYC.fresh();
  for (let i = 0; i < DATA.stops.length; i++) {
    playLoss(st, i);
    playLoss(st, i);
  }
  assert.equal(st.coins, 180);
  assert.equal(JYC.count(st), 0);
  const all = DATA.tools.concat(DATA.looks);
  const total = all.reduce((a, it) => a + it.price, 0);
  assert.equal(total, 180);
  for (const it of all) assert.equal(JYC.buy(st, it.id), true, it.id);
  assert.equal(st.coins, 0);
  assert.equal(Object.keys(st.own).length, all.length);
});

test('coins never go negative when buying past the balance', () => {
  const st = JYC.fresh();
  st.coins = 5;
  assert.equal(JYC.buy(st, 'thimble'), false);
  assert.equal(st.coins, 5);
});

test('stars and count', () => {
  const st = JYC.fresh();
  JYC.finish(st, 0, 'medium', { won: true, empty: 0, margin: 99 });
  playLoss(st, 1);
  assert.equal(JYC.count(st), 1);
  assert.equal(JYC.stars(st), 3);
});

test('convert: null when nothing was beaten', () => {
  assert.equal(JYC.convert(null), null);
  assert.equal(JYC.convert({ ch: {} }), null);
  assert.equal(JYC.convert({ ch: { c1: { beaten: false, stars: 2 } } }), null);
});

test('convert: each beaten chapter is three won stops, at most 27', () => {
  const old = { ch: { c1: { beaten: true, stars: 1 }, c2: { beaten: true, stars: 3 } } };
  const st = JYC.convert(old);
  assert.ok(st);
  assert.equal(JYC.count(st), 6);
  for (let i = 0; i < 6; i++) assert.equal(st.done[i].w >= 0, true);
  assert.equal(st.done[6], undefined);
  // 6 stops at 6 coins each, plus stars: first star each (6) and extra goal stars
  assert.ok(st.coins >= 36 + 6);
  assert.ok(st.coins >= 0);
  const many = { ch: {} };
  for (let c = 0; c < 12; c++) many.ch['c' + c] = { beaten: true, stars: 0 };
  const big = JYC.convert(many);
  assert.equal(JYC.count(big), 27);
  assert.equal(big.done[27], undefined);
});

test('convert: further stars spread over the stops of the chapter', () => {
  const st = JYC.convert({ ch: { c1: { beaten: true, stars: 3 } } });
  const got = [0, 1, 2].map(i => st.done[i].s);
  assert.equal(got.every(s => (s & 1) === 1), true);
  const goalBits = got.reduce((a, s) => a + ((s >> 1) & 3), 0);
  assert.ok(goalBits > 0);
});

test('load repairs broken and hostile input', () => {
  const cases = [
    'not json',
    '',
    'null',
    '42',
    '[]',
    JSON.stringify({ lvl: 9, coins: -5, done: { 0: 'x', 99: { w: 0, s: 7, n: 1, l: 0 }, abc: { w: 1 } }, own: { thimble: true, fake: 1, __proto__: 1 }, tool: 'fake', look: { cloth: 'thimble' } }),
    JSON.stringify({ done: { 0: { w: 7, s: -4, n: -2, l: 'x' } }, coins: 1e30 }),
    JSON.stringify({ own: 'thimble', done: null, lvl: 'hard', look: 3 }),
  ];
  for (const c of cases) {
    const st = JYC.load(c);
    assert.ok(st && typeof st === 'object');
    assert.equal(typeof st.coins, 'number');
    assert.ok(st.coins >= 0 && Number.isFinite(st.coins));
    assert.ok(st.lvl >= 0 && st.lvl <= 2);
    for (const k of Object.keys(st.done)) {
      const i = Number(k);
      assert.ok(i >= 0 && i < DATA.stops.length);
    }
    assert.equal(st.tool === null || st.own[st.tool] === 1, true);
  }
  const st = JYC.load(cases[5]);
  assert.equal(st.own.thimble, 1);
  assert.equal(st.own.fake, undefined);
  assert.equal(st.tool, null);
  assert.equal(st.look.cloth, null);
  assert.equal(st.done[99], undefined);
  assert.equal(st.coins, 0);
  assert.equal(st.lvl, 1);
});

test('load of a stop with a win but a bit-1-less mask gets the win bit', () => {
  const st = JYC.load(JSON.stringify({ done: { 0: { w: 1, s: 0, n: 1, l: 0 } } }));
  assert.equal(st.done[0].s & 1, 1);
});

test('finish rejects an unknown stop or level without changing coins', () => {
  const st = JYC.fresh();
  assert.equal(JYC.finish(st, 99, 'medium', WIN), null);
  assert.equal(JYC.finish(st, 0, 'nope', WIN), null);
  assert.equal(st.coins, 0);
});
