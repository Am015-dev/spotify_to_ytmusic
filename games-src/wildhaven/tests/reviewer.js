// Reviewer harness: opens Wildhaven the way a player sees it, for independent fun reviews.
// Motion is ON by default (?fx=1): the game switches all motion off under automation (navigator.webdriver), so without it a
// reviewer never sees the beats, the break ceremony or the rival's show. Real speed (no turbo), fresh save, sound muted.
//   const R = require('./reviewer.js'); const { page, browser, errors } = await R.open({ pc: false });   // phone 402x874 + iPhone insets 59/34
//   node games-src/wildhaven/tests/reviewer.js [--pc] [--url http://localhost:8792/wildhaven/] [--shot out.png]   (opens, waits 2 s, screenshots the title)
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..', '..');
const { chromium } = require(path.join(ROOT, 'games-src', 'node_modules', 'playwright'));
const FILE = path.join(ROOT, 'games-src', 'wildhaven', 'wildhaven.html');

async function open(o) {
  o = Object.assign({ pc: false, fx: true, url: null, file: FILE }, o || {});
  const browser = await chromium.launch({ executablePath: fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined });
  const ctx = await browser.newContext(o.pc ? { viewport: { width: 1366, height: 768 } } : { viewport: { width: 402, height: 874 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  const page = await ctx.newPage(), errors = [];
  page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  if (!o.pc) { const cdp = await ctx.newCDPSession(page); await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 59, bottom: 34, left: 0, right: 0 } }).catch(() => { }); }
  await page.addInitScript(fx => { try { if (!sessionStorage.getItem('rv')) { localStorage.clear(); sessionStorage.setItem('rv', '1'); } localStorage.setItem('wh-mute', '1'); if (fx) localStorage.setItem('wh-fx', '1'); } catch (e) { } }, o.fx);
  let url = o.url;
  if (!url) {   // serve the built file + the deployed media folder
    await page.route('http://wh.test/**', r => { const u = new URL(r.request().url()); const f = u.pathname === '/' ? o.file : path.join(ROOT, 'games', 'wildhaven', u.pathname);
      if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' }); r.fulfill({ status: 200, body: fs.readFileSync(f), contentType: f.endsWith('.webp') ? 'image/webp' : 'text/html' }); });
    url = 'http://wh.test/';
  }
  await page.goto(url + (o.fx ? (url.includes('?') ? '&' : '?') + 'fx=1' : ''));
  return { browser, ctx, page, errors };
}
module.exports = { open };
if (require.main === module) (async () => {
  const a = process.argv.slice(2), arg = k => a.includes(k) ? a[a.indexOf(k) + 1] : null;
  const { browser, page, errors } = await open({ pc: a.includes('--pc'), url: arg('--url') });
  await page.waitForTimeout(2000); await page.screenshot({ path: arg('--shot') || '/tmp/wh-review-title.png' });
  console.log(JSON.stringify({ motion: await page.evaluate(() => WHART.motion()), errors }));
  await browser.close();
})();
