// Rival-level tuner: tune.js picks the turn limit; this also tries the rival at easy / normal / hard and keeps the level+limit with the lowest gate penalty.
// node tools/tune-lv.js run lv=easy ids=c01,c02 n=10 shard=0/4 > a.json | node tools/tune-lv.js merge easy.json normal.json hard.json [apply]
const fs = require('fs'), path = require('path'), vm = require('vm'), root = path.join(__dirname, '..');
const A = {}; process.argv.slice(2).forEach(a => { const [k, v] = a.split('='); A[k] = v == null ? true : v; });
const FILE = path.join(root, 'campaign.json'), BOTS = ['competent', 'lit', 'random'], T = { random: 0.05, lit: 0.15, lo: 0.40, hi: 0.70 };
if (process.argv[2] === 'run') {
  const B = require(path.join(root, 'bench.js')), n = +(A.n || 10), cap = 4, ids = A.ids.split(','), [sh, shs] = (A.shard || '0/1').split('/').map(Number), out = {};
  B.DATA.chapters.filter(c => ids.includes(c.id)).forEach((c, i) => {
    if (i % shs !== sh) return; const r = { cap, lv: A.lv };
    BOTS.forEach(b => { r[b] = []; for (let g = 0; g < n; g++) { const x = B.play(c, 1000 + g, b, A.lv, cap); r[b].push({ wt: x.wt, lt: x.lt }); } });
    out[c.id] = r; process.stderr.write(c.id + ' ' + A.lv + '\n');
  });
  process.stdout.write(JSON.stringify(out));
} else {
  global.window = undefined;
  ['names.js', 'map.js', 'data.js', 'cards.js', 'boxes.js', 'engine.js', 'combat.js', 'effects.js', 'party.js', 'keepers.js', 'peoples.js', 'small.js', 'gov.js', 'siege.js', 'ai.js', 'campaign.js', 'arc.js'].forEach(f => vm.runInThisContext(fs.readFileSync(path.join(root, 'src', f), 'utf8'), { filename: f }));
  const D = JSON.parse(fs.readFileSync(FILE, 'utf8')), files = process.argv.slice(3).filter(f => f.endsWith('.json')), all = {};
  files.forEach(f => { const j = JSON.parse(fs.readFileSync(f, 'utf8')); Object.keys(j).forEach(id => { (all[id] = all[id] || []).push(j[id]); }); });
  D.chapters.forEach(c => {
    if (!all[c.id]) return; const hold = CAMPX.isHold(c.goal) && !(c.arc && c.arc.paths), lim0 = c.setup.lim; let best = null;
    all[c.id].forEach(res => { for (let L = Math.max(2, lim0 - 4); L <= lim0 + 4; L++) {
      const r = {}; BOTS.forEach(b => { r[b] = res[b].filter(x => hold ? !(x.lt != null && x.lt <= L) : (x.wt != null && x.wt <= L)).length / res[b].length; });
      const pen = Math.max(0, r.random - T.random) * 3 + Math.max(0, r.lit - T.lit + 0.001) * 2 + Math.max(0, T.lo - r.competent) + Math.max(0, r.competent - T.hi);
      const s = pen + Math.abs(r.competent - 0.55) * 0.3 + Math.abs(L - lim0) * 0.005 + (res.lv === c.opponent.aiLevel ? 0 : 0.01);
      if (!best || s < best.s) best = { s, pen, L, lv: res.lv, r, n: res.competent.length }; } });
    console.log(c.id, c.opponent.aiLevel, lim0, '->', best.lv, best.L, 'pen', best.pen.toFixed(2), JSON.stringify(best.r));
    if (A.apply) { c.setup.lim = best.L; c.opponent.aiLevel = best.lv;
      c.goal.text = /one way/.test(c.goal.text) ? CAMPX.limText(c.goal.text, best.L) : CAMPX.goalText(c.goal, best.L, c.setup.side);
      c.bal = Object.assign({}, c.bal || {}, { ch: { L: best.L, n: best.n, comp: +best.r.competent.toFixed(2), lit: +best.r.lit.toFixed(2), rnd: +best.r.random.toFixed(2) } }); }
  });
  if (A.apply) fs.writeFileSync(FILE, JSON.stringify(D, null, 1) + '\n');
}
