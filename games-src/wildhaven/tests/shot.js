// Quick screenshot helper: node tests/shot.js <out.png> [--pc] [--size WxH] [--eval "js"] [--wait ms]. Routes http://wh.test/ to wildhaven.html.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..', '..');
const { chromium } = require(path.join(ROOT, 'games-src', 'node_modules', 'playwright'));
const a = process.argv.slice(2), arg = (k, d) => { const i = a.indexOf(k); return i > -1 ? a[i + 1] : d; };
const pc = a.includes('--pc'), [W, H] = arg('--size', pc ? '1366x768' : '402x874').split('x').map(Number);
const file = path.join(ROOT, 'games-src', 'wildhaven', 'wildhaven.html');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const ctx = await b.newContext(pc ? { viewport: { width: W, height: H } } : { viewport: { width: W, height: H }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  const pg = await ctx.newPage(); pg.on('pageerror', e => console.log('ERR', e.message));
  await pg.route('http://wh.test/**', r => { const u = new URL(r.request().url()); const f = u.pathname === '/' ? file : path.join(ROOT, 'games', 'wildhaven', u.pathname);
    if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' }); r.fulfill({ status: 200, body: fs.readFileSync(f), contentType: f.endsWith('.webp') ? 'image/webp' : 'text/html' }); });
  await pg.addInitScript(() => { try { localStorage.clear(); localStorage.setItem('wh-speed', 'fast'); } catch (e) { } });
  await pg.goto('http://wh.test/' + arg('--q', '')); await pg.waitForTimeout(500);
  const ev = arg('--eval', ''); if (ev) { const r = await pg.evaluate(ev); if (r !== undefined) console.log(JSON.stringify(r)); }
  await pg.waitForTimeout(+arg('--wait', 600));
  await pg.screenshot({ path: a[0] }); await b.close();
})();
