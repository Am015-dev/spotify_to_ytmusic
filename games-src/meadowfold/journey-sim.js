// Measures how hard each journey stop is on Easy, Medium and Hard. A sensible beginner plays the player's seat (the easy player with skill .8: it sees good
// moves but often takes the second best one) and is pulled toward the stop's goal the way the Hint is. The player always starts, as in the game.
// node journey-sim.js [games=100] [stops=1-20 or 3,8,10-12] [levels=easy,medium,hard]   EASIER=1 measures the easier retry, STR=.8 tries one strength for the rivals, OVER='{"pockets":4}' other settings.
const fs = require('fs'), path = require('path'), { fork } = require('child_process'), os = require('os');
const LV = { easy: 0, medium: 1, hard: 2 };
if (process.argv[2] === 'work') {
  const src = ['data.js', 'engine.js', 'ai.js', 'journey-data.js'].map(f => fs.readFileSync(path.join(__dirname, 'src', f), 'utf8')).join('\n');
  process.on('message', ({ stop, lvl, n, seed, easier, over, str }) => {
    let sd = seed; const M = Object.create(Math); ['floor', 'max', 'min', 'round', 'ceil', 'abs', 'pow', 'sqrt', 'log'].forEach(k => M[k] = Math[k]); M.random = () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; };
    const { E, AI, J, g } = new Function('Math', src + ';return {E:E,AI:AI,J:JOURNEY,g:function(){return G}}')(M);
    const st = Object.assign(J.STOPS[stop], over || {}); if (str != null) st.rivals.forEach((r, i) => r.s = [0, 0, 0].fill(str - .4 * i)); let ok = 0, won = 0, reached = 0, pts = 0, turns = 0; const all = [], goal = [];
    for (let i = 0; i < n; i++) {
      const o = J.setup(st, easier, LV[lvl]); E.newGame(o); let G; g().seats[0].skill = .8;
      while (!(G = g()).over) { for (const m of AI.plan(E.seat().ai || 'easy')) { if (g().over) break; E.apply(m); } }
      const r = J.judge(st, o.need, G), t = G.result.scores[0].total; ok += r.ok; won += r.won; reached += r.reached; if (o.need) goal.push(r.now); pts += t; all.push(t); turns += G.seats[0].turns;
    }
    process.send({ stop, lvl, n, ok, won, reached, pts, turns, all, goal });
  });
} else {
  const n = +process.argv[2] || 100, list = (process.argv[3] || '1-20').split(',').flatMap(x => { const [a, b] = x.split('-').map(Number); return Array.from({ length: (b || a) - a + 1 }, (_, i) => a - 1 + i); }), lv = (process.argv[4] || 'easy,medium,hard').split(','), over = process.env.OVER ? JSON.parse(process.env.OVER) : null;
  const jobs = [], res = {}, B = Math.min(n, 25);
  for (const s of list) for (const l of lv) for (let i = 0; i < n; i += B) jobs.push({ stop: s, lvl: l, n: Math.min(B, n - i), seed: 7919 * (s + 1) + 104729 * (i + 1) + l.length, easier: !!process.env.EASIER, over, str: process.env.STR ? +process.env.STR : null });
  const rows = {}, row = s => { const c = lv.map(l => { const r = res[s + l], q = r.all.sort((x, y) => x - y); return `${l} ${Math.round(100 * r.ok / r.n)}% (won ${Math.round(100 * r.won / r.n)} goal ${Math.round(100 * r.reached / r.n)} pts ${Math.round(r.pts / r.n)} top fifth ${q[Math.floor(q.length * .8)]} turns ${(r.turns / r.n).toFixed(1)}${r.goal.length ? ' goals ' + [.1, .25, .4, .5, .6, .75, .9].map(x => r.goal.sort((a, b) => a - b)[Math.floor(r.goal.length * x)]).join('/') : ''})`; }); console.log(`${s + 1}: ` + c.join(' | ')); rows[s + 1] = Object.fromEntries(lv.map(l => [l, Math.round(1000 * res[s + l].ok / res[s + l].n) / 10])); };
  let live = Math.min(os.cpus().length, jobs.length); const T = Date.now();
  for (let i = live; i--;) { const w = fork(__filename, ['work']); const next = () => { const j = jobs.shift(); if (j) w.send(j); else { w.disconnect(); if (!--live) done(); } };
    w.on('message', m => { const r = res[m.stop + m.lvl] = res[m.stop + m.lvl] || { n: 0, ok: 0, won: 0, reached: 0, pts: 0, turns: 0, all: [], goal: [] }; for (const k of Object.keys(r)) if (k === 'all' || k === 'goal') r[k].push(...m[k]); else r[k] += m[k]; if (lv.every(l => (res[m.stop + l] || {}).n === n)) row(m.stop); next(); }); next(); }
  const done = () => {
    if (process.env.OUT) fs.writeFileSync(process.env.OUT, JSON.stringify({ games: n, rows }, null, 1)); console.log(((Date.now() - T) / 1000).toFixed(0) + ' s'); };
}
