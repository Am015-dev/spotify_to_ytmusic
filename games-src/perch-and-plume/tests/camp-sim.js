// The journey's win rates by simulation. The player's seat is a sensible beginner: the 'Best' plan of the help (points now, never plans ahead).
// TAPS=1 in front: the player touches anything that is allowed instead (law 3: under 10 % on Medium, under 20 % on Easy).
//   node tests/camp-sim.js [games per stop=100] [level=easy|medium|hard|all] [stops=all|1,4-6] [skill for all rivals, to try one out]
const PP = require('../src/engine.js'), AI = require('../src/ai.js'), R = require('../src/journey-rules.js'), C = require('../campaign.json').chapters;
const N = +process.argv[2] || 100, LV = ['easy', 'medium', 'hard'], lv = process.argv[3] || 'all', T = process.argv[5];
const S = (process.argv[4] || 'all') === 'all' ? C.map((c, i) => i) : process.argv[4].split(',').flatMap(s => { const [a, b] = s.split('-').map(Number); return Array.from({ length: (b || a) - a + 1 }, (_, i) => a + i - 1); });
const rows = {};
LV.filter(l => lv === 'all' || l === lv).forEach(l => { const k = LV.indexOf(l); S.forEach(i => {
  const c = JSON.parse(JSON.stringify(C[i])), at = o => { o.skill = T ? +T : o.skill && o.skill[k]; }; at(c.opponent); (c.setup.extra || []).forEach(at); if (c.opponent.levels) c.opponent.aiLevel = c.opponent.levels[k];
  let won = 0, goal = 0, sc = 0, best = 0;
  for (let g = 0; g < N; g++) {
    const o = R.options(c); Object.assign(o.seats[0], { kind: 'ai', lvl: 'hint', taste: c.goal.k }); o.seed = 7000 + i * 1000 + g;
    const G = PP.newGame(o); o.prep(G); let n = 0;
    while (G.phase !== 'over') { if (n++ > 6000) throw new Error('stuck at ' + c.id); const s = PP.sideToAct(G), l = process.env.TAPS && !s && G.phase === 'play' ? PP.validMoves(G, 0) : []; if (!PP.performMove(G, l.length ? l[Math.floor(Math.random() * l.length)] : AI.choose(G, s, G.pl[s].lvl), s).ok) throw new Error('stuck at ' + c.id); }
    const w = G.winner === 0; if (w) won++; if (w && (!c.goal.k || G.pl[0].board[0].length >= c.goal.value)) goal++; sc += G.final[0].total; best += Math.max(...G.final.slice(1).map(f => f.total));
  }
  (rows[i] = rows[i] || [])[k] = Math.round(100 * goal / N); console.log(`${l.padEnd(6)} stop ${String(i + 1).padStart(2)} ${c.boss ? 'boss' : '    '} ${c.title.padEnd(22)} goal ${rows[i][k]}%  won ${Math.round(100 * won / N)}%  points ${Math.round(sc / N)} : ${Math.round(best / N)}`);
}); });
if (lv === 'all') S.forEach(i => console.log('| ' + (i + 1) + ' ' + C[i].title + ' | ' + rows[i].join(' | ') + ' |'));
