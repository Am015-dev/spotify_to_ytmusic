// End-to-end test of the dev bug notes (shell/gx-devreport.js + scripts/devserve.py) with REAL keys and taps.
// usage: python3 games-src/scripts/devserve.py --src &   then
//   PLAYWRIGHT_BROWSERS_PATH=/tmp/pwwk NODE_PATH=$(npm root -g) node games-src/scripts/devreport-test.js http://localhost:8810 [slug] [scn]
// Chromium 1912x936 (F1 + mouse) and WebKit iPhone 15 portrait + landscape (Bug tap). Per run: 3 notes queued, the shot
// excludes the note box, the queue survives a resize, Send saves report.md + 3 shots + 3 states, the fallback works when
// POST fails, and the page without ?dev=1 has no tool. Prints PASS/FAIL lines; exit 1 on any FAIL.
const { chromium, webkit, devices } = require('playwright'); const fs = require('fs'), path = require('path');
const BASE = (process.argv[2] || 'http://localhost:8810').replace(/\/$/, ''), SLUG = process.argv[3] || 'wildhaven', SCN = process.argv[4] || 'wh-board';
const REPORTS = path.resolve(__dirname, '..', '.reports'), OUT = process.env.OUT || '/tmp/devreport-shots'; fs.mkdirSync(OUT, { recursive: true });
let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const dirs = () => fs.existsSync(REPORTS) ? fs.readdirSync(REPORTS).sort() : [];

async function openGame(page, q) { await page.goto(`${BASE}/${SLUG}/?${q}`, { waitUntil: 'load' }); await page.waitForFunction(() => window.GXSCN && window.GXSCN.ready, null, { timeout: 30000 }).catch(() => {}); await sleep(1500); }

// mean pixel difference between the queued shot and a real screenshot, inside the rectangle where the note box was
async function diffInBox(page, real, box, shot) {
  return page.evaluate(async ([real, box, shot]) => {
    const load = s => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = s; });
    const [a, b] = await Promise.all([load(real), load(shot)]), W = innerWidth, H = innerHeight;
    const px = im => { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.drawImage(im, 0, 0, W, H); return x.getImageData(box.x, box.y, box.w, box.h).data; };
    const p = px(a), q = px(b); let s = 0; for (let i = 0; i < p.length; i += 4) s += Math.abs(p[i] - q[i]) + Math.abs(p[i + 1] - q[i + 1]) + Math.abs(p[i + 2] - q[i + 2]);
    return s / (p.length / 4) / 3;
  }, [real, box, shot]);
}

async function addNote(page, how, text, touch) {
  if (how === 'key') await page.keyboard.press('F1');
  else { const b = await page.locator('.gxdev-btn:not(.gxdev-cnt)').boundingBox(); touch ? await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2) : await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); }
  await page.waitForSelector('.gxdev-box textarea', { timeout: 3000 });
  await page.keyboard.type(text);
  const a = await page.locator('.gxdev-box .gxdev-pri').boundingBox();
  touch ? await page.touchscreen.tap(a.x + a.width / 2, a.y + a.height / 2) : await page.mouse.click(a.x + a.width / 2, a.y + a.height / 2);
  await page.waitForSelector('.gxdev-box', { state: 'detached', timeout: 3000 });
}
const tapSel = async (page, sel, touch) => { const b = await page.locator(sel).first().boundingBox(); touch ? await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2) : await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); };

