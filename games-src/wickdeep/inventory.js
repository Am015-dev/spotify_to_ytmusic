// Art inventory: plays title -> rooms 1-3 -> mission 1 result with the ringed-tap bot (402x874, turbo) and records every image the page draws.
// Art is inlined (data: URIs), so "requests" are identified by md5 of the data URI -> file in art/ (or the Kenney sheet tile id for canvas sprites).
// usage: node inventory.js [file.html] [out.json]
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs'), crypto = require('crypto');
const { turbo } = require('../scripts/turbo.js');
const FILE = 'file://' + path.resolve(process.argv[2] || path.join(__dirname, 'wickdeep.html'));
const OUTJ = path.resolve(process.argv[3] || path.join(__dirname, 'proof', 'inventory.json'));
const md5 = s => crypto.createHash('md5').update(s).digest('hex').slice(0, 10);
const ARTDIR = path.join(__dirname, 'art');
const known = {};
for (const f of fs.readdirSync(ARTDIR)) if (/\.(webp|png)$/.test(f)) { const mime = f.endsWith('png') ? 'image/png' : 'image/webp'; known[md5('data:' + mime + ';base64,' + fs.readFileSync(path.join(ARTDIR, f)).toString('base64'))] = 'art/' + f; }
const HOOK = () => {
  window.__dr = {}; // canvas drawImage sources
  const o = CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage = function (im, ...a) {
    let k = '';
    if (im instanceof HTMLImageElement) k = im.src.startsWith('data:') ? 'IMG:' + im.src.length + ':' + im.src.slice(-40) : 'IMG:' + im.src.slice(0, 80);
    else if (a.length >= 8) k = 'SHEET:' + (a[0] / 16) + ',' + (a[1] / 16) + ':' + (im.width || '?');
    else if (im instanceof HTMLCanvasElement) k = 'CANVAS(sprite-cache)';
    if (k) window.__dr[k] = (window.__dr[k] || 0) + 1;
    return o.call(this, im, ...a);
  };
  const ft = CanvasRenderingContext2D.prototype.fillText; window.__tx = {};
  CanvasRenderingContext2D.prototype.fillText = function (t) { if (/\p{Extended_Pictographic}/u.test(t)) window.__tx[t] = 1; return ft.apply(this, arguments); };
};
const SNAP = () => {
  const out = { bg: {}, imgs: {}, tiles: {}, emoji: {} };
  const css = {};
  for (const sh of document.styleSheets) { try { for (const r of sh.cssRules) { const m = r.cssText.match(/--wd-[\w-]+:\s*url\(([^)]*)\)/g); if (m) m.forEach(x => { const mm = x.match(/(--wd-[\w-]+):\s*url\(([^)]*)\)/); css[mm[1]] = mm[2]; }); } } catch (e) {} }
  out.vars = css;
  document.querySelectorAll('*').forEach(e => {
    if (!e.getClientRects().length || getComputedStyle(e).visibility === 'hidden') return;
    for (const pseudo of [null, '::before', '::after']) {
      const bg = getComputedStyle(e, pseudo).backgroundImage;
      if (bg && bg !== 'none' && /url\(/.test(bg)) { const u = (bg.match(/url\("?([^")]*)"?\)/g) || []).map(s => s.replace(/^url\("?|"?\)$/g, '')); u.forEach(x => { const k = x.startsWith('data:') ? x : x.slice(0, 100); out.bg[k] = (out.bg[k] || []).concat((e.id ? '#' + e.id : e.tagName.toLowerCase()) + '.' + String(e.className).split(' ')[0] + (pseudo || '')).slice(0, 3); }); }
    }
    if (e.tagName === 'IMG') out.imgs[e.src.slice(0, 100)] = 1;
    if (e.tagName === 'CANVAS' && e.dataset.tile) out.tiles[e.dataset.tile + (e.dataset.tint ? '|t' : '')] = (out.tiles[e.dataset.tile] || 0) + 1;
    const own = [].filter.call(e.childNodes, n => n.nodeType === 3).map(n => n.textContent).join('');
    const m = own.match(/\p{Extended_Pictographic}️?/gu); if (m) m.forEach(x => out.emoji[x] = (out.emoji[x] || 0) + 1);
  });
  return out;
};
const st = () => ({ mode: UI.mode, busy: UI.busy, room: UI.room || 0, done: !!(G && G.done), sc: G && G.sc, rooms: !!localStorage.getItem('wickdeep-rooms-v1'), camp1: !!(CAMP && CAMP.done && CAMP.done[1]), next: WDNEXT() });
const ringed = () => { const e = document.querySelector('.nx-t'); if (!e || e.offsetParent === null) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const ctx = await b.newContext({ viewport: { width: 402, height: 874 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
  await turbo(ctx, 40); await ctx.addInitScript(HOOK);
  const page = await ctx.newPage(); const errs = [], fails = [], reqs = new Set();
  page.on('pageerror', e => errs.push(e.message)); page.on('requestfailed', r => fails.push(r.url().slice(0, 80)));
  page.on('request', r => { if (r.resourceType() === 'image' || /\.(png|webp|jpe?g|svg|gif)(\?|$)/.test(r.url())) reqs.add(r.url().slice(0, 100)); });
  await page.goto(FILE); await page.evaluate(() => localStorage.clear()); await page.reload(); await page.waitForTimeout(300);
  const agg = { bg: {}, imgs: {}, tiles: {}, emoji: {}, vars: {} }, merge = s => { for (const k of ['bg', 'imgs', 'tiles', 'emoji']) Object.assign(agg[k], s[k]); Object.assign(agg.vars, s.vars); };
  merge(await page.evaluate(SNAP)); // title
  let idle = 0, last = '', screens = {};
  for (let i = 0; i < 6000; i++) {
    const s = await page.evaluate(st), key = s.mode + s.room + s.sc + s.done;
    if (key !== last) { last = key; await page.waitForTimeout(60); merge(await page.evaluate(SNAP)); }
    if (i % 25 === 0) merge(await page.evaluate(SNAP));
    if (s.camp1) break;
    const t = await page.evaluate(ringed);
    if (t) { await page.touchscreen.tap(t.x, t.y); idle = 0; await page.waitForTimeout(15); } else { if (++idle > 120) break; await page.waitForTimeout(20); }
  }
  merge(await page.evaluate(SNAP));
  const dr = await page.evaluate(() => window.__dr), tx = await page.evaluate(() => window.__tx);
  const label = k => /^data:/.test(k) ? (known[md5(k)] || 'UNKNOWN data-uri len=' + k.length + ' md5=' + md5(k)) : k;
  const res = {
    bg: Object.entries(agg.bg).map(([k, w]) => [label(k), w.join(' ')]), imgs: Object.keys(agg.imgs).map(label),
    canvasSprites: dr, canvasEmoji: Object.keys(tx), domTiles: agg.tiles, emoji: agg.emoji, requests: [...reqs], pageerrors: errs, failed: fails
  };
  fs.mkdirSync(path.dirname(OUTJ), { recursive: true }); fs.writeFileSync(OUTJ, JSON.stringify(res, null, 1));
  console.log(JSON.stringify(res, null, 1).slice(0, 6000));
  await b.close();
})();
