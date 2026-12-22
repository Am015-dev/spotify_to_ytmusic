// G.hands: every open question is answered by the player (truth TURN-13, TURN-18, AI-18, REST-5). node test/hands.test.js
const test = require('node:test'), assert = require('node:assert'); const { D, E, AI } = require('./load');
const has = (G, t) => E.validMoves(G).filter(m => m.t === t);
D.SCEN[990] = { id: 990, n: 'arena', map: ['  .S.S.  ', ' .S...S. ', '.........', ' ....... ', '####D####', '.........', '..a...a..'], legend: { a: { m: 'rat', n: ['n', 'n', 'n'] } }, goal: { t: 'kill', text: 'x' }, intro: [], lines: {} };   // open floor, no region
const game = (hands = true) => E.newScenario(990, [{ cls: 'warden', lvl: 1 }, { cls: 'ringer', lvl: 1 }], { seed: 5, hands });
// a bare arena: one hero, foes where the test wants them, plain +0 modifier cards
function arena(foes, act, hands = true) {
  const G = game(hands), h = E.fig(G, 'h0'), o = E.fig(G, 'h1'), free = Object.keys(G.hex).filter(k => E.seen(G, k) && G.hex[k].t === 'f');
  const ring = k => E.nb(k).filter(x => free.includes(x)); const at = free.find(k => ring(k).length === 6);
  G.figs = [h, o]; G.place = []; h.pos = at; h.items = []; free.forEach(k => { delete G.hex[k].coin; });
  o.pos = free.slice().sort((a, b) => E.dist(b, at) - E.dist(a, at))[0];
  const put = (k, hp) => { G.figs.push({ id: 'm' + G.uid, kind: 'mon', team: 'm', type: 'rat', elite: false, pos: k, hp, max: hp, cond: {}, rnd: {}, num: G.uid++ }); };
  G.md.rat = { fam: D.MON.rat.deck, draw: [0, 1, 2, 3], disc: [], cur: 4, resh: false, acted: true };
  foes(ring(at), at, free).forEach(k => put(k, 30));
  h.amd.draw = Array.from({ length: 20 }, () => ({ v: 0 })); h.sel = [h.hand[0], h.hand[1]]; o.sel = [o.hand[0], o.hand[1]];
  G.phase = 'turns'; G.order = [{ id: 'h0', init: 1 }, { id: 'h1', init: 2 }]; G.ti = 0; G.cur = 'h0'; G.ev = [];
  G.act = { id: 'h0', step: 'second', firstHalf: 'top', used: h.sel.slice(), cur: { c: h.sel[0], h: 'bot' }, q: E.clone(E.parse(act)), i: 0 };
  E._t.checkEnd(G); G.ask = { h: 'second', id: 'h0' }; h.ctext = {}; G.act.used = [h.sel[1]]; h.ctext[h.sel[0] + ':bot'] = act;
  E.apply(G, { t: 'half', c: h.sel[0], h: 'bot' }); return { G, h, free };
}
test('a walk in pieces, then the turn waits for me', () => {
  const { G, h } = arena(() => [], 'm4'); const one = E.nb(h.pos).find(k => G.ask.hexes.includes(k));
  E.apply(G, { t: 'hex', k: one }); assert.equal(G.ask.h, 'end'); assert.equal(G.act.more.v, 3);
  const two = has(G, 'more').find(m => E.dist(m.k, h.pos) === 1); E.apply(G, two); assert.equal(G.act.more.v, 2); assert.equal(G.ask.h, 'end');
  E.apply(G, { t: 'endturn' }); assert.equal(G.ask.id, 'h1');
});
test('without hands the turn passes by itself, as before', () => {
  const { G, h } = arena(() => [], 'm4', false); E.apply(G, { t: 'hex', k: G.ask.hexes[0] }); assert.equal(G.ask.id, 'h1');
});
test('steps left close the gap to a foe, and are gone once I strike', () => {
  const { G, h } = arena((r, at, free) => [free.find(k => E.dist(k, at) === 3)], 'm4, a2'); const foe = G.figs[2];
  const step = G.ask.hexes.find(k => E.dist(k, h.pos) === 1 && E.dist(k, foe.pos) === 2); E.apply(G, { t: 'hex', k: step });
  assert.equal(G.ask.h, 'target'); assert.equal(G.ask.ids.length, 0);
  const near = has(G, 'more').find(m => E.dist(m.k, foe.pos) === 1); E.apply(G, near); assert.deepEqual(G.ask.ids, [foe.id]);
  E.apply(G, { t: 'tgt', id: foe.id }); assert.equal(foe.hp, 28); assert.ok(!G.act || !G.act.more);
});
test('a blow at everybody next to me: I pick the order', () => {
  const { G } = arena(r => r.slice(0, 3), 'a2 all'); assert.equal(G.ask.ids.length, 3);
  const last = G.ask.ids[2]; E.apply(G, { t: 'tgt', id: last }); assert.equal(E.fig(G, last).hp, 28); assert.equal(G.ask.ids.length, 2); assert.ok(!G.ask.ids.includes(last));
  E.apply(G, { t: 'tgt', id: G.ask.ids[0] }); E.apply(G, { t: 'tgt', id: G.ask.ids[0] }); assert.equal(G.ask.id, 'h1');
});
test('an equally good hex for a foe is my call, and the foe still strikes', () => {
  let seen = 0;
  for (let s = 1; s < 60 && !seen; s++) {
    const G = E.newScenario(1, [{ cls: 'warden', lvl: 1 }, { cls: 'ringer', lvl: 1 }], { seed: s, hands: true });
    for (let n = 0; n < 400 && !G.done && !seen; n++) {
      if (G.ask.h === 'place') { const A = G.ask, m = E.fig(G, A.m); assert.ok(A.hexes.length > 1); const k = A.hexes[1]; E.apply(G, { t: 'hex', k }); assert.equal(m.pos, k); seen = 1; } else E.apply(G, AI.choose(G));
    }
  }
  assert.ok(seen);
});
test('two foe groups at one number: I choose who goes first', () => {
  const G = game(); let k = Object.keys(G.hex).filter(x => E.seen(G, x) && !E.figAt(G, x) && G.hex[x].t === 'f');
  const ts = Object.keys(D.MON).slice(0, 2);
  ts.forEach((t, i) => { G.figs.push({ id: 'x' + i, kind: 'mon', team: 'm', type: t, pos: k[i], hp: 5, max: 5, cond: {}, rnd: {}, num: 1 }); });
  let hit = null; D.MDECK[D.MON[ts[0]].deck].forEach((a, i) => D.MDECK[D.MON[ts[1]].deck].forEach((b, j) => { if (!hit && a.i === b.i) hit = [i, j]; })); if (!hit) hit = [0, 0];
  ts.forEach((t, i) => { G.md[t] = { fam: D.MON[t].deck, draw: [hit[i]], disc: [], cur: null, resh: false }; });
  if (D.MDECK[G.md[ts[0]].fam][hit[0]].i !== D.MDECK[G.md[ts[1]].fam][hit[1]].i) G.md[ts[1]] = { fam: G.md[ts[0]].fam, draw: [hit[0]], disc: [], cur: null, resh: false };
  E.liveHeroes(G).forEach(h => E.apply(G, { t: 'sel', id: h.id, cards: h.hand.slice(0, 2) }));
  assert.equal(G.ask.h, 'mtie'); const second = G.ask.ts[1]; E.apply(G, { t: 'mt', mt: second }); assert.equal(G.order.filter(o => o.mt)[0].mt, second);
});
test('a short rest is taken while picking cards, one swap for 1 HP', () => {
  const G = game(), h = E.fig(G, 'h0'); h.disc = h.hand.splice(0, 4); const n = h.hand.length;
  E.apply(G, { t: 'srest', id: 'h0' }); assert.equal(G.ask.h, 'srest2'); const first = G.ask.pick; E.apply(G, { t: 'srest-redo' }); assert.notEqual(G.ask.pick, first); assert.equal(h.hp, h.max - 1);
  E.apply(G, { t: 'srest' }); assert.equal(G.ask.h, 'sel'); assert.equal(h.hand.length, n + 3); assert.equal(h.lost.length, 1); assert.equal(has(G, 'srest').length, 0);
});
