// How often the computer team wins a stop of the Journey. Every seat looks ahead (bot.js teamMove), nobody sees hidden cards.
// node journey-sim.js <games> probe '<setup json>' ...                       any set-up
// node journey-sim.js <games> stops [easy|medium|hard|all] [stopId ...]      the stops of campaign.json, as the Journey really starts them
// The same games every run. One game takes 3 to 10 seconds: all processors are used. JSON=1 prints one JSON object per line.
const { fork } = require('child_process'), os = require('os'), path = require('path');
const ED = require('./src/engine.js'), BOT = require('./src/bot.js');

function play(setup, g) {
  const np = setup.mode === 'solo' ? 3 : setup.players || 2, G = ED.newGame({ ...setup, seed: 977 * g + 13, first: g % np }); let n = 0;
  while (!G.over && n++ < 3000) { const s = G.cur; ED.play(G, BOT.teamMove(G) || BOT.best(G)); if (!G.solo) BOT.signal(G, s); }
  return { win: G.over === 'win', turns: G.turn + 1, prisms: G.bonus.length, favors: G.favors, score: G.stage ? G.keys : G.mode === 'practice' ? G.woke.length : ED.nStars(G) };
}
if (process.argv[2] === '--child') process.on('message', j => process.send({ i: j.i, r: play(j.setup, j.g) }));
else {
  const [, , N = '30', mode = 'stops', ...rest] = process.argv, games = +N, rows = [];
  if (mode === 'probe') rest.forEach(s => rows.push({ name: s, setup: JSON.parse(s) }));
  else {
    const { levelSetup } = require('./src/journey-levels.js'), C = require('./campaign.json'), LV = ['easy', 'medium', 'hard'], want = LV.includes(rest[0]) ? [rest[0]] : LV, only = rest.filter(x => !LV.includes(x) && x !== 'all');
    C.chapters.forEach((c, k) => { if (!only.length || only.includes(c.id)) want.forEach(l => { const d = JSON.parse(JSON.stringify(c)); levelSetup(d, l); rows.push({ name: 'stop ' + (k + 1) + ' ' + c.id + ' ' + l, id: c.id, level: l, setup: d.setup }); }); });
  }
  const jobs = []; for (let g = 0; g < games; g++) rows.forEach((r, i) => jobs.push({ i, g, setup: r.setup }));
  rows.forEach(r => { r.out = []; });
  const med = a => a.length ? a.sort((x, y) => x - y)[a.length >> 1] : 0;
  const line = r => { const w = r.out.filter(x => x.win), o = { name: r.name, id: r.id, level: r.level, win: Math.round(100 * w.length / r.out.length), games: r.out.length, turns: med(w.map(x => x.turns)), prism: w.length ? Math.round(100 * w.filter(x => x.prisms > 0).length / w.length) : 0, favor: w.length ? Math.round(100 * w.filter(x => x.favors > 0).length / w.length) : 0, score: +(r.out.reduce((s, x) => s + x.score, 0) / r.out.length).toFixed(1) };
    console.log(process.env.JSON ? JSON.stringify(o) : String(o.win).padStart(3) + ' %  ' + o.name + '   (' + o.games + ' games; won in ' + o.turns + ' turns, Prism left ' + o.prism + ' %, Favor left ' + o.favor + ' %, mean ' + o.score + ')'); };
  for (let k = 0; k < os.cpus().length; k++) {
    const p = fork(path.join(__dirname, 'journey-sim.js'), ['--child']), next = () => { const j = jobs.shift(); if (j) p.send(j); else p.disconnect(); };
    p.on('message', m => { const r = rows[m.i]; r.out.push(m.r); if (r.out.length === games) line(r); next(); }); next();
  }
}
