// win rates per expansion box: side 0 plays at random against the Normal computer; and each faction with the box against the other without it.
// Run: node box-bench.js [games=24] [boxes=x4,x7,x8,x9,x10,x12,x13,x14,x16,x17,x18,x19,x21,x22,x23,x24,x25,x5,x6,x11,x15,x20]
const READYB=new Set(['x10','x14','x17','x19','x21','x22','x23','x20']);// boxes with ships of the third side
const {fork}=require('child_process'),os=require('os');const N=+process.argv[2]||24,BOX=(process.argv[3]||'x4,x7,x8,x9,x10,x12,x13,x14,x16,x17,x18,x19,x21,x22,x23,x24,x25,x5,x6,x11,x15,x20').split(',');
const JOBS=Array.from({length:N},(_,g)=>['none','with0',g]).concat(BOX.flatMap(b=>['random','with0','with1'].concat(READYB.has(b)?['out0','out1']:[]).flatMap(m=>Array.from({length:m==='random'?Math.min(N,12):N},(_,g)=>[b,m,g]))));// 'none' = nobody has a box: how good side 0 is by itself
if(process.env.BW){const [i,w]=process.env.BW.split('/').map(Number),r=require('./headless.js')();
  for(let j=i;j<JOBS.length;j+=w){const [b,m,g]=JOBS[j],W={w1:true,w2:true,w3:true},X=Object.assign({},W,{[b]:true});
    r(`{let z=${g*7919+3};const R=n=>{z=(z*1103515245+12345)>>>0;return (z>>>8)%n};const W=${JSON.stringify(W)},X=${JSON.stringify(X)};
      const F=${m==='out0'?'[2,0]':m==='out1'?'[2,1]':READYB.has(b)&&m==='random'?'[2,1]':'[0,1]'};var SQ=[randomSquad(F[0],100,${m==='with1'?'W':'X'},R),randomSquad(F[1],100,${m==='with0'||/out/.test(m)?'W':'X'},R)];newGame({fac:F,players:[{human:${m==='random'}},{human:false,lvl:'normal'}],squads:SQ,ex:X,seed:${3000+g}})}`);
    let n=0,z=g+5;const R=k=>{z=(z*1103515245+12345)>>>0;return (z>>>8)%k};
    let err='';try{while(!r('G.winner')&&n++<20000){if(r('sideToAct()')===0&&m==='random'){const l=r('validMoves(0).length');r(`performMove(validMoves(0)[${R(l)}],0)`)}else r('aiStep()')}}catch(e){err=e.message}
    if(err||!r('G.winner'))console.log(`FAIL ${b} ${m} game ${g}: ${err||'no winner'}, round ${r('G.round')}, ships ${r('JSON.stringify(alive().map(s=>[s.pilot,s.stress,s.ion,s.cloak||0]))')}`);
    process.send([b,m,r('G.winner')])}process.exit(0)}
const W=Math.max(1,os.cpus().length-1),T={};let live=W;
for(let i=0;i<W;i++)fork(__filename,process.argv.slice(2),{env:Object.assign({},process.env,{BW:i+'/'+W})}).on('message',([b,m,w])=>{const t=T[b+' '+m]=T[b+' '+m]||{n:0,P1:0,P2:0,draw:0};t.n++;t[w]=(t[w]||0)+1}).on('exit',()=>{if(--live)return;
  for(const k of Object.keys(T).sort()){const t=T[k],[b,m]=k.split(' '),mine=m==='with1'?t.P2:t.P1;console.log(`${b} ${m==='random'?'random player wins':/out/.test(m)?'outlaws against '+['the Compact','the Armada'][m[3]]+': wins':'side '+m[4]+' with the box, rival without: wins'} ${mine}/${t.n} (${Math.round(100*mine/t.n)} %)${t.draw?' draws '+t.draw:''}`)}});
