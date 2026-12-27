// Runs an existing browser test of a game on its 3D look, without changing the test:   node -r ./scripts/with-3d.js <game>/<test>.js [...]
// Every page it opens gets ?look=3d and a browser that draws WebGL with the processor (slow: give the test time). Pages from file:// come from a small server, so that the 3D file is found.
// LOOK=flat runs the same on the flat look, to compare. At the end it says in how many pages the 3D view really stood; a test with "0 of n" has proved nothing about 3D.
const http = require('http'), fs = require('fs'), path = require('path'), { fileURLToPath } = require('url'), PW = require('playwright'), GAMES = path.join(__dirname, '../../games');
const M = require('module'), res = M._resolveFilename, OURS = require.resolve('playwright'); M._resolveFilename = function (q, ...a) { return /(^|\/)playwright$/.test(q) ? OURS : res.call(this, q, ...a); };   // every test gets this one, wherever it looks
const SLUG = { 'kot2.html': 'crown-city-smash' }, TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript', webp: 'image/webp', json: 'application/json' }, launch = PW.chromium.launch.bind(PW.chromium); let base = null, pages = 0, stood = 0;
const server = () => base || (base = new Promise(ok => { const s = http.createServer((q, r) => { const [, slug, ...rest] = decodeURIComponent(q.url.split('?')[0]).split('/'), f = path.join(GAMES, slug, path.normalize('/' + rest.join('/')));
  fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': TYPES[f.split('.').pop()] || 'application/octet-stream' }); r.end(e ? '' : d); }); }); s.listen(0, '127.0.0.1', () => { s.unref(); ok('http://127.0.0.1:' + s.address().port); }); }));
const HERE = path.relative(path.join(__dirname, '..'), process.argv[1] || '').split(path.sep)[0];   // several games call their file look3d.js: the game of the test comes first
const lazy = n => [HERE, ...fs.readdirSync(GAMES)].map(d => path.join(GAMES, d, 'models', n)).find(f => fs.existsSync(f));   // tests that answer every address themselves do not know the 3D file
const html = {};   // slug -> the built page the test asked for
async function fit(page) {
  if (page.__3d) return; page.__3d = true; pages++; let seen = false; await page.exposeFunction('__saw3d', () => { if (!seen) { seen = true; stood++; } }).catch(() => { });
  await page.addInitScript(() => { const t = setInterval(() => { if (document.querySelector('.l3c,.l3d,.est3,.l3,.look3d,.v3,.wh3-on,.sea3,.i3') && window.__saw3d) { clearInterval(t); window.__saw3d(); } }, 200); }).catch(() => { });
  const go = page.goto.bind(page); page.goto = async (u, o) => { await page.route(/\/models\/(\w+3d)\.js/, r => r.fulfill({ contentType: 'text/javascript', path: lazy(new URL(r.request().url()).pathname.split('/').pop()) })); if (u.startsWith('file:')) { const [f, q] = u.split('?'), file = fileURLToPath(f), slug = SLUG[path.basename(file)] || path.basename(file, '.html'); html[slug] = file; const b = await server(); await page.route(b + '/' + slug + '/?*', r => r.fulfill({ contentType: 'text/html', body: fs.readFileSync(html[slug], 'utf8') })); u = b + '/' + slug + '/?' + (q || ''); }
    const x = new URL(u); if (!x.searchParams.has('look')) x.searchParams.set('look', process.env.LOOK || '3d'); return go(x.href, o); };
}
const wrap = c => { const np = c.newPage.bind(c); c.newPage = async o => { const p = await np(o); await fit(p); return p; }; return c; };
PW.chromium.launch = async o => { o = Object.assign({}, o); o.args = (o.args || []).filter(a => !/disable-gpu|disable-3d/.test(a)).concat('--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'); if (!o.executablePath && fs.existsSync('/opt/pw-browsers/chromium')) o.executablePath = '/opt/pw-browsers/chromium';
  const b = wrap(await launch(o)), nc = b.newContext.bind(b); b.newContext = async o => wrap(await nc(o)); return b; };
process.on('exit', () => console.log(`3D stood in ${stood} of ${pages} pages`));
