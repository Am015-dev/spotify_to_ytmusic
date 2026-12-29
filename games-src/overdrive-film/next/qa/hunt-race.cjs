/* HUNT, races: every circuit, every event, built tracks, driven by the robot at machine speed on the phone, the phone with browser bars and the laptop. Each red number is one line.
   python3 build.py && node qa/hunt-race.cjs [part of a job name]      PIC=dir : a picture at the first moment of every fault. Under a minute. */
const path = require('path'), fs = require('fs'), { open, srv, chromium } = require('../drive-lab.cjs'), { BOT } = require('../robots.cjs');
const only = process.argv[2] || '', PIC = process.env.PIC || '', W = +(process.env.W || 4), EVERY = +(process.env.EVERY || 30);
const PHONE = [402, 874], BARS = [402, 760], LAPTOP = [1366, 768];
/* in the page: what is wrong right now */
const PROBE = `(()=>{const B=new THREE.Box3(),v=new THREE.Vector3(),base=new Map(),stuck=new Map();
 const shown=e=>{for(let n=e;n&&n!==document.body;n=n.parentElement){const s=getComputedStyle(n);if(s.display==='none'||s.visibility==='hidden'||+s.opacity<.25)return false}return true};
 const name=e=>(e.id?'#'+e.id:e.tagName.toLowerCase()+(e.className&&e.className.baseVal===undefined?'.'+String(e.className).split(' ')[0]:''))+' "'+(e.textContent||'').trim().slice(0,24)+'"';
 const textRects=()=>{const L=[];for(const e of document.body.querySelectorAll('*')){if(['SCRIPT','STYLE','svg','SVG','CANVAS'].includes(e.tagName)&&e.tagName!=='CANVAS')continue;const own=[...e.childNodes].filter(n=>n.nodeType===3&&n.textContent.trim()),btn=e.tagName==='BUTTON';if(!own.length&&!btn)continue;if(!shown(e))continue;let r;if(btn)r=e.getBoundingClientRect();else{const g=document.createRange();g.setStartBefore(own[0]);g.setEndAfter(own.at(-1));r=g.getBoundingClientRect()}if(r.width<3||r.height<3||r.right<=0||r.bottom<=0||r.left>=innerWidth||r.top>=innerHeight)continue;L.push({e,r})}return L};
 const cross=(a,b)=>Math.max(0,Math.min(a.right,b.right)-Math.max(a.left,b.left))*Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top));
 const screen=o=>{B.setFromObject(o);if(B.isEmpty())return null;let l=1e9,r=-1e9,t=1e9,b=-1e9;for(let i=0;i<8;i++){v.set(i&1?B.max.x:B.min.x,i&2?B.max.y:B.min.y,i&4?B.max.z:B.min.z).project(camera);if(v.z>1)return null;const x=(v.x+1)/2*innerWidth,y=(1-v.y)/2*innerHeight;l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)}return{left:l,right:r,top:t,bottom:b,width:r-l,height:b-t}};
 let last=new Set();window.__hunt=()=>{const F=[],modal=['#r3Up','#r3card','#pause:not([hidden])','#results:not([hidden])'].map(q=>document.querySelector(q)).find(e=>e&&e.checkVisibility({opacityProperty:true,visibilityProperty:true})&&e.getBoundingClientRect().width>0&&e.textContent.trim()),hud=textRects().filter(h=>!modal||modal.contains(h.e)||+getComputedStyle(h.e.closest('body>*')).zIndex>+(getComputedStyle(modal).zIndex||0));camera.updateMatrixWorld();
  for(let i=0;i<hud.length;i++)for(let j=i+1;j<hud.length;j++){const a=hud[i],b=hud[j];if(a.e.contains(b.e)||b.e.contains(a.e))continue;const c=cross(a.r,b.r);if(c>.12*Math.min(a.r.width*a.r.height,b.r.width*b.r.height)&&c>60)F.push(['text over text',name(a.e)+' / '+name(b.e)])}
  for(const h of hud){const r=h.r;if(r.left<-3||r.right>innerWidth+3||r.top<-7||r.bottom>innerHeight+7)F.push(['cut at the edge',name(h.e)+' in '+(h.e.closest('[id]')||{}).id+' '+[r.left,r.top,r.right,r.bottom].map(Math.round)]);else if(h.e.scrollWidth>h.e.clientWidth+3&&getComputedStyle(h.e).overflow!=='visible'&&h.e.clientWidth)F.push(['text cut',name(h.e)])}
  const racing=(state==='race'||state==='countdown')&&pl&&TD;const done=()=>{const now=new Set(F.map(f=>f[0]+f[1].replace(/[\d.]+/g,'')));const out=F.filter(f=>last.has(f[0]+f[1].replace(/[\d.]+/g,''))||/^car/.test(f[0]));last=now;return JSON.stringify(out)};if(!racing)return done();
  const car=screen(pl.mesh.userData.m||pl.mesh);if(car&&state==='race'&&raceT>2&&!(pl.dead>0))for(const h of hud){const c=cross(h.r,car);if(c>.12*car.width*car.height)F.push(['text over my car',name(h.e)])}
  for(const s of ships){const o=s.mesh;if(!o.visible||s.eliminated||s.dead>0){base.delete(s);continue}const ud=o.userData;o.updateMatrixWorld(true);const parts=(ud.gbM&&ud.gbM.length?ud.gbM:[ud.m||o]).filter(m=>m.visible);let far=0;const c=new THREE.Vector3();(ud.m||o).getWorldPosition(c);for(const m of parts){m.getWorldPosition(v);far=Math.max(far,v.distanceTo(c))}
   if(!base.has(s))base.set(s,far);else if(far>base.get(s)*1.5+1.5&&!(s.wreck))F.push(['car torn apart',(s===pl?'me':s.pid)+' part '+far.toFixed(1)+' m away, built '+base.get(s).toFixed(1)]);
   const f=frameAt(TD,s.dist,mkF()),h=c.clone().sub(f.p).addScaledVector(f.r,-s.x).dot(f.u);if(!s.air&&!jumpAt(TD,s.dist)&&(h>3||h<-1.5))F.push(['car off the road height',(s===pl?'me':s.pid)+' '+h.toFixed(1)+' m at '+Math.round(s.dist%TD.L)]);
   const E=R15_b(s,s.x);if(!s.air&&(s.x<E[0]-.8||s.x>E[1]+.8))F.push(['car in the wall',(s===pl?'me':s.pid)+' x '+s.x.toFixed(1)+' road '+E.map(e=>e.toFixed(1))+' at '+Math.round(s.dist%TD.L)])}
  for(let i=0;i<ships.length;i++)for(let j=i+1;j<ships.length;j++){const a=ships[i],b=ships[j],k=i*16+j,near=state==='race'&&raceT>3&&!a.air&&!b.air&&!(a.dead>0)&&!(b.dead>0)&&a.mesh.visible&&b.mesh.visible&&!a.eliminated&&!b.eliminated&&Math.abs(tdd(a.dist,b.dist))<1.6&&Math.abs(a.x-b.x)<1.2;const n=near?(stuck.get(k)||0)+1:0;stuck.set(k,n);if(n===2)F.push(['car inside a car',a.pid+' '+b.pid+' at '+Math.round(a.dist%TD.L)])}
  return done()};
 /* once per race: what stands on the road */
 window.__things=()=>{const F=[],P=FILM.fun&&FILM.fun.P||[];for(const p of P){const w=p.kind==='special'?TRK.id:p.kind,D=p.D;
   const f=frameAt(TD,p.s,mkF());p.g.updateMatrixWorld(true);let lo=1e9;p.g.traverse(o=>{if(!o.isMesh||o.isInstancedMesh)return;B.setFromObject(o);});
   if(D.block&&!D.jump){for(let t=0;t<60;t+=.1){const E=[-MARGIN,MARGIN],fake={dist:p.s,x:0},R=R15_b(fake,0),S=D.block(p,t).slice().sort((a,b)=>a[0]-b[0]);let x=R[0],gap=0;for(const b of S){gap=Math.max(gap,b[0]-x);x=Math.max(x,b[1])}gap=Math.max(gap,R[1]-x);if(gap<3.4){F.push(['no way past',w+' at '+Math.round(p.s)+' t '+t.toFixed(1)+' widest gap '+gap.toFixed(1)]);break}}}
   const q=P.find(q=>q!==p&&q.i>p.i&&Math.abs(tdd(q.s,p.s))<30&&!(q.kind===p.kind));if(q)F.push(['two things in one place',w+' and '+q.kind+' at '+Math.round(p.s)]);
   for(const pd of pads){const d=tdd(pd.s,p.s);if(pd.type==='item'&&Math.abs(d)<12&&!D.zone)F.push(['a box inside a thing',w+' at '+Math.round(p.s)])}}
  return JSON.stringify(F)};return 0})()`;
