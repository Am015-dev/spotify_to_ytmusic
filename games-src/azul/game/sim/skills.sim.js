// Per-skill proof, no browser: each skill vs no skill on the level its lever matters most, same seeds both sides (paired).
// node sim/skills.sim.js [N]   -> table + sim/skills-last.json; exits 1 if any skill fails to help.
'use strict';
const {Worker,isMainThread,parentPort,workerData}=require('worker_threads');
const Q=require('../src/quest-core.js');Q.setTable(require('../../quest-levels.json'));
// lever -> level where the average bot is neither always winning nor always losing with that lever present
const AT={you:'2-20',slip:'1-25',rhead:'2-25',first:'2-12',hints:'4-12',glz:'5-12',col:'7-12',fog:'8-20',coin:'3-10',ease:'3-10'};
function lever(s){const k=Object.keys(s.eff);for(const x of ['fog','glz','col','rhead','first','you','slip','hints','ease','coin'])if(k.indexOf(x)>=0)return x}
function measure(id,N){const {playMatch}=require('./harness');const s=Q.SKI[id],lev=lever(s),R=Q.table()[Q.idx(AT[lev])],d=Q.level(R);
  const st=Q.fresh();if(s.kind==='perm')st.equip=[id];else st.armed=[id];st.own[id]=1;st.cons[id]=1;const m=Q.mods(st),f0=Q.applyMods(d),f1=Q.applyMods(d,m);
  const o={id,lev,level:R.id,n:N,w0:0,w1:0,s0:0,s1:0,c0:0,c1:0};
  for(let k=0;k<N;k++){const a=playMatch(d,'average',k),b=playMatch(d,'average',k,m);
    o.w0+=a.won;o.w1+=b.won;const sb=Q.result(d,mk(b),f1).stars,sa=a.stars;o.s0+=sa;o.s1+=sb;o.c0+=Q.coins(d,sa,0,f0);o.c1+=Q.coins(d,sb,0,f1)}
  return o;function mk(r){return {over:{win:r.won?[0]:[1]},pl:[{i:0,score:r.score},{i:1,score:r.score-r.margin}]}}}
if(isMainThread){const N=+(process.argv[2]||60);const ids=Q.SK.filter(s=>s.kind!=='slot').map(s=>s.id);const W=4,t0=Date.now();
  Promise.all([...Array(W)].map((_,w)=>new Promise((ok,no)=>{const x=new Worker(__filename,{workerData:{ids:ids.filter((_,i)=>i%W===w),N}});x.on('message',ok);x.on('error',no)}))).then(parts=>{
    const rs=parts.flat();let bad=[];for(const r of rs){const dw=(r.w1-r.w0)/r.n,ds=(r.s1-r.s0)/r.n,dc=(r.c1-r.c0)/Math.max(1,r.c0);
      const gain=r.lev==='coin'?dc:r.lev==='ease'?ds:dw;r.gain=+gain.toFixed(3);if(!(gain>0))bad.push(r.id);
      console.log(`${r.id.padEnd(11)} ${r.lev.padEnd(6)} @${r.level.padEnd(5)} win ${(r.w0/r.n*100).toFixed(0).padStart(3)}% -> ${(r.w1/r.n*100).toFixed(0).padStart(3)}%  stars ${(r.s0/r.n).toFixed(2)} -> ${(r.s1/r.n).toFixed(2)}  coins ${r.c1-r.c0>=0?'+':''}${(dc*100).toFixed(0)}%`)}
    console.log(`${rs.length} skills, ${rs.length*N*2} matches in ${((Date.now()-t0)/1000).toFixed(1)} s; no gain: ${bad.join(',')||'none'}`);
    require('fs').writeFileSync(__dirname+'/skills-last.json',JSON.stringify(rs.map(r=>({id:r.id,lever:r.lev,level:r.level,n:r.n,win0:r.w0,win1:r.w1,gain:r.gain}))));process.exit(bad.length?1:0)})}
else parentPort.postMessage(workerData.ids.map(id=>measure(id,workerData.N)));
