// The wood and its clues: board geometry, the 48 clue kinds, and the generator that promises exactly one lair and no useless clue. Pure data in, pure data out, seeded.
(function (root) {
  const TILES = typeof WW_TILES !== 'undefined' ? WW_TILES : require('./content/tiles.json');
  const W = 12, H = 9, N = W * H, TW = 6, TH = 3;
  const LAND = ['pine', 'fen', 'mere', 'crag', 'heath'], BEAST = ['owl', 'hart'], KIND = ['lantern', 'cairn'], HUE = ['amber', 'teal', 'plum', 'coal'];
  const FAMILIES = ['land-pair', 'near-land', 'near-any-beast', 'near-kind', 'near-beast', 'near-hue'];

  function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const shuffle = (a, r) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // flat-topped hexes in columns, every odd column half a step lower
  const cube = h => { const c = h % W, r = Math.floor(h / W), z = r - (c - (c & 1)) / 2; return [c, z, -c - z]; };
  const CUBE = Array.from({ length: N }, (_, h) => cube(h));
  const dist = (a, b) => Math.max(...CUBE[a].map((x, i) => Math.abs(x - CUBE[b][i])));
  const DIST = CUBE.map((_, a) => CUBE.map((_, b) => dist(a, b)));

  const CLUES = [];
  const add = (fam, k) => CLUES.push(Object.assign({ id: k.id, fam, neg: false }, k));
  LAND.forEach((a, i) => LAND.slice(i + 1).forEach(b => add('land-pair', { id: a + '+' + b, on: [a, b], text: `on ${a} or ${b}` })));
  LAND.forEach(a => add('near-land', { id: '1' + a, near: a, d: 1, text: `at most 1 step from ${a}` }));
  add('near-any-beast', { id: '1beast', near: 'beast', d: 1, text: 'at most 1 step from the ground of either beast' });
  KIND.forEach(a => add('near-kind', { id: '2' + a, near: a, d: 2, text: `at most 2 steps from a ${a}` }));
  BEAST.forEach(a => add('near-beast', { id: '2' + a, near: a, d: 2, text: `at most 2 steps from ${a} ground` }));
  HUE.forEach(a => add('near-hue', { id: '3' + a, near: a, d: 3, text: `at most 3 steps from anything ${a}` }));
  CLUES.slice().forEach(c => CLUES.push(Object.assign({}, c, { id: '!' + c.id, neg: true, text: 'not ' + c.text })));
  const CLUE = Object.fromEntries(CLUES.map(c => [c.id, c]));
  const cluesFor = deep => CLUES.filter(c => deep || (!c.neg && c.near !== 'coal'));

  // board = { order: tile at each of the 6 places, turn: 0 or 1 (half a turn), marks: [{ kind, hue, h }] }
  function cells(board) {
    const out = Array(N);
    board.order.forEach((t, p) => { for (let r = 0; r < TH; r++) for (let c = 0; c < TW; c++) {
      const T = TILES[t], i = board.turn[p] ? TW * TH - 1 - (r * TW + c) : r * TW + c, h = (Math.floor(p / 2) * TH + r) * W + (p % 2) * TW + c;
      out[h] = { land: T.land[i], beast: T.beast[i] || null };
    } });
    return out;
  }
  // for every clue the list of 108 answers: 1 = the creature could be here
  const KEPT = new WeakMap();
  function masks(board, list) {
    if (!list && KEPT.has(board)) return KEPT.get(board);
    const C = cells(board), has = {}, put = (k, h) => (has[k] = has[k] || []).push(h);
    C.forEach((c, h) => { put(c.land, h); if (c.beast) { put(c.beast, h); put('beast', h); } });
    board.marks.forEach(m => { put(m.kind, m.h); put(m.hue, m.h); });
    const out = {};
    (list || CLUES).forEach(c => { out[c.id] = Uint8Array.from({ length: N }, (_, h) => (c.on ? c.on.includes(C[h].land) : (has[c.near] || []).some(x => DIST[h][x] <= c.d)) !== c.neg ? 1 : 0); });
    if (!list) KEPT.set(board, out);
    return out;
  }
  const fits = (M, ids) => { const o = []; for (let h = 0; h < N; h++) if (ids.every(id => M[id][h])) o.push(h); return o; };
  // the promise, checked on its own: one lair, and without any one clue there would be more than one
  function check(p) {
    const M = masks(p.board), all = fits(M, p.clues);
    return { one: all.length === 1 && all[0] === p.lair, needed: p.clues.every((_, i) => fits(M, p.clues.filter((_, j) => j !== i)).length > 1),
      different: new Set(p.clues).size === p.clues.length, allowed: p.clues.every(id => cluesFor(p.deep).includes(CLUE[id])) };
  }

  function make(seed, n, deep) {
    const r = rng(seed), list = cluesFor(deep), hues = HUE.slice(0, deep ? 4 : 3);
    for (;;) {
      const spots = shuffle([...Array(N).keys()], r);
      const board = { order: shuffle([0, 1, 2, 3, 4, 5], r), turn: Array.from({ length: 6 }, () => r() < 0.5 ? 1 : 0), marks: KIND.flatMap(kind => hues.map(hue => ({ kind, hue, h: spots.pop() }))) };
      const M = masks(board, list);
      for (let go = 0; go < 150; go++) {
        const lair = Math.floor(r() * N), clues = [], used = {};
        // a family is drawn first, then a clue in it, so ten land pairs do not crowd out the rest; no family more than twice
        for (let k = 0; k < 40 && clues.length < n; k++) {
          const f = FAMILIES[Math.floor(r() * 6)], o = list.filter(c => c.fam === f && M[c.id][lair] && !clues.includes(c.id));
          if (!o.length || used[f] === 2) continue;
          used[f] = (used[f] || 0) + 1; clues.push(o[Math.floor(r() * o.length)].id);
        }
        if (clues.length === n && fits(M, clues).length === 1 && clues.every((_, i) => fits(M, clues.filter((_, j) => j !== i)).length > 1)) return { seed, deep: !!deep, board, clues, lair };
      }
    }
  }
  const API = { TILES, W, H, N, LAND, BEAST, KIND, HUE, FAMILIES, CLUES, CLUE, DIST, cluesFor, cells, masks, fits, check, make, rng, shuffle };
  if (typeof module !== 'undefined') module.exports = API; else root.WWPuzzle = API;
})(this);
