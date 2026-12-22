// The journey's difficulty: win rate of a sensible player (the plain normal bot, without any tool) at every stop and level.
// node sim/stops.sim.js [games] [tune]   tune (tune3: only Hard) first finds the rivals' skill (0 to 100) that gives the wanted rate, and writes it to journey.json
'use strict';
const fs=require('fs'),{run}=require('./pool'),C=require('../src/journey-core.js');const F=__dirname+'/../../journey.json';const J=JSON.parse(fs.readFileSync(F,'utf8'));C.init(J);const N=+process.argv[2]||300,T=/^tune/.test(process.argv[3]||''),ONLY=+(process.argv[3]||'').slice(4)||0;
// wanted: easier at the start of the journey, a dip at each boss, and 3 or 4 players a little lower
const want=(i,l)=>{const s=J.stops[i];return [92,72,54][l]-[17,20,20][l]*i/23-(s.boss?4:0)-(s.rivals.length-1)*4};
const ME={lv:'normal',slip:.12};   // a human slips now and then
function opt(i,sk){const o=C.setup(i,'easy',null);const k=s=>C.skill(s);const n=o.np-1,r=k(sk);o.lv=[ME.lv].concat(Array(n).fill(r.lv));o.slip=[ME.slip].concat(Array(n).fill(r.slip));o.K=[null].concat(Array(n).fill(r.K||null));o.roll=[null].concat(Array(n).fill(r.roll||null));
  if(J.stops[i].orders)o.order=o.lv.map((_,k)=>{const q=J.orders[(i*7+k*5)%J.orders.length];return {id:q.id,pay:q.pay}});return o}
(async()=>{const all=[];for(let i=0;i<24;i++)for(let l=0;l<3;l++)all.push([i,l]);
  if(T){const GRID=ONLY?[45,58,66,76,88,100]:[0,17,33,46,60,72,86,100],NG=160,r=await run([].concat(...J.stops.map((_,i)=>GRID.map(g=>[i+'@'+g,opt(i,g),5000,5000+NG]))));
    J.stops.forEach((s,i)=>{let y=GRID.map(g=>100*r[i+'@'+g].win);for(let k=0;k<3;k++)y=y.map((v,j)=>j&&j<y.length-1?(y[j-1]+2*v+y[j+1])/4:v);for(let j=1;j<y.length;j++)y[j]=Math.min(y[j],y[j-1]);
      s.skill=[0,1,2].map(l=>{if(ONLY&&l<ONLY-1)return s.skill[l];const w=want(i,l);let j=y.findIndex(v=>v<=w);if(j<0)return 100;if(!j)return 0;return Math.round(GRID[j-1]+(GRID[j]-GRID[j-1])*(y[j-1]-w)/Math.max(.1,y[j-1]-y[j]))})});
    let t=fs.readFileSync(F,'utf8');J.stops.forEach(s=>{const a=t.indexOf('{"name": "'+s.name+'"'),b=t.indexOf('"rivals"',a);let c=t.slice(a,b).replace(/"skill": \[[^\]]*\], /,'');t=t.slice(0,a)+c+'"skill": '+JSON.stringify(s.skill)+', '+t.slice(b)});JSON.parse(t);fs.writeFileSync(F,t)}
  const r=await run(all.map(([i,l])=>[i+'/'+l,opt(i,J.stops[i].skill[l]),0,N]));console.log('stop                        skill          Easy  Medium  Hard   rounds  broken');
  J.stops.forEach((s,i)=>{const q=l=>r[i+'/'+l];if(i%6===0)console.log('- '+J.places[i/6].name);console.log(`${String(i+1).padStart(2)} ${s.name.padEnd(24)}${s.boss?'*':' '}${s.skill.join(' ').padEnd(13)}${[0,1,2].map(l=>(100*q(l).win).toFixed(0).padStart(5)+'%').join('  ')}   ${q(1).rounds.toFixed(1)}    ${q(1).broke.toFixed(1)}`)});
  for(let l=0;l<3;l++){console.log(C.LEVELS[l]+': by place '+[0,1,2,3].map(p=>(100*[0,1,2,3,4,5].reduce((a,k)=>a+r[(p*6+k)+'/'+l].win,0)/6).toFixed(0)+'%').join(' > '))}
  console.log('tiles broken on the whole way (Medium): '+J.stops.reduce((a,s,i)=>a+r[i+'/1'].broke,0).toFixed(0)+'; '+N+' games per cell')})();
