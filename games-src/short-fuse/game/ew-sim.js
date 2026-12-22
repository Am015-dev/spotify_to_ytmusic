// Computer crews with and without the end wires over every job that allows them: node ew-sim.js [seeds=1] [level=normal]
const {load}=require('./tools/load');const X=load(['data.js','engine.js','ai.js','facts.js','xjobs.js']);const seeds=+process.argv[2]||1,lv=process.argv[3]||'normal';
for(const ew of [0,1,2]){let g=0,w=0,err=0;const why={};for(let n=1;n<=66;n++)for(const np of [2,3,4,5]){if(!X.MISSIONS[n].pl.includes(np)||!X.ewOK(n))continue;for(let s=0;s<seeds;s++){X.setSeed(n*131+np*17+s);X.ai.setAiSeed(n+s);X.newGame({np,mission:n,mode:'ai',level:lv,ew});let k=0;
  while(!X.G.over&&k++<3000){const st=X.ai.aiStep();if(!st){err++;console.log('stall',n,np);break}const r=X.performMove(st.m,st.seat);if(!r.success){err++;console.log('rejected',n,np,r.error);break}const iv=k%7?[]:X.checkInvariants();if(iv.length){err++;console.log('invariant',n,np,iv[0]);break}}
  g++;if(X.G.over&&X.G.over.win)w++;else if(X.G.over){const y=X.G.over.why.replace(/^[A-Z]\w+('s)?/,'X');why[y]=(why[y]||0)+1}}}
 console.log(`end wires ${ew}: ${g} games, won ${w} (${Math.round(100*w/g)}%), errors ${err}`,JSON.stringify(why))}
