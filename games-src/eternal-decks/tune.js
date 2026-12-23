// Finds the teammates' habits for a later chapter (bot.js TUNE) by self-play without look-ahead: node tune.js F 2 [generations] [games per try] [first weights as JSON file]
// Prints the changed weights as JSON; progress goes to stderr. Always measure the result with look-ahead afterwards (rules-test.js).
const { Worker, isMainThread, parentPort } = require('worker_threads'), fs = require('fs'), B = require('./src/bot.js'), ED = require('./src/engine.js');
// SNAPS=file (one saved position per line): tunes only the end game from those positions, all hidden cards shuffled anew each time
const snaps = process.env.SNAPS ? fs.readFileSync(process.env.SNAPS, 'utf8').trim().split('\n') : null;
function late(s) {
  const G = JSON.parse(snaps[(s / 13 | 0) % snaps.length]); let r = s * 7 + 1; const rnd = () => (r = r * 16807 % 2147483647) / 2147483647, all = [].concat(...G.seats.map(S => S.deck)); all.sort(() => rnd() - 0.5); G.seats.forEach(S => { S.deck = all.splice(0, S.deck.length); }); G.seed = r;
  for (let t = 0; !G.over && t < 900; t++) { const s0 = G.cur; ED.play(G, B.best(G, rnd)); B.signal(G, s0); } return G;
}
if (!isMainThread) parentPort.on('message', ({ i, W, st, np, seeds }) => {
  let win = 0, fit = 0; B.TUNE[st + np + (snaps ? 'z' : '')] = W;
  for (const s of seeds) { const G = snaps ? late(s) : B.playGame({ seed: s, players: np, rseed: s + 4, policy: 'bot', stage: st }); if (G.over === 'win') { win++; fit += 10; } fit += B.progress(G) + G.turn / 200; }
  parentPort.postMessage({ i, win: win / seeds.length, fit: fit / seeds.length });
});
else (async () => {
  const [, , st, npS, gens = '30', games = '160', from] = process.argv, np = +npS, K = Object.keys(B.W0), pop = 32, top = 8;
  let R = 99; const rnd = () => (R = R * 16807 % 2147483647) / 2147483647, gauss = () => Math.sqrt(-2 * Math.log(rnd())) * Math.cos(6.2831853 * rnd());
  let mean = Object.assign({}, B.W0, B.TUNE[st + np], B.TUNE[st + np + (snaps ? 'z' : '')], from ? JSON.parse(fs.readFileSync(from)) : {}), sd = {}; for (const k of K) sd[k] = Math.max(2, Math.abs(mean[k]) * 0.4) * (['hm', 'gd', 'ghm', 'task', 'dmg'].includes(k) ? 0.3 : 1);
  const ws = [0, 1, 2, 3].map(() => new Worker(__filename));
  const run = (Ws, seeds) => new Promise(ok => { const out = []; let next = 0, done = 0; const give = w => { if (next < Ws.length) { w.postMessage({ i: next, W: Ws[next], st, np, seeds }); next++; } }; ws.forEach(w => { w.removeAllListeners('message'); w.on('message', r => { out[r.i] = r; if (++done === Ws.length) ok(out); else give(w); }); give(w); }); });
  const seedsOf = (g, n) => Array.from({ length: n }, (_, i) => 100003 + g * 7919 + i * 13);
  const base = (await run([mean], seedsOf(999, 1200)))[0]; process.stderr.write(st + np + ' start win ' + base.win.toFixed(3) + ' fit ' + base.fit.toFixed(2) + '\n');
  for (let g = 0; g < +gens; g++) {
    const P = [mean]; while (P.length < pop) { const W = {}; for (const k of K) W[k] = mean[k] + sd[k] * gauss(); P.push(W); }
    const r = await run(P, seedsOf(g, +games)), best = r.map((x, i) => i).sort((a, b) => r[b].fit - r[a].fit).slice(0, top), wt = best.map((_, i) => Math.log(top + 0.5) - Math.log(i + 1)), sum = wt.reduce((a, b) => a + b), m2 = {};
    for (const k of K) { m2[k] = best.reduce((a, i, q) => a + P[i][k] * wt[q], 0) / sum; const v = Math.sqrt(best.reduce((a, i, q) => a + (P[i][k] - mean[k]) ** 2 * wt[q], 0) / sum); sd[k] = 0.75 * sd[k] + 0.25 * v; }
    mean = m2; if (g % 10 === 9) fs.writeFileSync(__dirname + '/tune-' + st + np + (snaps ? 'z' : '') + '.json', JSON.stringify(mean)); if (g % 10 === 9) process.stderr.write(st + np + ' gen ' + (g + 1) + ' win ' + r[best[0]].win.toFixed(2) + ' fit ' + r[best[0]].fit.toFixed(2) + '\n');
  }
  const out = {}; for (const k of K) out[k] = +mean[k].toFixed(1); const end = (await run([out], seedsOf(999, 1200)))[0]; process.stderr.write(st + np + ' end win ' + end.win.toFixed(3) + ' fit ' + end.fit.toFixed(2) + '\n');
  console.log(JSON.stringify(out)); process.exit(0);
})();
