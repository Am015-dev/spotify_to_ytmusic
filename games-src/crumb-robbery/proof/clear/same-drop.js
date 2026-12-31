// How often a shove with two or more rivals to pick from offers only rivals who would drop the same (the words on the pick cards). node proof/clear/same-drop.js [games]
const cp = require('child_process'), os = require('os'), a = process.argv.slice(2);
if (a[0] === 'piece') {
  const E = require('../../engine.js'), A = require('../../ai.js'), S = { asks: 0, same: 0, mine: 0, mineSame: 0 };
  for (let g = +a[1]; g < +a[2]; g++) { let k = 0; const G = E.newGame({ seats: 4, seed: 1000 + g });
    while (G.phase !== 'over' && k++ < 1500) { const q = G.ask; if (q && q.k === 'shove') { const vic = [...new Set(q.opts.map(o => o.b))].filter(b => b !== 'goose' && b !== undefined);
          if (vic.length > 1) { const set = v => [...new Set(q.opts.filter(o => o.b === v).map(o => o.drop))].sort().join(); const same = vic.every(v => set(v) === set(vic[0])); S.asks++; S.same += same; if (G.b[q.b].seat === g % 4) { S.mine++; S.mineSame += same; } } }
      const s = E.toMove(G); E.act(G, s, A.choose(E.view(G, s), 'normal', g * 1000 + k)); } }
  console.log(JSON.stringify(S));
} else {
  const N = +a[0] || 400, P = os.cpus().length, sum = {}; let left = P;
  for (let i = 0; i < P; i++) cp.execFile('node', [__filename, 'piece', Math.floor(N * i / P), Math.floor(N * (i + 1) / P)].map(String), (e, out, err) => { if (e) console.error(err); const q = JSON.parse(out); for (const k in q) sum[k] = (sum[k] || 0) + q[k]; if (!--left) console.log(N, 'games:', JSON.stringify(sum), 'same', (100 * sum.same / sum.asks).toFixed(1) + ' %'); });
}
