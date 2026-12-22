// node tools/tavern/look-test.js [base url]: plays the table with real taps at three sizes and measures the first draw after preloading.
// Fails on a page error, a missing picture, a card or a tag outside the screen, small text, a play that does nothing, or a first draw over 150 ms.
const { chromium } = require('playwright'), { serve } = require('../tap-lib'); let base = process.argv[2];
const V = { laptop: { viewport: { width: 2048, height: 1146 }, deviceScaleFactor: 1.25 }, phone: { viewport: { width: 402, height: 724 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true }, small: { viewport: { width: 375, height: 667 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }, pc: { viewport: { width: 1366, height: 768 } } };
(async () => {
  let srv; if (!base) { const q = await serve(); srv = q.srv; base = q.base; }
  const b = await chromium.launch(); let bad = 0; const no = (n, t) => { bad++; console.log('BAD', n, t); };
  await Promise.all(Object.keys(V).map(async n => {
    const c = await b.newContext(V[n]), p = await c.newPage(), hit = async s => { const l = p.locator(s).first(); const r = await l.boundingBox(), x = r.x + r.width / 2, y = r.y + r.height / 2; if (V[n].hasTouch) await p.touchscreen.tap(x, y); else await p.mouse.click(x, y); };
    p.on('pageerror', e => no(n, e.message)); p.on('response', r => { if (r.status() >= 400) no(n, r.status() + ' ' + r.url()); });
    for (const s of ['ec-tav-fight', 'ec-tav-map']) {
      await p.goto(base + '?scn=' + s); await p.waitForSelector('.tv'); await p.waitForTimeout(1500);
      const ms = await p.evaluate(() => new Promise(r => { const t = performance.now(); if (UI.TV) UI.TV.map = null; UI.render(); document.querySelector('.tv').offsetHeight; requestAnimationFrame(() => setTimeout(() => r(performance.now() - t))); })); console.log(n, s, 'draw', Math.round(ms), 'ms'); if (ms > 150) no(n, s + ' first draw ' + Math.round(ms) + ' ms');
      const out = await p.evaluate(() => { const o = [], w = innerWidth, h = innerHeight; document.querySelectorAll('.hand .card,.tvslab,.intent,#end,.energy,.w485pile,.foedie,.node,.w7now,.tvt,.pot.full,.gx-ibtn').forEach(e => { const r = e.getBoundingClientRect(); if (r.width && (r.left < -14 || r.right > w + 14 || r.top < -4 || r.bottom > h + 14)) o.push(e.className + ' ' + [r.left, r.top, r.right, r.bottom].map(Math.round)); });
        const t = document.createTreeWalker(document.querySelector('.tv'), 4); while (t.nextNode()) { const e = t.currentNode.parentElement, r = e.getBoundingClientRect(); if (t.currentNode.data.trim() && r.width && parseFloat(getComputedStyle(e).fontSize) < 14) o.push('small text ' + t.currentNode.data); }
        document.querySelectorAll('.hand .card .cb,.hand .card .ct,.tvslab .nm,.intent').forEach(e => { if (e.scrollWidth > e.clientWidth + 9 || e.scrollHeight > e.clientHeight + 5) o.push('cut ' + e.className + ' ' + e.textContent + ' ' + [e.scrollWidth, e.clientWidth, e.scrollHeight, e.clientHeight]); }); return o; }); out.forEach(t => no(n, s + ' ' + t));
    }
    await p.goto(base + '?scn=ec-tav-fight'); await p.waitForTimeout(1500);
    const hp = () => p.evaluate(() => { const g = EC.E.G(); return g.b ? g.b.en.reduce((a, e) => a + e.hp + e.blk, 0) : 0; }), h0 = await hp(); await hit('.hand .card.t-A.ok'); await p.waitForTimeout(250); if (!await p.locator('.hand .card.sel').count()) no(n, 'card not lifted'); await hit('.en[data-w="e0"] .tvfig'); await p.waitForTimeout(3200); if (await hp() >= h0) no(n, 'attack did nothing');
    await hit('.en[data-w="e0"] .tvt'); await p.waitForTimeout(200); if (!await p.locator('.itip').count()) no(n, 'a token does not say its name'); else await hit('.itip-x'); await p.waitForTimeout(150);
    await hit('.lh[data-w="h1"] .tvslab'); await p.waitForTimeout(900); if (await p.evaluate(() => EC.E.G().b.cur) !== 1) no(n, 'other hero does not take the turn');
    for (let i = 0; i < 2; i++) { await hit('#end'); await p.waitForTimeout(900); } await p.waitForFunction(() => { const g = EC.E.G(); return g.scr !== 'battle' || (g.b.ph === 'p' && g.b.turn > 3 && !UI.busy); }, null, { timeout: 40000 }).catch(() => no(n, 'the round does not end'));
    // every other screen: nothing cut off, no older picture of a foe, hero, relic or potion left, the way on can be reached
    for (const s of ['ec-reward', 'ec-shop', 'ec-rest', 'ec-event', 'ec-result', 'ec-split-two', '']) {
      await p.goto(base + (s ? '?scn=' + s : '')); await p.waitForTimeout(1300);
      (await p.evaluate(() => { const o = [], w = innerWidth; document.querySelectorAll('.card,.item,.btn,.tvslab,.intent,.chip,.sub,.host').forEach(e => { const r = e.getBoundingClientRect(); if (r.width && (r.left < -14 || r.right > w + 14)) o.push('off ' + e.className + ' ' + [r.left, r.right].map(Math.round)); if (r.width && e.scrollWidth > e.clientWidth + 9) o.push('cut ' + e.className + ' ' + e.textContent.slice(0, 40)); });
        document.querySelectorAll('.art[data-stem]').forEach(e => { if (/^(hero|enemy|relic|pot)-/.test(e.getAttribute('data-stem')) && !e.classList.contains('tva')) o.push('older picture ' + e.getAttribute('data-stem')); }); return o; })).forEach(t => no(n, (s || 'title') + ' ' + t));
    }
    await p.goto(base + '?scn=ec-tav-map'); await p.waitForTimeout(1500); await hit('.node.glow'); await p.waitForTimeout(1800); if (await p.evaluate(() => EC.E.G().scr) === 'map') no(n, 'room not entered'); await c.close();
  }));
  await b.close(); if (srv) srv.close(); console.log(bad ? 'LOOK TEST FAIL ' + bad : 'LOOK TEST PASS'); process.exit(bad ? 1 : 0);
})();
