// Sea Wing by computer: node tests/sea-sim.js <seatA> <seatB> <games> <shard> <shards>   seats: easy normal hard rand hint (hint = suggested hand, then the first offered move)
const WH = require('../src/engine.js'), AI = require('../src/ai.js'), [a, b, N, sh, of] = [process.argv[2], process.argv[3], +process.argv[4], +process.argv[5] || 0, +process.argv[6] || 1];
const SETS = Object.fromEntries((process.env.SETS || 'sea').split(',').map(k => [k, 1]));
const o = { a, b, games: 0, winA: 0, winB: 0, tie: 0, stuck: 0, turns: 0, tanks: 0, sea: 0, schools: 0, seaSpons: 0, seaWin: 0, seaLose: 0, tw: {} };
for (let i = sh; i < N; i += of) {
  const sw = i % 2, lv = sw ? [b, a] : [a, b], G = WH.newGame({ players: 2, seed: 7000 + i, maps: of > 0 && process.env.MAPS ? process.env.MAPS.split(',') : null, map: 'ABCDEFGHIJ'[i % 10], sets: SETS }); let k = 0, v = i * 77 + 5; const r = n => (v = (v * 1103515245 + 12345) % 2147483648) % n;
  while (!G.over && k++ < 9000) { const s = WH.toMove(G), L = WH.legal(G), t = G.pend[G.pend.length - 1].k; WH.apply(G, lv[s] === 'rand' ? L[r(L.length)] : lv[s] === 'hint' && t !== 'keep' ? L[0] : AI.choose(G, lv[s] === 'hint' ? 'normal' : lv[s])); }
  o.games++; if (!G.over) { o.stuck++; continue; } o.turns += G.turn / 2;
  const w = G.winner; if (Array.isArray(w)) o.tie++; else (w === sw ? o.winA++ : o.winB++);
  G.pl.forEach((p, s) => { const n = p.zoo.filter(x => WH.CARD[x].set === 'sea').length; o.tanks += p.bld.filter(x => /^tank/.test(x.type)).length; o.sea += n; o.schools += p.unis.filter(u => WH.API.uniOf(u).cat).length; o.seaSpons += p.spons.filter(x => /^s6/.test(x)).length; if (!Array.isArray(w)) { if (w === s) o.seaWin += n; else o.seaLose += n; } p.twists.forEach(x => { const q = o.tw[x] = o.tw[x] || [0, 0]; q[0]++; if (w === s) q[1]++; }); });
}
console.log(JSON.stringify(o));
