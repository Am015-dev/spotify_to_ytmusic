#!/usr/bin/env node
/* events.js: does every stage ask for its OWN answer of the thumb? In the real page (?shot=1), stepped by code.
   node qa/acts.js test  <folder of a build>            five thumbs (still, chase, wait, stand, through) fly stages 1 to 4: the act of a stage is won (its gift, at most one hit) by its own thumb and by no other. Under a minute
   node qa/acts.js strip <folder of a build> <out>      8 pictures, 1.25 s apart, of the first act of each stage as the right hand flies it, WITHOUT words. STAGES=1,2,3 WORDS=1 LV=2 (the third time the act comes) SIZE=402x874 */
const fs=require('fs'),path=require('path'),http=require('http'),{PW}=require('./lib.js'),{SKIP}=require('./avenue-row.js');
const [,,mode,R,OUT]=process.argv,E=process.env;if(!R){console.log('which build?');process.exit(2);}
const ACT=['run','mir','guard','hall'],THUMB=['still','chase','wait','stand','through'];
const PAGE=()=>{window.hand=(m,th)=>{const B=EVS,P=m.P;let y=270;
   if(B.k&&!B.wait){if(th==='chase'){const o=B.rings.filter(o=>!o.got&&!o.miss).sort((a,b)=>a.x-b.x)[0],f=o||B.run||B.mir||B.gun;if(f)y=f.y;}
    if(th==='wait'){const f=B.mir||B.run||B.gun;if(!f||B.mir&&B.mir.open)window.sd=0;else if(!window.sd)window.sd=f.y>270?-1:1;if(f)y=window.sd?Math.max(40,Math.min(480,f.y+window.sd*135)):f.y;}
    if(th==='stand'&&B.ally)y=B.ally.y;if(th==='through'){const g=B.gates.filter(g=>!g.dead&&g.x>P.x-10).sort((a,b)=>a.x-b.x)[0];if(g)y=g.gy;}}
   else if(th!=='still')y=270+110*Math.sin(m.G.t*1.1);
   m.touchTo(170,P.y+Math.max(-7,Math.min(7,y-P.y)));};
 window.dice=s=>{let sd=s;Math.random=()=>(sd=sd*16807%2147483647)/2147483647;};
 window.fly=([st,th])=>{const m=__mnr;dice(77+st);m.startStory(st);m.simOn(true);const o={hits:0,won:0,n:0,ev:[],t:0,act:0},K=EVS.M[(st-1)%6];let k=null,cut=0,h0=0,done=0,gifts=0,hu=0;const g0=EVS.gift;EVS.gift=function(){gifts++;return g0.apply(this,arguments);};NR.on('stageClear',()=>{done=1;});
  for(let i=0;i<60*88&&m.running&&!done;i++){m.P.hp=m.P.max;hand(m,th);m.step(1/60);o.t+=1/60;o.hits=m.G.hurtN||0;if(EVS.k)o.act+=1/60;if(EVS.k!==k){if(k===K&&!done){o.n++;if(gifts>h0&&(m.G.hurtN||0)-hu<2)o.won++;}k=EVS.k;h0=gifts;hu=m.G.hurtN||0;if(k)o.ev.push(k);}}EVS.gift=g0;return o;};};
