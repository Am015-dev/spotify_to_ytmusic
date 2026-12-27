// small15-test.js: the second river (switch r2). The loader and helpers follow small9-test.js.
// Tiles: R2_s (spring), R2_fork (fork, 3 river sides), R2_Ce (town that ends a branch), R2_v (lake, the fire hill; no follower), R2_IIh (hog herd).
// Run: node games-src/carc/small15-test.js  -> FAIL lines, then "N passed, M failed"; exit 1 on failure
const fs=require('fs'),vm=require('vm');const D=(process.env.RV_SRC||__dirname+'/game/src')+'/';
const src=['data.js','exp-data.js','geo.js','engine.js','engine-exp.js','engine-exp2.js','engine-exp3.js','ai.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n')+';globalThis.__X={get G(){return G},set G(v){G=v},newGame,setSeed,performMove,validMoves,checkInvariants,UI,sideToAct,find,figsIn,figMoves,place,TT,TSEG,SIDESEG,key,P,unkey,DX,DY,isLegal,finalScores};';
function fresh(ex,np,seed){const ctx={console,Math,JSON};vm.createContext(ctx);vm.runInContext(src,ctx);
  const X=ctx.__X;X.setSeed(seed);X.UI.sim=1;X.newGame({np,mode:'ai',ex});X.ev=s=>vm.runInContext(s,ctx);return X}
function gen(seed){let t=seed>>>0;return ()=>{t=(t+0x6D2B79F5)>>>0;let r=Math.imul(t^t>>>15,t|1);r^=r+Math.imul(r^r>>>7,r|61);return ((r^r>>>14)>>>0)/4294967296}}
let pass=0,fail=0;const ok=(c,n)=>{if(c)pass++;else{fail++;console.log('FAIL '+n)}};
const eqT=(n,e,g)=>ok(JSON.stringify(e)===JSON.stringify(g),n+': expected '+JSON.stringify(e)+', got '+JSON.stringify(g));
const tst=(n,fn)=>{try{fn()}catch(e){ok(false,n+' threw '+e.stack.split('\n').slice(0,8).join(' | '))}};
const id=(X,s)=>{const i=X.TT.findIndex(t=>t.id===s);if(i<0)throw new Error('no tile '+s);return i};
// a board with nothing on it
function clear(X){const G=X.G;G.tiles={};G.order=[];G.frontier={};G.sk=[];G.sl=[];G.par=[];G.fd={};G.figs=[];G.disc=[];
  G.total=G.stack.length+G.rstack.length+(G.lake!=null?1:0)+(G.wyr?G.wyr.aside.length:0);G.stats={placed:0,scored:{}};G.log=[]}
const lay=(X,tid,r,x,y)=>{X.place(id(X,tid),r,x,y);X.G.total++};
const segOf=(X,k,ty)=>{const T=X.G.tiles[k],S=X.TSEG[T.t];return S.findIndex(s=>s.ty===ty)};
const sOf=(X,k,ty)=>X.G.tiles[k].s0+segOf(X,k,ty);
const putFig=(X,p,s,kind)=>{X.G.figs.push({p,k:kind||'f',s});X.G.pl[p].sup[kind||'f']--};
// a turn of seat p on tile k with a figure step; the stack keeps one tile so that the turn does not end the game
function turnOn(X,k,p){X.G.stack=['FL_F6'].map(t=>id(X,t));X.G.cur={p,t:X.G.tiles[k].t,k,bonus:false,bonusEarned:false,figPlaced:null,scored:[]};X.G.step='fig'}
// the second river's middle tiles (not the spring, the fork or the lake)
const midIds=X=>X.TT.map((d,t)=>d.set==='r2'&&!d.spring&&!d.fork&&!d.vol?t:-1).filter(t=>t>=0);
// the fork at 0,0 is not needed for the synthetic cases: a clear board with the open ends given
function synth(X,ends,rst){clear(X);X.G.rvs=ends;X.G.rv=ends[0]||null;X.G.rstack=rst||[midIds(X)[0]]}
// the lake R2_v waits in hand at (1,0): the spring R2_s at 0,0 turned so its river faces east, the open end at (1,0) for seat 0
function setupLake(X,extra){clear(X);lay(X,'R2_s',2,0,0);X.G.rvs=[{x:0,y:0,d:1,lt:0}];X.G.rv=X.G.rvs[0];X.G.rstack=[midIds(X)[0]];
  X.G.stack=[id(X,'FL_F6')];X.G.cur={p:0,t:id(X,'R2_v'),k:null,bonus:false,bonusEarned:false,figPlaced:null,scored:[]};X.G.step='place';if(extra)extra(X)}
// play out the fig step (skip) while it is open
const skipFigs=X=>{let n=0;while(X.G.step==='fig'&&n<10){X.performMove({act:'skip'},X.sideToAct());n++}};

