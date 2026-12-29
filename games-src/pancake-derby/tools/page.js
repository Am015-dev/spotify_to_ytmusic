// Opens the built page for the tools: const P = await open('phone', 'look=flat&speed=4'); real taps only (P.tap(css)).
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const DIR = process.env.PD_DIR || path.join(__dirname, '..', '..', '..', 'games', 'test', 'pancake-derby'), TYPE = { '.html': 'text/html', '.js': 'text/javascript' };
const SIZE = { phone: [402, 670, 2, true], small: [375, 553, 2, true], laptop: [1366, 768, 1, false], big: [2048, 1085, 1, false], wide: [2048, 1146, 1, false], tall: [402, 724, 2, true] };
exports.SIZE = SIZE; exports.open = async (size, q = '', init) => {
  const srv = http.createServer((a, b) => { const f = path.join(DIR, decodeURIComponent(a.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { b.writeHead(e ? 404 : 200, { 'content-type': TYPE[path.extname(f)] || 'application/octet-stream' }); b.end(d); }); }); await new Promise(r => srv.listen(0, r));
  const [width, height, deviceScaleFactor, hasTouch] = SIZE[size], browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: +process.env.DPR || deviceScaleFactor, hasTouch, isMobile: hasTouch }), page = await ctx.newPage(), errs = [];
  page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); if (init) await page.addInitScript(init);
  await page.goto('http://localhost:' + srv.address().port + '/?' + q + (process.env.PDQ ? '&' + process.env.PDQ : '')); await page.waitForSelector('body[data-ready]', { timeout: 60000 });
  const at = async (x, y) => hasTouch ? page.touchscreen.tap(x, y) : page.mouse.click(x, y);
  const tap = async s => { const b = await page.locator(s).first().boundingBox(); if (!b) throw new Error('not there: ' + s); await at(b.x + b.width / 2, b.y + b.height / 2); return [b.x + b.width / 2, b.y + b.height / 2]; };
  return { page, errs, tap, at, mine: () => page.waitForFunction(() => PDG.mine() || PDC.isOpen(), null, { timeout: 90000, polling: 60 }), close: async () => { await browser.close(); srv.close(); } };
};
