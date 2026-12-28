// Makes field.json: typical decks of each round, from practice cups of 8 rivals. node field-make.js [times]
const fs = require('fs'), f = __dirname + '/field.json', E = require('./engine.js');
if (!fs.existsSync(f) || process.argv[3] === 'new') fs.writeFileSync(f, JSON.stringify(Array(8).fill([E.START])));
const A = require('./ai.js'), N = +process.argv[2] || 3;
for (let t = 0; t < N; t++) {
  const out = Array.from({ length: 8 }, () => []);
  for (let g = 0; g < 12; g++) {
    const G = E.newGame({ seats: 8, seed: 5000 + t * 100 + g }); let i = 0, r = 0;
    while (G.phase !== 'over') { const s = E.toAct(G)[0]; const was = G.p[s].d && G.p[s].d.step, q = G.phase === 'lasttrim' ? 8 : G.round; const x = A.choose(E.view(G, s), 'normal', g * 5000 + i++); if (was === 'trim' && x.a === 'done') out[q - 1].push(G.p[s].deck.map(c => G.k[c]).sort()); E.act(G, s, x); }
  }
  const pick = out.map((L, r) => r === 7 ? L.slice(0, 24) : L.filter((_, i) => i % 4 === t % 4).slice(0, 24)); fs.writeFileSync(f, '[\n' + pick.map(x => JSON.stringify(x)).join(',\n') + '\n]\n'); A.setField(pick);
  console.log(t, pick.map(L => (L.reduce((n, d) => n + d.length, 0) / L.length).toFixed(1)).join(' '));
}
