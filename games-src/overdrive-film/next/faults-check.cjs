/* Two faults of 28 Dec, on the built test version: node faults-check.cjs <shotdir> [query] (query "texmode=9" = the solid-colour fallback; "normal" = none).
   road: loading a Frankfurt circuit logs no "film track" error.
   beam: on "nord" the crossbar of the half-lap gate hangs at least 2 m above the camera that drives under it. */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const R = path.join(__dirname, '../../.staging/overdrive-next'), [out, q = 'texmode=9'] = process.argv.slice(2), T = { '.html': 'text/html', '.js': 'text/javascript' };
const srv = http.createServer((a, r) => { let f = path.join(R, path.normalize(decodeURIComponent(a.url.split('?')[0]))); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); });
srv.listen(0, async () => { fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 480, height: 270 } }), bad = [];
  p.on('console', m => { if (/film|texture path/.test(m.text())) console.log(m.text().slice(0, 200)); if (/film track/.test(m.text())) bad.push(1); });
  await p.goto(`http://localhost:${srv.address().port}/index.html?${q}`);
  await p.waitForFunction(() => { try { return window.__xc.ev('booted&&!LD.on&&!LD.busy'); } catch (e) { return false; } }, null, { timeout: 50000, polling: 300 });
  const ev = s => p.evaluate(s => window.__xc.ev(s), s);
  await ev("(()=>{menuTrack='grand';menuTab='quick';startRace();return 0})()"); await p.waitForTimeout(8000);
  console.log(await ev("JSON.stringify({track:TRK.id,road:MAT.road.type,dressed:!!(FILM.track&&FILM.track.st&&FILM.track.st.ms!=null),st:FILM.track&&FILM.track.st})"));
  await p.screenshot({ path: path.join(out, 'road.png'), timeout: 40000 });
  console.log(bad.length ? 'road RED' : 'road GREEN');
  await ev(`(()=>{menuTrack='${process.env.TRK||'nord'}';menuTab='quick';startRace();return 0})()`); await p.waitForTimeout(8000);
  const B = JSON.parse(await ev(`(()=>{const f=frameAt(TF,TF.L/2,mkF()),a=A2.race.geometry.attributes.position,h=Math.hypot(f.t.x,f.t.z);let bar=1e9;for(let i=0;i<a.count;i++){const x=a.getX(i)-f.p.x,y=a.getY(i)-f.p.y,z=a.getZ(i)-f.p.z;if(Math.abs(x*f.t.x+z*f.t.z)/h<2&&y>3)bar=Math.min(bar,y)}
    state='race';cdT=0;pl.dist=TF.L/2-12;pl.x=0;pl.v=pl.stats.top*.8;pl.dead=0;pl.air=null;posShip(pl,.033,true);for(let k=0;k<30;k++)updateCam(.033,true);return JSON.stringify({bar:+bar.toFixed(1),camera:+(camera.position.y-f.p.y).toFixed(1)})})()`));
  console.log(B, B.bar >= B.camera + 2 ? 'beam GREEN' : 'beam RED'); if (B.bar < B.camera + 2) bad.push(1);
  process.exit(bad.length ? 1 : 0); });
