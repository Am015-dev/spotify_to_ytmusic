// Scenes of src/scn.js at the owner's sizes, built into a temporary folder. NODE_PATH=$(npm root -g) node proof/boxes-small-3/scenes.js 'x7-|cr-box' [out for pictures] [all: pictures at every size, else only 402x874]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const G = path.resolve(__dirname, '../..'), S = path.join(G, '..'), { turbo, budget } = require(S + '/scripts/turbo'), { checkScenario, UA } = require(S + '/scripts/scn-run');
const T = fs.mkdtempSync(path.join(os.tmpdir(), 'cr-')), want = new RegExp(process.argv[2]), out = process.argv[3], types = { '.html': 'text/html', '.webp': 'image/webp', '.js': 'text/javascript', '.json': 'application/json' };
cp.execFileSync('python3', ['build.py', path.join(T, 'crumb-robbery')], { cwd: G, stdio: 'ignore' });
const page_ = path.join(T, 'crumb-robbery/index.html'), h = fs.readFileSync(page_, 'utf8'), i = h.indexOf('<script', h.indexOf('<body')), esc = f => fs.readFileSync(f, 'utf8').replace(/<\/script/g, '<\\/script');
fs.writeFileSync(page_, h.slice(0, i) + '<script>\n' + esc(S + '/shell/gx-scenario.js') + '\n' + esc(G + '/src/scn.js') + '\n</script>\n' + h.slice(i));
const ids = [...fs.readFileSync(G + '/src/scn.js', 'utf8').matchAll(/(?:add\(|id: )'([a-z0-9-]+)'/g)].map(m => m[1]).filter((x, j, a) => want.test(x) && a.indexOf(x) === j).flatMap(x => x === 'cr-switch-' ? ['cr-switch-x7', 'cr-switch-x8'] : [x]);
const srv = http.createServer((q, r) => { let f = path.join(T, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); });
budget(600000, 'scenes');
srv.listen(0, async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); let bad = 0;
  await Promise.all(['402x874', '375x553', '2048x1146'].map(async z => {
    const [w, hh] = z.split('x').map(Number), phone = w < 500, c = await b.newContext({ viewport: { width: w, height: hh }, hasTouch: phone, isMobile: phone, userAgent: phone ? UA : undefined }); await turbo(c, 2); await c.addInitScript(() => document.addEventListener('DOMContentLoaded', () => setTimeout(() => { const e = document.createElement('style'); e.textContent = '*,*::before,*::after{transition:none!important}'; document.head.appendChild(e); })));   // turbo's 1 ms transitions stall on a busy machine
    for (const id of ids) { if (out && (w === 402 || process.argv[4])) { const q = await c.newPage(); await q.goto('http://localhost:' + srv.address().port + '/crumb-robbery/?scn=' + id); await q.waitForFunction(() => window.GXSCN && window.GXSCN.ready, null, { timeout: 12000 }).catch(() => console.log(id, 'never ready')); await q.waitForLoadState('networkidle'); await q.waitForFunction(() => new Promise(r => { let n = 0; const f = () => ++n > 20 ? r(true) : requestAnimationFrame(f); f(); })); await q.screenshot({ path: path.join(out, id + '-' + z + '.png') }); await q.close(); } const p = await c.newPage(); const r = await checkScenario(p, 'http://localhost:' + srv.address().port, 'crumb-robbery', id, phone); if (r.fails.length || r.invFails.length) { bad++; console.log(z, id, JSON.stringify(r.fails.concat(r.invFails)).slice(0, 400)); } await p.close(); }
    await c.close();
  }));
  console.log(ids.length, 'scenes x 3 sizes,', bad, 'red'); await b.close(); srv.close(); fs.rmSync(T, { recursive: true, force: true }); process.exit(bad ? 1 : 0);
});
