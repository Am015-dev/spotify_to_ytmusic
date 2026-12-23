// The small ribbon (on by default): every switch alone, both, none, and 100 random mixes with 2 games each, invariants after every move;
// then 40 games each against the Easy computer with the ribbon. node sim/extras-on.sim.js
const L = require('./lib.js');
let x = 9; const r = n => { x = (x * 1103515245 + 12345) & 0x7fffffff; return Math.floor(x / 7) % n; };
function randomMove(G, rnd) { const m = L.swMoves(G), q = m[Math.floor(rnd() * m.length)]; if (q.t !== 'buy') return q; const p = L.swPlacements(G.board[L.swWho(G)], L.PATCHES[q.pid]), z = p[Math.floor(rnd() * p.length)]; return { t: 'buy', k: q.k, o: z[0], x: z[1], y: z[2] }; }
function play(five, solo, seed, me, him) { const G = L.swNew({ seed, first: solo ? 0 : seed % 2, five, solo }), rnd = L.swRng(seed + 3); let n = 0;
  while (!G.over) { if (++n > 400) throw new Error('stuck'); const s = L.swWho(G), m = s === 0 && me === 'random' ? randomMove(G, rnd) : L.aiMove(G, s ? (solo ? 'auto' : him) : me, rnd); const a = L.swApply(G, m); if (!a.ok) throw new Error(JSON.stringify([five, solo, seed, m, a])); if (L.swCheck) { const v = L.swCheck(G); if (v && v.length) throw new Error(String(v)); } }
  return L.swWinner(G) === 0; }
const S = (l, d) => ({ lvl: l, deck: d }); let n = 0;
for (const five of [false, true]) { play(five, null, 11, 'normal', 'normal'); n++; for (let l = 1; l <= 5; l++) for (const d of ['plain', 'plan']) { play(five, S(l, d), 12, 'normal'); n++; } }
for (let i = 0; i < 100; i++) { const five = !!r(2), solo = r(2) ? S(1 + r(5), r(2) ? 'plain' : 'plan') : null; for (let k = 0; k < 2; k++) { play(five, solo, 700 + i * 5 + k, 'normal', 'normal'); n++; } }
console.log(n, 'games: ribbon x paper rival (5 levels, 2 decks), all ended, check', L.swCheck ? 'clean after every move' : 'not exported');
for (const five of [true, false]) for (const me of ['random', 'hard']) { let w = 0; for (let i = 0; i < 40; i++) w += play(five, null, 4000 + i, me, 'easy'); console.log(five ? 'ribbon' : 'base', me, Math.round(w / .4) + '%'); }
