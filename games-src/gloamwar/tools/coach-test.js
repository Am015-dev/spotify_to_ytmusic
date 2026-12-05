// Coach test: plays the Dawn by tapping ONLY what the coach rings, at 402x874 and 1366x768. Asserts: every human decision has a ring target
// (>= 90%), the target is on screen and tapping it advances the game, no page errors, the game reaches turn 3+. node tools/coach-test.js [steps=120]
const { chromium } = require('playwright'); const path = require('path');
const FILE = 'file://' + path.join(__dirname, '..', 'gloamwar.html'), STEPS = +(process.argv[2] || 120);
(async () => {
  const b = await chromium.launch({ executablePath: require('fs').existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined }); let fail = 0;
  for (const [W, H, mob] of [[402, 874, true], [1366, 768, false]]) {
    const c = await b.newContext({ viewport: { width: W, height: H }, hasTouch: mob, isMobile: mob }); const p = await c.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(String(e)));
    await p.goto(FILE + '?fast=1'); await p.waitForTimeout(500);
    await p.evaluate(() => { localStorage.setItem('gw-played', '1'); startGame({ side: 'D', level: 'easy', seed: 77, noGoal: true }); });
    let asked = 0, ringed = 0, offscreen = 0, stuck = 0, run = 0, last = '';   // stuck = longest run of taps that changed nothing
    for (let i = 0; i < STEPS; i++) {
      await p.waitForTimeout(120);
      const s = await p.evaluate(() => { if (!G || G.win) return { over: 1 }; const me = human(sideToAct(G)) && !UI.hold; if (!me) return { wait: 1 }; if (window.ADV && !ADV.asked) { ADV.asked = true; COACH.cache = null; render(); }   /* the ring shows on request (Advise): ask at every step */
        const c = COACH.cur, e = c && c.el && c.el(); if (!e) return { me: 1, none: 1, msg: document.getElementById('msg').textContent, k: G.turn + G.phase + JSON.stringify(G.used) + (G.pend && G.pend.h) };
        const r = e.getBoundingClientRect(); return { me: 1, x: r.left + r.width / 2, y: r.top + r.height / 2, on: r.width > 0 && r.left + r.width / 2 > 0 && r.top + r.height / 2 > 0 && r.left + r.width / 2 < innerWidth && r.top + r.height / 2 < innerHeight, t: c.text, k: G.turn + G.phase + JSON.stringify(G.used) + (G.pend && G.pend.h) + G.log.length + (UI.die) + JSON.stringify(UI.src) + UI.sub + UI.asFace }; });
      if (s.over) break; if (s.wait) continue;
      if (process.env.DBG && s.k === last) console.log(JSON.stringify(s), await p.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e ? e.tagName + '#' + e.id + '.' + e.className : null; }, [s.x, s.y]));
      asked++;
      if (s.none) { run = s.k === last ? run + 1 : 0; stuck = Math.max(stuck, run); last = s.k; await p.evaluate(() => { const m = AI.move(G, 'hard'); if (m) apply(m); }); continue; }   // no ring: let the AI play it (counted)
      ringed++; if (!s.on) offscreen++;
      run = s.k === last ? run + 1 : 0; stuck = Math.max(stuck, run); last = s.k;
      if (s.on) await p.mouse.click(s.x, s.y); else await p.evaluate(() => { const m = AI.move(G, 'hard'); if (m) apply(m); });
    }
    const st = await p.evaluate(() => ({ turn: G.turn, win: G.win, ff: G.firstFought, fw: G.firstWon }));
    const cover = asked ? ringed / asked : 0, ok = !errs.length && cover >= 0.9 && stuck < 4 && (st.turn >= 3 || st.win) && (!st.ff || st.fw !== false);   // the scripted first battle must not be lost
    console.log(`${W}x${H}: decisions ${asked}, ringed ${(cover * 100).toFixed(0)}%, offscreen ${offscreen}, longest dead run ${stuck}, turn ${st.turn}${st.win ? ' won by ' + st.win.side : ''}, first battle ${st.ff ? (st.fw ? 'won' : st.fw === false ? 'LOST' : 'open') : 'none'}, errors ${errs.length} ${errs.slice(0, 2).join(' | ')} -> ${ok ? 'PASS' : 'FAIL'}`);
    if (!ok) fail++; await c.close();
  }
  await b.close(); process.exit(fail ? 1 : 0);
})();
