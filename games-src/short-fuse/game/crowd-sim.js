// Whole games of the big crowd job (72) by computer crews.   node crowd-sim.js games tables crew level [normal|hard|easy] [random]
// random: seat 0 of my table plays any legal move (the other people play as usual). Fails on an error, a broken rule of the board or a game without an end.
const {load}=require('./tools/load');const X=load(['data.js','engine.js','ai.js','facts.js','xjobs.js','crowd.js'],';globalThis.crStep=crStep;globalThis.crOn=crOn;globalThis.crBand=crBand');
const [,,N='20',T='3',NP='4',L='1',lv='normal',rand='']=process.argv;const C=X.ctx,b={},sc=[];let red=0,turns=0,max=0;const t0=Date.now();
for(let g=0;g<+N;g++){const seed=7000+g;X.setSeed(seed);X.ai.setAiSeed(seed);let r=seed;const rn=n=>{r=(r*48271)%2147483647;return r%n};
  X.newGame({mission:72,np:+NP,mode:rand?'solo':'ai',level:lv,seed,crowd:{tables:+T,level:+L}});let k=0;
  while(!X.G.over){if(++k>6000)throw new Error('no end, seed '+seed);const t1=Date.now();if(C.crStep()){max=Math.max(max,Date.now()-t1);continue}
    let s=X.ai.aiStep();if(!s&&rand&&X.sideToAct()===0){const m=X.validMoves(0).filter(m=>m.a!=='shift');s={seat:0,m:m[rn(m.length)]}}if(!s)throw new Error('stuck, seed '+seed);const q=X.performMove(s.m,s.seat);if(!q.success)throw new Error(q.error)}
  const cr=X.G.cr;for(let t=0;t<cr.n;t++){const v=C.crOn(t,()=>X.checkInvariants());if(v.length)throw new Error('seed '+seed+' table '+(t+1)+': '+v);if(C.crOn(t,()=>X.G.st.some(s=>s.w.some(x=>!x.cut))))throw new Error('wires left')}
  if(!Object.values(cr.fuse).every(f=>f.done))throw new Error('a fuse is left');const n=cr.red+cr.bang;sc.push(n);red+=cr.red;turns+=X.G.turn;const w=C.crBand(n)[1];b[w]=(b[w]||0)+1}
sc.sort((x,y)=>x-y);const pc=k=>Math.round(sc.filter(x=>x<=k).length/sc.length*100)+'%';
console.log(JSON.stringify({tables:+T,crew:+NP,level:+L,lv,rand:!!rand,games:sc.length,best0to4:pc(4),upTo15:pc(15),bands:b,median:sc[sc.length>>1],worst:sc[sc.length-1],redPerGame:+(red/sc.length).toFixed(2),myTurns:Math.round(turns/sc.length),slowestStepMs:max,sec:Math.round((Date.now()-t0)/1000)}));
