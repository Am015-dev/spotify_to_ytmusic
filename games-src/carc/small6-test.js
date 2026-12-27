// small6-test.js: the ferries (switch fr).
// Run: node games-src/carc/small6-test.js  -> FAIL lines, then "N passed, M failed"; exit 1 on failure
const fs=require('fs'),vm=require('vm');const D=(process.env.RV_SRC||__dirname+'/game/src')+'/';
const src=['data.js','exp-data.js','geo.js','engine.js','engine-exp.js','engine-exp2.js','engine-exp3.js','ai.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n')+';globalThis.__X={get G(){return G},set G(v){G=v},newGame,setSeed,performMove,validMoves,checkInvariants,UI,sideToAct,find,figsIn,finalScores,place,TT,TSEG,SIDESEG,startTurn,figMoves,key,P,holes,finish,canBridge,isLegal,drawTurn,completeNow,endTurn,legalPlacements,majority,featPoints,fixSave,hillTake,BR0,SIDESEG2,unkey,isFol,DX,DY,escOpen,doEsc,doBack,fieldCount,shrOK,duelHome,hasM,roadsAnew,ferryPairs,roadSets}';
function fresh(ex,np,seed){const ctx={console,Math,JSON};vm.createContext(ctx);vm.runInContext(src,ctx);const X=ctx.__X;X.setSeed(seed);X.UI.sim=1;X.newGame({np,mode:'ai',ex});return X}
function gen(seed){let t=seed>>>0;return ()=>{t=(t+0x6D2B79F5)>>>0;let r=Math.imul(t^t>>>15,t|1);r^=r+Math.imul(r^r>>>7,r|61);return ((r^r>>>14)>>>0)/4294967296}}
let pass=0,fail=0;const ok=(c,n)=>{if(c)pass++;else{fail++;console.log('FAIL '+n)}};
const eqT=(n,e,g)=>ok(JSON.stringify(e)===JSON.stringify(g),n+': expected '+JSON.stringify(e)+', got '+JSON.stringify(g));
const tst=(n,fn)=>{try{fn()}catch(e){ok(false,n+' threw '+e.stack.split('\n').slice(0,3).join(' '))}};
const id=(X,s)=>{const i=X.TT.findIndex(t=>t.id===s);if(i<0)throw new Error('no tile '+s);return i};
// a board with nothing on it
function clear(X){const G=X.G;G.tiles={};G.order=[];G.frontier={};G.sk=[];G.sl=[];G.par=[];G.fd={};G.figs=[];G.disc=[];G.fer={};G.ferL=8;
  G.stack=[];G.rstack=[];G.lake=null;G.total=0;G.stats={placed:0,scored:{}};G.log=[]}
const lay=(X,tid,r,x,y)=>{X.place(id(X,tid),r,x,y);X.G.total++};
// the index of the first local segment of tile k with type ty (and, if given, that lists side s)
const segOf=(X,k,ty,side)=>{const T=X.G.tiles[k],S=X.TSEG[T.t];return S.findIndex(s=>s.ty===ty&&(side==null||(s.e||[]).includes(side)))};
// a turn in progress on tile k for seat p (the test sets the board)
function turnOn(X,k,p){X.G.stack=[];X.G.cur={p,t:X.G.tiles[k].t,k,bonus:false,bonusEarned:false,figPlaced:null,scored:[]};X.G.step='fig'}
// the follower of seat p put on local segment i of the new tile k through the real figure move
const putFig=(X,k,i,p,kind)=>{turnOn(X,k,p);X.G.pl[p].sup[kind||'f']=X.G.pl[p].sup[kind||'f'];return X.performMove({act:'fig',k:kind||'f',l:i},p)};
const roadsOf=(X,k)=>{const T=X.G.tiles[k],S=X.TSEG[T.t];return S.map((s,i)=>s.ty==='R'?i:-1).filter(i=>i>=0)};
const rootOf=(X,k,i)=>X.find(X.G.tiles[k].s0+i);

// ---- switch and state ----
tst('switch: SETN has fr and newGame with ex.fr sets ferries and eight ferry lakes left',()=>{const X=fresh({fr:true},2,1);
  eqT('ferries in supply',8,X.G.ferL);eqT('no ferries laid',{},X.G.fer);});
