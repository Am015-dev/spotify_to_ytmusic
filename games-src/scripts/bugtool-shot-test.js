// Bug-note screenshot test (shell/gx-devreport.js + devserve.py) at 402x874 dpr 3 with an iPhone user agent.
// WebKit is not installed, so it runs in Chromium: the lost-canvas-id fault shows there too, and the Safari branch runs by user agent.
// Sends each note, then compares the SAVED picture with a real screenshot (whole page, and the biggest canvas area).
// usage: NODE_PATH=$(npm root -g) node games-src/scripts/bugtool-shot-test.js
const { chromium, devices } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path');

const SCRIPTS = __dirname, REPORTS = path.resolve(SCRIPTS, '..', '.reports');
const PAGES = [
  'test/redline-near/?look=night&dev=1',
  'test/nightrun-new/?dev=1',
  'test/pancake-derby/?dev=1'   // one 2D game
];
const sleep = ms => new Promise(r => setTimeout(r, ms));
let bad = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };

function startServer() {
  return new Promise((resolve, reject) => {
    const p = spawn('python3', [path.join(SCRIPTS, 'devserve.py')], { stdio: ['ignore', 'pipe', 'pipe'] });
    let buf = '';
    const t = setTimeout(() => reject(new Error('devserve.py did not start')), 15000);
    p.stdout.on('data', d => { buf += d; const m = buf.match(/DEV_URL (\S+?)\/?\s/); if (m) { clearTimeout(t); resolve({ p, base: m[1] }); } });
    p.on('error', reject);
  });
}

// mean per-channel difference of two pictures inside box (CSS px), and how much the sent one varies there
async function compare(page, a, b, box) {
  return page.evaluate(async ([a, b, r]) => {
    const load = s => new Promise(f => { const i = new Image(); i.onload = () => f(i); i.src = s; });
    const [A, B] = await Promise.all([load(a), load(b)]);
    const px = im => { const c = document.createElement('canvas'); c.width = 201; c.height = 201; const x = c.getContext('2d'), k = im.width / 402;
      x.drawImage(im, r.x * k, r.y * k, r.w * k, r.h * k, 0, 0, 201, 201); return x.getImageData(0, 0, 201, 201).data; };
    const p = px(A), q = px(B); let s = 0, m = 0, v = 0; const n = p.length / 4;
    for (let i = 0; i < p.length; i += 4) { s += Math.abs(p[i] - q[i]) + Math.abs(p[i + 1] - q[i + 1]) + Math.abs(p[i + 2] - q[i + 2]); m += q[i + 1]; }
    m /= n; for (let i = 0; i < q.length; i += 4) v += (q[i + 1] - m) ** 2;
    return { diff: s / n / 3, spread: Math.sqrt(v / n), width: B.width };
  }, [a, b, box]);
}

async function runPage(browser, base, rel, before) {
  const t0 = Date.now();
  const ctx = await browser.newContext({ ...devices['iPhone 15'], viewport: { width: 402, height: 874 }, deviceScaleFactor: 3 });
  const page = await ctx.newPage(), errs = []; let sent = 0;
  page.on('pageerror', e => errs.push(e.message));
  page.on('request', r => { if (r.url().includes('__report/chunk')) sent += r.url().length; });
  await page.goto(base + '/' + rel, { waitUntil: 'load' });
  await page.waitForSelector('.gxdev-btn:not(.gxdev-cnt)', { timeout: 20000 });
  await sleep(4000);
  const canvas = await page.evaluate(() => [...document.querySelectorAll('canvas')].map(e => e.getBoundingClientRect())
    .map(r => ({ x: Math.max(0, r.left), y: Math.max(0, r.top), w: Math.min(innerWidth, r.right) - Math.max(0, r.left), h: Math.min(innerHeight, r.bottom) - Math.max(0, r.top) }))
    .filter(r => r.w > 20 && r.h > 20).sort((a, b) => b.w * b.h - a.w * a.h)[0]);
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });   // hold the game: both pictures show the same frame (the tool keeps its own)
  const real = 'data:image/png;base64,' + (await page.screenshot()).toString('base64');
  const dirs = new Set(fs.existsSync(REPORTS) ? fs.readdirSync(REPORTS) : []);
  await page.locator('.gxdev-btn:not(.gxdev-cnt)').tap();
  await page.locator('.gxdev-box textarea').fill('bug test note');
  await page.locator('.gxdev-box .gxdev-pri').tap();   // Add + Send
  let dir;
  for (let i = 0; i < 150 && !dir; i++) { await sleep(300); dir = (fs.existsSync(REPORTS) ? fs.readdirSync(REPORTS) : []).find(d => !dirs.has(d) && fs.existsSync(path.join(REPORTS, d, 'report.md'))); }
  ok(!!dir, rel + ': report saved');
  if (dir) {
    const d = path.join(REPORTS, dir), file = f => path.join(d, f), names = fs.readdirSync(d);
    const shot = 'data:image/jpeg;base64,' + fs.readFileSync(file('shot-1.png')).toString('base64');
    if (process.env.OUT) { const n = rel.split('/')[1]; fs.mkdirSync(process.env.OUT, { recursive: true }); fs.writeFileSync(path.join(process.env.OUT, n + '-sent.jpg'), fs.readFileSync(file('shot-1.png'))); fs.writeFileSync(path.join(process.env.OUT, n + '-real.png'), Buffer.from(real.split(',')[1], 'base64')); }
    const all = await compare(page, real, shot, { x: 0, y: 0, w: 402, h: 874 });
    ok(all.diff < 14 && all.width === 1000, rel + ': whole page difference ' + all.diff.toFixed(1) + ', width ' + all.width);
    if (canvas) { const c = await compare(page, real, shot, canvas); ok(c.diff < 18 && c.spread > 8, rel + ': canvas area difference ' + c.diff.toFixed(1) + ', spread ' + c.spread.toFixed(1)); }
    else console.log('NOTE ' + rel + ': no canvas on screen');
    const state = JSON.parse(fs.readFileSync(file('state-1.json')));
    ok(state.visible.length > 0 && state.visible.length <= 60, rel + ': ' + state.visible.length + ' visible texts in the state');
    ok(names.includes('shot-1-canvases.jpg') && names.includes('shot-1-page.jpg'), rel + ': canvases and page copy saved too');
  }
  ok(sent > 0 && sent < 560000, rel + ': uploaded ' + (sent / 1024).toFixed(0) + ' KB (about ' + Math.ceil(sent / 1800 / 6 * 0.3) + ' s at 6 requests per 0.3 s)');
  ok((Date.now() - t0) / 1000 < 60, rel + ': ran in ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s');
  ok(errs.length === 0, rel + ': no page errors ' + errs.slice(0, 2).join(' | '));
  await ctx.close();
}

(async () => {
  const before = fs.existsSync(REPORTS) ? new Set(fs.readdirSync(REPORTS)) : new Set();
  const { p: srv, base } = await startServer();
  let browser;
  try {
    browser = await chromium.launch();
    for (const rel of PAGES) await runPage(browser, base, rel, before);
  } catch (e) {
    ok(false, 'exception: ' + e.message);
  } finally {
    if (browser) await browser.close();
    srv.kill();
    if (fs.existsSync(REPORTS)) for (const d of fs.readdirSync(REPORTS)) if (!before.has(d)) fs.rmSync(path.join(REPORTS, d), { recursive: true, force: true });
  }
  console.log(bad ? bad + ' FAIL' : 'ALL PASS');
  process.exit(bad ? 1 : 0);
})();
