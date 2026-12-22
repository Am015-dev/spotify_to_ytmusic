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
// ===== x2 =====
BOX='x2';
const S=()=>X.G.ms.sheet;const SH=X.SHEETS;
// full tick state helper: tick these [row,col] boxes silently
const tk=(...b)=>b.forEach(([r,c])=>{S().t[r][c]=1});
const values=k=>{const n={};SH[k].cells.flat().forEach(v=>n[v]=(n[v]||0)+1);return n};
R('Job 68: 48 blue, 1 red, 4 yellow; 13 rows of two boxes, every blue number twice and two boxes for the yellow pairs',()=>{start(68,4);exp([sum(col('b')),sum(col('r')),sum(col('y'))],[48,1,4]);exp(SH.dialGrid.cells.map(r=>r.length),Array(13).fill(2));const n=values('dialGrid');for(const v of [1,2,3,4,5,6,7,8,9,10,11,12,'Y'])exp(n[v],2,'boxes of '+v)});
R('68: six rows burn a step, six turn it back, one does nothing',()=>{const f=SH.dialGrid.fx;exp([1,-1,0].map(x=>f.filter(y=>y===x).length),[6,6,1])});
const four=(n,o)=>{game(n,4,o);rig([[B(1),B(4),B(7)],[B(1,1),B(4,1),B(7,1)],[B(1,2),B(4,2),B(11)],[B(1,3),B(4,3),B(12)]]);act(0)};
R('68: a cut pair ticks one box of its number and the cutter chooses which',()=>{four(68);must(dual(1,B(1,1),1));const q=X.G.q;exp([q.kind,q.who,q.opts.length],['tickBox',0,2]);ans(o=>o.d.r===12);exp([S().t[12][1],S().t[0][0]],[1,0]);exp(X.G.over,null)});
R('68: all four of a number cut at once tick both boxes',()=>{game(68,4);rig([[B(1),B(1,1),B(1,2),B(1,3)],[B(4)],[B(5)],[B(6)]]);act(0);must({a:'solo',v:1});exp([S().t[0][0],S().t[12][1],X.G.q],[1,1,null])});
R('68: a full row acts at once: one row burns a step, another turns the fuse back',()=>{four(68);tk([0,0],[11,1],[1,1]);X.G.dial=3;must(dual(1,B(4,1),4));ans(o=>o.d.r===0);exp(X.G.dial,2,'burn');
  four(68);tk([1,1]);X.G.dial=3;must(dual(1,B(4,1),4));ans(o=>o.d.r===1);exp(X.G.dial,4,'back')});
R('68: the neutral row leaves the fuse',()=>{game(68,4);const r=SH.dialGrid.fx.indexOf(0);rig([[B(3),B(5)],[B(3,1),B(9)],[B(11)],[B(12)]]);act(0);tk([r,0]);const d=X.G.dial;must(dual(1,B(3,1),3));if(X.G.q)ans(o=>o.d.r===r);exp(X.G.dial,d)});
R('68: turned back past its start the bomb goes off; at the end too; the rewind card cannot pass the start',()=>{four(68);tk([1,1]);X.G.dial=S().start;ready('eq6');no({a:'eq',id:'eq6'},0);must(dual(1,B(4,1),4));ans(o=>o.d.r===1);yes(X.G.over&&!X.G.over.win&&/past its start/.test(X.G.over.why),'no loss');
  four(68);tk([0,0]);X.G.dial=1;must(dual(1,B(4,1),4));ans(o=>o.d.r===0);yes(X.G.over&&/burnt down/.test(X.G.over.why),'no loss at the end')});
R('Job 69: 1 red, 2 yellow; five rows of five, every blue pair twice and the yellow pair once',()=>{start(69,4);exp([sum(col('b')),sum(col('r')),sum(col('y'))],[48,1,2]);exp(SH.leftRight.cells.map(r=>r.length),[5,5,5,5,5]);const n=values('leftRight');for(let v=1;v<=12;v++)exp(n[v],2,'boxes of '+v);exp(n.Y,1)});
R('69: only the first open box of a row may be cut, rows in any order',()=>{game(69,4);const first=SH.leftRight.cells.map(r=>r[0]);rig([[B(4),B(9),B(1)],[B(4,1),B(9,1),B(1,1)],[B(2)],[B(3)]]);act(0);must(dual(1,B(4,1),4));act(0);must(dual(1,B(9,1),9));
  game(69,4);rig([[B(2),B(9),B(1)],[B(2,1),B(9,1),B(1,1)],[B(5)],[B(3)]]);act(0);no(dual(1,B(9,1),9));no(dual(1,B(2,1),2));yes(!first.includes(9)&&!first.includes(2),'test data')});
