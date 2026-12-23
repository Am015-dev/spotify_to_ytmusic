// Shared middle of the table, break panel, lesson 1, starting-hand line, map choice. node tests/table-22dec.js  (needs a fresh wildhaven.html)
const { chromium } = require('playwright'), path = require('path');
let bad = 0; const ok = (c, t) => { if (!c) { bad++; console.log('FAIL ' + t); } };
const SIZES = [[402, 724, 1], [375, 667, 1], [1366, 768, 0], [2048, 1085, 0]];
(async () => {
  const b = await chromium.launch();
  await Promise.all(SIZES.map(async ([w, h, ph]) => {
    const n = w + ': ', c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: !!ph, isMobile: !!ph }), p = await c.newPage(); p.setDefaultTimeout(5000);
    p.on('pageerror', e => ok(false, n + 'page error ' + e.message));
    const tap = l => ph ? l.tap() : l.click(), wait = ms => p.waitForTimeout(ms);
    await p.goto('file://' + path.join(__dirname, '..', 'wildhaven.html')); await wait(1200);
    ok(await p.evaluate(() => !!(window.WHP && window.WHM)), n + 'the game loaded');
    // Play = the full real game: basic map first, two dealt, or any of the ten; the rival gets another special map
    ok(/^Playwith 3 extras$/.test(await p.locator('#wh-start').textContent()) && !await p.locator('#wh-quick').count(), n + 'Play on the title, no second normal game');
    await tap(p.locator('#wh-start')); await wait(400); ok(await p.locator('.wh-mapcard').count() === 1 && await p.locator('[data-map="A"]').count() === 1, n + 'first game: basic map');
    await tap(p.locator('.wh-seg button', { hasText: 'Deal two' })); await wait(200); ok(await p.locator('.wh-mapcard').count() === 2, n + 'two maps dealt');
    // every extra box is on from the first visit; this test is about the base box, so it asks for it by name
    ok(/^With 3 extras: Sea Wing, Guests, New maps/.test(await p.locator('.wh-xline').textContent()), n + 'the extras are on'); await tap(p.locator('.wh-seg button', { hasText: 'Base box only' })); ok(await p.locator('.wh-xline').textContent() === 'Base box only.', n + 'one tap: base box only');
    ok(await p.evaluate(() => { const G = WH.newGame({ players: 2, seed: 3, sets: { sea: 1 } }); G.pl[0].finals = ['f601', 'f602']; return WHM.goals(G).textContent.includes('Blue Zoo'); }), n + 'the goals window knows the new final cards');
    await tap(p.locator('.wh-seg button', { hasText: /^All$/ })); await wait(200); ok(await p.locator('.wh-mapcard').count() === 10, n + 'ten maps to choose from');
    await tap(p.locator('[data-map="G"]')); await tap(p.locator('#wh-qstart')); await wait(700);
    ok(await p.evaluate(() => { const m = WHP.game().pl.map(x => x.map); return m[0] === 'G' && m[1] !== 'G' && 'CDEFHIJ'.includes(m[1]); }), n + 'chosen map is played');
    ok(await p.evaluate(() => { const G = WHP.game(); return G.n === 2 && !G.scn && !G.roundLim && G.brkMax === 9 && !G.pl[0].meet && G.pl[0].finals.length === 2 && G.pl[0].money === 25; }), n + 'the published set-up');
    // the start player is drawn; appeal 0, 1, 2 ... in turn order; a rival who starts really plays first, then it is my turn
    ok(await p.evaluate(() => { WHP.newGame({ rivals: 2, first: 1, seed: 4 }); const G = WHP.game(); if (G.pl.map(x => x.appeal).join() !== '2,0,1') return false; let g = 0; const seen = []; while (seen.length < 3 && g++ < 400) { const t = G.pend.slice(-1)[0]; if (t.k === 'turn' && seen[seen.length - 1] !== t.seat) seen.push(t.seat); WH.apply(G, WHAI.choose(G, 'easy')); } WHP.newGame({ rivals: 1, seed: 5, maps: ['G', 'F'] }); return seen.join() === '1,2,0'; }), n + 'start player and turn order');
    // the race track: both markers of both zoos stand where the score says, and pass each other when the score reaches 0
    ok(await p.evaluate(() => { const G = WHP.game(), bad = []; [[0, 0], [30, 5], [40, 12], [80, 14], [100, 16]].forEach(([a, c]) => { G.pl[1].appeal = a; G.pl[1].cons = c; WHP.render(); const R = document.querySelector('.wht-big .whm-race'), x = k => R.querySelector('[data-k="mk-' + k + '-1"]'), i = e => +e.style.getPropertyValue('--i'); const pts = 2 * Math.min(c, 10) + 3 * Math.max(c - 10, 0);
      if (i(x('appeal')) !== a || i(x('cons')) !== 114 - pts || (i(x('appeal')) >= i(x('cons'))) !== (WH.vp(G, 1) >= 0) || x('cons').textContent !== String(c)) bad.push(a + '/' + c); }); G.pl[1].appeal = 1; G.pl[1].cons = 0; WHP.render(); return !bad.length; }), n + 'race track');
    ok(await p.locator(ph ? '.wht-goalb' : '.wht-goals .whm-goal').first().count() === 1, n + 'secret goals within reach');
    // starting hands: the named animals can really be paid
    ok(await p.evaluate(() => { for (let s = 1; s <= 60; s++) { WHP.newGame({ rivals: 1, seed: s, maps: ['F', 'G'] }); if (WHP.plan().kept.length) return false; WHP.plan().alt.find(x => x.label === 'Suggest').fn(); const t = WHP.plan().keepWhy; if (WHP.plan().kept.length !== 4) return false; const m = /^Marked: (.+) can move in first$/.exec(t); if (!m) continue; const G = WHP.game(), a = m[1].split(' and ').map(x => G.pl[0].hand.map(i => WH.CARD[i]).find(q => q.name === x)); if (a.some(x => !x) || a.reduce((v, x) => v + x.cost + 2 * x.size, 0) > 25) return false; } return true; }), n + 'named animals and pens cost at most 25');
    // the shared board says what the game state says
    await p.evaluate(() => { WHP.newGame({ rivals: 1, level: 'easy', seed: 5, maps: ['G', 'F'] }); const G = WHP.game(); let g = 0; while (!(G.turn >= 22 && G.pend.slice(-1)[0].k === 'turn' && G.cur === 0) && g++ < 2000) WH.apply(G, WHAI.choose(G, 'easy')); WHP.render(); }); await wait(900);
    if (ph) { await tap(p.locator('#whtview')); await wait(500); }
    const r = await p.evaluate(() => { const G = WHP.game(), q = s => [...document.querySelectorAll('.whm ' + s)], B = document.querySelector('.whm').getBoundingClientRect(), o = [];
      if (q('.whm-card').length !== 6) o.push('display'); if (q('.whm-out').length !== 6 - WH.folderMax(G.pl[0])) o.push('reach'); if (q('.whm-proj').length !== WH.API.projectsInPlay(G).length) o.push('projects');
      if (q('.whm-stand .whm-mp:not(.whm-hole)').length !== Object.values(G.tasks).reduce((a, t) => a + Object.values(t).reduce((x, y) => x + y, 0), 0)) o.push('helpers'); if (q('.whm-zoo:not(.whm-gone)').length !== G.zoosAv.length) o.push('partner zoos');
      if (!q('.whm-brk')[0].textContent.includes('Break in ' + (G.brkMax - G.brk))) o.push('break track');
      q('*').forEach(e => { const x = e.getBoundingClientRect(); if (x.width && (x.right > B.right + 1 || x.left < B.left - 1)) o.push('outside: ' + e.className); }); const k = [...document.querySelector('.whm').children].map(e => e.getBoundingClientRect()); k.forEach((x, i) => i && x.top < k[i - 1].bottom - 1 && o.push('overlap ' + i));
      if (document.documentElement.scrollWidth > innerWidth) o.push('sideways scroll'); return o; });
    ok(!r.length, n + 'shared board ' + r.slice(0, 4)); await tap(p.locator('.whm-task').nth(1)); ok(/partner zoo/.test(await p.locator('.whm-line').textContent()), n + 'a tap explains');
    // the break
    await p.evaluate(() => { GX.close(); WHP.newGame({ rivals: 1, level: 'easy', seed: 7, maps: ['F', 'G'] }); const G = WHP.game(); while (G.pend.slice(-1)[0].k === 'keep') WH.apply(G, WH.legal(G)[0]); G.brk = G.brkMax - 1; G.pl[0].hand = G.pl[0].hand.concat(G.deck.splice(0, 1)); WHP.render(); }); await wait(700);
    await tap(p.locator('[data-act="sponsors"]').first()); await wait(500); const m = p.locator('.wht-tok', { hasText: 'money' }).first(); if (await m.count()) await tap(m); await wait(600);
    ok(/^Break! You filled the track: discard two$/.test(await p.evaluate(() => WHT.caption())), n + 'break line: ' + await p.evaluate(() => WHT.caption()));
    for (let i = 0; i < 4 && await p.evaluate(() => (WHP.game().pend.slice(-1)[0] || {}).k === 'handLimit' && !WHP.plan().primary); i++) { await tap(p.locator('.wht-hand .wht-lit:not(.wht-sel)').first()); await wait(300); await tap(p.locator('.wht-liftgo').first()); await wait(300); }
    const dt = p.locator('.wht-tok', { hasText: 'Discard' }); if (await dt.count()) await tap(dt.first()); await p.waitForSelector('#wh-brkpay', { timeout: 6000 }).catch(() => { });   // the rival discards first
    ok(await p.locator('#wh-brkpay').count() === 1, n + 'pay panel');
    ok(await p.evaluate(() => document.querySelectorAll('.wh-payrow').length === 2 && [...document.querySelectorAll('.wh-payrow')].every(x => +x.querySelector('.wh-paysum b').textContent === (x.querySelector('.wh-payl span').textContent.match(/[a-z] (\d+)/g) || []).reduce((a, y) => a + +y.slice(2), 0))), n + 'parts add up');
    if (await p.locator('#wh-paygo').count()) await tap(p.locator('#wh-paygo')); await wait(300); ok(!await p.locator('#wh-brkpay').count(), n + 'panel closes');
    // found by playing (22 Dec): conditions on the card, a piece can be turned before it is built, Rummage throws away and can stop, hand AND display within reach
    await p.evaluate(() => { WHP.newGame({ rivals: 1, seed: 5, maps: ['G', 'F'] }); const G = WHP.game(); while (G.pend.slice(-1)[0].k === 'keep') WH.apply(G, WH.legal(G)[0]); G.pl[0].hand = ['a434', 'a495']; G.pl[0].slots = ['animals', 'cards', 'assoc', 'sponsors', 'build']; WH.apply(G, { t: 'act', a: 'build', x: 0 }); WHP.render(); }); await wait(600);
    ok(await p.locator('.wht-hand [data-hand="a434"] .wh-nono').count() === 1, n + 'the condition is on the card');
    const b0 = await p.evaluate(() => WHP.game().pl[0].bld.length); await tap(p.locator('[data-chip="enc3"]')); await wait(300); await tap(p.locator('#wh-map .wh-hex.wh-legal .wh-hit').nth(12)); await wait(400);
    const c1 = await p.evaluate(() => (WHP.ui().mv || { cells: [] }).cells.join()); ok(c1 && await p.evaluate(b => WHP.game().pl[0].bld.length === b, b0), n + 'the pen lies there before it is built');
    for (const t of ['Build here', 'Turn it']) { const r = await p.locator('.wht-tok', { hasText: t }).boundingBox(); ok(r && r.y + r.height <= h && r.x >= 0 && r.x + r.width <= w, n + t + ' on the screen'); }
    await tap(p.locator('.wht-tok', { hasText: 'Turn it' })); await wait(300); ok(await p.evaluate(c => WHP.ui().mv.cells.join() !== c, c1), n + 'it turns');
    await tap(p.locator('.wht-tok', { hasText: 'Build here' })); await wait(400); ok(await p.evaluate(b => WHP.game().pl[0].bld.length === b + 1, b0), n + 'then it is built');
    await p.evaluate(() => { WHP.newGame({ rivals: 1, seed: 5, maps: ['G', 'F'] }); const G = WHP.game(); while (G.pend.slice(-1)[0].k === 'keep') WH.apply(G, WH.legal(G)[0]); G.pend.push({ k: 'dig', seat: 0, n: 2 }); WHP.render(); }); await wait(600);
    ok(/Throw away/.test(await p.evaluate(() => WHT.caption())) && await p.locator('.wht-tok', { hasText: 'Stop' }).isVisible(), n + 'Rummage says what it does and can stop'); await tap(p.locator('.wht-tok', { hasText: 'Swap a hand card' })); await wait(300);
    ok(await p.locator('.wht-hand .wht-lit').first().isVisible(), n + 'Rummage: the hand');
    await p.evaluate(() => { WHP.newGame({ rivals: 1, seed: 5, maps: ['G', 'F'] }); const G = WHP.game(), q = G.pl[0]; while (G.pend.slice(-1)[0].k === 'keep') WH.apply(G, WH.legal(G)[0]); q.up.sponsors = true; q.hand = ['s237']; q.rep = 9; G.disp[0] = 's238'; G.pend = [{ k: 'turn', seat: 0 }]; q.slots = ['animals', 'build', 'cards', 'assoc', 'sponsors']; WH.apply(G, { t: 'act', a: 'sponsors', x: 0 }); WHP.render(); }); await wait(600);
    ok(await p.locator('.wht-hand .wht-lit').first().isVisible(), n + 'upgraded card: my hand'); if (ph) { await tap(p.locator('.wht-tok', { hasText: 'Show the display' })); await wait(400); } ok(await p.locator('.wht-disp .wht-lit').first().isVisible(), n + 'upgraded card: the display');
    // lesson 1: the glowing Build at the "read" step means Next
    await p.evaluate(() => WHL.play('l1')); await wait(900); await tap(p.locator('[data-act="build"]').first()); await wait(500); await tap(p.locator('[data-chip="enc1"]').first()); ok(!await p.evaluate(() => WHP.ui().bld), n + 'size 1 refused');
    await tap(p.locator('[data-chip="enc2"]').first()); await wait(400); await tap(p.locator('#wh-map .wh-hex.wh-legal .wh-hit').first()); await wait(500);
    for (let i = 0; i < 25 && await p.evaluate(() => { const s = WHP.state(); return !!(s.ai || s.aiPre || WHP.game().cur); }); i++) { const t = p.locator('#wht-turnpill'); if (await t.count()) await tap(t.first()).catch(() => { }); await wait(300); } await wait(400);
    for (let i = 0; i < 2; i++) { await tap(p.locator('[data-act="build"]').first()); await wait(400); }
    ok(await p.evaluate(() => WHL.step() === 4 && WHP.game().pl[0].bld.length === 2), n + 'lesson goes on at step 4');
    await c.close();
  }));
  await b.close(); console.log(bad ? bad + ' FAIL' : 'PASS all four sizes'); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
