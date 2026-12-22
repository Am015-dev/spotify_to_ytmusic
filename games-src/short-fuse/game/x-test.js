// One test for every rule row of the extra boxes (coverage.json, x1...). Expectations come from ../EXPANSION-RULES.md, not from the code.
//   node x-test.js [box]
const {load}=require('./tools/load');const X=load(['data.js','engine.js','ai.js','facts.js','xjobs.js']);const E=X.E;
const B=(v,c)=>(v-1)*4+(c||0),RD=v=>47+v,YL=v=>58+v;const T=[];let BOX='';const R=(name,fn)=>T.push({n:BOX+'-'+(T.filter(t=>t.b===BOX).length+1),b:BOX,name,fn});
const J=x=>JSON.stringify(x);const exp=(a,b,w)=>{if(J(a)!==J(b))throw new Error((w||'')+' expected '+J(b)+', got '+J(a))};const yes=(c,w)=>{if(!c)throw new Error(w)};
const sl=si=>X.G.st[si].w,K=(si,id)=>sl(si).findIndex(x=>x.id===id),side=si=>X.G.st[si].side.map(t=>t.v);
function toAct(){let k=0;while(!X.G.over&&k++<400){if(!X.G.q&&X.G.step==='act'&&X.G.phase==='turn')return;const s=X.ai.aiStep();if(!s)return;X.performMove(s.m,s.seat)}}
function start(n,np,o){X.setSeed((o&&o.seed)||11);X.ai.setAiSeed(3);X.newGame(Object.assign({np,mission:n,mode:'ai',captain:0},o));return X.G}
function game(n,np,o){start(n,np,o);toAct();return X.G}
// put these wires on the stands (everything else in the box), full token supply, clean table; the job's own state stays
function rig(stands){const G=X.G,used=stands.flat();G.box=E.WIRES.map(w=>w.id).filter(i=>!used.includes(i)&&(i<70||G.ew));G.gone=[];G.pile=[];G.aside=[];
  G.st.forEach((s,i)=>{s.w=(stands[i]||[]).slice().sort((a,b)=>E.WIRES[a].s-E.WIRES[b].s||a-b).map(E.newSlot);s.side=[]});
  G.tokSup=E.clone(E.INFO_TOKENS);G.marks=[];G.tot={};for(const id of used){const v=E.cv(id);if(v!=='R')G.tot[v]=(G.tot[v]||0)+1}G.fin={};G.valid=[];G.ann=[];G.hist=[];G.over=null;for(const e of G.eq)e.st='locked'}
function act(seat){const G=X.G;Object.assign(G,{phase:'turn',q:null,ag:[],tfx:{},cur:seat,actor:seat,step:'act',over:null})}
const mv=(m,s)=>X.performMove(m,s==null?X.G.actor:s),must=(m,s)=>{const r=mv(m,s);if(!r.success)throw new Error('rejected '+J(m)+': '+r.error)},no=(m,s)=>{const r=mv(m,s);if(r.success)throw new Error('accepted '+J(m));return r.error};
const ans=f=>{const q=X.G.q;if(!q)throw new Error('no question');const i=q.opts.findIndex(f);if(i<0)throw new Error('option missing in '+J(q.opts.map(o=>o.l)));must({a:'q',i},q.who)};
function ready(id){const e=X.G.eq.find(x=>x.id===id);if(e)e.st='ready';else{X.G.eq.push({id,st:'ready',down:0,cover:null,perm:0});for(const k of ['eqOut','eqPool'])X.G[k]=X.G[k].filter(x=>x!==id)}}
const dual=(st,id,v,o)=>Object.assign({a:'dual',st,ks:[K(st,id)],v},o);
const col=c=>X.G.st.map(s=>s.w.filter(x=>E.WIRES[x.id].c===c).length);const sum=a=>a.reduce((x,y)=>x+y,0);
const clean=()=>exp(X.checkInvariants(),[],'invariants');
// ===== x1 =====
BOX='x1';
R('Job 67 deals 48 blue, no yellow and exactly two reds to each stand (8, or 10 with five), mixed in by sorting',()=>{for(const np of [2,3,4,5]){start(67,np);exp(col('r'),Array(np===5?5:4).fill(2),np+'p reds');exp([sum(col('b')),sum(col('y'))],[48,0]);clean()}});
R('No red markers on the track',()=>{start(67,4);exp([X.G.markers.red,X.G.markers.yel],[[],[]]);exp(X.G.markers.redN,8)});
R('Beside each stand lie the number tokens of the whole-number part of its two reds, taken from the supply',()=>{start(67,3);X.G.st.forEach((s,i)=>exp(side(i).slice().sort((a,b)=>a-b),s.w.filter(x=>E.WIRES[x.id].c==='r').map(x=>Math.floor(E.WIRES[x.id].s)),'stand '+i));for(const s of X.G.st)for(const t of s.side)exp(X.G.tokSup[t.v],1,'supply of '+t.v)});
R('The opening token comes from what is left in the supply',()=>{let seen=0;for(let s=1;s<40;s++){start(67,4,{seed:s});while(X.G.q&&X.G.q.kind==='infoStd'){const q=X.G.q;for(const o of q.opts){const v=E.cv(X.G.st.flatMap(z=>z.w).find(x=>x.u===o.d.u).id);yes(X.G.tokSup[v]>0,'offered '+v+' with none left')}if(Object.values(X.G.tokSup).includes(0))seen++;must({a:'q',i:0},q.who)}}yes(seen>0,'no run-out was met')});
R('No token of the value left after a miss: it is said out loud, nothing is taken from the supply',()=>{game(67,4);rig([[B(5),B(1)],[B(7),B(9)],[B(11)],[B(12)]]);X.G.tokSup[7]=0;act(0);must(dual(1,B(7),5));exp([sl(1)[0].tok.map(t=>[t.v,t.sp]),X.G.tokSup[7]],[[[7,1]],0]);yes(X.G.log.some(l=>/only said out loud/.test(l.t)),'not said')});
R('The same for the note card',()=>{game(67,4);rig([[B(5),B(1)],[B(7),B(9)],[B(11)],[B(12)]]);X.G.tokSup[5]=0;act(0);ready('eq4');must({a:'eq',id:'eq4',s:0,k:K(0,B(5))},0);exp(sl(0)[K(0,B(5))].tok.map(t=>[t.v,t.sp]),[[5,1]])});
R('The crew knows each red: number and stand',()=>{game(67,4);const k=X.knowledge(1);const m=k.stands.flatMap(s=>s.side.filter(t=>t.mean==='red'));exp(m.length,8)});
// ---------- runner ----------
const only=process.argv[2];let ok=0,bad=0;for(const t of T){if(only&&t.b!==only)continue;try{t.fn();ok++}catch(e){bad++;console.log('FAIL '+t.n+' '+t.name+': '+e.message)}}
console.log(`x-test: ${ok} pass, ${bad} fail`);if(process.argv.includes('--list'))T.forEach(t=>console.log(t.n,t.name));process.exit(bad?1:0);
