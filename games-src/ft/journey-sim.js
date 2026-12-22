// The Journey measured: a sensible beginner (bot 'pbeg', test/jsim.js) plays every stage on the real engine, headless, seeded, on all cores.
//   node journey-sim.js [games=100] [stops|extras|all|1,6,14]  win rate on Easy, Medium, Hard, points of the beginner and the best rival on Medium; writes journey-sim.json
//   node journey-sim.js tune [games=100] [stops|extras|all]   finds how well the rivals must play for the wanted win rate and writes J_SKILL into src/journey.js
//   node journey-sim.js perks [games=200]                     what each thing from the camp that is not just coins does to the win rate (nobody should start ahead)
const {fork}=require('child_process'),os=require('os'),fs=require('fs'),J=require('./src/journey.js');
const WANT=[83,81,80,78,76,73,73,72,70,69,67,63,64,62,61,59,58,54,54,53,51,49,46,40];   // Medium, stop 1 to 24, in percent
const want=(st,lv)=>{const m=WANT[st.stop>=0?st.stop:J.jStopOf(st.id)]-(st.stop>=0?0:2);return lv==='easy'?Math.min(96,m+15):lv==='hard'?m-15:m};
// job: {id, plv, n, from, o:{level, skill, easy}, perks} -> {win, s3, me, rival, rounds, dec, t}
function child(){const {play}=require('./test/jsim.js');process.on('message',j=>{const st=J.J_STAGES[j.id-1],r={t:0,win:0,s3:0,me:0,rival:0,rounds:0,dec:0};
  for(let g=0;g<j.n;g++){const x=play(st,j.plv||'pbeg',1000+(j.from||0)+g,j.perks||[],j.o||{});if(!x)continue;r.t++;if(x.stars)r.win++;if(x.stars===3)r.s3++;r.me+=x.score;r.rival+=x.rival;r.rounds+=x.round;r.dec+=x.mine}
  for(const k in r)if(k!=='t'&&r.t)r[k]/=r.t;process.send(r)})}
let pool=null,queue=[];
function run(j){if(!pool)pool=Array.from({length:Math.max(1,os.cpus().length)},()=>{const p=fork(__filename,['--child']);p.on('message',r=>{const q=p.job;p.job=null;next(p);q(r)});return p});
  return new Promise(ok=>{queue.push([j,ok]);for(const p of pool)if(!p.job)next(p)})}
function next(p){const q=queue.shift();if(!q)return;p.job=q[1];p.send(q[0])}
function stop(){for(const p of pool||[])p.kill();pool=null}
const pick=w=>J.J_STAGES.filter(s=>/^\d/.test(w||'')?w.split(',').includes(String(s.id)):w==='all'||!w&&s.stop>=0||w==='stops'&&s.stop>=0||w==='extras'&&s.stop<0),pc=v=>String(Math.round(v*100)).padStart(3)+'%';
async function measure(N,which){const rows=await Promise.all(pick(which).map(async st=>{const R=await Promise.all(J.J_LEVELS.map(level=>run({id:st.id,n:N,o:{level}})));return {id:st.id,stop:st.stop+1,win:R.map(r=>+r.win.toFixed(3)),me:Math.round(R[1].me),rival:Math.round(R[1].rival),rounds:+R[1].rounds.toFixed(1),dec:Math.round(R[1].dec),s3:+R[1].s3.toFixed(2)}}));
  for(const r of rows)console.log(`${r.stop?'stop '+String(r.stop).padStart(2):'      -'} #${String(r.id).padEnd(3)} ${J.J_STAGES[r.id-1].np}p  easy ${pc(r.win[0])}  medium ${pc(r.win[1])}  hard ${pc(r.win[2])}   points ${r.me}, rival ${r.rival}, rounds ${r.rounds}, 3 stars ${pc(r.s3)}   ${J.jGoalText(J.J_STAGES[r.id-1])}`);
  const f=__dirname+'/journey-sim.json',old=fs.existsSync(f)?(JSON.parse(fs.readFileSync(f,'utf8')).rows||[]).filter(r=>Array.isArray(r.win)&&!rows.some(x=>x.id===r.id)):[];
  fs.writeFileSync(f,JSON.stringify({bot:'pbeg',rows:old.concat(rows.map(r=>Object.assign({n:N},r))).sort((a,b)=>a.id-b.id)})+'\n')}
// a curve through a few measured points, made to fall steadily; the skill where it crosses the wanted rate
async function tune(N,which){const S=pick(which),T=J.J_SKILL.map(r=>r.slice()),X=[0,12,25,40,60,80,100];await Promise.all(S.map(async st=>{
    const y=(await Promise.all(X.map(skill=>run({id:st.id,n:N,from:5000,o:{skill}})))).map(r=>r.win*100);for(let k=0;k<3;k++)for(let i=0;i<y.length-1;i++)if(y[i]<y[i+1])y[i]=y[i+1]=(y[i]+y[i+1])/2;
    J.J_LEVELS.forEach((lv,i)=>{const w=want(st,lv);let s=w>=y[0]?0:100;for(let k=0;k<X.length-1;k++)if(y[k]>=w&&w>y[k+1]){s=X[k]+(X[k+1]-X[k])*(y[k]-w)/(y[k]-y[k+1]);break}T[st.id-1][i]=Math.round(s)});
    console.log(st.id,'stop',st.stop+1,'curve',y.map(v=>Math.round(v)).join(' '),'->',T[st.id-1].join(' '))}));
  const f=__dirname+'/src/journey.js';fs.writeFileSync(f,fs.readFileSync(f,'utf8').replace(/^const J_SKILL=.*?\];(?= \/\/)/m,'const J_SKILL='+JSON.stringify(T)+';'))}
async function perks(N){for(const id of [57]){const b=await run({id,n:N,o:{level:'medium'}});console.log('stage',id,'without',pc(b.win));for(const [k,r] of await Promise.all(J.J_PERKS.filter(p=>p.w!==p.e.coins&&!p.e.rival).map(async p=>[p,await run({id,n:N,perks:[p.id],o:{level:'medium'}})])))console.log('  '+k.id.padEnd(9),pc(r.win),J.jPerkText(k))}}
if(process.argv[2]==='--child')child();
else if(require.main===module){const a=process.argv.slice(2),k=/^(tune|perks)$/.test(a[0])?a.shift():'',N=+a[0]||(k==='perks'?200:100),t0=Date.now();(k==='tune'?tune(N,a[1]):k==='perks'?perks(N):measure(N,a[1])).then(()=>{stop();console.log('seconds',Math.round((Date.now()-t0)/1000))})}
module.exports={run,stop,want};
