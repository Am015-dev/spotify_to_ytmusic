// First flight: the space the guidance line names is the space "What should I do?" rings, over 200+ positions; a lost flight names who and what saves.
// node aim-test.js [built.html]   (default: final-approach.html next to this file)
const PW = require('playwright'), fs = require('fs'), path = require('path');
const html = fs.readFileSync(process.argv[2] || path.join(__dirname, 'final-approach.html'));
(async () => {
  const b = await PW.chromium.launch(fs.existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {}); let bad = [], n = 0, lost = null;
  const ctx = await b.newContext({ viewport: { width: 402, height: 724 }, isMobile: true, hasTouch: true });
  await ctx.route('**/*', r => new URL(r.request().url()).host === 'gns.test' ? r.fulfill({ status: 200, contentType: 'text/html', body: html }) : r.abort());
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://gns.test/?seed=77'); await p.waitForTimeout(800);
  const out = await p.evaluate(() => {
    const seen = new Set(), bad = []; let rnd = 12345, games = 0, checked = 0;
    const R = a => a[(rnd = (rnd * 48271) % 2147483647) % a.length];
    const names = t => /^Spend coffee/.test(t) ? [] : [['axis', /axis/i], ['engines', /engines?\b/i], ['radio', /radio/i], ['conc', /coffee/i], ['gear', /gear/i], ['flaps', /flap/i], ['brakes', /brake/i]].filter(x => x[1].test(t)).map(x => x[0]);
    const line = () => (document.querySelector('#prompt') || {}).textContent || '';
    AIDELAY = 1e9;
    while (seen.size < 220 && games < 400) {
      games++; tutStart(); let guard = 0;
      while (!G.result && guard++ < 80) {
        clearTimeout(UI.tm); UI.hold = null; UI.busy = false; UI.flash = null;
        if (G.phase === 'brief') { if (!G.ready[0]) commit(0, { t: 'ready' }); else commit(1, { t: 'ready' }); continue; }
        const v = G.pend ? FA.pending(G)[0] : G.turn;
        if (v !== 0) { const m = FA.AI.move(G, v, 'normal', { noMC: true }); commit(v, m); continue; }
        if (!G.pend) {
          const free = FA.unusedDice(G, 0); UI.sel = R([-1, -1, -1].concat(free.map((d, i) => typeof d === 'number' ? d : i))); if (!G.dice[0][UI.sel] || G.dice[0][UI.sel].u) UI.sel = -1; UI.askWhy = null; UI.cpt = null; render();
          const key = [G.round, JSON.stringify(G.slots), G.dice[0].map(d => d.u ? 0 : d.v).join(''), UI.sel].join('|');
          const before = line(), btn = document.querySelector('#acts [data-a=ask]');
          if (btn && !seen.has(key)) {
            seen.add(key); btn.click(); const c = UI.cpt, after = line(), ring = document.querySelector('.ffspot');
            if (c) {
              checked++; const g = FA.SLOT[c.k].grp, said = names(after);
              if (said.length && !said.includes(g)) bad.push('line "' + after + '" but ring on ' + c.k);
              else if (ring && ring.matches('.slot') && FA.SLOT[ring.dataset.slot].grp !== g) bad.push('yellow ring ' + ring.dataset.slot + ', green ' + c.k + ' (line was "' + before + '")');
            }
          }
        }
        const all = FA.validMoves(G, 0).filter(m => m.t === 'place' && !m.c || m.t === 'toss' || m.t === 'rrpick'); if (!all.length) break; UI.sel = -1; commit(0, R(all));
      }
    }
    return { positions: seen.size, checked, bad: [...new Set(bad)] };
  });
  // the filmed loss: planes on my space, my 6 on Engines
  const s = await p.evaluate(() => {
    tutStart(); clearTimeout(UI.tm); G.phase = 'place'; G.turn = 0; G.round = 2; G.pl.pos = 3; G.planes[2] = 2; G.slots = {}; G.dice = [6, 2].map(v => [0, 1, 2, 3].map(() => ({ v, u: false })));
    const m = { t: 'place', d: 0, to: 'en0', c: 0 }; const warn = typeof dooms === 'function' ? dooms(0, m) : null;
    G.slots = { ax0: { s: 0, v: 3 }, ax1: { s: 1, v: 3 }, en0: { s: 0, v: 6 } }; G.dice = [[{ v: 6, u: true }], [{ v: 2, u: true }]]; FA._.endRound(G);
    return { warn, story: G.result && (typeof missStory === 'function' ? missStory(G.result) : G.result.msg) };
  });
  await b.close();
  console.log('positions ' + out.positions + ', rings checked ' + out.checked + ', mismatches ' + out.bad.length); out.bad.slice(0, 6).forEach(x => console.log('  ' + x));
  console.log('warn: ' + s.warn + '\nstory: ' + s.story); errs.slice(0, 3).forEach(e => console.log('pageerror ' + e));
  const ok = out.positions >= 200 && out.checked >= 150 && !out.bad.length && !errs.length && /hit the planes on 3/.test(s.warn || '') && /Ravi left it empty/.test(s.story || '');
  console.log(ok ? 'aim: ok' : 'aim: FAIL'); process.exit(ok ? 0 : 1);
})();
