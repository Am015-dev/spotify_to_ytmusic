// Simulated games on all cores. play(o,seed): one game; every seat is a bot, seat 0 stands for the player.  run(list of [key,o,seeds from,to]) -> {key:{n,win,...}}
'use strict';
const {Worker,isMainThread,parentPort,workerData}=require('worker_threads'),os=require('os');
function play(o,seed){const e=require('./harness').eng();if(o.style&&String(o.style[0]).startsWith('plan:')&&!e.STYLE[o.style[0]])e.STYLE[o.style[0]]=require('./styles.sim.js').PLAN[o.style[0].slice(5)]||{};e.rng.s=(seed*2654435761)>>>0;e.setSeed((seed*7919)^0x51ab);
  e.newGame(Object.assign({},o,{seats:Array(o.np).fill('ai')}));const g=e.G;let n=0;while(!g.over&&n++<900){const r=e.performMove(e.aiMove());if(!r.success)throw new Error(r.error)}
  if(!g.over)throw new Error('endless game '+JSON.stringify(o));const p=g.pl[0],w=g.over.win.includes(0);
  return {win:w?1/g.over.win.length:0,score:p.score,riv:Math.max(...g.pl.slice(1).map(q=>q.score)),rounds:g.round,broke:p.tr.broke,moves:n,order:p.st.order>0?1:0,used:p.tu}}
if(!isMainThread&&workerData&&workerData.pool){parentPort.on('message',jobs=>{const out={};for(const [k,o,a,b] of jobs){const t=out[k]||(out[k]={n:0});for(let s=a;s<b;s++){const r=play(o,s);t.n++;for(const q in r)t[q]=(t[q]||0)+r[q]}}parentPort.postMessage(out)})}
async function run(list){const chunks=[];for(const [k,o,a,b] of list)for(let s=a;s<b;s+=50)chunks.push([k,o,s,Math.min(b,s+50)]);const tot={};const N=Math.max(1,Math.min(4,os.cpus().length));
  await Promise.all(Array.from({length:N},()=>new Promise((res,rej)=>{const w=new Worker(__filename,{workerData:{pool:1}});const next=()=>{const c=chunks.shift();if(!c){w.terminate();return res()}w.postMessage([c])};
    w.on('message',m=>{for(const k in m){const t=tot[k]||(tot[k]={});for(const q in m[k])t[q]=(t[q]||0)+m[k][q]}next()});w.on('error',rej);next()})));
  for(const k in tot)for(const q in tot[k])if(q!=='n')tot[k][q]/=tot[k].n;return tot}
module.exports={play,run};
