// REAL iPhone Safari engine (WebKit) screenshots + tap smoke. The owner plays on an iPhone: Chromium-only tests missed bugs (clicks dead, animals outside the grid, layout differences).
// one-time setup in a cloud session: PLAYWRIGHT_BROWSERS_PATH=/tmp/pwwk node $(npm root -g)/playwright/cli.js install webkit && node $(npm root -g)/playwright/cli.js install-deps webkit
// usage: PLAYWRIGHT_BROWSERS_PATH=/tmp/pwwk NODE_PATH=$(npm root -g) node games-src/scripts/webkit-shot.js <slug> [scn] [--base http://localhost:8779] [--out /tmp/wk]
// output: <out>/<slug>-<scn|home>-webkit.png and -chromium.png (same viewport) so you can LOOK at both; prints page errors and console errors seen in WebKit.
const { webkit, chromium, devices } = require('playwright'); const fs = require('fs');
const a = process.argv.slice(2), slug = a[0], scn = a[1] && !a[1].startsWith('--') ? a[1] : '';
const arg = (k, d) => { const i = a.indexOf(k); return i > -1 ? a[i + 1] : d; };
const BASE = arg('--base', 'https://am015-dev.github.io/spotify_to_ytmusic'), OUT = arg('--out', '/tmp/wk'); fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const wb = await webkit.launch(); const ctx = await wb.newContext({ ...devices['iPhone 15'] }); const wp = await ctx.newPage(); const errs = [];
  wp.on('pageerror', e => errs.push('PAGEERR ' + String(e.message).slice(0, 200))); wp.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text().slice(0, 200)); });
  const cb = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-sandbox'] });
  const cp = await cb.newPage({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true });
  for (const [n, p] of [['webkit', wp], ['chromium', cp]]) {
    await p.goto(BASE + '/' + slug + '/?fx=1' + (scn ? '&scn=' + scn : '') + '&x=' + Date.now(), { waitUntil: 'load' }); await p.waitForTimeout(4500);
    await p.screenshot({ path: OUT + '/' + slug + '-' + (scn || 'home') + '-' + n + '.png' });
  }
  console.log('WebKit errors:', errs.length); errs.slice(0, 10).forEach(e => console.log(e)); await wb.close(); await cb.close();
})();
