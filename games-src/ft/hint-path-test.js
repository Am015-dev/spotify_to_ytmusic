// HINT PATH TEST: plays seeded games; at every human decision (bid, move, take, sell) it reads the hint (hlpAdvice + hlpSuggest text), carries it out
// exactly as shown, and checks: legal, affordable, fresh (not stale), the drawn walk path is the one played and ends where the text says, text names tile/people.
//   node hint-path-test.js [seeds=4]      Exit 1 on any problem. Needs the build in games-src/.staging (build-all.py --quick sands-of-qamar).
const path = require('path');
const PW = (() => { try { return require('playwright'); } catch (e) { return require(path.join(__dirname, '..', 'node_modules', 'playwright')); } })();
const gx = require(path.join(__dirname, '..', 'scripts', 'gx-serve.js'));
const SEEDS = +process.argv[2] || 4;
(async () => {
  const url = await gx.url('sands-of-qamar', {});
  const b = await PW.chromium.launch({ executablePath: process.env.PW_CHROME || undefined });
  const ctx = await b.newContext({ viewport: { width: 402, height: 874 }, hasTouch: true, isMobile: true });
  const p = await ctx.newPage(); const probs = [];
  p.on('pageerror', e => probs.push('PAGE ERROR ' + e.message));
  await p.goto(url); await p.waitForTimeout(1200);
  await p.evaluate(() => { try { localStorage.clear(); } catch (e) { } }); await p.reload(); await p.waitForTimeout(1200);
  let checks = 0;
  for (let s = 1; s <= SEEDS; s++) {
    const r = await p.evaluate(async seed => {
      ANIM = 0; AIDELAY = 0; window.__W = []; setSeed(seed * 7919); UI.setup.np = 2; UI.setup.seats = ['human', 'ai']; beginGame(); UI.modal = null; render();
      const bad = [], N = { n: 0 }; const say = m => { if (bad.length < 12) bad.push('seed ' + seed + ' r' + G.round + ' ' + G.phase + '/' + G.step + ': ' + m) };
      const wait = ms => new Promise(r => setTimeout(r, ms));
      const fresh = () => { const k = HPL.k, m = JSON.stringify(HPL.m); HPL.k = ''; const f = JSON.stringify(hlpAdvice()); return f === m ? null : f };   // cached advice must equal a fresh one
      const tn = i => TSHORT[G.board[i].k];
      let guard = 0;
      while (!G.over && guard++ < 1500) {
        const s = sideToAct(); if (s < 0) break; const hp = P(s);
        if (!hp.human) { go(aiMove(s)); continue }
        render(); if (hlpBusy()) { go(aiMove(s)); continue } const m = hlpAdvice(); N.n++;
        if (!m) { say('no advice for the human'); go(aiMove(s)); continue }
        if (!validMoves(s).some(x => same(x, m))) say('advice is not a legal move ' + JSON.stringify(m));
        const st = hlpSuggest(); const why = st && st.why || '';
        if (!why) say('no hint text for ' + JSON.stringify(m) + ' el=' + !!hlpEl(m) + ' acts=' + (document.getElementById('acts') || {}).innerHTML.replace(/<[^>]+>/g, '|').slice(0, 200) + ' why=' + hlpWhy(m, hp));
        if (/emoji|undefined|NaN|\bA (Advisor|Elder)/.test(why) || /[\u{1F300}-\u{1FAFF}←-➿]/u.test(why)) say('bad text: ' + why);
        if (window.__W) __W.push(why); const fr = fresh(); if (fr) say('stale advice ' + JSON.stringify(m) + ' vs fresh ' + fr);
        if (m.act === 'bid') {
          const cost = bidPrice(hp, m.spot, m.fk || 0); if (cost > hp.coins) say('bid costs ' + cost + ' but you have ' + hp.coins);
          if (!/\d/.test(why) && G.track[m.spot].cost) say('bid text names no coins: ' + why);
          go(m); continue }
        if (m.act === 'start') {
          if (!new RegExp(tn(m.tile).slice(0, 4)).test(why)) say('lift text does not name the tile ' + tn(m.tile) + ': ' + why);
          go(m); render();
          // the walk: the hint must draw the numbered path, name its end, and playing it must end there
          const hand = G.move.hand.length; const w = hlpSuggest(); await wait(30); render();
          if (hand >= 2) {
            const nums = [...document.querySelectorAll('#grid .f3num:not(.f3alt)')].length; const pl = F3.plan;
            if (!pl) say('walk hint draws no path: ' + (w && w.why));
            else {
              if (nums !== hand) say('drawn path has ' + nums + ' numbers for ' + hand + ' people');
              if (pl.steps.length !== hand) say('plan has ' + pl.steps.length + ' drops for ' + hand + ' people');
              const w2 = hlpSuggest(); if (!w2 || !new RegExp(tn(pl.e).slice(0, 4)).test(w2.why)) say('walk text does not name the end tile ' + tn(pl.e) + ': ' + (w2 && w2.why));
              const e = pl.e, c = pl.c, n = pl.n; f3Go(); for (let i = 0; i < 40 && G.move; i++) await wait(10);
              if (G.move) say('walk did not finish');
              else if (!G.act || G.act.tile !== e || G.act.color !== c) say('walk ended on ' + (G.act && G.act.tile) + '/' + (G.act && G.act.color) + ' not ' + e + '/' + c);
              else if (G.act.n !== n) say('claimed ' + n + ' people, got ' + G.act.n) }
          } else if (!w || !w.why) say('no hint on the single-person walk: ' + JSON.stringify(hlpAdvice()));
          let k = 0; while (G.move && k++ < 12) { const a = hlpAdvice(); if (!a) { go(aiMove(s)); } else go(a) }
          continue }
        go(m) }
      return { bad, n: N.n, over: !!G.over, W: window.__W } }, s);
    if (process.env.SHOW) r.W.forEach(w => console.log('  > ' + w)); checks += r.n; probs.push(...r.bad); if (!r.over) probs.push('seed ' + s + ': game did not reach the end');
  }
  console.log('hint-path-test decisions ' + checks + (probs.length ? ' PROBLEMS' : ' PASS')); probs.forEach(x => console.log(' - ' + x));
  await b.close(); process.exit(probs.length ? 1 : 0);
})();
