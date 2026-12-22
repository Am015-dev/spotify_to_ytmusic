// The six tools: each once for both seats, the refusals, and random legal games with swCheck after every move.
const test = require('node:test'), assert = require('node:assert');
const L = require('./lib.js');

const IDS = ['thimble', 'needle', 'square', 'basket', 'purse', 'bell'];
const game = (id, s = 0, seed = 7) => L.swNew({ seed, tool: id === null ? [null, null] : (s === 0 ? [id, null] : [null, id]), first: s });
const holds = (G, s) => G.tool[s] != null;
const quiet = G => { G.pos = [0, 0]; G.inc = [0, 0]; G.stamp = [1, 1]; return G; }; // no income or leather on the way

// one random legal move (placements chosen at random, tools included)
function legal(G, rnd) {
  const s = L.swWho(G), ms = L.swMoves(G, true), m = ms[Math.floor(rnd() * ms.length)];
  if (m.t !== 'buy') return m;
  const p = L.swPriced(G, s, L.PATCHES[m.pid]), pl = L.swPlacements(G.board[s], p), q = pl[Math.floor(rnd() * pl.length)];
  return { t: 'buy', k: m.k, o: q[0], x: q[1], y: q[2] };
}

[0, 1].forEach(s => {
  test(`seat ${s}: each tool is offered once and is gone after use`, () => {
    IDS.forEach(id => {
      const G = game(id, s);
      assert.ok(L.swMoves(G, true).some(m => m.t === 'tool'), id + ' offered');
      assert.ok(!L.swMoves(G).some(m => m.t === 'tool'), id + ' never offered without the flag');
      const r = L.swApply(G, { t: 'tool' });
      assert.ok(r.ok, id + ' used');
      assert.deepStrictEqual(G.ev.find(e => e.k === 'tool'), { k: 'tool', s, id });
      assert.strictEqual(G.tool[s], null);
      assert.ok(!L.swMoves(G, true).some(m => m.t === 'tool'), id + ' not twice');
      assert.strictEqual(L.swCheck(G), null);
    });
  });
});

test('thimble: the next patch costs 2 less (not under 0) and takes 3 more time; the turn goes on', () => {
  const G = quiet(game('thimble', 1)); G.cur = 1;
  const pid = L.swOffer(G)[0], p = L.PATCHES[pid];
  assert.ok(L.swApply(G, { t: 'tool' }).ok);
  assert.strictEqual(G.cur, 1, 'same player');
  assert.strictEqual(L.swPriced(G, 1, p).cost, Math.max(0, p.cost - 2));
  assert.strictEqual(L.swPriced(G, 1, p).time, p.time + 3);
  // buying with the arm pays the cheaper price and clears the arm
  G.btn[1] = 50;
  const pl = L.swPlacements(G.board[1], L.swPriced(G, 1, p))[0];
  const pos = G.pos[1];
  assert.ok(L.swApply(G, { t: 'buy', k: 0, o: pl[0], x: pl[1], y: pl[2] }).ok);
  assert.strictEqual(G.ev.find(e => e.k === 'place').cost, Math.max(0, p.cost - 2), 'paid the cheaper price');
  assert.strictEqual(G.arm, null);
  assert.strictEqual(G.pos[1], pos + p.time + 3, 'took the longer time');
});

test('needle: the next patch costs 2 more and takes 2 less time (not under 1)', () => {
  const G = quiet(game('needle', 0));
  const pid = L.swOffer(G)[0], p = L.PATCHES[pid];
  assert.ok(L.swApply(G, { t: 'tool' }).ok);
  assert.strictEqual(L.swPriced(G, 0, p).cost, p.cost + 2);
  assert.strictEqual(L.swPriced(G, 0, p).time, Math.max(1, p.time - 2));
  assert.strictEqual(G.cur, 0);
});

test('square: pays 2, then places a 1x1 at once and the same player goes on', () => {
  const G = quiet(game('square', 0)); G.btn[0] = 9;
  assert.ok(L.swApply(G, { t: 'tool' }).ok);
  assert.strictEqual(G.btn[0], 7);
  assert.strictEqual(G.cur, 0);
  const ms = L.swMoves(G, true); assert.ok(ms.length > 0 && ms.every(m => m.t === 'leather'), 'a leather square to choose');
  assert.ok(L.swApply(G, { t: 'leather', x: 4, y: 4 }).ok);
  assert.strictEqual(G.board[0][40], 100);
  assert.strictEqual(G.pend, null);
  assert.strictEqual(G.cur, 0);
  assert.strictEqual(L.swCheck(G), null);
});

