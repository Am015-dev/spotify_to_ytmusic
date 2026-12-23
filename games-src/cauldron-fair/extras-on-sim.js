// The default extra (Hedge Aunts): 40 games per player count for random play and for the hint, then every switch alone, every pair, all on, all off,
// and 100 random mixes with 2 games each per player count, invariants after every move.   node extras-on-sim.js
const T = require('./tlib.js'), CF = T.CF; require('./src/ai.js');
const bare = m => { const o = Object.assign({}, m); delete o.label; return o; };
let x = 9; const r = n => { x = (x * 1103515245 + 12345) & 0x7fffffff; return Math.floor(x / 7) % n; };
function play(o, me, check) { const G = CF.newGame(o); G.nolog = true; let n = 0;
  while (G.phase !== 'over' && n++ < 6000) for (const s of CF.pending(G)) { let m; if (s === 0 && me === 'random') { const l = CF.moves(G, s); m = l[r(l.length)]; } else m = CF.AI.choose(G, s); CF.apply(G, s, bare(m)); if (check) T.inv(G); }
  if (G.phase !== 'over') throw new Error('stuck ' + JSON.stringify(o)); return G.winners.length === 1 && G.winners[0] === 0; }
// node extras-on-sim.js [part]: win = random and hint for each number of players; mix = every set of switches; no part = both. all | x2 | x3 | x1 = one line of win only
const SETS = { default: { aunts: 1, still: 1, rack: 1 }, base: {}, x1: { rack: 1 }, x3: { still: 1 }, x2: { aunts: 1 } }, part = process.argv[2];
for (const nm of Object.keys(SETS)) if (!part || part === nm) for (const np of SETS[nm].aunts ? [2, 3, 4, 5] : [2, 3, 4]) { const out = [];
  for (const me of ['random', 'hint']) { let w = 0; for (let i = 0; i < 40; i++) if (play(Object.assign({ players: np, seed: 900 + i * 7 + np, ai: [me === 'hint' ? 'normal' : 'easy', 'easy', 'easy', 'easy', 'easy'].slice(0, np), setMode: 1 }, SETS[nm]), me)) w++; out.push(me + ' ' + Math.round(w / .4) + '%'); }
  console.log(nm, np + 'p', out.join(', ')); }
if (!part || part === 'mix') { let games = 0; const one = (np, a, s, t) => { play({ players: np, seed: 70 + games, aunts: !!a, still: !!s, tubes: t === 1, rack: t === 2, ai: Array(np).fill('normal'), setMode: r(2) ? 'random' : 1 }, null, true); games++; };
  for (const np of [2, 3, 4, 5]) { for (let t = 0; t < 3; t++) for (let b = 0; b < 4; b++) if (np < 5 || b & 1) one(np, b & 1, b & 2, t);
    for (let i = 0; i < 100; i++) { const a = np === 5 ? 1 : r(2), s = r(2), t = r(3); one(np, a, s, t); one(np, a, s, t); } }
  console.log(games, 'games over aunts x distillers x (plain, tubes, rack), every set per count, 100 mixes x2: all ended, invariants clean'); }
