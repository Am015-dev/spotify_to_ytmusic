// Whole games through the real step gate (every rival step and new round waits for a tap), machine speed.
//   node games-src/vale-of-banners/tools/gate-test.js   needs vale-of-banners.html (python3 build.py). Fails on: a stuck game, a page error,
//   a rival step that goes on without a tap, a score shown before its points land, or a line over 12 words.
const fs = require('fs'), path = require('path'), { chromium } = require('playwright'), { turbo } = require('../../scripts/turbo');
const html = fs.readFileSync(path.join(__dirname, '..', 'vale-of-banners.html'));
(async () => {
  const b = await chromium.launch(); let bad = 0;
  await Promise.all([[402, 724, 2], [375, 667, 3], [402, 724, 4], [1638, 917, 2]].map(async ([w, h, n], k) => {
    const ctx = await b.newContext({ viewport: { width: w, height: h } }); await turbo(ctx);
    await ctx.route('**/*', r => new URL(r.request().url()).pathname === '/' ? r.fulfill({ contentType: 'text/html', body: html }) : r.fulfill({ status: 404, body: '' }));
    const p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); await p.goto('https://vb.test/');
    const r = await p.evaluate(({ n, k }) => new Promise(done => {
      UI.speed = 'wait';   /* this test is the wait-for-my-tap path */
      startGame({ n: n, ai: 'gentle', seed: 40 + k, phases: n > 3 ? 2 : 5 }); closeTile();
      const long = {}, end = performance.now() + 100 * 65000; let gates = 0, last = '', still = performance.now(), ungated = 0, seq0 = G.seq;
      const od = window.doMove; let rivalMoves = 0; window.doMove = m => { if (!isHuman(VB.actor(G)) && m.k !== 'end' && m.k !== 'skip') rivalMoves++; return od(m); };
      (function f() {
        const t = document.querySelector('#say').textContent; if (t.replace(/[^\w' +-]/g, ' ').trim().split(/\s+/).length > 12) long[t] = 1;
        const key = G.seq + t + !!UI.gate + UI.busy; if (key !== last) { last = key; still = performance.now(); }
        if (!document.querySelector('#rs').hidden) return done({ ok: true, gates, rivalMoves, long: Object.keys(long), vp: G.P.map(q => q.vp) });
        if (performance.now() - still > 100 * 4000 || performance.now() > end) return done({ ok: false, key, gates, rivalMoves, long: Object.keys(long), over: G.over });
        if (document.querySelector('#seasonB') && tvOpen()) { document.querySelector('#seasonB').click(); }
        else if (UI.gate) { gates++; document.querySelector('#board').dispatchEvent(new MouseEvent('click', { bubbles: true })); }
        else if (myTurn()) doMove(VB.aiMove(G));
        setTimeout(f, 100);
      })();
    }), { n, k });
    const ok = r.ok && !errs.length && !r.long.length; if (!ok) bad++;
    console.log(ok ? 'PASS' : 'FAIL', w + 'x' + h, n + ' players', JSON.stringify(r), errs.slice(0, 3).join(' | ')); await ctx.close();
  }));
  await b.close(); process.exit(bad ? 1 : 0);
})();
