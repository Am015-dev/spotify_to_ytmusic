// Via Tessera map label geometry check: no two visible map labels overlap, no label sits on another city's disc.
// Usage: node games-src/via-tessera/tools/label-check.js [--shots DIR]   (serves games-src/.staging over http)
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..', '..', '.staging');
const shotDir = process.argv.indexOf('--shots') > 0 ? process.argv[process.argv.indexOf('--shots') + 1] : null;
const SIZES = [[2048, 1146], [390, 763]], SCNS = ['vt-board', 'vt-market'];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.json': 'application/json', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg' };
const srv = http.createServer((q, s) => {
  let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(ROOT, p); if (!f.startsWith(ROOT)) { s.writeHead(403); return s.end(); }
  fs.readFile(f, (e, d) => { if (e) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); s.end(d); });
});
function measure() {
  const vis = e => { const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0) return false; let n = e.parentElement; while (n) { const c = getComputedStyle(n); if (c.display === 'none' || c.visibility === 'hidden') return false; n = n.parentElement; } const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const labs = [...document.querySelectorAll('#lbl text')].filter(vis).map(e => ({ n: e.textContent, r: e.getBoundingClientRect(), g: e._g || null }));
  const discs = [...document.querySelectorAll('#map .city .disc')].filter(vis).map(d => ({ n: d.parentNode.getAttribute('data-c'), g: d.parentNode, r: d.getBoundingClientRect() }));
  const ov = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 0.5 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0.5;
  const bad = [];
  for (let i = 0; i < labs.length; i++) for (let j = i + 1; j < labs.length; j++) if (ov(labs[i].r, labs[j].r)) bad.push('label/label ' + labs[i].n + ' x ' + labs[j].n);
  labs.forEach(l => discs.forEach(d => { if (d.g !== l.g && ov(l.r, d.r)) bad.push('label/disc ' + l.n + ' x ' + d.n); }));
  const m = document.querySelector('#map').getBoundingClientRect();
  return { labels: labs.length, hidden: document.querySelectorAll('#lbl text').length - labs.length, discs: discs.length, bad, map: [Math.round(m.top), Math.round(m.height)] };
}
(async () => {
  await new Promise(r => srv.listen(0, r)); const port = srv.address().port;
  const br = await chromium.launch().catch(() => chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })); let fails = 0;
  for (const [w, h] of SIZES) for (const scn of SCNS) {
    const pg = await br.newPage({ viewport: { width: w, height: h } }); const errs = [];
    pg.on('pageerror', e => errs.push(e.message));
    await pg.goto(`http://localhost:${port}/via-tessera/index.html?scn=${scn}`); await pg.waitForTimeout(2500);
    const r = await pg.evaluate(measure);
    if (shotDir) await pg.screenshot({ path: path.join(shotDir, `${scn}-${w}.png`) });
    const ok = !r.bad.length && !errs.length; if (!ok) fails++;
    console.log(`${ok ? 'OK  ' : 'FAIL'} ${scn} ${w}x${h} labels=${r.labels} hidden=${r.hidden} discs=${r.discs} overlaps=${r.bad.length} errors=${errs.length}`);
    r.bad.slice(0, 12).forEach(b => console.log('   ' + b)); errs.slice(0, 3).forEach(e => console.log('   error ' + e));
    await pg.close();
  }
  await br.close(); srv.close();
  console.log(fails ? `LABEL CHECK FAIL (${fails})` : 'LABEL CHECK PASS'); process.exit(fails ? 1 : 0);
})();
