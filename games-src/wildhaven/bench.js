// Challenge bench: per scenario, a player bot (seat 0) vs the scenario's rival(s), stopped at the goal or the round limit.
// Bots: random (uniform over the unlocked legal moves), lit (the suggested starting hand, then the first lit option the page shows),
// competent (AI 'normal'), expert (AI 'hard'). lv=easy|normal|hard re-levels the rivals (default: the scenario's own).
//   node bench.js bot=random n=20 ids=all|s04,s09 lv= off=0 shard=0/1   -> JSON on stdout
const WH = require('./src/engine.js'), AI = require('./src/ai.js'), SC = require('./src/scenarios.js');
const A = {}; process.argv.slice(2).forEach(a => { const [k, v] = a.split('='); A[k] = v; });
const origLegal = WH.legal; const legal0 = G => SC.filter(G, origLegal(G));
let R = 777; const rnd = () => { R = (R * 1103515245 + 12345) & 0x7fffffff; return R / 0x7fffffff; };
const pick = a => a[Math.floor(rnd() * a.length)];
function withLegal(f) { WH.legal = legal0; try { return f(); } finally { WH.legal = origLegal; } }
const BOTS = {
  random: G => pick(legal0(G)),
  lit: G => { const L = legal0(G), t = G.pend[G.pend.length - 1]; if (t.k === 'keep') return withLegal(() => AI.choose(G, 'normal')); return L[0]; },
  competent: G => withLegal(() => AI.choose(G, 'normal')),
  expert: G => withLegal(() => AI.choose(G, 'hard')),
};
function play(c, g, bot, lv) {
  const fl = {}; (c.ifs || []).forEach(x => { fl[x.flag] = (g % 2) ? 'b' : 'a'; });
  const st = SC.setup(c.id, {}, fl, { chap: c, seed: 9100 + g * 7919 + c.id.charCodeAt(2) * 131 + c.id.charCodeAt(1) * 17 });
  const G = st.tweak(WH.newGame(st.opts)), lim = (c.goal.lim || 0) + (c.setup.lim || 0);
  if (lv) G.seats.forEach((s, i) => { if (i && s.ai) s.ai = lv; });
  R = 555 + g * 101; let steps = 0, dec = 0, res = null;
  while (steps++ < 60000) {
    const top = G.pend[G.pend.length - 1], seat = WH.toMove(G);
    if (G.over || (seat === 0 && top && top.k === 'turn')) {
      const m = SC.metrics(G), r = SC.evalGoal(c, m, !!G.over, lim);
      if (r.done || r.lost || G.over) { res = { won: r.done, rounds: m.rounds, early: !r.done && m.rounds < lim, prog: SC.progressText ? null : null }; break; }
    }
    let mv;
    if (seat === 0) { if (legal0(G).length > 1) dec++; mv = BOTS[bot](G); } else mv = AI.choose(G, G.seats[seat].ai || 'normal');
    WH.apply(G, mv);
  }
  if (!res) res = { won: false, rounds: SC.metrics(G).rounds, stuck: true };
  res.dec = dec; res.lim = lim; return res;
}
// the title screen's quick game: you vs one rival at lv, 18 rounds (roundLim), highest score wins
function playQuick(g, bot, lv, len) {
  const G = WH.newGame({ players: 2, seats: [{ ai: null, name: 'You' }, { ai: lv || 'normal', name: 'Rival' }], seed: 4000 + g * 7919, map: 'A', roundLim: len == null ? 18 : len });
  R = 555 + g * 101; let steps = 0, dec = 0;
  while (!G.over && steps++ < 80000) { const seat = WH.toMove(G); let mv; if (seat === 0) { if (origLegal(G).length > 1) dec++; mv = bot === 'random' ? pick(origLegal(G)) : bot === 'lit' ? (G.pend[G.pend.length - 1].k === 'keep' ? AI.choose(G, 'normal') : origLegal(G)[0]) : AI.choose(G, bot === 'expert' ? 'hard' : 'normal'); } else mv = AI.choose(G, G.seats[seat].ai); WH.apply(G, mv); }
  const v0 = WH.vp(G, 0), v1 = WH.vp(G, 1);
  return { won: G.over && v0 > v1, margin: v0 - v1, dec, over: G.over };
}
module.exports = { play, playQuick, BOTS };
if (require.main === module && A.quick) { const n = +(A.n || 20), rs = []; for (let g = 0; g < n; g++) rs.push(playQuick(g, A.bot || 'random', A.lv, A.len != null ? +A.len : 18)); process.stdout.write(JSON.stringify({ quick: A.lv || 'normal', bot: A.bot, w: rs.filter(r => r.won).length, n, margin: rs.map(r => r.margin), over: rs.filter(r => r.over).length }) + '\n'); process.exit(0); }
if (require.main === module) {
  const bot = A.bot || 'random', n = +(A.n || 20), off = +(A.off || 0), ids = A.ids && A.ids !== 'all' ? A.ids.split(',') : null;
  const [sh, shs] = (A.shard || '0/1').split('/').map(Number);
  const DATA = require('./campaign.json'), out = {};
  DATA.chapters.filter(c => c.goal && c.goal.tests && (!ids || ids.includes(c.id))).forEach((c, i) => {
    if (i % shs !== sh) return; const t0 = Date.now(); const rs = [];
    for (let g = off; g < off + n; g++) rs.push(play(c, g, bot, A.lv));
    out[c.id] = { w: rs.filter(r => r.won).length, n: rs.length, early: rs.filter(r => r.early).length, rounds: +(rs.reduce((a, r) => a + r.rounds, 0) / rs.length).toFixed(1), lim: rs[0].lim, dec: Math.round(rs.reduce((a, r) => a + r.dec, 0) / rs.length), stuck: rs.filter(r => r.stuck).length };
    process.stderr.write(bot + ' ' + c.id + ' ' + out[c.id].w + '/' + n + ' ' + ((Date.now() - t0) / 1000).toFixed(0) + 's\n');
  });
  process.stdout.write(JSON.stringify(out));
}
