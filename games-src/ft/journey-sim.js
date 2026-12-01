// The Journey calibration + playtime MODEL (headless engine, seeded, parallel; no browser).
//   node journey-sim.js [games=12] [levels=pnov,pmed,hard] [stages=1-112]   -> per-stage win rates, writes journey-sim.json
//   node journey-sim.js model                                                -> hours from journey-sim.json (see JOURNEY.md)
const {fork}=require('child_process'),os=require('os'),fs=require('fs'),J=require('./src/journey.js');
// job: [stageId, botLevel, games, perks, stopOnFirstWin]
function child(){const {play}=require('./test/jsim.js');process.on('message',job=>{const out=[];for(const [id,lv,N,perks,stop] of job){const st=J.J_STAGES[id-1];let w=0,s3=0,rd=0,dec=0,t=0,first=0;
  for(let g=0;g<N;g++){const r=play(st,lv,1000+g,perks||[]);if(!r)continue;t++;if(r.stars){w++;if(!first)first=g+1}if(r.stars===3)s3++;rd+=r.round;dec+=r.mine;if(stop&&r.stars)break}
  out.push({id,lv,n:t,win:t?w/t:0,s3:t?s3/t:0,rounds:t?rd/t:0,dec:t?dec/t:0,first})}process.send(out);process.exit(0)})}
function runJobs(jobs){const W=Math.max(1,os.cpus().length),ch=Array.from({length:W},()=>[]);jobs.forEach((j,i)=>ch[i%W].push(j));
  return Promise.all(ch.filter(c=>c.length).map(c=>new Promise((res,rej)=>{const p=fork(__filename,['--child']);p.on('message',res);p.on('error',rej);p.send(c)}))).then(r=>r.flat())}
// ---------- the playtime model (human time per attempt is a model, not a measurement) ----------
const SEC_DEC={med:4,skill:3},SEC_RIVAL=.8,SEC_SETUP=25;   // seconds per own decision, per rival decision (animation), per attempt (map, card, result)
function model(d){const by={};for(const r of d.rows)(by[r.id]=by[r.id]||{})[r.lv]=r;let simSec=0;const res={};
  for(const [who,lv] of [['med','pmed'],['skill','hard']]){let min=0,coins=0;const per=[];
    for(const st of J.J_STAGES){const b=by[st.id]||{};let r=b[lv];if(who==='skill'&&b.pmed&&(!r||b.pmed.win>r.win))r=b.pmed;if(!r)continue;   // skilled = the better of the two strong bots
     const p=Math.max(r.win,.08);const att=1/p;   // geometric retries until 1 star
      const m=(r.dec*SEC_DEC[who]+r.dec*(st.np-1)*SEC_RIVAL+SEC_SETUP)/60;simSec+=m*60*r.n;
      const star3=who==='med'?.15:.4;const extra=star3*Math.min(4,1/Math.max(r.s3,.1));   // share of stages replayed for 3 stars
      min+=m*(att+extra);coins+=J.jReward(st,0,1)+(att-1)*2+(st.boss?60+40*st.region:0);per.push(m)}
    const need=J.J_PERKS.reduce((a,p)=>a+p.cost,0)*(who==='med'?.6:1);const avgM=per.reduce((a,b)=>a+b,0)/per.length;const rep=J.J_STAGES.reduce((a,st)=>a+J.jReward(st,1,1),0)/J.J_STAGES.length;
    const grind=Math.max(0,need-coins)/rep*avgM;res[who]={journeyH:min/60,grindH:grind/60,hours:(min+grind)/60,minPerAttempt:avgM,coins:Math.round(coins),perkCost:Math.round(need)}}
  res.simSecPerWallSec=Math.round(simSec/d.wall);return res}
if(process.argv[2]==='--child')child();
else if(require.main===module&&process.argv[2]==='model'){const d=JSON.parse(fs.readFileSync(__dirname+'/journey-sim.json','utf8'));console.log(JSON.stringify(model(d),null,1))}
else if(require.main===module){const N=+process.argv[2]||12,levels=(process.argv[3]||'pnov,pmed,hard').split(','),[a,b]=(process.argv[4]||'1-112').split('-').map(Number);
  const jobs=[];for(let id=a;id<=(b||a);id++)for(const lv of levels)jobs.push([id,lv,N,[],false]);const t0=Date.now();
  runJobs(jobs).then(all=>{all.sort((x,y)=>x.id-y.id||levels.indexOf(x.lv)-levels.indexOf(y.lv));const wall=(Date.now()-t0)/1000;
    for(const r of all)console.log(`${String(r.id).padStart(3)} ${J.J_STAGES[r.id-1].boss?'BOSS':'    '} ai${String(J.J_STAGES[r.id-1].ai).padEnd(2)} ${r.lv.padEnd(5)} win ${(100*r.win).toFixed(0).padStart(3)}%  3* ${(100*r.s3).toFixed(0).padStart(3)}%  rounds ${r.rounds.toFixed(1)}  dec ${r.dec.toFixed(0)}`);
    const d={N,wall,games:all.reduce((a,r)=>a+r.n,0),rows:all};fs.writeFileSync(__dirname+'/journey-sim.json',JSON.stringify(d));console.log('wall',wall.toFixed(1),'s');console.log(JSON.stringify(model(d)))})}
module.exports={runJobs,model};
