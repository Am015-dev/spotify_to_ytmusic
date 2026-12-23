// The journey by simulation: node campsim.js [games=100] [stops=all|1,5-8] [levels=easy,medium,hard]
// My seat is played by a sensible beginner ('newcomer'). Rivals, table and own rule are the stop's (src/journey-rules.js).
'use strict';
const HB = require('./src/engine.js');
const AI = require('./src/ai.js');
const HBJ = require('./src/journey-rules.js');
const C = require('../campaign.json').chapters;
const [, , N0, W, L] = process.argv;
const N = +N0 || 100;
const STOPS = (W && W !== 'all' ? W : '1-' + C.length).split(',').flatMap(s => {
  const [a, b] = s.split('-').map(Number);
  return Array.from({ length: (b || a) - a + 1 }, (_, i) => a + i);
});
// the stop's table: seat 0 is the beginner, the rivals sit at the seats after
function table(d, lv) {
  const ais = HBJ.levels(d, lv);
  return [{ name: 'You', ai: 'newcomer' }].concat(ais.map((ai, i) => ({ name: 'Rival ' + (i + 1), ai })));
}
// play every seat with its own level until the game is over
function play(G) {
  for (let s = 0; G.phase !== 'over'; s++) {
    if (s > 20000) throw new Error('game does not end');
    const a = HB.actor(G), r = HB.apply(G, AI.choose(G, a, G.players[a].ai));
    if (!r.ok) throw new Error(r.error);
  }
  return G;
}
for (const n of STOPS) {
  const d = C[n - 1], solo = !!d.setup.solo, out = [];
  for (const lv of (L || 'easy,medium,hard').split(',')) {
    let won = 0, me = 0, best = 0;
    for (let g = 0; g < N; g++) {
      const seed = 9000 + n * 1000 + g * 17;
      let G;
      if (solo) G = HB.newGame({ players: [{ name: 'You', ai: 'newcomer' }], solo: { difficulty: HBJ.solo(d, lv) }, seed });
      else G = HB.newGame({ players: table(d, lv), seed });
      HBJ.apply(G, d);
      play(G);
      const o = G.over;
      if (solo) { if (HBJ.won(G, d, lv)) won++; me += o.scores[0].total; best += o.grim.total; }
      else { if (HBJ.won(G, d, lv)) won++; me += o.scores[0].total; best += Math.max(...o.scores.slice(1).map(s => s.total)); }
    }
    out.push(lv + ' ' + (100 * won / N).toFixed(0) + '% (' + (me / N).toFixed(0) + ':' + (best / N).toFixed(0) + ')');
  }
  console.log(String(n).padStart(2), d.id.padEnd(4), d.title.padEnd(26), out.join('  '));
}
