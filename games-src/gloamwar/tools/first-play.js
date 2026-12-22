// Plays the first game through the screen only: taps what a player can see, stage after stage. node tools/first-play.js [games per stage=3] [WxH]
// Fails on a page error, on a dead end (nothing to tap for 12 s), and on a turn that offers fewer than two orders. T= seconds a stage may take.
const { chromium } = require('playwright'), path = require('path');
const N = +process.argv[2] || 3, sizes = process.argv[3] ? [process.argv[3]] : ['2048x1085', '402x724'];
const url = 'file://' + path.join(__dirname, '..', 'gloamwar.html') + '?dirclock=8';
(async () => {
  const b = await chromium.launch(require('fs').existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {}); let bad = 0;
  await Promise.all(sizes.flatMap(z => [1, 2, 3].map(async k => {
    const [w, h] = z.split('x').map(Number), p = await b.newPage(w < 700 ? { viewport: { width: w, height: h }, isMobile: true, hasTouch: true } : { viewport: { width: w, height: h } });
    p.on('pageerror', e => { bad++; console.log(z, 'stage', k, 'PAGE ERROR', e.message); });
    await p.addInitScript(k => { if (!localStorage.getItem('gw-first')) localStorage.setItem('gw-first', k); }, k);
    await p.goto(url); await p.waitForTimeout(700);
    const res = [], few = [];
    for (let g = 0; g < N; g++) {
      await p.evaluate(([k, s]) => { const sg = startGame; startGame = function (o) { o.seed = s; startGame = sg; return sg.call(this, o); }; FG.begin(k); }, [k, g * 977 + 11]);
      let last = '', t0 = Date.now(), start = Date.now(), taps = 0, r = null;
      while (!r) {
        await p.waitForTimeout(90);
        const s = await p.evaluate(([n, last]) => {
          const vis = e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden'; if (document.getElementById('res').classList.contains('on')) return { end: G.win.side + ' ' + G.win.st + ' turn ' + G.turn, txt: document.getElementById('resP').innerText };
          if (DIR.waiting) return { tap: '#phFoot', key: 'wait' + G.log.length + DIR.waiting.id };
          if (DIR.busy()) return { key: 'busy' };
          const q = [...document.querySelectorAll('#t2roll, #twActs .twr, #t2bt .bbt[data-ba]')].filter(vis); if (!q.length) return { key: 'none ' + G.phase + (G.pend ? G.pend.h : '') + SIMPLE.pending };
          const mine = TW.mine() && !PH.pick, orders = mine ? q.length : 9, i = q[0].id || q[0].classList.contains('gold') ? 0 : n % q.length; document.querySelectorAll('[data-fp]').forEach(e => e.removeAttribute('data-fp')); q[i].setAttribute('data-fp', 1);
          return { tap: '[data-fp]', key: G.log.length + q[i].innerText + (PH.pick ? 1 : 0), orders, what: q.map(e => e.innerText.replace(/\s+/g, ' ')).join(' | ') };
        }, [g + taps]);
        if (s.end) { r = s; break; }
        if (s.orders < 2) few.push(s.what);
        if (s.key !== last) { last = s.key; t0 = Date.now(); }
        if (Date.now() - t0 > 12000) { bad++; r = { end: 'DEAD END at ' + s.key }; await p.screenshot({ path: `/tmp/dead-${k}-${w}.png` }); break; }
        if (Date.now() - start > 60000) { r = { end: 'too long' }; break; }
        if (s.tap) { taps++; if (s.key.startsWith('wait')) await p.mouse.click(w < 700 ? 200 : 300, 250); else await p.click(s.tap, { force: true, timeout: 1500 }).catch(() => { }); }
      }
      res.push(r.end + ' (' + taps + ' taps) ' + (r.txt || ''));
    }
    console.log(`${z} stage ${k}:\n  ` + res.join('\n  ') + (few.length ? '\n  turns with one order: ' + [...new Set(few)].join(' // ') : ''));
  })));
  await b.close(); process.exit(bad ? 1 : 0);
})();
