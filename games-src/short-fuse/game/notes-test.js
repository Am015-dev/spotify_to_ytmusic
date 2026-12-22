// Notes, hint and "nothing computed shows by itself" (clues.js), by touch.   node notes-test.js
const { chromium } = require('playwright');const path = require('path');const assert = require('assert');const gx = require('../../scripts/gx-serve.js');
(async () => {
  const url = await gx.url('short-fuse', { file: path.resolve(__dirname, 'shortfuse.html') });const b = await chromium.launch();
  for (const [w, h] of [[402, 724], [375, 667], [2048, 1085]]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, isMobile: w < 700, hasTouch: true });const errs = [];p.on('pageerror', e => errs.push(e.message));p.setDefaultTimeout(4000);
    await p.goto(url);await p.waitForTimeout(1200);
    await p.evaluate(() => { localStorage.setItem('sf_example', '1');UI.speed = 6;startJob({ job: 3, np: 3, seats: ['human', 'ai', 'ai'], lv: 'normal', names: DEFNAMES.slice(), chars: [], captain: 0, seed: 11 });UI.brief = null;refresh(); });
    await p.waitForFunction(() => { if (G.q && G.q.who === 0) act({ a: 'q', i: 0 }, 0);return G.phase === 'turn' && clMine() && Date.now() > TBL.sayT; });await p.waitForTimeout(300);
    const geo = () => p.evaluate(() => ['#crew', '#mine'].map(s => JSON.stringify(document.querySelector(s).getBoundingClientRect())).join());const g0 = await geo(), same = async m => assert.strictEqual(await geo(), g0, m + ' moved the board');
    const count = s => p.evaluate(s => document.querySelectorAll(s).length, s);
    assert.strictEqual(await count('#tb .nte'), 0, 'a computed value shows without being asked for');
    const u = await p.evaluate(() => +[...document.querySelectorAll('#crew .sg:not(.cmp) .tile.back:not(.cut)')].find(e => !e.querySelector('.coin')).dataset.u), T = `#tb .tile[data-u="${u}"]`;
    await p.tap('[data-note]');await p.tap(T);await same('the pad');
    const hit = await p.evaluate(t => { const a = document.querySelector('#npad').getBoundingClientRect(), b = document.querySelector(t).getBoundingClientRect();return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top || a.left < 0 || a.right > innerWidth || a.top < 0 || a.bottom > innerHeight; }, T);
    assert(!hit, 'the pad covers its wire or leaves the screen');
    await p.tap('#npad [data-nc="2"]');await p.tap('#npad [data-nc="5"]');assert.strictEqual(await p.evaluate(t => document.querySelector(t + ' .nte').textContent, T), '2·5');
    await p.tap('[data-note]');assert.strictEqual(await count('#npad'), 0);assert(await p.evaluate(() => !UI.sel && clMine()), 'a note is not a move');
    assert.deepStrictEqual(await p.evaluate(u => JSON.parse(localStorage.sf_notes).m[u], u), [2, 5]);
    await p.tap(T);await p.tap('#bulbbtn');assert.strictEqual(await count('#tb .hnt'), 1, 'the hint reads the chosen wire');assert(/^Hint: /.test(await p.evaluate(() => document.getElementById('say').textContent)));await same('the hint');
    await p.evaluate(() => { const m = UI.V.legal.plain[0];act({ a: 'dual', st: m.st, ks: m.ks, v: m.v }, 0); });assert.strictEqual(await count('#tb .hnt'), 0, 'the hint ends with the move');
    assert.deepStrictEqual(errs, []);console.log('PASS', w + 'x' + h);await p.close();
  }
  await b.close();process.exit(0);
})().catch(e => { console.error('FAIL', e.message);process.exit(1); });