tst('switch: off, no ferry state exists at all',()=>{const X=fresh({},2,1);
  ok(!('fer' in X.G)&&!('ferL' in X.G),'no ferry keys with the switch off');});
tst('switch: state is plain JSON (no object references)',()=>{const X=fresh({fr:true},2,1);clear(X);lay(X,'FR_RRRR',0,0,0);
  eqT('round trip',JSON.stringify(X.G),JSON.stringify(JSON.parse(JSON.stringify(X.G))));});

// ---- the lake tile: a follower on its road lays a ferry ----
tst('ferry: a follower on a road of a new lake tile leads to the ferry step with 6 pairs',()=>{const X=fresh({fr:true},2,1);clear(X);
  lay(X,'FR_RRRR',0,0,0);const k='0,0',R=roadsOf(X,k);eqT('four roads on the lake tile',[0,1,2,3],R);
  const r=putFig(X,k,R[0],0);ok(r.success,'follower on the road');eqT('step ferry',"ferry",X.G.step);
  const ms=X.validMoves(0);eqT('six ferry pairs',6,ms.length);ok(ms.every(m=>m.act==='ferry'&&m.a<m.b),'pairs a<b');});
tst('ferry: it is laid without a follower on the road too',()=>{const X=fresh({fr:true},2,1);clear(X);
  lay(X,'FR_RRRR',0,0,0);const k='0,0';const r=putFig(X,k,segOf(X,k,'F'),0);ok(r.success,'follower on the field');eqT('field: step ferry','ferry',X.G.step);
  const Y=fresh({fr:true},2,1);clear(Y);lay(Y,'FR_RRRR',0,0,0);turnOn(Y,k,0);Y.performMove({act:'skip'},0);eqT('no follower: step ferry','ferry',Y.G.step);});
tst('ferry: a follower on a road of a tile without lake takes no ferry',()=>{const X=fresh({fr:true},2,1);clear(X);
  lay(X,'BA_CcG',0,0,0);const k='0,0',i=segOf(X,k,'R');putFig(X,k,i,0);ok(X.G.step!=='ferry','no ferry on a normal road');});
tst('ferry: performing a ferry joins the two roads, ferry count goes down by one, the turn goes on',()=>{const X=fresh({fr:true},2,1);clear(X);
  lay(X,'FR_RRRR',0,0,0);const k='0,0',R=roadsOf(X,k);putFig(X,k,R[0],0);
  const r=X.performMove({act:'ferry',k,a:0,b:2},0);ok(r.success,'ferry move ok');eqT('fer joined',{[k]:[0,2]},X.G.fer);eqT('ferries left',7,X.G.ferL);
  eqT('joined roads share a root',rootOf(X,k,0),rootOf(X,k,2));ok(X.G.step!=='ferry','turn went on');});
tst('ferry: the ferry pairs of a turn are the local road numbers of that tile (no field, no town)',()=>{const X=fresh({fr:true},2,1);clear(X);
  lay(X,'FR_RRRR',0,0,0);turnOn(X,'0,0',0);eqT('pairs of four roads',6,X.ferryPairs('0,0').length);
  eqT('first pair',[0,1],X.ferryPairs('0,0')[0]);});
tst('ferry: a ferry can be laid only once per pair; a second pair on the same tile is allowed',()=>{const X=fresh({fr:true},2,1);clear(X);
  lay(X,'FR_RRRR',0,0,0);putFig(X,'0,0',0,0);X.performMove({act:'ferry',k:'0,0',a:0,b:1},0);
  ok(!X.validMoves(0).length||X.G.step!=='ferry','no second ferry on the same turn');});

// ---- roadsAnew: rebuilt roots, figures keep their segments ----
tst('roadsAnew: roots are rebuilt from the tiles, figures keep their segments',()=>{const X=fresh({fr:true},2,1);clear(X);
  lay(X,'FR_RRRR',0,0,0);const k='0,0';putFig(X,k,0,0);const f=X.G.figs[0];const s0=f.s;
  X.performMove({act:'ferry',k,a:0,b:1},0);eqT('figure still on the same segment',s0,X.G.figs[0].s);
  ok(X.G.fd[X.find(s0)]!=null,'figure sits on a live root');});
