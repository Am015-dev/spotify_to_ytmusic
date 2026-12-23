// Win rates with the small ribbon (x2) and the paper rival (x3). node sim/extras.sim.js [games per row, default 100]; four processes side by side.
const cp = require('child_process'), L = require('./lib.js');
const N = +process.argv[2] || 100, LV = [1, 2, 3, 4, 5];
const rows = [];
for (const deck of ['plain', 'plan']) for (const lvl of LV) for (const me of ['random', 'easy', 'normal', 'hard']) rows.push({ me, solo: { lvl, deck }, five: false });
for (const lvl of [1, 3, 5]) for (const me of ['random', 'hard']) rows.push({ me, solo: { lvl, deck: 'plain' }, five: true });
for (const five of [false, true]) for (const [me, him] of [['random', 'easy'], ['random', 'normal'], ['hard', 'normal'], ['hard', 'hard']]) rows.push({ me, him, five });
function randomMove(G, rnd) { const m = L.swMoves(G), q = m[Math.floor(rnd() * m.length)]; if (q.t !== 'buy') return q; const p = L.swPlacements(G.board[L.swWho(G)], L.PATCHES[q.pid]), z = p[Math.floor(rnd() * p.length)]; return { t: 'buy', k: q.k, o: z[0], x: z[1], y: z[2] }; }
function run(r) {
  let w = 0, a = 0, b = 0, f = [0, 0], fw = 0, tile = 0, cards = 0;
  for (let i = 0; i < N; i++) {
    const G = L.swNew({ seed: 5000 + i, first: r.solo ? 0 : i % 2, five: r.five, solo: r.solo }), rnd = L.swRng(900 + i); let n = 0;
    while (!G.over) { if (++n > 400) throw new Error('stuck'); const s = L.swWho(G), m = s === 0 && r.me === 'random' ? randomMove(G, rnd) : L.aiMove(G, s ? r.him || 'auto' : r.me, rnd); if (m.t === 'auto') cards++; const x = L.swApply(G, m); if (!x.ok) throw new Error(x.why + JSON.stringify(m)); const e = L.swCheck(G); if (e) throw new Error(e); }
    const win = L.swWinner(G); w += win === 0; a += L.swScore(G, 0).total; b += L.swScore(G, 1).total; if (G.five != null) { f[G.five]++; fw += win === G.five; } tile += G.bonus === 1;
  }
  return `${r.solo ? 'paper ' + r.solo.deck + ' level ' + r.solo.lvl : 'against ' + r.him}${r.five ? ' + ribbon' : ''} | ${r.me} | ${Math.round(100 * w / N)}% | ${(a / N).toFixed(1)} : ${(b / N).toFixed(1)} | rival has 7x7 ${Math.round(100 * tile / N)}%` + (r.solo ? ` | cards ${(cards / N).toFixed(1)}` : '') + (r.five ? ` | ribbon mine ${f[0]} his ${f[1]}, holder wins ${f[0] + f[1] ? Math.round(100 * fw / (f[0] + f[1])) : 0}%` : '');
}
if (process.argv[3]) { const k = +process.argv[3] - 1; rows.forEach((r, i) => { if (i % 4 === k) console.log(i + '\t' + run(r)); }); }
else { const out = []; let left = 4; for (let k = 1; k <= 4; k++) cp.execFile(process.execPath, [__filename, String(N), String(k)], (e, o, er) => { if (e) { console.error(er); process.exitCode = 1; } out.push(...o.trim().split('\n')); if (!--left) console.log(`game | me | I win | points | ... (${N} games a row)\n` + out.sort((x, y) => parseInt(x) - parseInt(y)).map(x => x.split('\t')[1]).join('\n')); }); }
