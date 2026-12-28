// Rivals and the learner's helper. Everything here takes a view (engine.js view): the open table and the seat's own clue, never G.
(function (root) {
  const P = typeof WWPuzzle !== 'undefined' ? WWPuzzle : require('./puzzle.js');
  let key = '', M = null;
  const masks = b => { const k = JSON.stringify(b); if (k !== key) { key = k; M = P.masks(b); } return M; };
  const LEVELS = { easy: { forget: 0.11, dare: 0.5, noise: 0.6, hide: 0 }, normal: { forget: 0, dare: 0.34, noise: 0.1, hide: 0.25 }, hard: { forget: 0, dare: 0.34, noise: 0, hide: 1, mixes: 60 } };   // hide: how often a price cube is chosen so that it gives little away
  // Only Hard uses the promise "exactly one hex fits all clues" and only once at most 60 clue mixes are left, as a good player with a pencil could; with thousands of mixes it won every game in three turns. Easy and Normal weigh each keeper alone.

  // clues each voice can still have, from its markers and the open hint; an own voice has its one clue
  function clueSets(V, marks, asOutsider) {
    const m = masks(V.board), own = V.voices.filter(v => v.clue).map(v => v.clue);
    return V.voices.map((x, v) => {
      if (x.clue && !asOutsider) return [x.clue];
      const mine = marks.filter(k => k.v === v);
      return P.cluesFor(V.deep).filter(c => c.fam !== V.hint && (asOutsider || !own.includes(c.id)) && mine.every(k => !!m[c.id][k.h] === k.yes)).map(c => c.id);
    });
  }
  // chance of every hex to be the lair and weight of every clue: if few clue mixes are left it tries them all and keeps those that leave exactly one hex, else each voice counts alone
  function weigh(V, sets, LIMIT) {
    const m = masks(V.board), size = sets.reduce((a, s) => a * s.length, 1), hex = new Float64Array(P.N), shut = new Set(V.marks.filter(k => !k.yes).map(k => k.h)), w = sets.map(s => s.map(() => 0)); let total = 0;
    const tryMix = ix => { let at = -1; for (let h = 0; h < P.N; h++) { let ok = 1; for (let v = 0; v < ix.length; v++) if (!m[sets[v][ix[v]]][h]) { ok = 0; break; } if (ok) { if (at >= 0) return; at = h; } } if (at < 0) return; hex[at]++; total++; ix.forEach((i, v) => w[v][i]++); };
    if (size <= LIMIT) for (let k = 0; k < size; k++) { let q = k; tryMix(sets.map(s => { const i = q % s.length; q = Math.floor(q / s.length); return i; })); }
    if (!total) { w.forEach(a => a.fill(1)); for (let h = 0; h < P.N; h++) if (!shut.has(h)) { hex[h] = sets.reduce((a, s) => a * s.filter(c => m[c][h]).length / (s.length || 1), 1); total += hex[h]; } }
    return { hex: hex.map(x => total ? x / total : 0), w };
  }
  function choose(V, level, seed) {
    const L = LEVELS[level] || level, r = P.rng(((seed || 0) * 7919 + V.log.length * 104729 + V.me * 31) >>> 0), m = masks(V.board), mv = V.moves;
    if (mv.length < 2) return mv[0] || null;
    // Easy forgets some markers for good: the same ones every turn
    const marks = V.marks.filter((k, i) => V.voices[k.v].clue || P.rng((seed || 0) * 131 + i * 977 + V.me)() >= L.forget);
    if (V.todo.k !== 'act') {   // a marker I must place: the one that tells the others least about my clue
      if (r() >= L.hide) return mv[Math.floor(r() * mv.length)];
      const out = clueSets(V, V.marks, true), left = x => { const h = x.t === 'pick' ? V.todo.h : x.h; return out[x.v].filter(c => !!m[c][h] === (x.t === 'yes')).length / out[x.v].length; };
      let best = null, bs = -1; mv.forEach(x => { const s = left(x) + r() * 0.05; if (s > bs) { bs = s; best = x; } }); return best;
    }
    const sets = clueSets(V, marks), k = weigh(V, sets, L.mixes || 0); let go = null, gs = 0, ask = null, as = -1;
    const share = sets.map((s, v) => { const t = k.w[v].reduce((a, b) => a + b, 0) || 1; return h => s.reduce((a, c, i) => a + (m[c][h] ? k.w[v][i] : 0), 0) / t; });
    const bits = p => p <= 0 || p >= 1 ? 0 : -(p * Math.log2(p) + (1 - p) * Math.log2(1 - p));
    mv.forEach(x => {
      if (x.t === 'search') { if (k.hex[x.h] > gs) { gs = k.hex[x.h]; go = x; } return; }
      const p = V.voices.reduce((a, y, v) => y.seat === x.to ? a * share[v](x.h) : a, 1), s = bits(p) - 0.25 * (1 - p) + 0.5 * k.hex[x.h] + r() * (L.noise + 0.01);   // a refusal costs me a marker of my own
      if (s > as) { as = s; ask = x; }
    });
    return go && (gs >= L.dare || !ask) ? go : ask;
  }
  // For the learner: why the creature cannot be on this hex, from open facts and my own clue. [] = it still can.
  function why(V, h) {
    const m = masks(V.board), out = [], sets = clueSets(V, V.marks);
    V.marks.filter(k => k.h === h && !k.yes).forEach(k => out.push({ by: 'marker', v: k.v, seat: V.voices[k.v].seat }));
    V.voices.forEach((x, v) => {
      if (x.clue) { if (!m[x.clue][h]) out.push({ by: 'my clue', v, seat: x.seat, clue: x.clue, text: P.CLUE[x.clue].text }); return; }
      if (!sets[v].some(c => m[c][h])) out.push({ by: 'their markers', v, seat: x.seat, clues: sets[v], markers: V.marks.filter(k => k.v === v).map(k => ({ h: k.h, yes: k.yes })) });
    });
    return out;
  }
  const possible = V => { const o = []; for (let h = 0; h < P.N; h++) if (!why(V, h).length) o.push(h); return o; };
  const API = { LEVELS, choose, why, possible, clueSets: V => clueSets(V, V.marks) };
  if (typeof module !== 'undefined') module.exports = API; else root.WWAi = API;
})(this);
