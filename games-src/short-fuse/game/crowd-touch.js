// One whole big crowd job (72) by real taps, from the start page to the last card. Taps only on what the page shows; which wire comes from the computer player.
//   node crowd-touch.js WxH outDir [tables] [crew] [2d|3d]     fails on a page error, a dead tap, a stop of 25 s or a job without an end
const {chromium}=require('playwright');const path=require('path');const gx=require('../../scripts/gx-serve.js');
const [,,S='402x724',OUT='',T='3',NP='4',LOOK='2d']=process.argv,[W,H]=S.split('x').map(Number),ph=W<600,z=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const URL=await gx.url('short-fuse',{file:path.resolve(__dirname,'shortfuse.html')});const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium',args:['--no-sandbox'].concat(LOOK==='3d'?['--enable-unsafe-swiftshader','--use-angle=swiftshader']:[])});
  const c=await b.newContext({viewport:{width:W,height:H},isMobile:ph,hasTouch:ph,deviceScaleFactor:1,serviceWorkers:'block'});await c.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());const p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
  let n=0,taps=0;const shot=async k=>{if(OUT)await p.screenshot({path:path.join(OUT,`${S}-${String(++n).padStart(2,'0')}-${k}.png`)})};
  const tap=async sel=>{const l=p.locator(sel).first();await l.scrollIntoViewIfNeeded({timeout:4000});await z(60);const r=await l.boundingBox();if(!r)throw new Error('not on the page: '+sel);taps++;const x=r.x+r.width/2,y=r.y+r.height/2;
    const hit=await p.evaluate(([x,y,s])=>{const e=document.elementFromPoint(x,y);return !!e&&!!e.closest(s)},[x,y,sel]);if(!hit)throw new Error('covered: '+sel);if(ph)await p.touchscreen.tap(x,y);else await p.mouse.click(x,y);await z(140)};
  await p.goto(URL+'?look='+LOOK);await z(1500);await p.locator('details.more summary').click();await z(300);await tap('[data-a="job"][data-n="72"]');if(+NP!==4)await tap(`[data-a="np"][data-v="${NP}"]`);if(+T!==3)await tap(`[data-crset="ct"][data-v="${T}"]`);
  await tap('[data-a="start"]');await z(1200);await shot('first-card');await tap('[data-a="briefok"]');await z(500);
  await p.evaluate(()=>{UI.speed=5;try{GXH.setEnabled(false)}catch(e){}});   // the menu's own speed "Very fast"
  let peek=0,card=0,last='',lastT=Date.now(),dead=0,snap={};const t0=Date.now();
  while(Date.now()-t0<400000){const s=await p.evaluate(()=>{if(G.over)return {k:'over'};const V=UI.V,me=V.seat,key=G.logN+':'+G.cr.evN+':'+G.turn+':'+(UI.sel?JSON.stringify([UI.sel.mode,UI.sel.v,UI.sel.tg]):'');
      const o={key,cut:plCut(),bang:crBangs(),lit:!!(G.tfx.wait&&UI.crLit&&Date.now()<UI.crLit.till)};if(decider()!==me&&!(G.tfx.wait&&G.cr.clear[0]))return Object.assign(o,{k:'wait'});
      if((G.cr.dial>=3||G.cr.dial<=-1)&&document.querySelector('.crk.glow'))return Object.assign(o,{k:'card',d:G.cr.dial>0?0:1});if(decider()!==me)return Object.assign(o,{k:'wait'});
      if(G.q){const m=aiMove(me),d=G.q.opts[m.i].d||{},i=(TBL.items||[]).findIndex(x=>x.t==='q'&&x.i===m.i);return Object.assign(o,{k:'tap',s:[d.u!=null?`#tb .tile[data-u="${d.u}"]`:`[data-chip="${i}"]`]})}
      let m=aiMove(me);if(m.a==='eq'||m.a==='item'||m.tool||m.two){const W=wwk(V);m=(V.legal.solo[0])||(W&&W.suggestion&&!W.suggestion.m.tool&&!W.suggestion.m.two&&W.suggestion.m.a==='dual'?W.suggestion.m:null)||V.legal.plain[0]||V.legal.other[0]}
      const mine=v=>`#mine .tile[data-u="${V.stands.filter(s=>s.mine).flatMap(s=>s.slots).find(x=>!x.cut&&(v==null||x.v===v)).u}"]`;
      return Object.assign(o,{k:'tap',zoom:m.a==='dual'?ownerOf(m.st):null,s:m.a==='dual'?[`#crew .tile[data-u="${G.st[m.st].w[m.ks[0]].u}"]`,mine(m.v)]:[mine(m.a==='solo'?m.v:null)]})});
    if(s.k==='over')break;if(s.key!==last){last=s.key;lastT=Date.now()}else if(Date.now()-lastT>25000)throw new Error('nothing happens: '+JSON.stringify(s));
    if(s.k==='wait'){if(s.lit&&!snap['w'+(s.cut>>3)]){snap['w'+(s.cut>>3)]=1;await shot('others')}await z(120);continue}
    if(s.k==='card'){card++;await shot('card');await tap('.crk.glow');await z(200);await shot('card-choice');await tap(`#tray [data-chip="${s.d}"]`);continue}
    if(!snap[s.cut>>3]){snap[s.cut>>3]=1;await shot('my-turn')}if(!peek&&s.cut>12){peek=1;await tap('[data-crt="1"]');await z(300);await shot('look');await tap('[data-crx]')}
    for(const q of s.s){if(s.zoom!=null&&/crew/.test(q)&&await p.locator(`#crew.zm .sg.cmp[data-seat="${s.zoom}"]`).count())await tap(`#crew.zm .sg.cmp[data-seat="${s.zoom}"]`);await tap(q)}
    await z(150);const k2=await p.evaluate(()=>G.logN+':'+G.cr.evN);if(k2===s.key.split(':').slice(0,2).join(':'))dead++;if(dead>6)throw new Error('dead taps')}
  await z(2500);await shot('end');const r=await p.evaluate(()=>({over:G.over,n:crBangs(),card:document.querySelector('.crend h2')?.textContent,wide:document.documentElement.scrollWidth<=innerWidth}));
  console.log(JSON.stringify(Object.assign({size:S,look:LOOK,tables:+T,crew:+NP,taps,cards:card,noEffect:dead,sec:Math.round((Date.now()-t0)/1000),errs},r)));await b.close();process.exit(r.over&&r.card&&!errs.length?0:1)})().catch(e=>{console.log('FAIL '+e.message);process.exit(1)});
