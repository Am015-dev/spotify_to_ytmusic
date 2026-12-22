// Per-seat AI skill checks. Usage: node skill-test.js  (exit 1 on failure)
// 1) normal v normal without skill matches totals recorded before skills existed
// 2) sharp, quiet seat beats a noisy, loose one (ends clean, first seat wins >= 8 of 12)
// 3) style hab:2 gives a higher habitat average than hab:0.5 over 8 games
global.window = global; ['data', 'engine', 'cards', 'scenarios', 'ai'].forEach(f => require('./src/' + f + '.js'));
const W = window.WM, fails = [];
function play(opts, seed) {
  const G = W.newGame(Object.assign({ np: 2, seed: seed, cards: 'mix' }, opts)); let c = 0;
  while (!G.over && c++ < 900) W.apply(G, W.AI.choose(G));
  return { G: G, over: G.over };
}
// 1) baseline totals, recorded from the code before this change
const BASE = { 1000: [97, 82], 1001: [90, 101], 1002: [85, 77], 1003: [87, 100], 1004: [88, 90], 1005: [92, 82] };
for (const seed in BASE) {
  const r = play({ ai: ['normal', 'normal'] }, +seed);
  const t = r.G.res && [r.G.res[0].total, r.G.res[1].total];
  if (!r.over || t[0] !== BASE[seed][0] || t[1] !== BASE[seed][1]) fails.push('baseline seed ' + seed + ' got ' + JSON.stringify(t) + ' want ' + JSON.stringify(BASE[seed]));
}
// 2) sharp v loose
let wins = 0;
for (let g = 0; g < 12; g++) {
  const r = play({ skills: [{ noise: 0, sharp: true }, { noise: 3, tok: 0.3, pot: 0 }] }, 2000 + g);
  if (!r.over) fails.push('sharp game ' + g + ' did not end');
  if (W.check(r.G).length) fails.push('sharp game ' + g + ' check: ' + W.check(r.G).join(';'));
  if (r.G.winner === 0) wins++;
}
if (wins < 8) fails.push('sharp seat won ' + wins + ' of 12 (want >= 8)');
// 3) habitat style
function avgHab(hab) {
  let sum = 0;
  for (let g = 0; g < 8; g++) {
    const r = play({ skills: [{ style: { hab: hab } }, {}] }, 3000 + g);
    sum += r.G.res[0].habT;
  }
  return sum / 8;
}
const hi = avgHab(2), lo = avgHab(0.5);
if (!(hi > lo)) fails.push('hab 2 avg habT ' + hi + ' not above hab 0.5 ' + lo);
console.log(JSON.stringify({ sharpWins: wins + '/12', habT: { hab2: hi, hab05: lo } }));
if (fails.length) { console.log('FAIL\n' + fails.join('\n')); process.exit(1); }
console.log('PASS skill-test');
