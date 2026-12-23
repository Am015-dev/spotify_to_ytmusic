// Law 3, measured on the engine of the page: node laws-test.js [games]. One line per question: random taps, always the hint, turns without a choice.
const ED = require('./src/engine.js'), B = require('./src/bot.js'), N = +process.argv[2] || 40, out = {};
function game(st, level, g, pick) {   // the person (seat 0) plays by `pick`, the teammates think
  const G = ED.newGame({ seed: g * 13 + 5, players: 2 + g % 3, stage: st, level }); let r = g + 3, one = 0, all = 0; const rn = () => (r = r * 16807 % 2147483647) / 2147483647;
  for (let t = 0; !G.over && t < 900; t++) { const M = ED.legalMoves(G), s = G.cur; if (!s) { all++; if (M.length < 2) one++; } ED.play(G, s ? B.best(G) : pick(G, M, rn)); B.signal(G, s); }
  return { win: G.over === 'win', one, all };
}
const rnd = (G, M, rn) => M[Math.floor(rn() * M.length)], hint = G => { let b, v = -1e9; ED.legalMoves(G).forEach(m => { const x = B.score(G, m); if (x > v) { v = x; b = m; } }); return b; };
let one = 0, all = 0; const rate = (level, pick) => { let w = 0; for (let g = 0; g < N; g++) { const x = game('ABCDEF'[g % 6], level, g, pick); w += x.win; one += x.one; all += x.all; } return Math.round(100 * w / N); };
out.games = N; out.normal = rate('standard', rnd); out.easy = rate('beginner', rnd); one = all = 0; out.hint = rate('beginner', hint); out.empty = Math.round(100 * one / all); console.log(JSON.stringify(out));
