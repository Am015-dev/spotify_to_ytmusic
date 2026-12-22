// Via Tessera map geometry check (node tools/label-check.js [shotdir]; serves games-src/.staging): every visible label vs every label, city disc/ring, house, region marker, cart/ship. Screen px.
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..', '..', '.staging');
const OUT = process.argv[2] || require('os').tmpdir() + '/vtshots';
fs.mkdirSync(OUT, { recursive: true });
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.json': 'application/json' };
const srv = http.createServer((q, s) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(ROOT, p); fs.readFile(f, (e, d) => { if (e) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); s.end(d); }); });
function measure() {
  const vis = e => { let n = e; while (n && n.nodeType === 1) { const c = getComputedStyle(n); if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity === 0) return false; n = n.parentElement; } const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const R = r => ({ l: r.left, t: r.top, r: r.right, b: r.bottom });
  const labs = [...document.querySelectorAll('#lbl text')].filter(vis).map(e => ({ n: 'L:' + e.textContent, r: R(e.getBoundingClientRect()), fs: parseFloat(getComputedStyle(e).fontSize), own: [...document.querySelectorAll('#map .city')].find(g => VT.CITY[g.getAttribute('data-c')].n === e.textContent) || null }));
  // prov label owner = prov g with same name? match by order: we can't; use proximity rule: owner = own marker skipped if label belongs to region
  const obs = [];
  document.querySelectorAll('#map .city').forEach(g => { const c = g.getAttribute('data-c'); g.querySelectorAll('.ring').forEach(e => vis(e) && obs.push({ n: 'disc:' + c, g, r: R(e.getBoundingClientRect()) })); g.querySelectorAll('.house').forEach(e => vis(e) && obs.push({ n: 'house:' + c, g, r: R(e.getBoundingClientRect()) })); });
  document.querySelectorAll('#map .prov').forEach(g => { const e = g.querySelector('.mk'); if (e && vis(e)) obs.push({ n: 'mk:' + g.getAttribute('data-p'), g, r: R(e.getBoundingClientRect()) }); });
  document.querySelectorAll('#map .col').forEach(g => { if (vis(g)) obs.push({ n: 'piece:' + g.getAttribute('data-pk') + (g.getAttribute('data-cc') ? '@' + g.getAttribute('data-cc') : ''), g: null, r: R(g.querySelector('.pc').getBoundingClientRect()) }); });
  // region labels: own the nearest .prov marker
  const provs = [...document.querySelectorAll('#map .prov')];
  labs.forEach(l => { if (l.own) return; let best = null, bd = 1e9; provs.forEach(g => { const r = g.querySelector('.mk').getBoundingClientRect(); const d = Math.hypot((r.left + r.right) / 2 - (l.r.l + l.r.r) / 2, (r.top + r.bottom) / 2 - (l.r.t + l.r.b) / 2); if (d < bd) { bd = d; best = g; } }); l.own = best; });
  const ov = (a, b) => Math.min(a.r, b.r) - Math.max(a.l, b.l) > 0.5 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 0.5;
  const bad = [];
  for (let i = 0; i < labs.length; i++) for (let j = i + 1; j < labs.length; j++) if (ov(labs[i].r, labs[j].r)) bad.push(labs[i].n + ' x ' + labs[j].n);
  labs.forEach(l => obs.forEach(o => { if (o.g && o.g === l.own) return; if (ov(l.r, o.r)) bad.push(l.n + ' x ' + o.n); }));
  // pieces vs pieces of different owners (marker on a disc, disc on disc, cart on another city)
  const own = o => o.g || (o.n.includes('@') ? document.querySelector('#map .city[data-c="' + o.n.split('@')[1] + '"]') : o);
  for (let i = 0; i < obs.length; i++) for (let j = i + 1; j < obs.length; j++) { const a = obs[i], b = obs[j]; if (own(a) === own(b)) continue; if (a.n.startsWith('piece') && b.n.startsWith('piece')) continue; if (ov(a.r, b.r)) bad.push(a.n + ' x ' + b.n); }
  const m = document.querySelector('#board').getBoundingClientRect();
  const minfs = Math.min(...labs.map(l => l.fs));
  // map content extent: bbox of all city discs
  const ds = obs.filter(o => o.n.startsWith('disc'));
  const ext = [Math.min(...ds.map(d => d.r.t)), Math.max(...ds.map(d => d.r.b))].map(Math.round);
  return { labels: labs.length, hidden: document.querySelectorAll('#lbl text').length - labs.length, bad, board: [Math.round(m.top), Math.round(m.bottom)], ext, minfs };
}
(async () => {
  await new Promise(r => srv.listen(0, r)); const port = srv.address().port;
  const br = await chromium.launch().catch(() => chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })); let fails = 0;
  for (const [w, h] of [[2048, 1146], [390, 763]]) for (const scn of ['vt-board', 'vt-market']) {
    const pg = await br.newPage({ viewport: { width: w, height: h } }); const errs = [];
    pg.on('pageerror', e => errs.push(e.message));
    await pg.goto(`http://localhost:${port}/via-tessera/index.html?scn=${scn}`); await pg.waitForTimeout(3000);
    const r = await pg.evaluate(measure);
    await pg.screenshot({ path: path.join(OUT, `${scn}-${w}.png`) });
    if (r.bad.length || errs.length) fails++;
    console.log(`${r.bad.length || errs.length ? 'FAIL' : 'OK  '} ${scn} ${w}x${h} labels=${r.labels} hidden=${r.hidden} overlaps=${r.bad.length} minfs=${r.minfs} board=${r.board} discY=${r.ext} errs=${errs.length}`);
    r.bad.slice(0,15).forEach(b => console.log('   ' + b)); errs.forEach(e => console.log('   err ' + e));
    await pg.close();
  }
  await br.close(); srv.close(); console.log(fails ? 'GEO FAIL ' + fails : 'GEO PASS'); process.exit(fails ? 1 : 0);
})();
