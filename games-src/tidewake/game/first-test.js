// The First game (first.js) through the real page with real taps. node first-test.js   exit 1 on a problem
// All four stages to the end; at most 2 rule texts per stage, 14 words each; the tiles, Turn and Place always inside the screen; Undo gives the same table
// back; leaving and coming back finds the same table; a real saved game is not touched; the Hint never changes what I hold and is gone on Hard.
const PW = (() => { try { return require('playwright'); } catch (e) { return require('/opt/node-tools/node_modules/playwright'); } })();
const path = require('path'), gx = require('../../scripts/gx-serve.js'), { turbo } = require('../../scripts/turbo');
let N = 0, M = 0; const ok = (n, c, d) => { N++; if (!c) { M++; console.log('FAIL ' + n + (d ? ': ' + d : '')); } };
async function run(b, url, W, H) {
  const T = W + 'x' + H + ' ', ctx = await b.newContext({ viewport: { width: W, height: H }, isMobile: W < 600, hasTouch: true }); await turbo(ctx, 40);
  const p = await ctx.newPage(); p.setDefaultTimeout(12000); p.on('pageerror', e => ok(T + 'page error', false, e.message));
  await p.addInitScript(() => { if (!localStorage.tidewake_save1) localStorage.tidewake_save1 = '{"phase":"play","turn":9,"seats":[{}]}'; });
  await p.goto(url); await p.waitForFunction(() => window.JR && !document.querySelector('#start').hidden);
  const vis = s => p.locator(s).locator('visible=true').first(), tap = s => vis(s).tap({ timeout: 4000 }).catch(async e => { ok(T + 'tap ' + s, false, await p.evaluate(s => { const e = [...document.querySelectorAll(s)].pop(), r = e && e.getBoundingClientRect(), t = r && document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return t ? 'covered by ' + t.outerHTML.slice(0, 160) : 'not there'; }, s)); if (process.env.DBG) { await p.screenshot({ path: process.env.DBG }); process.exit(9); } });
  ok(T + 'the big button is the First game', await p.locator('.bn.go[data-fg=go]').isVisible()); await tap('[data-fg=go]');
  const mine = () => p.waitForFunction(() => UI.fg && (UI.fg.win && !!document.querySelector('#pc [data-stage]') || UI.rollWait || !UI.busy && (G.q || sideToAct() === 0 && (G.phase === 'setup' || UI.canPlace))), null, { timeout: 20000 });
  const st = () => p.evaluate(() => ({ s: UI.fg.stage, n: UI.fg.n, win: !!UI.fg.win, roll: !!UI.rollWait, q: !!G.q, setup: G.phase === 'setup', now: UI.fg.now, cap: ((document.querySelector('.tray .cap') || {}).textContent || '').trim(), sel: JSON.stringify(UI.sel), logN: G.logN }));
  const texts = {}, stages = new Set(); let undone = 0, back = 0, hinted = 0;
  for (let i = 0; i < 140; i++) {
    await mine().catch(() => { }); if (await vis('#pc [data-a=sunkok]').isVisible()) { await tap('#pc [data-a=sunkok]'); continue; } const x = await st(); stages.add(x.s);
    if (x.win) { ok(T + 'window of stage ' + x.s, await vis('#pc [data-stage]').isVisible()); if (x.s === 4) break; await tap('[data-fg=next]'); continue; }
    if (x.now) (texts[x.s] = texts[x.s] || {})[x.now] = x.cap;
    if (x.roll) { await tap('[data-a=roll]'); continue; }
    if (x.q) { ok(T + 'no question card before stage 4', x.s === 4); if (await vis('.rlmore:not([open]) summary').count()) await tap('.rlmore:not([open]) summary'); /* a blocked start: the marks are in a list */ await tap('#pc [data-a=q]'); continue; }
    if (x.setup) { await p.evaluate(() => { const o = startInfo(0).filter(o => G.mons.every(m => Math.abs(m.x - o.m.x) + Math.abs(m.y - o.m.y) > 2))[0] || startInfo(0)[0]; phOpen('start', { x: o.m.x, y: o.m.y }); }); await tap('[data-a=startmark]'); continue; }
    const out = await p.evaluate(() => [...document.querySelectorAll('#ps .pt,#ps .pb')].filter(e => { const r = e.getBoundingClientRect(); return r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight; }).length); ok(T + 'tiles and buttons on the screen, stage ' + x.s, !out, out + ' outside');
    if (hinted < 6) { hinted++; await tap('#bulbbtn'); const y = await st(); ok(T + 'the Hint speaks', y.cap === await p.evaluate(() => hintText()), y.cap); ok(T + 'the Hint changes nothing', y.sel === x.sel && y.logN === x.logN); ok(T + 'the Hint names no better tile', !/safest|best|tile \d/i.test(y.cap), y.cap); }
    if (/Turn the tile first/.test(x.cap)) { await tap('#ps [data-a=rot]'); continue; }
    const m = await p.evaluate(() => { const m = aiMove(0, 'hard'); if (m.a === 'place') { UI.sel = { t: m.t, r: m.r, s: m.s }; render(); } return m.a; });
    const was = await p.evaluate(() => JSON.stringify([G.bd, G.ships, G.hands, G.mons]));
    await tap(m === 'place' ? '#ps [data-a=place]' : '#ps [data-a=' + m + ']');
    if (undone < 2 && x.s < 3) { await mine(); if (await vis('#pc .btn').isVisible()) continue; const y = await st(); if (!y.win && !y.roll && !y.q) { undone++; await tap('[data-fg=undo]'); ok(T + 'Undo gives the same table back', was === await p.evaluate(() => JSON.stringify([G.bd, G.ships, G.hands, G.mons])) && (await st()).n === x.n); } }
    if (!back && x.s === 2) { await mine(); if (await vis('#pc .btn').isVisible()) continue; const y = await st(); if (!y.win) { back = 1; const t = await p.evaluate(() => JSON.stringify([G.bd, G.ships, G.hands, UI.fg.n])); await p.reload(); await p.waitForFunction(() => window.JR && !document.querySelector('#start').hidden); ok(T + 'the title offers to go on', /stage 2 of 4/.test(await vis('[data-fg=go]').innerText())); await tap('[data-fg=go]'); ok(T + 'coming back finds the same table', t === await p.evaluate(() => JSON.stringify([G.bd, G.ships, G.hands, UI.fg.n]))); } }
  }
  ok(T + 'all four stages', stages.size === 4, [...stages].join()); ok(T + 'Undo was used', undone > 0); ok(T + 'came back once', back === 1);
  for (const s in texts) { const l = Object.values(texts[s]); ok(T + 'at most 2 rule texts in stage ' + s, l.length <= 2, l.join(' | ')); for (const t of l) ok(T + 'short text', t.split(/\s+/).length <= 14, t); }
  ok(T + 'first text: how I win and what a tile does', /Last junk afloat wins.*tile/.test((texts[1] || {}).goal || ''));
  ok(T + 'the saved real game is untouched', await p.evaluate(() => JSON.parse(localStorage.tidewake_save1).turn === 9));
  await tap('[data-fg=journey]'); ok(T + 'on to the Journey', await vis('.gxj-call').isVisible());
  // Hard: no Hint, no Safest, no Risky
  await p.evaluate(() => { JR.progress.L = 2; JR.sail('v2'); }); await p.waitForFunction(() => !UI.busy && sideToAct() === 0);
  ok(T + 'no Hint on Hard', !(await p.locator('#bulbbtn').isVisible())); ok(T + 'nothing plays for me', !(await p.evaluate(() => /safest|risky/i.test(document.querySelector('.gx-app').innerText))));
  await ctx.close();
}
(async () => {
  const b = await PW.chromium.launch({ args: ['--no-sandbox'] }), url = await gx.url('tidewake', { file: path.join(__dirname, 'tidewake.html'), query: '?2d=1' });
  await Promise.all([[402, 724], [375, 667], [2048, 1085], [1366, 768]].map(([w, h]) => run(b, url, w, h).catch(e => ok(w + 'x' + h + ' ran to the end', false, e.message.split('\n')[0]))));
  await b.close(); console.log(`first-test: ${N} checks, ${M} failed`); process.exit(M || N < 60 ? 1 : 0);
})();
