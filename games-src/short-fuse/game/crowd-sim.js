// Whole games of the big crowd job (72).   node crowd-sim.js games tables crew level [normal|hard|easy] [crew|careful|random] [first seed]
// crew: computers on every seat. careful: a person on seat 0 who plays what the lamp would say. random: a person on seat 0 who taps any legal move.
// Split into 4 processes. Fails on an error, a broken rule of the board or a game without an end.   FOLK='{"look":.2}' tries other habits of the crews.
const A=process.argv.slice(2),[N='20',T='3',NP='4',L='1',lv='normal',who='crew',from='7000']=A;
if(!process.env.PART){const P=Math.min(4,+N),t0=Date.now();
  Promise.all([...Array(P).keys()].map(i=>new Promise((ok,no)=>{const n=Math.floor((+N+i)/P);let o=0;for(let j=0;j<i;j++)o+=Math.floor((+N+j)/P);
    require('child_process').execFile(process.execPath,[__filename,n,T,NP,L,lv,who,+from+o],{env:Object.assign({},process.env,{PART:1})},(e,out)=>e?no(e):ok(JSON.parse(out)))}))).then(R=>{
    const g=R.flat(),n=g.length,sc=g.map(x=>x.n).sort((a,b)=>a-b),pc=k=>Math.round(sc.filter(x=>x<=k).length/n*100)+'%',av=k=>+(g.reduce((a,x)=>a+x[k],0)/n).toFixed(2);
    console.log(JSON.stringify({tables:+T,crew:+NP,level:+L,lv,who,games:n,best0to4:pc(4),upTo10:pc(10),upTo15:pc(15),median:sc[n>>1],worst:sc[n-1],reds:av('red'),wrongMe:av('me'),wrongMyTable:av('mt'),wrongOthers:av('ot'),myTurns:av('turns'),sec:Math.round((Date.now()-t0)/1000)}))}).catch(e=>{console.log('FAIL '+e.message);process.exit(1)})}
else{const {load}=require('./tools/load');const X=load(['data.js','engine.js','ai.js','facts.js','xjobs.js','crowd.js'],';Object.assign(globalThis,{crStep,crOn,CR_FOLK})');const C=X.ctx,out=[];Object.assign(C.CR_FOLK,JSON.parse(process.env.FOLK||'{}'));
for(let g=0;g<+N;g++){const seed=+from+g;X.setSeed(seed);X.ai.setAiSeed(seed);let r=seed;const rn=n=>{r=(r*48271)%2147483647;return r%n};
  X.newGame({mission:72,np:+NP,mode:who==='crew'?'ai':'solo',level:lv,seed,crowd:{tables:+T,level:+L}});let k=0,me=0;
  while(!X.G.over){if(++k>6000)throw new Error('no end, seed '+seed);
    if(who==='careful'){const K=X.knowledge(0),m=!K.legal&&K.off.length&&X.ai.decide(K);if(m){const q=X.performMove(m,0);if(!q.success)throw new Error(q.error);continue}}
    if(C.crStep())continue;let s=X.ai.aiStep();
    if(!s&&who!=='crew'&&X.sideToAct()===0){const m=X.validMoves(0);s={seat:0,m:who==='careful'?X.ai.aiMove(0):m[rn(m.length)]}}if(!s)throw new Error('stuck, seed '+seed);
    const mi=X.G.stats.miss,q=X.performMove(s.m,s.seat);if(!q.success)throw new Error(q.error);if(s.seat===0)me+=X.G.stats.miss-mi}
  const cr=X.G.cr;for(let t=0;t<cr.n;t++){const v=C.crOn(t,()=>X.checkInvariants());if(v.length)throw new Error('seed '+seed+' table '+(t+1)+': '+v);if(C.crOn(t,()=>X.G.st.some(s=>s.w.some(x=>!x.cut))))throw new Error('wires left')}
  if(!Object.values(cr.fuse).every(f=>f.done))throw new Error('a fuse is left');
  out.push({n:cr.red+cr.bang,red:cr.red,me,mt:X.G.stats.miss-me,ot:cr.others.reduce((a,o)=>a+o.stats.miss,0),turns:X.G.turn})}
console.log(JSON.stringify(out))}
