// games to learn from: node ai-learn.js <out.jsonl> [games per island 100] [islands: all|key,key] ; env EXTRA=<weights.js> (the facts learned so far), WORKERS=4, SEED, GIFT=1.5, PLANS/SIMS/TUNE: search effort
// A game gets gifts (healing, stores, tools) on its first days, a different number each time, so that every island is won now and then.
// The last shared fact of a dawn is how many gifts were still to come. In a real game it is 0, so ai.js never needs it.
// Then: python3 ai-fit.py <weights.js> <out.jsonl ...>; the weights are the last lines of ai.js.
const vm=require('vm'),cp=require('child_process'),fs=require('fs');const {make}=require('./ai-bench.js');
const GAME=(k,seed,np,gift,plans,sims,tune)=>`(()=>{UI.pause=true;UI.sim=0;AIMS=0;AIASK=2;AIPLANS=${plans};AISIMS=${sims};AITUNE=${tune};setSeed(${seed});
 const any=n=>Math.floor(Math.random()*n),four=['carpenter','cook','explorer','soldier'].sort(()=>Math.random()-.5);if(Math.random()<.5)four.sort();
 newGame({scen:'${k}',chars:four.slice(0,${np}),mode:'ai',x:(SCENARIOS['${k}'].box==='dark'?{dark:1}:null)});
 const last=Math.random()<.25?1:1+any(G.rounds-1),lvl=(Math.random()<.2?0:Math.random())*${gift};let rows=[],s=0,bad='';
 const give=()=>{const n=Math.floor(lvl*(G.round===1?3:2)+Math.random());for(let j=0;j<n;j++){const c=living().filter(c=>!c.nat);switch(any(17)){
   case 0:case 1:case 2:for(const x of c)x.w=Math.max(x.npc&&SC().floor?SC().floor():0,x.w-2-any(3));break;case 3:G.res.food+=1+any(3);G.res.pfood+=any(2);break;case 4:case 5:G.res.wood+=2+any(3);break;case 6:G.res.fur+=1+any(2);break;case 7:for(const x of c)x.det+=2+any(3);break;
   case 8:if(!hasShelter())G.camp.shelter=true;else G.camp.roof++;break;case 9:if(hasShelter()){G.camp.roof+=any(2);G.camp.pal++}break;case 10:G.weapon+=1+any(2);break;case 11:G.morale=Math.min(3,G.morale+1);break;
   case 12:{const L=[...goalPath().t].filter(k=>INVENTIONS[k]&&!has(k)),B=G.inv.board.filter(k=>!has(k)),k=L.length&&any(3)?L[any(L.length)]:B[any(B.length)];if(k&&INVENTIONS[k]){push({f:'fn',k:'freeBuild',key:k});run()}break}
   case 13:case 14:G.xp.push({t:'any',src:'m_candles',uses:1});break;case 15:case 16:if(G.round>2&&G.scen!=='volcano'&&G.scen!=='sinking'){G.round--;G.ev.deck.push(...G.ev.disc.splice(0,1))}break}}};
 while(!G.over&&s++<900){if(G.q){answer(aiChoose(G.q.title,G.q.opts,G.chars[G.q.who],G.q));continue}
  if(planOpen()){if(G.round<=last){give();if(G.q||!planOpen())continue}{const o=dawnOwn(G);rows.push([dawnShared(G).map(v=>Math.round(v*100)/100).concat(Math.round(lvl*Math.max(0,last-G.round)*100)/100),o,G.rounds-G.round+1,Math.round(dawnPts(G)*100)/100])}
   const wild=Math.random()<.15;if(wild){AIPLANS=2;AITUNE=0}aiPlanBest();if(wild){AIPLANS=${plans};AITUNE=${tune}}   // now and then a careless day: the judge must know bad mornings too
if(!planOpen())continue;const e=startActions();if(e){bad=e;clearPlan();for(const c of living())for(const p of allPawns().filter(p=>p.c===c.i))if(place(p.id,'rest',null))place(p.id,'camp',null);if(startActions())break}}
  else if(G.stk.length)run();else break}
 return JSON.stringify({k:'${k}',np:${np},win:G.over&&G.over.win?1:0,day:G.round,of:G.rounds,last,lvl,gift:${gift},bad,rows})})()`;
if(process.argv[2]==='--worker'){let c,n=0;process.on('message',([k,seed,np,gift,p,s,t])=>{let r;try{if(!c||n++%25===0)c=make(seed);   // a warm engine plays twice as fast
 r=vm.runInContext(GAME(k,seed,np,gift,p,s,t),c)}catch(e){r=JSON.stringify({k,err:String(e.stack||e).split('\n').slice(0,4).join('|'),rows:[]});c=null}process.send(r)})}
else{const [out,n='100',keys='all']=process.argv.slice(2),E=process.env,L=keys==='all'?vm.runInContext('Object.keys(SCENARIOS)',make(1)):keys.split(',');const jobs=[],gifts={};
 // RATES=<games of the round before>: islands won too rarely get more gifts now, islands won too often fewer
 if(E.RATES){const R={};for(const l of fs.readFileSync(E.RATES,'utf8').trim().split('\n')){const g=JSON.parse(l),r=R[g.k]=R[g.k]||{n:0,w:0,g:g.gift||3};r.n++;r.w+=g.win||0}for(const k in R){const r=R[k],p=r.w/r.n;gifts[k]=Math.max(.4,Math.min(7,r.g*(p<.12?1.6:p<.25?1.25:p>.6?.55:p>.45?.8:1)))}}
 for(let g=0;g<+n;g++)for(const k of L)jobs.push([k,(+E.SEED||1e6)+g*131+k.length*7919,g%10<7?2:[1,3,4][g%3],gifts[k]||+E.GIFT||1.5,+E.PLANS||10,+E.SIMS||3,+E.TUNE||6]);
 const f=fs.createWriteStream(out),W={},t0=Date.now();let live=0;const end=()=>{f.end();let a=0,b=0;console.log(Object.entries(W).map(([k,w])=>{a+=w[0];b+=w[1];return k+' '+w[0]+'/'+w[1]+(w[2]?' ERR '+w[2]:'')}).join('  '));console.log(a+'/'+b+' won, '+Math.round((Date.now()-t0)/1000)+' s')};
 for(let i=0;i<(+E.WORKERS||4);i++){const w=cp.fork(__filename,['--worker']);live++;const next=()=>{const j=jobs.shift();if(j)w.send(j);else{w.disconnect();if(!--live)end()}};w.on('message',r=>{const o=JSON.parse(r);const q=W[o.k]=W[o.k]||[0,0,''];q[1]++;q[0]+=o.win||0;if(o.err)q[2]=o.err;f.write(r+'\n');next()});next()}}
