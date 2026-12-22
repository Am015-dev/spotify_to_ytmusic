// The rival's turn without any stop (playbook 4.5), phone touch, real speed: plays by itself, rests, stays marked with one line until my first
// move, Show again changes nothing; "wait for my tap" still waits. node test/rival-turn.js [url]   (needs python3 build.py)
const { chromium } = require('playwright'), path = require('path'), assert = require('assert');
const URL = process.argv[2] || 'file://' + path.join(__dirname, '..', '..', 'vale-of-banners', 'vale-of-banners.html');
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 402, height: 724 }, isMobile: true, hasTouch: true });
  const p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); await p.goto(URL);
  const mine = () => p.waitForFunction(() => !G.over && isHuman(VB.actor(G)) && !UI.busy && G.turn > 0, null, { timeout: 60000 });
  const myTurn_ = () => p.evaluate(async () => { for (let i = 0; i < 8 && !G.over && isHuman(VB.actor(G)); i++) { while (UI.busy) await new Promise(r => setTimeout(r, 100)); if (!isHuman(VB.actor(G))) break; await doMove(VB.aiMove(G)); } });
  await p.evaluate(() => { startGame({ n: 2, ai: 'gentle', seed: 40 }); window.R = { caps: [], goon: 0 };
    setInterval(() => { const g = document.getElementById('goon'); if (g && getComputedStyle(g).visibility !== 'hidden') R.goon++; const s = document.getElementById('say'), t = (s ? s.textContent : '').replace(/(, (using|free) | (on|with) a \d)[^:]*?(?=[.:])|[.:].*$/g, '')   /* one move = one step, gains appended or not */, L = R.caps[R.caps.length - 1]; if (!L || L.t !== t) R.caps.push({ t, a: performance.now(), z: performance.now(), his: !isHuman(VB.actor(G)) }); else L.z = performance.now(); }, 50); });
  await myTurn_(); await mine();
  const R = await p.evaluate(() => R), moved = R.caps.filter(c => c.his && /^Azure (takes|builds|sells|buys|hires|loads)/.test(c.t));
  assert.equal(R.goon, 0, 'no "Tap to go on" shown'); assert(moved.length, 'his moves are said');
  for (const c of moved) assert(c.z - c.a >= 1400, c.t + ' stayed only ' + Math.round(c.z - c.a) + ' ms');
  const marks = () => p.evaluate(() => [document.querySelectorAll('.rvm').length, UI.last && UI.last.line, !!document.getElementById('againB')]);
  const M = await marks(); assert(M[0] > 0 && /^Azure /.test(M[1]) && M[2], 'marks, line, Show again: ' + M);
  const snap = () => p.evaluate(() => JSON.stringify(G) + localStorage.getItem('vob_save')), S = await snap();
  await p.tap('#againB'); await p.waitForFunction(() => UI.replay); await p.waitForFunction(() => !UI.replay && !UI.busy, null, { timeout: 60000 });
  assert.equal(await snap(), S, 'Show again changes nothing'); assert.deepEqual(await marks(), M, 'same marks after it');
  await p.evaluate(() => doMove(VB.aiMove(G))); assert.deepEqual(await marks(), [0, null, false], 'my first move clears them');
  await p.evaluate(() => { UI.speed = 'wait'; }); myTurn_().catch(() => {});   /* not awaited: my own End turn may already wait for the tap */
  await p.waitForFunction(() => UI.gate, null, { timeout: 10000 }); const t = await p.textContent('#say'); await p.waitForTimeout(3000);
  assert.equal(await p.textContent('#say'), t, 'waits for my tap'); assert(await p.isVisible('#goon'));
  assert.deepEqual(errs, []); console.log('ok rival turn:', moved.length, 'moves,', M[1]); await b.close();
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
