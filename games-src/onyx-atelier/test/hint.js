// Hint correctness: at EVERY decision point (both sides) of N seeded games, the hint plan must be legal step by step, apply without error,
// and its words must name the same gems, board spaces and jewel the move uses. Side 0 follows the hint; side 1 is random / greedy / easy.
// node test/hint.js [games]   (default 2000; run.sh uses fewer unless FULL=1)
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
function at(s) { return 'row ' + (Math.floor(s / 5) + 1) + ', column ' + (s % 5 + 1); }
function checkText(E, A, G, m, txt) {
  const N = A.NAME, T = A.TIER, need = [], P = G.pl[G.turn];
  const jewel = id => { const c = E.card(id); need.push(T[c.lvl - 1], c.b === 'x' ? 'matches a colour' : c.b ? N[c.b] : 'no colour'); if (c.pts) need.push(c.pts + ' point'); };
  if (m.t === 'take') m.cells.forEach(s => need.push(N[G.board[s]] + ' (' + at(s) + ')'));
  else if (m.t === 'buy') { if (m.res !== undefined) { jewel(P.res[m.res]); need.push('you kept'); } else { jewel(G.pyr[m.l][m.i]); need.push(T[m.l] + ' row, jewel ' + (m.i + 1)); } }
  else if (m.t === 'reserve') { need.push('Gold at ' + at(m.gold)); if (m.deck) need.push('top of the ' + T[m.l] + ' deck'); else { jewel(G.pyr[m.l][m.i]); need.push(T[m.l] + ' row, jewel ' + (m.i + 1)); } }
  else if (m.t === 'fav' || m.t === 'tok') need.push(N[G.board[m.cell]] + ' at ' + at(m.cell));
  else if (m.t === 'steal' || m.t === 'disc' || m.t === 'wild') need.push(N[m.c]);
  else if (m.t === 'royal') need.push(m.id === 1 ? '3-point' : '2-point', ['Encore', '', 'Favour', 'Pinch'][m.id]);
  else if (m.t === 'refill') need.push('Refill'); else if (m.t === 'pass') need.push('pass');
  const miss = need.filter(w => txt.indexOf(w) < 0);
  if (/undefined|null|NaN/.test(txt)) miss.push('bad word in text');
  return miss;
}
function run(seed) {
  const { rng, decide, E, A } = require('./bots.js'), rand = rng(seed), G = E.newGame(seed, seed % 2), other = ['random', 'greedy', 'easy'][seed % 3];
  let points = 0, steps = 0;
  while (!G.over && G.n < 400) {
    const seq = A.hint(G); points++;
    if (!seq.length) return { seed, points, err: 'empty hint with moves ' + E.validMoves(G).length };
    const H = E.clone(G);
    for (const m of seq) {
      steps++;
      if (!E.legal(H, m)) return { seed, points, err: 'illegal hint step ' + JSON.stringify(m) + ' at turn ' + H.n };
      const miss = checkText(E, A, H, m, A.hintText(H, m)).concat(/undefined|null|NaN/.test(A.hintText(H, m, true)) ? ['short text'] : []);
      if (miss.length) return { seed, points, err: 'text "' + A.hintText(H, m) + '" misses ' + miss.join(' | ') };
      try { E.performMove(H, m); } catch (e) { return { seed, points, err: 'hint step threw ' + e.message }; }
    }
    for (const m of (G.turn === 0 ? seq : decide(other, G, rand))) { if (G.over) break; E.performMove(G, m); }
  }
  return { seed, points, steps, err: G.over ? null : 'no end' };
}
if (!isMainThread) parentPort.postMessage(workerData.map(run));
else {
  const N = +process.argv[2] || 2000, W = require('os').cpus().length, t0 = Date.now(), parts = Array.from({ length: W }, () => []);
  for (let i = 0; i < N; i++) parts[i % W].push(700000 + i);
  Promise.all(parts.map(p => new Promise((res, rej) => { const w = new Worker(__filename, { workerData: p }); w.on('message', res); w.on('error', rej); }))).then(rs => {
    const R = rs.flat(), bad = R.filter(r => r.err);
    console.log(`hint: ${R.length} games, ${R.reduce((s, r) => s + r.points, 0)} decision points, ${R.reduce((s, r) => s + (r.steps || 0), 0)} hint steps checked, ${bad.length} bad, ${((Date.now() - t0) / 1000).toFixed(1)} s`);
    bad.slice(0, 8).forEach(r => console.log('  FAIL seed ' + r.seed + ': ' + r.err));
    process.exit(bad.length ? 1 : 0);
  });
}
