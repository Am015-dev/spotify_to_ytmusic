// Our own maps against the published ones, computer against computer: node tests/plots-sim.js <games> <shard> <shards>. Map K to Q sits against C to J, seats change, all boxes on.
const WH = require('../src/engine.js'), AI = require('../src/ai.js'), [N, sh, of] = process.argv.slice(2).map(Number), R = {};
for (let i = sh; i < N; i += of) {
  const O = process.env.OWN || 'KLMNOPQ', r7 = i / O.length | 0, own = O[i % O.length], s0 = r7 % 2, m = [own, 'CDEFGHIJ'[(i * 5 + r7) % 8]]; if (s0) m.reverse();
  const G = WH.newGame({ players: 2, seed: 4100 + i, maps: m, sets: { sea: 1, guests: 1, maps: 1, plots: 1 } }); let k = 0; const use = {};
  while (!G.over && k++ < 6000) { const e = G.pend[G.pend.length - 1], x = AI.choose(G, 'normal'); if (e.seat === s0 || x.t === 'saved') use[x.t === 'saved' ? x.o : x.t] = (use[x.t === 'saved' ? x.o : x.t] || 0) + 1; WH.apply(G, x); }
  const r = R[own] = R[own] || { n: 0, win: 0, diff: 0, stuck: 0, gears: 0, stored: 0, gard: 0, land: 0, shelter: 0, pep: 0, tiles: 0 }, p = G.pl[s0]; r.n++; if (!G.over) { r.stuck++; continue; }
  const d = G.result[s0].vp - G.result[1 - s0].vp; r.diff += d; if (d > 0) r.win++; r.gears += WH.PLOTS.gears(p); r.stored += use.cave || 0; r.gard += (p.gard || []).length; r.land += Object.keys(p.land || {}).length; r.shelter += (p.shelter || []).length; r.pep += use.pep || 0; ['kwork', 'kcond', 'kslot', 'kspon'].forEach(q => { r.tiles += use[q] || 0; });
}
console.log(JSON.stringify(R));