R('69: all four at once tick both boxes when at least one is first in a row; none first: not allowed',()=>{game(69,4);rig([[B(4),B(4,1),B(4,2),B(4,3),B(2),B(2,1),B(2,2),B(2,3)],[B(5)],[B(6)],[B(3)]]);act(0);no({a:'solo',v:2});must({a:'solo',v:4});exp([S().t[0][0],S().t[4][2]],[1,1])});
R('69: a later first box skips one ticked early; a full row opens one cup, one is open from the start',()=>{game(69,4);exp(S().cups,1);rig([[B(6),B(6,2)],[B(6,1),B(6,3)],[B(2)],[B(3)]]);sl(0)[K(0,B(6,2))].cut=1;sl(1)[K(1,B(6,3))].cut=1;act(0);tk([0,0],[0,1],[0,2],[0,3],[2,0]);must(dual(1,B(6,1),6));exp([S().t[0],S().cups],[[1,1,1,1,1],2]);yes(SH.leftRight.cells.length+1===6,'six cups in all')});
R('69/70: on your turn a ready cup passes and names the next player',()=>{game(69,4);rig([[B(4)],[B(4,1)],[B(1)],[B(3)]]);act(0);no({a:'cup',next:0});must({a:'cup',next:2});exp([X.G.actor,S().cups,S().used],[2,0,1]);act(0);no({a:'cup',next:1})});
R('69/70: no legal cut and no cup: the fuse burns a step; with a cup you may use it instead',()=>{for(const cups of [0,1]){game(69,4);rig([[B(2),B(5)],[B(4),B(12)],[B(1)],[B(4,1)]]);S().cups=cups;const d=X.G.dial;act(3);X.G.pos=[0,1,2,3];must(dual(1,B(4),4));if(X.G.q&&X.G.q.kind==='tickBox')ans(()=>true);
  if(cups){exp([X.G.q.kind,X.G.q.who],['cupOrBurn',0]);ans(o=>o.d.next===2);exp([X.G.dial,X.G.actor],[d,2])}else{exp(X.G.dial,d-1);exp(X.G.actor,1)}}});
R('Job 70: 1 red, 4 yellow; 13 pairs around a start, every blue number twice, 4 cups and 3 extra links',()=>{start(70,4);exp([sum(col('b')),sum(col('r')),sum(col('y'))],[48,1,4]);const D=SH.linkMap;exp([D.cells.length,D.cup.length,D.bonus.length],[13,4,3]);const n=values('linkMap');for(const v of [1,2,3,4,5,6,7,8,9,10,11,12,'Y'])exp(n[v],2,'boxes of '+v)});
R('70: after the opening tokens the first player and the next two each draw one link',()=>{for(const np of [2,3,5]){start(70,np,{captain:1});const who=[];let k=0;while(X.G.phase!=='turn'&&k++<40){const q=X.G.q;if(q.kind==='drawLink')who.push(q.who);else exp(who.length,0,'links come after the tokens');must({a:'q',i:0},q.who)}exp(who,[1,2%np,3%np],np+' players');exp(sum(S().link),3)}});
const seven=()=>{game(70,4);S().link=Array(13).fill(0);S().t=S().t.map(()=>[0,0]);S().cups=0;rig([[B(1),B(6),B(3)],[B(1,1),B(6,1),B(3,1)],[B(12)],[B(10)]]);act(0)};
R('70: only numbers in a linked pair may be cut, in any order',()=>{seven();S().link[0]=1;no(dual(1,B(3,1),3));must(dual(1,B(6,1),6));exp(S().t[0],[0,1]);act(0);must(dual(1,B(1,1),1));exp(S().t[0],[1,1])});
R('70: a full pair gives its cutter one more link, a bonus one extra, a cup becomes ready',()=>{seven();S().link[0]=1;tk([0,1]);must(dual(1,B(1,1),1));exp([X.G.q.kind,X.G.q.who],['drawLink',0]);ans(()=>true);exp(sum(S().link),2);yes(!X.G.q||X.G.q.kind!=='drawLink','a second link');
  seven();const b=SH.linkMap.bonus.find(r=>SH.linkMap.cells[r].includes(3));S().link[b]=1;tk([b,1-SH.linkMap.cells[b].indexOf(3)]);must(dual(1,B(3,1),3));ans(()=>true);exp(X.G.q.kind,'drawLink','extra link');ans(()=>true);exp(sum(S().link),3);
  seven();const c=SH.linkMap.cup.find(r=>SH.linkMap.cells[r].includes(6));S().link[c]=1;tk([c,1-SH.linkMap.cells[c].indexOf(6)]);must(dual(1,B(6,1),6));exp(S().cups,1)});
