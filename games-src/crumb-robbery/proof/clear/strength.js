// Win rate of one seat played by the new computer player against three of the old one, and the old one in the same seat on the same seeds. node proof/clear/strength.js <old ai.js> [games]
const cp = require('child_process'), os = require('os'), path = require('path'), a = process.argv.slice(2);
if (a[0] === 'piece') {
  const E = require('../../engine.js'), NEW = require('../../ai.js'), OLD = require(a[3]), S = { n: 0, neu: 0, old: 0 };
  for (let g = +a[1]; g < +a[2]; g++) { for (const [key, hero] of [['neu', NEW], ['old', OLD]]) { let k = 0; const G = E.newGame({ seats: 4, seed: 5000 + g }); while (G.phase !== 'over' && k++ < 1500) { const s = E.toMove(G); E.act(G, s, (s === g % 4 ? hero : OLD).choose(E.view(G, s), 'normal', g * 1000 + k)); } const W = G.result.winners; S[key] += W.includes(g % 4) ? 1 / W.length : 0; } S.n++; }
  console.log(JSON.stringify(S));
} else {
  const old = path.resolve(a[0]), tmp = path.join(__dirname, '../../ai.js'), N = +a[1] || 400, P = os.cpus().length, sum = {}; let left = P;
  for (let i = 0; i < P; i++) cp.execFile('node', [__filename, 'piece', Math.floor(N * i / P), Math.floor(N * (i + 1) / P), old].map(String), (e, out, err) => { if (e) console.error(err); const q = JSON.parse(out); for (const k in q) sum[k] = (sum[k] || 0) + q[k]; if (!--left) console.log(sum.n, 'games: new', (100 * sum.neu / sum.n).toFixed(1), '% old', (100 * sum.old / sum.n).toFixed(1), '%'); });
}
