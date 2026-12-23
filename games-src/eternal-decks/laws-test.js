// Law 3, measured on the engine of the page: node laws-test.js [games]. One line per question: random taps, always the hint, turns without a choice.
const ED = require('./src/engine.js'), B = require('./src/bot.js'), N = +process.argv[2] || 40, out = {};
function game(st, level, g, pick) {   // the person (seat 0) plays by `pick`, the teammates think
  const G = ED.newGame({ seed: g * 13 + 5, players: 2 + g % 3, stage: st, level }); let r = g + 3, one = 0, all = 0; const rn = () => (r = r * 16807 % 2147483647) / 2147483647;
  for (let t = 0; !G.over && t < 900; t++) { const M = ED.legalMoves(G), s = G.cur; if (!s) { all++; if (M.length < 2) one++; } ED.play(G, s ? B.teamMove(G) : pick(G, M, rn)); B.signal(G, s); }
  return { win: G.over === 'win', one, all };
}
const rnd = (G, M, rn) => M[Math.floor(rn() * M.length)], hint = G => { let b, v = -1e9; ED.legalMoves(G).forEach(m => { const x = B.score(G, m); if (x > v) { v = x; b = m; } }); return b; };
const JOBS = [['normal', 'standard', rnd], ['easy', 'beginner', rnd], ['hint', 'beginner', hint]];
if (process.argv[3]) {   // one worker: job, every 4th game
  const [, level, pick] = JOBS[+process.argv[3][0]], r = { w: 0, one: 0, all: 0 }; for (let g = +process.argv[3][1]; g < N; g += 4) { const x = game('ABCDEF'[g % 6], level, g, pick); r.w += x.win; r.one += x.one; r.all += x.all; } console.log(JSON.stringify(r));
} else (async () => {
  const run = a => new Promise(ok => require('child_process').execFile(process.execPath, [__filename, N, a], (e, so) => ok(JSON.parse(so))));
  for (let j = 0; j < 3; j++) { const L = await Promise.all([0, 1, 2, 3].map(q => run('' + j + q))), sum = k => L.reduce((a, x) => a + x[k], 0); out[JOBS[j][0]] = Math.round(100 * sum('w') / N); if (j === 2) out.empty = Math.round(100 * sum('one') / sum('all')); }
  console.log(JSON.stringify({ games: N, ...out }));
})();
