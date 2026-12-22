// Pictures of story scenes: node story-shoot.js <out dir> <WxH> <s01:before,s01:won:big,...|demo> [classic|fabric]   one shot per line, as <scene>-<line>.png; prints times and errors
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
(async () => {
  const [out, size, q, look] = process.argv.slice(2), [w, h] = size.split('x').map(Number), ph = w < 700; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(), c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: ph, isMobile: ph, deviceScaleFactor: 1 }), p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('file://' + path.join(__dirname, 'stitchwise.html') + '?look=' + (look || 'fabric') + '&story=' + q); await p.waitForFunction(() => STORY.now, null, { timeout: 9000 });
  let n = 0, last = ''; for (;;) { const s = await p.evaluate(() => STORY.now && STORY.now.lines && [STORY.now.id, STORY.now.s, STORY.now.i].join('-')); if (!s) { await p.waitForTimeout(80); if (!await p.evaluate(() => !!STORY.now)) break; continue; } await p.waitForTimeout(1150); await p.screenshot({ path: path.join(out, String(++n).padStart(3, '0') + '_' + s + '.png') }); await p.evaluate(() => document.querySelector('.js-text').click()); }
  console.log(n, 'pictures; errors', JSON.stringify(errs)); await b.close();
})();
