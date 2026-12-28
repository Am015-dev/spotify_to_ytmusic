/* Steps the page and writes frames: node record.js <url of film/index.html> <phone|laptop> <folder> <from s> <to s> <pictures a second> [folder with VP9 copies of the moment films, for a browser without H.264] */
const { chromium } = require('playwright'), fs = require('fs'), [, , url, kind, out, from, to, fps, alt] = process.argv;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage(kind === 'phone' ? { viewport: { width: 402, height: 724 }, deviceScaleFactor: 2 } : { viewport: { width: 2048, height: 1085 }, deviceScaleFactor: 1 });
  p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => /warn|error/.test(m.type()) && console.log(m.text().slice(0, 700)));
  if (alt) await p.route(/moment-\w+\.mp4/, r => { const f = fs.readFileSync(`${alt}/moment-${kind}.vp9.mp4`), g = /bytes=(\d+)-(\d*)/.exec(r.request().headers().range || ''), a = g ? +g[1] : 0, z = g && g[2] ? +g[2] : f.length - 1; r.fulfill({ status: g ? 206 : 200, body: f.subarray(a, z + 1), headers: { 'content-type': 'video/mp4', 'accept-ranges': 'bytes', 'content-range': `bytes ${a}-${z}/${f.length}` } }); });
  await p.goto(url + '?step'); await p.waitForFunction(() => window.FILM && FILM.ready, null, { timeout: 30000 }); await p.addStyleTag({ content: '#bar{display:none!important}' }); fs.mkdirSync(out, { recursive: true });
  const sub = Math.max(1, Math.round(60 / fps)), dt = 1 / fps / sub; let t = 0, n = 0;
  while (t < +to - 1e-6) { await p.evaluate(async a => { for (let i = 0; i < a[1]; i++) await FILM.step(a[0]); }, [dt, sub]); t += 1 / fps; if (t >= +from - 1e-6) await p.screenshot({ path: `${out}/${String(n++).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 93 }); }
  console.log(n, 'pictures', JSON.stringify(await p.evaluate(() => FILM.info()))); await b.close();
})();
