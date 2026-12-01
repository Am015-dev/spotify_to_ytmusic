// Playtime model: each bot plays the WHOLE campaign headless (buys skills, replays for star gates) on a fake clock.
// node sim/playtime.js            -> all three bots in parallel worker threads, prints hours and speed-up
'use strict';
const {Worker,isMainThread,parentPort,workerData}=require('worker_threads');
const Q=require('../src/quest-core.js');Q.setTable(require('../../quest-levels.json'));
Q.TUNE.s2=+(process.env.QS2||Q.TUNE.s2);Q.TUNE.m3=+(process.env.QM3||Q.TUNE.m3);
const GATE=+(process.env.QGATE||Q.GATE); // tuning knob only; the game uses Q.GATE
const PRI=['slot4','slot5','slot6','sun','twinsun','masterwork','sunfire','master','steady2','deepfog','fog','iron','cool','ward2','ward','seal','oracle','eye2','grand','crown','purse3','purse2','steady','eye','distract','patience','purse'];
function shop(st){for(const id of PRI){const s=Q.SKI[id];if(!st.own[id]&&Q.tierOpen(st,s.tier)&&st.coins>=s.price)Q.buy(st,id)}
  st.equip=[];for(const id of PRI)if(st.own[id]&&Q.SKI[id].kind==='perm'&&st.equip.length<st.slots)st.equip.push(id)}
function campaign(bot,maxAreas){const {playMatch}=require('./harness');const st=Q.fresh();const T=Q.table().filter(R=>R.a<maxAreas);
  let sec=0,att=0,stuck=[],n=0;const per=[];const t0=Date.now();
  const play=(R)=>{shop(st);const d=Q.level(R);const f=Q.applyMods(d,Q.mods(st));const r=playMatch(d,bot,n++,Q.mods(st));sec+=r.sec;att++;Q.record(st,d,r,f);return r};
  for(const R of T){let k=0;const s0=sec;
    if(R.boss)for(let g=0;g<400&&Q.areaStars(st,R.a)<GATE;g++){const c=T.filter(x=>x.a===R.a&&!x.boss).sort((x,y)=>(st.stars[x.id]||0)-(st.stars[y.id]||0)||y.i-x.i)[0];play(c)}
    while(!st.stars[R.id]&&k<40){const r=play(R);k++;if(r.won&&R.boss&&!st.stars[R.id])break}
    if(!st.stars[R.id])stuck.push(R.id);per.push({id:R.id,tries:k,min:Math.round((sec-s0)/60)})}
  return {bot,hours:+(sec/3600).toFixed(1),attempts:att,stuck,coins:st.coins,owned:Object.keys(st.own).length,stars:Q.totalStars(st),wall:(Date.now()-t0)/1000,speedup:Math.round(sec/((Date.now()-t0)/1000)),per}}
if(isMainThread){const areas=+(process.argv[2]||8);const bots=(process.argv[3]||'novice,average,expert').split(',');const t0=Date.now();
  Promise.all(bots.map(b=>new Promise((ok,no)=>{const w=new Worker(__filename,{workerData:{b,areas}});w.on('message',ok);w.on('error',no)}))).then(rs=>{
    for(const r of rs){const byA=[];for(const p of r.per){const a=+p.id.split('-')[0]-1;byA[a]=(byA[a]||0)+p.min}
      console.log(`${r.bot.padEnd(8)} ${String(r.hours).padStart(5)} h  attempts ${r.attempts}  stars ${r.stars}  skills ${r.owned}  stuck ${r.stuck.join(',')||'none'}  speed-up x${r.speedup}  per-area h ${byA.map(m=>(m/60).toFixed(1)).join(' ')}`)}
    const sim=rs.reduce((s,r)=>s+r.hours*3600,0),wall=(Date.now()-t0)/1000;console.log(`total simulated ${(sim/3600).toFixed(1)} h in ${wall.toFixed(1)} s wall = x${Math.round(sim/wall)} real time`);
    require('fs').writeFileSync(__dirname+'/playtime-last.json',JSON.stringify(rs.map(r=>({bot:r.bot,hours:r.hours,attempts:r.attempts,stuck:r.stuck,per:r.per})),null,0))})}
else parentPort.postMessage(campaign(workerData.b,workerData.areas));