async function run(name, browser, ctxOpt, how, touch, resizeTo) {
  const ctx = await browser.newContext({ ...ctxOpt, acceptDownloads: true }), page = await ctx.newPage(), errs = [];
  page.on('pageerror', e => errs.push(e.message));
  await openGame(page, `dev=1&scn=${SCN}`);
  ok(await page.locator('.gxdev-btn').first().isVisible(), `${name}: Bug button shown with ?dev=1`);
  // 1. the shot excludes the note box: compare with a real screenshot taken just before
  const real = 'data:image/png;base64,' + (await page.screenshot()).toString('base64');
  await (how === 'key' ? page.keyboard.press('F1') : tapSel(page, '.gxdev-btn:not(.gxdev-cnt)', touch));
  await page.waitForSelector('.gxdev-box textarea');
  const bx = await page.locator('.gxdev-box').boundingBox(), box = { x: Math.round(bx.x), y: Math.round(bx.y), w: Math.round(bx.width), h: Math.round(bx.height) };
  const withBox = 'data:image/png;base64,' + (await page.screenshot()).toString('base64');
  await page.keyboard.type('this text overflows');
  await tapSel(page, '.gxdev-box .gxdev-pri', touch);
  await page.waitForFunction(() => GXDEV.queue[0] && GXDEV.queue[0].shot, null, { timeout: 20000 });
  const shot = await page.evaluate(() => GXDEV.queue[0].shot.png || GXDEV.queue[0].shot.svg);
  ok(/^data:image\/png/.test(shot), `${name}: shot is a PNG (${Math.round(shot.length / 1024)} KB)`);
  fs.writeFileSync(path.join(OUT, name + '-shot1.png'), Buffer.from(shot.split(',')[1], 'base64'));
  const dShot = await diffInBox(page, real, box, shot), dBox = await diffInBox(page, real, box, withBox);
  ok(dShot < 25 && dBox > dShot * 2, `${name}: shot excludes the note box (diff in box area: shot ${dShot.toFixed(1)} vs screenshot-with-box ${dBox.toFixed(1)})`);
  // 2. two more notes, then resize: the queue survives
  await addNote(page, how, 'second note', touch); await addNote(page, how, 'third note: rival hand', touch);
  ok(await page.locator('.gxdev-cnt').textContent() === '3', `${name}: counter shows 3`);
  await page.setViewportSize(resizeTo); await sleep(800);
  ok(await page.evaluate(() => GXDEV.queue.length) === 3 && await page.locator('.gxdev-cnt').textContent() === '3', `${name}: queue of 3 survives resize to ${resizeTo.width}x${resizeTo.height}`);
  // 3. review: add a 4th, delete it in the list -> 3
  await addNote(page, how, 'delete me', touch);
  await tapSel(page, '.gxdev-cnt', touch); await page.waitForSelector('.gxdev-item');
  { const b = await page.locator('.gxdev-item button').last().boundingBox(); touch ? await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2) : await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); } await sleep(200);
  ok(await page.locator('.gxdev-item').count() === 3, `${name}: review list deletes a note (3 left)`);
  const fs13 = await page.evaluate(() => Math.min(...[...document.querySelectorAll('.gxdev-box *')].filter(e => e.childNodes.length && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())).map(e => parseFloat(getComputedStyle(e).fontSize))));
  ok(fs13 >= 13, `${name}: dialog text >= 13px (min ${fs13})`);
  // 4. Send all -> devserve saves everything
  const before = dirs();
  await tapSel(page, '.gxdev-box .gxdev-pri', touch);
  await page.waitForFunction(() => !document.querySelector('.gxdev-box') && GXDEV.queue.length === 0, null, { timeout: 20000 }).catch(() => {});
  const nu = dirs().filter(d => !before.includes(d)), d = nu.length && path.join(REPORTS, nu[nu.length - 1]);
  const md = d && fs.existsSync(path.join(d, 'report.md')) ? fs.readFileSync(path.join(d, 'report.md'), 'utf8') : '';
  const files = d ? fs.readdirSync(d) : [];
  const st = d && fs.existsSync(path.join(d, 'state-1.json')) ? JSON.parse(fs.readFileSync(path.join(d, 'state-1.json'))) : {};
  const pngOk = [1, 2, 3].every(i => files.includes(`shot-${i}.png`) && fs.readFileSync(path.join(d, `shot-${i}.png`)).slice(1, 4).toString() === 'PNG');
  ok(!!md && /this text overflows/.test(md) && /third note/.test(md) && !/delete me/.test(md) && pngOk && files.includes('state-3.json'), `${name}: batch POST saved report.md + 3 shots + 3 states in ${d ? path.relative(path.resolve(__dirname, '../..'), d) : '(none)'}`);
  ok(st.game && st.game.summary && st.game.summary.phase && /^[0-9a-f]{32}$/.test(st.build) && st.viewport && st.url && st.scn === SCN, `${name}: state has phase=${st.game && st.game.summary.phase}, build md5, viewport, URL, scn`);
  ok(errs.length === 0, `${name}: no page errors ${errs.slice(0, 2).join(' | ')}`);
  // 5. fallback when POST fails
  await page.route('**/__report', r => r.abort());
  await addNote(page, how, 'fallback note', touch);
  await tapSel(page, '.gxdev-cnt', touch); await page.waitForSelector('.gxdev-item');
  await tapSel(page, '.gxdev-box .gxdev-pri', touch);
  await page.waitForFunction(() => /No session/.test((document.querySelector('.gxdev-msg') || {}).textContent || ''), null, { timeout: 8000 }).catch(() => {});
  const label = await page.locator('.gxdev-box .gxdev-pri').textContent().catch(() => '');
  if (label === 'Share') {
    await tapSel(page, '.gxdev-box .gxdev-pri', touch); await sleep(500);
    const sh = await page.evaluate(() => window.__shared);
    ok(sh && sh.files.includes('bug-1.png') && sh.files.includes('bug-notes.txt'), `${name}: POST failed -> share sheet with ${sh && sh.files.join(', ')}`);
  } else {
    const dl = []; page.on('download', x => dl.push(x.suggestedFilename()));
    await tapSel(page, '.gxdev-box .gxdev-pri', touch); await sleep(1500);
    const fb = await page.evaluate(() => window.__gxdevFallback);
    ok(label === 'Download' && dl.includes('bug-1.png') && fb && fb.files.includes('bug-notes.txt'), `${name}: POST failed -> ${label}: downloads ${dl.join(', ')}; clipboard ${fb && fb.clip}`);
  }
  await page.screenshot({ path: path.join(OUT, name + '-after.png') });
  // 6. the normal build: no tool
  const p2 = await ctx.newPage(); await openGame(p2, `scn=${SCN}`);
  const none = await p2.evaluate(() => { const e = new KeyboardEvent('keydown', { key: 'F1', cancelable: true, bubbles: true }); window.dispatchEvent(e);
    return { btn: !!document.querySelector('[data-gxdev],.gxdev-btn,.gxdev-box'), api: typeof window.GXDEV + '/' + typeof window.__devState + '/' + typeof window.GXDEV_GAME, prevented: e.defaultPrevented }; });
  if (how === 'key') await p2.keyboard.press('F1');
  await sleep(300);
  const box2 = await p2.locator('.gxdev-box').count();
  ok(!none.btn && none.api === 'undefined/undefined/undefined' && !none.prevented && box2 === 0, `${name}: without ?dev=1 no button, no dialog, no F1 listener, no API (${JSON.stringify(none)})`);
  await ctx.close();
}

