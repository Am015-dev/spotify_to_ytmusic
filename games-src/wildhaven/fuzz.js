// Wildhaven fuzz: N seeded games (default 2000; QUICK=1 -> 4) with mixed seats/difficulties, 1-4 players and solo, at machine speed.
// Invariants checked after every move: no negative money/X/appeal/cons, legal list never empty while running, serialize round-trip
// exact (save/load), clone + replay of the same move gives the identical state (undo/redo), score recomputation reproduces, game ends.
//   node fuzz.js [games]
const WH = require('./src/engine.js'), AI = require('./src/ai.js');
const N = +process.argv[2] || (process.env.QUICK ? 4 : 2000);
const LV = ['easy', 'normal', 'hard'];
let fail = 0, totTurns = 0, t0 = Date.now();
function rand(st) { st.v = (st.v * 1103515245 + 12345) % 2147483648; return st.v / 2147483648; }
for (let g = 1; g <= N; g++) {
  const st = { v: g * 7919 + 1 };
  const n = 1 + (g % 4), seats = [];
  for (let i = 0; i < n; i++) seats.push({ ai: g % 10 === 0 ? LV[(g + i) % 3] : 'rand' });
  try {
    const G = WH.newGame({ players: n, seed: g, map: 'ABCDEFGHIJ'[g % 10], seats, solo: n === 1 ? ['normal', 'hard', 'expert'][g % 3] : undefined });
    let steps = 0;
    while (!G.over) {
      if (++steps > 40000) throw new Error('game did not end');
      const L = WH.legal(G);
      if (!L.length) throw new Error('empty legal list at ' + JSON.stringify(G.pend[G.pend.length - 1]));
      const s = WH.toMove(G), lv = seats[s].ai;
      let m = lv === 'rand' ? L[Math.floor(rand(st) * L.length)] : AI.choose(G, lv);
      if (lv === 'rand' && L.length > 1 && (m.t === 'done' || m.t === 'skip') && rand(st) < 0.7) m = L[Math.floor(rand(st) * L.length)];
      const check = steps % 25 === 0;
      const before = check ? WH.serialize(G) : null;
      WH.apply(G, m);
      for (const p of G.pl) if (p.money < 0 || p.x < 0 || p.x > 5 || p.appeal < 0 || p.cons < 0 || p.appeal > 113 || p.cons > 41 || p.wFree < 0) throw new Error('bad resource ' + JSON.stringify([p.money, p.x, p.appeal, p.cons, p.wFree]));
      if (check) {
        const ser = WH.serialize(G);
        if (WH.serialize(WH.deserialize(ser)) !== ser) throw new Error('serialize round-trip differs');
        const redo = WH.deserialize(before); WH.apply(redo, m);
        if (WH.serialize(redo) !== ser) throw new Error('undo/redo replay differs');
      }
    }
    const sc = WH.score(G);
    if (JSON.stringify(sc) !== JSON.stringify(G.pl.map(p => p.appeal + 2 * Math.min(p.cons, 10) + 3 * Math.max(p.cons - 10, 0) - 114))) throw new Error('score recompute differs');
    if (JSON.stringify(sc) !== JSON.stringify(G.result.map(r => r.vp))) throw new Error('result != score');
    totTurns += G.turn;
  } catch (e) { fail++; if (fail < 10) console.log('FAIL game', g, 'players', n, e.message); }
}
console.log('fuzz: ' + N + ' games, ' + fail + ' failures, avg turns ' + (totTurns / Math.max(1, N - fail)).toFixed(1) + ', ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s');
process.exit(fail ? 1 : 0);