test('basket: pays 2 and sends the patches on sale to the back', () => {
  const G = quiet(game('basket', 1)); G.cur = 1; G.btn[1] = 4;
  const before = L.swOffer(G);
  assert.ok(L.swApply(G, { t: 'tool' }).ok);
  assert.strictEqual(G.btn[1], 2);
  assert.strictEqual(G.start, (before.length ? L.SW.OFFER : 0) % G.ring.length, 'start moved past the sale');
  assert.notDeepStrictEqual(L.swOffer(G), before);
  assert.strictEqual(G.cur, 1);
});

test('purse: +3 buttons now, -15 points at the end, even without a rule', () => {
  const G = quiet(game('purse', 0)); G.btn[0] = 2;
  const before = L.swScore(G, 0).total;
  assert.ok(L.swApply(G, { t: 'tool' }).ok);
  assert.strictEqual(G.btn[0], 5);
  assert.deepStrictEqual(L.swScore(G, 0).ex, [['Borrowed purse', -15]]);
  assert.strictEqual(L.swScore(G, 0).total - before, -12);
  assert.strictEqual(G.cur, 0);
});

test('bell: income is paid once, the token moves 3 and the turn ends', () => {
  const G = quiet(game('bell', 0)); G.inc[0] = 3; G.btn[0] = 5;
  assert.ok(L.swApply(G, { t: 'tool' }).ok);
  assert.strictEqual(G.btn[0], 8);
  assert.strictEqual(G.pos[0], 3);
  assert.strictEqual(G.cur, 1, 'the other player moves now');
});

test('refusals: other seat, leather waits, arm waits, square with no button or no empty square, basket on a short ring, thimble with nothing to buy', () => {
  let G = quiet(game('purse', 0)); G.cur = 0;
  assert.strictEqual(L.swToolOk(G, 1), false, 'not your turn');
  assert.strictEqual(L.swApply(G, { t: 'tool' }).ok, true);

  G = quiet(game('purse', 0)); G.pend = { seat: 0 };
  assert.strictEqual(L.swToolOk(G, 0), false, 'leather waits');

  G = quiet(game('thimble', 0)); G.arm = { cost: -2, time: 3 };
  assert.strictEqual(L.swToolOk(G, 0), false, 'arm waits');

  G = quiet(game('square', 0)); G.btn[0] = 1;
  assert.strictEqual(L.swToolOk(G, 0), false, 'square needs 2 buttons');
  G.btn[0] = 3; G.board[0] = G.board[0].map(() => 101);
  assert.strictEqual(L.swToolOk(G, 0), false, 'square needs an empty square');

  G = quiet(game('basket', 0)); G.ring = G.ring.slice(0, L.SW.OFFER); G.btn[0] = 5;
  assert.strictEqual(L.swToolOk(G, 0), false, 'basket: no patches left beyond the sale');
  G = quiet(game('basket', 0)); G.btn[0] = 1;
  assert.strictEqual(L.swToolOk(G, 0), false, 'basket costs 2');

  G = quiet(game('thimble', 0)); G.board[0] = G.board[0].map(() => 101);
  assert.strictEqual(L.swToolOk(G, 0), false, 'thimble: no patch fits');
  G = quiet(game('needle', 0)); G.board[0] = G.board[0].map(() => 101);
  assert.strictEqual(L.swToolOk(G, 0), false, 'needle: no patch fits');

  G = quiet(game('bell', 0)); G.over = true;
  assert.strictEqual(L.swToolOk(G, 0), false, 'game over');
  assert.strictEqual(L.swApply(G, { t: 'tool' }).ok, false);
  G = quiet(game(null));
  assert.strictEqual(L.swApply(G, { t: 'tool' }).ok, false, 'no tool held');
});

test('random legal games with every tool held: swCheck after every move, the game ends', () => {
  IDS.forEach(id => {
    for (let g = 0; g < 20; g++) {
      const s = g % 2;
      let seed = 1000 + g * 17 + id.length; const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x80000000; };
      const G = L.swNew({ seed: 100 + g, tool: s === 0 ? [id, id] : [id, id], first: s });
      let n = 0;
      while (!G.over && n++ < 3000) {
        const m = legal(G, rnd), r = L.swApply(G, m);
        assert.ok(r.ok, id + ' legal move refused: ' + JSON.stringify(m) + ' ' + r.why);
        assert.strictEqual(L.swCheck(G), null, id + ' after ' + JSON.stringify(m));
      }
      assert.ok(G.over, id + ' game ends');
    }
  });
});