(async()=>{const srv=http.createServer((a,r)=>{let p=path.join(R,a.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';fs.readFile(p,(e,d)=>{r.writeHead(e?404:200,{'content-type':/html$/.test(p)?'text/html':/js$/.test(p)?'text/javascript':'application/octet-stream'});r.end(d);});});await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const [w,h]=(E.SIZE||'402x874').split('x').map(Number),touch=w<700,b=await PW.chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const open=async(q,init)=>{const p=await(await b.newContext({viewport:{width:w,height:h},hasTouch:touch,isMobile:touch})).newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));if(init)await p.addInitScript(init);await p.goto(`http://127.0.0.1:${srv.address().port}/?look=new&street=new&shot=1&sim=1&nomusic=1&film=0${q}`,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__mnr&&document.documentElement.classList.contains('rdy'),null,{timeout:40000});await p.evaluate(PAGE);return p;};
 let bad=0;
 if(mode==='test'){const jobs=THUMB.flatMap(t=>ACT.map((_,i)=>[i+1,t])),T={};await Promise.all([0,1,2,3].map(async()=>{const p=await open('&sky=avenue');for(let j;j=jobs.shift();){const o=await p.evaluate(a=>fly(a),j);T[j]=o;await p.evaluate(()=>__mnr.abort());}if(p.errs.length){bad++;console.log('FAIL error '+p.errs[0]);}}));
  console.log('thumb    '+ACT.map((a,i)=>`stage ${i+1} ${a}`.padEnd(15)).join(''));THUMB.forEach((t,j)=>console.log(t.padEnd(9)+ACT.map((a,i)=>{const o=T[[i+1,t]],own=j===i+1,ok=own?o.won>=o.n-1&&o.won>0:o.won<=o.n*.34;if(!ok)bad++;return`${o.won}/${o.n} h${o.hits}${ok?'':' RED'}`.padEnd(15);}).join('')));
  ACT.forEach((a,i)=>{const o=T[[i+1,THUMB[i+1]]];console.log(`stage ${i+1}: ${o.ev.join(' ')} | ${o.t.toFixed(0)} s, ${(o.act/o.t*100).toFixed(0)} % in acts, ${o.hits} hits`);});console.log(bad?'FAIL '+bad:'all ok');}
 else{fs.mkdirSync(OUT,{recursive:true});const RIGHT={run:'chase',mir:'wait',guard:'stand',hall:'through'};
  await Promise.all((E.STAGES||'1,2,3').split(',').map(Number).map(async st=>{const p=await open('&sky='+(E.SKY||'live'),SKIP);if(!E.WORDS)await p.evaluate(()=>{for(const c of[CanvasRenderingContext2D])c.prototype.fillText=c.prototype.strokeText=()=>{};});
   const k=await p.evaluate(async([st,lv,R])=>{const m=__mnr;m.startStory(st);m.simOn(true);for(let i=0;i<1500&&!FILMV.on&&!FILMV.why;i++){m.render(1,0);await new Promise(r=>setTimeout(r,20));}for(let i=0;i<2500&&window.LIVEGAME&&LIVEGAME.on&&/sky=live/.test(location.search)&&!LIVEGAME.ready();i++){m.render(1,0);await new Promise(r=>setTimeout(r,20));}while(FILMV.cold&&FILMV.cold.length)FILMV.A.warm([FILMV.cold.shift()]);m.abort();let ck=0;performance.now=()=>ck;Date.now=()=>1.7e12+ck;dice(77+st);m.startStory(st);m.simOn(true);const K=EVS.M[(st-1)%6];
     window.adv=s=>{for(let i=0;i<Math.round(s*60);i++){ck+=1000/60;m.P.hp=m.P.max;hand(m,R[EVS.k]||'x');m.step(1/60);}};window.see=()=>{window.__skip=1;for(let i=0;i<8;i++){adv(.05);m.render(m.G.t,.05);}window.__skip=0;m.render(m.G.t,0);m.render(m.G.t,0);};
     for(let n=0,w=null;n<6000;n++){adv(1/60);if(EVS.k!==w){w=EVS.k;if(w===K&&EVS.lv>=lv)break;}}for(let n=0;n<400&&EVS.wait;n++)adv(1/60);return[FILMV.why||'on',EVS.k,EVS.lv,m.G.t];},[st,+E.LV||0,RIGHT]);
   for(let i=0;i<8;i++){await p.evaluate(()=>{adv(.85);see();});await p.screenshot({path:`${OUT}/s${st}-${i}.png`});}console.log('stage',st,k.join(' '),p.errs[0]||'');}));}
 await b.close();srv.close();process.exit(bad?1:0);})();
