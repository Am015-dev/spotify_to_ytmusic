// Whole AI games at every player count and alone, with the invariants checked after every move. The single rules are in logic-test.js.
// node rules-test.js [games] [from] [box]  box = x4 (its cards), leaders, mimic, ember, red, x4all (everything of the box), goals, fierce, x3all (the solo add-ons); from = the first game number, to run parts side by side
const VG = require('./src/engine.js'), VAI = require('./src/ai.js'), V = VG.V;
let fails = 0; const ok = (c, msg) => { if (!c) { fails++; console.log('FAIL', msg); } };
// ---- full games
const N = +process.argv[2] || 60; let stuck = 0, illegal = 0, errs = 0, games = 0; const tot = {}, len = [], wins = {};
const BOXES = { x7: g => ({ x7: true }), night: g => ({ x7: true, track: 'night', lead5: true }), day: g => ({ x7: true, track: 'day', lead5: true }), x7all: g => ({ x4: true, x5: true, x7: true, leaders: true, lead5: true, red: true, track: ['night', 'day'][(g >> 2) % 2], goals: 3, fierce: true, rivalLevel: 6 + g % 5 }), x4: g => ({ x4: true }), leaders: g => ({ leaders: true }), mimic: g => ({ track: 'mimic' }), ember: g => ({ track: 'ember' }), red: g => ({ x4: true, red: true }), x5: g => ({ x5: true }), lead5: g => ({ lead5: true }), cascade: g => ({ track: 'cascade' }), root: g => ({ track: 'root' }), x5all: g => ({ x5: true, lead5: true, track: ['cascade', 'root'][g % 2] }), all: g => ({ x4: true, x5: true, leaders: true, lead5: true, red: true, track: ['mimic', 'ember', 'cascade', 'root'][(g >> 1) % 4], goals: 3, fierce: true, rivalLevel: 6 + g % 5 }), goals: g => ({ goals: 2 + g % 3, goalTop: g % 2 === 0 }), fierce: g => ({ fierce: true, rivalLevel: 5 + g % 6 }), x3all: g => ({ goals: 3, fierce: true, rivalLevel: 5 + g % 6 }), x4all: g => ({ x4: true, leaders: [V.LEADS[g % 6]], track: ['mimic', 'ember'][(g >> 2) % 2], red: g % 3 === 0 }) }, BOX = process.argv[4], byLead = {};
const SOLO = { goals: 1, fierce: 1, x3all: 1 };   // the solo add-ons: every game is played alone
const FROM = +process.argv[3] || 0; for (let g = FROM; g < FROM + N; g++) {
  const np = SOLO[BOX] ? 1 : [1, 2, 3, 4][g % 4], solo = np === 1, lv = ['easy', 'normal', 'hard'];
  const seats = Array.from({ length: np }, (_, i) => ({ name: 'P' + i, ai: lv[(g + i) % 3] }));
  const G = VG.newGame(Object.assign({ np, seed: 1000 + g, side: g % 8 < 4 ? 1 : 2, seats, solo, rivalLevel: lv[g % 3] }, BOX ? BOXES[BOX](g) : {})); let steps = 0;
  while (G.phase === 'play' && steps < 3000) {
    const s = VG.actor(G), m = VAI.choose(G, G.p[s].ai); if (!m) { stuck++; break; }
    const r = VG.apply(G, m); if (!r.ok) { illegal++; console.log('illegal', g, r.err); break; }
    const e = VG.check(G); if (e.length) { errs++; if (errs < 5) console.log('invariant', e.join('; ')); break; } steps++;
  }
  if (G.phase !== 'over') { stuck++; continue; } games++; len.push(G.turns); G.p.forEach((p, i) => { if (p.lead) (byLead[p.lead] = byLead[p.lead] || []).push(VG.score(G, i).total); });
  const key = (solo ? 'solo-' + G.rival.lvl : np + 'p') + (G.side === 2 ? ' far' : ''); tot[key] = tot[key] || []; tot[key].push(solo ? [VG.score(G, 0).total, VG.rivalScore(G)] : G.p.map((p, i) => VG.score(G, i).total));
  if (!solo) G.p.forEach((p, i) => { if (G.winner === i) wins[p.ai] = (wins[p.ai] || 0) + 1; }); else if (G.winner === 0) wins['solo-win-' + G.rival.lvl] = (wins['solo-win-' + G.rival.lvl] || 0) + 1;
}
const avg = a => (a.reduce((x, y) => x + y, 0) / a.length).toFixed(1);
for (const k in tot) console.log(k, 'games', tot[k].length, 'avg scores', tot[k][0].map((_, i) => avg(tot[k].map(r => r[i]))).join(' / '));
for (const k in byLead) console.log('  leader', k, byLead[k].length, 'avg', avg(byLead[k]));
console.log('turns avg', avg(len), 'wins by level', JSON.stringify(wins));
ok(stuck === 0 && illegal === 0 && errs === 0, `full games: stuck ${stuck} illegal ${illegal} invariant ${errs}`);
{ const G = VG.newGame({ seed: 21 }), P = G.p[0]; P.res.compass = 6; const T = new Set(VG.moves(G).map(m => m.t)); ok(['dig', 'disc', 'buy', 'play', 'pass'].every(t => T.has(t)), 'the first turn offers every kind of move: ' + [...T]); const src = require('fs').readdirSync(__dirname + '/src').map(f => require('fs').readFileSync(__dirname + '/src/' + f, 'utf8')).join(''); ok(!/no-ruins|no-stall|G\.gate/.test(src), 'nothing of the table is hidden in the first game'); }
console.log(fails ? 'FAIL ' + fails : 'PASS rules-test (' + games + ' AI games)'); process.exit(fails ? 1 : 0);
