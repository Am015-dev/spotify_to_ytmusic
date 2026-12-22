// Whole wars between computer players. node tools/balance.js [games=60] [empire=normal] [court=normal] [war=long] [seed=1]   P= processes (4), W='{"step":1.1}' tries other weights, BOX=smithy,towns puts boxes on, MP=3 or 4 players
// Players: easy, normal, hard, expert (= always the Hint: the best order, no noise), random.
const { fork } = require('child_process'), path = require('path'), a = process.argv.slice(2);
const N = +a[0] || 60, D = a[1] || 'normal', Gl = a[2] || 'normal', war = a[3] || 'long', S0 = +a[4] || 1, P = +process.env.P || 4;
function play(W, seed) {
  const G = W.newGame({ seed, mp: +process.env.MP || undefined, x: Object.fromEntries((process.env.BOX || '').split(',').filter(Boolean).map(k => [k, 1])), deal: war === 'long' ? undefined : W.warDeal(war) }); W.AI.s = seed; let r = seed * 48271 % 2147483647, n = 0; const steps = [], pts = [];
  while (!G.win && G.turn <= 40 && n++ < 30000) {
    const s = W.sideToAct(G), L = s === 'D' ? D : Gl; let m;
    if (L === 'random') { const ms = W.validMoves(G); r = r * 48271 % 2147483647; m = ms[r % ms.length]; } else m = W.AI.move(G, L);
    W.performMove(G, m); G.ev = []; pts[G.turn] = [W.vpOf(G, 'D'), W.vpOf(G, 'G')]; steps[G.turn] = [W.gateDist(G.F.loc) - G.F.prog, G.F.road, G.F.taint];
  }
  return { win: G.win && G.win.side, why: G.win ? G.win.why : 'none', t: G.turn, pts: pts[G.turn], steps, stats: G.stats, war: W.NAT_ORDER.filter(n => G.pol[n].s === 0).length };
}
if (process.env.CHILD != null) {
  const W = require('../load.js').fast(); if (process.env.W) Object.assign(W.WAR.W, JSON.parse(process.env.W)); const out = [];
  for (let i = +process.env.CHILD; i < N; i += P) { try { out.push(play(W, S0 * 1000 + i)); } catch (e) { out.push({ err: e.stack.split('\n').slice(0, 3).join(' ') }); } }
  process.send(out, () => process.exit());
} else {
  const t0 = Date.now(), all = []; let left = P;
  for (let c = 0; c < P; c++) fork(__filename, a, { env: { ...process.env, CHILD: c } }).on('message', m => all.push(...m)).on('exit', () => {
    if (--left) return; const R = all.filter(x => !x.err), er = all.filter(x => x.err), pc = f => Math.round(100 * R.filter(f).length / R.length), T = R.map(x => x.t).sort((p, q) => p - q), why = {}, av = f => (R.reduce((t, x) => t + f(x), 0) / R.length).toFixed(1);
    R.forEach(x => { const k = (x.win || '-') + ' ' + x.why; why[k] = (why[k] || 0) + 1; });
    console.log(`${war}${process.env.BOX ? ' + ' + process.env.BOX : ''}${process.env.MP ? ', ' + process.env.MP + ' players' : ''}: Empire ${D} against Court ${Gl}, ${R.length} wars: Empire ${pc(x => x.win === 'D')} %, Court ${pc(x => x.win === 'G')} %; ends ${JSON.stringify(why)}`);
    console.log(`  rounds: middle ${T[T.length >> 1]}, average ${av(x => x.t)}, a tenth under ${T[T.length / 10 | 0]}, a tenth over ${T[T.length * .9 | 0]}; points at the end Empire ${av(x => x.pts[0])}, Court ${av(x => x.pts[1])}; ${((Date.now() - t0) / 1000).toFixed(0)} s`);
    if (process.env.V) for (let t = 2; t <= 20; t += 2) { const q = R.filter(x => x.steps[t]); if (q.length > 5) console.log(`  round ${t} (${q.length}): gate ${(q.reduce((u, x) => u + x.steps[t][0], 0) / q.length).toFixed(1)}, road ${(q.reduce((u, x) => u + x.steps[t][1], 0) / q.length).toFixed(1)}, corruption ${(q.reduce((u, x) => u + x.steps[t][2], 0) / q.length).toFixed(1)}`); }
    if (er.length) { console.log('ERRORS', er.length, er[0].err); process.exitCode = 1; }
  });
}
