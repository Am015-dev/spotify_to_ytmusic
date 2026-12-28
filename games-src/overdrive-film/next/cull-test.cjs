/* Proof and numbers for 65-cull.js, from the RUNNING test build, without a graphics card. Build first (build.py).
   node cull-test.cjs <w> <h> <job> ["query"]     job = places[:from:to]   20 fixed places and turns in the city, picture off against on
                                                        city | race[:track] | garage     ms, calls, triangles off and on
   places: 150 degrees and 100 m a second for a fifth of a second with the clock of the test stopped, so only its margin protects the picture.
   Numbers of a pair of pictures: mean difference (of 255) | share of points that differ by more than 24, in % | largest. off/off is the noise of the game itself. */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const R = path.join(__dirname, '../../.staging/overdrive-next'), [w, h] = process.argv.slice(2, 4).map(Number), [job, a, b] = process.argv[4].split(':'), query = process.argv[5] || (w > h ? 'film=1&fq=0' : 'film=1');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.mp3': 'audio/mpeg' };
const srv = http.createServer((q, r) => { const f = path.join(R, path.normalize(decodeURIComponent(q.url.split('?')[0]))); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': T[path.extname(f)] || 'text/html' }); r.end(d); }); });
const JOBS = {
  places: `const Q=FILM.cull,w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,rs=composer.render,Y=new THREE.Vector3(0,1,0),R=CITY_S.filter(S=>S.pts.length>4&&['main','ring','arterial','quay','street'].includes(S.r.cls));let bad=0;
    const shot=(on,keep)=>{Q.on=on;Q.keep=keep;composer.render();composer.render();const p=new Uint8Array(w*h*4);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,p);return p};
    const d=(a,b)=>{let s=0,n=0,m=0;for(let i=0;i<a.length;i+=4){const e=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]));s+=e;if(e>24)n++;if(e>m)m=e}return[+(s/a.length*4).toFixed(3),+(n/a.length*400).toFixed(3),m]};
    for(let j=A;j<B;j++){const S=R[Math.floor(((j>>1)+.5)/10*R.length)],i=S.pts.length>>1,a=S.pts[i],b=S.pts[i+1];
      if(!(j&1)||j===A){Q.on=true;Q.keep=false;Q.step=250;roamWarp(a.x,a.z,Math.atan2(b.x-a.x,b.z-a.z),true);composer.render=()=>{};for(let n=0;n<20;n++){__step(33.4);await wait(8)}composer.render=rs;__step(33.4);__step(33.4)}
      Q.on=true;Q.keep=false;composer.render();Q.step=1e9;const p0=camera.position.clone(),q0=camera.quaternion.clone(),f=new THREE.Vector3();
      for(let n=0;n<6;n++){camera.rotateOnWorldAxis(Y,(j&1?5:-5)*Math.PI/180);camera.getWorldDirection(f);camera.position.addScaledVector(f,3.3);camera.updateMatrixWorld();if(n<5)composer.render()}
      for(let n=0;n<8;n++)composer.render();/* light that fades in over some pictures; the choice of pieces stays the one made while turning */const O2=shot(false,false),V=shot(true,false),O=shot(false,false),K=shot(true,true),v=d(O,V);Q.step=250;camera.position.copy(p0);camera.quaternion.copy(q0);camera.updateMatrixWorld();if(v[1]>.1)bad++;
      console.log('OUT '+[j,Math.round(a.x)+','+Math.round(a.z),'off/off '+d(O,O2).join(' '),'view test '+v.join(' '),'with kept shadow '+d(O,K).join(' '),'pieces '+Q.st.seen+' of '+Q.st.inst].join(' | '))}
    return bad?'FAIL '+bad+' places':'ok'`,
  ms: `const i=renderer.info,Q=FILM.cull,r={},n=w=>{Q.on=w>0;Q.keep=w>1;composer.render();fin();for(let k=0;k<3;k++){i.autoReset=false;i.reset();const t=performance.now();composer.render();fin();const e=r[w]=r[w]||{t:[]};e.t.push(performance.now()-t);e.c=i.render.calls;e.k=Math.round(i.render.triangles/1e3);i.autoReset=true}};
    for(let k=0;k<6;k++)for(const w of RO.shadowOn&&state==='roam'?[0,1,2]:[0,1])n(w);Q.on=Q.keep=true;return [state,LK_lvl(),...Object.keys(r).map(k=>['off','view test','view test + kept shadow'][k]+': '+Math.round(r[k].t.sort((a,b)=>a-b)[9])+' ms, '+r[k].c+' calls, '+r[k].k+'k triangles')].join(' | ')`,
  garage: `__hold=false;gbOpen();await wait(6000);__hold=true;await wait(300);const G=renderer,t=[[],[]],c=[];for(let k=0;k<20;k++){FILM.cull.on=!!(k&1);G.info.autoReset=false;G.info.reset();const s=performance.now();__step(33.4);fin();if(k>1)t[k&1].push(performance.now()-s);c[k&1]=G.info.render.calls+' calls, '+Math.round(G.info.render.triangles/1e3)+'k triangles'}
    return 'garage | '+t.map((a,k)=>(k?'on: ':'off: ')+Math.round(a.sort((x,y)=>x-y)[4])+' ms, '+c[k]).join(' | ')`,
};
srv.listen(0, async () => {
  const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-gpu-watchdog'] });
  const p = await br.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: w < 600, isMobile: w < 600 }); p.setDefaultTimeout(0);
  p.on('pageerror', e => console.log('PAGEERR', e.message.slice(0, 300))); p.on('console', m => { const t = m.text(); if (t.startsWith('OUT ')) console.log(t.slice(4)); else if (/film |THREE\.WebGL|ERROR/.test(t)) console.log('LOG', t.slice(0, 400)); });
  await p.addInitScript(() => { const raf = window.requestAnimationFrame.bind(window); let q = [], id = 0; window.__hold = false; window.__now = 0; window.requestAnimationFrame = f => window.__hold ? (q.push(f), ++id) : raf(t => { window.__now = Math.max(window.__now, t); window.__hold ? q.push(f) : f(t); }); window.__step = ms => { const a = q; q = []; window.__now += ms; for (const f of a) try { f(window.__now); } catch (e) { console.log('film step ' + e.message); } }; });
  await p.goto(`http://localhost:${srv.address().port}/index.html?${query}`);
  const until = s => p.waitForFunction(s => { try { return !!window.__xc.ev(s); } catch (e) { return false; } }, s, { polling: 300, timeout: 120000 }), run = (s, a, b) => p.evaluate(s => window.__xc.ev(s), `(async()=>{const gl=renderer.getContext(),one=new Uint8Array(4),fin=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,one),wait=t=>new Promise(r=>setTimeout(r,t)),A=${+a || 0},B=${+b || 20};${s}})()`);
  await until('booted&&!LD.on&&!LD.busy');
  if (job === 'race') { await run(`menuTrack='${a || 'grand'}';menuTab='quick';menuMood=(TRACK_DEFS.find(t=>t.id===menuTrack)||{}).mood||'brick';startRace();__hold=true;await wait(500);const r=composer.render;composer.render=()=>{};for(let i=0;i<220;i++)__step(33.4);composer.render=r;for(let i=0;i<3;i++)__step(33.4)`); }
  else if (job !== 'garage') { await run(`Promise.resolve(enterRoam()).then(()=>XC_go()).then(()=>{window.__city=1})`); await until("window.__city&&state==='roam'&&!LD.on&&!LD.busy&&!LKG.arm"); await run('await __wb.fast();__hold=true;for(let i=0;i<6;i++)__step(33.4);await wait(1500)'); }
  const r = await run(JOBS[job === 'places' || job === 'garage' ? job : 'ms'], a, b); console.log(`${w}x${h}`, r);
  await br.close(); process.exit(/FAIL/.test(r) ? 1 : 0);
});
