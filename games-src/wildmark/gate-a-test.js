// The scoring cards, shared cards and scenarios against the published rule book (not against our own data). Usage: node gate-a-test.js [games=60] [seed=1]
global.window = global; ['data', 'engine', 'cards', 'scenarios', 'ai'].forEach(f => require('./src/' + f + '.js'));
const W = window.WM, N = +(process.argv[2] || 60), S0 = +(process.argv[3] || 1); let fail = 0, n = 0;
const eq = (g, w, m) => { n++; if (JSON.stringify(g) !== JSON.stringify(w)) { fail++; console.log('FAIL', m, 'got', g, 'want', w); } };
const env = l => { const e = {}; l.forEach(([q, r, tok, t, rot]) => e[q + ',' + r] = { id: 0, t: t || ['forest'], a: W.ANI, rot: rot || 0, tok: tok || null }); return e; };
const sc = (l, a, set) => W.scoreAnimal(env(l), a, null, set), row = (a, len, q0 = 0, r = 0) => Array.from({ length: len }, (_, i) => [q0 + i, r, a]);
const sizes = (a, set, ks, f = row) => ks.map(k => sc(f(a, k), a, set));
// printed tables
eq(sizes('bear', 'b', [1, 2, 3, 4]), [0, 0, 10, 0], 'bear B'); eq(sizes('bear', 'd', [1, 2, 3, 4, 5]), [0, 5, 8, 13, 0], 'bear D');
eq(sizes('bear', 'c', [1, 2, 3, 4]), [2, 5, 8, 0], 'bear C'); eq(sc([...row('bear', 1), ...row('bear', 2, 3), ...row('bear', 3, 7)], 'bear', 'c'), 18, 'bear C one of each +3');
eq(sizes('elk', 'c', [1, 2, 3, 4, 5, 6, 7, 8, 9]), [2, 4, 7, 10, 14, 18, 23, 28, 28], 'elk C');
eq([sc(row('elk', 2), 'elk', 'b'), sc([[0, 0, 'elk'], [1, 0, 'elk'], [1, -1, 'elk']], 'elk', 'b'), sc([[0, 0, 'elk'], [1, 0, 'elk'], [1, -1, 'elk'], [0, 1, 'elk']], 'elk', 'b')], [5, 9, 13], 'elk B shapes');
const ring = (a, k) => W.DIRS.slice(0, k).map(d => [d[0], d[1], a]); eq([1, 2, 3, 4, 5, 6].map(k => sc(ring('elk', k), 'elk', 'd')), [2, 5, 8, 12, 16, 21], 'elk D ring');
eq(sc([[1, 0, 'elk'], [0, -1, 'elk'], [2, -2, 'elk'], [1, -2, 'elk'], [2, -1, 'elk']], 'elk', 'd') >= 12, true, 'elk D ring round another centre');
eq(sc([[1, 0, 'elk'], [-1, 0, 'elk']], 'elk', 'd'), 4, 'elk D: a gap in the ring = two formations');
eq(sc([[1, 0, 'elk'], [1, -1, 'elk'], [-1, 0, 'elk'], [-1, 1, 'elk']], 'elk', 'd'), 10, 'elk D: two separate pairs on one ring');
eq(sizes('salmon', 'b', [1, 2, 3, 4, 5, 6]), [2, 4, 9, 11, 17, 17], 'salmon B'); eq(sizes('salmon', 'c', [1, 2, 3, 4, 5, 6]), [0, 0, 10, 12, 15, 15], 'salmon C');
eq(sizes('salmon', 'd', [1, 2, 3]), [0, 0, 3], 'salmon D needs runs of 3+'); eq(sc([...row('salmon', 3), [0, 1, 'bear'], [3, 0, 'bear']], 'salmon', 'd'), 5, 'salmon D +1 per neighbour');
const lone = k => Array.from({ length: k }, (_, i) => [i * 2, 0, 'hawk']); eq([1, 2, 3, 4, 5, 6, 7, 8].map(k => sc(lone(k), 'hawk', 'b')), [0, 5, 9, 12, 16, 20, 24, 28], 'hawk B, across empty spaces');
eq(sc([[0, 0, 'hawk'], [1, 1, 'hawk']], 'hawk', 'b'), 0, 'hawk B: no straight line'); eq([2, 3, 4].map(k => sc(lone(k), 'hawk', 'c')), [3, 6, 9], 'hawk C: a hawk blocks the line, a gap does not');
eq(sc([[0, 0, 'hawk'], [1, 0, 'fox'], [3, 0, 'bear'], [5, 0, 'hawk']], 'hawk', 'd'), 7, 'hawk D: 2 kinds, with a gap'); eq(sc(lone(2), 'hawk', 'd'), 0, 'hawk D: nobody between');
eq(sc([[0, 0, 'hawk'], [1, 0, 'fox'], [2, 0, 'bear'], [3, 0, 'hawk'], [4, 0, 'fox'], [5, 0, 'elk'], [6, 0, 'salmon'], [7, 0, 'hawk'], [8, 0, 'fox'], [9, 0, 'elk'], [10, 0, 'hawk']], 'hawk', 'd'), 14, 'hawk D: 7+7 beats 9');
const P = (...k) => k.flatMap((a, i) => [0, 1].map(j => W.DIRS[i * 2 + j].concat(a))); eq([1, 2, 3].map(k => sc([[0, 0, 'fox'], ...P(...['bear', 'elk', 'hawk'].slice(0, k))], 'fox', 'b')), [3, 5, 7], 'fox B');
eq(sc([[0, 0, 'fox'], ...ring('bear', 4), [-1, 1, 'elk']], 'fox', 'c'), 4, 'fox C');
const R8 = [[2, 0], [2, -1], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1], [1, 1]], K4 = ['bear', 'elk', 'hawk', 'salmon']; eq([1, 2, 3, 4].map(k => sc([[0, 0, 'fox'], [1, 0, 'fox'], ...R8.slice(0, 2 * k).map((c, i) => [...c, K4[i >> 1]])], 'fox', 'd')), [5, 7, 9, 11], 'fox D');
W.ANI.forEach(a => { eq(sizes(a, 'f', [1, 2, 3, 4]), [2, 5, 9, 9], 'family ' + a); eq(sizes(a, 'i', [1, 2, 3, 4, 5]), [0, 5, 8, 12, 12], 'middle ' + a); });
// the normal game draws one of four cards per animal
const seen = {}; for (let s = 0; s < 2000; s++) { const c = W.newGame({ np: 2, seed: s, cards: 'mix' }).cards; W.ANI.forEach(a => seen[a + c[a]] = (seen[a + c[a]] || 0) + 1); }
eq(Object.keys(seen).length, 20, 'all 20 cards come up'); eq(Object.values(seen).every(v => v > 400 && v < 600), true, 'each card 20-30 %');
eq(W.newGame({ np: 2, seed: 9, cards: 'mix' }).cards, W.newGame({ np: 2, seed: 9, cards: 'mix' }).cards, 'same deal, same cards');
// the 15 scenarios as printed: cards, total, number of goals
eq(W.SCEN.slice(0, 15).map(s => s.cards + s.goals[0][1] + '/' + s.goals.length).join(' '), 'aaaaa80/1 bbbbb80/1 ccccc80/1 ddddd85/1 cdbbb85/2 dbccb85/2 bccdc90/2 cbbad90/3 cadcb90/3 cbdbb95/3 baaca95/3 abaac95/4 dccbc100/4 acbad100/4 adada100/4', 'scenario list');
const x = (l, s, land) => ({ env: env(l), s: Object.assign({ total: 0, aniT: 0, habT: 0, bonusT: 0, acorns: 0, ani: { bear: 0, elk: 0, salmon: 0, hawk: 0, fox: 0 } }, s), land: Object.assign({ peak: 0, forest: 0, meadow: 0, marsh: 0, river: 0 }, land) });
const A = v => ({ ani: { bear: v, elk: v, salmon: v, hawk: v, fox: v } }), L = v => ({ peak: v, forest: v, meadow: v, marsh: v, river: v }), all = k => W.ANI.flatMap((a, i) => row(a, k, 0, i * 3));
[[['total', 80], x([], { total: 80 }), x([], { total: 79 })], [['full', 'fox', 1], x([[0, 0, 'fox'], ...P('bear', 'elk', 'hawk')]), x([[0, 0, 'fox'], ...P('bear', 'elk')])], [['full', 'salmon', 1], x(row('salmon', 7)), x(row('salmon', 6))], [['full', 'elk', 1], x(row('elk', 8)), x(row('elk', 7))],
 [['countAll', 4], x(all(4)), x(all(4).slice(1))], [['count', 'hawk', 5], x(lone(5)), x(lone(4))], [['animal', 'hawk', 20], x([], A(20)), x([], A(19))], [['eachAnimal', 10], x([], A(10)), x([], { ani: Object.assign({}, A(10).ani, { fox: 9 }) })],
 [['eachLand', 5], x([], {}, L(5)), x([], {}, Object.assign(L(5), { peak: 4 }))], [['animals', 60], x([], { aniT: 60 }), x([], { aniT: 59 })], [['land', 35], x([], { habT: 31, bonusT: 4 }), x([], { habT: 31, bonusT: 3 })],
 [['lands', 3, 7], x([], {}, { peak: 7, forest: 8, river: 7 }), x([], {}, { peak: 7, forest: 20 })], [['some', 2, 20], x([], { ani: { bear: 20, elk: 21, salmon: 0, hawk: 0, fox: 0 } }), x([], { ani: { bear: 40, elk: 19, salmon: 0, hawk: 0, fox: 0 } })], [['acorns', 5], x([], { acorns: 5 }), x([], { acorns: 4 })],
 [['apart', 'bear', 'elk'], x([[0, 0, 'bear'], [2, 0, 'elk']]), x([[0, 0, 'bear'], [1, 0, 'elk']])], [['beside', 'hawk', 'elk'], x([[0, 0, 'hawk'], [1, 0, 'elk']]), x([[0, 0, 'hawk'], [1, 0, 'elk'], [5, 0, 'hawk']])],
 [['notOn', 'elk', 'forest'], x([[0, 0, 'elk', ['river']]]), x([[0, 0, 'elk', ['river', 'forest']]])], [['edge', 'forest', 'river'], x([[0, 0, 0, ['forest', 'river'], 0], [3, 0, 0, ['river']]]), x([[0, 0, 0, ['forest']], [1, 0, 0, ['river']]])]
].forEach(([g, y, no]) => { eq(W.scenGoal(g, y).ok, true, g.join(' ') + ' met'); eq(W.scenGoal(g, no).ok, false, g.join(' ') + ' missed'); });
// whole computer games with drawn cards, the shared cards and every scenario
const T0 = Date.now(), out = {}; let moves = 0;
for (let g = 0; g < N; g++) {
  const np = 1 + g % 4, kind = ['mix', 'mix', 'mix', 'f', 'i', 'scen'][Math.floor(g / 4) % 6], sn = 1 + g % 15, G = W.newGame({ np, seed: S0 * 1000 + g, ai: Array(np).fill('normal'), cards: kind === 'mix' ? 'mix' : W.sameCards(kind), scen: kind === 'scen' ? sn : 0 });
  let c = 0; while (!G.over && c++ < 900) { W.apply(G, W.AI.choose(G)); const b = W.check(G); if (b.length) { eq(b, [], 'invariants game ' + g); break; } }
  moves += c; eq(G.over && G.seats.every(s => s.done === 20), true, 'game ' + g + ' ends after 20 turns each'); const o = out[kind] = out[kind] || [0, 0]; G.res.forEach(r => { o[0]++; o[1] += r.total; }); if (G.scen) W.scenCheck(G, 0);
}
console.log((fail ? 'FAIL ' + fail + ' of ' : 'PASS ') + n + ' checks;', N, 'games,', moves, 'moves,', ((Date.now() - T0) / 1000).toFixed(1) + ' s; average score', Object.keys(out).map(k => k + ' ' + (out[k][1] / out[k][0]).toFixed(1)).join(', ')); process.exit(fail ? 1 : 0);
