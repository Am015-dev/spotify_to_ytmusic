// HINT LOOK TEST: at 402x874 touch, at each kind of human decision, tapping "What should I do?" must not move or resize any tile (<=1 px),
// the bubble must not cover a highlighted tile, a walk hint draws the route (start ring, numbers >=22 px, line, end), Take/Sell/Bid ring their target,
// tapping the ringed start tile lifts there and keeps the route as the plan, and dismissing clears the marks.
//   node hint-look-test.js [seeds=2]   Exit 1 on any problem. Needs the build in games-src/.staging (build-all.py --quick sands-of-qamar).
const path = require('path');
const PW = (() => { try { return require('playwright'); } catch (e) { return require(path.join(__dirname, '..', 'node_modules', 'playwright')); } })();
const gx = require(path.join(__dirname, '..', 'scripts', 'gx-serve.js'));
const SEEDS = +process.argv[2] || 2;
(async () => {
  const url = await gx.url('sands-of-qamar', {});
  const b = await PW.chromium.launch({ executablePath: process.env.PW_CHROME || undefined });
  const ctx = await b.newContext({ viewport: { width: 402, height: 874 }, hasTouch: true, isMobile: true });
  const p = await ctx.newPage(); const probs = []; const say = m => { if (probs.length < 30) probs.push(m) };
  p.on('pageerror', e => say('PAGE ERROR ' + e.message));
  await p.goto(url); await p.waitForTimeout(1200);
  await p.evaluate(() => { try { localStorage.clear(); } catch (e) { } }); await p.reload(); await p.waitForTimeout(1200);
  const rects = () => p.evaluate(() => [...document.querySelectorAll('#grid [data-tile]')].map(e => { let x = 0, y = 0, q = e; while (q) { x += q.offsetLeft; y += q.offsetTop; q = q.offsetParent } return [x, y, e.offsetWidth, e.offsetHeight] }));   // layout box (a glow pulse transform is not a shift)
  const moved = (a, c) => a.length !== c.length ? 99 : a.filter((r, i) => r.some((v, k) => Math.abs(v - c[i][k]) > 1)).length;
  const look = () => p.evaluate(() => {
    const bub = document.querySelector('.gxh-bulbb.on'); const br = bub && bub.getBoundingClientRect();
    const hl = [...document.querySelectorAll('#grid .f3start,#grid .f3last,#grid .hlptgt')].concat([...document.querySelectorAll('#grid .f3num:not(.f3alt)')].map(x => x.parentElement));
    const cover = br ? hl.filter(e => { const r = e.getBoundingClientRect(); return r.left < br.right - 1 && r.right > br.left + 1 && r.top < br.bottom - 1 && r.bottom > br.top + 1 }).length : 0;
    const nums = [...document.querySelectorAll('#grid .f3num:not(.f3alt)')]; const minB = nums.length ? Math.min(...nums.map(x => x.getBoundingClientRect().width)) : 0;
    return { bub: !!bub, cover, nums: nums.length, minB, line: !!document.getElementById('f3line'), start: !!document.querySelector('#grid .f3start'), end: !!document.querySelector('#grid .f3last'), tgt: document.querySelectorAll('.hlptgt').length, why: bub ? bub.textContent : '' } });
  for (let s = 1; s <= SEEDS; s++) {
    await p.evaluate(seed => { ANIM = 0; AIDELAY = 0; setSeed(seed * 7919); UI.setup.np = 2; UI.setup.seats = ['human', 'ai']; beginGame(); UI.modal = null; HINTS.on = true; render() }, s);
    const seen = {};
    for (let i = 0; i < 1500; i++) {
      const k = await p.evaluate(() => { if (!G || G.over) return 'over'; const s = sideToAct(); if (s < 0) return 'over'; if (!P(s).human) { go(aiMove(s)); return '' } render(); if (hlpBusy()) { go(aiMove(s)); return '' } const m = hlpAdvice(); if (!m) { go(aiMove(s)); return '' } return m.act + (m.act === 'step' && f3Mine() ? 'W' : '') });
      if (k === 'over') break; if (!k) continue;
      if (!seen[k]) {
        seen[k] = 1; await p.evaluate(() => render()); await p.waitForTimeout(250); const tag = 'seed ' + s + ' ' + k + ': ';
        const r0 = await rects(); const btn = await p.$('#whatbtn');
        if (btn && await btn.isVisible()) {
          await p.evaluate(() => { window.__dbg0 = [...document.querySelectorAll('#bd > *, #table > *, #gw > *')].map(e => (e.id || e.className).toString().slice(0, 12) + ':' + Math.round(e.getBoundingClientRect().height)).join(' ') }); await btn.tap(); await p.waitForTimeout(450); const r1 = await rects(); const L = await look(); const n = moved(r0, r1);
          if (n) { say(tag + n + ' tiles moved or resized when the hint opened'); if (process.env.DBG) console.log(tag, JSON.stringify(r0[0]), JSON.stringify(r1[0]), JSON.stringify(r0.map((r,i)=>[i,r1[i]]).filter(([i,q])=>r0[i].some((v,k)=>Math.abs(v-q[k])>1)).slice(0,2)), await p.evaluate(() => window.__dbg0 + ' || ' + [...document.querySelectorAll('#bd > *, #table > *, #gw > *')].map(e => (e.id || e.className).toString().slice(0, 12) + ':' + Math.round(e.getBoundingClientRect().height)).join(' '))) }
          if (L.bub && L.cover) say(tag + 'hint bubble covers ' + L.cover + ' highlighted tile(s)');
          if (L.bub && (k === 'start' || k === 'stepW')) { if (!L.nums || !L.line || !L.start || !L.end) say(tag + 'route not drawn ' + JSON.stringify(L)); if (L.minB < 22) say(tag + 'step badge ' + L.minB + ' px'); }
          if (L.bub && /^(bid|sell|tribe|tile)$/.test(k) && !L.tgt) say(tag + 'hint target not ringed');
          if (L.bub && k === 'start') {   // the ringed start tile is the real move
            const t = await p.evaluate(() => { const e = document.querySelector('#grid .f3start'); return e ? +e.dataset.tile : -1 });
            const box = await (await p.$('#grid [data-tile="' + t + '"]')).boundingBox(); await p.touchscreen.tap(box.x + box.width / 2, box.y + box.height * .7); await p.waitForTimeout(400);
            const st = await p.evaluate(t => ({ lifted: !!G.move && G.move.path[0] === t, plan: !!(F3.plan && f3Live()), many: !!G.move && G.move.hand.length >= 2 }), t);
            if (!st.lifted) say(tag + 'tap on the ringed start tile did not lift there');
            else if (st.many && !st.plan) say(tag + 'route was not kept after the lift');
          } else if (L.bub) {
            await p.evaluate(() => { const b = document.querySelector('.gxh-bulbb.on'); if (b) { b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: b.getBoundingClientRect().left + 5, clientY: b.getBoundingClientRect().top + 5 })); b.click(); document.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })) } }); await p.waitForTimeout(350);
            const L2 = await look(); if (n === 0 && moved(r0, await rects())) say(tag + 'tiles moved when the hint closed');
            if (!L2.bub && L2.tgt) say(tag + 'target ring stays after dismiss');
          }
        } else say(tag + 'no What should I do? button');
      }
      await p.evaluate(async () => { if (!G || G.over) return; const s = sideToAct(); if (s < 0 || !P(s).human) return; if (f3Live()) { f3Go(); for (let i = 0; i < 40 && G.move; i++) await new Promise(r => setTimeout(r, 20)); return } go(hlpAdvice() || aiMove(s)) });
    }
    console.log(' seed ' + s + ' kinds ' + Object.keys(seen).join(','));
  }
  console.log('hint-look-test' + (probs.length ? ' PROBLEMS' : ' PASS')); probs.forEach(x => console.log(' - ' + x));
  await b.close(); process.exit(probs.length ? 1 : 0);
})();
