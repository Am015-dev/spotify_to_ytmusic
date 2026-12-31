// "Under the pile, once a match" measured without a page: node tools/hold.js [cups] [ways] [rolls]. Eight seats, Normal, seat 0 chooses its cards as Normal and never holds while the cup is driven.
// Paired: every one of my matches is played once for each way from the same start (same piles), the rivals never hold. Ways: never, first, random, thinking (the rule in ai.js), ideal (tries both on 120 shuffles: the ceiling).
const cp = require('child_process'), os = require('os'), E = require('../engine.js'), A = require('../ai.js'), I = E.inner;
const copy = o => JSON.parse(JSON.stringify(o)), N = +process.argv[4] || 120;
let r = 1; const rnd = () => (r = (Math.imul(r, 48271) >>> 0) % 2147483647) / 2147483647;
const mix = a => { for (let i = a.length; i > 1;) { const j = Math.floor(rnd() * i--);[a[i], a[j]] = [a[j], a[i]]; } return a; };
function finish(G, M, way, seed, T) { // plays match M of G to its end; seat 0 decides to hold by `way`
  let i = 0; while (!M.over) {
    const a = M.ask, s = M.seat[a.side]; let cards;
    if (a.act !== 'hold') cards = A.choose(E.view(G, s), 'normal', seed + ++i).cards;
    else if (s !== 0) cards = [];
    else { if (T) T.asks++; const hold = way === 'first' ? true : way === 'random' ? rnd() < .2 : way === 'thinking' ? A.holds(E.side(G, M, a.side)) : way === 'ideal' ? ideal(G, M) : false; cards = hold ? a.cards : []; if (hold && T) T.used++; }
    I.answer(G, M, cards); if (++i > 500) throw new Error('no end');
  }
  return M.seat[M.winner] === 0;
}
function ideal(G, M) { // both answers on the same shuffles of what nobody can know: the order of both piles
  const k = G.m.indexOf(M), a = M.ask, win = [0, 0], base = JSON.stringify(G), keep = r;
  for (let n = 0; n < N; n++) for (const h of [0, 1]) { r = 977 + n * 31; const H = JSON.parse(base), m = H.m[k]; mix(m.deck[0]); mix(m.deck[1]); I.answer(H, m, h ? a.cards : []); win[h] += finish(H, m, 'never', 5000 + n); }
  r = keep; return win[1] > win[0] + N * .03;
}
function cup(seed, ways) {
  const G = E.newGame({ seats: 8, seed, hold: true }); let i = 0; const R = {};
  while (G.phase !== 'over') {
    const s = E.toAct(G)[0], V = E.view(G, s), m = G.m.find(m => m.ask && m.seat[m.ask.side] === s);
    if (V.match && V.match.ask.act === 'hold') { E.act(G, s, { a: 'answer', cards: [] }); continue; }
    const a = A.choose(V, 'normal', seed * 1000 + ++i), last = a.a === 'done' && V.d && G.p.every((q, j) => j === s || !q.d || q.d.step === 'ready') && V.d.step === 'trim';
    if (!last) { E.act(G, s, a); continue; }
    const S = copy(G); S.hold = 0; E.act(S, s, a); // the matches of this round as they start: with hold off nobody is asked and the piles are the same
    const P = copy(G); E.act(P, s, a); const k = P.m.findIndex(m => m.seat.includes(0));
    if (k >= 0) for (const way of ways) { const H = copy(P), T = R[way] = R[way] || { n: 0, won: 0, asks: 0, used: 0 }; r = 1 + seed * 13 + G.round; T.n++; T.won += finish(H, H.m[k], way, seed * 31 + G.round * 7, T); }
    E.act(G, s, a);
  }
  return R;
}
const add = (T, R) => { for (const w in R) { T[w] = T[w] || {}; for (const k in R[w]) T[w][k] = (T[w][k] || 0) + R[w][k]; } return T; };
if (process.argv[2] === 'job') { const [, , , , n, , ways, seed0] = process.argv; const T = {}; for (let g = 0; g < +n; g++) add(T, cup(+seed0 + g, ways.split(','))); console.log(JSON.stringify(T)); }
else {
  const cups = +process.argv[2] || 400, ways = process.argv[3] || 'never,first,random,thinking', C = os.cpus().length;
  Promise.all(Array.from({ length: C }, (_, i) => new Promise((ok, no) => cp.execFile('node', [__filename, 'job', i, Math.ceil(cups / C), N, ways, 1000 + i * 10000], (e, o) => e ? no(e) : ok(JSON.parse(o)))))).then(L => L.reduce(add, {})).then(T => { for (const w of ways.split(',')) { const t = T[w]; console.log(w.padEnd(9), 'matches', t.n, 'won', (100 * t.won / t.n).toFixed(1) + ' %', 'held in', (100 * t.used / t.n).toFixed(0) + ' % of matches, asked', (t.asks / t.n).toFixed(1), 'times a match'); } });
}
