// Does a box make one plan much better? A house player against a card player, seats swapped every game; random play against Normal; a player who follows every hint against Normal (first seat, then second).
// node tools/plans.js [games per line]   one line per box, on all cores
const D = global.VTD = require('../src/data.js'), VT = require('../src/engine.js'), VAI = require('../src/ai.js'), play = require('./gauntlet.js');
const SETS = { plain: {}, salt: { salt: 1 }, forum: { forum: 1 }, forum8: { forum8: 1 }, venus: { venus: 1 }, fish: { fish: 1 }, hill: { hill: 1 }, early: { early: 1 }, rich: { rich: 1 }, 'all on': { salt: 1, forum: 1, forum8: 1, venus: 1, fish: 1, early: 1, rich: 1 } };
D.mapsFor(2).filter(m => m !== 'small').forEach(m => { SETS['map ' + m] = { map: m }; });
const N = +process.argv[2] || 20, name = process.argv[3];
if (!name) { const { spawnSync, spawn } = require('child_process'), q = Object.keys(SETS); const next = () => { const s = q.shift(); if (s) spawn(process.execPath, [__filename, N, s], { stdio: 'inherit' }).on('close', next); }; require('os').cpus().forEach(next); }
else {
  const o = SETS[name], base = VAI.value; let gap = 0, rw = 0, hw = 0, bad = 0;
  for (let g = 0; g < N; g++) {
    const h = g % 2; VAI.value = (G, pi, lvl) => base(G, pi, lvl) + (pi === h ? G.pl[pi].houses.length : G.pl[pi].hand.length + G.pl[pi].disc.length) * 4;
    let r = play(Object.assign({ seed: 5000 + g, np: 2, first: 0, lv: ['normal', 'normal'] }, o)); if (r.err) bad++; else gap += r.pts[h] - r.pts[1 - h];
    VAI.value = base; r = play(Object.assign({ seed: 6000 + g, np: 2, first: 0, lv: h ? ['normal', 'random'] : ['random', 'normal'] }, o)); if (r.err && !/did not end/.test(r.err)) bad++; if (r.win === h) rw++;
    r = play(Object.assign({ seed: 7000 + g, np: 2, first: h, lv: ['normal', 'normal'] }, o)); if (r.err) bad++; if (r.win === 0) hw++;
  }
  console.log(name.padEnd(14), 'houses minus cards', (gap / N).toFixed(1).padStart(6), ' random wins', rw + '/' + N, ' hints win', hw + '/' + N, bad ? ' BROKEN ' + bad : '');
}
