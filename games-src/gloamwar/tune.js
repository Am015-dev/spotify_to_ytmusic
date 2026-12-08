// Challenge tuner: per chapter, plays competent / lit / random with the turn limit lifted by CAP, then picks the limit L whose win rates sit
// inside the targets for the chapter's act (CHALLENGE targets; starters gentler). node tune.js n=10 cap=4 ids=all shard=0/4 > part.json
// node tune.js merge a.json b.json ... [apply]  -> prints the picks; apply writes setup.lim, the goal text and bal.ch into campaign.json
const fs = require('fs'), path = require('path');
const A = {}; process.argv.slice(2).forEach(a => { const [k, v] = a.split('='); A[k] = v == null ? true : v; });
const FILE = path.join(__dirname, 'campaign.json');
const BOTS = ['competent', 'lit', 'random'];
function target(c, idx) {
  if (idx < 3) return { random: 0.15, lit: 0.6, lo: 0.5, hi: 0.95 };
  return c.act === 1 ? { random: 0.10, lit: 0.40, lo: 0.55, hi: 0.85 } : c.act === 2 ? { random: 0.03, lit: 0.20, lo: 0.40, hi: 0.70 } : { random: 0.0, lit: 0.05, lo: 0.25, hi: 0.50 };
}
function rateAt(hold, rs, L) { return rs.filter(r => hold ? !(r.lt != null && r.lt <= L) && (r.lt != null || r.wt != null || true) : (r.wt != null && r.wt <= L)).length / rs.length; }
function pickL(c, idx, res, X) {
  const hold = X.isHold(c.goal) && !(c.arc && c.arc.paths), t = target(c, idx), lim = c.setup.lim, cap = res.cap;   // three-path chapters are won only when a path completes
  let best = null;
  for (let L = Math.max(2, lim - cap); L <= lim + cap; L++) {
    const r = {}; BOTS.forEach(b => { r[b] = rateAt(hold, res[b], L); });
    const pen = Math.max(0, r.random - t.random) * 3 + Math.max(0, r.lit - t.lit) * 2 + Math.max(0, t.lo - r.competent) + Math.max(0, r.competent - t.hi);
    const mid = Math.abs(r.competent - (t.lo + t.hi) / 2) * 0.1 + Math.abs(L - lim) * 0.005;
    if (!best || pen + mid < best.s) best = { L, s: pen + mid, pen, r };
  }
  return best;
}
if (A.merge) {
  global.window = undefined;
  const vm = require('vm'); ['names.js', 'map.js', 'data.js', 'cards.js', 'engine.js', 'combat.js', 'effects.js', 'ai.js', 'campaign.js', 'arc.js'].forEach(f => vm.runInThisContext(fs.readFileSync(path.join(__dirname, 'src', f), 'utf8'), { filename: f }));
  const D = JSON.parse(fs.readFileSync(FILE, 'utf8')), all = {};
  process.argv.slice(3).filter(f => f.endsWith('.json')).forEach(f => Object.assign(all, JSON.parse(fs.readFileSync(f, 'utf8'))));
  D.chapters.forEach((c, idx) => {
    const res = all[c.id]; if (!res) return; const p = pickL(c, idx, res, CAMPX);
    console.log(c.id, 'act' + c.act, c.goal.k, 'lim', c.setup.lim, '->', p.L, 'pen', p.pen.toFixed(2), JSON.stringify(p.r));
    if (A.apply) { c.setup.lim = p.L; c.goal.text = /one way/.test(c.goal.text) ? CAMPX.limText(c.goal.text, p.L) : CAMPX.goalText(c.goal, p.L, c.setup.side); c.bal = Object.assign({}, c.bal || {}, { ch: { L: p.L, n: res.competent.length, comp: +p.r.competent.toFixed(2), lit: +p.r.lit.toFixed(2), rnd: +p.r.random.toFixed(2) } }); }
  });
  if (A.apply) fs.writeFileSync(FILE, JSON.stringify(D, null, 1) + '\n');
} else {
  const B = require('./bench.js'), n = +(A.n || 10), cap = +(A.cap || 4), ids = A.ids && A.ids !== 'all' ? A.ids.split(',') : null;
  const [sh, shs] = (A.shard || '0/1').split('/').map(Number), out = {};
  B.DATA.chapters.filter(c => !ids || ids.includes(c.id)).forEach((c, i) => {
    if (i % shs !== sh) return; const t0 = Date.now(), r = { cap };
    BOTS.forEach(b => { r[b] = []; for (let g = 0; g < n; g++) { const x = B.play(c, 1000 + g, b, null, cap); r[b].push({ wt: x.wt, lt: x.lt }); } });
    out[c.id] = r; process.stderr.write(c.id + ' ' + ((Date.now() - t0) / 1000).toFixed(0) + 's\n');
  });
  process.stdout.write(JSON.stringify(out));
}