R('70: all four at once need both boxes linked',()=>{game(70,4);S().link=Array(13).fill(0);S().link[0]=1;rig([[B(6),B(6,1),B(6,2),B(6,3)],[B(1)],[B(12)],[B(10)]]);act(0);no({a:'solo',v:6});S().link[1]=1;must({a:'solo',v:6});exp([S().t[0][1],S().t[1][0]],[1,1])});
// ===== x3 =====
BOX='x3';
const at=()=>X.G.ms.heart.at;const pair=(w,h)=>{game(71,2);rig(w);at().splice(0,2,...h);act(0)};
R('Job 71 is for exactly two players, two stands each',()=>{exp(X.MISSIONS[71].pl,[2]);for(const np of [3,4,5]){let threw=0;try{start(71,np)}catch(e){threw=1}exp(threw,1,np+' players')}start(71,2);exp(X.G.st.map(s=>s.pos).sort(),[0,0,1,1])});
R('48 blue, 1 red, 4 yellow: one yellow on every stand',()=>{for(let s=1;s<9;s++){start(71,2,{seed:s});exp([sum(col('b')),sum(col('r')),col('y')],[48,1,[1,1,1,1]]);clean()}});
R('Each player puts a heart beside one of their own two stands before the first turn',()=>{start(71,2);for(const w of [0,1]){const q=X.G.q;exp([q.kind,q.who],['heartPlace',w]);exp(q.opts.map(o=>X.G.st[o.d.si].pos),[w,w]);must({a:'q',i:1},w)}exp(at(),[1,3])});
R('Gear: one random card, or for a couple the digits of the years together',()=>{const eq=y=>{start(71,2,y?{years:y}:{});return X.G.eq.map(e=>e.id)};exp(eq(0).length,1);yes(new Set([1,2,3,4,5,6].map(s=>{start(71,2,{seed:s});return X.G.eq[0].id})).size>1,'always the same card');exp(eq(5),['eq5']);exp(eq(12),['eq1','eq2']);clean()});
R('A zero or the same digit twice: the second card is a free choice',()=>{for(const y of [10,33]){start(71,2,{years:y});exp(X.G.eq.map(e=>e.id),['eq'+(y===10?1:3)]);exp([X.G.q.kind,X.G.q.who],['heartGear',0]);const o=X.G.q.opts.map(x=>x.d.id);yes(!o.includes(X.G.eq[0].id)&&o.length===11,'choices '+o);ans(x=>x.d.id==='eq6');exp(X.G.eq.map(e=>e.id)[1],'eq6');clean()}});
R('You may only point at the partner stand with the heart; your own wire may come from either of your stands',()=>{pair([[B(4)],[B(7)],[B(4,1),B(7,1)],[B(4,2),B(7,2)]],[0,3]);no(dual(2,B(4,1),4));no(dual(2,B(7,1),7));must(dual(3,B(7,2),7));exp(sl(1)[0].cut,1);pair([[B(4)],[B(7)],[B(4,1),B(7,1)],[B(4,2),B(7,2)]],[0,3]);must(dual(3,B(4,2),4));exp(sl(0)[0].cut,1)});
R('Probes obey the heart as well',()=>{pair([[B(4)],[B(7)],[B(4,1),B(7,1)],[B(4,2),B(7,2)]],[0,3]);X.G.seats[0].ch='ch_captain';X.G.seats[0].chUsed=0;no({a:'dual',st:2,ks:[0,1],v:4,tool:'dd'});must({a:'dual',st:3,ks:[0,1],v:4,tool:'dd'})});
R('At the end of your turn you may move your own heart to your other stand, or leave it',()=>{for(const mv of [0,1]){pair([[B(4),B(5)],[B(7)],[B(4,1),B(7,1)],[B(5,1),B(7,2)]],[0,2]);must(dual(2,B(4,1),4));exp([X.G.q.kind,X.G.q.who],['heartMove',0]);must({a:'q',i:mv},0);exp(at(),[mv,2])}});
// ---------- runner ----------
const only=process.argv[2];let ok=0,bad=0;for(const t of T){if(only&&t.b!==only)continue;try{t.fn();ok++}catch(e){bad++;console.log('FAIL '+t.n+' '+t.name+': '+e.message)}}
console.log(`x-test: ${ok} pass, ${bad} fail`);if(process.argv.includes('--list'))T.forEach(t=>console.log(t.n,t.name));process.exit(bad?1:0);