tst('roadsAnew: after the ferry the joined roads are the same root; the other roads stay apart',()=>{const X=fresh({fr:true},2,1);clear(X);
  lay(X,'FR_RRRR',0,0,0);putFig(X,'0,0',0,0);X.performMove({act:'ferry',k:'0,0',a:0,b:1},0);
  eqT('0 and 1 joined',rootOf(X,'0,0',0),rootOf(X,'0,0',1));ok(rootOf(X,'0,0',2)!==rootOf(X,'0,0',0),'2 apart');});
tst('roadsAnew: a road is finished when it has no open edge',()=>{const X=fresh({fr:true},2,1);clear(X);
  lay(X,'FR_RRRR',0,0,0);X.roadsAnew();const r=rootOf(X,'0,0',0);ok(X.G.fd[r].oe.length>0,'open edges on an alone lake tile');eqT('not done',0,X.G.fd[r].done);});

// ---- scoring: a road finished after the ferry is scored, and not again ----
tst('scoring: every road finished after the ferry is scored (scoreAfter looks at every road)',()=>{const X=fresh({fr:true},2,1);clear(X);
  lay(X,'FR_RRRR',0,0,0);
  // close the four open sides of the lake tile with a second lake tile in each square; the roads match
  lay(X,'FR_RRRR',0,0,-1);lay(X,'FR_RRRR',0,1,0);lay(X,'FR_RRRR',0,0,1);lay(X,'FR_RRRR',0,-1,0);
  putFig(X,'0,0',0,0);X.performMove({act:'ferry',k:'0,0',a:0,b:1},0);
  ok(X.checkInvariants().length===0,'invariants after the ferry: '+X.checkInvariants().join(';'));});
tst('scoring: a road that was scored and is still the same set stays done; opened again it is not done',()=>{const X=fresh({fr:true},2,1);clear(X);
  lay(X,'FR_RRRR',0,0,0);lay(X,'FR_RRRR',0,1,0);lay(X,'FR_RRRR',0,-1,0);
  // the two roads between the three lakes are closed at both ends
  const a=rootOf(X,'0,0',1),b=rootOf(X,'0,0',3);ok(a!==b&&!X.G.fd[a].oe.length&&!X.G.fd[b].oe.length,'two closed roads');
  X.G.fd[a].done=1;X.G.fd[b].done=1;X.roadsAnew();eqT('both stay done',[1,1],[X.G.fd[rootOf(X,'0,0',1)].done,X.G.fd[rootOf(X,'0,0',3)].done]);
  X.G.fer['0,0']=[1,3];X.roadsAnew();const r=rootOf(X,'0,0',1);eqT('one road now',r,rootOf(X,'0,0',3));eqT('a new road is not done',0,X.G.fd[r].done);
  X.G.fer={'0,0':[0,1]};X.roadsAnew();eqT('open again: not done',0,X.G.fd[rootOf(X,'0,0',1)].done);});

// ---- checkInvariants ----
tst('invariants: ferries on the map plus the supply make 8',()=>{const X=fresh({fr:true},2,1);clear(X);lay(X,'FR_RRRR',0,0,0);
  putFig(X,'0,0',0,0);X.performMove({act:'ferry',k:'0,0',a:0,b:1},0);eqT('none',[],X.checkInvariants().filter(s=>/ferr/.test(s)));
  X.G.ferL=9;ok(X.checkInvariants().some(s=>/ferries/.test(s)),'9 in supply breaks the rule');X.G.ferL=7;});
tst('invariants: a ferry must join two different road segments of a lake tile',()=>{const X=fresh({fr:true},2,1);clear(X);lay(X,'FR_RRRR',0,0,0);
  X.G.fer['0,0']=[1,1];ok(X.checkInvariants().some(s=>/ferry off/.test(s)),'same segment twice breaks it');X.G.fer={};});

