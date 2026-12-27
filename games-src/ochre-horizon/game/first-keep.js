// The first game around its edges, on a phone at normal speed: skip a stage, a touch on a later thing, a space that is not allowed, undo, close and come back at the same stage.
// node first-keep.js <page address>
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined }), p = await (await b.newContext({ viewport: { width: 402, height: 724 }, hasTouch: true, isMobile: true })).newPage(), U = process.argv[2] + '?look=flat'; let bad = 0;
  const say = (ok, t) => { if (!ok) bad++; console.log((ok ? 'PASS ' : 'FAIL ') + t); }, tap = async s => { await p.locator(s).first().tap(); await p.waitForTimeout(250); }, line = () => p.evaluate(() => document.getElementById('lt').innerText.replace(/\n/g, ' | ')), st = () => p.evaluate(() => ({ fg: UI.fg, mc: OH.G.pl[0].mc, h2: UI.win && document.querySelector('#win h2').textContent, bar: document.getElementById('gen').innerText.replace(/\n/g, ' ') }));
  p.setDefaultTimeout(5000); p.on('pageerror', e => say(false, 'page error ' + e.message)); await p.goto(U); say((await p.locator('#title .btn').first().innerText()).startsWith('First game: learn in 4 stages'), 'first button of the title');
  await tap('[data-do="first"]'); await tap('[data-do="stage"]'); const mc0 = (await st()).mc;
  await tap('#sg'); let l = await line(); say(/Stage 4 explains/.test(l), 'goals in stage 1: ' + l); await tap('#sg'); say((await st()).h2 === 'Goals and prizes', 'a second touch opens them'); await tap('[data-do="close"]');
  await tap('#rt'); l = await line(); say(/\+1 rating, \+1 point/.test(l), 'heat: ' + l);
  await tap('#hand [data-card="p028"]'); await tap('[data-play]'); say((await st()).mc === mc0 - 13, 'the first card is paid'); await tap('[data-do="undo"]'); l = await line(); say((await st()).mc === mc0 && await p.locator('#hand [data-card="p028"]').count() === 1, 'undo gives it back: ' + l);
  await tap('#sp'); await tap('#win [data-std="aquifer"]'); await tap('.hex:not(.tgt)'); l = await line(); say(/Oceans go on|already|blue/i.test(l), 'a wrong space says why: ' + l); await tap('[data-do="undo"]');
  await tap('#bmenu'); await tap('[data-do="know"]'); let s = await st(); say(s.fg === 2 && /^Stage 2 of 4: Cards/.test(s.h2), 'I know this: ' + s.h2); await tap('[data-do="know"]'); s = await st(); say(s.fg === 3, 'and again: ' + s.h2); await tap('[data-do="stage"]');
  await p.goto(U); l = await p.locator('[data-do="continue"]').innerText(); say(/stage 3 of 4/.test(l), 'the title: ' + l.replace(/\n/g, ' | ')); await tap('[data-do="continue"]'); s = await st(); say(s.fg === 3 && !s.h2 && /Stage 3 of 4/.test(s.bar), 'back at the table in ' + s.bar);
  await b.close(); process.exit(bad ? 1 : 0);
})();
