// Goal/start tuner: tries small goal-number and rival-start edits on one chapter (rival level fixed) and prints the gate result per variant.
// node tools/tune-goal.js shard=0/4 [n=10]   (variants listed below; each prints id, edit, best limit, penalty, rates)
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
const A = {}; process.argv.slice(2).forEach(a => { const [k, v] = a.split('='); A[k] = v; });
const B = require(path.join(root, 'bench.js')), n = +(A.n || 10), [sh, shs] = (A.shard || '0/1').split('/').map(Number), BOTS = ['competent', 'lit', 'random'];
const V = [['c01', 'goal.n', [6, 5, 4]], ['c02', 'ops.1.3', [2, 3]], ['c07', 'goal.n', [1]], ['c11', 'goal.w', [3, 2]], ['c51', 'ops.2.3', [2, 1]], ['c20', 'goal.env', [3]],
  ['c35', 'ops.4.3', [3, 2]], ['c44', 'goal.gar', [4, 5]], ['c19', 'goal.gar', [6, 7]], ['c59', 'goal.gar', [4, 5]], ['c55', 'goal.gar', [2]]];
function set(o, p, v) { const k = p.split('.'); for (let i = 0; i < k.length - 1; i++) o = o[k[i]]; o[k[k.length - 1]] = v; }
let i = 0;
V.forEach(([id, p, vals]) => vals.forEach(v => {
  if ((i++) % shs !== sh) return; const c = JSON.parse(JSON.stringify(B.DATA.chapters.find(x => x.id === id))); set(c, p, v);
  const hold = require(path.join(root, 'src', 'campaign.js')) && 0; const r = { cap: 4 };
  BOTS.forEach(b => { r[b] = []; for (let g = 0; g < n; g++) { const x = B.play(c, 1000 + g, b, null, 4); r[b].push({ wt: x.wt, lt: x.lt }); } });
  const isHold = ['hold', 'safe', 'clear'].includes(c.goal.k) && !(c.arc && c.arc.paths); let best = null;
  for (let L = Math.max(2, c.setup.lim - 4); L <= c.setup.lim + 4; L++) {
    const q = {}; BOTS.forEach(b => { q[b] = r[b].filter(x => isHold ? !(x.lt != null && x.lt <= L) : (x.wt != null && x.wt <= L)).length / n; });
    const pen = Math.max(0, q.random - 0.05) * 3 + Math.max(0, q.lit - 0.149) * 2 + Math.max(0, 0.4 - q.competent) + Math.max(0, q.competent - 0.7), s = pen + Math.abs(q.competent - 0.55) * 0.3 + Math.abs(L - c.setup.lim) * 0.005;
    if (!best || s < best.s) best = { s, pen, L, q };
  }
  console.log(id, p, '=', v, 'L', best.L, 'pen', best.pen.toFixed(2), JSON.stringify(best.q));
}));