// ---- set-up ----
tst('set-up: the spring R2_s lies at 0,0',()=>{const X=fresh({r2:true},2,1);eqT('spring at 0,0',id(X,'R2_s'),X.G.tiles['0,0'].t)});
tst('set-up: the first tile drawn is the fork',()=>{const X=fresh({r2:true},2,2);eqT('fork in hand',id(X,'R2_fork'),X.G.cur.t)});
tst('set-up: R2_v is the last tile of the river pile',()=>{const X=fresh({r2:true},3,3);const r=X.G.rstack;ok(r.length>0,'a pile');eqT('last is the lake',id(X,'R2_v'),r[r.length-1])});
tst('set-up: the normal start tile is in the bag',()=>{const X=fresh({r2:true},2,4);ok(X.G.stack.some(t=>X.TT[t].start),'a start tile in the bag')});
tst('set-up: G.total counts every tile',()=>{const X=fresh({r2:true},4,5);const G=X.G;
  eqT('total',G.total,G.stack.length+G.rstack.length+G.order.length+G.disc.length+1);
  eqT('no tile count error',[],X.checkInvariants().filter(s=>/^tiles/.test(s)))});
tst('set-up: with the river too, the middle tiles of both sets share one pile; spring and pond of set river stay out',()=>{const X=fresh({r2:true,river:true},2,6);const TT=X.TT;
  const sum=TT.reduce((a,d)=>a+((d.set==='r2'&&!d.spring&&!d.fork&&!d.vol)||(d.set==='river'&&!d.spring&&!d.lake)?d.c:0),0);
  eqT('pile size (fork drawn, lake and fork in the pile)',sum+1,X.G.rstack.length);
  const outs=TT.map((d,t)=>d.set==='river'&&(d.spring||d.lake)?t:-1).filter(t=>t>=0);
  ok(!outs.some(t=>X.G.rstack.includes(t)||X.G.stack.includes(t)),'river spring and pond are not in the piles');
  eqT('the fork is drawn first',id(X,'R2_fork'),X.G.cur.t)});

// ---- the fork and the branches ----
tst('after the fork there are two open ends',()=>{const X=fresh({r2:true},2,7);const ms=X.validMoves().filter(m=>m.act==='place');ok(ms.length>0,'the fork has a place');
  const res=X.performMove(ms[0],X.sideToAct());ok(res.success,'the fork is placed');eqT('two ends',2,X.G.rvs.length)});
tst('a tile may go on either open end',()=>{const X=fresh({r2:true},2,8);const ms=X.validMoves().filter(m=>m.act==='place');X.performMove(ms[0],X.sideToAct());
  ok(X.G.rvs.length===2,'two ends');
  for(let i=0;i<X.G.rvs.length;i++){const e=X.G.rvs[i],x=e.x+X.DX[e.d],y=e.y+X.DY[e.d];let fits=false;
    for(const t of midIds(X))for(let r=0;r<4;r++)if(X.ev(`rvFit(${t},${r},${x},${y})`)===i)fits=true;
    ok(fits,'a river tile continues end '+i)}});
tst('a tile that turns the same way twice on one branch is refused',()=>{const X=fresh({r2:true},2,9);synth(X,[{x:0,y:0,d:1,lt:1}]);let n=0;
  for(const t of midIds(X))for(let r=0;r<4;r++){const ws=X.TT[t].V[0].map(e=>(e+r)%4);if(!ws.includes(3))continue;
    const twice=ws.some(s=>s!==3&&(s-1+4)%4===1);eqT('tile '+X.TT[t].id+' rot '+r,twice?-1:0,X.ev(`rvFit(${t},${r},1,0)`));n++}
  ok(n>0,'some tile was tried')});
tst('an exit may not face a laid tile',()=>{const X=fresh({r2:true},2,10);synth(X,[{x:0,y:0,d:1,lt:0}]);lay(X,'FL_F6',0,1,-1);let n=0;
  for(const t of midIds(X))for(let r=0;r<4;r++){const ws=X.TT[t].V[0].map(e=>(e+r)%4);if(!ws.includes(3))continue;
    eqT('tile '+X.TT[t].id+' rot '+r,ws.includes(0)?-1:0,X.ev(`rvFit(${t},${r},1,0)`));n++}
  ok(n>0,'some tile was tried')});
tst('an exit may not face the square the other branch heads for',()=>{const X=fresh({r2:true},2,11);
  synth(X,[{x:0,y:0,d:1,lt:0},{x:1,y:-2,d:2,lt:0}]);let n=0;
  for(const t of midIds(X))for(let r=0;r<4;r++){const ws=X.TT[t].V[0].map(e=>(e+r)%4);if(!ws.includes(3))continue;
    eqT('tile '+X.TT[t].id+' rot '+r,ws.includes(0)?-1:0,X.ev(`rvFit(${t},${r},1,0)`));n++}
  ok(n>0,'some tile was tried')});

// ---- ends: the town closes its branch, the lake ----
tst('R2_Ce closes its branch, the other goes on',()=>{const X=fresh({r2:true},2,12);synth(X,[{x:0,y:0,d:1,lt:0},{x:5,y:5,d:0,lt:0}]);
  const ce=id(X,'R2_Ce'),r=(3-X.TT[ce].V[0][0]+4)%4;X.ev(`rvsLay(0,${ce},${r},1,0)`);
  eqT('one end left',1,X.G.rvs.length);eqT('the other end stays',[5,5,0],[X.G.rvs[0].x,X.G.rvs[0].y,X.G.rvs[0].d])});
