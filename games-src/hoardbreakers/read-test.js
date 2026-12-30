// Can it be read, and is all I own there? node read-test.js [page.html]  (default: the built hoardbreakers.html; live: ../../games/hoardbreakers/index.html)
// Scene hb-board with a full pack; contrast from the drawn pixels, with and without the letters; every pack item must be the thing under my finger.
const { chromium, devices } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const { turbo, budget } = require('../scripts/turbo');
const PAGE = path.resolve(process.argv[2] || path.join(__dirname, 'hoardbreakers.html')); budget(160000, 'read-test');
const srv = http.createServer((q, r) => { const u = q.url.split('?')[0], f = u === '/' ? PAGE : path.join(__dirname, '..', '..', 'games', 'hoardbreakers', u); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': f.endsWith('.js') ? 'text/javascript' : f.endsWith('.html') ? 'text/html' : 'application/octet-stream' }); r.end(d); }); });
const still = async p => { let last = null, same = 0; for (let k = 0; k < 40 && same < 1; k++) { await p.waitForTimeout(250); const b = await p.screenshot({ scale: 'css' }); same = last && b.equals(last) ? same + 1 : 0; last = b; } return last; };
async function contrast(p, sel) {
  const boxes = await p.evaluate(sel => { const L = []; for (const root of document.querySelectorAll(sel)) { const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const t = n.textContent.trim(), e = n.parentElement; if (!t || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue; const g = document.createRange(); g.selectNodeContents(n); for (const r of g.getClientRects()) if (r.width > 2 && r.right <= innerWidth && r.bottom <= innerHeight) L.push({ t, x: r.left | 0, y: r.top | 0, w: r.width | 0, h: r.height | 0 }); } } return L; }, sel);
  const a = await still(p), st = await p.addStyleTag({ content: '*{color:transparent!important;text-shadow:none!important}' }), b = await still(p); await st.evaluate(e => e.remove());
  return p.evaluate(async ([a, b, boxes]) => { const load = async s => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); return g; }, A = await load(a), B = await load(b), lin = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, L = (d, i) => .2126 * lin(d[i]) + .7152 * lin(d[i + 1]) + .0722 * lin(d[i + 2]);
    return boxes.map(o => { const p = A.getImageData(o.x, o.y, o.w, o.h).data, q = B.getImageData(o.x, o.y, o.w, o.h).data, P = []; for (let i = 0; i < p.length; i += 4) { const d = Math.abs(p[i] - q[i]) + Math.abs(p[i + 1] - q[i + 1]) + Math.abs(p[i + 2] - q[i + 2]); if (d > 24) { const f = L(p, i), g = L(q, i); P.push([d, (Math.max(f, g) + .05) / (Math.min(f, g) + .05)]); } } P.sort((m, n) => n[0] - m[0]); const top = P.slice(0, Math.max(6, P.length * .3 | 0)).map(x => x[1]).sort((m, n) => m - n); return { t: o.t, cr: top.length ? +top[top.length >> 1].toFixed(1) : 0 }; }); }, [a.toString('base64'), b.toString('base64'), boxes]);
}
srv.listen(0, async () => {
  const b = await chromium.launch(), url = 'http://localhost:' + srv.address().port + '/?scn=hb-board'; let bad = 0;
  const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
  const phone = { ...devices['iPhone 14 Pro'], viewport: { width: 402, height: 874 } };
  await Promise.all([['phone', phone], ['desk', { viewport: { width: 2048, height: 1146 } }]].map(async ([who, dev]) => {
    const c = await b.newContext(dev); await turbo(c, 30); const p = await c.newPage(); p.on('pageerror', e => ok(false, who + ' page error ' + e.message));
    await p.goto(url); await p.waitForFunction(() => window.GXSCN && GXSCN.ready, null, { timeout: 30000 });
    await p.evaluate(() => { const G = HB.state(); G.heroes[G.cur].items = ['sword1', 'amulet', 'boots', 'helm', 'salts', 'pearl', 'swift', 'frogs', 'picks'].map(id => ({ id, used: false })); HB.refresh(); });
    const low = (await contrast(p, '#hand, #say, .shield')).filter(o => o.cr < 4.5);
    ok(!low.length, who + ' under 4.5:1: ' + low.map(o => o.t.slice(0, 20) + ' ' + o.cr).join(', '));
    if (who === 'phone') { await p.locator('#mat .port').tap(); await still(p); }
    // seen = the picture changes where it lies when I take it away (a pocket drawn over it leaves nothing)
    const n = await p.evaluate(() => [...document.querySelectorAll('.it')].filter(e => e.getClientRects().length).length); ok(n >= 5, who + ' items in the pack: ' + n);
    const all = await still(p), hid = [];
    for (let k = 0; k < n; k++) {
      const it = await p.evaluate(k => { const e = [...document.querySelectorAll('.it')].filter(e => e.getClientRects().length)[k], r = e.getBoundingClientRect(); e.style.visibility = 'hidden'; e.dataset.gone = 1; return { nm: e.getAttribute('aria-label'), x: r.left | 0, y: r.top | 0, w: r.width | 0, h: r.height | 0 }; }, k);
      await p.waitForTimeout(150); const gone = await p.screenshot({ scale: 'css' }); await p.evaluate(() => { const e = document.querySelector('[data-gone]'); e.style.visibility = ''; delete e.dataset.gone; });
      const part = await p.evaluate(async ([a, b, o]) => { const px = async s => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); return g.getImageData(o.x, o.y, o.w, o.h).data; }, A = await px(a), B = await px(b); let m = 0; for (let i = 0; i < A.length; i += 4) if (Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]) > 24) m++; return m / (A.length / 4); }, [all.toString('base64'), gone.toString('base64'), it]);
      if (part < .015) hid.push(it.nm + ' ' + (part * 100 | 0) + '%');
    }
    ok(!hid.length, who + ' hidden in the pack: ' + hid.join(', '));
    await c.close();
  }));
  console.log(bad ? bad + ' faults' : 'all pass'); await b.close(); srv.close(); process.exit(bad ? 1 : 0);
});
