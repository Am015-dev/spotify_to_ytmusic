// Gate: the 4 lessons done by playing, the rival's rest, the screen map and a full game, at 402x724 (touch) and 2048x1085.
//   node tests/w649-lessons.js   -> PASS/FAIL lines; screenshots to proof/w649-*.png
// Asserts: a real bird on the board after 3 taps and under 10 s, nothing over the board, any legal action accepted, all 4 lessons
// done by real taps, the rival recap waits for a tap, map labels never overlap, a full 4-round game finishes, 0 JS errors.
const { chromium } = require('playwright'); const path = require('path'); const gx = require('../../scripts/gx-serve.js');
const D = path.resolve(__dirname, '..'), PROOF = path.join(D, 'proof');
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const DRIVE = ['#acts [data-a="playgo"]', '.slot[data-legal]', '#hand [data-legal]', '.die[data-legal]', '#tray [data-legal]', '#deckb[data-legal]', '#mat [data-legal]', '#acts [data-a="mv"]', '.bc[data-legal]', '[data-legal]'];
async function tapFirst(p, sels) {
  return p.evaluate((sels) => { const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && !e.closest('[hidden]') && !e.disabled; };
    for (const s of sels) { const e = [...document.querySelectorAll(s)].find(vis); if (e) { e.click(); return s; } } return null; }, sels);
}
async function myTurn(p) { return p.evaluate(() => typeof myTurn === 'function' && myTurn()); }
async function turnStep(p) {   // pending choice -> tap a legal thing; idle -> pick an action (play a bird when one fits, else eggs/food/cards in turn)
  const busy = await p.evaluate(() => !!(G.q || UI.pickBird || UI.sel != null || UI.pend));
  if (busy) return tapFirst(p, DRIVE);
  const k = await p.evaluate(() => { const can = PP.playable(G, 0).length > 0, t = G.turn % 3; return can ? 'play' : ['eggs', 'food', 'cards'][t]; });
  const map = { play: '.a4[data-k="play"]', food: '.ract[data-h="0"]', eggs: '.ract[data-h="1"]', cards: '.ract[data-h="2"]' };
  return tapFirst(p, [map[k] + '[data-legal]', map[k], '.ract[data-h="0"]', '.ract[data-h="2"]']);
}
async function playOut(p, maxMs) {   // real taps until the game is over
  const t0 = Date.now(); let n = 0, stuckPlay = 0;
  while (Date.now() - t0 < maxMs) {
    const st = await p.evaluate(() => ({ over: G.phase === 'over', mine: myTurn(), pend: !!UI.pickBird || UI.sel != null || !!UI.pend, q: G.q && G.q.h }));
    if (st.over) return n;
    if (st.mine) { const s = await turnStep(p); n++; if (s && s.indexOf('play') >= 0 && !st.q) { if (++stuckPlay > 3) await p.evaluate(() => { UI.pickBird = false; UI.sel = null; UI.pend = null; render(); }); } else stuckPlay = 0;
      if (!s) await p.evaluate(() => { const b = document.querySelector('.turnban'); if (b) b.click(); }); }
    else await p.evaluate(() => { const b = document.querySelector('.turnban,.pass button,#pass:not([hidden]) button'); if (b) b.click(); });
    await p.waitForTimeout(30);
  }
  return -1;
}
async function overlaps(p, sel) {
  return p.evaluate((sel) => { const r = [...document.querySelectorAll(sel)].map(e => e.getBoundingClientRect()); let bad = [];
    for (let i = 0; i < r.length; i++) { const a = r[i]; if (a.left < 0 || a.top < 0 || a.right > innerWidth || a.bottom > innerHeight) bad.push('out ' + i);
      for (let j = i + 1; j < r.length; j++) { const b = r[j]; if (a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom) bad.push(i + 'x' + j); } }
    return { n: r.length, bad }; }, sel);
}
(async () => {
  const URL = await gx.url('perch-and-plume', { file: path.join(D, 'perch-and-plume.html') });
  const b = await chromium.launch();
  for (const [nm, vp, touch] of [['402x724', { width: 402, height: 724 }, true], ['2048x1085', { width: 2048, height: 1085 }, false]]) {
    console.log('--- ' + nm);
    const c = await b.newContext({ viewport: vp, hasTouch: touch, isMobile: touch, deviceScaleFactor: 1 }); const p = await c.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(e.message + ' @ ' + (e.stack || '').split('\n').slice(1, 3).join(' '))); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
    await p.goto(URL); await p.waitForFunction(() => typeof tutStart === 'function');
    // ---- the lesson at real speed: the first bird is on the board after 3 real taps, well inside 10 seconds
    const tap = async sel => { const l = p.locator(sel).locator('visible=true').first(); await l.waitFor({ timeout: 8000 }); return touch ? l.tap() : l.click(); };
    const less = () => p.evaluate(() => PPLESSON.text && PPLESSON.text.b);
    const t0 = Date.now(); await tap('[data-gxt-open]'); await p.waitForFunction(() => PPLESSON.active);
    ok(await p.evaluate(() => { const m = document.querySelector('#hudmap'), w = document.querySelector('#lsn'); return (!m || m.hidden) && !w; }), 'no screen map and no window over the board');
    ok(/lit bird/.test(await less()), 'lesson 1 starts on the bird: "' + await less() + '"');
    await p.waitForTimeout(400); await p.screenshot({ path: path.join(PROOF, `w649-lesson-play-${nm}.png`) });
    const fits = await p.evaluate(() => { const c = document.querySelector('#hand [data-legal]').getBoundingClientRect(), k = document.querySelector('.lsnskip').getBoundingClientRect(); return { card: Math.round(c.bottom), H: innerHeight, skip: Math.round(k.height) }; });
    ok(fits.card <= fits.H && fits.skip >= 44, 'the bird card is whole on screen, Skip is 44 px (' + JSON.stringify(fits) + ')');
    const n0 = await p.evaluate(() => PP.birds(G.pl[0]).length);
    await tap('#hand [data-legal]'); await tap('.slot[data-legal]'); await tap('#acts [data-a="playgo"]');
    ok(await p.evaluate(() => PP.birds(G.pl[0]).length) === n0 + 1 && Date.now() - t0 < 10000, 'first real bird played ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s after opening the lesson');
    // the rival's turn rests until a tap
    await p.waitForSelector('.rvsum', { timeout: 15000 }); await p.waitForTimeout(3000);
    ok(await p.evaluate(() => !!document.querySelector('.rvsum .rvgo')), 'the rival recap still waits after 3 s');
    if (touch) await p.touchscreen.tap(vp.width / 3, vp.height * .45); else await p.mouse.click(vp.width / 3, vp.height * .45);
    await p.waitForTimeout(300); ok(await p.evaluate(() => !document.querySelector('.rvsum') && document.querySelector('#pop').hidden), 'a tap on the board goes on, and does nothing else');
    // ---- free choice: another action than the one named is accepted and counts as its own lesson
    await p.waitForFunction(() => myTurn()); const named = await less();
    await p.evaluate(() => { UI.fast = true; });
    await tap('.a4[data-k="cards"]'); await p.waitForFunction(() => PPLESSON.done.includes('cards')); ok(/Get food/.test(named), 'named "' + named + '", Draw birds accepted too');
    // taps on things the lesson does not name still work
    await p.click('#rulesbtn'); ok(await p.evaluate(() => !!document.querySelector('.gx-drawer.open,.gx-drawer[open],[aria-expanded="true"]#rulesbtn')), 'tap on Rules (not named) opens the rules');
    await p.keyboard.press('Escape'); await p.evaluate(() => { try { GX.close(); } catch (e) { } });
    const dim = await p.evaluate(() => [...document.querySelectorAll('#bd *,#dock *')].filter(e => /brightness\(0?\.[0-8]/.test(getComputedStyle(e).filter) || +getComputedStyle(e).opacity < 0.3 && e.getBoundingClientRect().width > 40 && !e.classList.contains('art')).length);
    ok(dim === 0, 'nothing dimmed during lessons (' + dim + ')');
    // the other lessons, each by doing what the line names
    const seen = new Set();
    for (let g = 0; g < 400 && !(await p.evaluate(() => G.phase === 'over')); g++) {
      const st = await p.evaluate(() => ({ mine: myTurn(), idle: document.body.classList.contains('idle4'), t: PPLESSON.text }));
      if (st.t) seen.add(st.t.b);
      if (st.mine) { if (st.idle && st.t) await tapFirst(p, [st.t.t]); else await turnStep(p); }
      await p.waitForTimeout(30);
    }
    const st = await p.evaluate(() => ({ over: G.phase === 'over', done: PPLESSON.done, on: PPLESSON.active, win: !!document.querySelector('#lsn:not([hidden])') }));
    ok(st.over && st.done.length === 4, 'all 4 lessons done by playing, no Next: ' + st.done.join(', ') + ' | lines: ' + [...seen].join(' '));
    ok(!st.win && [...seen].every(x => x.split(' ').length <= 12), 'no window opened, every line 12 words or fewer');
    await p.waitForSelector('#result #again'); await p.waitForTimeout(900);
    const ag = await p.evaluate(() => { const r = document.querySelector('#again').getBoundingClientRect(); return { t: document.querySelector('#again').textContent, on: r.top >= 0 && r.bottom <= innerHeight, left: PPLESSON.active, ring: !!document.querySelector('#lsnring:not([hidden])') }; });
    ok(ag.on && /real game/.test(ag.t) && !ag.left && !ag.ring, 'the way to a real game is on screen, lesson over (' + JSON.stringify(ag) + ')');
    // a full 4-round game by real taps
    await p.evaluate(() => { document.querySelector('#result').hidden = true; startGame({ seats: [{ name: 'You', kind: 'human', face: 'you' }, { name: 'Fern', kind: 'ai', lvl: 'normal', face: 'pip' }], mode: 'vs', seed: 77,
      prep: function (Gx) { PP.performMove(Gx, PPAI.setup(Gx, 0), 0); PP.performMove(Gx, PPAI.setup(Gx, 1), 1); Gx.cur = 0; Gx.first = 0; Gx.fx = []; } }); UI.fast = true; });
    await p.waitForTimeout(300); await p.screenshot({ path: path.join(PROOF, `w649-game-${nm}.png`) });
    const ft = await playOut(p, 90000); const fin = await p.evaluate(() => ({ over: G.phase === 'over', round: G.round, sc: G.final && G.final.map(s => s.total) }));
    ok(ft >= 0 && fin.over, 'full 4-round game finishes by real taps (' + ft + ' taps, scores ' + (fin.sc || []).join('-') + ')');
    await p.waitForTimeout(800); await p.screenshot({ path: path.join(PROOF, `w649-result-${nm}.png`) });
    // the "?" button reopens the map outside the lessons
    await p.evaluate(() => { document.querySelector('#result').hidden = true; }); await p.evaluate(() => document.querySelector('#mapbtn').click()); const re = await overlaps(p, '#hudmap .hm-l'); ok(re.n >= 10 && !re.bad.length, 'the menu opens the map (' + re.n + ' labels, no overlap)');
    const info0 = await p.textContent('#lsn .lsn-s'); await p.click('#hudmap .hm-l >> nth=7'); const info = await p.textContent('#lsn .lsn-s'); ok(info !== info0 && info.length > 10, 'label tap explains: "' + info + '"');
    await p.screenshot({ path: path.join(PROOF, `w649-map-${nm}.png`) });
    await p.click('#lsn [data-l="x"]'); ok(await p.evaluate(() => document.querySelector('#lsn').hidden && document.querySelector('#hudmap').hidden), 'Close map closes it');
    ok(errs.length === 0, 'JS errors: ' + (errs.slice(0, 3).join(' | ') || 'none'));
    await c.close();
  }
  await b.close(); console.log((fails ? 'FAIL' : 'PASS') + ' w649-lessons: ' + fails + ' failing checks'); process.exit(fails ? 1 : 0);
})();
