// Rival styles: is every style as strong as the plain rival, and does another way of playing beat each one best?  node sim/styles.sim.js [games]
'use strict';
const {run}=require('./pool');const N=+process.argv[2]||300,S=['greedy','columns','careful','spoiler','colours'];
// ways a player can play on purpose (weights as in ai.js); 'plain' is the normal bot
const PLAN={plain:null,'block it':{alpha:1.5},'end early':{row:7,long:-.4,col:.6},'long racks':{long:.4},'many colours':{flex:2},'clean floor':{floor:1.7},columns:{col:2.6}};
module.exports={PLAN};if(require('worker_threads').isMainThread)(async()=>{const list=[];for(const a in PLAN)for(const b of S)list.push([a+'|'+b,{np:2,lv:['normal','normal'],slip:[.1,.1],style:['plan:'+a,b]},0,N]);const r=await run(list);
  console.log('I play \\ rival '+S.map(s=>s.padStart(9)).join(''));for(const a in PLAN)console.log(a.padEnd(14)+S.map(b=>(100*r[a+'|'+b].win).toFixed(0).padStart(8)+'%').join(''));
  console.log('best plan against '+S.map(b=>b+': '+Object.keys(PLAN).sort((x,y)=>r[y+'|'+b].win-r[x+'|'+b].win).slice(0,3).join(' or ')).join('; ')+'  ('+N+' games per cell)')})();
