// Look at any game by CODE, at machine speed (owner, 28 Dec: "what is the point playing like a human ???"). No waiting, no human pace.
// node games-src/scripts/quick-shots.js <page under games/, with ?switches> <outdir> <WxH[,WxH]> <step> [step ...]     (sizes run side by side; NODE_PATH=$(npm root -g))
// steps: js:<code run in the page>   until:<condition, checked by code, 10 s at most>   tap:<text on a button>   shot:<name>
// The game clock runs 100 times faster (turbo.js) and nothing is drawn between two shots, so only the shots cost time. SPEED=1 for a game whose steps you drive yourself (FOOT.sim).
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), { turbo, budget } = require('./turbo');
const [, , page, out, sizes, ...steps] = process.argv, R = path.resolve(__dirname, '../../games'), T = { '.html': 'text/html', '.js': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.css': 'text/css', '.woff2': 'font/woff2' };
if (!steps.length) { console.log(fs.readFileSync(__filename, 'utf8').split('\n').slice(0, 5).join('\n')); process.exit(1); }
budget(55000, 'quick-shots'); fs.mkdirSync(out, { recursive: true });
const srv = http.createServer((q, r) => { let f = path.join(R, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); });
srv.listen(0, async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); let bad = 0;
  await Promise.all(sizes.split(',').map(async z => { const [w, h] = z.split('x').map(Number), t0 = Date.now(), c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: w < 500, isMobile: w < 500 });
    await turbo(c, +(process.env.SPEED || 100));
    await c.addInitScript(() => { window.__draw = false; for (const G of [window.WebGL2RenderingContext, window.WebGLRenderingContext]) if (G) for (const m of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced', 'blitFramebuffer']) { const o = G.prototype[m]; if (o) G.prototype[m] = function () { if (window.__draw) return o.apply(this, arguments); }; } });
    const p = await c.newPage(), say = (...a) => console.log(z, ...a); p.on('pageerror', e => { bad++; say('PAGE ERROR', e.message.slice(0, 160)); });
    await p.goto('http://localhost:' + srv.address().port + '/' + page);
    for (const s of steps) { const i = s.indexOf(':'), k = s.slice(0, i), v = s.slice(i + 1);
      try {
        if (k === 'js') { const r = await p.evaluate(v); if (r !== undefined && r !== null) say('js', JSON.stringify(r).slice(0, 300)); }
        else if (k === 'until') await p.waitForFunction(v, null, { timeout: 10000, polling: 30 });
        else if (k === 'tap') { const ok = await p.waitForFunction(t => { const e = [...document.querySelectorAll('button,a,[role=button]')].find(e => e.textContent.toLowerCase().includes(t.toLowerCase()) && e.getClientRects().length); if (!e) return false; const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, on = document.elementFromPoint(x, y); if (!on || !(e === on || e.contains(on) || on.contains(e))) return 'covered'; for (const n of ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click']) on.dispatchEvent(new (n[0] === 'p' ? PointerEvent : MouseEvent)(n, { bubbles: true, cancelable: true, clientX: x, clientY: y, pointerId: 1, isPrimary: true })); return 'ok'; }, v, { timeout: 5000, polling: 30 }).then(r => r.jsonValue()); if (ok !== 'ok') { bad++; say('COVERED', v); } }
        else if (k === 'shot') { await p.evaluate(() => { window.__draw = true; }); await p.evaluate(() => new Promise(r => { let n = 0; const f = () => ++n > 2 ? r() : requestAnimationFrame(f); f(); })); await p.screenshot({ path: path.join(out, v + '-' + z + '.png'), timeout: 25000 }); await p.evaluate(() => { window.__draw = false; }); }
      } catch (e) { bad++; say('FAIL', s.slice(0, 80), e.message.split('\n')[0].slice(0, 120)); break; } }
    say('done in', ((Date.now() - t0) / 1000).toFixed(1), 's'); await c.close(); }));
  process.exit(bad ? 1 : 0);
});
