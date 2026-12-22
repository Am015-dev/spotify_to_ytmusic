// node x2-sim.js [games=200]   box x2, two makers: does the computer use the pennies well, and is no plan far better than the others?
const CF = require('./src/engine.js'); require('./src/ai.js'); const N = +process.argv[2] || 200;
const bare = m => { const o = Object.assign({}, m); delete o.label; return o; };
const isPay = (h, m) => m.t === 'aunt' || (['s1', 's4', 'gold', 'coins'].includes(h) && m.yes) || (['polish', 'again'].includes(h) && m.o);
function match(a, b, mode) { const w = [0, 0]; for (let g = 0; g < N; g++) { const G = CF.newGame({ players: 2, seed: 5000 + g, ai: ['normal', 'normal'], aunts: true, setMode: mode || 1 + g % 6 }); G.nolog = true; const f = g % 2 ? [b, a] : [a, b]; let n = 0;
  while (G.phase !== 'over' && n++ < 5000) for (const s of CF.pending(G)) CF.apply(G, s, bare(f[s](G, s))); for (const x of G.winners) w[g % 2 ? 1 - x : x] += 1 / G.winners.length; } return Math.round(100 * w[0] / N); }
const ai = (G, s) => CF.AI.choose(G, s);
const never = (G, s) => { const m = ai(G, s), q = G.players[s].q; if (!isPay(q && q.h, m)) return m; const l = CF.moves(G, s).filter(x => !isPay(q && q.h, x)); return l.find(x => x.t === 'stop') || l[0]; };
const random = (G, s) => { const l = CF.moves(G, s); let h = (G.logN * 7919 + G.evN * 31 + G.round * 104729 + s * 17 + G.players[s].ver * 7) >>> 0; h = Math.imul(h ^ h >>> 13, 1274126177) >>> 0; return l[h % l.length]; };
// a maker that shops one colour first whenever it can
const fav = c => (G, s) => { const p = G.players[s], q = p.q; if (q && q.h === 'shop') { const l = CF.moves(G, s).filter(m => m.items.some(k => k[0] === c) && p.bag.concat(p.pot).filter(x => x.c === c).length < 5); if (l.length) return l.sort((a, b) => b.items.reduce((x, k) => x + CF.price(G, k[0], +k.slice(1)), 0) - a.items.reduce((x, k) => x + CF.price(G, k[0], +k.slice(1)), 0))[0]; } return ai(G, s); };
const pick = process.argv[3]; const out = {};
if (!pick || pick === 'pay') { out['pays pennies against never pays'] = match(ai, never); out['random against the computer'] = match(random, ai); }
if (!pick || pick === 'fav') for (const c of 'OGBRYPKT') out['only ' + CF.DATA.COLORS[c].name + ' first'] = match(fav(c), ai);
console.log(JSON.stringify(out));
