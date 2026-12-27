// The rules, no page. G is plain JSON. A "voice" is one colour of markers with one clue; a seat owns one voice, or two when two people play.
(function (root) {
  const P = typeof WWPuzzle !== 'undefined' ? WWPuzzle : require('./puzzle.js');
  const could = (G, v, h) => !!P.masks(G.board)[G.voices[v].clue][h];
  const seatOf = (G, v) => G.voices[v].seat, voicesOf = (G, s) => G.voices.map((_, v) => v).filter(v => seatOf(G, v) === s);
  const barred = (G, h) => G.marks.some(m => m.h === h && !m.yes), has = (G, v, h) => G.marks.some(m => m.h === h && m.v === v);
  const spots = (G, v, yes) => { const o = []; for (let h = 0; h < P.N; h++) if (!barred(G, h) && !has(G, v, h) && could(G, v, h) === yes) o.push(h); return o; };
  const say = (G, e) => { G.log.push(Object.assign({ n: G.log.length, turn: G.turn }, e)); };

  function newGame(o) {
    const seats = o.seats || 3; if (!(seats >= 2 && seats <= 5)) throw Error('2 to 5 keepers');
    const n = seats === 2 ? 4 : seats, p = o.puzzle || P.make(o.seed >>> 0, n, o.deep);
    const G = { seats, deep: p.deep, seed: p.seed, board: p.board, lair: p.lair, voices: p.clues.map((clue, v) => ({ clue, seat: seats === 2 ? v >> 1 : v })), marks: [], log: [], todo: [], turn: 0, cur: 0, search: null, hint: null, winner: null };
    for (let i = 0; i < 2 * seats; i++) G.todo.push({ k: 'no', seat: i % seats, vs: voicesOf(G, i % seats), why: 'opening' });
    pump(G); return G;
  }
  function mark(G, v, h, yes, why) { G.marks.push({ v, h, yes }); say(G, { e: yes ? 'yes' : 'no', seat: seatOf(G, v), v, h, why }); }

  // plays everything that leaves nobody a choice, stops at the first thing a seat must decide
  function pump(G) {
    while (G.winner === null) {
      const t = G.todo[0];
      if (!t) {
        if (G.search) { G.winner = G.search.seat; say(G, { e: 'found', seat: G.winner, h: G.search.h }); return; }
        G.cur = G.turn++ ? (G.cur + 1) % G.seats : 0; G.todo.push({ k: 'act', seat: G.cur }); return;
      }
      if (t.k === 'act' || t.k === 'pick') return;
      if (t.k === 'answer') { answer(G, G.todo.shift()); continue; }
      if (t.vs.some(v => spots(G, v, t.k === 'yes').length)) return;
      G.todo.shift(); say(G, { e: 'nowhere', seat: t.seat, k: t.k, why: t.why });
    }
  }
  function answer(G, t) {
    const vs = voicesOf(G, t.seat), no = vs.filter(v => !could(G, v, t.h));
    if (no.length > 1) { G.todo.unshift({ k: 'pick', seat: t.seat, vs: no, h: t.h, why: t.why }); return; }
    if (no.length) return refuse(G, no[0], t.h, t.why);
    agree(G, t.seat, t.h, t.why);
  }
  // yes from every voice of a seat; a voice that already said yes here says it somewhere else instead (searcher, or one of two voices)
  function agree(G, s, h, why) {
    const vs = voicesOf(G, s), old = vs.filter(v => has(G, v, h));
    vs.filter(v => !old.includes(v)).forEach(v => mark(G, v, h, true, why));
    old.reverse().forEach(v => G.todo.unshift({ k: 'yes', seat: s, vs: [v], why: 'elsewhere' }));
  }
  function refuse(G, v, h, why) {
    mark(G, v, h, false, why);
    if (G.search) say(G, { e: 'missed', seat: G.search.seat, h, by: seatOf(G, v) });
    G.search = null; G.todo = [{ k: 'no', seat: G.cur, vs: voicesOf(G, G.cur), why: 'price' }];
  }
  const settled = (G, s, h) => voicesOf(G, s).every(v => has(G, v, h));

  function validMoves(G) {
    const t = G.todo[0], o = []; if (!t || G.winner !== null) return o;
    if (t.k === 'pick') return t.vs.map(v => ({ t: 'pick', v }));
    if (t.k !== 'act') { t.vs.forEach(v => spots(G, v, t.k === 'yes').forEach(h => o.push({ t: t.k, v, h }))); return o; }
    for (let h = 0; h < P.N; h++) if (!barred(G, h)) {
      for (let s = 0; s < G.seats; s++) if (s !== t.seat && !settled(G, s, h)) o.push({ t: 'ask', h, to: s });
      if (voicesOf(G, t.seat).every(v => could(G, v, h))) o.push({ t: 'search', h });
    }
    return o;
  }
  const same = (a, b) => ['t', 'v', 'h', 'to'].every(k => a[k] === b[k]);
  function performMove(G, m) {
    if (!validMoves(G).some(x => same(x, m))) return false;
    const t = G.todo.shift(), s = t.seat;
    if (m.t === 'no' || m.t === 'yes') mark(G, m.v, m.h, m.t === 'yes', t.why);
    else if (m.t === 'pick') refuse(G, m.v, t.h, t.why);
    else if (m.t === 'ask') { say(G, { e: 'ask', seat: s, to: m.to, h: m.h }); G.todo.push({ k: 'answer', seat: m.to, h: m.h, why: 'asked' }); }
    else {
      say(G, { e: 'search', seat: s, h: m.h }); G.search = { seat: s, h: m.h };
      for (let i = 1; i < G.seats; i++) { const x = (s + i) % G.seats; if (!settled(G, x, m.h)) G.todo.push({ k: 'answer', seat: x, h: m.h, why: 'search' }); }
      agree(G, s, m.h, 'search');
    }
    pump(G); return true;
  }
  // stuck table: one clue family that nobody holds. All must agree; with 4 or 5 keepers one may refuse
  function askHint(G, agree) {
    const yes = agree.filter(Boolean).length; if (G.hint || G.winner !== null || agree.length !== G.seats || yes < G.seats - (G.seats > 3 ? 1 : 0)) return null;
    G.hint = P.FAMILIES.find(f => !G.voices.some(v => P.CLUE[v.clue].fam === f)); say(G, { e: 'hint', family: G.hint }); return G.hint;
  }
  const sideToAct = G => G.winner !== null || !G.todo[0] ? null : G.todo[0].seat;
  // what one seat may know: the open table and its own clues. No lair, no seed, no other clue, and not that the other seat is choosing between two refusals
  function view(G, s) {
    const t = G.todo[0], mine = t && t.seat === s;
    return JSON.parse(JSON.stringify({ me: s, seats: G.seats, deep: G.deep, board: G.board, voices: G.voices.map(v => v.seat === s ? { seat: s, clue: v.clue } : { seat: v.seat }), marks: G.marks, log: G.log, turn: G.turn, cur: G.cur, hint: G.hint, winner: G.winner,
      todo: mine ? t : null, moves: mine ? validMoves(G) : [] }));
  }
  function checkInvariants(G) {
    const bad = [], seen = new Set(), no = new Set();
    G.marks.forEach(m => { const k = m.v + ':' + m.h; if (seen.has(k)) bad.push('two markers of a voice at ' + k); seen.add(k); if (!m.yes) { if (no.has(m.h)) bad.push('two refusals at ' + m.h); no.add(m.h); } if (could(G, m.v, m.h) !== m.yes) bad.push('a lie at ' + k); });
    if (no.has(G.lair)) bad.push('lair refused'); if (G.winner !== null && G.log[G.log.length - 1].h !== G.lair) bad.push('won elsewhere');
    if (G.winner === null && !validMoves(G).length) bad.push('nothing to do');
    return bad;
  }
  const API = { newGame, validMoves, performMove, askHint, sideToAct, view, checkInvariants };
  if (typeof module !== 'undefined') module.exports = API; else root.WWEngine = API;
})(this);
