// Self-play: N seeded games per matchup, rule invariants checked after EVERY move, balance stats at the end. Runs on all CPU cores.
// node test/sim.js [scale]   scale 1 = 20,000 games (default), 0.05 = quick
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const os = require('os');
const MIX = [['random', 'random', 14700], ['greedy', 'greedy', 2000], ['greedy', 'random', 2500], ['easy', 'easy', 600],
  ['normal', 'random', 500], ['normal', 'normal', 150], ['hard', 'normal', 30], ['normal', 'greedy', 100]];   // 20,580 games, sized to run in ~4 min on 4 cores
const CAP = 400;   // turns: a game that has not ended by then is a dead end (real games end near 60)

function play(a, b, seed) {
  const { rng, decide, E } = require('./bots.js'), D = require('../src/data.js');
  const T0 = Date.now(), rand = rng(seed), G = E.newGame(seed, (seed >> 1) & 1), kinds = [a, b], hi = [[0, 0], [0, 0]], err = [];
  const ptsOf = P => P.cards.reduce((s, id) => s + D.CARDS[id].pts, 0) + P.roy.reduce((s, id) => s + D.ROYALS[id].pts, 0);
  let moves = 0, passes = 0;
  try {
    while (!G.over && G.n < CAP) {
      const seq = decide(kinds[G.turn], G, rand);
      if (!seq.length) throw new Error('no move for side ' + G.turn);
      for (const m of seq) {
        if (G.over) break;
        if (m.t === 'pass') passes++;
        const n0 = G.n; E.performMove(G, m); moves++;
        E.checkInvariants(G);
        G.pl.forEach((P, i) => {
          const pts = E.points(P), cr = E.crowns(P);
          if (pts !== ptsOf(P)) throw new Error('points != sum of jewel + patron points');
          if (pts < hi[i][0] || cr < hi[i][1]) throw new Error('score went down');
          hi[i] = [pts, cr];
          if ((G.n > n0 || G.over) && E.tokens(P) > 10) throw new Error('turn ended with more than 10 tokens');
        });
        if (!G.over && !E.validMoves(G).length) throw new Error('no legal move and no pass offered');
      }
    }
  } catch (e) { err.push(e.message); }
  const P = G.over ? G.over.winner : -1;
  return { ms: Date.now() - T0, a, b, seed, over: !!G.over, how: G.over && G.over.how, win: P, first: G.first, n: G.n, moves, passes,
    pts: [E.points(G.pl[0]), E.points(G.pl[1])], err: err[0] };
}

if (!isMainThread) {
  const out = []; for (const [a, b, s] of workerData) out.push(play(a, b, s));
  parentPort.postMessage(out);
} else {
  const scale = +process.argv[2] || 1, t0 = Date.now(), jobs = [];
  MIX.forEach(([a, b, n], k) => { for (let i = 0; i < Math.max(2, Math.round(n * scale)); i++) jobs.push(i % 2 ? [b, a, 100000 * (k + 1) + i] : [a, b, 100000 * (k + 1) + i]); });
  const W = os.cpus().length, parts = Array.from({ length: W }, () => []);
  jobs.forEach((j, i) => parts[i % W].push(j));   // round robin keeps the slow AI games spread out
  Promise.all(parts.map(p => new Promise((res, rej) => { const w = new Worker(__filename, { workerData: p }); w.on('message', res); w.on('error', rej); }))).then(rs => {
    const R = rs.flat(), sec = (Date.now() - t0) / 1000, bad = R.filter(r => r.err || !r.over);
    const stat = (f) => R.filter(f);
    console.log(`sim: ${R.length} games in ${sec.toFixed(1)} s on ${W} cores = ${(R.length / sec).toFixed(0)} games/s, ${R.reduce((s, r) => s + r.moves, 0)} moves checked`);
    const humanSec = 20 * 60;   // a human duel takes ~20 min
    console.log(`  speed-up vs a 20-min human game: ${Math.round(humanSec * R.length / sec).toLocaleString('en')}x`);
    MIX.forEach(([a, b]) => {
      const g = R.filter(r => (r.a === a && r.b === b) || (r.a === b && r.b === a)); if (!g.length) return;
      const ok = g.filter(r => r.over), firstWins = ok.filter(r => r.win === r.first).length;
      const aw = a === b ? null : ok.filter(r => (r.win === 0 ? r.a : r.b) === a).length;
      const spread = ok.map(r => Math.abs(r.pts[0] - r.pts[1])), how = {};
      ok.forEach(r => how[r.how] = (how[r.how] || 0) + 1);
      console.log(`  ${a} vs ${b}: ${g.length} games, first player wins ${(100 * firstWins / ok.length).toFixed(1)}%, avg ${(ok.reduce((s, r) => s + r.n, 0) / ok.length).toFixed(1)} turns` +
        (aw === null ? '' : `, ${a} wins ${(100 * aw / ok.length).toFixed(1)}%`) + `, score spread avg ${(spread.reduce((s, x) => s + x, 0) / ok.length).toFixed(1)}, ${(g.reduce((s, r) => s + r.ms, 0) / g.length).toFixed(0)} ms/game, ends ${JSON.stringify(how)}, passes ${g.reduce((s, r) => s + r.passes, 0)}`);
    });
    const vsRand = R.filter(r => (r.a === 'normal' && r.b === 'random') || (r.a === 'random' && r.b === 'normal'));
    const aiRate = vsRand.filter(r => r.over && (r.win === 0 ? r.a : r.b) === 'normal').length / vsRand.length;
    console.log(`  AI (normal) vs random: ${(100 * aiRate).toFixed(1)}% (gate >= 95%)`);
    console.log(`  dead ends / errors: ${bad.length}` + bad.slice(0, 5).map(r => `\n    ${r.a} vs ${r.b} seed ${r.seed}: ${r.err || 'no end by turn ' + CAP}`).join(''));
    process.exit(bad.length || aiRate < 0.95 ? 1 : 0);
  });
}