tst('R2_v takes no follower',()=>{const X=fresh({r2:true},2,13);clear(X);lay(X,'R2_v',0,0,0);turnOn(X,'0,0',0);
  eqT('only skip on the figure step',[],X.validMoves().filter(m=>m.act!=='skip'&&m.act!=='pass'&&m.act!=='end'&&m.act!=='done'&&m.act!=='end_turn'&&m.act!=='turn_end'&&m.act!=='finish'&&m.act!=='fig'&&m.act!=='fly').filter(m=>m.act==='fig'||m.act==='fly'||m.act==='ph'||m.act==='acro'||m.act==='gate'))});
tst('R2_v gives the same seat one more turn with a normal tile, once',()=>{const X=fresh({r2:true},2,14);setupLake(X);X.G.stack.push(id(X,'FL_F6'),id(X,'FL_F6'));
  const m=X.validMoves().find(q=>q.act==='place'&&q.x===1&&q.y===0);ok(!!m,'the lake fits at 1,0');
  if(!m)return;ok(X.performMove(m,0).success,'the lake is placed');
  skipFigs(X);eqT('same seat again, step '+X.G.step,0,X.G.cur.p);eqT('the bonus turn is a normal tile',false,X.TT[X.G.cur.t].set==='r2');eqT('the flag is used up',false,X.G.normT===true);
  const p=X.validMoves().find(q=>q.act==='place');ok(!!p,'the normal tile fits');if(!p)return;const r2=X.performMove(p,0);ok(r2.success,'the normal tile is placed');skipFigs(X);eqT('the turn passes to seat 1, step '+X.G.step,1,X.G.cur.p)});

// ---- the hog herd ----
tst('hog herd: the field of field segment 0 of R2_IIh has the herd, the other field has not',()=>{const X=fresh({r2:true},2,15);clear(X);lay(X,'R2_IIh',0,0,0);
  const s0=X.G.tiles['0,0'].s0;eqT('segment 0 is a field',['F'],[X.TSEG[X.G.tiles['0,0'].t][0].ty]);
  const r0=X.ev(`find(${s0})`),r1=X.ev(`find(${s0+1})`);
  eqT('herd on the field of segment 0',true,X.ev(`herdOn(G.fd[${r0}],${r0})`));
  eqT('no herd on the other field',false,X.ev(`herdOn(G.fd[${r1}],${r1})`))});

// ---- the wyrm ----
tst('with G.ex.wy the wyrm comes to R2_v when it is laid',()=>{const X=fresh({r2:true,wy:true},2,16);setupLake(X);
  const m=X.validMoves().find(q=>q.act==='place'&&q.x===1&&q.y===0);ok(!!m,'the lake fits at 1,0');if(!m)return;
  X.performMove(m,0);eqT('the wyrm is at the lake',"1,0",X.G.wyr.at)});

// ---- river tiles that fit nowhere ----
tst('river tiles that fit nowhere leave the game (G.disc) and the game goes on',()=>{const X=fresh({r2:true},2,17);clear(X);lay(X,'FL_F6',0,0,0);
  const mids=midIds(X);X.G.rvs=[{x:50,y:50,d:0,lt:0}];X.G.rv=X.G.rvs[0];X.G.rstack=[mids[0],mids[1]];X.G.stack=[id(X,'FL_F6')];
  X.ev('drawTurn(0,false)');eqT('both river tiles leave the game',2,X.G.disc.length);eqT('the pile is empty',0,X.G.rstack.length);
  ok(X.G.cur&&X.G.cur.t===id(X,'FL_F6'),'the game goes on: the next tile is drawn')});

// ---- random whole games ----
function playOut(X,seed,label){const r=gen(seed);let n=0;let bad=null;
  while(!X.G.over&&n<20000){const ms=X.validMoves();if(!ms.length){bad='no move at '+X.G.step;break}
    const m=ms[Math.floor(r()*ms.length)];const s=X.sideToAct();const res=X.performMove(m,s);n++;
    if(!res.success){bad='move refused '+JSON.stringify(m);break}
    const v=X.checkInvariants();if(v.length){bad='after '+JSON.stringify(m)+': '+v.join('; ');break}}
  ok(!bad,label+' '+(bad||''));ok(X.G.over,label+' ends (moves '+n+')');return n}
const T0=Date.now();
for(let np=2;np<=5;np++){tst('random game r2 np '+np,()=>{playOut(fresh({r2:true},np,200+np),200+np,'r2 np'+np)})}
tst('random game r2 with the river np 3',()=>{playOut(fresh({r2:true,river:true},3,301),301,'r2+river np3')});
tst('random game r2 with wy tb ic sp np 4',()=>{playOut(fresh({r2:true,wy:true,tb:true,ic:true,sp:true},4,401),401,'r2+wy tb ic sp np4')});
const secs=(Date.now()-T0)/1000;ok(secs<30,'under 30 seconds ('+secs+')');
console.log(`${pass} passed, ${fail} failed`);process.exit(fail?1:0);
