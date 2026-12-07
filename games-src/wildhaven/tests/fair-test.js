// Fair-play proofs that run fast (node tests/fair-test.js):
//  1 information hiding: for 200 sampled mid-game AI decisions, the AI's move is IDENTICAL after the hidden state is re-dealt
//    (deck order, rivals' hands, rivals' final cards, rng). So the AI cannot read hidden state.
//  2 the AI's legal set is the engine's: legal(view(G,s)) == legal(G) for the deciding seat (same moves a human gets).
//  3 levels differ only in decision quality: newGame gives every seat the same resources whatever its level (2-4 players).
//  4 no hidden rival head start: no scenario setup gives a rival extra money/appeal/cons/rep (rb, negative edge).
const WH = require('../src/engine.js'), AI = require('../src/ai.js'), SC = require('../src/scenarios.js'), fs = require('fs'), path = require('path');
let fail = 0, n1 = 0, n2 = 0; const bad = m => { fail++; console.log('FAIL ' + m); };
const key = m => JSON.stringify(m), set = L => L.map(key).sort().join('\n');
function rng(seed) { let v = seed >>> 0 || 1; return () => (v = (v * 1103515245 + 12345) % 2147483648) / 2147483648; }
function redeal(G, s, r) {   // same public state, different hidden state
  const X = WH.clone(G); let pool = X.deck.slice(), fp = X.finDeck.slice();
  for (let i = 0; i < X.n; i++) if (i !== s) { pool = pool.concat(X.pl[i].hand); fp = fp.concat(X.pl[i].finals); }
  const sh = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  sh(pool); sh(fp);
  for (let i = 0; i < X.n; i++) if (i !== s) { X.pl[i].hand = pool.splice(0, X.pl[i].hand.length); X.pl[i].finals = fp.splice(0, X.pl[i].finals.length); }
  X.deck = pool; X.finDeck = fp; X.rng = Math.floor(r() * 2147483646) + 1; return X;
}
const levels = ['easy', 'normal'];
for (let g = 0; g < 40 && n1 < 200; g++) {
  const np = 2 + (g % 3), r = rng(900 + g), G = WH.newGame({ players: np, seed: 500 + g, map: 'ABCD'[g % 4], seats: Array(np).fill({ ai: 'easy' }) });
  let steps = 0;
  while (!G.over && steps++ < 3000) {
    const s = WH.toMove(G), L = WH.legal(G);
    if (L.length > 1 && r() < 0.02 && n1 < 200) {
      const lv = levels[n1 % 2], a = AI.choose(G, lv), X = redeal(G, s, r), b = AI.choose(X, lv);
      if (key(a) !== key(b)) bad(`hidden state changed the ${lv} AI's move (game ${g} step ${steps} k=${G.pend[G.pend.length - 1].k}): ${key(a)} vs ${key(b)}`);
      if (set(WH.legal(WH.view(G, s))) !== set(L)) bad(`view changes the legal set (game ${g} step ${steps})`); else n2++;
      n1++;
    }
    WH.apply(G, AI.choose(G, 'easy'));
  }
}
console.log(`1 information hiding: ${n1} decisions, AI move unchanged after re-dealing hidden cards`);
console.log(`2 legal set: ${n2} decisions, view legal == engine legal`);
let n3 = 0;
for (const np of [2, 3, 4]) for (const seed of [1, 2, 3]) {
  const A = WH.newGame({ players: np, seed, seats: Array(np).fill({ ai: 'easy' }) }), B = WH.newGame({ players: np, seed, seats: Array(np).fill({ ai: 'hard' }) }), C = WH.newGame({ players: np, seed });
  const res = G => G.pl.map(p => [p.money, p.appeal, p.cons, p.rep, p.x, p.hand.length, p.wTotal, p.handLimit].join());
  if (res(A).join('|') !== res(B).join('|') || res(A).join('|') !== res(C).join('|')) bad(`level changes resources (${np}p seed ${seed})`); else n3++;
}
const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'ai.js'), 'utf8');
if (/\.money\s*[+-]?=|gainMoney|\.appeal\s*[+-]?=/.test(src.replace(/\/\/.*$/gm, ''))) bad('ai.js writes resources');
console.log(`3 levels: ${n3}/9 setups give every level the same money/appeal/cons/rep/X/hand/workers; ai.js never writes resources`);
const camp = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'campaign.json'), 'utf8')); let n4 = 0;
camp.chapters.forEach(c => { const s = c.setup || {}; if (s.rb || (s.edge || 0) < 0) bad(`scenario ${c.id} gives the rival a head start`); else n4++; });
console.log(`4 head starts: ${n4}/${camp.chapters.length} chapters give the rival nothing extra`);
// 5 beginner scenarios only remove things: the scenario filter returns a SUBSET of the engine's legal moves, in every scenario
let n5 = 0, n5m = 0;
camp.chapters.filter(c => /^s\d+$/.test(c.id)).forEach(c => {
  const G = SC.start(c.id, {}, {}, {}); let k = 0; const r = rng(77 + n5);
  while (!G.over && k++ < 400) { const L = WH.legal(G), F = SC.filter(G, L), ks = new Set(L.map(key)); if (F.some(m => !ks.has(key(m)))) { bad(`scenario ${c.id} filter adds a move`); break; } n5m++; const t = G.pend[G.pend.length - 1]; WH.apply(G, t.seat === 0 ? F[Math.floor(r() * F.length)] : AI.choose(G, 'easy')); }
  n5++; });
console.log(`5 smaller tables: ${n5} scenarios, ${n5m} positions: the scenario filter only removes moves (never adds or changes one)`);
console.log(fail ? `FAIR-TEST FAIL (${fail})` : 'FAIR-TEST PASS'); process.exit(fail ? 1 : 0);
