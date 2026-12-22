// Set-up stop rules: each key changes the game as the journey table says; a normal game after a rule game is normal again.
const test = require('node:test'), assert = require('node:assert');
const L = require('./lib.js');
const { SW, PATCHES } = L;

const EMPTY_ROW = '.........';
const ROWS = (...r) => r.concat(Array(9 - r.length).fill(EMPTY_ROW)).join('/');
function snapshot() { return JSON.stringify({ SW, cost: PATCHES.map(p => p.cost), time: PATCHES.map(p => p.time), or: PATCHES.map(p => p.or) }); }
const BASE = snapshot();

test('swMap reads # signs as 0..80 indexes', () => {
  assert.deepStrictEqual(L.swMap(ROWS('#........', '.#.......')), [0, 10]);
  assert.deepStrictEqual(L.swMap(ROWS('....#....')), [4]);
  assert.deepStrictEqual(L.swMap(ROWS()), []);
});

test('start: both start with the given buttons', () => {
  const G = L.swNew({ seed: 2, rule: { start: 12 } });
  assert.deepStrictEqual(G.btn, [12, 12]);
  L.swNew({ seed: 2 });
});

test('track: spots behind the end are dropped and the end is a gold spot', () => {
  L.swNew({ seed: 2, rule: { track: 41 } });
  assert.strictEqual(SW.TRACK, 41);
  assert.deepStrictEqual(SW.BTN_SPOTS, [5, 11, 17, 23, 29, 35, 41]);
  assert.ok(SW.LEATHER_SPOTS.every(l => l <= 41));
  L.swNew({ seed: 2 });
});

test('gold: exactly the given spots', () => {
  L.swNew({ seed: 2, rule: { gold: [11, 23, 35, 47] } });
  assert.deepStrictEqual(SW.BTN_SPOTS, [11, 23, 35, 47]);
  L.swNew({ seed: 2 });
});

test('lea: exactly the given leather spots, one entry each', () => {
  const G = L.swNew({ seed: 3, rule: { lea: [8, 14, 20, 26, 32, 38, 44, 50] } });
  assert.deepStrictEqual(SW.LEATHER_SPOTS, [8, 14, 20, 26, 32, 38, 44, 50]);
  assert.strictEqual(G.leather.length, 8);
  L.swNew({ seed: 3 });
});

test('offer: SW.OFFER patches are for sale', () => {
  const G = L.swNew({ seed: 4, rule: { offer: 2 } });
  assert.strictEqual(SW.OFFER, 2);
  assert.strictEqual(L.swOffer(G).length, 2);
  L.swNew({ seed: 4 });
  assert.strictEqual(SW.OFFER, 3);
});

test('ribbon: size and points change', () => {
  L.swNew({ seed: 2, rule: { ribbon: { pts: 14 } } });
  assert.strictEqual(SW.BONUS_PTS, 14);
  assert.strictEqual(SW.BONUS_SIZE, 7);
  L.swNew({ seed: 2 });
});

test('price: cost and time change for the patches in range', () => {
  const base = PATCHES.map(p => [p.cost, p.time]);
  L.swNew({ seed: 2, rule: { price: [{ max: 3, cost: -9 }] } });
  PATCHES.forEach((p, i) => assert.strictEqual(p.cost, p.n <= 3 ? 0 : base[i][0]));
  L.swNew({ seed: 2, rule: { price: [{ pay: true, time: 1 }] } });
  PATCHES.forEach((p, i) => assert.strictEqual(p.time, base[i][1] + (p.inc > 0 ? 1 : 0)));
  L.swNew({ seed: 2, rule: { price: [{ half: true }] } });
  PATCHES.forEach((p, i) => assert.strictEqual(p.cost, Math.ceil(base[i][0] / 2)));
  L.swNew({ seed: 2 });
  PATCHES.forEach((p, i) => assert.deepStrictEqual([p.cost, p.time], base[i]));
});

test('noflip: each patch keeps only the four turns of its cells', () => {
  const full = PATCHES.map(p => p.or.length);
  L.swNew({ seed: 2, rule: { noflip: true } });
  PATCHES.forEach((p, i) => assert.ok(p.or.length <= 4 && p.or.length <= full[i]));
  L.swNew({ seed: 2 });
  PATCHES.forEach((p, i) => assert.strictEqual(p.or.length, full[i]));
});

test('touch: a new patch must share an edge with sewn cloth', () => {
  const G = L.swNew({ seed: 5, rule: { touch: true } });
  assert.strictEqual(SW.TOUCH, true);
  G.board[0][0] = 0; // one sewn square in the corner
  const p = PATCHES[0];
  const edge = (cells, x, y) => cells.some(([cx, cy]) => {
    const X = x + cx, Y = y + cy;
    return [[X + 1, Y], [X - 1, Y], [X, Y + 1], [X, Y - 1]].some(([nx, ny]) => nx >= 0 && ny >= 0 && nx < 9 && ny < 9 && G.board[0][ny * 9 + nx] === 0);
  });
  const fits = L.swPlacements(G.board[0], p);
  assert.ok(fits.length > 0);
  fits.forEach(([o, x, y]) => assert.ok(edge(p.or[o], x, y), `placement ${o} ${x} ${y} does not touch`));
  L.swNew({ seed: 5 });
  assert.strictEqual(SW.TOUCH, false);
});

test('torn and pre put 99 and 101 on both boards', () => {
  const G = L.swNew({ seed: 6, rule: { torn: ROWS('#') } });
  assert.strictEqual(G.board[0][0], 99);
  assert.strictEqual(G.board[1][0], 99);
  const H = L.swNew({ seed: 6, rule: { pre: ROWS('.#') } });
  assert.strictEqual(H.board[0][1], 101);
  assert.strictEqual(H.board[1][1], 101);
  L.swNew({ seed: 6 });
});

test('off puts -2 on both boards', () => {
  const G = L.swNew({ seed: 6, rule: { off: ROWS('#') } });
  assert.strictEqual(G.board[0][0], -2);
  assert.strictEqual(G.board[1][0], -2);
  L.swNew({ seed: 6 });
});

test('inc: both players earn extra income per gold spot', () => {
  const G = L.swNew({ seed: 7, rule: { inc: 2 } });
  assert.deepStrictEqual(G.inc, [2, 2]);
  L.swNew({ seed: 7 });
  assert.deepStrictEqual(L.swNew({ seed: 7 }).inc, [0, 0]);
});

test('mend: a torn square takes leather only with mend', () => {
  const torn = ROWS('#');
  const G = L.swNew({ seed: 8, rule: { torn, mend: true } });
  assert.strictEqual(L.swLeaOk(G, 0, 0), true);
  const H = L.swNew({ seed: 8, rule: { torn } });
  assert.strictEqual(L.swLeaOk(H, 0, 0), false);
  assert.strictEqual(L.swLeaOk(H, 0, 1), true);
  L.swNew({ seed: 8 });
});

test('a normal game after a rule game has normal values again', () => {
  L.swNew({ seed: 9, rule: { start: 12, track: 41, gold: [11], lea: [8], offer: 2, ribbon: { pts: 14 }, touch: true, price: [{ half: true }], noflip: true, inc: 2 } });
  const G = L.swNew({ seed: 9 });
  assert.strictEqual(G.rule, undefined);
  assert.deepStrictEqual(G.btn, [5, 5]);
  assert.deepStrictEqual(G.inc, [0, 0]);
  assert.strictEqual(snapshot(), BASE);
});
