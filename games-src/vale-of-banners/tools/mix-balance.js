// Win rates with every add-on on, as a new player meets them: node tools/mix-balance.js [case] [games=40]. Cases: 2 3 4 (each alone), solo, x10, x14, x9; none = all, side by side. Exit 1 when a game sticks.
const { VB } = require('../test/sim.js'), cp = require('child_process'), MIX = { x2: 1, x3: 1, x5: 1, x6: 1, x7: 1, x8: 1, x11: 1, x12: 1, x13: 1 }, [C, N0] = process.argv.slice(2), N = +N0 || 40;
if (!C) { let L = ['2', '3', '4', 'solo', 'x10', 'x14', 'x9'], bad = 0; const next = () => { const c = L.shift(); if (c) cp.spawn(process.execPath, [__filename, c, N], { stdio: 'inherit' }).on('exit', x => { bad |= x; next(); }); else if (!--next.n) process.exit(bad); }; next.n = 4; for (let i = 0; i < 4; i++) next(); }
else {
  const box = Object.assign({}, MIX), n = /^[234]$/.test(C) ? +C : C === 'x9' ? 4 : 1; if (n === 1 && C !== 'solo' || C === 'x9') box[C] = 1; if (C === 'x14') ['x6', 'x11', 'x13'].forEach(x => delete box[x]);   // as the set-up page offers him
  const run = (me, rival, extra) => { let w = 0, k0 = N; for (let g = 0; g < N; g++) {
    const seat = n > 1 ? g % n : 0, G = VB.newGame(Object.assign({ n, seed: 700 + g, box, map: 1, seats: Array.from({ length: n }, (_, i) => ({ human: false, ai: (C === 'x9' ? i % 2 === seat % 2 : i === seat) ? me : rival })) }, extra)); let k = 0;
    while (!G.over && k++ < 9000) { const s = VB.actor(G), m = VB.aiMove(G); if (!VB.performMove(G, m).ok) throw Error('illegal ' + JSON.stringify(m)); } if (!G.over) { console.log('STUCK ' + C + ' seed ' + (700 + g)); process.exitCode = 1; } w += C === 'x9' ? G.winner % 2 === seat % 2 : G.winner === seat; } return Math.round(100 * w / N) + ' %'; };
  const t = n === 1 ? { target: 30 } : {};
  if (n === 1) console.log(`${C}: random ${run('random', null, t)}, hint ${run('normal', null, t)}` + (C === 'x10' ? `, hint at 50 ${run('normal', null, { target: 50 })}, at 20 ${run('normal', null, { target: 20 })}` : '')); else console.log(`${C} players: random against Normal ${run('random', 'normal')}, hint against Normal ${run('normal', 'normal')}, hint against Gentle ${run('normal', 'gentle')}`);
}
