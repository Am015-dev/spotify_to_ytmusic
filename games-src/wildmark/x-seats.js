// The default of Play (all five extras) at every number of players: random taps against Gentle, always the hint against Normal; checks the table after each move.
// node x-seats.js [players 1..6] [games=40]
global.window = global; ['data', 'engine', 'cards', 'scenarios', 'waymarks', 'goals', 'ai'].forEach(f => require('./src/' + f + '.js'));
const W = window.WM, np = +(process.argv[2] || 2), N = +(process.argv[3] || 40), x = { promo: 1, duo: 1, tiles: 1, cards: 1, way: 1, far: 1 };
let rs = 7, bad = 0; const rnd = () => (rs = (rs * 16807) % 2147483647) / 2147483647, pick = l => l[Math.floor(rnd() * l.length)];
const BOT = { random: G => pick(W.moves(G).filter(m => m.t !== 'wipe' && m.t !== 'free' && (m.t !== 'back' || W.moves(G).length === 1 || rnd() < 0.2))), hint: G => W.AI.choose(G, 'hard') };
const run = (bot, lv) => {
  let won = 0, mine = 0, best = 0;
  for (let g = 0; g < N; g++) {
    const me = g % np, G = W.newGame({ np, seed: 6000 + g, cards: 'mix', ai: Array(np).fill(lv), x }); let n = 0;
    while (!G.over && n++ < 2000) { const m = G.cur === me ? BOT[bot](G) : W.AI.choose(G, lv); if (!m) break; W.apply(G, m); if (W.check(G).length) { bad++; console.log('BAD', g, W.check(G)); break; } }
    if (!G.over) { bad++; console.log('STUCK', g, G.stage); continue; }
    won += G.winner === me ? 1 : 0; mine += G.res[me].total; best += Math.max(0, ...G.res.filter((_, i) => i !== me).map(r => r.total));
  }
  return (np > 1 ? Math.round(100 * won / N) + '% ' : '') + '(' + (mine / N).toFixed(0) + ' : ' + (best / N).toFixed(0) + ')';
};
console.log(np + ' players, ' + N + ' games each: random against gentle ' + run('random', 'gentle') + ' | hint against normal ' + run('hint', 'normal')); process.exit(bad ? 1 : 0);
