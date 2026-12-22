// node same-test.js [write]   With every box switched off the game stays move for move the same: 60 seeded games, compared with proof/same.json.
const fs = require('fs'), path = require('path'), crypto = require('crypto'); const CF = require('./src/engine.js'); require('./src/ai.js');
const F = path.join(__dirname, 'proof', 'same.json'), out = [];
for (let g = 0; g < 60; g++) {
  const np = 2 + g % 3, G = CF.newGame({ players: np, seed: 900 + g, ai: ['normal', 'easy', 'normal', 'easy'].slice(0, np), setMode: [1, 2, 3, 4, 'random'][g % 5], tubes: g % 2 === 1 }), h = crypto.createHash('md5');
  while (G.phase !== 'over') for (const s of CF.pending(G)) { const m = Object.assign({}, CF.AI.choose(G, s)); delete m.label; h.update(s + JSON.stringify(m)); const r = CF.apply(G, s, m); if (!r.ok) throw new Error(r.error); }
  out.push(h.digest('hex').slice(0, 10) + ' ' + G.players.map(p => p.vp).join('-'));
}
if (process.argv[2] === 'write') { fs.writeFileSync(F, JSON.stringify(out, null, 0) + '\n'); console.log('written'); process.exit(0); }
const old = JSON.parse(fs.readFileSync(F, 'utf8')), bad = out.filter((x, i) => x !== old[i]);
console.log(bad.length ? 'FAIL ' + bad.length + ' of 60 games differ' : 'PASS 60 games the same'); process.exit(bad.length ? 1 : 0);
