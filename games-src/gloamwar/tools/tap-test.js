// Real touches on a phone during a war: every place on the map answers, the plan's headline opens the plan. node tools/tap-test.js
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch(require('fs').existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {}), p = await (await b.newContext({ viewport: { width: 402, height: 724 }, isMobile: true, hasTouch: true })).newPage(); let bad = 0; const ok = (c, t) => { if (!c) bad++; console.log((c ? 'ok   ' : 'FAIL ') + t); };
  p.on('pageerror', e => ok(false, 'page error ' + e.message));
  await p.goto('file://' + path.join(__dirname, '..', 'gloamwar.html') + '?dirclock=8'); await p.waitForTimeout(800);
  await p.tap('#shortB'); await p.waitForTimeout(500); await p.tap('#warGo'); await p.waitForTimeout(500); await p.tap('#t2roll');
  await p.waitForFunction(() => TW.mine() && !DIR.busy(), null, { timeout: 30000 });
  const at = rid => p.evaluate(rid => { PH.look([rid], .5); return new Promise(r => setTimeout(() => { const g = document.querySelector('#dyn .tok[data-rid="' + rid + '"] .hit').getBoundingClientRect(); r([g.x + g.width / 2, g.y + g.height / 2]); }, 900)); }, rid);
  const said = () => p.evaluate(() => { const r = [...document.querySelectorAll('.rcard')].filter(e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden')[0]; return [T2.from, T2.sel, PH.pick && PH.pick.id, r ? r.innerText.slice(0, 40).replace(/\s+/g, ' ') : ''].join(); });
  // a finger that goes down on the map and is lifted while the table swallows the event (the rival's move does that)
  await p.evaluate(() => { const s = e => { e.stopPropagation(); window.removeEventListener('pointerup', s, true); }; window.addEventListener('pointerup', s, true); });
  await p.touchscreen.tap(200, 300); await p.waitForTimeout(300);
  const cap = await p.evaluate(() => { window.__t = 0; const o = MV.onTap; MV.onTap = function () { window.__t++; return o.apply(this, arguments); }; return Object.keys(REG).filter(r => REG[r].n === 'Chrysopolis')[0]; });
  const a0 = await said(), xy = await at(cap); await p.touchscreen.tap(...xy); await p.waitForTimeout(500); const a1 = await said();
  ok(await p.evaluate(() => window.__t) === 1, 'a tap on the capital reaches the map after a lost finger'); ok(a0 !== a1, 'the capital answers: ' + a0 + ' -> ' + a1);
  await p.evaluate(() => { T2.zoomClose(); document.querySelectorAll('.rcard button').forEach(b => b.getClientRects().length && b.click()); PH.pick = null; T2.sel = -1; T2.from = null; const q = PH.plans().filter(x => x.steps[0].k !== 'attack')[0]; PH.pk = q.k; render(); }); await p.waitForTimeout(300);
  const h = await p.evaluate(() => { const r = document.getElementById('t2say').getBoundingClientRect(); return [r.x + 40, r.y + r.height / 2, PH.plan().t]; }); await p.touchscreen.tap(h[0], h[1]); await p.waitForTimeout(400);
  const z = await p.evaluate(() => { const z = document.getElementById('t2zoom'), k = document.getElementById('gxr'); return [z ? z.innerText : '', !!k && !k.hidden]; });
  ok(z[0].indexOf(h[2]) >= 0 && !z[1], 'the headline "' + h[2] + '" opens the plan, not the rulebook'); await b.close(); process.exit(bad ? 1 : 0);
})();
