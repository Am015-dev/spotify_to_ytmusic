// Whole games by the computer: node sim.js [games=120]. Four processes. Checks after every shot that nothing is lost and nothing overlaps; prints the numbers of gate B.
// node sim.js ladder: match rules, 200 games each step: is every level a fair step above the one below it?
const E = require('./engine.js'), A = require('./ai.js');
const N0 = process.argv[2], N = +N0 || 120, P = process.argv[3];
const LIB = { random: (G, r) => E.randomShot(G, r), middle: (G, r) => { for (let i = 0; i < 50; i++) { const s = { a: r() * 90 - 45, dir: r() * 10 - 5, v: 300 + r() * 2700 }; if (!E.check(G, s)) return s; } return E.randomShot(G, r); } };
for (const l of ['easy', 'fair', 'normal', 'hard']) LIB[l] = G => { const m = A.move(G, l); m.shot.plan = m.meant.plan; return m.shot; };
// [name, side 0, side 1, options, share of N]
const JOBS = [['easy : easy', 'easy', 'easy', {}, .15], ['normal : normal', 'normal', 'normal', {}, .2], ['hard : hard', 'hard', 'hard', {}, .1], ['pairs, normal', 'normal', 'normal', { players: 4 }, .15], ['match rules, normal', 'normal', 'normal', { rules: 'tour' }, .15], ['match rules, pairs', 'normal', 'normal', { rules: 'tour', players: 4 }, .1], ['race to 9, easy', 'easy', 'easy', { rules: 'race' }, .1], ['youth, easy', 'easy', 'easy', { rules: 'youth' }, .05],
  ['random : easy', 'random', 'easy', {}, .5], ['random : normal', 'random', 'normal', {}, .5], ['middle : easy', 'middle', 'easy', {}, .5], ['middle : normal', 'middle', 'normal', {}, .5], ['normal : easy', 'normal', 'easy', {}, .25], ['hard : normal', 'hard', 'normal', {}, .25], ['random : easy, match rules', 'random', 'easy', { rules: 'tour' }, .5], ['random : normal, match rules', 'random', 'normal', { rules: 'tour' }, .5]];
if (N0 === 'ladder') {
  const cp = require('child_process'), pairs = [['fair', 'easy'], ['normal', 'fair'], ['hard', 'normal']], n = 200;
  if (P == null) { const sum = {}; let left = 4; for (let p = 0; p < 4; p++) cp.execFile('node', [__filename, 'ladder', p], (e, so) => { for (const [k, w] of JSON.parse(so)) sum[k] = (sum[k] || 0) + w; if (!--left) for (const k in sum) console.log(k + ': ' + sum[k] + ' of ' + n); }); }
  else console.log(JSON.stringify(pairs.map(([a, b]) => { let w = 0; for (let g = +P; g < n; g += 4) { let G = E.newGame({ seed: 900 + g, lead: (g >> 1) % 2, rules: 'tour' }); while (!G.over) G = E.play(G, A.move(G, (G.seats[G.turn].side + g) % 2 ? b : a).shot).G; if ((G.winner + g) % 2 === 0) w++; } return [a + ' beats ' + b, w]; })));
} else {
const blank = () => ({ n: 0, w0: 0, first: 0, rounds: 0, shots: 0, long: 0, tw: [0, 0], sh: [0, 0], foul: [0, 0], open: [0, 0], openIn: [0, 0], cnt: [0, 0], ms: [0, 0], plans: {} });
if (P == null) {
  const cp = require('child_process'), all = {}, t0 = Date.now(); let bad = [], left = 4;
  for (let p = 0; p < 4; p++) cp.execFile('node', [__filename, N, p], { maxBuffer: 1e8 }, (e, so, se) => {
    let o; try { o = JSON.parse(so); } catch (x) { o = { st: {}, bad: ['process ' + p + ': ' + String(se).slice(0, 400)] }; }
    bad = bad.concat(o.bad); for (const k in o.st) { const x = all[k] = all[k] || blank(), y = o.st[k]; for (const f in y) if (f === 'long') x.long = Math.max(x.long, y.long); else if (f === 'plans') for (const q in y.plans) x.plans[q] = (x.plans[q] || 0) + y.plans[q]; else if (Array.isArray(y[f])) x[f] = x[f].map((v, i) => v + y[f][i]); else x[f] += y[f]; }
    if (--left) return; const pc = (a, b) => b ? Math.round(100 * a / b) + '%' : '-', two = f => [0, 1].map(f).join(' / ');
    console.log('| Table | games | first side wins | leader wins the round | rounds, shots (longest) | open 20s made | 20s a round | shots that break a rule | points a round | ms a shot |\n|---|---|---|---|---|---|---|---|---|---|');
    for (const [k] of JOBS) { const x = all[k]; if (x) console.log(`| ${k} | ${x.n} | ${pc(x.w0, x.n)} | ${pc(x.first, x.rounds)} | ${(x.rounds / x.n).toFixed(1)}, ${Math.round(x.shots / x.n)} (${x.long}) | ${two(i => pc(x.openIn[i], x.open[i]))} | ${two(i => (x.tw[i] / x.rounds).toFixed(1))} | ${two(i => pc(x.foul[i], x.sh[i]))} | ${two(i => Math.round(x.cnt[i] / x.rounds))} | ${two(i => Math.round(x.ms[i] / x.sh[i]))} |`); }
    const pl = {}; for (const k in all) for (const q in all[k].plans) pl[q] = (pl[q] || 0) + all[k].plans[q]; console.log('plans: ' + JSON.stringify(pl));
    const n = Object.values(all).reduce((s, x) => s + x.n, 0); console.log((bad.length ? 'SIM FAIL ' + bad.length + '\n' + bad.slice(0, 8).join('\n') : `SIM PASS: ${n} whole games, no error, no endless game`) + `, ${Math.round((Date.now() - t0) / 1000)} s`); process.exit(bad.length ? 1 : 0);
  });
} else {
  const st = {}, bad = [];
  JOBS.forEach(([k, a, b, o, share], j) => { const x = st[k] = blank(), games = Math.max(4, Math.round(N * share));
    for (let g = +P; g < games; g += 4) try {
      let G = E.newGame(Object.assign({ seed: 1000 * j + g, lead: g % 2 }, o)), n = 0; const r = E.rng(77 + 1000 * j + g);
      while (!G.over) {
        if (++n > 3000) throw new Error('endless'); const s = G.seats[G.turn].side, t = Date.now(), shot = LIB[s ? b : a](G, r); x.ms[s] += Date.now() - t;
        const empty = !G.discs.length, R = E.play(G, shot); G = R.G; x.sh[s]++; if (shot.plan) x.plans[shot.plan] = (x.plans[shot.plan] || 0) + 1;
        if (R.events.some(e => e.type === 'foul')) x.foul[s]++; if (empty) { x.open[s]++; if (R.events.some(e => e.type === 'twenty')) x.openIn[s]++; }
        const inv = E.invariants(G); if (inv.length) throw new Error(inv.join('; '));
      }
      for (const h of G.history) { x.rounds++; for (const i of [0, 1]) { x.tw[i] += h.twenties[i]; x.cnt[i] += h.count[i]; } if (h.won[G.seats[h.lead].side] > h.won[1 - G.seats[h.lead].side]) x.first++; }
      x.n++; x.shots += n; x.long = Math.max(x.long, n); if (G.winner === 0) x.w0++;
    } catch (e) { bad.push(k + ' game ' + g + ': ' + e.stack.split('\n').slice(0, 2).join(' ')); } });
  console.log(JSON.stringify({ st, bad }));
}
}
