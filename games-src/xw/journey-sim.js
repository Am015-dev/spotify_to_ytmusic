// Win rate of every stop of the journey: node journey-sim.js [games=30] [stops=all | 1,5-8 | n3] [medium|easy|hard] [skill of the player's seat=normal]
// The computer flies the player's side at a fixed skill against the stop's rivals as campStart sets them up. Uses every core. Exit 1 on a stuck game or an error.
const cp=require('child_process'),os=require('os'),CH=require('./campaign.json').chapters;
const [N='30',SEL='all',LEVEL='medium',ME='normal']=process.argv.slice(2);
if(process.send){const run=require('./headless')();
  process.on('message',({i,g})=>{const c=CH[i],s=c.setup,r={i};try{
    run(`{const s=${JSON.stringify(s)},op=${JSON.stringify(c.opponent)};newGame({fac:s.fac,mission:s.mission,big:s.big,sizeK:s.sizeK,squads:s.squads,ex:s.ex,seed:${7001+g*131+i*17},players:[{human:false,lvl:'${ME}'},{human:false,lvl:journeyLvl(op.aiLevel,'${LEVEL}'),style:op.aiStyle}]})}`);
    let n=0;while(!run('G.winner')&&n++<6000)run('aiStep()');if(!run('G.winner'))throw Error('stuck in round '+run('G.round'));
    r.rounds=run('G.round');r.won=run('G.winner')==='P1'&&(!c.twist||run(`G.ships.some(s=>s.side===0&&s.pilot==='${c.twist.pilot}'&&s.alive)`))}catch(e){r.err=e.message}process.send(r)});return}
const want=SEL==='all'?CH.map((_,i)=>i):SEL.split(',').flatMap(x=>{const k=CH.findIndex(c=>c.id===x);if(k>=0)return [k];const [a,b]=x.split('-').map(Number);return Array.from({length:(b||a)-a+1},(_,j)=>a-1+j)});
const jobs=[];for(let g=0;g<+N;g++)for(const i of want)jobs.push({i,g});
const R=CH.map(()=>({w:0,n:0,r:[],e:[]}));let left=jobs.length;
const end=()=>{let bad=0;for(const i of want){const c=CH[i],q=R[i];q.r.sort((a,b)=>a-b);bad+=q.e.length;console.log(`${String(i+1).padStart(2)} ${c.id.padEnd(4)}${c.boss?'BOSS ':'     '}${c.title.padEnd(24)} ${c.opponent.aiLevel.padEnd(7)} win ${String(Math.round(100*q.w/(q.n||1))).padStart(3)} %  rounds ${q.r[q.r.length>>1]}  games ${q.n}${q.e.length?'  ERRORS '+q.e.length+' '+q.e[0]:''}`)}process.exit(bad?1:0)};
for(let k=0;k<Math.min(os.cpus().length,jobs.length);k++){const p=cp.fork(__filename,process.argv.slice(2),{execArgv:['--stack-size=6500']})/* without animation a long battle is one deep call */;const next=()=>{const j=jobs.shift();if(j)p.send(j);else p.disconnect()};
  p.on('message',r=>{const q=R[r.i];if(r.err)q.e.push(r.err);else{q.n++;q.w+=r.won?1:0;q.r.push(r.rounds)}next();if(!--left)end()});next()}
