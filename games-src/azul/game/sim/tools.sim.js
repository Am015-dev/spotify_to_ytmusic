// Fair market: every tool against the same bot without it, same seeds. node sim/tools.sim.js [games]   (exit 1 if a tool moves the win rate by more than 5 points)
'use strict';
const {run}=require('./pool');const J=require('../../journey.json');const N=+process.argv[2]||1200;const pc=x=>(100*x).toFixed(1);
const SET={'even players':{np:2,lv:['normal','normal'],slip:[0,0]},'both slip':{np:2,lv:['normal','normal'],slip:[.3,.3]},'unmarked wall':{np:2,lv:['normal','normal'],slip:[0,0],ex:{gray:true}},'three players':{np:3,lv:Array(3).fill('normal'),slip:[0,0,0]}};
(async()=>{const only=process.argv[3];const list=[];for(const s in SET)for(const t of [null,...J.tools.map(t=>t.id)])if(!only||!t||only.split(',').includes(t))list.push([s+'|'+t,Object.assign({tool:[t]},SET[s]),0,N]);const r=await run(list);let bad=0;
  console.log('tool      '+Object.keys(SET).map(s=>s.padEnd(24)).join(''));for(const t of J.tools.map(t=>t.id)){if(only&&!only.split(',').includes(t))continue;let l=t.padEnd(10);for(const s in SET){const a=r[s+'|null'],b=r[s+'|'+t],d=100*(b.win-a.win);if(Math.abs(d)>5)bad++;l+=`${pc(a.win)} -> ${pc(b.win)} (${d>=0?'+':''}${d.toFixed(1)})`.padEnd(24)}console.log(l+' used '+pc(r[Object.keys(SET)[0]+'|'+t].used))}
  console.log(`${N} paired games per cell; ${bad} cells over 5 points`);process.exit(bad?1:0)})();
