// Real-input smoke: from the title tap Quick game -> Start, play turns by tapping glowing things like a player, then force the end and reach the result.
// node smoke.js [url] ; FULL=1 plays the whole game by taps (no forced end). Phone portrait (touch) and PC (mouse).
const { chromium } = require('playwright'); const path = require('path'), PL = require('./test/player');
const URL = process.argv[2] || 'file://' + path.join(__dirname, 'vale-of-banners.html') + '?fast=1';
const TURNS = process.env.FULL ? 999 : 3;
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-sandbox'] }); let fails = 0;
  for (const [name, vp, touch] of [['phone', { width: 390, height: 763 }, true], ['land', { width: 844, height: 390 }, true], ['pc', { width: 1440, height: 860 }, false]]) {
    const ctx = await b.newContext({ viewport: vp, hasTouch: touch, isMobile: touch }), page = await ctx.newPage(), errs = [];
    page.on('pageerror', e => errs.push(String(e))); page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
    await page.goto(URL, { waitUntil: 'load' }); await page.waitForTimeout(400);
    const tap = async loc => { if (touch) await loc.tap(); else await loc.click(); };
    await tap(page.locator('#quickB')); await tap(page.locator('#goB'));
    let turns = 0, acts = 0, quiet = 0; const touch1 = async s => { await tap(page.locator(s + ' >> visible=true').first()); };
    while (turns < TURNS && quiet < 3000) {
      const did = await PL.step(page, touch1, 'lit'); if (did === 'result') break; if (!did) { quiet++; await page.waitForTimeout(20); continue; } quiet = 0; acts++; if (did === '#endB') turns++;
      if (turns === 1 && acts < 40) await page.screenshot({ path: `shots/smoke-${name}-mid.png` });
    }
    if (!process.env.FULL) await page.evaluate(() => UI.forceEnd());
    await page.waitForSelector('#rs:not([hidden]) #again', { timeout: 30000 }).catch(() => { });
    const done = await page.locator('#rs:not([hidden]) #again').count(); await page.screenshot({ path: `shots/smoke-${name}-result.png` });
    const sc = await page.evaluate(() => G.P.map(p => p.vp).join('/') + ' over=' + G.over);
    console.log(name, done ? 'PASS reached result' : 'FAIL no result', 'turns', turns, 'taps', acts, 'scores', sc, 'errors:', errs.length, errs.slice(0, 2).join(' | ')); if (!done || errs.length) fails++;
    await ctx.close();
  }
  await b.close(); process.exit(fails ? 1 : 0);
})();