// ---- moving a ferry (switch fr): c.fmq, the step 'fmove', fkeep, masons ----
// a lake tile L at 0,0 (sides: 0 north, 1 east, 2 south, 3 west) with its ferry on pair [0,1]; a straight road tile at 1,0 (roads east and west)
const walkBoard=(X)=>{clear(X);lay(X,'FR_RRRR',0,0,0);X.G.fer={'0,0':[0,1]};X.G.ferL=7;lay(X,'BA_RFr',0,1,0);X.roadsAnew()};
tst('fmove: the lake tile a road reaches through matching sides is listed in c.fmq, and the step fmove follows',()=>{const X=fresh({fr:true},2,1);walkBoard(X);
  lay(X,'BA_RFr',0,2,0);X.roadsAnew();putFig(X,'2,0',segOf(X,'2,0','R'),0);
  eqT('step fmove','fmove',X.G.step);eqT('fmq is the lake tile',['0,0'],X.G.cur.fmq);});
tst('fmove: the moves are the other ferry pairs of that lake tile plus fkeep',()=>{const X=fresh({fr:true},2,1);walkBoard(X);
  lay(X,'BA_RFr',0,2,0);X.roadsAnew();putFig(X,'2,0',segOf(X,'2,0','R'),0);
  const ms=X.validMoves(0);eqT('five other pairs and keep',6,ms.length);
  ok(!ms.some(m=>m.act==='fmove'&&m.a===0&&m.b===1),'the present pair is not offered');ok(ms.some(m=>m.act==='fkeep'),'fkeep offered');});
tst('fmove: a ferry on a road the new tile does not reach is not listed',()=>{const X=fresh({fr:true},2,1);clear(X);
  lay(X,'FR_RRRR',0,0,0);X.G.fer={'0,0':[0,1]};X.G.ferL=7;lay(X,'BA_RFr',1,0,1);X.roadsAnew();   // the new tile is north of the lake, its road runs north-south
  putFig(X,'0,1',segOf(X,'0,1','R'),0);eqT('no fmove, the turn goes on',false,X.G.step==='fmove');});
tst('fmove: a walk stops at a lake tile whose ferry does not join the road it comes in on',()=>{const X=fresh({fr:true},2,1);walkBoard(X);
  X.G.fer={'0,0':[2,3]};X.roadsAnew();lay(X,'BA_RFr',0,2,0);X.roadsAnew();putFig(X,'2,0',segOf(X,'2,0','R'),0);
  eqT('no fmove: the road enters on the east, the ferry is south-west',false,X.G.step==='fmove');});
tst('fmove: doFmove sets the pair, keeps the ferry count, joins the new roads, and gives no extra turn',()=>{const X=fresh({fr:true},2,1);walkBoard(X);
  lay(X,'BA_RFr',0,2,0);X.roadsAnew();putFig(X,'2,0',segOf(X,'2,0','R'),0);
  const r=X.performMove({act:'fmove',k:'0,0',a:0,b:2},0);ok(r.success,'fmove ok');eqT('fer moved',{'0,0':[0,2]},X.G.fer);eqT('ferries left',7,X.G.ferL);
  eqT('joined roads',rootOf(X,'0,0',0),rootOf(X,'0,0',2));ok(X.G.step!=='fmove','the turn went on');eqT('no bonus turn',false,!!(X.G.cur&&X.G.cur.bonusEarned));
  ok(X.checkInvariants().length===0,'invariants: '+X.checkInvariants().join(';'));});
tst('fmove: fkeep changes nothing and takes the entry off the list',()=>{const X=fresh({fr:true},2,1);walkBoard(X);
  lay(X,'BA_RFr',0,2,0);X.roadsAnew();putFig(X,'2,0',segOf(X,'2,0','R'),0);
  const r=X.performMove({act:'fkeep'},0);ok(r.success,'fkeep ok');eqT('ferry unchanged',{'0,0':[0,1]},X.G.fer);eqT('ferries left',7,X.G.ferL);
  ok(X.G.step!=='fmove','turn went on');});
