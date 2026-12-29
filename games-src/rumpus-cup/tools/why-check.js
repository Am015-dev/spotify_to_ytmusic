// src/why.js against the engine: whole easy cups in the page; the replay without a change must give the winner of the real match (the page shows no line where it does not). node tools/why-check.js
const { chromium } = require('playwright');(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:402,height:874}});p.on('pageerror',e=>console.log('ERR',e.stack.slice(0,300)));
await p.goto('file://'+require('path').join(__dirname,'../../../games/test/rumpus-lamp/index.html')+'?look=lamp');await p.waitForTimeout(500);
const out=await p.evaluate(()=>{const E=RCEngine,J=x=>JSON.parse(JSON.stringify(x)),R={n:0,same:0,nul:0,how:{}},ex={};const t0=performance.now();
for(let seed=1;performance.now()-t0<40000&&seed<40;seed++){RCGame.start({seats:4,level:'easy',seed,key:'zz'});const S=RCGame.S;
 for(let r=0;r<7&&S.G.phase==='draft';r++){RCGame.see();const G=S.G,ids=S.ids;let k=0,x,last=null,offer=[];
  const seq=[];const H=J(G);for(;(x=RCTeams.next(H,ids,'easy',-1));){if(x[0]===0&&x[1].a==='pile'){const T=J(H);E.act(T,0,x[1]);offer=T.p[0].d.hand}if(x[0]===0&&x[1].a==='swap')offer=[];const pre=J(H),f=H.phase,q=H.round;E.act(H,x[0],x[1]);if(H.phase!==f||H.round!==q||H.m.some(m=>!m.over)&&H.phase!=='draft'){last=pre;break}}
  if(!last)break;const w=RCWhy.judge(last,offer,'easy');let asked=0;for(let s,i=0;(s=E.toAct(H).find(s=>H.m.some(m=>m.ask&&m.seat[m.ask.side]===s)))!=null;){if(!s)asked=1;E.act(H,s,RCAi.choose(E.view(H,s),'easy',H.round*5000+ ++i))}
  const m=H.m.find(m=>m.seat.includes(0));if(m&&m.over){R.n++;if(!w)R.nul++;else{if(w.won===(m.seat[m.winner]===0))R.same++;const key=(w.won?'W ':'L ')+w.how;R.how[key]=(R.how[key]||0)+1;ex[key]=ex[key]||RCWhy.words(w)}}S.G=H;}}
return [R,ex]});console.log(JSON.stringify(out,null,1));await b.close();process.exit(out[0].same<(out[0].n-out[0].nul)*.98?1:0)})()
