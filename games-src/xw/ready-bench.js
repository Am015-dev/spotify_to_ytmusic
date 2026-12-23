// The normal game with every finished wave on: the ready squadrons and random 100-point squadrons, Normal against Normal, and random play against Normal.
// node ready-bench.js [games=40] [rows that contain this]
const {fork}=require('child_process'),os=require('os'),N=+process.argv[2]||40;
const {READYS}=(()=>{const r=require('./headless.js')();return {READYS:r('READYS.map(l=>l.length)')}})();
const ROWS=[];for(const [a,b] of [[0,1],[0,2],[1,2]]){for(let i=0;i<READYS[a];i++){const j=i%READYS[b];ROWS.push({n:`${a}.${i} against ${b}.${j}`,f:[a,b],i,j})}ROWS.push({n:`${a} against ${b}, as offered`,f:[a,b],off:1});ROWS.push({n:`${a} against ${b}, all ships`,f:[a,b]});ROWS.push({n:`${a} at random against ${b}`,f:[a,b],rand:1})}
const L=ROWS.filter(r=>!process.argv[3]||r.n.includes(process.argv[3])),JOBS=L.flatMap((r,k)=>Array.from({length:N},(_,g)=>[k,g]));
if(process.env.BW){const [i,w]=process.env.BW.split('/').map(Number),r=require('./headless.js')();
  for(let j=i;j<JOBS.length;j+=w){const [k,g]=JOBS[j],R=L[k];let n=0,z=g+5;const rnd=m=>{z=(z*1103515245+12345)>>>0;return (z>>>8)%m};
    r(`{let z=${g*7919+3};const R=n=>{z=(z*1103515245+12345)>>>0;return (z>>>8)%n};const X=allEx(),F=${JSON.stringify(R.f)},S=${R.i==null?'F.map(f=>randomSquad(f,100,X,R))':`[READYS[F[0]][${R.i}],READYS[F[1]][${R.j}]].map(q=>q.sq.map(e=>({p:e.p,u:e.u.slice()})))`};newGame({fac:F,players:[{human:${!!R.rand}},{human:false,lvl:'normal'}],${R.off?"sizeK:'ready'":'squads:S'},ex:X,seed:${(3000+g)*(R.off?16:1)}})}`);
    let err='';try{while(!r('G.winner')&&n++<20000){if(R.rand&&r('sideToAct()')===0)r(`performMove(validMoves(0)[${rnd(r('validMoves(0).length'))}],0)`);else r('aiStep()')}if(!r('G.winner'))err='no winner';const b=r('checkInvariants()');if(b.length)err=b.join()}catch(e){err=e.message}
    process.send([k,r('G.winner'),r('G.round'),err&&'game '+g+': '+err])}process.exit(0)}
const W=os.cpus().length,T={};let live=W;for(let i=0;i<W;i++)fork(__filename,process.argv.slice(2),{env:Object.assign({},process.env,{BW:i+'/'+W})}).on('message',([k,w,r,e])=>{const t=T[k]=T[k]||{n:0,P1:0,P2:0,draw:0,r:0};t.n++;t[w]=(t[w]||0)+1;t.r+=r;if(e)console.log('FAIL '+L[k].n+' '+e)}).on('exit',c=>{if(c)console.log('FAIL worker');if(--live)return;
  L.forEach((R,k)=>{const t=T[k];console.log(`${R.n.padEnd(26)} first side wins ${t.P1}/${t.n}, second ${t.P2}${t.draw?', draws '+t.draw:''}, ${(t.r/t.n).toFixed(0)} rounds`)})});
