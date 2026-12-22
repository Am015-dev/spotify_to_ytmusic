// WAR.threats and WAR.hint at every free decision of short and long wars: short true texts, the game untouched. node tools/hint-test.js [games=4]
const W = require('../load.js').fast(), N = +process.argv[2] || 4; let bad = 0, calls = 0; const fail = t => { if (bad++ < 12) console.log('FAIL', t); };
for (const war of ['gold', '']) for (let g = 0; g < N; g++) {
  const G = W.newGame({ seed: 50 + g * 13, deal: war ? W.warDeal(war) : undefined }); W.AI.s = g; let k = 0;
  while (!G.win && G.turn < 30 && k++ < 5000) {
    if (G.phase === 'act' && !G.pend) {
      const s = W.sideToAct(G), b = JSON.stringify(G), T = W.WAR.threats(G, s), H = W.WAR.hint(G); calls++; if (JSON.stringify(G) !== b) fail('the game was changed');
      T.forEach((t, i) => { if (!(t.p >= 0 && t.p <= 1) || i && t.p * t.vp > T[i - 1].p * T[i - 1].vp + 1e-9) fail('threats'); }); if (H && (/undefined|NaN|null/.test(H.t) || H.t.split(' ').length > 14)) fail(H.t);
    }
    W.performMove(G, W.AI.move(G, 'normal'));
  }
}
console.log(calls + ' decisions' + (bad ? ', ' + bad + ' FAILED' : ', ok')); process.exit(bad ? 1 : 0);
