// node x3-sim.js [games=240] [players=2]   box x3: every patient against the seven others (computer against computer, seats swap), and random play
const CF = require('./src/engine.js'); require('./src/ai.js'); const N = +process.argv[2] || 240, NP = +process.argv[3] || 2, ids = CF.DATA.X3.patients.map(p => p.id), W = {}, G0 = {}, V = {};
const bare = m => { const o = Object.assign({}, m); delete o.label; return o; };
for (let g = 0; g < N * 4; g++) { const G = CF.newGame({ players: NP, seed: 9000 + g, ai: new Array(NP).fill('normal'), still: true, setMode: 1 + g % 4, patients: ids }); G.nolog = true; const mine = []; for (let s = 0; s < NP; s++) { mine.push(ids[(g + s * (1 + Math.floor(g / 8) % 7)) % 8]); CF.apply(G, s, { t: 'patient', o: mine[s] }); }
  let n = 0; while (G.phase !== 'over' && n++ < 6000) for (const s of CF.pending(G)) { const r = CF.apply(G, s, bare(CF.AI.choose(G, s))); if (!r.ok) throw new Error(r.error); }
  mine.forEach((id, s) => { G0[id] = (G0[id] || 0) + 1; V[id] = (V[id] || 0) + G.players[s].vp; }); for (const s of G.winners) W[mine[s]] = (W[mine[s]] || 0) + 1 / G.winners.length; }
console.log(JSON.stringify(Object.fromEntries(ids.map(i => [i, Math.round(100 * (W[i] || 0) / G0[i]) + '% ' + (V[i] / G0[i]).toFixed(1)]))));
