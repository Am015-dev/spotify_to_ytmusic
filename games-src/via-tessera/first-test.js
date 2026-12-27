// The first game on the page, by real taps: undo, a forbidden tap, closing and coming back, "I know this", the way to the full game, the old lessons. node first-test.js (run build.py first)
const { chromium } = require('playwright'), URL0 = 'file://' + __dirname + '/via-tessera.html';
(async () => {
  const br = await chromium.launch(); let bad = 0;
  await Promise.all([[402, 724], [1366, 768]].map(async ([w, h]) => {
    const c = await br.newContext({ viewport: { width: w, height: h }, hasTouch: true }), p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
    const ok = (v, t) => { if (!v) { bad++; console.log('FAIL', w, t); } }, q = f => p.evaluate(f), nap = t => p.waitForTimeout(t), tap = async s => { await p.locator(s).first().tap({ timeout: 4000 }); await nap(250); }, open = async () => { await p.goto(URL0); await nap(600); };
    try {
      await open(); await q(() => { LS.set('save', '{"keep":1}'); }); ok(/^First game: learn in 4 stages$/.test(await p.locator('.tgrid .btn').first().innerText()), 'first button of the title');
      await tap('#tlearn'); ok(/Stage 1 of 4/.test(await p.innerText('#stcard')), 'opening card'); await tap('#stcard .btn');
      await tap('#hand .cd[data-card="' + await q(() => G.pl[0].hand.find(i => D.CARDS[i].act === 'sen')) + '"]'); ok(/Stage 2 explains it/.test(await p.innerText('#prompt')), 'a card of a later stage says so');
      await tap('#hand .cd[data-i="1"]'); await tap('#acts .btn.glow'); ok(await q(() => G.pend && G.pend.h === 'arch-move'), 'Builder played');
      await tap('#hand .cd[data-i]'); ok(/One card a turn/.test(await p.innerText('#note')), 'second card: the reason');
      await tap('#undob'); ok(await q(() => !G.pend && G.pl[0].hand.length === 7 && !G.first.told['play-arch'] && /Builder/.test(FG.line().t)), 'undo brings the card and its line back');
      await tap('#hand .cd[data-i="1"]'); await tap('#acts .btn.glow'); await tap('#acts .btn'); ok(await q(() => G.pend.h === 'arch-build'), 'build step'); await q(() => { const e = document.querySelector('.city[data-c="casina"] .hit'); e.dispatchEvent(new MouseEvent('click', { bubbles: true })); }); await nap(300); ok(/No cart or ship of yours/.test(await p.innerText('#note')), 'forbidden city: the reason');
      await open(); ok(/Go on: first game, stage 1 of 4/.test(await p.innerText('#tlearn')), 'title after closing'); await tap('#tlearn'); ok(await q(() => G.pend.h === 'arch-build' && G.first.stage === 1 && document.querySelector('#stbar')), 'same place after coming back');
      await tap('#undob').catch(() => {}); await q(() => { move({ t: 'done' }); UI.fast = true; }); await p.waitForFunction(() => { if (UI.busy) hurry(); return !UI.busy && VT.sideToAct(G) === 0 && !G.pend; }, null, { timeout: 20000 }); await q(() => { UI.fast = false; });
      for (const s of [2, 3, 4]) { await tap('#stknow'); ok((await p.innerText('#stcardh')).toLowerCase().startsWith('stage ' + s + ' of 4'), 'I know this leads to stage ' + s); await tap('#stcard .btn'); }
      ok(await q(() => VTFIRST.left(G) === 3 && !document.querySelector('#stknow')), 'last stage: three cards, nothing to skip');
      await q(() => { G.phase = 'end'; showResult(); }); ok(await p.locator('.firstres .fgwhy').count() === 7, 'a reason in each row'); ok(await q(() => { const r = document.querySelector('#rfull').getBoundingClientRect(); return r.bottom <= innerHeight; }), 'the way on is in view'); ok(await q(() => LS.get('save') === '{"keep":1}'), 'my other saved game is untouched');
      await tap('#rfull'); ok(await q(() => !G.first && VTFIRST.left(G) === 15 && !document.querySelector('#stbar') && !document.body.classList.contains('first')), 'the full game is the plain game');
      await tap('#menub'); await p.getByText('Practise one rule').tap(); await nap(300); ok(await p.locator('.gxst-picker').isVisible(), 'the old lessons');
    } catch (e) { bad++; console.log('FAIL', w, e.message.split('\n').slice(0, 4).join(' ')); await p.screenshot({ path: '/tmp/ft-' + w + '.png' }); }
    ok(!errs.length, errs.join(' | '));
  }));
  await br.close(); console.log(bad ? 'FIRST GAME FAIL' : 'FIRST GAME PASS'); process.exit(bad ? 1 : 0);
})();
