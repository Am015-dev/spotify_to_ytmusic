// Win rates of the journey: every stop played by a sensible beginner (seat 0) with the normal computer crew.
// The beginner: cuts solo when sure, else takes the best odds the notes on the wires show (facts.js), with NZ random cuts (default 8 %).
// node journey-sim.js [seeds=100] [easy|medium|hard|all] [stopId...]     every stop of ../campaign.json with that journey level
// AI=1: seat 0 is the computer's normal player with the same random cuts (for jobs whose special rule facts.js does not know)
// node journey-sim.js [seeds] probe j11:3:1:0 ...                         job:players:extra opening tokens:fuse change
const {load}=require('./tools/load'),A=process.argv.slice(2),seeds=+A[0]||100,mode=A[1]||'all',only=A.slice(2),NZ=+(process.env.NZ||.08);
const X=load(['data.js','engine.js','ai.js','facts.js']),F=X.ctx;
const BYAI=[18,50];   // facts.js knows nothing of the searchlight's question or of tags beside the stand, a person sees both: here seat 0 is the computer's normal player, with the same random cuts
function careful(){const K=X.knowledge(0);if(!K||!K.legal)return null;const L=K.legal;
  for(const m of L.solo||[])if(!X.legal(m,0))return m;
  const odds=(st,k,v)=>{const r=F.factRead(K,st,k),sum=r.vals.reduce((a,c)=>a+(r.w[c]||0),0);return sum?{p:(r.w[v]||0)/sum,red:r.vals.includes(14)?(r.w[14]||0)/sum:0}:{p:0,red:0}};
  let best=null,bs=-9;for(const m of L.plain||[]){if(X.legal(m,0))continue;const o=odds(m.st,m.ks[0],m.v),s=o.p-3*o.red;if(s>bs){bs=s;best=m}}
  if(best&&bs>=.6)return best;
  if(L.tools&&L.tools.dd){const vs=[...new Set((L.plain||[]).map(m=>m.v))];let pb=null,ps=bs;
    for(const s of K.stands){if(s.mine)continue;const ok=s.slots.map((x,k)=>k).filter(k=>{const x=s.slots[k];return !x.cut&&!x.x&&!x.flip&&!F.factRead(K,s.i,k).vals.includes(14)});
      for(let a=0;a<ok.length;a++)for(let b=a+1;b<ok.length;b++)for(const v of vs){const sc=1-(1-odds(s.i,ok[a],v).p)*(1-odds(s.i,ok[b],v).p);if(sc>ps){const m={a:'dual',st:s.i,ks:[ok[a],ok[b]],v,tool:'dd'};if(!X.legal(m,0)){pb=m;ps=sc}}}}
    if(pb)return pb}
  return best}
function play(s,twist,g){const np=s.players,seed=977*s.mission+g*7919;X.setSeed(seed);X.ai.setAiSeed(seed^0x5bd1);
  const lv=Array.from({length:np},(_,i)=>i?s.level||'normal':'normal');
  X.newGame({np,mission:s.mission,mode:'ai',level:'normal',lv,twist,clues:s.clues||0,fuse:s.fuse||0,notYou:s.notYou,captain:s.captain!=null?s.captain:g%np});
  let k=0,a=seed>>>0;const rnd=()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,a|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
  while(!X.G.over&&k++<4000){const seat=X.sideToAct();let st=null;
    if(seat===0&&!X.G.q&&X.G.step==='act'&&X.G.actor===0){let m=null;if(rnd()<NZ){const mv=X.validMoves(0).filter(m=>m.a==='dual'&&!m.tool);if(mv.length)m=mv[Math.floor(rnd()*mv.length)]}
      if(!process.env.AI&&!BYAI.includes(s.mission))m=m||careful();if(m&&!X.legal(m,0))st={m,seat:0}}
    if(!st)st=X.ai.aiStep();if(!st)break;if(!X.performMove(st.m,st.seat).success)break}
  const G=X.G;return {w:G.over&&G.over.win?1:0,t:G.turn,stuck:G.over?0:1}}
function row(name,s,tw){let w=0,t=0,q=0;for(let g=0;g<seeds;g++){const r=play(s,tw,g);w+=r.w;t+=r.t;q+=r.stuck}return `${name} job ${s.mission} ${s.players}p clues ${s.clues||0} fuse ${s.fuse||0}  win ${Math.round(100*w/seeds)}  turns ${(t/seeds).toFixed(0)}${q?'  STUCK '+q:''}`}
if(mode==='probe')for(const p of only){const [j,np,c,f]=p.slice(1).split(':').map(Number);try{console.log(row(p,{mission:j,players:np,clues:c||0,fuse:f||0},null))}catch(e){console.log(p,'ERR',e.message)}}
else{const J=require('../campaign.json'),{levelSetup}=require('./journey.js');
  for(const c of J.chapters){if(only.length&&!only.includes(c.id))continue;const out=[];
    for(const l of mode==='all'?['easy','medium','hard']:[mode]){const d=JSON.parse(JSON.stringify(c));if(process.env.EASE)d.easy=true;levelSetup(d,l);out.push(l+' '+row('',d.setup,d.twist).match(/win.*/)[0])}
    console.log(c.id.padEnd(5),'job',c.setup.mission,c.setup.players+'p',c.boss?'BOSS':'','|',out.join(' | '))}}
