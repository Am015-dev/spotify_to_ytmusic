// small7-test.js: the schoolhouse box (switch sc): the teacher, the start tiles, and random whole games.
// Run: node games-src/carc/small7-test.js  -> FAIL lines, then "N passed, M failed"; exit 1 on failure
const fs=require('fs'),vm=require('vm');const D=(process.env.RV_SRC||__dirname+'/game/src')+'/';
const src=['data.js','exp-data.js','geo.js','engine.js','engine-exp.js','engine-exp2.js','engine-exp3.js','ai.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n')+';globalThis.__X={get G(){return G},set G(v){G=v},newGame,setSeed,performMove,validMoves,checkInvariants,UI,sideToAct,find,figsIn,finalScores,place,TT,TSEG,SIDESEG,startTurn,figMoves,key,P,holes,finish,canBridge,isLegal,drawTurn,completeNow,endTurn,legalPlacements,majority,featPoints,fixSave,hillTake,BR0,SIDESEG2,unkey,isFol,DX,DY,escOpen,doEsc,doBack,fieldCount,shrOK,duelHome,hasM,teaAfter,teaPay,schoolRoads}';
function fresh(ex,np,seed){const ctx={console,Math,JSON};vm.createContext(ctx);vm.runInContext(src,ctx);const X=ctx.__X;X.setSeed(seed);X.UI.sim=1;X.newGame({np,mode:'ai',ex});return X}
function gen(seed){let t=seed>>>0;return ()=>{t=(t+0x6D2B79F5)>>>0;let r=Math.imul(t^t>>>15,t|1);r^=r+Math.imul(r^r>>>7,r|61);return ((r^r>>>14)>>>0)/4294967296}}
let pass=0,fail=0;const ok=(c,n)=>{if(c)pass++;else{fail++;console.log('FAIL '+n)}};
const eqT=(n,e,g)=>ok(JSON.stringify(e)===JSON.stringify(g),n+': expected '+JSON.stringify(e)+', got '+JSON.stringify(g));
const tst=(n,fn)=>{try{fn()}catch(e){ok(false,n+' threw '+e.stack.split('\n').slice(0,3).join(' '))}};
const id=(X,s)=>{const i=X.TT.findIndex(t=>t.id===s);if(i<0)throw new Error('no tile '+s);return i};
// the first finished-or-not road of a school tile set: the school roads in the order the engine lists them
const roads=X=>X.schoolRoads();
// a turn for seat p whose scoring is recorded in c.scored (completeNow pushes there)
const turn=(X,p)=>{const c={p,k:'',t:0,scored:[]};X.G.cur=c;return c};
// a town of one tile with a follower of seat w, far from the school
function townWith(X,w){X.place(id(X,'SG_C'),0,5,5);X.G.total++;const k='5,5';const T=X.G.tiles[k],S=X.TSEG[T.t];const i=S.findIndex(s=>s.ty==='C');
  const r=X.find(T.s0+i);X.G.figs.push({p:w,k:'f',s:T.s0+i});X.G.pl[w].sup.f--;return r}

// ---- start tiles ----
tst('start: the two school tiles lie right of the normal start tile',()=>{const X=fresh({sc:true},2,1);
  eqT('start tile at 0,0',X.TT.findIndex(d=>d.start&&d.set==='base'),X.G.tiles['0,0'].t);
  eqT('tile at 1,0',id(X,'SC_W'),X.G.tiles['1,0'].t);eqT('tile at 2,0',id(X,'SC_E'),X.G.tiles['2,0'].t);
  eqT('nothing else is missing or doubled',X.G.stack.length+4,X.G.total+(X.G.cur&&X.G.cur.t!=null?0:1));});
tst('start: the teacher is in the school at the start',()=>{const X=fresh({sc:true},2,1);eqT('G.tea',{at:'school',done:0},X.G.tea);});

// ---- a finished school road gives the teacher ----
tst('teacher: a finished school road gives the active seat the teacher after the scoring',()=>{const X=fresh({sc:true},2,1);
  const r=roads(X)[0];X.G.fd[r].done=0;const c=turn(X,1);X.completeNow(r);X.teaAfter(c);
  eqT('seat 1 holds the teacher',{at:1,done:0},X.G.tea);});
tst('teacher: a road that is not finished gives nothing',()=>{const X=fresh({sc:true},2,1);
  const r=roads(X)[0];X.G.fd[r].done=0;const c=turn(X,1);X.teaAfter(c);
  eqT('still at school',{at:'school',done:0},X.G.tea);});
