// The seven places where the game differed from the printed cards (content/differences.md), one test each.
// usage: node printed-test.js
const {load}=require('./tools/load');
const X=load(['data.js','engine.js','ai.js']);const E=X.E;
const B=(v,c)=>(v-1)*4+(c||0);let fail=0,n=0;
function T(name,fn){n++;try{fn();console.log('PASS',name)}catch(e){fail++;console.log('FAIL',name,'-',e.message.split('\n')[0])}}
const ok=(c,m)=>{if(!c)throw new Error(m||'assertion failed')},eq=(a,b,m)=>ok(JSON.stringify(a)===JSON.stringify(b),(m||'')+' expected '+JSON.stringify(b)+' got '+JSON.stringify(a));
function game(j,np){X.setSeed(11);X.ai.setAiSeed(3);X.newGame({np,mission:j,mode:'ai',captain:0});let k=0;while(!X.G.over&&k++<400&&(X.G.q||X.G.step!=='act')){const s=X.ai.aiStep();if(!s)break;X.performMove(s.m,s.seat)}return X.G}
function rig(stands){const G=X.G;G.st.forEach((s,i)=>{s.w=(stands[i]||[]).map(id=>E.newSlot(id)).sort((a,b)=>E.WIRES[a.id].s-E.WIRES[b.id].s);s.side=[]});G.tot={};for(const id of stands.flat()){const v=E.cv(id);if(v!=='R')G.tot[v]=(G.tot[v]||0)+1}G.fin={};G.over=null}
function act(seat){const G=X.G;G.phase='turn';G.q=null;G.ag=[];G.tfx={};G.cur=seat;G.actor=seat;G.step='act'}
const must=(m,s)=>{const r=X.performMove(m,s==null?X.G.actor:s);ok(r.success,'rejected: '+r.error)};

T('40 count and even/odd tokens alternate by seat from the foreman',()=>{for(const np of [3,4,5]){game(40,np);const seen=new Set();for(const s of X.G.st)for(const x of s.w)for(const t of x.tok){const seat=E.ownerOf(s.i);eq(t.t,seat%2?'p':'c','seat '+seat);seen.add(t.t)}eq(seen.size,2)}
  game(40,2);const t=X.G.st.flatMap(s=>s.w.flatMap(x=>x.tok.map(q=>[E.ownerOf(s.i),q.t])));eq(t,[[1,'p']],'two players')});
T('3 swaps out equipment 11 and 12',()=>eq(X.MISSIONS[3].eq.ex,['eq11','eq12']));
T('65 a face-down number card may be given',()=>{game(65,4);rig([[B(1),B(2)],[B(3)],[B(4)],[B(5)]]);const c=[[1,9],[3],[4],[5]];X.G.seats.forEach((s,i)=>s.cards=c[i].slice());X.G.fin={9:1};act(0);must({a:'dual',st:1,ks:[0],v:1});
  ok(X.G.q&&X.G.q.kind==='potato','no hand-over question');ok(X.G.q.opts.some(o=>o.d.v===9),'card 9 not offered')});
T('59 a stuck player turns the robot, burns a step and still plays',()=>{game(59,4);rig([[B(2),B(10)],[B(2,1)],[B(3)],[B(4)]]);X.G.ms.rl={line:[2,1,3,4,5,6,7,8,9,11,12,10],at:6,dir:1,v:null};X.G.fin={10:1};
  act(0);X.G.step='start';const d=X.G.dial;E.AG.ruleStart({k:'robotLine'});eq(X.G.dial,d-1,'fuse');eq(X.G.ms.rl.dir,-1,'facing');ok(X.G.q&&X.G.q.kind==='robotGo','no choice offered');ok(!X.G.tfx.skipped,'skipped')});
T('53 the robot explodes only past space 12',()=>{game(53,4);rig([[B(9),B(1)],[B(4),B(10)],[B(9,1)],[B(12)]]);act(0);X.G.ms.rf.at=11;must({a:'dual',st:2,ks:[0],v:9});eq(X.G.ms.rf.at,12);ok(!X.G.over,'blew at 12');act(0);X.G.ms.rf.at=12;must({a:'dual',st:1,ks:[0],v:1});ok(X.G.over&&!X.G.over.win,'no boom past 12')});
T('47 a pass burns a step and the passer discards 2 number cards',()=>{game(47,4);act(1);const d=X.G.dial;must({a:'pass',pass:1},1);eq(X.G.dial,d-1);for(let i=0;i<2;i++){ok(X.G.q&&X.G.q.kind==='mathDrop'&&X.G.q.who===1,'no discard question');must({a:'q',i:0},1)}eq(X.G.ms.mt.up,[3,4,5,6,7,8,9,10,11,12])});
T('12 the two extra equipment cards get number cards',()=>{game(12,4);rig([[B(1),B(1,1)],[B(3)],[B(4)],[B(5)]]);X.G.eq=[{id:'eqY',st:'locked',down:0,cover:null,perm:0}];X.G.eqPool=['eq2','eq6'];X.G.ms.coverDeck=[7,8];X.ctx.unlockEq(X.G.eq[0]);E.flow();eq(X.G.eq.slice(1).map(e=>e.cover),[7,8])});
console.log(`\nprinted-test: ${n-fail} passed, ${fail} failed`);process.exit(fail?1:0);