(async () => {
  const cb = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });   // the session's Chromium (WebKit comes from PLAYWRIGHT_BROWSERS_PATH)
  await run('chromium-1912x936', cb, { viewport: { width: 1912, height: 936 }, permissions: ['clipboard-read', 'clipboard-write'] }, 'key', false, { width: 1366, height: 768 });
  await cb.close();
  const wb = await webkit.launch(), ip = devices['iPhone 15'];
  const share = { }; // WebKit on Linux has no share sheet: stub navigator.share to record the files (the iPhone path), as Safari would receive them
  const ctxP = { ...ip }, ctxL = { ...ip, viewport: { width: ip.viewport.height, height: ip.viewport.width } };
  await run('webkit-iphone15-portrait', wb, ctxP, 'tap', true, { width: ip.viewport.height, height: ip.viewport.width });
  const wb2 = wb; const origNew = wb2.newContext.bind(wb2);
  wb2.newContext = async o => { const c = await origNew(o); await c.addInitScript(() => { navigator.canShare = () => true; navigator.share = d => { window.__shared = { files: d.files.map(f => f.name), text: d.text }; return Promise.resolve(); }; }); return c; };
  await run('webkit-iphone15-landscape', wb2, ctxL, 'tap', true, { width: ip.viewport.width, height: ip.viewport.height });
  await wb.close();
  console.log(bad ? `${bad} FAIL` : 'ALL PASS'); process.exit(bad ? 1 : 0);
})();