tst('teacher: a finished school road, but the teacher is already with a seat: he stays',()=>{const X=fresh({sc:true},2,1);
  const rs=roads(X);X.G.tea.at=0;X.G.fd[rs[0]].done=0;const c=turn(X,1);X.completeNow(rs[0]);X.teaAfter(c);
  eqT('seat 0 keeps him',0,X.G.tea.at);});

// ---- the next paying feature pays the holder, then the teacher goes home ----
tst('pay: the next paying feature pays the holder the same points, the teacher goes home',()=>{const X=fresh({sc:true},2,1);
  const rs=roads(X);X.G.fd[rs[0]].done=0;X.teaAfter(turn(X,0));X.G.tea.at=0;
  const r=townWith(X,1);const c=turn(X,1);const h0=X.P(0).score,w0=X.P(1).score;X.completeNow(r);
  const pts=c.scored[c.scored.length-1].pts;ok(pts>0,'the town pays something');
  eqT('winner gets pts',w0+pts,X.P(1).score);eqT('holder gets the same',h0+pts,X.P(0).score);
  eqT('teacher home',{at:'school',done:0},X.G.tea);});
tst('pay: a holder who wins the feature himself scores twice',()=>{const X=fresh({sc:true},2,1);
  const rs=roads(X);X.G.fd[rs[0]].done=0;X.teaAfter(turn(X,0));X.G.tea.at=0;
  const r=townWith(X,0);const c=turn(X,0);const s0=X.P(0).score;X.completeNow(r);
  const pts=c.scored[c.scored.length-1].pts;ok(pts>0,'the town pays something');
  eqT('winner and teacher: twice the points',s0+2*pts,X.P(0).score);eqT('teacher home',{at:'school',done:0},X.G.tea);});
tst('pay: only the first paying feature of a turn reaches the holder',()=>{const X=fresh({sc:true},2,1);
  X.G.tea.at=0;const r1=townWith(X,1);const c=turn(X,1);
  X.completeNow(r1);const h1=X.P(0).score;
  X.place(id(X,'SG_C'),0,-5,-5);X.G.total++;const T=X.G.tiles['-5,-5'],i=X.TSEG[T.t].findIndex(s=>s.ty==='C');
  X.G.figs.push({p:1,k:'f',s:T.s0+i});X.G.pl[1].sup.f--;X.completeNow(X.find(T.s0+i));
  eqT('holder paid only at the first feature',h1,X.P(0).score);});

// ---- the last road: no teacher ----
tst('last road: finishing the last of the six school roads gives no teacher and the teacher stays at school',()=>{const X=fresh({sc:true},2,1);
  const rs=roads(X);eqT('six school roads',6,rs.length);
  for(const r of rs.slice(0,5))X.G.fd[r].done=1;
  X.G.fd[rs[5]].done=0;const c=turn(X,0);X.completeNow(rs[5]);X.teaAfter(c);
  eqT('no teacher to any seat',{at:'school',done:1},X.G.tea);});

// ---- river and wind roses: no teacher at all ----
tst('switch off: with the river there is no G.tea',()=>{const X=fresh({sc:true,river:true},2,1);eqT('no tea',undefined,X.G.tea);});
tst('switch off: with the wind roses there is no G.tea',()=>{const X=fresh({sc:true,wr:true},2,1);eqT('no tea',undefined,X.G.tea);});

// ---- random whole games ----
function playOut(X,seedR,limit){const r=gen(seedR);const bad=[];let n=0;
  while(!X.G.over&&n<limit){const s=X.sideToAct();if(s<0){bad.push('stuck');break}const ms=X.validMoves(s);if(!ms.length){bad.push('no move '+X.G.step);break}
    const m=ms[Math.floor(r()*ms.length)];const res=X.performMove(m,s);if(!res.success){bad.push('refused '+JSON.stringify(m));break}
    const v=X.checkInvariants();if(v.length){bad.push('move '+n+': '+v.slice(0,2).join('; '));break}n++}
  return {bad,over:!!X.G.over,n}}
for(const np of [2,3,4,5]){tst(`random game {sc} np ${np}`,()=>{const X=fresh({sc:true},np,600+np);const o=playOut(X,300+np,6000);
  eqT(`np ${np} invariants`,[],o.bad);ok(o.over,`np ${np} game ends (moves ${o.n})`)})}

console.log(pass+' passed, '+fail+' failed');
process.exit(fail?1:0);
