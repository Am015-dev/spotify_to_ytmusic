// The newcomer test of 27 Dec (../proof/newcomer/REPORT.md): wrong advice it met. node newcomer-test.js
const assert = require('assert');
const T = require('./tlib.js'); const { FA, D } = T;
require('./src/ai.js');
const sc = f => D.scenarios.find(f).id;
const place = (G, v, to, c) => ({ t: 'place', d: T.idx(G, 0, v), to, c: c || 0 });
let fails = 0;
const test = (name, fn) => { try { fn(); console.log('ok', name); } catch (e) { fails++; console.log('FAIL', name, '-', e.message); } };

// the pilot to play, dice given, nothing in the way; co = the co-pilot's dice already placed
function table(pv, co, o) {
  o = o || {}; const G = T.round(o.sc || 'g1', 7, pv, [1, 1, 1, 1]);
  G.planes.fill(0);
  for (const k in co || {}) { G.slots[k] = { s: 1, v: co[k], k: 'd' }; G.dice[1][k === 'ax1' ? 0 : 1].u = true; }
  G.turn = 0; return G;
}
const after = (G, m) => { const S = FA.cloneLite(G); FA.performMove(S, m, 0, true); return S; };

test('a die that would spin the plane: the trainee space, which saves the flight, is advised', () => {
  const G = table([6], { ax1: 2, en1: 1 }, { sc: sc(s => s.mods.includes('intern')) });
  G.slots.en0 = { s: 0, v: 2, k: 'd' }; G.intern = [2];
  assert(FA.validMoves(G, 0).some(m => m.to === 'in0'), 'setup: trainee space open');
  const a = FA.AI.advise(G, 0, place(G, 6, 'ax0'));
  assert(!a.crash && a.m.to === 'in0', 'got ' + JSON.stringify(a));
});
test('an Engines die that would fly into a plane: coffee to a safe value is advised', () => {
  const G = table([6, 3], { en1: 4 }); G.coffee = 2; G.planes[G.pl.pos] = 1;
  assert(after(G, place(G, 6, 'en0')).result, 'setup: the 6 crashes');
  const a = FA.AI.advise(G, 0, place(G, 6, 'en0')), S = after(G, a.m);
  assert(!a.crash && !S.result, 'got ' + JSON.stringify(a));
});
test('every move left ends the flight: the advice says so', () => {
  const G = table([6], { ax1: 1 }); G.slots.en0 = { s: 0, v: 2, k: 'd' }; G.coffee = 0; G.rrHand = 0;
  const a = FA.AI.advise(G, 0, place(G, 6, 'ax0')); assert(a.crash, 'no warning, got ' + JSON.stringify(a));
});
test('full coffee track: a spare 6 goes to the landing gear, not to coffee', () => {
  const G = table([6, 3, 3]); G.coffee = D.coffeeMax;
  assert(FA.validMoves(G, 0).some(m => m.to === 'co0'), 'setup: coffee open');
  const a = FA.AI.advise(G, 0, place(G, 6, 'co0'));
  assert(a.m.to === 'lg2', 'got ' + a.m.to);
});
test('last round: a spare 4 with one coffee lowers the last wheel', () => {
  const G = T.game('g1', 9); T.toRound(G, 6); G.planes.fill(0); G.pl.pos = D.tracks[G.tk].size; G.pl.sw.lg = [1, 1, 0]; G.pl.sw.fl = [1, 1, 1, 1];
  T.roll(G); T.dice(G, 0, [4, 3, 1]); G.turn = 0; G.coffee = 1;
  const a = FA.AI.advise(G, 0, place(G, 3, 'ax0'));
  assert(a.m.to === 'lg2', 'got ' + JSON.stringify(a));
});
test('flaps stopped by an alarm: the die that resets it is not spent on the brakes', () => {
  const id = D.scenarios.concat(...(FA.BOXES || []).map(b => b.scenarios)).find(s => s.mods.includes('alarm'));
  const G = table([4, 3, 3], null, { sc: id && id.id });
  if (!G.alarm) G.alarm = { up: [], seq: [], down: [] };
  G.alarm.up = [3];
  assert(FA.validMoves(G, 0).some(m => m.to && FA.SLOT[m.to].grp === 'alarm'), 'setup: alarm can be reset');
  const a = FA.AI.advise(G, 0, place(G, 4, 'co0'));
  assert(a.m.to && FA.SLOT[a.m.to].grp === 'alarm', 'got ' + JSON.stringify(a));
});
process.exit(fails ? 1 : 0);
