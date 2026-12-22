// The three opening rooms (D.ROOMS): the helper wins nearly always within a few rounds, and no single first pick of cards is the only one that wins.
// node test/rooms.test.js
const assert = require('node:assert'), { D, E, AI } = require('./load');
assert.ok(D.ROOMS && D.newRoom, 'rooms did not load');
const legal = (G, m) => E.validMoves(G).some(x => JSON.stringify(x) === JSON.stringify(m));
function play(n, seed, first) {
  const G = D.newRoom(E, n, seed); let k = 0;
  assert.ok(G.figs.some(f => f.kind === 'mon' && f.pos), 'room ' + n + ' has no foe');
  if (first) { const m = { t: 'sel', id: 'h0', cards: first }; if (!legal(G, m)) m.cards = first.slice().reverse(); assert.ok(legal(G, m), 'illegal ' + first); E.apply(G, m); }
  while (!G.done && k++ < 4000) { E.apply(G, AI.choose(G)); G.ev = []; }
  assert.ok(G.done, 'room ' + n + ' did not end');
  return { won: G.done.won, r: G.round, hp: G.figs.filter(f => f.kind === 'hero').reduce((s, f) => s + Math.max(0, f.hp), 0) };
}
const N = 200, run = (n, first) => { const o = []; for (let s = 1; s <= N; s++) o.push(play(n, s * 37, first)); o.sort((a, b) => a.r - b.r); return { win: o.filter(x => x.won).length / N, median: o[N / 2].r, hp: +(o.reduce((s, x) => s + x.hp, 0) / N).toFixed(1) }; };
[1, 2, 3].forEach(n => { const a = run(n); console.log('room ' + n, JSON.stringify(a)); assert.ok(a.win >= 0.9, 'room ' + n + ' wins ' + a.win); assert.ok(a.median <= 6, 'room ' + n + ' takes ' + a.median + ' rounds'); });
// two sensible openings each: go before the foe, or let it come and strike after it
[[1, ['ww05', 'ww04']], [1, ['ww04', 'ww01']], [2, ['ww05', 'ww01']], [2, ['ww07', 'ww02']]].forEach(([n, f]) => { const a = run(n, f); console.log('room ' + n + ' opening ' + f.join('+'), JSON.stringify(a)); assert.ok(a.win >= 0.85, 'opening ' + f + ' in room ' + n + ' wins ' + a.win); });
console.log('rooms ok');
