// Each power kind added in December forced into 3 games (its birds start on the table), then plain games: no stuck game, no broken state.
//   node tests/new-powers.js [plain games=60] [first seed=1]
const PP = require('../src/engine.js'), AI = require('../src/ai.js'), D = PP.DATA;
const N = process.argv[2] ? +process.argv[2] : 60, S0 = +process.argv[3] || 1, KINDS = [...new Set(D.birds.slice(120).map(b => b.pw).filter(Boolean))];
let bad = 0, turns = [], score = [], first = 0, played = 0; const fired = {};
function play(seed, n, kind, solo) {
  const seats = Array.from({ length: n }, (_, i) => solo && i ? { name: 'Flock', kind: 'automa', lvl: 'normal' } : { name: 'P' + i, kind: 'ai', lvl: ['easy', 'normal'][(seed + i) % 2] });
  const G = PP.newGame({ seats, seed, goalSide: seed % 4 ? 'green' : 'blue' }); let k = 0, forced = !kind;
  while (G.phase !== 'over' && k++ < 6000) {
    if (!forced && G.phase === 'play') { forced = true; D.birds.filter(b => b.pw === kind).slice(0, n * 2).forEach((b, i) => { const p = G.pl[i % n]; if (p.auto) return; [G.deck, G.disc].concat(G.pl.map(q => q.hand)).forEach(a => { const j = a.indexOf(b.id); if (j >= 0) a.splice(j, 1); }); const t = G.tray.indexOf(b.id); if (t >= 0) G.tray[t] = G.deck.shift(); p.board['FGW'.indexOf(b.h[0])].push({ id: b.id, eggs: 0, cache: 0, tuck: 0 }); }); }
    const s = PP.sideToAct(G), m = k % 7 === 0 && G.q && G.q.h !== 'setup' ? PP.validMoves(G, s)[0] : AI.choose(G, s, G.pl[s].lvl), r = m && PP.performMove(G, m, s);
    if (!r || !r.ok) { bad++; console.log('STUCK', seed, kind, G.q && G.q.h, JSON.stringify(m), r && r.err); return; }
    G.fx.forEach(e => { if (e.k === 'pw' && PP.B[e.id].pw) fired[PP.B[e.id].pw] = (fired[PP.B[e.id].pw] || 0) + 1; });
    const iv = PP.checkInvariants(G); if (iv.length) { bad++; console.log('BROKEN', seed, kind, iv[0]); return; }
  }
  if (G.phase !== 'over') { bad++; console.log('ENDLESS', seed, kind); return; }
  if (!kind && !solo) { played++; turns.push(G.turn); G.final.forEach(f => score.push(f.total)); if (G.winner === 0) first++; }
}
KINDS.forEach((k, i) => [2, 3, 2].forEach((n, j) => play(S0 * 1000 + i * 3 + j, n, k, j === 2)));
for (let g = 0; g < N; g++) play(S0 * 100000 + g, 2 + g % 4, null, false);
const avg = a => a.length ? (a.reduce((x, y) => x + y, 0) / a.length).toFixed(1) : '-', quiet = KINDS.filter(k => !fired[k]);
if (quiet.length) bad++;
console.log((bad ? 'FAIL' : 'PASS') + ' new-powers: ' + KINDS.length + ' kinds x 3 games + ' + played + ' plain games (2-5 players), problems ' + bad + (quiet.length ? ', never fired: ' + quiet : '') + ', steps/game ' + avg(turns) + ', score avg ' + avg(score) + ' (min ' + Math.min(...score) + ', max ' + Math.max(...score) + ')');
process.exit(bad ? 1 : 0);
