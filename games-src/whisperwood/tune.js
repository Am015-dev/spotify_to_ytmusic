// Level check: a careful keeper (plain wood, 3 seats, moves round the table) against two rivals of one level, and a random keeper too.
// node tune.js [games per row=1200] [seed base=3000000]. The default base was never used for tuning (that was 1000000).
// The careful keeper below never reads LEVELS: it sees only its view, reads every marker, weighs each keeper alone, and searches from a chance of about a third.
const cp = require('child_process');
const E = require('./engine.js'), A = require('./ai.js'), P = require('./puzzle.js');

const DARE = 1 / 3;
const ROWS = [['careful', 'easy'], ['careful', 'normal'], ['random', 'easy'], ['random', 'normal']];
const WANT = { 'careful|easy': [57, 63], 'careful|normal': [37, 43], 'random|easy': [0, 20], 'random|normal': [0, 10] };

// ---------- the careful keeper ----------
let mkey = '', MM = null;
const masks = b => { const k = JSON.stringify(b); if (k !== mkey) { mkey = k; MM = P.masks(b); } return MM; };
const bits = p => p <= 0 || p >= 1 ? 0 : -(p * Math.log2(p) + (1 - p) * Math.log2(1 - p));

// for every keeper the clues he can still hold: my own clue for me; for the others every clue that fits all of his markers,
// not the clue family nobody holds, and not a clue I hold myself
function candidates(V) {
  const m = masks(V.board), ids = P.cluesFor(V.deep).filter(c => c.fam !== V.hint).map(c => c.id), own = V.voices.filter(v => v.clue).map(v => v.clue);
  return V.voices.map((x, v) => {
    if (x.clue) return [x.clue];
    const mine = V.marks.filter(k => k.v === v);
    return ids.filter(id => !own.includes(id) && mine.every(k => !!m[id][k.h] === k.yes));
  });
}
// chance of every open hex to hold the creature: the product over keepers, each one weighed alone
function hexOdds(V, sets) {
  const m = masks(V.board), shut = new Set(V.marks.filter(k => !k.yes).map(k => k.h)), w = new Float64Array(P.N);
  let total = 0;
  for (let h = 0; h < P.N; h++) {
    if (shut.has(h)) continue;
    let p = 1;
    sets.forEach(s => { p *= s.filter(c => m[c][h]).length / (s.length || 1); });
    w[h] = p; total += p;
  }
  return w.map(x => total ? x / total : 0);
}
function careful(V, seed) {
  const mv = V.moves;
  if (mv.length < 2) return mv[0] || null;
  const r = P.rng(((seed * 7919) + V.log.length * 104729 + V.me * 31) >>> 0), m = masks(V.board), sets = candidates(V);
  if (V.todo.k !== 'act') {
    // a marker of mine must go down: the one the other keepers would least expect, so it tells them least about my clue
    const others = sets.filter((s, v) => !V.voices[v].clue);
    let best = null, bs = -1;
    mv.forEach(x => {
      const h = x.t === 'pick' ? V.todo.h : x.h, yes = x.t === 'yes';
      const s = others.reduce((a, c) => a + c.filter(id => !!m[id][h] === yes).length / (c.length || 1), 0) / (others.length || 1) + r() * 0.001;
      if (s > bs) { bs = s; best = x; }
    });
    return best;
  }
  const odds = hexOdds(V, sets), share = (to, h) => V.voices.reduce((a, y, v) => y.seat === to ? a * sets[v].filter(c => m[c][h]).length / (sets[v].length || 1) : a, 1);
  let search = null, ask = null, as = -Infinity;
  mv.forEach(x => {
    if (x.t === 'search') { if (!search || odds[x.h] > odds[search.h]) search = x; return; }
    const p = share(x.to, x.h), s = bits(p) - 0.25 * (1 - p) + 0.5 * odds[x.h] + r() * 0.01;   // a no costs me one of my own cubes
    if (s > as) { as = s; ask = x; }
  });
  return search && (odds[search.h] >= DARE || !ask) ? search : ask;
}

// ---------- the table ----------
function pick(who, V, seat, seed, rr) {
  if (who === 'careful') return careful(V, seed + seat);
  if (who === 'random') return V.moves[Math.floor(rr() * V.moves.length)];
  return A.choose(V, who, seed + seat);
}
function child(row, N, base) {
  const [who, lvl] = ROWS[row];
  const out = { row, games: 0, won: 0, bad: [], nbad: 0 };
  for (let g = 0; g < N; g++) {
    const seed = base + g, odd = g % 3, G = E.newGame({ seats: 3, seed, deep: false }), rr = P.rng(seed + 9);
    let n = 0;
    while (G.winner === null && n++ < 3000) {
      const s = E.sideToAct(G), V = E.view(G, s), mv = pick(s === odd ? who : lvl, V, s, seed, rr);
      if (!mv || !E.performMove(G, mv)) { out.bad.push(`seed ${seed}: refused ${JSON.stringify(mv)}`); break; }
    }
    const b = E.checkInvariants(G); if (G.winner === null) b.push('no end');
    b.forEach(y => out.bad.push(`seed ${seed}: ${y}`));
    out.games++; out.won += G.winner === odd;
  }
  out.nbad = out.bad.length; out.bad = out.bad.slice(0, 3);
  process.stdout.write(JSON.stringify(out));
}

if (require.main !== module) {
  module.exports = { careful };
} else if (process.argv[2] === '--row') {
  child(+process.argv[3], +process.argv[4], +process.argv[5]);
} else {
  const N = +process.argv[2] || 1200, BASE = process.argv[3] !== undefined ? +process.argv[3] : 3000000, t = Date.now();
  let left = ROWS.length, res = [];
  ROWS.forEach((_, i) => cp.execFile(process.execPath, [__filename, '--row', i, N, BASE], { maxBuffer: 1e8 }, (e, out, err) => {
    if (e) { console.log(err || e); process.exitCode = 1; } else res[i] = JSON.parse(out);
    if (--left) return;
    let fail = 0, bad = 0;
    res.forEach(x => {
      const [who, lvl] = ROWS[x.row], rate = 100 * x.won / x.games, [lo, hi] = WANT[who + '|' + lvl], ok = lo === 0 ? rate < hi : rate >= lo && rate <= hi;
      bad += x.nbad; if (!ok) fail++;
      console.log(`${who.padEnd(8)} vs two ${lvl.padEnd(6)} | games ${x.games} | wins ${rate.toFixed(1)}% | want ${lo === 0 ? 'under ' + hi : lo + ' to ' + hi}% | ${ok ? 'ok' : 'OUT'}`);
      x.bad.forEach(b => console.log('   ', b));
    });
    console.log(`errors ${bad} | ${Math.round((Date.now() - t) / 1000)} s | seeds from ${BASE}`);
    if (fail || bad) process.exitCode = 1;
  }));
}
