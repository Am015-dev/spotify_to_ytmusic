// Simulated learners of the first game. node first-sim.js [games=300] [seed] [PART]: tool (uses the notebook, W.fits), plain (no fits, looks at 20 hexes), careful (the learner of step 3: sees every hex), random taps; PART shifts the games by PART*N so pieces run in parallel.
// node first-sim.js check: asserts for W.fits. node first-sim.js find FROM TO: looks for a good wood for the old learner.
// plain and careful overlook one mark in four, tool uses only the pointed-at marks; the two pointed-at questions come first, as in the game.
const E = require('./engine.js'), P = require('./puzzle.js'), W = require('./guide.js'), A = require('./ai.js');
const same = (x, m) => x.t === m.t && x.h === m.h && (m.t !== 'ask' || x.to === m.to);
// the marks I have read: one mark in four stays unread for good; reading a mark crosses out every clue it rules out for its keeper
function note(V, st, r) {
  const M = P.masks(V.board), own = V.voices[0].clue;
  V.marks.forEach((m, i) => {
    if (m.v < 1) return;
    if (st.seen[i] === undefined) st.seen[i] = r() >= .25;
    if (!st.seen[i]) return;
    const c = st.cross[m.v] = st.cross[m.v] || {};
    P.cluesFor(V.deep).forEach(x => { if (x.id !== own && !!M[x.id][m.h] !== m.yes) c[x.id] = 1; });
  });
}
// search if the chance is at least .4, else ask the keeper whose share is lowest but under 1; null if that move is not allowed
function act(V, h, open) {
  const sh = W.shares(V, open, h), prod = Object.values(sh).reduce((a, b) => a * b, 1); let m;
  if (prod >= .4) m = { t: 'search', h };
  else { let v = null; for (const k of Object.keys(sh)) if (sh[k] < 1 && (v === null || sh[k] < sh[v])) v = +k; m = { t: 'ask', h, to: V.voices[v].seat }; }
  return V.moves.some(x => same(x, m)) ? m : null;
}
// without the tool one compares about 20 of the 45 hexes the own clue allows; with it one crosses out only what the pointed-at marks rule out, two marks a turn, and had crossed out three clues in each of the two lessons before
const MARKS = 2, LOOK = 20;
const cross = (V, st, m, most) => { const M = P.masks(V.board), c = st.cross[m.v] = st.cross[m.v] || {}; W.openOf(V, st.cross)[m.v].filter(id => !!M[id][m.h] !== m.yes).slice(0, most).forEach(id => { c[id] = 1; }); };
function tool(V, st, r) {
  let R = W.fits(V, st.cross); for (let k = 0; k < MARKS && R.under; k++) { cross(V, st, R.under, 99); R = W.fits(V, st.cross); }
  if (!R.best.length) return null;
  return act(V, R.best[Math.floor(r() * R.best.length)], R.open);
}
function plain(V, st, r) {
  note(V, st, r); const M = P.masks(V.board), own = V.voices[0].clue, open = W.openOf(V, st.cross), cand = [];
  for (let h = 0; h < P.N; h++) if (M[own][h] && !W.shut(V, h)) cand.push(h);
  const look = P.shuffle(cand, r).slice(0, LOOK); let best = -1, bp = -1;
  look.forEach(h => { const p = Object.values(W.shares(V, open, h)).reduce((a, b) => a * b, 1); if (p > bp) { bp = p; best = h; } });
  return best < 0 ? null : act(V, best, open);
}
function learner(V, r, st) {   // the old simple learner, kept for find
  const M = P.masks(V.board), mv = V.moves, seen = st.seen; if (V.todo.k !== 'act') return mv[Math.floor(r() * mv.length)];
  const own = V.voices[0].clue, sets = V.voices.map((x, v) => v ? P.cluesFor(V.deep).filter(c => c.id !== own && V.marks.every((k, i) => k.v !== v || (seen[i] === undefined ? (seen[i] = r() >= .25) : seen[i]) === false || !!M[c.id][k.h] === k.yes)).map(c => c.id) : null);
  const p = (v, h) => V.marks.some(k => k.v === v && k.h === h && k.yes) ? 1 : sets[v].length ? sets[v].filter(c => M[c][h]).length / sets[v].length : .5;
  let best = null, bs = -1; mv.forEach(m => { if (m.t !== 'search') return; let s = 1; for (let v = 1; v < V.seats; v++) s *= p(v, m.h); s += r() * .08; if (s > bs) { bs = s; best = m; } });
  if (!best) return mv[Math.floor(r() * mv.length)]; if (bs >= .5) return best;
  const asks = mv.filter(m => m.t === 'ask' && m.h === best.h).sort((a, b) => p(a.to, a.h) - p(b.to, b.h)); return asks[0] || best;
}
function game(seed, k, who) {
  const G = E.newGame({ seats: 3, seed }), r = P.rng(k * 7717 + 5), st = { seen: {}, cross: {} }; let mine = 0, n = 0; G.seed = seed + k * 100000;   // only the dice of the friends change, the wood is the same
  while (G.winner === null && n++ < 2000) { const s = E.sideToAct(G); let m;
    if (s) m = W.friend(G, s, mine < 4 || W.early(G));
    else { const V = E.view(G, 0), act = V.todo.k === 'act'; if (act) { mine++; if (who === 'tool' && (mine === 2 || mine === 3)) { const k = V.marks.filter(k => k.v > 0 && k.h === st.tip).pop(); if (k) cross(V, st, k, 3); } } const t = act && who !== 'random' && mine < 3 && W.tip(G, mine === 2);
      if (t) { st.tip = t.h; if (who === 'plain') note(V, st, r); m = { t: 'ask', h: t.h, to: t.to }; }
      else if (who === 'random') m = V.moves[Math.floor(r() * V.moves.length)];
      else if (who === 'tool' || who === 'plain') { if (act) m = who === 'tool' && mine > 3 ? tool(V, st, r) : plain(V, who === 'tool' ? { seen: {}, cross: {} } : st, r); if (!act) { if (who === 'plain') note(V, st, r); m = V.moves[Math.floor(r() * V.moves.length)]; } if (!m) m = V.moves[Math.floor(r() * V.moves.length)]; }
      else m = learner(V, r, st); }
    if (!E.performMove(G, m)) throw Error('refused ' + JSON.stringify(m)); }
  return { won: G.winner === 0, turn: G.turn, bad: E.checkInvariants(G) };
}
const run = (seed, N, who, off) => { let w = 0, t = [], bad = 0; for (let k = off || 0; k < (off || 0) + N; k++) { const g = game(seed, k, who); w += g.won; t.push(g.turn); bad += g.bad.length; } t.sort((a, b) => a - b); return { p: Math.round(100 * w / N), won: w, games: N, mid: t[N >> 1], long: t[Math.floor(N * .9)], bad }; };

