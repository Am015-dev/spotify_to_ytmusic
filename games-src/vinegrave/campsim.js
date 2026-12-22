// Win rates of the journey by simulation: the player's seat is a sensible beginner (step j50 in src/ai.js, the Easy player: sees one free action ahead, misjudges by about 3 points),
// against the stop's own rivals, rules and length. node campsim.js [games=100] [stops=all|1,5-8] [levels=easy,medium,hard | ladder] [player=j50]
//   ladder: nine steps of the rivals' skill at every stop, to choose from (campaign.json setup.skills). One process per core.
const VG = require('./src/engine.js'), VAI = require('./src/ai.js'), V = VG.V, C = require('./campaign.json').chapters, { fork } = require('child_process');
function game(i, skill, seed, me) {
  const def = JSON.parse(JSON.stringify(C[i])); def.setup.skill = skill; const G = VG.newGame(Object.assign(VG.stopGame(def), { seed })); let n = 0;
  while (G.phase === 'play' && n++ < 1500) { const s = VG.actor(G), m = VAI.choose(G, s === 0 ? me : G.p[s].ai); if (!VG.apply(G, m).ok) throw new Error('illegal at stop ' + (i + 1) + ' ' + JSON.stringify(m)); }
  if (G.phase !== 'over' || VG.check(G).length) throw new Error('stop ' + (i + 1) + ' ends badly: ' + VG.check(G)); const p = G.p[0], need = def.goal.test, sc = VG.score(G, 0).total, rest = G.p.slice(1).map((x, k) => VG.score(G, k + 1).total);
  const o = { score: sc, rival: Math.max(...rest), margin: sc - Math.max(...rest), glass: p.glass, found: p.found, guards: p.guards.length, helpers: p.helpers.length, shrines: p.idols.filter(d => d.used).length, bought: p.deck.concat(p.play, p.hand).filter(k => V.CARDS[k].cost).length, first: G.templeOrder[0] === 0 ? 1 : 0, turns: G.turns }; o.top = G.winner === 0; o.win = o.top && (!need || o[need.k] >= need.v); return o;
}
if (process.send) process.on('message', j => { const o = []; for (let g = j.from; g < j.to; g++) o.push(game(j.i, j.skill, 3000 + g * 31 + j.i * 977, j.me)); process.send({ j, o }); });
else {
  const A = process.argv, N = +A[2] || 100, stops = (A[3] && A[3] !== 'all' ? A[3] : '1-' + C.length).split(',').flatMap(s => { const [a, b] = s.split('-').map(Number); return b ? Array.from({ length: b - a + 1 }, (_, k) => a + k - 1) : [a - 1]; }), me = A[5] || 'j50', lad = A[4] === 'ladder';
  const jobs = [], got = {}, t0 = Date.now(), cols = lad ? ['j0', 'j10', 'j20', 'j30', 'j40', 'j50', 'j60', 'j75', 'j90'] : (A[4] || 'easy,medium,hard').split(',');
  stops.forEach(i => cols.forEach(c => { const skill = lad ? c : C[i].setup.skills[c]; for (let g = 0; g < N; g += 10) jobs.push({ i, c, skill, me, from: g, to: Math.min(N, g + 10) }); }));
  let live = 0; const pc = (o, f) => Math.round(100 * o.filter(f).length / Math.max(1, o.length)), av = (o, f) => (o.reduce((a, x) => a + f(x), 0) / Math.max(1, o.length)).toFixed(0);
  const end = () => { console.log('| Stop | ' + cols.join(' | ') + ' | points, rival | second flag | third flag | turns |\n|' + '---|'.repeat(cols.length + 5));
    stops.forEach(i => { const mid = got[i + (lad ? cols[3] : cols.indexOf('medium') < 0 ? cols[0] : 'medium')] || [], w = mid.filter(x => x.win), st = C[i].stars; console.log(`| ${i + 1} ${C[i].title}${C[i].boss ? ' (boss)' : ''} | ` + cols.map(c => got[i + c] ? pc(got[i + c], x => x.win) + ' %' : '').join(' | ') + ` | ${av(mid, x => x.score)}, ${av(mid, x => x.rival)} | ${pc(w, x => x[st[1].test.k] >= st[1].test.v)} % | ${pc(w, x => x[st[2].test.k] >= st[2].test.v)} % | ${av(mid, x => x.turns)} |`); });
    console.log(N + ' games each, ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s'); process.exit(0); };
  for (let k = 0; k < 4; k++) { const c = fork(__filename); live++; const next = () => { const j = jobs.shift(); if (j) c.send(j); else { c.kill(); if (!--live) end(); } }; c.on('message', m => { const K = m.j.i + m.j.c; (got[K] = got[K] || []).push(...m.o); next(); }); c.on('exit', code => { if (code) { console.log('a worker stopped'); process.exit(1); } }); next(); }
}
