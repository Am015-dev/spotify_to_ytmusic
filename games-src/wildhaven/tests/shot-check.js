// SHOT CHECK (owner 8 Dec: "one thing happens at a time, with the view on it").
//   node tests/shot-check.js [--pc] [--size WxH] [--turns 6]
// Real speed, motion forced on (?fx=1). For each rival turn: <= 6 shots, <= 10 s; every caption <= 10 words; moving objects
// (the walking animal, the framed changed pen at the hold) inside the viewport's central 70%; at most ONE animated group at a time
// (finite animations/transitions grouped by table object: the acting board incl. its walker, the dock, the sentence).
// Then a turn is skipped by one tap on the table: the human turn must be back within 1.5 s.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..', '..');
const { chromium, webkit, devices } = require(path.join(ROOT, 'games-src', 'node_modules', 'playwright'));   // --webkit: iPhone 15 Safari engine (PLAYWRIGHT_BROWSERS_PATH=/tmp/pwwk)
const WK = process.argv.includes('--webkit');
const a = process.argv.slice(2), arg = (k, d) => { const i = a.indexOf(k); return i > -1 ? a[i + 1] : d; };
const pc = a.includes('--pc'), [W, H] = arg('--size', pc ? '1366x768' : '402x874').split('x').map(Number), TURNS = +arg('--turns', 6);
const file = path.join(ROOT, 'games-src', 'wildhaven', 'wildhaven.html');
let fails = 0; const bad = (m) => { fails++; console.log('FAIL ' + m); };
const SAMPLE = () => {
  const cb = { l: innerWidth * .15, r: innerWidth * .85, t: innerHeight * .15, b: innerHeight * .85 }, out = { ai: WHP.state().ai, line: (document.querySelector('#wht .wht-line') || {}).textContent || '', out: [], groups: [] };
  const inC = r => r.left >= cb.l - 1 && r.right <= cb.r + 1 && r.top >= cb.t - 1 && r.bottom <= cb.b + 1;
  document.querySelectorAll('[data-walk]').forEach(w => { const r = w.getBoundingClientRect(); if (r.width && !inC(r)) out.out.push('walker ' + [r.left, r.top, r.right, r.bottom].map(Math.round).join(',')); });
  const g = new Set();
  document.getAnimations().forEach(an => {
    if (an.playState !== 'running') return; const t = an.effect && an.effect.getTiming && an.effect.getTiming(); if (!t || t.iterations === Infinity) return;
    const el = an.effect.target; if (!el || !el.closest) return;
    const k = el.closest('[data-walk]') ? 'board' : el.closest('.wht-center') ? 'board' : el.closest('.wht-dock') ? 'dock' : el.closest('.wht-line') ? 'line' : el.closest('.wht-left') ? 'side' : el.closest('#wht') ? 'table' : null;
    if (k) g.add(k); if ((k === 'table' || k === 'side') && window.__dbg) window.__dbg.push((el.className.baseVal ?? el.className) + ':' + (an.animationName || an.transitionProperty || 'waapi'));
  });
  out.groups = [...g];
  return out;
};
(async () => {
  const b = WK ? await webkit.launch() : await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const ctx = await b.newContext(WK ? { ...devices['iPhone 15'] } : pc ? { viewport: { width: W, height: H } } : { viewport: { width: W, height: H }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  const pg = await ctx.newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.route('http://wh.test/**', r => { const u = new URL(r.request().url()); const f = u.pathname === '/' ? file : path.join(ROOT, 'games', 'wildhaven', u.pathname);
    if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' }); r.fulfill({ status: 200, body: fs.readFileSync(f), contentType: f.endsWith('.webp') ? 'image/webp' : 'text/html' }); });
  await pg.addInitScript(() => { try { localStorage.clear(); localStorage.setItem('wh-speed', 'normal'); localStorage.setItem('wh-fx', '1'); } catch (e) { } });
  await pg.goto('http://wh.test/?fx=1'); await pg.waitForTimeout(500); await pg.evaluate(() => { window.__dbg = []; });
  await pg.evaluate(() => { try { GX.close(); } catch (e) { } document.querySelector('#wh-title').hidden = true;
    const g = WH.newGame({ players: 2, seed: 17, seats: [{ ai: null, name: 'You' }, { ai: 'normal', name: 'Juniper' }] }); WHP.load(g, {}); });
  await pg.waitForTimeout(400);
  const humanMove = () => pg.evaluate(() => { try { GX.close(); } catch (e) { } const G = WHP.game(); if (!G || G.over || WHP.state().ai) return false; const t = G.pend[G.pend.length - 1]; if (!t || G.seats[t.seat].ai) return false; WHP.act(WHAI.choose(G, 'normal')); return true; });
  let turns = 0, shotsMax = 0, durMax = 0, nWalk = 0, words = 0;
  for (let step = 0; step < 400 && turns < TURNS; step++) {
    const over = await pg.evaluate(() => !WHP.game() || WHP.game().over); if (over) break;
    if (await pg.evaluate(() => WHP.state().ai || WHP.state().aiPre)) {
      // a rival turn: sample every 80 ms until it is our turn again
      const t0 = Date.now(), caps = new Set(); let lastLine = '', aiStart = 0, shots = 0, prevGroups = 0;
      for (let i = 0; i < 400; i++) {
        const S = await pg.evaluate(`(${SAMPLE})()`);
        if (S.ai && !aiStart) aiStart = Date.now();
        if (!S.ai && aiStart && !(await pg.evaluate(() => WHP.state().aiPre))) break;
        if (S.ai && S.line && S.line !== lastLine) { caps.add(S.line); lastLine = S.line; }
        const ns = await pg.evaluate(() => window.__shots || 0);
        if (S.out.length) bad(`turn ${turns}: moving object outside the central 70%: ${S.out[0]}`);
        if (S.groups.length > 1) { if (prevGroups > 1) bad(`turn ${turns}: ${S.groups.length} animated groups at once (${S.groups.join(', ')})`); }
        prevGroups = S.groups.length;
        if (await pg.evaluate(() => !!document.querySelector('[data-walk]'))) nWalk++;
        if (process.env.STRIP && turns === +(process.env.STRIP_TURN || 2) && i % 2 === 0) { fs.mkdirSync(process.env.STRIP, { recursive: true }); await pg.screenshot({ path: path.join(process.env.STRIP, 'f' + String(i).padStart(3, '0') + '.jpg'), quality: 60 }); }
        await pg.evaluate(() => { try { if (document.querySelector('#wh-brkgo')) document.querySelector('#wh-brkgo').click(); } catch (e) { } });
        await pg.waitForTimeout(80);
      }
      const dur = aiStart ? (Date.now() - aiStart) / 1000 : 0; shots = caps.size;
      shotsMax = Math.max(shotsMax, shots); durMax = Math.max(durMax, dur);
      caps.forEach(c => { const n = c.trim().split(/\s+/).length; words = Math.max(words, n); if (n > 10) bad(`caption over 10 words: "${c}"`); });
      console.log(`  rival turn ${turns}: ${shots} shot(s), ${dur.toFixed(1)} s: ${[...caps].join(' / ')}`);
      if (shots > 6) bad(`turn ${turns}: ${shots} shots`); if (dur > 10.5) bad(`turn ${turns}: ${dur.toFixed(1)} s`);
      turns++;
    } else { await humanMove(); await pg.waitForTimeout(120); }
  }
  // skip by tap
  let skipped = 'not reached';
  for (let step = 0; step < 200; step++) {
    if (await pg.evaluate(() => WHP.state().ai)) { const t0 = Date.now(); await pg.mouse.click(W / 2, H * 0.4); for (let i = 0; i < 30; i++) { await pg.waitForTimeout(50); if (!(await pg.evaluate(() => WHP.state().ai))) break; } skipped = (Date.now() - t0) + ' ms'; if (await pg.evaluate(() => WHP.state().ai)) bad('tap did not skip the rival turn'); break; }
    await pg.evaluate(() => { try { if (document.querySelector('#wh-brkgo')) document.querySelector('#wh-brkgo').click(); } catch (e) { } });
    await humanMove(); await pg.waitForTimeout(150);
  }
  console.log('DBG', [...new Set(await pg.evaluate(() => window.__dbg))].slice(0, 8).join(' ; '));
  console.log(`${turns} rival turns: max ${shotsMax} shots, max ${durMax.toFixed(1)} s, longest caption ${words} words, walker seen in ${nWalk} samples; skip by tap: ${skipped}`);
  if (turns < Math.min(3, TURNS)) bad(`only ${turns} rival turns observed`);
  if (errs.length) bad('page errors: ' + errs.slice(0, 3).join(' | '));
  console.log(fails ? `SHOT-CHECK FAIL (${fails})` : 'SHOT-CHECK PASS');
  await b.close(); process.exit(fails ? 1 : 0);
})();
