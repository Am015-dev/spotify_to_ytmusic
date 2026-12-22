// How hard is each stop of the journey? A sensible beginner (YOU) plays every stop of campaign.json on Easy, Medium and Hard against the rival's skill.
//   node journey-sim.js [games=200] [- stops] the table, and FAIL if a target is missed (the targets are in JOURNEY.md)
//   node journey-sim.js 200 fit [stops]     win rate over a ladder of rival skills, and the skills that meet the targets (for campaign.json)
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads'), os = require('os');
const YOU = .55;   // a sensible beginner: sees the good plans and a rival about to win, but two turns in five plays a so-so plan
const LADDER = [0, .15, .3, .45, .6, .75, .9, 1];
const E = require('./src/engine.js'), A = require('./src/ai.js'), C = require('./campaign.json').chapters;
const aim = i => [Math.min(95, aim1(i) + 15), aim1(i), aim1(i) - 15], aim1 = i => 82 - 42 * i / (C.length - 1);   // Medium: 82 % at the first stop, 40 % at the last
function game(c, skill, seed) {
  const G = E.newGame(seed, seed & 1); E.chapterSetup(G, c.setup, c.twist, c.opponent.ai);
  while (!G.over && G.n < 300) for (const m of A.pick(G, G.turn ? skill : YOU)) { if (G.over) break; E.performMove(G, m, true); }
  return [G.over && G.over.winner === 0 ? 1 : 0, G.n];
}
if (!isMainThread) { parentPort.on('message', j => { let w = 0, t = 0; for (let k = 0; k < j.n; k++) { const r = game(C[j.i], j.s, 7919 * (j.i + 1) + (j.from + k) * 104729); w += r[0]; t += r[1]; } parentPort.postMessage({ ...j, w, t }); }); }
else {
  const N = +process.argv[2] || 200, fit = process.argv[3] === 'fit', pick = process.argv[4] ? process.argv[4].split(',').map(x => x - 1) : C.map((_, i) => i), jobs = [], out = {};
  pick.forEach(i => (fit ? LADDER : [0, 1, 2]).forEach(k => { for (let f = 0; f < N; f += 20) jobs.push({ i, k, s: fit ? k : C[i].opponent.skill[k], from: f, n: Math.min(20, N - f) }); }));
  jobs.sort((a, b) => b.s - a.s);   // slow games first, so all cores end together
  const total = jobs.length; let done = 0;
  const report = () => {
    let bad = 0, last = null; const at = (i, k) => 100 * out[i + '/' + k][0] / N;
    pick.forEach(i => { const c = C[i], name = String(i + 1).padStart(2) + ' ' + c.id.padEnd(4) + c.title.padEnd(24);
      if (fit) { const y = LADDER.map(k => at(i, k)); for (let j = 1; j < y.length; j++) y[j] = Math.min(y[j], y[j - 1]);   // more skill never means an easier rival
        const s = aim(i).map(a => { if (a >= y[0]) return LADDER[0]; for (let j = 1; j < y.length; j++) if (y[j] <= a) return +(LADDER[j - 1] + (LADDER[j] - LADDER[j - 1]) * (y[j - 1] - a) / (y[j - 1] - y[j] || 1)).toFixed(2); return 1; });
        console.log(name + LADDER.map((k, j) => k + ':' + y[j].toFixed(0)).join(' ') + '  aim ' + aim(i).map(Math.round) + '  FIT ' + c.id + ' ' + JSON.stringify(s)); return; }
      const w = [0, 1, 2].map(k => at(i, k)), off = [];
      if (c.act === 1 && (w[1] < 68 || w[1] > 87)) off.push('first region 70-85'); if (i === C.length - 1 && (w[1] < 33 || w[1] > 47)) off.push('last boss 35-45'); if (last != null && pick.includes(i - 1) && Math.abs(last - w[1]) > 12) off.push('step ' + (w[1] - last).toFixed(0)); if (w[0] < w[1] + 5 || w[2] > w[1] - 5) off.push('levels too close');
      last = w[1]; bad += off.length; console.log('| ' + (i + 1) + ' | ' + c.title + ' | ' + w.map(x => x.toFixed(0) + ' %').join(' | ') + ' | ' + (out[i + '/1'][1] / N).toFixed(0) + ' |' + (off.length ? '  <- ' + off.join(', ') : '')); });
    if (!fit) console.log(bad ? 'FAIL ' + bad : 'PASS'); process.exit(bad && !fit ? 1 : 0); };
  for (let k = 0; k < (+process.env.W || os.cpus().length); k++) { const w = new Worker(__filename), next = () => { const j = jobs.shift(); if (j) w.postMessage(j); };
    w.on('message', r => { const o = out[r.i + '/' + r.k] = out[r.i + '/' + r.k] || [0, 0]; o[0] += r.w; o[1] += r.t; if (++done === total) report(); else next(); }); w.on('error', e => { console.error(e); process.exit(2); }); next(); }
}