/* jobs: what one page does. Each returns the faults it saw. */
const EVS = ['chase', 'takedown', 'lastout', 'relay', 'deliver', 'time'];
const TRACKS = ['grand', 'hafen', 'fraport', 'sky', 'nord', 'sachs', 'akro', 'synt', 'kifi', 'pana', 'fra_ufer', 'ath_akti'];
const JOBS = [...TRACKS.map((t, i) => ({ name: 'race ' + t, track: t, who: ['middling', 'gas', 'random', 'good'][i % 4], size: [PHONE, BARS, LAPTOP][i % 3] })),
  ...EVS.map((e, i) => ({ name: 'event ' + e, ev: e, who: 'middling', size: [BARS, PHONE, LAPTOP][i % 3] })), ...[0, 1, 2].map(i => ({ name: 'built ' + i, built: i, who: 'middling', size: [PHONE, BARS, LAPTOP][i] }))];
srv.listen(0, async () => { const t0 = Date.now(), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), seen = new Map(), errs = new Set(), tidy = {}, todo = JOBS.filter(j => j.name.includes(only)).sort((a, b) => !!b.ev - !!a.ev);
  const note = (job, kind, what) => { const k = kind + ' | ' + what.replace(/[\d.\-]+/g, '#').replace(/"[^"]*"/g, '""'); const e = seen.get(k); if (e) { e.n++; e.jobs.add(job); return false; } seen.set(k, { n: 1, jobs: new Set([job]), kind, what }); return true; };
  const work = async () => { let g, info; for (let J; (J = todo.shift());) { if (!g) { g = await open(b, '', true); await g.p.evaluate(() => { __hold(); }); await g.ev(BOT); await g.ev(PROBE); await g.ev("SET.rhelp='off';SET.touch='buttons';window.__bt=null;stepSim=(f=>function(){if(state==='race'&&__bt)__bt();return f.apply(this,arguments)})(stepSim);0"); }
      await g.p.setViewportSize({ width: J.size[0], height: J.size[1] }); const tJ = Date.now();
      try {
        const start = J.ev ? `toMenu();__step(2);FILM.fun.start('${J.ev}')` : J.built != null ? `toMenu();__step(2);const d=FILM.built.ready[${J.built}]||FILM.built.mine[0];menuTab='quick';menuTrack=FILM.built.def(d).id;startRace()` : `toMenu();__step(2);menuTab='quick';menuTrack='${J.track}';startRace()`;
        await g.ev(`__seed(77);T=0;acc=0;TOUCH.on=TOUCH.used=true;for(const k in K)K[k]=0;{${start}};__step(2);0`);
        const F = JSON.parse(await g.ev('__things()')); for (const [k, w] of F) note(J.name, k, w);
        await g.ev(`__bt=__bot('${J.who}',60,7);0`);
        for (let i = 0; i < 700; i++) { const r = JSON.parse(await g.ev(`(()=>{if(state==='countdown'&&cdT>1)cdT=1;__step(${EVERY});return JSON.stringify({s:state,t:raceT,f:JSON.parse(__hunt()),d:pl.dist})})()`));
          for (const [k, w] of r.f) if (note(J.name, k, w) && PIC && seen.size <= 60) { fs.mkdirSync(PIC, { recursive: true }); await g.ev('window.__draw=true;__cr.call(composer);window.__draw=false;0').catch(() => 0); await g.p.screenshot({ path: path.join(PIC, `${seen.size}-${J.name.replace(' ', '-')}.jpg`), type: 'jpeg', quality: 80 }); }
          if (r.s === 'results' || r.t > 200) break; }
        const c = JSON.parse(await g.ev(`__step(30);JSON.stringify({s:state,f:JSON.parse(__hunt()),err:String(FILM.fun.err&&FILM.fun.err.stack||'').slice(0,200)})`)); for (const [k, w] of c.f) note(J.name + ' card', k, w); if (c.err) note(J.name, 'error', c.err); if (c.s !== 'results') note(J.name, 'no result card', c.s);
      } catch (e) { note(J.name, 'error', e.message.split('\n')[0].slice(0, 200)); }
      if (g) { const T = JSON.parse(await g.ev('JSON.stringify(FILM.tidy||{})')); for (const [k, v] of Object.entries(T)) { const a = tidy[k] || (tidy[k] = [0, 0, 0]); v.forEach((x, i) => a[i] += x); } await g.ev('for(const k in FILM.tidy)delete FILM.tidy[k];0'); } g.errs.forEach(e => errs.add(e)); if (process.env.V) console.log(J.name, ((Date.now() - tJ) / 1000).toFixed(1) + ' s'); } };
  await Promise.all(Array.from({ length: W }, work));
  for (const e of [...seen.values()].sort((a, b) => a.kind.localeCompare(b.kind))) console.log('RED', e.kind, '|', e.what, `| x${e.n} in ${[...e.jobs].slice(0, 4).join(', ')}${e.jobs.size > 4 ? ' +' + (e.jobs.size - 4) : ''}`);
  for (const [k, v] of Object.entries(tidy)) { console.log('news', k, 'shown', v[0], 'waited', v[1], 'behind a button', v[2]); if (v[0] > 40 && v[2] > v[0] * .2) note('all', 'news hidden by a button', k); }
  for (const e of errs) console.log('RED error |', e.slice(0, 300));
  console.log(seen.size + errs.size ? `${seen.size + errs.size} red` : 'ALL GREEN', Math.round((Date.now() - t0) / 1000) + ' s'); await b.close(); srv.close(); process.exit(seen.size + errs.size ? 1 : 0); });
