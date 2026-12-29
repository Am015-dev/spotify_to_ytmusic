// WAITS (29 Dec, OPEN 41): seconds from Ready to my next choice in the first game, on the page's own clock, by real clicks on the flat table.
// node qa/waits.cjs [phone|laptop] [seed,seed,...]   LINES=1: also every line of the longest wait. MAX=10. PLAIN=1: five rounds of an ordinary race. ALL=1: the whole race, not only parts 1 and 2 (a minute instead of 25 s). Exit 1: a page error, no end, or a wait over MAX in the first two parts.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), T = process.env.PAGE || path.join(__dirname, '../../../games/test/redline-near'), V = process.argv[2] || 'phone', SEEDS = (process.argv[3] || '7,3,21,12').split(','), MAX = +process.env.MAX || 10, t0 = Date.now();
(async () => {
  const b = await chromium.launch(fs.existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {}), ph = V === 'phone';
  const run = async sd => {
    const p = await b.newPage(ph ? { viewport: { width: 402, height: 874 }, isMobile: true, hasTouch: true, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1' } : { viewport: { width: 1366, height: 768 } }), err = [];
    p.on('pageerror', e => err.push(e.message)); await p.clock.install(); await p.goto('file://' + path.join(T, 'index.html') + '?look=flat');
    await p.evaluate(([sd, all, plain]) => { window.__plain = plain; window.__all = all; UI.seedArg = +sd; window.__w = []; window.__ln = []; window.__at = null; window.drawLive = () => 0; if (plain) { ['boost', 'spin', 'H', 'X', 'swap', 'heatout', 'heathome'].forEach(k => lsSet('rr_t_' + k, '1')); startGame(); } else firstGame(1); }, [sd, !!process.env.ALL, !!process.env.PLAIN]);   /* nothing is drawn: only time and words count */ let end = false;
    for (let k = 0; k < 1500 && !end && !err.length && Date.now() - t0 < 85000; k++) {
      end = await p.evaluate(() => {
        if (__plain && G.round > 5) return true;
        const vis = s => { const e = document.querySelector(s); return e && !e.disabled && e.getBoundingClientRect().height > 0; }, tap = s => document.querySelector(s).click(), now = performance.now(), m = $('#msg').textContent, L = __ln; if (m && (!L.length || L[L.length - 1][1] !== m)) L.push([now, m]);
        const sheet = !$('#modal').hidden, plan = G.phase === 'plan' && !UI.busy, q = ['#react button:not(.last)', '#react button', '#endB', '#discB'].find(vis), free = sheet || plan || q && !UI.shown;
        if (free && __at) { __w.push({ s: +((now - __at.t) / 1000).toFixed(1), from: __at.k, to: sheet ? 'window' : plan ? 'plan' : 'question', r: __at.r, part: __at.p, taught: __at.shown, lines: __at.k === 'Ready' || 1 ? L.filter(l => l[0] >= __at.t - 1).map(l => ((l[0] - __at.t) / 1000).toFixed(1) + ' ' + l[1]) : [] }); __at = null; }
        if (UI.shown && __at) __at.shown = 1; const go = k => { __at = { t: now, k, r: G.round, p: UI.stage ? UI.stage.n : 5 }; };
        if (!window.__slip && document.querySelector('#react [data-id=end]') && G.pend && G.pend.t === 'slip') __slip = 'round ' + G.round + ' part ' + (UI.stage ? UI.stage.n : 5) + ': ' + document.querySelector('#react button').textContent; if (sheet && !__all && UI.stage && UI.stage.n > 1 && G.cars[0].pos >= UI.stage.goal) return true; if (sheet) { if (G.over) return true; const s = ['#nextP', '#endR', '#modal .go'].find(vis); if (s) { go('window'); tap(s); } return false; }
        if (plan) { const s = suggestPlan(G, G.cars[0]); if (UI.gear !== s.gear) tap('#gears .gb.g' + s.gear); s.idx.forEach(i => { const e = document.querySelector('#hand .cd[data-i="' + i + '"]'); if (e && UI.sel.indexOf(i) < 0) e.click(); }); if (UI.sel.length >= needCards(G.cars[0], UI.gear) && vis('#goB')) { go('Ready'); tap('#goB'); } }
        else if (q && !UI.shown) { go('answer'); tap(q); } return false; });
      await p.clock.runFor(250);
    }
    const w = await p.evaluate(() => __w); const slip = await p.evaluate(() => window.__slip); await p.close(); return { sd, w, err, end, slip };
  };
  const R = await Promise.all(SEEDS.map(run)); await b.close(); let bad = 0;
  for (const r of R) { console.log('seed ' + r.sd + (r.err[0] ? ' FAIL ' + r.err[0] : r.end ? '' : ' FAIL no end') + ': ' + r.w.map(x => (x.from === 'Ready' ? 'R' + x.r + ':' : '+') + x.s + (x.taught ? '(shown)' : '') + (x.to === 'window' ? 'w' : '')).join(' ')); if (r.err[0] || !r.end) bad = 1; }
  const all = R.flatMap(r => r.w.map(x => ({ ...x, sd: r.sd }))).filter(x => !x.taught), rd = all.filter(x => x.from === 'Ready'), early = all.filter(x => x.part < 3 || process.env.PLAIN), over = early.filter(x => x.s > MAX), st = a => { const s = a.map(x => x.s).sort((p, q) => p - q); return s.length ? 'middle ' + s[s.length >> 1] + ', longest ' + s[s.length - 1] : '-'; };
  console.log('Ready to next choice: ' + st(rd) + ' s | any tap to next choice: ' + st(all) + ' s | parts 1 and 2: ' + st(early) + ' s, over ' + MAX + ': ' + over.length + ' of ' + early.length);
  console.log('first slipstream offered: ' + R.map(r => 'seed ' + r.sd + ' ' + (r.slip || 'never')).join(', '));
  if (process.env.LINES) { const x = all.sort((p, q) => q.s - p.s).slice(0, +process.env.LINES); x.forEach(x => console.log('--- ' + x.s + ' s, seed ' + x.sd + ' round ' + x.r + ' after ' + x.from + '\n' + x.lines.join('\n'))); }
  console.log((bad || over.length ? 'FAIL ' : 'ok   ') + V + ', ' + Math.round((Date.now() - t0) / 1000) + ' s'); process.exit(bad || over.length ? 1 : 0);
})().catch(e => { console.log('FAIL', e.message.slice(0, 400)); process.exit(1); });
