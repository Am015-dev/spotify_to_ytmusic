// First flight check: node tut-sim.js [games=200] -> an easy computer pilot with Ravi at "hard"; exit 1 when fewer than 80% land.
// Four processes share the games; the hard co-pilot thinks for real, so 200 games take a few minutes on one core.
const cp = require('child_process');
if (!process.argv[3]) {
  const N = +process.argv[2] || 200, K = Math.max(1, Math.min(4, require('os').cpus().length)); let won = 0, n = 0, left = K; const why = [];
  for (let i = 0; i < K; i++) cp.execFile(process.execPath, [__filename, Math.ceil(N / K), i * 1000 + 1], (e, out) => { if (e) { console.error(e.message); process.exit(1); } const r = JSON.parse(out); won += r.won; n += r.n; why.push(JSON.stringify(r.why)); if (!--left) { console.log('landed ' + won + ' of ' + n, why.join(' ')); process.exit(won >= n * .8 ? 0 : 1); } });
  return;
}
const FA = require('./src/engine.js'); require('./src/ai.js'); const P = require('./tut-plan.js'); const N = +process.argv[2], S0 = +process.argv[3];
let won = 0; const why = {};
for (let g = 0; g < N; g++) {
  const G = FA.newGame(Object.assign({ seed: (S0 + g) * 7919, ai: ['easy', 'hard'] }, P.setup));
  for (let n = 0; n < 300 && !G.result; n++) { const s = FA.pending(G)[0], m = FA.AI.move(G, s, G.ai[s], {}); if (!FA.performMove(G, m, s).ok) throw new Error('refused ' + JSON.stringify(m)); }
  if (G.result && G.result.win) won++; else { const k = G.result ? G.result.why + ':' + Object.keys(G.result.checks || {}).filter(c => !G.result.checks[c]) : 'stuck'; why[k] = (why[k] || 0) + 1; }
}
console.log(JSON.stringify({ won, n: N, why }));
