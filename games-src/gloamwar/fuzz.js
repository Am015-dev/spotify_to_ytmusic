// Stability fuzz: AI-vs-AI (and random-move) games with invariants after EVERY move.
// node fuzz.js [games=2000] [jobs=4]   Levels cycle easy/normal/hard (+ random) for both sides; seeds are fixed so a failure replays.
// Per move: the AI move is in validMoves; checkInvariants (unit conservation, no negatives, one side per army, track bounds, 96 cards,
// legal-move list never empty unless over); save/load (JSON round trip) is exact; undo = restore the snapshot taken before the move
// and replay it -> exactly the same state (no hidden state outside G).
const { fork } = require('child_process');
const N = +(process.argv[2] || 2000), JOBS = +(process.argv[3] || 4), LV = ['easy', 'normal', 'hard'];
function plan(g) { return { seed: 50000 + g * 7919, ld: LV[g % 3], lg: LV[Math.floor(g / 3) % 3], rnd: g % 10 === 9 }; }
if (process.env.FUZZ_CHILD) {
  const W = require('./load.js')(), norm = o => JSON.stringify(o, Object.keys(o).sort());
  process.on('message', ({ from, to }) => {
    const out = [];
    for (let g = from; g < to; g++) {
      const p = plan(g), G = W.newGame({ seed: p.seed }); W.AI.s = p.seed & 0xffff;
      let k = 0, err = null, rs = p.seed;
      const rand = n => { rs = (rs * 1103515245 + 12345) & 0x7fffffff; return rs % n; };
      while (!G.win && k < 8000 && G.turn <= 40) {
        const s = W.sideToAct(G), lv = s === 'D' ? p.ld : p.lg, vm = W.validMoves(G);
        if (!vm.length) { err = 'NO MOVE ' + (G.pend ? G.pend.h : G.phase); break; }
        const m = p.rnd ? vm[rand(vm.length)] : W.AI.move(G, lv);
        if (!m) { err = 'AI gave no move'; break; }
        if (!vm.some(x => norm(x) === norm(m))) { err = 'ILLEGAL ' + JSON.stringify(m); break; }
        const snap = JSON.stringify(G);
        try { W.performMove(G, m); } catch (e) { err = 'THROW ' + JSON.stringify(m) + ' ' + e.stack.split('\n').slice(0, 3).join(' | '); break; }
        const after = JSON.stringify(G);
        if (JSON.stringify(JSON.parse(after)) !== after) { err = 'save/load not exact'; break; }
        const U = JSON.parse(snap); W.performMove(U, m);
        if (JSON.stringify(U) !== after) { err = 'undo+replay differs after ' + JSON.stringify(m); break; }
        const inv = W.checkInvariants(G); if (inv.length) { err = 'INV ' + inv.slice(0, 3).join('; ') + ' after ' + JSON.stringify(m); break; }
        k++;
      }
      out.push({ g, p, win: G.win ? G.win.side + ':' + G.win.why : 'timeout', turn: G.turn, moves: k, err, battles: G.stats.battles });
    }
    process.send(out); process.exit(0);
  });
} else {
  const t0 = Date.now(), res = []; let done = 0;
  const per = Math.ceil(N / JOBS);
  for (let j = 0; j < JOBS; j++) {
    const c = fork(__filename, [], { env: Object.assign({}, process.env, { FUZZ_CHILD: 1 }) });
    c.on('message', r => { res.push(...r); });
    c.on('exit', () => { if (++done === JOBS) report(); });
    c.send({ from: j * per, to: Math.min(N, (j + 1) * per) });
  }
  function report() {
    const errs = res.filter(r => r.err), ai = res.filter(r => !r.p.rnd), by = {};
    ai.forEach(r => { const k = 'D:' + r.p.ld + ' G:' + r.p.lg; const b = by[k] || (by[k] = { n: 0, D: 0, G: 0, none: 0 }); b.n++; b[r.win[0] === 'D' ? 'D' : r.win[0] === 'G' ? 'G' : 'none']++; });
    errs.slice(0, 15).forEach(r => console.log('FAIL game', r.g, JSON.stringify(r.p), 'turn', r.turn, r.err));
    Object.keys(by).sort().forEach(k => console.log(k.padEnd(20), JSON.stringify(by[k])));
    const moves = res.reduce((t, r) => t + r.moves, 0), to = res.filter(r => r.win === 'timeout').length;
    console.log(`fuzz: ${res.length} games (${res.length - ai.length} random-move), ${moves} moves checked, ${errs.length} failures, ${to} hit the 40-turn cap, ${((Date.now() - t0) / 1000).toFixed(0)}s`);
    require('fs').writeFileSync(require('path').join(__dirname, 'proof', 'fuzz-last.json'), JSON.stringify({ n: res.length, failures: errs.length, moves, by, at: new Date().toISOString() }, null, 1));
    process.exit(errs.length ? 1 : 0);
  }
}
