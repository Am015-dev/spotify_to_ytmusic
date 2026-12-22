// Whole computer games at the published rules, headless: node tools/rules-sim.js <what>
//   mix [part 0-5] = 90 games a part, 540 in all, 2-4 players, all nine estates (length, scores by estate) | lore = every Lore tile dealt into 3 games until built (needs up to a few seeds) | levels = random and easy against normal | styles = four plans against each other
const VB = require('../load.js')(), what = process.argv[2] || 'mix'; let bad = 0;
function play(o, before) {
  const G = VB.newGame(o); if (before) before(G); let k = 0;
  while (!G.over && k++ < 6000) { const m = VB.aiMove(G); if (!m || !VB.performMove(G, m).ok) break; if (VB.checkInvariants(G).length) { bad++; break; } }
  if (!G.over) bad++; G.moves = k; return G;
}
const seats = a => a.map(x => typeof x === 'string' ? { human: false, ai: x } : Object.assign({ human: false, ai: 'normal' }, x)), avg = a => (a.reduce((x, y) => x + y, 0) / a.length).toFixed(1);
if (what === 'mix') {
  const by = {}, mv = {}, part = +process.argv[3] || 0; let g = part * 90;
  for (; g < part * 90 + 90; g++) { const n = 2 + g % 3, no = 1 + Math.floor(g / 3) % 9, G = play({ n, seed: 9000 + g, seats: seats(Array(n).fill('normal')), map: no, keep: VB.MAPS[no - 1].KEEPS[Math.floor(g / 27) % 4] });
    (mv[n] = mv[n] || []).push(G.moves); G.P.forEach((p, i) => { const b = by[p.map] = by[p.map] || { vp: [], win: 0, f: [] }; b.vp.push(p.vp); b.f.push(VB.estateFilled(p)); if (G.winner === i && n === 2 && no > 1) b.win++; if (n === 2 && no > 1) b.duels = (b.duels || 0) + 1; }); }
  console.log('JSON ' + JSON.stringify([by, mv])); console.log('90 games, broken ' + bad + '; moves with 2/3/4 players ' + [2, 3, 4].map(n => avg(mv[n]) + ' (max ' + Math.max(...mv[n]) + ')').join(', '));
  Object.keys(by).forEach(m => console.log('estate ' + m + ': average ' + avg(by[m].vp) + ' points, ' + avg(by[m].f) + ' spaces built' + (by[m].duels ? ', won ' + by[m].win + ' of ' + by[m].duels + ' duels' : '')));
} else if (what === 'lore') {
  VB.KNOW.forEach(k => { const vp = []; let g = 0; for (; vp.length < 3 && g < 12; g++) { const G = play({ n: 2 + g % 3, seed: 70 + g, seats: seats(Array(2 + g % 3).fill('normal')) }, G => {   // the real tile starts in storage
      const spots = [G.bag.know, G.bagB, G.black].concat(Object.values(G.depots)); let t; spots.forEach(a => a.forEach((x, i) => { if (x && x.k === k.id) { t = x; if (a === G.black || a.length <= 4 && a !== G.bag.know && a !== G.bagB) a[i] = null; else a.splice(i, 1); } })); G.P[0].store.push(t); });
      if (G.P[0].know[k.e]) vp.push(G.P[0].vp); } if (vp.length < 3) bad++; console.log(k.id, k.name + ': built in ' + vp.length + ' of ' + g + ' games, all finished, owner ended on ' + vp.join(', ')); });
} else {
  const L = what === 'levels' ? [['random', 'normal'], ['easy', 'normal'], ['gentle', 'normal'], ['normal', 'gentle']] : [];
  if (what === 'styles') { const s = ['keeps', 'barges', 'flocks', 'silver', null]; s.forEach((a, i) => s.slice(i + 1).forEach(b => L.push([{ style: a }, { style: b }]))); }
  const tot = {}; L.forEach(([a, b]) => { let w = 0; const N = what === 'levels' ? 60 : 40, va = [], vb = []; for (let g = 0; g < N; g++) { const G = play({ n: 2, seed: 300 + g, seats: seats(g % 2 ? [b, a] : [a, b]) }); if (G.winner === g % 2) w++; va.push(G.P[g % 2].vp); vb.push(G.P[1 - g % 2].vp); }
    const nm = x => x.style === null ? 'plain' : x.style || x; [[a, va], [b, vb]].forEach(([x, v]) => { tot[nm(x)] = (tot[nm(x)] || []).concat(v); }); console.log(nm(a) + ' beats ' + nm(b) + ' in ' + Math.round(100 * w / N) + ' % of ' + N + ' games, ' + avg(va) + ' to ' + avg(vb)); });
  if (what === 'styles') Object.keys(tot).forEach(k => console.log(k + ' average ' + avg(tot[k])));
}
if (bad) { console.log('FAIL broken games ' + bad); process.exit(1); }
