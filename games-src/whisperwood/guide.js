// What the lessons and the journey need to think about, without a page: words of proof, the pointed-at questions, the riddle of stage 3, the strength of the friends and of each stop. Tested by first-sim.js and journey-sim.js.
(function (root) {
  const node = typeof module !== 'undefined', P = node ? require('./puzzle.js') : WWPuzzle, E = node ? require('./engine.js') : WWEngine, A = node ? require('./ai.js') : WWAi;
  const truth = (G, v, h) => !!P.masks(G.board)[G.voices[v].clue][h], shut = (G, h) => G.marks.some(m => m.h === h && !m.yes), marked = (G, h) => G.marks.some(m => m.h === h);
  const FIRST = { seed: 1959, friend: { forget: .3, dare: .62, noise: .8, hide: 0 } };

  // how far the nearest thing of a clue is from a hex; on: the land clue is about the hex itself
  function measure(board, id, h) {
    const c = P.CLUE[id], ok = !!P.masks(board)[id][h]; if (c.on) return { ok, on: true, land: P.cells(board)[h].land, c };
    const C = P.cells(board), at = []; C.forEach((x, k) => { if (x.land === c.near || x.beast === c.near || c.near === 'beast' && x.beast) at.push(k); }); board.marks.forEach(m => { if (m.kind === c.near || m.hue === c.near) at.push(m.h); });
    let best = -1; at.forEach(k => { if (best < 0 || P.DIST[h][k] < P.DIST[h][best]) best = k; }); return { ok, d: best < 0 ? 99 : P.DIST[h][best], h: best, c };
  }
  // stage 2 points once at a question that brings a no and once at one that brings a yes. Both are sensible: my own clue allows the hex
  function tip(G, yes) {
    const M = P.masks(G.board), r = P.rng(G.seed + (yes ? 7 : 3)), out = [];
    for (const v of yes ? [2, 1] : [1, 2]) { for (let h = 0; h < P.N; h++) if (h !== G.lair && h % 12 > 1 && h % 12 < 10 && h > 11 && h < 96 && !marked(G, h) && M[G.voices[0].clue][h] && truth(G, v, h) === yes) out.push(h); if (out.length) return { h: out[Math.floor(r() * out.length)], to: v }; } return null;
  }
  // stage 3: three kinds of clue for one keeper. One agrees with all of the marks, one is killed only by a no, one only by a yes: both facts are needed
  function riddle(G) {
    const M = P.masks(G.board), list = P.cluesFor(G.deep).map(c => c.id).filter(id => id !== G.voices[0].clue), r = P.rng(G.seed + G.marks.length);
    for (const v of G.voices.map((_, i) => i).filter(i => i).sort((a, b) => G.marks.filter(m => m.v === b && m.yes).length - G.marks.filter(m => m.v === a && m.yes).length)) {
      const my = G.marks.filter(m => m.v === v); let byNo, byYes; const against = id => my.filter(m => !!M[id][m.h] !== m.yes), both = list.filter(id => !against(id).length);
      byNo = list.filter(id => { const a = against(id); return a.length && a.every(m => !m.yes); }); byYes = list.filter(id => { const a = against(id); return a.length && a.every(m => m.yes); });
      if (!byNo.length) byNo = list.filter(id => against(id).some(m => !m.yes)); if (!byYes.length) byYes = list.filter(id => !byNo.includes(id) && against(id).some(m => m.yes));   // late in a game nearly every kind is killed twice
      if (!both.length || !byNo.length || !byYes.length) continue;
      const one = a => a[Math.floor(r() * a.length)], w = [one(byNo), one(byYes)], spare = both.filter(id => id !== G.voices[v].clue);   // never the true clue if another one also agrees
      return { v, right: one(spare.length ? spare : both), opts: P.shuffle([0, 1, 2], r), wrong: w, get list() { const l = [this.right].concat(w); return this.opts.map(i => l[i]); }, against: id => against(id)[0] };
    }
    return null;
  }
  // friends keep to the rules; before stage 4 they ask and do not search
  function friend(G, s, early) { const V = E.view(G, s); if (early && V.todo.k === 'act') V.moves = V.moves.filter(m => m.t !== 'search'); return A.choose(V, FIRST.friend, G.seed + s); }

  // ---------- the journey: how well the others play at each stop. 0 = dreamy, 1 = the careful Normal rival, above 1 they also hide their price cubes
  const level = q => { const w = Math.max(0, 1 - q); return { forget: .42 * w, dare: .34 + .35 * w, noise: .1 + .9 * w, hide: q <= 1 ? .25 * q : Math.min(1, .25 + (q - 1) * 2.5) }; };
  const SHIFT = { easy: -.3, medium: 0, hard: .3 };
  const STOPS = [   // keepers, deep, strength
    ['s1', 3, 0, .1], ['s2', 3, 0, .28], ['s3', 3, 0, .38], ['s4', 4, 0, .41], ['s5', 4, 0, .44], ['s6', 4, 0, .54], ['s7', 5, 0, .5], ['s8', 5, 0, .57], ['s9', 5, 0, .59], ['s10', 3, 1, .68], ['s11', 4, 1, .65], ['s12', 5, 1, .73]].map(([id, seats, deep, q], i) => ({ id, seats, deep: !!deep, q, i }));
  const strength = (st, lv, easier) => level(Math.max(0, st.q + SHIFT[lv || 'medium'] - (easier ? .3 : 0)));
  const seedOf = (st, tries) => (st.i + 1) * 1000 + (tries || 0) * 37 + 11;   // a new wood for every try: a lost one would be known
  const API = { FIRST, truth, shut, measure, tip, riddle, friend, level, STOPS, strength, seedOf };
  if (node) module.exports = API; else root.WWGuide = API;
})(this);
