/* Pictures and numbers of the race places, from the RUNNING test build (games-src/.staging/overdrive-next), without a graphics card.
   node track-shoot.cjs <outdir> <w>x<h>[@dpr] <film 0|1> <jobs> [frames]
   jobs, comma list: track[:mode[:spot[/spot..]]]   mode = quick|tt|duel|zone|arena|derby|junction   spot = metres from the line, "g" = grid, "r12" = driven for 12 s
   QUERY='&places=0' adds to the address.
   The game's own clock is driven by hand: 30 steps a second, whatever the machine needs for one picture. */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const R = path.join(__dirname, '../../.staging/overdrive-next'), [out, size, film, jobs, film2] = process.argv.slice(2), [wh, dpr] = size.split('@'), [w, h] = wh.split('x').map(Number);
const T = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.mp3': 'audio/mpeg' };
const srv = http.createServer((q, r) => { const f = path.join(R, path.normalize(decodeURIComponent(q.url.split('?')[0]))); fs.readFile(f.endsWith('/') ? f + 'index.html' : f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': T[path.extname(f)] || 'text/html' }); r.end(d); }); });
srv.listen(0, async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-gpu-watchdog'] });
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: +(dpr || 1), hasTouch: w < 600, isMobile: w < 600 }); p.setDefaultTimeout(0);
  p.on('pageerror', e => console.log('PAGEERR', e.message.slice(0, 300))); p.on('console', m => { if (/film|ERROR|THREE.WebGL|\bTRK\b/.test(m.text())) console.log('LOG', m.text().slice(0, 900)); });
  /* the hand clock: requests for a picture wait until step() lets them go */
  await p.addInitScript(() => { const raf = window.requestAnimationFrame.bind(window); let q = [], id = 0; window.__hold = false; window.__now = 0;
    window.requestAnimationFrame = f => window.__hold ? (q.push(f), ++id) : raf(t => { window.__now = Math.max(window.__now, t); window.__hold ? q.push(f) : f(t); });
    window.__step = ms => { const a = q; q = []; window.__now += ms; for (const f of a) try { f(window.__now); } catch (e) { console.log('film step ' + e.message); } }; });
  const ev = c => p.evaluate(s => window.__xc.ev(s), c), t0 = Date.now();
  for (let k = 0; ; k++) { await p.goto(`http://localhost:${srv.address().port}/index.html?film=${film}${process.env.QUERY || ''}`);
    try { await p.waitForFunction(() => { try { return window.__xc.ev('booted') && !window.__xc.ev('LD.on||!!LD.busy'); } catch (e) { return false; } }, null, { polling: 300, timeout: 30000 }); break; }
    catch (e) { console.log('load hung, state:', await p.evaluate(() => { try { return window.__xc.ev('JSON.stringify([state,LD.on,!!LD.busy,typeof booted])'); } catch (e) { return 'no scope: ' + e.message; } })); if (k) process.exit(1); } }
  console.log('booted', Date.now() - t0);
  await p.waitForFunction(() => window.__as, null, { polling: 300, timeout: 20000 }).catch(() => console.log('no __as: rally plants missing'));
  const snap = async n => { await p.evaluate(() => 0); await p.screenshot({ path: path.join(out, n + '.jpg'), type: 'jpeg', quality: 86 }); };
  for (const j of jobs.split(',')) { const [tr, mode = 'quick', spots = 'g/r8'] = j.split(':');
    await p.evaluate(() => { window.__hold = false; });
    if (mode === 'city') { /* an open city race of the free roam: the course of this circuit, at the start stand and after a few seconds */
      await ev(`(()=>{Promise.resolve(enterRoam()).then(()=>XC_go()).then(()=>{window.__city=1}).catch(e=>{window.__city='ERROR '+e});return 0})()`); await p.waitForFunction(() => window.__city && window.__xc.ev("state==='roam'&&!LD.on&&!LD.busy&&!LKG.arm"), null, { polling: 500, timeout: 60000 }).catch(async () => console.log('city: roam not ready', await ev('JSON.stringify([window.__city,state,LD.on,!!LD.busy,LKG.arm,XC.done])'))); await p.waitForTimeout(1500);
      console.log('city', await ev(`(()=>{menuTrack='${tr}';tkStart({kind:'quick'},tkBuild(tkQuickSpec()));window.__hold=true;return JSON.stringify([!!(window.RDS&&RDS.g),RDS.st&&RDS.st.crowd])})()`)); await p.waitForTimeout(500); await p.evaluate(() => { for (let i = 0; i < 6; i++) window.__step(33.4); }); await snap(`${tr}-city-${film === '1' ? 'film' : 'now'}-${w}`); continue; }
    await ev(`(()=>{menuTrack='${tr}';menuTab='${mode}'==='duel'?'tt':'${mode}';ttFormat='${mode}'==='duel'?'duel':'solo';menuMood=(TRACK_DEFS.find(t=>t.id==='${tr}')||{}).mood||'brick';document.querySelectorAll('.od-toast').forEach(e=>e.remove());startRace();window.__hold=true;return 0})()`);
    /* the driver of the pictures: full gas, holds the middle; only here, never in the game */
    await ev(`(()=>{if(!window.__ctl0){window.__ctl0=ctlPlayer;ctlPlayer=function(){const c=window.__ctl0.apply(this,arguments);if(pl&&window.__drive){const w=typeof window.__rt15==='function'&&window.__rt15(pl),x=w&&w.want!=null?w.want:0;c.thr=1;c.st=c.steer=clamp((x-pl.x)*.09-(pl.latV||0)*.05,-1,1)}return c}}window.__drive=true;return 0})()`).catch(e => console.log('ctl', e.message.slice(0, 200)));
    await p.waitForTimeout(300);
    const step = n => p.evaluate(n => { for (let i = 0; i < n; i++) window.__step(33.4); }, n);
    const quiet = q => ev(`(()=>{window.__r0=window.__r0||composer.render;composer.render=${q}?()=>{}:window.__r0;return 0})()`);
    await step(3);
    for (const s of spots.split('/')) { const name = `${tr}-${mode}-${s}-${film === '1' ? 'film' : 'now'}-${w}`;
      if (s === 'g') { await quiet(true); await step(75); await quiet(false); await step(2); }
      else if (s[0] === 'r') { await quiet(true); await step(+s.slice(1) * 30); await quiet(false); if (film2) for (let k = 0; k < +film2; k++) { await step(1); await snap(`f-${tr}-${String(k).padStart(4, '0')}`); } else await step(2); }
      else { const at = s === 'm' ? await ev(`(()=>{const m=window.FILM&&FILM.track&&FILM.track.st.mark;return m?mod(m.s-170,TD.L):500})()`) : s[0] === 'c' ? await ev(`(()=>{const L=[];let i=0,on=0;for(;i<TF.N;i++){const k=Math.abs(TF.K[i])>1/110;if(k&&!on)L.push(i*TF.ds);on=k}return Math.max(5,(L[${+s.slice(1)}%L.length]||300)-75)})()`) : +s; await ev(`(()=>{state='race';cdT=0;pl.dist=${at};pl.x=0;pl.v=pl.stats.top*.8;pl.dead=0;pl.air=null;for(const q of ships)if(q!==pl){q.dist=${at}+25+ships.indexOf(q)*14}posShip(pl,.033,true);updateCam(.033,true);return 0})()`); await quiet(true); await step(6); await quiet(false); await step(2); }
      await snap(name); /* PICK=x,y names what is under that point of the picture */
      if (process.env.PICK) { const [x, y] = process.env.PICK.split(',').map(Number); console.log('pick', await ev(`(()=>{const r=new THREE.Raycaster();r.setFromCamera(new THREE.Vector2(${x / w * 2 - 1},${1 - y / h * 2}),camera);const o=[];scene.traverse(m=>{if(!m.isMesh||!m.visible||m.isSprite)return;let v=m;while(v){if(!v.visible)return;v=v.parent}try{const h=r.intersectObject(m,false)[0];if(h)o.push([Math.round(h.distance),m.name||m.geometry.type,m.material.type,m.material.color&&m.material.color.getHexString(),h.instanceId,m.parent&&m.parent.name])}catch(e){}});return JSON.stringify(o.sort((a,b)=>a[0]-b[0]).slice(0,4))})()`)); }
      const m = await ev(`(()=>{const i=renderer.info;i.autoReset=false;i.reset();const t=performance.now();composer.render();const gl=renderer.getContext(),px=new Uint8Array(4);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);const o={ms:Math.round(performance.now()-t),calls:i.render.calls,ktris:Math.round(i.render.triangles/1e3),s:Math.round(pl?mod(pl.dist,TD.L):0),L:Math.round(TD.L),kmh:pl?Math.round(pl.v*3.6):0,x:pl?+pl.x.toFixed(1):0,state,q:SET.q,mood:MOOD.id,W,tk:window.FILM&&FILM.track&&FILM.track.st};i.autoReset=true;return JSON.stringify(o)})()`);
      console.log(name, m); } }
  await b.close(); srv.close(); process.exit(0); });
