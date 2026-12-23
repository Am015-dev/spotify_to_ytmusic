// The default extra (Hedge Aunts): 40 games per player count for random play and for the hint, then every switch alone, every pair, all on, all off,
// and 100 random mixes with 2 games each per player count, invariants after every move.   node extras-on-sim.js
const T = require('./tlib.js'), CF = T.CF; require('./src/ai.js');
const bare = m => { const o = Object.assign({}, m); delete o.label; return o; };
let x = 9; const r = n => { x = (x * 1103515245 + 12345) & 0x7fffffff; return Math.floor(x / 7) % n; };
function play(o, me, check) { const G = CF.newGame(o); G.nolog = true; let n = 0;
  while (G.phase !== 'over' && n++ < 6000) for (const s of CF.pending(G)) { let m; if (s === 0 && me === 'random') { const l = CF.moves(G, s); m = l[r(l.length)]; } else m = CF.AI.choose(G, s); CF.apply(G, s, bare(m)); if (check) T.inv(G); }
  if (G.phase !== 'over') throw new Error('stuck ' + JSON.stringify(o)); return G.winners.length === 1 && G.winners[0] === 0; }
for (const [nm, aunts, nps] of [['default', true, [2, 3, 4, 5]], ['base', false, [2, 3, 4]]]) for (const np of nps) { const out = [];
  for (const me of ['random', 'hint']) { let w = 0; for (let i = 0; i < 40; i++) if (play({ players: np, seed: 900 + i * 7 + np, aunts, ai: [me === 'hint' ? 'normal' : 'easy', 'easy', 'easy', 'easy', 'easy'].slice(0, np), setMode: 1 }, me)) w++; out.push(me + ' ' + Math.round(w / .4) + '%'); }
  console.log(nm, np + 'p', out.join(', ')); }
let games = 0; const one = (np, a, s, t) => { play({ players: np, seed: 70 + games, aunts: !!a, still: !!s, tubes: !!t, ai: Array(np).fill('normal'), setMode: r(2) ? 'random' : 1 }, null, true); games++; };
for (const np of [2, 3, 4, 5]) { for (let bits = 0; bits < 8; bits++) { const a = bits & 1, s = bits & 2, t = bits & 4; if (np === 5 && !a) continue; one(np, a, s, t); }
  for (let i = 0; i < 100; i++) { const a = np === 5 ? 1 : r(2), s = r(2), t = r(2); one(np, a, s, t); one(np, a, s, t); } }
console.log(games, 'games over aunts x distillers x test tubes (all 8 sets per count, 100 mixes x2): all ended, invariants clean');
