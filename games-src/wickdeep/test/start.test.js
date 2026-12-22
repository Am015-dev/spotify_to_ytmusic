// Play is the real game: my heroes, my cards, then the first adventure; First game is the staged one. Real taps, both sizes. node test/start.test.js (after build.py)
const test = require('node:test'), assert = require('node:assert'), path = require('path'), { chromium } = require('playwright');
const SZ = { phone: { viewport: { width: 402, height: 724 }, isMobile: true, hasTouch: true }, laptop: { viewport: { width: 2048, height: 1085 }, deviceScaleFactor: 1.25 } };
for (const size of Object.keys(SZ)) test('start, ' + size, async () => {
  const EXE = '/opt/pw-browsers/chromium', b = await chromium.launch(require('fs').existsSync(EXE) ? { executablePath: EXE } : {}); try {
    const p = await (await b.newContext(SZ[size])).newPage(), err = []; p.on('pageerror', e => err.push(e.message)); p.setDefaultTimeout(5000);
    const tap = s => size === 'phone' ? p.tap(s) : p.click(s);
    await p.goto('file://' + path.resolve(__dirname, '../wickdeep.html')); await tap('#storyskip');
    assert.equal(await p.textContent('#playbtn0'), 'Play'); assert.match(await p.textContent('#learnbtn'), /learn/);
    await tap('#playbtn0'); assert.equal(await p.locator('.hpick').count(), 4); assert.equal(await p.locator('.hpick.on').count(), 0, 'nobody is picked for me'); assert.ok(await p.isDisabled('#startcamp'));
    await tap('.hpick[data-h=ratter]'); assert.ok(await p.isDisabled('#startcamp')); await tap('.hpick[data-h=lamp]'); await tap('.hpick[data-h=ringer]'); await tap('.hpick[data-h=ringer]'); await tap('#startcamp');
    // the road starts as published: no gold, no choice of cards yet, six cards each, no secret goals
    assert.match(await p.textContent('.newhere'), /Your turn/); assert.equal(await p.locator('.goalpick').count(), 0); await tap('#enterbtn');
    await p.waitForFunction(() => G && G.sc === 301 && G.figs.filter(f => f.kind === 'hero').map(f => f.cls).join() === 'ratter,lamp' && G.figs.filter(f => f.kind === 'hero').every(f => f.hand.length === 6));
    // later on the mat: a card swapped, a thing bought and handed over
    await p.evaluate(() => { G = null; [301, 302, 303, 304].forEach(i => { CAMP.done[i] = true; }); CAMP.shop = WDD.SHOP_START.slice(); CAMP.party.forEach(h => { h.gold = 30; }); showHero(0); });
    await tap('.spread .cd.sel >> nth=0'); await tap('.spread .cd:not(.sel) >> nth=1'); await tap('.ware >> nth=0'); assert.match(await p.textContent('.mnote'), /Tap again to buy/); await tap('.ware >> nth=0'); assert.equal(await p.locator('.gear:not(.empty)').count(), 1);
    await tap('.gear:not(.empty) >> nth=0'); await tap('.giveb'); assert.deepEqual(await p.evaluate(() => CAMP.party.map(h => [h.cls, h.hand.length, h.items.length])), [['ratter', 9, 0], ['lamp', 11, 1]]);
    // the learning game
    await p.evaluate(() => localStorage.clear()); await p.reload(); await tap('#storyskip'); await tap('#learnbtn'); await p.waitForFunction(() => UI.room === 1 && G);
    await tap('#roomskip'); assert.equal(await p.locator('.hpick').count(), 4, 'after the learning game I pick my heroes');
    assert.deepEqual(err, []);
  } finally { await b.close(); }
});
