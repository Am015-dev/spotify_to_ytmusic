// Human-like driver for blind reviews: one persistent phone (or PC) browser on the built game, controlled over HTTP so a reviewer
// can look (screenshot) and tap like a person, at real speed (no turbo), with motion on (?fx=1).
//   node tests/drive.js [--port 8795] [--pc] [--file /abs/wildhaven.html]
//   curl -s localhost:8795/shot?f=/abs/path.png      screenshot (then open it with the Read tool)
//   curl -s "localhost:8795/tap?x=200&y=700"         real touch tap (mouse click on --pc) at CSS pixels
//   curl -s "localhost:8795/hold?x=370&y=24&ms=800"  press and hold
//   curl -s "localhost:8795/drag?x=100&y=400&x2=300&y2=400"
//   curl -s localhost:8795/wait?ms=1500              let time pass
//   curl -s localhost:8795/quit
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.resolve(__dirname, '..', '..', '..');
const { chromium } = require(path.join(ROOT, 'games-src', 'node_modules', 'playwright'));
const a = process.argv.slice(2), arg = (k, d) => { const i = a.indexOf(k); return i > -1 ? a[i + 1] : d; };
const TRUTH = arg('--truth', '/tmp/claude-0/s/402582234670/scratchpad/truth.jsonl'), PORT = +arg('--port', 8795), pc = a.includes('--pc'), file = arg('--file', path.join(ROOT, 'games-src', 'wildhaven', 'wildhaven.html'));
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const ctx = await b.newContext(pc ? { viewport: { width: 1366, height: 768 } } : { viewport: { width: 402, height: 874 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  const pg = await ctx.newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.route('http://wh.test/**', r => { const u = new URL(r.request().url()); const f = u.pathname === '/' ? file : path.join(ROOT, 'games', 'wildhaven', u.pathname);
    if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' }); r.fulfill({ status: 200, body: fs.readFileSync(f), contentType: f.endsWith('.webp') ? 'image/webp' : f.endsWith('.json') ? 'application/json' : 'text/html' }); });
  await pg.goto('http://wh.test/?fx=1'); await pg.waitForTimeout(1200);
  http.createServer(async (req, res) => {
    const u = new URL(req.url, 'http://x'), q = k => u.searchParams.get(k);
    try {
      if (u.pathname === '/shot') { await pg.screenshot({ path: q('f') });
        try { const tr = await pg.evaluate(() => { const G = window.WHP && WHP.game && WHP.game(); if (!G) return { title: true }; const t = G.pend[G.pend.length - 1] || {}; return { k: t.k, seat: t.seat, ai: WHP.state().ai, over: G.over, say: (document.querySelector('#wh-say') || {}).textContent, ui: { act: WHP.ui().act, bld: WHP.ui().bld, card: WHP.ui().card }, money: G.pl[0].money, turn: G.turn }; }); fs.appendFileSync(TRUTH, JSON.stringify(Object.assign({ f: q('f'), t: Date.now() }, tr)) + '\n'); } catch (e) { } res.end('ok ' + q('f') + (errs.length ? ' | page errors: ' + errs.splice(0).join(' | ') : '')); }
      else if (u.pathname === '/tap') { if (pc) await pg.mouse.click(+q('x'), +q('y')); else await pg.touchscreen.tap(+q('x'), +q('y')); await pg.waitForTimeout(350); res.end('tapped'); }
      else if (u.pathname === '/hold') { await pg.mouse.move(+q('x'), +q('y')); await pg.mouse.down(); await pg.waitForTimeout(+q('ms') || 800); await pg.mouse.up(); res.end('held'); }
      else if (u.pathname === '/drag') { await pg.mouse.move(+q('x'), +q('y')); await pg.mouse.down(); await pg.mouse.move(+q('x2'), +q('y2'), { steps: 12 }); await pg.mouse.up(); res.end('dragged'); }
      else if (u.pathname === '/wait') { await pg.waitForTimeout(Math.min(+q('ms') || 1000, 20000)); res.end('waited'); }
      else if (u.pathname === '/quit') { res.end('bye'); await b.close(); process.exit(0); }
      else res.end('unknown');
    } catch (e) { res.end('error ' + e.message); }
  }).listen(PORT, () => console.log('drive ready on ' + PORT));
})();
