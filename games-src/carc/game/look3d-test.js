// ?look=3d: one whole game by taps on phone and laptop, with and without the 3D look: no page error, the same seeded result, and the 3D file is asked for only with the flag.
// python3 src/build.py && node look3d-test.js   (about 2 minutes: the four games run side by side, 3D is drawn by the processor here)
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const GM=path.join(__dirname,'../../../games/rampart-and-vine'),MT={'.js':'text/javascript','.html':'text/html','.webp':'image/webp','.glb':'model/gltf-binary'};
const srv=http.createServer((q,a)=>{const u=decodeURIComponent(q.url.split('?')[0]),f=u==='/'?path.join(__dirname,'rampart.html'):path.join(GM,u);fs.readFile(f,(e,b)=>{if(e){a.writeHead(404);a.end();return}a.writeHead(200,{'content-type':MT[path.extname(f)]||'application/octet-stream'});a.end(b)})});
async function play(b,n,q,seed){const c=await b.newContext(n==='ph'?{viewport:{width:402,height:724},hasTouch:true,isMobile:true,deviceScaleFactor:1}:{viewport:{width:2048,height:1085},reducedMotion:'reduce'}),p=await c.newPage();p.errs=[];p.reqs=[];
p.on('pageerror',e=>p.errs.push(e.stack));p.on('console',m=>{if(/^3D:/.test(m.text()))p.errs.push(m.text())});p.on('request',r=>p.reqs.push(r.url()));
await p.goto(`http://localhost:${srv.address().port}/${q}`);await p.waitForFunction(()=>typeof beginGame==='function');await p.waitForTimeout(1500);if(/look=3d/.test(q))await p.waitForFunction(()=>window.LAND3D,null,{timeout:60000});
await p.evaluate(seed=>{try{GXH.setEnabled(false);localStorage.setItem('rv_seen','1')}catch(e){}UI.first=false;UI.speed=8;AIDELAY=20;beginGame({np:2,seats:['human','ai'],lv:['normal','normal'],ex:{river:1,abb:1},seed})},+seed);
await p.waitForTimeout(500);let taps=0,shot=0,rnd=+seed;const R=n=>{rnd=(rnd*16807)%2147483647;return rnd%n};let lastS='',same=0,turn=0;
const click=async h=>{const b=await h.boundingBox();if(!b)return false;if(n=='ph')await p.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);else await p.mouse.click(b.x+b.width/2,b.y+b.height/2);taps++;return true};
for(let i=0;i<900;i++){const st=await p.evaluate(()=>G.over?'over':(!myTurn()?'wait':G.step+(UI.sel?'+':''))+G.order.length);if(st==='over')break;if(st.startsWith('wait')){await p.waitForTimeout(40);continue}
 if(st===lastS)same++;else{same=0;turn++}lastS=st;if(same>25){console.log('STUCK',st);break}
 const vis=async s=>{const o=[];for(const h of await p.$$(s)){if(await h.evaluate(e=>{const r=e.getBoundingClientRect();if(!r.width||getComputedStyle(e).visibility==='hidden')return false;const t=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return !!t&&(e===t||e.contains(t)||t.contains(e))}))o.push(h)}return o};
 if(st.startsWith('place+')){const b=(await vis('#board button, #hand button')).slice(0,60);let ok=null;for(const h of b){if(/place here/i.test(await h.innerText().catch(()=>''))){ok=h;break}}if(ok)await click(ok);else{const g=await vis('#world .glow.sel');if(g[0])await click(g[0]);else await p.evaluate(()=>recentre())}}
 else if(st.startsWith('place')){await p.waitForFunction(()=>!UI.tw);const g=await p.$('#world .glow');if(!g){const h=await p.$('#htile');await click(h);await p.waitForTimeout(100);continue}
  const ok=await g.evaluate(e=>{const r=e.getBoundingClientRect(),t=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return e.style.visibility!=='hidden'&&t&&(t===e||e.contains(t))});if(!ok){await g.evaluate(e=>{UI.user=true;tweenView(focusView(+e.dataset.x+.5,+e.dataset.y+.5,UI.view.s*100),0)});await p.waitForTimeout(80)}await p.waitForFunction(()=>!UI.tw);await click(g)}   // never while the map glides: another square would lie under the finger

 else{await p.waitForFunction(()=>!UI.tw&&!document.querySelector('#ov .fglow.wait')).catch(()=>{});const N=await p.evaluate(()=>G.order.length);const f=N%3?await p.$$('#ov .fglow'):[];if(f.length&&same<8)await f[0].evaluate(e=>e.click()),taps++;else{let s=null;for(const h of await vis('button')){if(/^skip/i.test(await h.innerText().catch(()=>''))){s=h;break}}if(s)await click(s);else if(f[0])await click(f[0]);else await p.waitForTimeout(100)}}
 await p.waitForTimeout(30)}

const r=await p.evaluate(()=>({over:!!G.over,score:G.pl.map(p=>p.score).join('-'),tiles:G.order.length,hash:JSON.stringify([G.tiles,G.pl.map(p=>p.score),G.figs]).split('').reduce((a,c)=>(a*31+c.charCodeAt(0))|0,7),on:document.documentElement.classList.contains('l3'),stat:window.LAND3D?LAND3D.stat():null}));
await c.close();return {n,q,...r,taps,errors:p.errs,asked:p.reqs.filter(u=>/land3d/.test(u)).length}}
srv.listen(0,async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const R=await Promise.all([['ph','?look=3d'],['pc','?look=3d'],['ph','?look=flat'],['pc','?look=flat']].map(([n,q])=>play(b,n,q,5)));R.forEach(r=>console.log(JSON.stringify(r)));
const ok=R.every(r=>r.over&&!r.errors.length&&r.hash===R[0].hash&&r.on===/look=3d/.test(r.q)&&r.asked===(/look=3d/.test(r.q)?1:0)&&(!r.stat||r.stat.calls<=150&&r.stat.tris<=150000));
console.log(ok?'look3d-test: ok':'look3d-test: FAILED');await b.close();srv.close();process.exit(ok?0:1)});