// ---------- check: W.fits on real tables, and it must read only what a keeper may read
function check() {
  let n = 0; const bad = [], is = (what, ok) => { n++; if (!ok) bad.push(what); };
  const full = (G, cross, v) => { const out = {}; for (let u = 1; u < G.voices.length; u++) if (!v || u === v) { out[u] = {}; W.openOf(G, cross)[u].forEach(id => { out[u][id] = 1; }); } return out; };
  for (let seed = 1; seed <= 12; seed++) for (const steps of [0, 3, 8]) {
    const G = E.newGame({ seats: 3, seed: 100 + seed }); let k = 0;
    while (G.todo[0] && G.todo[0].why === 'opening') E.performMove(G, E.validMoves(G)[0]);   // the opening refusals give marks to read
    while (G.winner === null && k++ < steps) { const s = E.sideToAct(G); E.performMove(G, s ? W.friend(G, s, false) : E.validMoves(G).find(m => m.t !== 'search') || E.validMoves(G)[0]); }
    if (G.winner !== null) continue;
    const tag = `seed ${seed} steps ${steps}`, M = P.masks(G.board), own = G.voices[0].clue;
    const t1 = G.voices[1].clue;
    const A1 = W.fits(G, { 1: { [t1]: 1 } });
    is(tag + ': true clue crossed out gives over', A1.over && A1.over.v === 1 && A1.over.id === t1);
    const B = W.fits(G, {});
    is(tag + ': nothing crossed gives under and no none', B.under !== null && B.none === null);
    const C = W.fits(G, full(G, {}));
    is(tag + ': all crossed gives none', C.none === 1);
    const follow = {};
    for (let v = 1; v < G.voices.length; v++) { follow[v] = {}; P.cluesFor(G.deep).forEach(c => { if (c.id !== own && G.marks.some(m => m.v === v && !!M[c.id][m.h] !== m.yes)) follow[v][c.id] = 1; }); }
    const D = W.fits(G, follow);
    is(tag + ': following every mark: no over, no under', D.over === null && D.under === null);
    is(tag + ': following every mark: bright has the lair', D.bright.includes(G.lair));
    const G2 = JSON.parse(JSON.stringify(G)); G2.voices[1].clue = G.voices[1].clue === '1beast' ? '2owl' : '1beast'; G2.lair = (G.lair + 17) % P.N;
    [{ 1: { [t1]: 1 } }, {}, follow].forEach((cr, i) => is(tag + ': result does not read the hidden clue or the lair (' + i + ')', JSON.stringify(W.fits(G2, cr)) === JSON.stringify(W.fits(G, cr))));
  }
  is('early is true at the start', W.early(E.newGame({ seats: 3, seed: 5 })));
  console.log(`${n} checks, ${bad.length} failed`); bad.forEach(b => console.log('FAIL', b)); process.exitCode = bad.length ? 1 : 0;
}

if (process.argv[2] === 'check') check();
else if (process.argv[2] === 'find') { const M = {}; const [a, b] = process.argv.slice(3).map(Number); for (let s = a; s < b; s++) { const p = P.make(s, 3, false), c = p.clues.map(x => P.CLUE[x]); if (c[0].fam !== 'near-land' || c[1].fam !== 'land-pair' || !['near-kind', 'near-hue'].includes(c[2].fam)) continue; const n = P.fits(P.masks(p.board), [p.clues[0]]).length; if (n < 35 || n > 62) continue; const x = p.lair % 12, y = Math.floor(p.lair / 12); if (x < 2 || x > 9 || y < 2 || y > 6) continue; const q = run(s, 30); if (q.p < 50 || q.p > 87) continue; const r = run(s, 300); if (r.p >= 64 && r.p <= 76) console.log(s, p.clues.join(' '), 'mine fits', n, JSON.stringify(r)); } }
else { const N = +process.argv[2] || 300, s = +process.argv[3] || W.FIRST.seed, part = +process.argv[4] || 0, off = part * N;
  console.log('wood', s, 'part', part, 'games', N, 'tool', JSON.stringify(run(s, N, 'tool', off)), 'plain', JSON.stringify(run(s, N, 'plain', off)), 'careful', JSON.stringify(run(s, N, 'careful', off)), 'random', JSON.stringify(run(s, N, 'random', off))); }
module.exports = { learner, tool, plain, game, run };
