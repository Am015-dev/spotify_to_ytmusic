// The plain game must stay move for move the same when every add-on box is off.   node golden.js [--write]
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const HB = require('./src/engine.js'); require('./src/ai.js'); try { require('./src/water.js'); require('./src/ridge.js'); require('./src/fair.js'); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; }
const F = path.join(__dirname, 'golden.json'), out = {};
for (const [name, np, solo, lv] of [['2p', 2, 0, 'normal'], ['3p', 3, 0, 'normal'], ['4p', 4, 0, 'easy'], ['solo1', 1, 1, 'normal'], ['solo3', 1, 3, 'normal']]) for (let s = 1; s <= 4; s++) {
  const G = HB.newGame({ players: Array.from({ length: np }, (_, i) => ({ name: 'S' + i, ai: lv })), solo: solo ? { difficulty: solo } : null, seed: 700 + s }), h = crypto.createHash('md5');
  h.update(JSON.stringify(G)); let n = 0;
  while (G.phase !== 'over' && n++ < 3000) { const m = HB.AI.choose(G, HB.actor(G)); h.update(JSON.stringify(m)); HB.apply(G, m); }
  h.update(JSON.stringify(G)); out[name + ':' + s] = h.digest('hex').slice(0, 12);
}
if (process.argv.includes('--write')) { fs.writeFileSync(F, JSON.stringify(out, null, 1) + '\n'); console.log('golden written: ' + Object.keys(out).length); process.exit(0); }
const want = JSON.parse(fs.readFileSync(F, 'utf8')), bad = Object.keys(want).filter(k => want[k] !== out[k]);
console.log('golden: ' + (Object.keys(want).length - bad.length) + ' of ' + Object.keys(want).length + ' plain games unchanged' + (bad.length ? ', CHANGED ' + bad.join(' ') : '')); process.exit(bad.length ? 1 : 0);
