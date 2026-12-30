/* The journey without a page (global CRJ): what a stop starts, how its rivals play, what its goal counts. Page and simulation (journey-sim.js) use the same lines.
   A stop's level is one word, "c7.medium" or "c7.medium.easier": it travels as the game's level, so a saved game knows its stop. */
(function (root) {
  const node = typeof module !== 'undefined', E = node ? require('../engine.js') : CREngine, A = node ? require('../ai.js') : CRAi, D = node ? require('../campaign.json') : root.CAMPAIGN, LV = ['easy', 'medium', 'hard'], plain = A.choose;
  // two stops ride the longer train as soon as the page has its pictures (build.py: CR_SEATS); until then their short table stands. In node: LONG=1
  const seats = node ? (process.env.LONG ? [5, 6] : []) : CR_SEATS; for (const c of D.chapters) if (c.long && seats.includes(c.long.setup.n)) { const { skill, news, ...x } = c.long; Object.assign(c, x); c.stop.new = news; c.opponent.skill = skill; }
  // how well a rival plays, 0 to 10: slip = a random card instead of a thought, n = how many futures it looks at. Nothing else: no extra card, no look into hidden cards
  const dial = s => ({ slip: Math.max(0, 1 - .12 * s), n: Math.max(1, Math.round(2 ** (s - 5))) });
  // the bosses' own ways: a habit in laying plans that everybody can see and use. A habit only takes choices away from the boss
  const HABIT = {
    popper: (V, q, k) => q.t === 0 ? L => L.filter(m => k(m) === 'pop') : null,               // first turn: Pop, if he holds one
    miser: (V, q, k) => L => { const g = L.filter(m => k(m) === 'grab'), c = L.filter(m => k(m) !== 'climb'); return !V.b.find(b => b.seat === V.me).roof && g.length && V.stack.every(x => x.s !== V.me) ? g : c; },   // grabs first, never climbs
    late: (V, q) => q.t === 0 ? L => L.filter(m => m.a === 'draw') : null,                      // first turn: draws, always
    catch: (V, q, k) => L => L.filter(m => k(m) === 'catch')                                    // the Inspector at the table: lays Catch as soon as he holds it
  };
  const read = level => { const p = String(level).split('.'), c = D.chapters.find(c => c.id === p[0]); return c && LV.includes(p[1]) ? { c, skill: c.opponent.skill[LV.indexOf(p[1])] - (p[2] ? 1.3 : 0), easier: !!p[2] } : null; };
  function rival(V, j, seed) {
    const h = j.c.opponent.habit, mine = h && (h === 'catch' ? V.b.some(b => b.npc === 'x2' && b.seat === V.me) : V.me === 1); let v = V;
    if (mine && V.phase === 'plan' && V.cover == null) { const f = HABIT[h](V, V.seq[V.at], m => m.a === 'play' && !m.down ? V.c[m.c].k : ''), L = f && f(V.legal); if (L && L.length) v = { ...V, legal: L }; }
    A.LEVEL.stop = dial(j.skill); return plain(v, 'stop', seed);
  }
  A.choose = (V, level, seed) => { const j = read(level); return j ? rival(V, j, seed) : plain(V, level, seed); };
  const setup = c => { const s = c.setup, two = s.n < 4; const box = s.boxes || []; return { seats: s.n + (box.includes('x2') ? 1 : 0), ...(box.length ? { boxes: box.slice() } : {}), two, long: s.n === 2, who: s.who.slice(), expert: !!s.expert, rounds: s.rounds.slice(), ...(s.cars ? { cars: s.cars.slice() } : {}), ...(two ? { back: Array(s.n).fill(0) } : {}) }; };
  function metrics(G) {   // of seat 0, after the last round
    const R = G.result, me = R.seats[0], mine = G.b.filter(b => b.seat === 0), loot = mine.flatMap(b => b.loot.map(t => G.tok[t])), rest = Math.max(...R.seats.slice(1).map(x => x.crumbs)), won = R.winners.includes(0);
    return { won, place: won ? 1 : 1 + R.seats.filter((x, s) => s && (x.crumbs > me.crumbs || R.winners.includes(s))).length + (R.npcWins ? 1 : 0), crumbs: me.crumbs, margin: me.crumbs - rest, shot: mine.reduce((a, b) => a + E.T.corks - b.corks.length, 0), taken: me.hits, tins: loot.filter(t => t.k === 'tin').length, cherries: loot.filter(t => t.k === 'cherry').length, prize: me.prize };
  }
  const test = (t, M) => t.all ? t.all.every(x => test(x, M)) : t.op === '<=' ? M[t.k] <= t.v : t.v === undefined ? !!M[t.k] : M[t.k] >= t.v;
  const won = (G, c) => test(c.stars[0].test, metrics(G));
  const API = { dial, read, setup, metrics, test, won, rival, HABIT, D, LV }; if (node) module.exports = API; else root.CRJ = API;
})(typeof window !== 'undefined' ? window : this);
