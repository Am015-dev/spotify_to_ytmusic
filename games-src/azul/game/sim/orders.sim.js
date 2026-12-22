// Orders: how often a sensible player keeps each one, and the points that make every order worth the same (about 4 on average).
// node sim/orders.sim.js [games] [write]   then checks: win rate of each order against a rival with a random order stays within 5 points of 50%
'use strict';
const fs=require('fs'),{run}=require('./pool');const F=__dirname+'/../../journey.json';const J=JSON.parse(fs.readFileSync(F,'utf8'));const N=+process.argv[2]||400,W=process.argv[3]==='write';const B={np:2,lv:['normal','normal'],slip:[.1,.1]},IDS=J.orders.map(o=>o.id);
(async()=>{const cell=(k,mine,ex)=>IDS.map((r,i)=>[k,Object.assign({ex},B,{order:[mine,{id:r,pay:J.orders[i].pay}]}),i*Math.ceil(N/IDS.length),(i+1)*Math.ceil(N/IDS.length)]);
  if(W){for(let turn=0;turn<2;turn++){const r=await run(J.orders.map(o=>[o.id,Object.assign({order:[{id:o.id,pay:o.pay}]},B),0,N]));for(const o of J.orders)o.pay=Math.max(3,Math.min(12,Math.round(4/Math.max(.05,r[o.id].order))))}}
  const r=await run([].concat(...J.orders.map(o=>cell(o.id,{id:o.id,pay:o.pay}).concat(cell(o.id+'g',{id:o.id,pay:o.pay},{gray:true})))));let bad=0;console.log('order     pays  kept   win    | unmarked: kept  win');
  for(const o of J.orders){const a=r[o.id],b=r[o.id+'g'];if(Math.abs(a.win-.5)>.05)bad++;console.log(o.id.padEnd(9),String(o.pay).padStart(3),(100*a.order).toFixed(0).padStart(5)+'%',(100*a.win).toFixed(1).padStart(6)+'%','|',(100*b.order).toFixed(0).padStart(14)+'%',(100*b.win).toFixed(1).padStart(6)+'%')}
  if(W){let s=fs.readFileSync(F,'utf8');for(const o of J.orders)s=s.replace(new RegExp('(\\{"id": "'+o.id+'",[^}]*"pay": )\\d+'),'$1'+o.pay);fs.writeFileSync(F,s)}console.log(N+' games per cell, '+bad+' far from even')})();
