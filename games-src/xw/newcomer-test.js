// What a newcomer stumbled over (proof/newcomer/REPORT.md), one check per fault, on the built page.   node newcomer-test.js (run build.py first)   PAGE=other.html  SHOT=folder for pictures
const path=require('path'),fs=require('fs'),{chromium}=require('playwright'),J=JSON.stringify,EXE='/opt/pw-browsers/chromium',SHOT=process.env.SHOT;
let pass=0,fail=0,br,url;
// the built page with the pictures and sounds of the published folder
const srv=require('http').createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]).slice(1),f=[path.join(__dirname,u),path.join(__dirname,'../../games/nebula-aces',u)].find(f=>u&&fs.existsSync(f)&&fs.statSync(f).isFile());if(!f){r.writeHead(404);return r.end()}
  r.writeHead(200,{'content-type':({html:'text/html',js:'text/javascript',webp:'image/webp',jpg:'image/jpeg',png:'image/png',svg:'image/svg+xml',json:'application/json'})[f.split('.').pop()]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
const ok=(c,n)=>{if(c)pass++;else{fail++;console.log('FAIL',n)}};
const PHONE={viewport:{width:402,height:724},hasTouch:true,isMobile:true},DESK={viewport:{width:2048,height:1085}};
async function open(o){const c=await br.newContext(o),p=await c.newPage();p.setDefaultTimeout(20000);p.on('pageerror',e=>ok(false,'page error '+e.message));await p.addInitScript(()=>localStorage.setItem('na_tour','1'));
  await p.goto(url+(process.env.PAGE||'nebula.html')+'?story=none');await p.waitForSelector('.sides');await p.evaluate(()=>{ANIM=0;AIDELAY=0;for(const e of EXPS)UI.ex[e.k]=true;
    // a mission up to the first plan (every setup question answered with the tip); then a move for every ship, set on the dial as a player does
    window.toPlan=(k,o)=>{DEFSEED=o&&o.seed||7;startMission(k,o);BF.seenBrief=PHN.briefSeen=G.seed;document.getElementById('bfban').hidden=true;for(let n=0;n<200&&G.phase==='ask'&&G.round<1;n++)performMove({act:'ask',k:recOpt(G.q).o.k},G.q.side);render()};
    window.setAll=async()=>{ANIM=1;for(let n=0;n<20;n++){const e=[...document.querySelectorAll('.bfring.need')][0];if(BF.sel){UI.draft[BF.sel]=suggestDial(ship(BF.sel));render();document.querySelector('[data-bf=dlock]').click()}else if(e)e.click();else break;await new Promise(r=>setTimeout(r,60))}}});return p}
const frame=p=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
const shot=async(p,n)=>{if(SHOT)await p.screenshot({path:path.join(SHOT,n+'.png')})};
// can a finger hit it? its middle and four inner points
const hits=(p,q)=>p.evaluate(q=>{const b=document.querySelector(q);if(!b)return 'not there';const r=b.getBoundingClientRect(),n=[[.5,.5],[.2,.25],[.8,.25],[.2,.75],[.8,.75]].filter(([x,y])=>b.contains(document.elementFromPoint(r.left+r.width*x,r.top+r.height*y))).length;return n+' of 5'},q);
const T={
  async fly(){const p=await open(PHONE);for(const k of ['m4','m6','m11']){await p.evaluate(k=>{ANIM=0;toPlan(k);return setAll()},k);await frame(p);for(const b of ['fly','auto']){const h=await hits(p,`#bfbar [data-bf=${b}]`);ok(h==='5 of 5',`1 phone ${k}: ${b} can be tapped at ${h}`)}await shot(p,'fly-'+k)}},
  async campaigns(){const p=await open(PHONE);const r=await p.evaluate(()=>{const l=[];for(let n=1;n<=24;n++)for(const k in CAMPS){DEFSEED=n;let e='';try{campNew(k,n%2)}catch(x){e=x.message}if(e)l.push(k+n+': '+e)}return l});ok(!r.length,`2 campaigns that do not start: ${r.length} of 96, ${r[0]}`)},
  // the canvas is whole, only the shown page is black: so look at the picture of the page
  async mat(){const p=await open(PHONE);for(const [k,seed] of [['m6',1],['m6',4],['h1',5]]){await p.evaluate(([k,seed])=>toPlan(k,{seed}),[k,seed]);await p.waitForTimeout(300);const b=await p.screenshot(SHOT?{path:path.join(SHOT,`mat-${k}-${seed}.png`)}:{});
    const n=await p.evaluate(async u=>{const i=new Image();i.src=u;await i.decode();const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const x=c.getContext('2d');x.drawImage(i,0,0);const d=x.getImageData(60,150,280,150).data;let k=0;for(let j=0;j<d.length;j+=4)if(d[j]+d[j+1]+d[j+2]<60)k++;return Math.round(400*k/d.length)},'data:image/png;base64,'+b.toString('base64'));ok(n<30,`3 phone ${k} seed ${seed}: ${n}% of the upper mat is black`)}},
};
(async()=>{await new Promise(r=>srv.listen(0,r));url=`http://localhost:${srv.address().port}/`;br=await chromium.launch({...(fs.existsSync(EXE)?{executablePath:EXE}:{}),args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const L=Object.keys(T).filter(k=>!process.argv[2]||process.argv[2].split(',').includes(k));await Promise.all([0,1,2].map(async()=>{for(let k;k=L.shift();)try{await T[k]()}catch(e){ok(false,k+' threw '+(e.stack||'').split('\n').slice(0,6).join(' | '))}}));
  await br.close();console.log(`newcomer-test: ${pass} pass, ${fail} fail`);process.exit(fail?1:0)})();
