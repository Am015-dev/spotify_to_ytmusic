// The newcomer's faults of 27 Dec, one check for each wrong text, wrong advice and wrong effect.
//   NODE_PATH=/opt/node-tools/node_modules node newcomer-test.js     (build first; SHOT=<folder> also writes pictures)
const path = require('path'), { chromium } = require('playwright');
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL ' + m); } };
(async () => {
  const b = await chromium.launch();
  for (const [W, H, tag] of [[402, 724, 'phone'], [2048, 1085, 'laptop']]) {
    const p = await (await b.newContext({ viewport: { width: W, height: H }, isMobile: W < 700, hasTouch: true })).newPage(); p.on('pageerror', e => ok(false, tag + ' ' + e.message));
    const shot = async n => { if (process.env.SHOT) { await p.waitForTimeout(700); await p.screenshot({ path: process.env.SHOT + '/vt-' + n + '-' + tag + '.png' }); } };
    await p.goto('file://' + path.join(__dirname, 'via-tessera.html')); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(500);
    // 10, 11: the first visit is the base box, and the title says so
    ok(await p.evaluate(() => /base box only/i.test(document.getElementById('tvs').innerText) && optsOn().length === 0), 'extras on for a newcomer');
    const game = o => p.evaluate(o => { UI.fast = true; VTUI.startGame('vs', { lvl: 'easy', seed: 3, first: 0, opt: o }); }, o);
    await game({});
    // 1: a full storehouse is said, and the number is what fits
    const pre = await p.evaluate(() => { const pv = D.PROVS.find(x => D.CITIES.some(c => c.p === x.id && G.city[c.id])), c = D.CITIES.find(c => c.p === pv.id && G.city[c.id]); G.city[c.id].h = [0]; const q = G.pl[0]; q.goods.brick += VT.room(q); return prodPreview(pv.id); });
    ok(/^You \+0/.test(pre) && /storehouse is full/.test(pre), 'produce promises goods: ' + pre);
    // 3: the Envoy with nothing to copy
    const env = await p.evaluate(() => { G.pl[1].disc = []; UI.sel = G.pl[0].hand.findIndex(id => D.CARDS[id].act === 'dipl'); render(); return document.getElementById('prompt').innerText; });
    ok(/nothing to copy/i.test(env), 'no warning on the Envoy: ' + env); await shot('envoy');
    // 4: pays
    ok(await p.evaluate(() => { const s = phrase({ t: 'stall', s: Object.keys(D.STALLS)[0] }, 1); return / pays /.test(s) && !/paies/.test(s); }), 'paies');
    // 5: two stalls in one go are both named
    const two5 = await p.evaluate(() => { const s = Object.keys(D.STALLS); return groupLine({ k: 'stall', pi: 1, ms: [{ s: s[0] }, { s: s[1] }], line: 'x' }); });
    ok(/^Rival pays at the .+ and .+ stalls$/.test(two5), 'fish of two stalls under one name: ' + two5);
    // 6: the result says why the game ended
    const why = await p.evaluate(() => { UI.sel = null; G.ender = 1; G.why = 'built the last house'; G.phase = 'end'; showResult(); return document.getElementById('result').innerText; });
    ok(/Rival built the last house, so the game ended/.test(why), 'no reason on the result'); await shot('result');
    // 8: a second tap on the picked region produces
    await game({}); await p.evaluate(() => { UI.fast = true; const i = G.pl[0].hand.findIndex(id => D.CARDS[id].act === 'pref'); move({ t: 'play', i }); });
    await p.waitForTimeout(300);
    const two = await p.evaluate(() => { const el = [...document.querySelectorAll('#map .prov[data-p]')].find(e => G.prov[e.getAttribute('data-p')].up), id = el.getAttribute('data-p'); onMapTap({ target: el }); const a = UI.selProv === id; onMapTap({ target: el }); return [a, G.prov[id].up, !!G.pend && G.pend.h === 'pref', document.querySelector('#sheet').innerText]; });
    ok(two[0] && (!two[1] || /bonus good/i.test(two[3])), 'second tap drops the region: ' + two);
    // 9, 7: the fish market's own words, and the way round it
    ok(await p.evaluate(() => ['clerk', 'tax', 'quarter'].every(k => !/bonus|marker/i.test(D.tileText(k, false, true)) && !/bonus/i.test(D.tileK(k, false, true)))), 'tiles still speak of markers');
    await game({ fish: true }); const fm = await p.evaluate(() => { closeSheet(); openFish(); return document.getElementById('sheet').innerText; });
    ok(/number order/.test(fm) && /you/.test(fm), 'the way round the market is not shown: ' + fm.slice(0, 120)); await shot('fish');
    // 12: one tool, and no "roof prices"
    ok(await p.evaluate(() => gn('tool', 1) === 'tool' && !/1 tools|roof prices/.test(document.documentElement.innerHTML.replace(/<script[\s\S]*?<\/script>/g, ''))), 'small words');
    // 2, 11: after a lesson there is a button to a real game, and the lesson's easy rival is not remembered as the level
    await p.evaluate(() => { closeSheet(); showTitle(); UI.lvl = 'normal'; VTUI.startGame('vs', { lvl: 'easy', seed: 3, first: 0 }); });
    ok(await p.evaluate(() => UI.lvl === 'normal'), 'level changed by a lesson');
    await p.evaluate(() => { UI.lessonDone = true; render(); }); ok(await p.evaluate(() => /Play a real game/.test(document.getElementById('acts').innerText)), 'no way out after a lesson'); await shot('after-lesson');
  }
  await b.close(); console.log(bad ? bad + ' problems' : 'newcomer faults: OK'); process.exit(bad ? 1 : 0);
})();
