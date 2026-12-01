// Golden guard: the Node engine must replay the browser-recorded games bit for bit (same final state hash, scores, log, hints).
const test = require('node:test'), assert = require('node:assert');
const E = require('../src/engine.js'), A = require('../src/ai.js'), { goldenStream, GOLDEN_CASES } = require('./golden-stream.js');
const gold = require('./golden.json');
test('golden: Node replays the browser-recorded games identically', () => {
  GOLDEN_CASES.forEach((c, i) => assert.deepStrictEqual(goldenStream(E, A, c[0], c[1], c[2]), gold[i], 'seed ' + c[0]));
});
