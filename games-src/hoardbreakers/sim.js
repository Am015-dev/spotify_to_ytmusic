// Win rates with the companion brain in every seat. node sim.js [games per row, default 200]
// one row per process: node sim.js 200 easy
const E = require('./src/engine.js'), A = require('./src/ai.js'), N = +process.argv[2] || 200, ALL = ['fighter', 'cleric', 'paladin', 'rogue', 'wizard'];
for (const lvl of process.argv[3] ? [process.argv[3]] : ['easy', 'normal', 'hard']) { let line = lvl.padEnd(7);
  for (const n of [1, 2, 3, 4, 5]) { let w = 0, turns = 0, tiles = 0; const t0 = Date.now(); let bad = 0;
    for (let s = 1; s <= N; s++) { const G = E.newGame({ seed: s * 31 + n, lvl, heroes: Array.from({ length: n }, (_, i) => ({ id: ALL[(s + i) % 5] })) }); let i = 0; while (!G.over && i++ < 3000) { E.apply(G, A.think(G).m); } if (!G.over) bad++; if (E.check(G).length) bad++; if (G.over && G.over.win) w++; turns += G.turn; tiles += G.stat.tiles; }
    line += `  ${n} heroes ${(100 * w / N).toFixed(0)}% (${(turns / N).toFixed(0)} turns, ${(tiles / N).toFixed(0)} tiles${bad ? ', BAD ' + bad : ''}, ${((Date.now() - t0) / N).toFixed(0)}ms)`; }
  console.log(line); }
