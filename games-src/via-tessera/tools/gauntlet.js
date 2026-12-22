// Computer against computer, invariants after every move. node tools/gauntlet.js '<json list of game options>'  prints one JSON line.
// each entry: {seed, np, map, lv:[levels], ...options for newGame}; lv may hold 'random'. rules-test.js runs several of these at once.
global.VTD = require('../src/data.js');
const VT = require('../src/engine.js'), VAI = require('../src/ai.js');
function play(o) {
  const G = VT.newGame(Object.assign({}, o, { ai: o.lv })), used = {}; let n = 0, err = null, r = o.seed * 7919 + 1;
  const rnd = k => { r = (r * 48271) % 2147483647; return r % k; };
  try {
    while (G.phase === 'play' && n++ < 12000) {
      const s = VT.sideToAct(G), lv = o.lv[s]; let m;
      if (lv === 'random') { const ms = VT.validMoves(G); m = ms[rnd(ms.length)]; } else m = VAI.choose(G, lv);
      used[m.t] = (used[m.t] || 0) + 1; VT.performMove(G, m);
      const e = VT.checkInvariants(G); if (e.length) { err = e.join('; ') + ' after ' + JSON.stringify(m); break; }
    }
    if (!err && G.phase !== 'end') err = 'did not end';
  } catch (e) { err = String(e.stack).split('\n').slice(0, 4).join(' | '); }
  return { o, err, win: err ? -1 : VT.winner(G), turns: G.turn / G.np, pts: G.pl.map((p, i) => VT.score(G, i).total), used };
}
module.exports = play;
// run a list on all cores; resolves to the results in order
module.exports.all = function (list) {
  const { spawn } = require('child_process'), k = Math.min(list.length, require('os').cpus().length), out = [];
  return Promise.all(Array.from({ length: k }, (_, w) => new Promise((res, rej) => {
    const idx = list.map((_, i) => i).filter(i => i % k === w), c = spawn(process.execPath, [__filename, JSON.stringify(idx.map(i => list[i]))]); let s = '';
    c.stdout.on('data', d => s += d); c.stderr.pipe(process.stderr); c.on('close', () => { try { JSON.parse(s).forEach((r, j) => { out[idx[j]] = r; }); res(); } catch (e) { rej(e); } });
  }))).then(() => out);
};
if (require.main === module) console.log(JSON.stringify(JSON.parse(process.argv[2]).map(play)));
