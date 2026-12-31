// Every scene of the game (table, boxes, lesson, journey) at the owner's sizes, several at once, built into a temporary folder.
//   NODE_PATH=$(npm root -g) node proof/join/scenes.js [ids, a regular expression] [sizes=402x874,375x553,2048x1146] [folder: one picture of each scene at the first size, checks are left out]     JOBS=4
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const G = path.resolve(__dirname, '../..'), S = path.join(G, '..'), { turbo, budget } = require(S + '/scripts/turbo'), { checkScenario, UA } = require(S + '/scripts/scn-run');
const T = fs.mkdtempSync(path.join(os.tmpdir(), 'cr-')), want = new RegExp(process.argv[2] || '.'), sizes = (process.argv[3] || '402x874,375x553,2048x1146').split(','), out = process.argv[4], types = { '.html': 'text/html', '.webp': 'image/webp', '.js': 'text/javascript', '.json': 'application/json' };
cp.execFileSync('python3', ['build.py', path.join(T, 'crumb-robbery')], { cwd: G, stdio: 'ignore' });
const file = path.join(T, 'crumb-robbery/index.html'), h = fs.readFileSync(file, 'utf8'), i = h.indexOf('<script', h.indexOf('<body')), esc = f => fs.readFileSync(f, 'utf8').replace(/<\/script/g, '<\\/script');
fs.writeFileSync(file, h.slice(0, i) + '<script>\n' + esc(S + '/shell/gx-scenario.js') + '\n' + esc(G + '/src/scn.js') + '\n</script>\n' + h.slice(i));
const srv = http.createServer((q, r) => { let f = path.join(T, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); });
budget(1500000, 'scenes');
srv.listen(0, async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), base = 'http://localhost:' + srv.address().port, t0 = Date.now(); let bad = 0, n = 0;
  const q = await b.newPage(); await q.goto(base + '/crumb-robbery/?scn=list'); await q.waitForFunction(() => window.GXSLIST); const list = (await q.evaluate(() => GXSLIST)).filter(s => want.test(s.id)); await q.close();
  const ctx = {}; for (const z of sizes) { const [w, hh] = z.split('x').map(Number), phone = w < 500, c = ctx[z] = await b.newContext({ viewport: { width: w, height: hh }, hasTouch: phone, isMobile: phone, userAgent: phone ? UA : undefined, deviceScaleFactor: out && phone ? 2 : 1 }); await turbo(c, 2); await c.addInitScript(() => document.addEventListener('DOMContentLoaded', () => setTimeout(() => { const e = document.createElement('style'); e.textContent = '*,*::before,*::after{transition:none!important}'; document.head.appendChild(e); }))); }
  const jobs = (out ? sizes.slice(0, 1) : sizes).flatMap(z => list.filter(s => s.sizes === 'all' || (s.sizes === 'phone') === z.split('x')[0] < 500).map(s => [z, s.id]));
  await Promise.all(Array.from({ length: +process.env.JOBS || 4 }, async () => { for (let j; j = jobs.shift();) { const [z, id] = j, p = await ctx[z].newPage(); n++;
    if (out) { await p.goto(base + '/crumb-robbery/?scn=' + id); await p.waitForFunction(() => window.GXSCN && window.GXSCN.ready, null, { timeout: 30000 }).catch(() => console.log(id, 'never ready')); await p.waitForLoadState('networkidle'); await p.waitForFunction(() => new Promise(r => { let k = 0; const f = () => ++k > 20 ? r(true) : requestAnimationFrame(f); f(); })); await p.screenshot({ path: path.join(out, id + '-' + z + '.png') }); }
    else { const r = await checkScenario(p, base, 'crumb-robbery', id, z.split('x')[0] < 500), L = r.fails.concat(r.invFails); if (L.length) { bad++; console.log(z, id, JSON.stringify(L).slice(0, 600)); } }
    await p.close(); } }));
  console.log(list.length, 'scenes,', n, 'runs,', bad, 'red,', Math.round((Date.now() - t0) / 1000), 's'); await b.close(); srv.close(); fs.rmSync(T, { recursive: true, force: true }); process.exit(bad ? 1 : 0);
});
