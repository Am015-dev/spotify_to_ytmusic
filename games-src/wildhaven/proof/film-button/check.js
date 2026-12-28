// Real taps on the film button of the title:  node games-src/wildhaven/proof/film-button/check.js built.html [folder for pictures]
const { chromium } = require('playwright'), assert = require('assert'), path = require('path'), gx = require('../../../scripts/gx-serve.js'), OUT = process.argv[3];
(async () => {
  const br = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  for (const [w, h, name] of [[402, 724, 'phone'], [402, 670, ''], [360, 640, ''], [375, 553, ''], [1366, 768, 'laptop']]) for (const saved of [false, true]) {
    const url = await gx.url('wildhaven', { file: path.resolve(process.argv[2]) }), ph = w < 900, c = await br.newContext({ viewport: { width: w, height: h }, hasTouch: ph, isMobile: ph }), p = await c.newPage(), got = [], errs = [];
    p.on('request', r => { if (/film\d/.test(r.url())) got.push(r.url().split('/').pop().split('?')[0]); }); p.on('pageerror', e => errs.push(e.message));
    await p.goto(url); await p.waitForFunction(() => window.WHP && window.WHV); if (saved) await p.evaluate(() => { localStorage.setItem('wh-save', WH.serialize(WH.newGame({ players: 2, seats: [{ ai: null }, { ai: 'easy' }], seed: 3, map: 'A' }))); WHP.title(); });
    await p.waitForTimeout(1200);
    const tap = async s => { const b = await p.locator(s).first().boundingBox(), x = b.x + b.width / 2, y = b.y + b.height / 2; if (ph) await p.touchscreen.tap(x, y); else await p.mouse.click(x, y); await p.waitForTimeout(500); };
    // every thing on the title is whole, on the screen, and on top at its middle; no two overlap
    const bad = await p.evaluate(() => { const l = [...document.querySelectorAll('#wh-title button, .wh-tsign')], out = []; l.forEach((e, i) => { const r = e.getBoundingClientRect(), n = e.id || e.className, t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); if (r.x < 0 || r.y < 0 || r.right > innerWidth || r.bottom > innerHeight) out.push(n + ' off'); if (!e.contains(t)) out.push(n + ' covered'); l.slice(i + 1).forEach(f => { const q = f.getBoundingClientRect(); if (r.x < q.right && r.right > q.x && r.y < q.bottom && r.bottom > q.y) out.push(n + ' on ' + (f.id || f.className)); }); }); return out; });
    assert.deepStrictEqual(bad, [], w + 'x' + h + (saved ? ' saved' : ''));
    if (OUT && name && !saved) await p.screenshot({ path: path.join(OUT, 'title-' + name + '.jpg'), type: 'jpeg', quality: 80 });
    const isOpen = () => p.evaluate(() => !!document.querySelector('#wh-film[open]')), nofilm = () => assert(!got.some(f => /mp4/.test(f)), 'film fetched before the tap: ' + got);
    nofilm(); await tap('#wh-watch'); assert(await isOpen()); await p.waitForTimeout(700); nofilm();
    assert(await p.evaluate(() => [...document.querySelectorAll('.gxfm-row img')].every(i => i.naturalWidth > 0)), 'stills'); if (OUT && ph && name && !saved) await p.screenshot({ path: path.join(OUT, 'panel-phone.jpg'), type: 'jpeg', quality: 80 });
    await tap('.gxfm-x'); assert(!await isOpen(), 'X'); await tap('#wh-watch'); await p.keyboard.press('Escape'); await p.waitForTimeout(400); assert(!await isOpen(), 'Escape'); await tap('#wh-watch'); await p.goBack(); await p.waitForTimeout(400); assert(!await isOpen() && p.url() === url, 'back'); nofilm();
    for (const i of [1, 2]) {
      if (i === 1) { await tap('#wh-watch'); await tap('.gxfm-row'); } else { await p.evaluate(() => { const v = document.querySelector('.gxfm-film'); v.currentTime = v.duration - .4; }); await p.waitForSelector('.gxfm-end:not([hidden])'); if (OUT) await p.screenshot({ path: path.join(OUT, 'end-' + w + 'x' + h + '.png') }); await tap('.gxfm-end .wh-sec'); }
      await p.waitForTimeout(1500); const a = await p.evaluate(() => { const v = document.querySelector('.gxfm-film'), r = v.getBoundingClientRect(); return [v.currentTime, v.duration, v.videoWidth, r.width | 0, r.height | 0, r.bottom <= innerHeight, v.currentSrc]; }); await p.waitForTimeout(1000); const t = await p.evaluate(() => document.querySelector('.gxfm-film').currentTime);
      assert(t > a[0] && a[0] > 0, 'time runs'); assert(a[5], 'film below the screen'); assert(a[6].includes('film' + i + (ph ? '-phone' : '-laptop'))); console.log(w + 'x' + h, 'film' + i, a[0].toFixed(1) + ' -> ' + t.toFixed(1) + ' of ' + a[1].toFixed(1) + ' s, shown ' + a[3] + 'x' + a[4]); if (OUT && i === 1) await p.screenshot({ path: path.join(OUT, 'play-' + w + 'x' + h + '.png') });
    }
    await p.evaluate(() => { const v = document.querySelector('.gxfm-film'); v.currentTime = v.duration - .4; }); await p.waitForSelector('.gxfm-end:not([hidden])'); await tap('.gxfm-end .wh-primary'); await p.waitForTimeout(800); assert(!await isOpen() && await p.evaluate(() => document.querySelector('#wh-title').hidden && WHP.game().seed === 365), 'first game');
    // from a running game: Menu, Settings, Help; the film leads back to the same game
    if (!saved) { await p.evaluate(() => { document.querySelectorAll('#wh-stage').forEach(e => e.remove()); }); const g = await p.evaluate(() => WH.serialize(WHP.game())); await p.evaluate(() => GX.menuPage('settings')); await p.waitForTimeout(400); await p.locator('#setd-help button', { hasText: 'Watch how to play' }).scrollIntoViewIfNeeded(); await tap('#setd-help button:has-text("Watch how to play")'); assert(await isOpen(), 'help');
      await p.route(/film1.*mp4/, r => r.abort()); await tap('.gxfm-row'); await p.waitForSelector('.gxfm-end p'); if (OUT) await p.screenshot({ path: path.join(OUT, 'error-' + w + 'x' + h + '.png') }); await tap('.gxfm-end .wh-primary'); assert(!await isOpen() && g === await p.evaluate(() => WH.serialize(WHP.game())), 'same game'); }
    assert.deepStrictEqual(errs, []); console.log(w + 'x' + h + (saved ? ' with a saved game' : ''), 'ok'); await c.close();
  }
  await br.close(); process.exit();
})().catch(e => { console.error(e.message); process.exit(1); });
