// Stop rules that score or happen in play: one test per point, both seats, and full easy games on every rule.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const L = require('./lib.js');

// 9 rows of 9 signs from a list of [x, y] marked squares
const mk = pts => { const rows = Array.from({ length: 9 }, () => Array(9).fill('.')); pts.forEach(([x, y]) => { rows[y][x] = '#'; }); return rows.map(r => r.join('')).join('/'); };
const game = (rule, seed = 5, first = 0) => L.swNew({ seed, rule, first });
const fill = (G, s, idx, v = 100) => idx.forEach(i => { G.board[s][i] = v; });
const seatTurn = (G, s) => { G.cur = s; G.pend = null; G.pos = [10, 10]; G.stamp = [1, 1]; };

[0, 1].forEach(s => {
  test(`seat ${s}: rain marks the squares still empty when the token passes`, () => {
    const G = game({ rain: { at: 10, cells: mk([[0, 0], [1, 0]]) } }, 5, s);
    seatTurn(G, s); G.pos[s] = 9; G.board[s][0] = 5; G.pos[1 - s] = 9;
    const r = L.swApply(G, { t: 'adv' }); assert.ok(r.ok);
    const rain = G.ev.find(e => e.k === 'rain');
    assert.ok(rain && rain.s === s, 'rain event for the mover');
    assert.strictEqual(rain.cells.length, 1, 'square 0 has cloth, only square 1 is ruined');
    assert.strictEqual(G.board[s][1], 99);
    assert.strictEqual(G.board[s][0], 5);
  });

  test(`seat ${s}: pattern pays its points once`, () => {
    const G = game({ pat: { cells: mk([[0, 0], [1, 0]]), pts: 8, name: 'Corners' } }, 5, s);
    fill(G, s, [0]); G.pend = { seat: s };
    const r = L.swApply(G, { t: 'leather', x: 1, y: 0 }); assert.ok(r.ok);
    const ev = G.ev.find(e => e.k === 'pat'); assert.deepStrictEqual([ev.s, ev.pts], [s, 8]);
    assert.deepStrictEqual(L.swScore(G, s).ex, [['Corners', 8]]);
    assert.strictEqual(L.swStats(G, s).pat, 1);
  });

  test(`seat ${s}: a full row pays its buttons at once`, () => {
    const G = game({ rows: 3 }, 5, s);
    fill(G, s, [0, 1, 2, 3, 4, 5, 6, 7]); G.pend = { seat: s }; const before = G.btn[s];
    const r = L.swApply(G, { t: 'leather', x: 8, y: 0 }); assert.ok(r.ok);
    assert.strictEqual(G.btn[s], before + 3);
    assert.deepStrictEqual(G.ev.find(e => e.k === 'rows'), { k: 'rows', s, n: 1, pay: 3 });
    assert.strictEqual(L.swStats(G, s).rows, 1);
  });

  test(`seat ${s}: first home gets the finish points`, () => {
    const G = game({ finish: 7 }, 5, s);
    seatTurn(G, s); G.pos[s] = 52; G.pos[1 - s] = 52;
    assert.ok(L.swApply(G, { t: 'adv' }).ok);
    assert.ok(G.ev.some(e => e.k === 'finish' && e.s === s));
    assert.deepStrictEqual(L.swScore(G, s).ex, [['First home', 7]]);
    assert.strictEqual(L.swStats(G, s).finish, 1);
  });

  test(`seat ${s}: a torn square mended with leather is an event`, () => {
    const G = game({ torn: mk([[0, 0]]), mend: true }, 5, s);
    G.pend = { seat: s };
    assert.ok(L.swApply(G, { t: 'leather', x: 0, y: 0 }).ok);
    assert.ok(G.ev.some(e => e.k === 'mend' && e.s === s));
    assert.strictEqual(L.swStats(G, s).mended, 1);
  });

  test(`seat ${s}: full 3x3 blocks and lonely holes are scored`, () => {
    const G = game({ blocks: 3, lonely: 3 }, 5, s);
    fill(G, s, [0, 1, 2, 9, 10, 11, 18, 19, 20]);
    const ex = L.swScore(G, s).ex;
    assert.deepStrictEqual(ex.find(x => x[0] === 'Full blocks'), ['Full blocks', 3]);
    assert.strictEqual(L.swStats(G, s).blocks, 1);
    const H = game({ lonely: 3 }, 5, s); fill(H, s, [...Array(81).keys()].filter(i => i !== 40));
    assert.deepStrictEqual(L.swScore(H, s).ex.find(x => x[0] === 'Lonely holes'), ['Lonely holes', -3]);
    assert.strictEqual(L.swStats(H, s).lonely, 1);
  });

  test(`seat ${s}: income counts as points when incpts is set`, () => {
    const G = game({ incpts: true }, 5, s); G.inc[s] = 4;
    assert.deepStrictEqual(L.swScore(G, s).ex, [['Income', 4]]);
  });
});

test('pattern: the second player gets only the second points', () => {
  const G = game({ pat: { cells: mk([[0, 0], [1, 0]]), pts: 12, second: 4, name: 'Heart' } }, 5, 0);
  fill(G, 0, [0]); G.pend = { seat: 0 }; assert.ok(L.swApply(G, { t: 'leather', x: 1, y: 0 }).ok);
  fill(G, 1, [0]); G.pend = { seat: 1 }; assert.ok(L.swApply(G, { t: 'leather', x: 1, y: 0 }).ok);
  assert.strictEqual(L.swScore(G, 0).ex[0][1], 12);
  assert.strictEqual(L.swScore(G, 1).ex[0][1], 4);
  assert.strictEqual(L.swStats(G, 1).patfirst, 0);
  assert.strictEqual(L.swStats(G, 0).patfirst, 1);
});

test('jump: after an advance the needle moves on', () => {
  const G = game({ jump: 1 }, 5, 0); const before = G.start;
  assert.ok(L.swApply(G, { t: 'adv' }).ok);
  assert.strictEqual(G.start, (before + 1) % G.ring.length);
});

test('without a rule nothing is scored or happens', () => {
  const G = game(null, 5, 0);
  fill(G, 0, [0, 1, 2, 9, 10, 11, 18, 19, 20]);
  assert.deepStrictEqual(L.swScore(G, 0).ex, []);
  assert.strictEqual(L.swStats(G, 0).blocks, 1);
  assert.strictEqual(L.swStats(G, 0).rows, 0);
  assert.strictEqual(L.swStats(G, 0).pat, 0);
});

// Full games on every stop rule of journey.json, easy against easy, swCheck after every move.
const journey = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'journey.json'), 'utf8'));
journey.stops.filter(st => st.rule).forEach(st => {
  test(`full easy games on "${st.name}" end with swCheck clean`, () => {
    for (let g = 0; g < 4; g++) {
      const G = game(st.rule, 300 + g, g % 2), rnd = L.swRng(900 + g);
      let n = 0;
      while (!G.over) {
        if (++n > 400) throw new Error(`stuck: ${st.name} game ${g}`);
        const m = L.aiMove(G, 'easy', rnd);
        const r = L.swApply(G, m);
        assert.ok(r.ok, `illegal ${JSON.stringify(m)} (${r.why}) on ${st.name}`);
        assert.strictEqual(L.swCheck(G), null);
      }
      assert.ok(G.over, 'end reached');
      assert.ok(L.swStats(G, 0).score !== undefined);
    }
  });
});

test('strict: every empty square costs more, for both', () => {
  for (const s of [0, 1]) { const G = game({ strict: 2 }, 5, s); assert.deepStrictEqual(L.swScore(G, s).ex, [['Counted twice', -162]]); }
});
