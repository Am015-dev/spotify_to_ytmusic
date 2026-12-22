// computer against computer, split over the cores. Run: node sim-par.js [games=40] [sizeK=ready] [switches=w1,w2,w3] [fac=0,1]
// prints wins per side, rounds, broken invariants and stuck games; exits 1 on a broken or stuck game
const {fork}=require('child_process'),os=require('os');
const N=+process.argv[2]||40,size=process.argv[3]||'ready',sw=(process.argv[4]||'w1,w2,w3').split(',').filter(k=>k!=='-'),fac=(process.argv[5]||'0,1').split(',').map(Number);
if(process.env.SIMW){const [from,step]=process.env.SIMW.split('/').map(Number),r=require('./headless.js')();
  for(let g=from;g<N;g+=step){r(`newGame({fac:${JSON.stringify(fac)},players:[{human:false,lvl:'normal'},{human:false,lvl:'normal'}],sizeK:'${size}',ex:${JSON.stringify(Object.fromEntries(sw.map(k=>[k,true])))},seed:${1000+g}})`);
    let n=0,bad=[];try{while(!r('G.winner')&&n++<20000&&!bad.length){if(r("G.phase==='roundend'"))r('startRound()');r('aiStep()');if(n%7===0)bad=r('checkInvariants()')}}catch(e){bad=[e.message]}
    process.send({g,w:r('G.winner'),rounds:r('G.round'),bad:bad.slice(0,2).join('; ')})}
  process.exit(0)}
const W=Math.max(1,Math.min(os.cpus().length-1,N)),out=[];let live=W;
for(let i=0;i<W;i++)fork(__filename,process.argv.slice(2),{env:Object.assign({},process.env,{SIMW:i+'/'+W})}).on('message',m=>out.push(m)).on('exit',()=>{if(--live)return;
  const c=k=>out.filter(o=>o.w===k).length,R=out.map(o=>o.rounds).sort((a,b)=>a-b),bad=out.filter(o=>o.bad||!o.w);bad.forEach(o=>console.log(`FAIL seed ${1000+o.g}: ${o.bad||'no winner'}`));
  console.log(`games ${out.length}/${N} ${size} [${sw}] P1=${c('P1')} P2=${c('P2')} draw=${c('draw')} median rounds=${R[R.length>>1]} max=${R[R.length-1]} broken=${bad.length}`);process.exit(bad.length||out.length<N?1:0)});
