// Phone Edition blind tester: real touch taps on a phone, taps ONLY the lit thing (pulsing tray, a lit die, a glowing place, the pulsing
// hourglass, the card's button). Plays chapters 1..N until each is won; counts taps per round. node pe-blind.js [chapters=3] [fx=0] [w h]
const { chromium } = require('playwright');
const F = 'file://' + __dirname + '/gloamwar.html';
const CH = +process.argv[2] || 3, FXQ = process.argv[3] === '1' ? '?fx=1' : '?fx=0', W = +process.argv[4] || 390, H = +process.argv[5] || 763;
(async () => {
  const b = await chromium.launch({ executablePath: require('fs').existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined }); const p = await b.newPage({ viewport: { width: W, height: H }, isMobile: true, hasTouch: true });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(F + FXQ); await p.waitForTimeout(800);
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const tap = async (sel, pick) => { const box = await p.evaluate(([s, pk]) => { const els = [...document.querySelectorAll(s)].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }); if (!els.length) return null; const e = els[Math.floor(pk * els.length)]; const r = e.getBoundingClientRect(); if (e.tagName === 'polygon') { const pt = window.PEUI.cen[+e.dataset.p], m = document.getElementById('pe-world').getScreenCTM(); return { x: pt[0] * m.a + m.e, y: pt[1] * m.d + m.f }; } return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, [sel, pick || 0]); if (!box) return false; await p.touchscreen.tap(box.x, box.y); return true; };
  const res = []; let stuck = 0, taps = 0, roundTaps = [], cur = 0, lastRound = '';
  for (let ch = 1; ch <= CH; ch++) {
    let tries = 0, won = false;
    while (!won && tries < 6) {
      tries++; let steps = 0;
      while (steps++ < 600) {
        const st = await p.evaluate(() => { const s = PEUI.state(), w = document.getElementById('pe-win'); return { win: s.win, ch: s.ch, round: s.round, turn: s.turn, phase: document.getElementById('pe').dataset.phase, open: !w.hidden, res: !!document.querySelector('.pe-res'), live: document.querySelectorAll('#pe-tray .pe-die.live').length, up: document.querySelectorAll('#pe-tray .pe-die.up').length, glow: document.querySelectorAll('#pe-board polygon.pe-tgt, .pe-track.pe-tgt').length, doneP: document.getElementById('pe-done').classList.contains('pulse'), trayP: document.getElementById('pe-tray').classList.contains('pulse'), busy: PEUI.busy }; });
        if (st.res) { won = st.win === 'E'; res.push({ ch, try: tries, win: st.win, rounds: st.round }); await tap(won ? '[data-r="next"]' : '[data-r="retry"]'); await p.waitForTimeout(300); if (won) { await tap('#pe-go'); await p.waitForTimeout(200); } else await tap('#pe-go'); break; }
        if (st.open) { await tap('#pe-go') || await tap('#pe-win .pe-x'); await p.waitForTimeout(200); continue; }
        if (st.busy || st.turn !== 'E') { await p.waitForTimeout(150); if (++stuck > 400) throw new Error('stuck waiting'); continue; }
        stuck = 0;
        const rk = st.ch + ':' + tries + ':' + st.round; if (rk !== lastRound) { if (lastRound) roundTaps.push(cur); cur = 0; lastRound = rk; }
        let did = false;
        if (st.trayP) did = await tap('#pe-tray');
        else if (st.up && st.glow) did = await tap('#pe-board polygon.pe-tgt, .pe-track.pe-tgt', rnd());
        else if (st.live) did = await tap('#pe-tray .pe-die.live', 0);
        else if (st.doneP || st.phase === 'place') did = await tap('#pe-done');
        if (did) { taps++; cur++; if (process.env.DBG) console.log(JSON.stringify(await p.evaluate(() => { const s = PEUI.state(); return [s.round, s.relic, s.corr, s.dice.E.join(''), s.plan.map(m => m.k + ':' + m.t).join(' '), PEUI.lift]; }))); }
        await p.waitForTimeout(120);
      }
    }
    if (!won) { console.log('FAILED chapter', ch); break; }
  }
  if (cur) roundTaps.push(cur);
  const maxT = Math.max(...roundTaps), avgT = roundTaps.reduce((a, x) => a + x, 0) / roundTaps.length;
  console.log(JSON.stringify({ results: res, taps, rounds: roundTaps.length, maxTapsPerRound: maxT, avgTapsPerRound: +avgT.toFixed(2), errors: errs.slice(0, 3) }));
  await b.close();
})();
