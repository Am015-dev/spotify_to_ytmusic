// Campaign balance sim: per chapter, AI vs AI (player side 'normal', rival at the chapter's level), turn limit lifted to `cap`
// so one batch gives the win rate for every possible limit. node camp-sim.js [games=20] [cap=18] [ids=all|c01,c02] [shard=0] [shards=1] > out.json
// args 7: seed offset (games off..off+N-1); LIMCAP=1 stops each game at the chapter's own limit.
// Engine runs in this context (vm.runInThisContext): ~3x faster than load.js's sandbox.
const fs = require('fs'), path = require('path'), vm = require('vm');
['names.js', 'map.js', 'data.js', 'cards.js', 'boxes.js', 'engine.js', 'combat.js', 'effects.js', 'party.js', 'keepers.js', 'peoples.js', 'small.js', 'gov.js', 'siege.js', 'ai.js', 'campaign.js', 'arc.js'].forEach(f => vm.runInThisContext(fs.readFileSync(path.join(__dirname, 'src', f), 'utf8'), { filename: f }));
const DATA = JSON.parse(fs.readFileSync(path.join(__dirname, 'campaign.json'), 'utf8'));
function simChapter(c, N, cap, opt) {
  opt = opt || {};
  const out = [];
  const off = opt.off || 0;
  for (let g = off; g < off + N; g++) {
    const flags = {}; (c.ifs || []).forEach(f => { flags[f.f] = (g % 2) ? 'b' : 'a'; });
    const cc = JSON.parse(JSON.stringify(c)); cc.setup.lim = opt.lim || 99;
    const feats = CAMPX.featsUpTo(DATA, c.id);
    let bad = null;
    const G = newGame({ seed: 4242 + g * 7919 + c.id.charCodeAt(2) * 31, deal: G => CAMPX.deal(G, cc, flags, null, feats) });
    const inv0 = checkInvariants(G); if (inv0.length) bad = 'deal: ' + inv0.join('; ');
    AI.s = 99 + g * 13;
    const me = c.setup.side, pm = [0], pd = [0]; let k = 0;
    while (!G.win && !bad && k < 9000 && G.turn <= cap) {
      if (ARC.due(G)) ARC.choose(G, (g >> 1) % 2 ? 'b' : 'a');   // the mid-chapter event card: both choices get played
      const s = sideToAct(G), real = s === me && validMoves(G).length > 1, m = AI.move(G, s === me ? 'normal' : c.opponent.aiLevel);
      if (!m) { bad = 'no move'; break; }
      try { performMove(G, m); } catch (e) { bad = 'throw ' + e.message; break; }
      G.ev = []; k++;
      if (s === me) pm[G.turn] = (pm[G.turn] || 0) + 1;
      if (real) pd[G.turn] = (pd[G.turn] || 0) + 1;
      if (opt.inv) { const iv = checkInvariants(G); if (iv.length) { bad = 'inv ' + iv[0]; break; } }
    }
    for (let t = 1; t < pm.length; t++) { pm[t] = (pm[t] || 0) + (pm[t - 1] || 0); pd[t] = (pd[t] || 0) + (pd[t - 1] || 0); }
    const won = G.win && G.win.side === me, lost = G.win && G.win.side !== me;
    out.push({ seed: g, wt: won ? G.turn : null, lt: lost ? G.turn : null, why: G.win ? G.win.why : 'cap', pm, pd, end: G.turn, bad });
  }
  return out;
}
// win rate at limit L from a capped batch
function rateAt(c, res, L) {
  const hold = CAMPX.isHold(c.goal);
  const w = res.filter(r => hold ? !(r.lt != null && r.lt <= L) : (r.wt != null && r.wt <= L)).length;
  return w / res.length;
}
// player decisions per attempt at limit L (a game stops at its win/loss turn or at L)
// key 'pm' = every player move, 'pd' = real decisions (more than one legal move; the page auto-plays the rest)
function movesAt(res, L, key) { key = key || 'pm'; const rs = res.filter(r => r[key]); return rs.reduce((a, r) => { const t = Math.min(L, r.wt || r.lt || L, r[key].length - 1); return a + (r[key][t] || 0); }, 0) / Math.max(1, rs.length); }
module.exports = { simChapter, rateAt, movesAt, DATA };
if (require.main === module) {
  const N = +(process.argv[2] || 20), cap = +(process.argv[3] || 18), ids = process.argv[4] && process.argv[4] !== 'all' ? process.argv[4].split(',') : null;
  const shard = +(process.argv[5] || 0), shards = +(process.argv[6] || 1), off = +(process.argv[7] || 0), limCap = !!process.env.LIMCAP;
  const res = {};
  DATA.chapters.filter(c => !ids || ids.includes(c.id)).forEach((c, i) => { if (i % shards !== shard) return; const t0 = Date.now(); res[c.id] = simChapter(c, N, limCap ? Math.min(cap, c.setup.lim) : cap, { off }); process.stderr.write(c.id + ' ' + ((Date.now() - t0) / 1000).toFixed(0) + 's\n'); });
  process.stdout.write(JSON.stringify(res));
}
