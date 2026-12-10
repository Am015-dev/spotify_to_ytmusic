// FULL RUN player: plays whole quick games through the real page (WHP.act = the same path a tap takes), you vs Juniper (Normal),
// in WebKit (iPhone 15 profile, the owner's Safari engine) or Chromium PC, motion on. Every human turn: alignment audit + animal
// containment (tests/comp-check.js functions) and page errors; a frame every --every human turns goes to --out for a strip.
//   PLAYWRIGHT_BROWSERS_PATH=/tmp/pwwk node tests/run-play.js --webkit [--runs 3] [--policy normal|random] [--out dir] [--every 6]
//   node tests/run-play.js --pc ...
// --policy random: the human side plays random legal moves (random taps lose: expect a loss every run).
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..', '..');
const { chromium, webkit, devices } = require(path.join(ROOT, 'games-src', 'node_modules', 'playwright'));
const a = process.argv.slice(2), arg = (k, d) => { const i = a.indexOf(k); return i > -1 ? a[i + 1] : d; };
const WK = a.includes('--webkit'), pc = a.includes('--pc'), RUNS = +arg('--runs', 3), SEED0 = +arg('--seed', 101), POL = arg('--policy', 'normal'), OUT = arg('--out', ''), EVERY = +arg('--every', 6);
const file = path.join(ROOT, 'games-src', 'wildhaven', 'wildhaven.html');
const src = fs.readFileSync(path.join(__dirname, 'comp-check.js'), 'utf8');
const grab = (name) => src.slice(src.indexOf('const ' + name + ' = ') + ('const ' + name + ' = ').length, src.indexOf('\n};', src.indexOf('const ' + name + ' = ')) + 2);
const ALIGN = grab('ALIGN'), CONTAIN = grab('CONTAIN');
let fails = 0; const bad = m => { fails++; console.log('FAIL ' + m); };
(async () => {
  const b = WK ? await webkit.launch() : await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const ctx = await b.newContext(WK ? { ...devices['iPhone 15'] } : pc ? { viewport: { width: 1366, height: 768 } } : { viewport: { width: 402, height: 874 }, isMobile: true, hasTouch: true });
  const pg = await ctx.newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.route('http://wh.test/**', r => { const u = new URL(r.request().url()); const f = u.pathname === '/' ? file : path.join(ROOT, 'games', 'wildhaven', u.pathname);
    if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' }); r.fulfill({ status: 200, body: fs.readFileSync(f), contentType: f.endsWith('.webp') ? 'image/webp' : 'text/html' }); });
  await pg.addInitScript(() => { try { localStorage.clear(); localStorage.setItem('wh-speed', 'instant'); localStorage.setItem('wh-fx', '1'); } catch (e) { } });
  await pg.goto('http://wh.test/?fx=1'); await pg.waitForTimeout(800);
  const tag = WK ? 'wk' : pc ? 'pc' : 'ph', res = [];
  for (let run = 0; run < RUNS; run++) {
    await pg.evaluate(seed => { try { GX.close(); } catch (e) { } document.querySelector('#wh-title').hidden = true; window.__rng = seed;
      WHP.load(WH.newGame({ players: 2, seed, seats: [{ ai: null, name: 'You' }, { ai: 'normal', name: 'Juniper' }] }), {}); }, SEED0 + run * 17);
    await pg.waitForTimeout(400);
    let turns = 0, shots = 0, alignBad = 0, containBad = 0, lastTurn = -1, stall = 0;
    for (let step = 0; step < 4000; step++) {
      const st = await pg.evaluate(() => { try { GX.close(); } catch (e) { } const bk = document.querySelector('#wh-brkgo'); if (bk) bk.click(); const G = WHP.game(); if (!G) return { none: 1 }; if (G.over) return { over: 1 }; const t = G.pend[G.pend.length - 1]; return { mine: t && !G.seats[t.seat].ai && !WHP.state().ai, k: t && t.k, turn: G.turn }; });
      if (st.none) { bad(`run ${run}: no game on the table`); break; }
      if (st.over) break;
      if (!st.mine) { await pg.waitForTimeout(40); if (++stall > 600) { bad(`run ${run}: rival turn stalled`); break; } continue; }
      stall = 0;
      if (st.k === 'turn' && st.turn !== lastTurn) {
        lastTurn = st.turn; turns++;
        await pg.waitForTimeout(120);
        const A = await pg.evaluate(`(${ALIGN})(${pc ? 16 : 8})`); if (A.v.length) { alignBad++; if (alignBad <= 3) bad(`run ${run} turn ${turns}: ${A.v.slice(0, 2).join(' | ')}`); }
        const C = await pg.evaluate(`(${CONTAIN})()`); if (C.bad.length) { containBad++; if (containBad <= 3) bad(`run ${run} turn ${turns}: animal outside its cell: ${C.bad[0]}`); }
        if (OUT && turns % EVERY === 1) { fs.mkdirSync(OUT, { recursive: true }); await pg.screenshot({ path: path.join(OUT, `${tag}-r${run}-t${String(turns).padStart(3, '0')}.jpg`), type: 'jpeg', quality: 55 }); shots++; }
      }
      await pg.evaluate(pol => { const G = WHP.game(), L = WH.legal(G); let m; if (pol === 'random') { window.__rng = (window.__rng * 1103515245 + 12345) % 2147483648; m = L[window.__rng % L.length]; } else m = WHAI.choose(G, 'normal'); WHP.act(m); }, POL);
      await pg.waitForTimeout(15);
    }
    const end = await pg.evaluate(() => { const G = WHP.game(); return { over: G.over, sc: G.pl.map((p, i) => WH.vp ? WH.vp(G, i) : 0), winner: G.winner }; });
    if (OUT) { await pg.waitForTimeout(3000); await pg.screenshot({ path: path.join(OUT, `${tag}-r${run}-end.jpg`), type: 'jpeg', quality: 55 }); }
    const won = end.winner === 0 || (Array.isArray(end.winner) && end.winner.includes(0));
    res.push(won); console.log(`run ${run}: ${end.over ? 'finished' : 'NOT finished'} after ${turns} of your turns, score ${end.sc.join(' - ')}, ${won ? 'you won' : 'Juniper won'}; align issues ${alignBad}, containment issues ${containBad}`);
    if (!end.over) bad(`run ${run} did not finish`);
  }
  if (POL === 'random' && res.some(Boolean)) bad('a random-move player won a game');
  if (errs.length) bad('page errors: ' + [...new Set(errs)].slice(0, 3).join(' | '));
  console.log(`${tag} ${POL}: ${res.filter(Boolean).length}/${res.length} won. ` + (fails ? `RUN-PLAY FAIL (${fails})` : 'RUN-PLAY PASS'));
  await b.close(); process.exit(fails ? 1 : 0);
})();
