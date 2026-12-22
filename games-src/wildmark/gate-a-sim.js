// Balance of the normal game with drawn cards. Usage: node gate-a-sim.js <pair> [games=40] [seed=1]; pair = "normal:random", "hard:normal", 2 players, seats alternate, ties = half.
// Players: any computer level, or random = any legal move.
global.window = global; ['data', 'engine', 'cards', 'scenarios', 'ai'].forEach(f => require('./src/' + f + '.js'));
const W = window.WM, [A, B] = (process.argv[2] || 'normal:random').split(':'), N = +(process.argv[3] || 40), S0 = +(process.argv[4] || 1), CARDS = process.argv[5] || 'mix';
const pick = (G, who) => { if (who !== 'random') return W.AI.choose(G, who); const m = W.moves(G); return m[Math.floor(W.rnd(G) * m.length)]; };
let win = 0, sa = 0, sb = 0, slow = 0, stuck = 0, t0 = Date.now();
for (let g = 0; g < N; g++) {
  const me = g % 2, G = W.newGame({ np: 2, seed: S0 * 10000 + g, cards: CARDS.length > 1 ? CARDS : W.sameCards(CARDS), ai: ['normal', 'normal'] }); let c = 0;
  while (!G.over && c++ < 900) { const t = Date.now(); W.apply(G, pick(G, G.cur === me ? A : B)); slow = Math.max(slow, Date.now() - t); }
  if (!G.over) { stuck++; continue; } win += G.winner === me ? 1 : G.winner === -2 ? .5 : 0; sa += G.res[me].total; sb += G.res[1 - me].total;
}
console.log(JSON.stringify({ A, B, CARDS, games: N, winA: +(100 * win / N).toFixed(1), avgA: +(sa / N).toFixed(1), avgB: +(sb / N).toFixed(1), slowestMoveMs: slow, stuck, sec: Math.round((Date.now() - t0) / 1000) }));
