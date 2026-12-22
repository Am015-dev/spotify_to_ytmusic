// Pacing test: a scoring move and the rival's whole turn at normal speed on a 402x724 phone, with and without reduced motion.
// PASS = every caption stays at least 1.2 s, the score and the followers on screen only change during the show, and "Your turn" opens after it.
//   cd games-src/carc/game/src && python3 build.py && node ../show-test.js      (env: URL, PW)
const PW = require(process.env.PW || 'playwright'), path = require('path'), gx = require('../../scripts/gx-serve.js');
(async () => {
  const URL = process.env.URL || await gx.url('rampart-and-vine', { file: path.join(__dirname, 'rampart.html') });
  const b = await PW.chromium.launch({ args: ['--no-sandbox'] }); let bad = 0; const fail = m => { bad++; console.log('FAIL ' + m); };
  await Promise.all(['no-preference', 'reduce'].map(async reducedMotion => {
    const p = await (await b.newContext({ viewport: { width: 402, height: 724 }, isMobile: true, hasTouch: true, reducedMotion })).newPage();
    p.on('pageerror', e => fail(reducedMotion + ' page error ' + e.message)); await p.goto(URL); await p.waitForTimeout(2500);
    const found = await p.evaluate(() => {   // the computer plays both sides until your best move scores
      beginGame(Object.assign(setupOpts(), { seed: 1 })); UI.sim = 1;
      for (let i = 0; i < 160 && !G.over; i++) {
        if (G.cur.p === 0 && G.step === 'fig' && G.order.length > 9) { const sv = JSON.stringify(G), s = G.pl[0].score, m = aiMove(0); performMove(m, 0);
          if (!G.over && G.pl[0].score > s) { G = JSON.parse(sv); UI.sim = 0; UI.fxSeen = UI.fx.length; stopShow(); UI.stepKey = ''; render(); window.__m = m; return true; } continue; }
        performMove(aiMove(sideToAct()), sideToAct()); }
      UI.sim = 0; return false; });
    if (!found) return fail('no scoring move found');
    await p.waitForTimeout(700);
    const r = await p.evaluate(() => new Promise(done => { const st = () => document.querySelector('#status').textContent, sc = () => +document.querySelector('.seat[data-i="0"] b').textContent;
      const log = [], s0 = sc(); performMove(__m, 0); let last = st(), t0 = performance.now(); const early = sc() !== s0;
      const iv = setInterval(() => { const t = st(); if (t !== last) { log.push([last, Math.round(performance.now() - t0)]); last = t; t0 = performance.now(); } if (myTurn('place')) { clearInterval(iv); done({ log, early, end: last, shown: sc(), real: G.pl[0].score, mp: document.querySelectorAll('#ov .mp').length, figs: G.figs.length }); } }, 20); }));
    for (const [t, ms] of r.log) { console.log(reducedMotion, ms + ' ms', t); if (ms < 1200) fail(reducedMotion + ' caption only ' + ms + ' ms: ' + t); }
    if (r.log.length < 4) fail('too few captions: ' + r.log.length); if (r.early) fail('the score changed before it was shown');
    if (!/^Your turn/.test(r.end)) fail('ends on: ' + r.end); if (r.shown !== r.real) fail('score ' + r.shown + ' != ' + r.real); if (r.mp !== r.figs) fail('followers ' + r.mp + ' != ' + r.figs);
  }));
  await b.close(); console.log(bad ? 'SHOW FAIL ' + bad : 'SHOW PASS'); process.exit(bad ? 1 : 0);
})();
