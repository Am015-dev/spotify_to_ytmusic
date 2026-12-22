// Move-by-move fingerprint of the normal game.
// node --test sim/base.test.js        compares with sim/base.json
// node sim/base.test.js write         rewrites sim/base.json
const test = require('node:test'), assert = require('node:assert'), crypto = require('crypto'), fs = require('fs'), path = require('path');
const L = require('./lib.js');
const OUT = path.join(__dirname, 'base.json');
const LEVELS = ['easy', 'normal', 'hard'];

function sha1(s) { return crypto.createHash('sha1').update(s).digest('hex'); }

function play(level, seed, first) {
  const G = L.swNew({ seed, first }), rnd = L.swRng(seed + 17), lines = [];
  let n = 0;
  while (!G.over) {
    if (++n > 400) throw new Error(`stuck: ${level} seed ${seed}`);
    const m = L.aiMove(G, level, rnd);
    const r = L.swApply(G, m);
    if (!r.ok) throw new Error(`illegal ${JSON.stringify(m)} (${r.why}): ${level} seed ${seed}`);
    const e = L.swCheck(G);
    if (e) throw new Error(`invariant ${e}: ${level} seed ${seed}`);
    lines.push(JSON.stringify(m) + '|' + JSON.stringify(G.btn) + '|' + JSON.stringify(G.pos) + '|' + JSON.stringify(G.board[0]) + '|' + JSON.stringify(G.board[1]));
  }
  return { turns: G.turns, sha1: sha1(lines.join('\n')) };
}

function fingerprints() {
  const out = [];
  for (const level of LEVELS) for (let i = 0; i < 12; i++) {
    const seed = 101 + i, first = i % 2;
    out.push({ level, seed, first, ...play(level, seed, first) });
  }
  return out;
}

if (process.argv.includes('write')) {
  const games = fingerprints();
  fs.writeFileSync(OUT, JSON.stringify({ games }, null, 2) + '\n');
  console.log(`wrote ${games.length} games to ${OUT}`);
} else {
  test('normal game matches sim/base.json move by move', () => {
    const expected = JSON.parse(fs.readFileSync(OUT, 'utf8')).games;
    assert.deepStrictEqual(fingerprints(), expected);
  });
}