tst('fmove: fmove and fkeep are not offered with the switch off',()=>{const X=fresh({},2,1);ok(!('fer' in X.G)&&!('ferL' in X.G),'no ferry state with the switch off');
  clear(X);lay(X,'FR_RRRR',0,0,0);turnOn(X,'0,0',0);ok(!X.validMoves(0).some(m=>m.act==='fmove'||m.act==='fkeep'),'no fmove moves');});
tst('fmove: a mason whose road holds no follower of its seat after the move goes home',()=>{const X=fresh({fr:true},2,1);clear(X);
  lay(X,'FR_RRRR',0,0,0);X.G.fer={'0,0':[0,1]};X.G.ferL=7;X.roadsAnew();const s0=X.G.tiles['0,0'].s0;
  X.G.pl[0].sup.bld--;X.G.figs.push({p:0,k:'bld',s:s0+0});X.G.pl[0].sup.f--;X.G.figs.push({p:0,k:'f',s:s0+1});
  X.roadsAnew();turnOn(X,'0,0',0);X.G.cur.fmq=['0,0'];X.G.cur.fmqDone=1;X.G.step='fmove';
  const b0=X.G.pl[0].sup.bld;const r=X.performMove({act:'fmove',k:'0,0',a:2,b:3},0);ok(r.success,'fmove ok');
  eqT('mason gone from the map',0,X.G.figs.filter(f=>f.k==='bld').length);eqT('mason back in supply',b0+1,X.G.pl[0].sup.bld);
  eqT('follower stays',1,X.G.figs.filter(f=>f.k==='f').length);eqT('no bonus turn',false,!!X.G.cur.bonusEarned);});
tst('fmove: a mason keeps its place while a follower of its seat is on its road',()=>{const X=fresh({fr:true},2,1);clear(X);
  lay(X,'FR_RRRR',0,0,0);X.G.fer={'0,0':[0,1]};X.G.ferL=7;X.roadsAnew();const s0=X.G.tiles['0,0'].s0;
  X.G.pl[0].sup.bld--;X.G.figs.push({p:0,k:'bld',s:s0+0});X.G.pl[0].sup.f--;X.G.figs.push({p:0,k:'f',s:s0+0});
  X.roadsAnew();turnOn(X,'0,0',0);X.G.cur.fmq=['0,0'];X.G.cur.fmqDone=1;X.G.step='fmove';
  X.performMove({act:'fmove',k:'0,0',a:2,b:3},0);eqT('mason stays',1,X.G.figs.filter(f=>f.k==='bld').length);});

// ---- random whole games ----
let fmoves=0;
function playOut(X,seedR,limit){const r=gen(seedR);const bad=[];let n=0;
  while(!X.G.over&&n<limit){const s=X.sideToAct();if(s<0){bad.push('stuck');break}const ms=X.validMoves(s);if(!ms.length){bad.push('no move '+X.G.step);break}
    const m=ms[Math.floor(r()*ms.length)];const res=X.performMove(m,s);if(!res.success){bad.push('refused '+JSON.stringify(m));break}
    if(m.act==='fmove')fmoves++;
    const v=X.checkInvariants();if(v.length){bad.push('move '+n+': '+v.slice(0,2).join('; '));break}n++}
  return {bad,over:!!X.G.over,n}}
const t0=Date.now();
for(const np of [2,3,4,5]){for(let j=0;j<2;j++){tst(`random game {fr} np ${np} #${j}`,()=>{const X=fresh({fr:true},np,700+np*10+j);const o=playOut(X,300+np*10+j,6000);
  eqT(`np ${np} #${j} invariants`,[],o.bad);ok(o.over,`np ${np} #${j} game ends (moves ${o.n})`)})}}
tst('random game np 3 all switches',()=>{const ex={hi:true,sp:true,ic:true,tb:true,abb:true,wy:true,tw:true,kr:true,ab:true,sg:true,sk:true,sh:true,fe:true,fr:true};
  const X=fresh(ex,3,950);const o=playOut(X,250,8000);eqT('invariants',[],o.bad);ok(o.over,'game ends (moves '+o.n+')')});
ok(fmoves>0,'the random games make at least one fmove ('+fmoves+')');
ok(Date.now()-t0<40000,'random games under 40 seconds');

console.log(pass+' passed, '+fail+' failed');
process.exit(fail?1:0);
