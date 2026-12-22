// The journey's win rates by simulation: the player's seat is played by the computer (skill), against each stop's rivals, twist and level.
//   node tests/camp-sim.js [games per stop=40] [skill=normal|hint] [level=easy|medium|hard]
const PP = require('../src/engine.js'), AI = require('../src/ai.js'), C = require('../campaign.json');
const N = +process.argv[2] || 40, SK = process.argv[3] || 'normal', LV = process.argv[4] || 'medium', L = ['easy', 'normal', 'hard'], by = { easy: -1, medium: 0, hard: 1 }[LV];
const step = l => L[Math.max(0, Math.min(2, L.indexOf(l) + by))], out = [];
C.chapters.forEach((c, i) => {
  let won = 0, goal = 0;
  for (let g = 0; g < N; g++) {
    const seats = [{ name: 'You', kind: 'ai', lvl: SK }].concat(c.setup.solo ? [{ name: 'F', kind: 'automa', lvl: step(c.opponent.aiLevel) }] : [{ name: 'R', kind: 'ai', lvl: step(c.opponent.aiLevel) }], (c.setup.extra || []).map(x => ({ name: x.name, kind: 'ai', lvl: step(x.lvl || 'normal') })));
    const G = PP.newGame({ seats, seed: 7000 + i * 500 + g, twist: c.twist }); let k = 0;
    while (G.phase !== 'over' && k++ < 6000) { const s = PP.sideToAct(G); if (!PP.performMove(G, AI.choose(G, s, G.pl[s].lvl), s).ok) throw new Error('stuck at ' + c.id); }
    const me = G.final[0], best = Math.max(...G.final.slice(1).map(f => f.total)), w = G.winner === 0, q = c.goal, v = { forest: G.pl[0].board[0].length, score: me.total }[q.k || q.type];
    if (w) won++; if (q.type === 'margin' ? w && me.total - best >= q.value : q.type === 'win' ? w : v >= q.value && (q.winNotNeeded || w)) goal++;
  }
  out.push(goal / N); console.log(`${LV} stop ${String(i + 1).padStart(2)}${c.boss ? ' boss' : '     '} ${c.title.padEnd(22)} goal ${Math.round(100 * goal / N)}%  won ${Math.round(100 * won / N)}%`);
});
[1, 2, 3].forEach(a => { const l = out.filter((x, i) => C.chapters[i].act === a); console.log(`${LV} region ${a}: goal ${Math.round(100 * l.reduce((x, y) => x + y, 0) / l.length)}%`); });
