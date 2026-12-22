// WAR.plans, WAR.threats and WAR.hint at every free decision of short and long wars: legal steps, short true texts, the game untouched. node tools/plans-test.js [games=4]
const W = require('../load.js').fast(), N = +process.argv[2] || 4; let bad = 0, calls = 0, ms = 0, shown = 0, few = 0; const kinds = {}, fail = t => { if (bad++ < 12) console.log('FAIL', t); };
for (const war of ['gold', '']) for (let g = 0; g < N; g++) {
  const G = W.newGame({ seed: 50 + g * 13, deal: war ? W.warDeal(war) : undefined }); W.AI.s = g; let k = 0;
  while (!G.win && G.turn < 30 && k++ < 5000) {
    if (G.phase === 'act' && !G.pend) {
      const s = W.sideToAct(G), ks = () => JSON.stringify(G) + Object.keys(G.A).length, b = ks(), t0 = process.hrtime.bigint(), P = W.WAR.plans(G, s); ms += Number(process.hrtime.bigint() - t0) / 1e6; calls++;
      const T = W.WAR.threats(G, s), H = W.WAR.hint(G); if (ks() !== b) fail('the game was changed');
      const legal = new Set(W.validMoves(G).map(m => JSON.stringify(m))), kd = new Set([...legal].map(x => JSON.parse(x)).filter(m => m.t === 'die' && m.a !== 'skip').map(m => m.a)); if (P.length > 3) fail('too many plans'); if (P.length < 2 && kd.size > 1) few++;
      P.forEach(p => { kinds[p.k] = (kinds[p.k] || 0) + 1; [['t', 7], ['gain', 14], ['risk', 11]].forEach(([f, n]) => { if (!p[f] || /undefined|NaN|null/.test(p[f]) || p[f].split(/\s+/).length > n) fail(f + ': ' + p[f]); }); if (!p.dice.length) fail('no die for ' + p.t); p.steps.forEach(x => { if (!legal.has(JSON.stringify(x.m))) fail('illegal step in ' + p.t); if (p.dice.indexOf(x.m.i) < 0) fail('die not listed'); }); });
      if (new Set(P.map(p => JSON.stringify([p.steps[0].k, p.steps[0].to, p.steps[0].from]))).size < P.length) fail('two plans start alike'); T.forEach((t, i) => { if (!(t.p >= 0 && t.p <= 1) || i && t.p * t.vp > T[i - 1].p * T[i - 1].vp + 1e-9) fail('threats'); }); if (H && /undefined/.test(H.t)) fail(H.t);
      if (shown < 7 && calls % 37 === 1) { shown++; console.log('round ' + G.turn + ' ' + s + ': ' + P.map(p => p.t + ' (' + p.gain + '; ' + p.risk + ')').join(' | ') + '\n   threat: ' + T.slice(0, 2).map(t => W.REG[t.from].n + '>' + W.REG[t.to].n + ' ' + t.p.toFixed(2)).join(', ') + '\n   hint: ' + (H && H.t)); }
    }
    W.performMove(G, W.AI.move(G, 'normal'));
  }
}
console.log(calls + ' decisions, ' + (ms / calls).toFixed(1) + ' ms each, fewer than two plans ' + few + ', kinds ' + JSON.stringify(kinds) + (bad ? ', ' + bad + ' FAILED' : ', ok')); process.exit(bad ? 1 : 0);
