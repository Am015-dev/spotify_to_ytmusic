// Regression: Bug tool Send works top-level, inside the shelf iframe, and behind a path-prefix proxy (/p/<port>/).
// usage: NODE_PATH=$(npm root -g) node games-src/scripts/bugtool-e2e.js <builds-dir> [slug=sands-of-qamar] [shelfId=sands]
// <builds-dir> = build-all.py --no-check --out DIR output containing DIR/<slug>/index.html. Starts devserve.py + a prefix proxy itself.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const BUILDS = path.resolve(process.argv[2] || ''), SLUG = process.argv[3] || 'sands-of-qamar', ID = process.argv[4] || 'sands', PORT = 8790, PPORT = 8791, PFX = '/p/8780/';
const REP = path.resolve(__dirname, '..', '.reports'); let bad = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
const sleep = ms => new Promise(r => setTimeout(r, ms)), dirs = () => fs.existsSync(REP) ? fs.readdirSync(REP) : [];
function proxy() {   // mounts the server under /p/8780/ like a preview host: strips the prefix, never rewrites Location
  return http.createServer((q, s) => {
    if (!q.url.startsWith(PFX)) { s.writeHead(404); return s.end('outside prefix: ' + q.url); }
    const r = http.request({ host: '127.0.0.1', port: PORT, path: '/' + q.url.slice(PFX.length), method: q.method, headers: { ...q.headers, host: 'localhost:' + PORT } }, p => { s.writeHead(p.statusCode, p.headers); p.pipe(s); });
    r.on('error', e => { s.writeHead(502); s.end(String(e)); }); q.pipe(r);
  }).listen(PPORT);
}
async function sendOne(page, frameLoc, label, text) {
  const before = new Set(dirs()), fl = frameLoc || page;
  await fl.locator('.gxdev-btn:not(.gxdev-cnt)').waitFor({ timeout: 20000 });
  await sleep(1500); await fl.locator('body').click({ position: { x: 300, y: 300 }, force: true }).catch(() => {});
  await page.keyboard.press('F1');
  await fl.locator('.gxdev-box textarea').fill(text);
  await fl.locator('.gxdev-box .gxdev-pri').click();
  await fl.locator('.gxdev-toast, .gxdev-msg:not(:empty)').first().waitFor({ timeout: 40000 }).catch(() => {});
  await sleep(1500);
  const said = await fl.locator('.gxdev-toast, .gxdev-msg').allInnerTexts();
  const fresh = dirs().filter(d => !before.has(d)), saved = fresh.some(d => fs.readFileSync(path.join(REP, d, 'report.md'), 'utf8').includes(text));
  ok(saved, label + ': report lands in .reports (' + fresh.join(',') + ')');
  ok(said.some(t => /^Sent /.test(t)), label + ': page says "' + said.join(' | ').slice(0, 100) + '"');
}
(async () => {
  const srv = spawn('python3', [path.join(__dirname, 'devserve.py'), '--port', PORT, '--builds', BUILDS], { stdio: 'ignore' }), px = proxy();
  await sleep(1500);
  const br = await chromium.launch({ executablePath: process.env.GX_CHROMIUM || '/opt/pw-browsers/chromium' });
  const stamp = Date.now();
  try {
    for (const m of [
      ['top-level', `http://localhost:${PORT}/${SLUG}/?dev=1`, false],
      ['shelf iframe', `http://localhost:${PORT}/#${ID}`, true],
      ['prefix proxy', `http://localhost:${PPORT}${PFX}${SLUG}/?dev=1`, false],
      ['prefix proxy + shelf iframe', `http://localhost:${PPORT}${PFX}#${ID}`, true]]) {
      const ctx = await br.newContext({ viewport: { width: 1200, height: 800 } }), page = await ctx.newPage(), errs = [];
      page.on('pageerror', e => errs.push(e.message));
      await page.goto(m[1], { waitUntil: 'load' });
      const fl = m[2] ? page.frameLocator('#frame') : null;
      await sendOne(page, fl, m[0], 'e2e-' + stamp + '-' + m[0].replace(/\W/g, ''));
      if (errs.length) ok(false, m[0] + ': page errors ' + errs.join('; ').slice(0, 150));
      await ctx.close();
    }
    const c2 = await br.newContext({ viewport: { width: 1200, height: 800 } }), p2 = await c2.newPage();   // endpoint blocked: red button + real error text
    await p2.route('**/__report/**', r => r.fulfill({ status: 404, body: 'no' }));
    await p2.goto(`http://localhost:${PORT}/${SLUG}/?dev=1`, { waitUntil: 'load' });
    await p2.waitForSelector('.gxdev-btn[data-gxdev-bad]', { timeout: 15000 }).then(() => ok(true, 'blocked: Bug button turns red'), () => ok(false, 'blocked: Bug button not red'));
    await p2.keyboard.press('F1'); await p2.locator('.gxdev-box textarea').fill('x'); await p2.locator('.gxdev-box .gxdev-pri').click();
    const m = await p2.locator('.gxdev-msg').filter({ hasText: 'Send failed' }).innerText({ timeout: 20000 }).catch(() => '');
    ok(/HTTP 404 \/__report\/chunk/.test(m), 'blocked: message shows "' + m.slice(0, 90) + '"');
  } catch (e) { ok(false, 'exception ' + String(e.message).split('\n')[0]); }
  await br.close(); srv.kill(); px.close(); console.log(bad ? 'FAIL' : 'ALL PASS'); process.exit(bad ? 1 : 0);
})();
