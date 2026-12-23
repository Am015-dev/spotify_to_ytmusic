// Win rates of the journey: node campsim.js [games=40] [stops: all|c1,c2] [levels: easy,medium,hard] [who: beginner|practised]   FROM=100: several at once
// beginner: a sensible one who often misjudges a move and never funds a prize; practised: the game's own advice.
globalThis.OH_MAP = require('./src/map.js'); const OH = require('./src/engine.js'), AI = globalThis.OHAI = require('./src/ai.js'), ST = require('./src/journey-stops.js'), D = require('../campaign.json');
const N = +process.argv[2] || 40, WHICH = (process.argv[3] || 'all'), LV = (process.argv[4] || 'easy,medium,hard').split(','), WHO = process.argv[5] || 'beginner', FROM = +process.env.FROM || 0;
let seed = 11 + FROM; Math.random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const me = () => { if (WHO !== 'beginner') return AI.decide('hard'); let m = AI.decide(50); if (m && m.t === 'award') m = AI.decide(80); return m; };
D.chapters.filter(c => WHICH === 'all' || WHICH.split(',').includes(c.id)).forEach(c => LV.forEach(l => {
  const i = ['easy', 'medium', 'hard'].indexOf(l), slip = process.env.SLIP ? +process.env.SLIP : c.opponent.slip[i], s = JSON.parse(JSON.stringify(c.setup)); if (Array.isArray(s.gens)) s.gens = process.env.GENS ? +process.env.GENS : s.gens[i]; if (s.lead) s.lead = process.env.LEAD ? +process.env.LEAD : s.lead[i];
  let w = 0, g = 0, a = 0, b = 0; for (let k = FROM; k < FROM + N; k++) { ST.begin(s, 500 + k * 7919); let n = 0; while (!OH.G.over && n++ < 9000) if (!OH.performMove(OH.sideToAct() ? AI.decide(slip) : me())) throw new Error('illegal ' + c.id); const e = OH.checkInvariants(); if (e.length) throw new Error(c.id + e); if (ST.won(OH.G)) w++; g += OH.G.gen; a += OH.G.final[0].total; b += Math.max(...OH.G.final.slice(1).map(x => x.total), 0); }
  console.log([c.id, l, w, N, (g / N).toFixed(1), (a / N).toFixed(0), (b / N).toFixed(0), slip].join(' '));
}));
