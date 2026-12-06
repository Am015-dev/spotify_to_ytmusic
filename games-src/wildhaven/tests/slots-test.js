// Art-ready test: every picture slot in asset-slots.json is named in the built page, and swapping pictures never moves the layout.
//   node games-src/wildhaven/tests/slots-test.js
// Runs 3 passes per screen (phone 402x874 + PC 1366x768; title, board, lesson 1, result):
//   real   = the current media files
//   none   = every media request answers 404 (fallback drawing must keep the layout, no page error, no visible broken image)
//   dummy  = EVERY slot (also the empty ones: WH_HAVE is widened to all slots) answers with a 300x900 picture (a different aspect)
// PASS = key boxes (HUD, map, action cards, dock, hand cards, title box) stay within 2 px of the real pass, 0 page errors.
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const ROOT = path.resolve(__dirname, '..', '..', '..');
const { chromium } = require(path.join(ROOT, 'games-src', 'node_modules', 'playwright'));
const file = path.join(ROOT, 'games-src', 'wildhaven', 'wildhaven.html');
const slots = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'asset-slots.json'), 'utf8')).slots;
// a 300x900 PNG (magenta) made without dependencies
function png(w, h) {
  const crc = (b) => { let c, t = []; for (let n = 0; n < 256; n++) { c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } c = 0xffffffff; for (const x of b) c = t[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const chunk = (ty, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(ty), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 2;
  const row = Buffer.alloc(1 + w * 3); for (let x = 0; x < w; x++) { row[1 + x * 3] = 220; row[2 + x * 3] = 40; row[3 + x * 3] = 200; }
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', zlib.deflateSync(Buffer.concat(Array(h).fill(row)))), chunk('IEND', Buffer.alloc(0))]);
}
const DUMMY = png(300, 900);
const SEL = ['.wh-hud', '#wh-map', '#wh-acts', '.wh-act', '#dock', '#wh-hand .wh-card', '#wh-title .wh-tbox', '.wh-tile', '#wh-lgoal'];
const SCREENS = [['title', ''], ['board', '?scn=wh-board'], ['lesson', '#lesson'], ['result', '?scn=wh-result']];
(async () => {
  const html = fs.readFileSync(file, 'utf8');
  const missing = slots.filter(s => html.indexOf('"' + s.file + '"') < 0).map(s => s.file);
  const b = await chromium.launch({ executablePath: fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined });
  const rows = []; let bad = missing.length;
  for (const pc of [false, true]) for (const [name, q] of SCREENS) {
    const res = {};
    for (const mode of ['real', 'none', 'dummy']) {
      const ctx = await b.newContext(pc ? { viewport: { width: 1366, height: 768 } } : { viewport: { width: 402, height: 874 }, isMobile: true, hasTouch: true });
      const pg = await ctx.newPage(), errs = [];
      pg.on('pageerror', e => errs.push(e.message));
      await pg.route('http://wh.test/**', r => { const u = new URL(r.request().url());
        if (u.pathname === '/' ) return r.fulfill({ status: 200, body: html, contentType: 'text/html' });
        if (mode === 'none') return r.fulfill({ status: 404, body: '' });
        if (mode === 'dummy' && /\/media\//.test(u.pathname)) return r.fulfill({ status: 200, body: DUMMY, contentType: 'image/png' });
        const f = path.join(ROOT, 'games', 'wildhaven', u.pathname); if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
        r.fulfill({ status: 200, body: fs.readFileSync(f), contentType: 'image/webp' }); });
      await pg.addInitScript(([mode, all]) => { try { localStorage.clear(); localStorage.setItem('wh-mute', '1'); } catch (e) { }
        window.WH_TURBO = true;
        if (mode === 'dummy') { let v; Object.defineProperty(window, 'WH_HAVE', { configurable: true, get: () => v, set: (x) => { v = Array.from(new Set((x || []).concat(all))); } }); } },
        [mode, slots.map(s => s.stem)]);
      await pg.goto('http://wh.test/' + (q.startsWith('?') ? q : ''));
      await pg.waitForTimeout(700);
      if (q === '#lesson') { await pg.evaluate(() => { document.querySelector('#wh-title').hidden = true; WHL.play('l1'); }); await pg.waitForTimeout(500); }
      if (q.startsWith('?')) { await pg.waitForFunction(() => window.GXSCN && window.GXSCN.ready, null, { timeout: 15000 }).catch(() => { }); await pg.waitForTimeout(400); }
      res[mode] = await pg.evaluate((SEL) => { const o = {}; SEL.forEach(s => { [...document.querySelectorAll(s)].slice(0, 6).forEach((e, i) => { const r = e.getBoundingClientRect(); if (r.width) o[s + '#' + i] = [r.left, r.top, r.width, r.height].map(Math.round); }); });
        o.broken = [...document.querySelectorAll('img')].filter(i => i.complete && !i.naturalWidth && getComputedStyle(i).visibility !== 'hidden' && i.getBoundingClientRect().width > 0).length; return o; }, SEL);
      res[mode].errs = errs;
      await ctx.close();
    }
    const diff = [];
    for (const m of ['none', 'dummy']) {
      for (const k of Object.keys(res.real)) { if (k === 'broken' || k === 'errs') continue; const a = res.real[k], c = res[m][k];
        if (!c) { diff.push(m + ' missing ' + k); continue; } if (a.some((v, i) => Math.abs(v - c[i]) > 2)) diff.push(m + ' moved ' + k + ' ' + a + ' -> ' + c); }
      if (res[m].broken) diff.push(m + ' broken images ' + res[m].broken);
      if (res[m].errs.length) diff.push(m + ' errors ' + res[m].errs.slice(0, 2).join(' | '));
    }
    if (res.real.errs.length) diff.push('real errors ' + res.real.errs.slice(0, 2).join(' | '));
    if (diff.length) bad++;
    rows.push({ screen: (pc ? 'pc ' : 'phone ') + name, boxes: Object.keys(res.real).length - 2, result: diff.length ? 'FAIL' : 'PASS', diff: diff.slice(0, 6) });
  }
  rows.forEach(r => console.log(JSON.stringify(r)));
  console.log(JSON.stringify({ slots: slots.length, namedInPage: slots.length - missing.length, missing: missing.slice(0, 10), result: bad ? 'FAIL' : 'PASS' }));
  await b.close(); process.exit(bad ? 1 : 0);
})();
