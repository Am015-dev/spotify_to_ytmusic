// A persistent browser for a human-style reviewer: keeps ONE page open and takes commands over HTTP, so the reviewer can look at a
// screenshot, decide, tap, and look again (real speed, motion on).
//   node tools/review-driver.js [url] [W=402] [H=874] [port=8799] &
//   curl -s 'localhost:8799/shot?f=/abs/path.png'      screenshot (Read it)
//   curl -s 'localhost:8799/tap?x=200&y=700'           tap at a point (touch)
//   curl -s 'localhost:8799/long?x=200&y=400'          long-press (650 ms)
//   curl -s 'localhost:8799/drag?x=200&y=400&x2=250&y2=450'   drag (pan the board)
//   curl -s 'localhost:8799/wait?ms=1500'              wait
//   curl -s 'localhost:8799/info'                      elapsed seconds and page errors (no game state: play from the screen)
//   curl -s 'localhost:8799/quit'
const http = require('http'), path = require('path'), { chromium } = (() => { try { return require('playwright'); } catch (e) { return require(path.join(__dirname, '..', '..', 'node_modules', 'playwright')); } })();
const URL0 = process.argv[2] || 'http://localhost:8790/gloamwar.html?fx=1', W = +(process.argv[3] || 402), H = +(process.argv[4] || 874), PORT = +(process.argv[5] || 8799);
(async () => {
  const b = await chromium.launch({ executablePath: process.env.EXE || '/opt/pw-browsers/chromium' });
  const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: W < 700, isMobile: W < 700 });
  const p = await ctx.newPage(); if (W < 700 && !process.env.NOSAFE) { try { const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 59, bottom: 34, left: 0, right: 0 } }); } catch (e) { } } const errs = []; p.on('pageerror', e => errs.push(e.message)); const t0 = Date.now();
  await p.goto(URL0); await p.waitForTimeout(1200);
  http.createServer(async (req, res) => {
    const u = new URL(req.url, 'http://x'), q = k => u.searchParams.get(k), n = k => +q(k);
    try {
      if (u.pathname === '/shot') { await p.screenshot({ path: q('f') }); res.end('ok ' + q('f')); }
      else if (u.pathname === '/tap') { if (W < 700) await p.touchscreen.tap(n('x'), n('y')); else await p.mouse.click(n('x'), n('y')); res.end('ok'); }
      else if (u.pathname === '/long') { await p.mouse.move(n('x'), n('y')); await p.mouse.down(); await p.waitForTimeout(650); await p.mouse.up(); res.end('ok'); }
      else if (u.pathname === '/drag') { await p.mouse.move(n('x'), n('y')); await p.mouse.down(); for (let i = 1; i <= 10; i++) { await p.mouse.move(n('x') + (n('x2') - n('x')) * i / 10, n('y') + (n('y2') - n('y')) * i / 10); await p.waitForTimeout(16); } await p.mouse.up(); res.end('ok'); }
      else if (u.pathname === '/wait') { await p.waitForTimeout(Math.min(10000, n('ms') || 1000)); res.end('ok'); }
      else if (u.pathname === '/truth') {   // sealed ground truth for scoring a reviewer's 'what is happening?' answers: appended to a file the reviewer must not read
        const t = await p.evaluate(() => { try { const ph = T2.phase(); return { at: new Date().toISOString(), turn: G && G.turn, step: T2.STEPS[ph.i][3], actor: ph.s === UI.side ? 'you' : T2.rival(), myTurn: T2.myTurn(), pending: SIMPLE.pending, phase: G && G.phase, pend: G && G.pend && G.pend.h, caption: (document.querySelector('.t2say') || {}).textContent, best: T2.bestTarget, chapter: G && G.scn && G.scn.id, rivalLastTurn: window.DIR ? DIR.lastTurn.map(function (x) { return x.cap; }) : null, logTail: G.log.slice(-16).map(function (e) { return (e.s || '') + ' ' + e.x; }) }; } catch (e) { return { at: new Date().toISOString(), screen: 'not in a game', title: document.title }; } });
        require('fs').appendFileSync(q('f') || '/tmp/truth.jsonl', JSON.stringify(Object.assign({ tag: q('tag') }, t)) + '\n'); res.end('ok'); }
      else if (u.pathname === '/info') { res.end(JSON.stringify({ seconds: Math.round((Date.now() - t0) / 1000), errors: errs.slice(-5) })); }
      else if (u.pathname === '/quit') { res.end('bye'); await b.close(); process.exit(0); }
      else res.end('?');
    } catch (e) { res.end('error ' + e.message); }
  }).listen(PORT, () => console.log('driver on ' + PORT));
})();
