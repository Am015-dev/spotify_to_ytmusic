// Shared by the tests of the add-on boxes: a small test runner and ways to set up a table.
const T = require('./game/tlib.js'), HB = T.HB, X = HB._; require('./game/src/ai.js'); for (const e of HB.EXTRA) require('./game/src/' + (e.file || e.box) + '.js');
let n = 0, bad = 0;
const B = module.exports = { T, HB, X };
B.eq = (a, b, w) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error((w || '') + ' expected ' + JSON.stringify(b) + ', got ' + JSON.stringify(a)); };
B.test = (t, f) => { n++; try { f(); } catch (e) { bad++; console.log('FAIL ' + n + ' ' + t + ': ' + e.message.split('\n')[0]); } };
B.game = (box, np, raw) => { const G = HB.newGame({ players: Array.from({ length: np || 2 }, (_, i) => ({ name: 'P' + i })), seed: 5, boxes: { [box]: true }, solo: np === 1 ? { difficulty: 1 } : null }); if (!raw) { while (G.q) HB.apply(G, HB.moves(G, G.q.who)[0]); G.players.forEach((p, i) => T.hand(G, i, [])); } return G; };
// a card of any box, taken from wherever it is: into a city, or into a hand
const fetch = (G, k) => { let c = -1; for (let j = 0; j < HB.NALL; j++) if (HB.cardKey(j) === k && !G.players.some(p => p.city.some(e => e.id === j) || p.hand.includes(j))) { c = j; break; } if (c < 0) throw new Error('no free ' + k); for (const a of [G.deck, G.discard]) { const j = a.indexOf(c); if (j >= 0) a.splice(j, 1); } const m = G.meadow.indexOf(c); if (m >= 0) { G.meadow[m] = -1; X.withG(G, () => X.refill()); } return c; };
B.own = (G, s, k) => { const c = fetch(G, k); X.withG(G, () => X.placeInCity(s, c)); return c; };
B.hold = (G, s, ks) => ks.map(k => { const c = fetch(G, k); G.players[s].hand.push(c); return c; });
B.play = (G, s, c, how) => { T.cur(G, s); T.act(G, s, m => m.type === 'play' && m.card === c && (!how || m.how === how)); };
B.produce = (G, s) => X.withG(G, () => { X.activateProduction(s); X.flow(); });
B.prepare = (G, s) => { const p = G.players[s]; while (p.dep.length < p.workers) p.dep.push({ k: 'haven' }); T.cur(G, s); T.act(G, s, m => m.type === 'prepare'); };
B.games = (boxes, from, to) => { const used = {}; for (let s = from; s <= to; s++) { const np = s % 5 === 0 ? 1 : 2 + s % 3, G = HB.newGame({ players: Array.from({ length: np }, (_, i) => ({ name: 'S' + i, ai: 'normal' })), solo: np === 1 ? { difficulty: 1 + s % 3 } : null, seed: s, boxes }); let k = 0; while (G.phase !== 'over' && k++ < 6000) { HB.AI.step(G); if (k % 10 === 0) T.inv(G); } B.eq(G.phase, 'over'); T.inv(G); for (const u in G.used) used[u] = 1; } return used; };
B.allUsed = (u, keys) => { const no = keys.filter(k => !u[k]); if (no.length) throw new Error('never used: ' + no.join(', ')); };
B.end = name => { console.log(name + ': ' + (n - bad) + ' passed, ' + bad + ' failed (' + n + ' tests)'); process.exit(bad ? 1 : 0); };
