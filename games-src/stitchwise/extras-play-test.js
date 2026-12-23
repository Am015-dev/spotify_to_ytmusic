// Whole games with the extra boxes, played by real taps only: node extras-play-test.js [WxH] [none|five|solo|both] [classic|fabric] [level] [plain|plan]
// (URL env = served build, SHOTS env = folder for pictures). Taps what is lit; the place of a patch comes from the engine, the patch gets there by
// the Rotate and Flip buttons and by dragging. Prints the touches, the way of the eye, FAIL lines and one summary.
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const size = process.argv[2] || '402x724', what = process.argv[3] || 'both', look = process.argv[4] || 'fabric', lvl = +process.argv[5] || 1, deck = process.argv[6] || 'plain';
const [W, H] = size.split('x').map(Number), touch = W < 900, OUT = process.env.SHOTS || '';
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.log('FAIL', m); } };

(async () => {
  if (OUT) fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch({ executablePath: process.env.PW_CHROME || '/opt/pw-browsers/chromium', args: ['--no-sandbox'] });
  const pg = await (await b.newContext({ viewport: { width: W, height: H }, hasTouch: touch, isMobile: touch, serviceWorkers: 'block' })).newPage(), errs = [];
  pg.on('pageerror', e => errs.push(e.message));
  await pg.addInitScript(lk => {
    if (localStorage.sw_seen) return;
    localStorage.sw_seen = '1'; localStorage.sw_look = lk; localStorage.setItem('gns-prefs', JSON.stringify({ anim: 'fast', ai: 'fast' }));
  }, look);
  await pg.goto(process.env.URL || 'http://127.0.0.1:8731/stitchwise/'); await pg.waitForTimeout(700);
  const way = []; let last = null, n = 0;
  const shot = async k => { if (OUT) await pg.screenshot({ path: path.join(OUT, `${what}-${look}-${size}-${k}.png`) }); };
  const see = p => { if (last) way.push(Math.hypot(p[0] - last[0], p[1] - last[1])); last = p; };
  const at = async (x, y, move) => { if (move) see([x, y]); n++; if (touch) await pg.touchscreen.tap(x, y); else await pg.mouse.click(x, y); };
  const tap = async (s, move) => {
    const e = typeof s === 'string' ? await pg.$(s) : s, r = e && await e.boundingBox();
    if (!r) throw new Error('not there: ' + s);
    ok(r.x > -2 && r.y > -2 && r.x + r.width <= W + 2 && r.y + r.height <= H + 2, 'off screen: ' + s + ' ' + JSON.stringify(r));
    await at(r.x + r.width / 2, r.y + r.height / 2, move);
  };
  const choose = async sel => { const e = await pg.$(sel); await e.scrollIntoViewIfNeeded(); await tap(e); await pg.waitForTimeout(100); };

  await tap('[data-a=start]'); await pg.waitForTimeout(150);
  ok(await pg.getAttribute('#start [role=switch][aria-label="Small ribbon"]', 'aria-checked') === 'true', 'Small ribbon is on by default');
  ok(await pg.getAttribute('#start [role=switch][aria-label="Paper rival"]', 'aria-checked') === 'false', 'Paper rival is off by default');
  await choose('#start .xpresets .btn:has-text("Base box only")');
  for (const [k, nm] of [['five', 'Small ribbon'], ['solo', 'Paper rival']]) {
    const s = `#start [role=switch][aria-label="${nm}"]`;
    ok(await pg.getAttribute(s, 'aria-checked') === 'false', nm + ' is off after Base box only');
    if (what === k || what === 'both') await choose(s);
  }
  if (what === 'solo' || what === 'both') { await choose(`#start [aria-label="Level"] [data-v="${lvl}"]`); await choose(`#start [aria-label="Cards"] [data-v="${deck}"]`); }
  await shot('0-setup'); await choose('#start .menu .btn.go'); await pg.waitForTimeout(150); await shot('1-goal'); await tap('[data-a=goalok]');
  ok(await pg.evaluate(w => (G.five !== undefined) === (w === 'five' || w === 'both') && !!G.solo === (w === 'solo' || w === 'both'), what), 'the chosen boxes are on');

  const done = {}, mark = async (k, c) => { if (c && !done[k]) { done[k] = 1; await shot(k); } };
  let guard = 0, silent = 0, stuck = 0, waits = 0;
  while (guard++ < 400) {
    await pg.waitForFunction(() => document.querySelector('#rvrest') || (G.over && !UI.busy) || (!UI.busy && isHuman(swWho(G)) && !Object.keys(UI.walks || {}).length), null, { timeout: 15000 });
    const st = await pg.evaluate(() => ({
      over: G.over, rest: !!document.querySelector('#rvrest'), pend: !!G.pend, five: G.five, cap: (document.querySelector('#rvrest b') || {}).textContent || '',
      off: document.querySelectorAll('#offers .offer').length, ring: G.ring.length, lit: document.querySelectorAll('#offers .offer.can,[data-a=adv]').length, own: G.owned[1].length, turns: G.turns
    }));
    if (st.rest) {
      ok(st.cap.split(/\s+/).filter(z => /[a-z][a-z]/i.test(z)).length <= 8, 'caption over 8 words: ' + st.cap);
      await mark('2-rival', true); await mark('5-rival-late', st.own >= 5); await tap('#rvrest'); await pg.waitForTimeout(40); continue;
    }
    if (st.over) break;
    if (st.pend) {
      ok(await pg.evaluate(() => [...document.querySelectorAll('#quilt .qc')].every((e, i) => e.classList.contains('tgt') === swPendOk(G, 0, i, G.pend.tool))), 'exactly the squares for the free patch are lit');
      const p = await pg.evaluate(() => { const m = aiMove(G, 'hard', swRng(1)), r = document.querySelectorAll('#quilt .qc')[m.y * 9 + m.x].getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
      await at(p[0], p[1], true); await pg.waitForTimeout(120); continue;
    }
    waits++; ok(st.off === Math.min(st.ring, st.five === 0 ? 4 : 3), 'patches for sale: ' + st.off + ', ribbon ' + st.five);
    await mark('4-four', st.five === 0); await mark('3-mine', st.turns >= 4); if (!st.lit) silent++;
    const m = await pg.evaluate(() => aiMove(G, 'hard', swRng(7 + G.turns)));
    if (m.t !== 'buy') {
      await tap('[data-a=adv]', true); await pg.waitForTimeout(60);
      if (await pg.evaluate(t => G.turns === t, st.turns) && ++stuck > 5) throw new Error('Advance does nothing');
      continue;
    }
    await tap((await pg.$$('#offers .offer'))[m.k], true); await pg.waitForTimeout(60);
    ok(await pg.evaluate(k => UI.sel === k, m.k), 'the touched patch is picked');
    for (let i = 0; i < 9 && await pg.evaluate(o => UI.o !== o, m.o); i++) { await tap(i === 4 ? '[data-a=flip]' : '[data-a=rot]', true); await pg.waitForTimeout(30); }
    const d = await pg.evaluate(m => {
      const Q = document.querySelector('#quilt'), q = Q.getBoundingClientRect(), s = bbox(curCells()), hx = Math.floor(s[0] / 2) + .5, hy = Math.floor(s[1] / 2) + .5;
      const p = (x, y) => [q.left + Q.clientLeft + (x + hx) * UI.cs, q.top + Q.clientTop + (y + hy) * UI.cs];
      return { a: p(UI.gx, UI.gy), b: p(m.x, m.y) };
    }, m);
    if (Math.hypot(d.b[0] - d.a[0], d.b[1] - d.a[1]) > 1) { see(d.b); n++; await pg.mouse.move(d.a[0], d.a[1]); await pg.mouse.down(); await pg.mouse.move((d.a[0] + d.b[0]) / 2, (d.a[1] + d.b[1]) / 2); await pg.mouse.move(d.b[0], d.b[1]); await pg.mouse.up(); }   // it lies there already: a tap would turn it
    ok(await pg.evaluate(m => UI.o === m.o && UI.gx === m.x && UI.gy === m.y, m), 'turned and dragged to its place'); await tap('[data-a=sew]', true); await pg.waitForTimeout(60);
  }

  await pg.waitForSelector('#rs .rvban.on', { timeout: 12000 }); await pg.waitForTimeout(300); await shot('6-result');
  await pg.click('#rs details summary'); await pg.waitForTimeout(150); await shot('7-details');
  const end = await pg.evaluate(() => ({ s: [swScore(G, 0), swScore(G, 1)].map(c => c.total), shown: [...document.querySelectorAll('#rs .rvt')].map(e => +e.textContent), turns: G.turns, bad: swCheck(G) }));
  ok(end.s.join() === end.shown.join(), 'the shown sums are the engine sums ' + JSON.stringify(end)); ok(!end.bad, end.bad);
  ok(!errs.length, 'page errors ' + errs.slice(0, 2)); ok(!silent, 'waits without a lit thing: ' + silent);
  way.sort((x, y) => x - y); const far = touch ? 362 : 700;
  console.log(`${fails ? 'FAIL' : 'PASS'} extras-play ${what} ${look} ${size} level ${lvl} ${deck}: ${end.turns} moves, ${n} touches, ${end.s.join(':')}, eye median ${Math.round(way[way.length >> 1])} longest ${Math.round(way[way.length - 1])} px, over ${far}: ${way.filter(x => x > far).length} of ${way.length}, ${waits} waits, ${silent} without a lit thing`);
  await b.close(); process.exit(fails ? 1 : 0);
})().catch(e => { console.log('FAIL extras-play', what, size, 'stopped:', e.message.slice(0, 300)); process.exit(1); });
