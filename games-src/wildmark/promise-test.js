// A spot's badge promises a gain; tapping the spot must place the tile turned so that exactly that gain happens.
// Seeds 1..6, phone (touch) and PC (mouse). Usage: node promise-test.js
const { chromium } = require('playwright');
const { EXE } = require('./smoke.js');
const URL = 'file://' + __dirname + '/wildmark.html?dev=1';
const SIZES = [['phone', { width: 402, height: 724 }, true], ['pc', { width: 2048, height: 1085 }, false]];
const SEEDS = [1, 2, 3, 4, 5, 6];

// the number a badge shows: '+3' -> 3, '−1' -> -1, '0' -> 0
const num = s => (s == null ? 0 : parseInt(String(s).replace('\u2212', '-'), 10) || 0);

async function run(b, name, vp, touch) {
  const ctx = await b.newContext({ viewport: vp, hasTouch: touch, isMobile: touch }), p = await ctx.newPage(), errs = [], fails = [];
  p.on('pageerror', e => errs.push(String(e)));
  await p.goto(URL);
  await p.waitForFunction(() => typeof newGame === 'function' && typeof WM === 'object');
  const tap = s => (touch ? p.locator(s).first().tap() : p.locator(s).first().click());
  let checks = 0;
  for (const seed of SEEDS) {
    await p.evaluate(s => {
      newGame({ np: 2, ai: 'gentle', seed: s });
      const g = document.getElementById('goal'); if (g) g.hidden = true;
      document.documentElement.classList.remove('wm-goal');
    }, seed);
    await p.evaluate(i => onMarket('t', i), seed % 4);
    await p.waitForFunction(() => G.stage === 'tile' && !G.over);
    const spots = await p.evaluate(() => WM.spots(G.seats[G.cur].env));
    const two = await p.evaluate(() => G.hold.tile.t.length > 1);
    for (const c of spots) {
      const badge = await p.evaluate(c => {
        const e = document.querySelector('#map g.pvb[data-c="' + c + '"] text');
        return e ? e.textContent : null;
      }, c);
      const want = num(badge);
      const r = await p.evaluate(c => {
        const before = pvScore(G.seats[G.cur].env).total;
        onCell(c, true);
        const gb = document.querySelector('#map g.pvb[data-c="' + UI.ghost.c + '"] text');
        const rot = UI.ghost.rot;
        const C = WM.clone(G); WM.apply(C, { t: 'place', c: c, rot: rot });
        const after = pvScore(C.seats[C.cur].env).total;
        const on = document.querySelector('#acts .rot.on');
        return { ghost: gb ? gb.textContent : null, gain: after - before, on: on ? on.textContent : null, rots: document.querySelectorAll('#acts .rot').length };
      }, c);
      checks++;
      const got = num(r.ghost);
      if (got !== want) fails.push(`seed ${seed} spot ${c}: ghost badge ${r.ghost} != spot badge ${badge || '0'}`);
      if (r.gain !== want) fails.push(`seed ${seed} spot ${c}: score rises ${r.gain}, badge says ${want}`);
      if (two) {
        if (r.rots !== 6) fails.push(`seed ${seed} spot ${c}: ${r.rots} point buttons, want 6`);
        if (r.on !== r.ghost) fails.push(`seed ${seed} spot ${c}: .rot.on ${r.on} != ghost badge ${r.ghost}`);
        const other = await p.evaluate(() => { const o = [...document.querySelectorAll('#acts .rot:not(.on)')][0]; return o ? { rot: o.dataset.rot, text: o.textContent } : null; });
        if (other) {
          await tap(`#acts .rot[data-rot="${other.rot}"]`);
          const after = await p.evaluate(() => { const g = document.querySelector('#map g.pvb[data-c="' + UI.ghost.c + '"] text'); return g ? g.textContent : null; });
          if (after !== other.text) fails.push(`seed ${seed} spot ${c}: after clicking ${other.text} ghost badge is ${after}`);
          checks++;
        }
      }
      await p.evaluate(() => { UI.ghost = null; render(); });
    }
  }
  if (errs.length) fails.push('page errors: ' + errs.slice(0, 2).join(' | '));
  await ctx.close();
  if (fails.length) { console.log(`FAIL ${name}: ${fails.length} problem(s)`); fails.slice(0, 20).forEach(f => console.log('  ' + f)); return false; }
  console.log(`PASS ${name}: ${SEEDS.length} seeds, ${checks} spot checks`);
  return true;
}

(async () => {
  const b = await chromium.launch(EXE);
  let ok = true;
  for (const [name, vp, touch] of SIZES) { if (!(await run(b, name, vp, touch))) ok = false; }
  await b.close();
  process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL', e && e.stack || e); process.exit(1); });
