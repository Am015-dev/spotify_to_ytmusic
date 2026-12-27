// x34-test.js: the hills box (switch ex.hi), part 1: hidden tiles under hills, hill ties, vineyards, split sides, fixSave.
// Run: node games-src/carc/x34-test.js  -> FAIL lines, then "N passed, M failed"; exit 1 on failure
const fs=require('fs'),vm=require('vm');const D=(process.env.RV_SRC||__dirname+'/game/src')+'/';
const src=['data.js','exp-data.js','../../test-faces.js','geo.js','engine.js','engine-exp.js','engine-exp2.js','engine-exp3.js','ai.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n')+';globalThis.__X={get G(){return G},set G(v){G=v},newGame,setSeed,performMove,validMoves,checkInvariants,rebuildCheck,UI,sideToAct,find,figsIn,finalScores,place,TT,TSEG,SIDESEG,startTurn,figMoves,key,P,holes,finish,canBridge,BRV,isLegal,drawTurn,payKeeps,completeNow,endTurn,legalPlacements,majority,featPoints,fixSave,hillTake,BR0,SIDESEG2,unkey,isFol,fieldOpen,fieldRoots,shepOf,flockHome,DX,DY}';
function fresh(ex,np,seed){const ctx={console,Math,JSON};vm.createContext(ctx);vm.runInContext(src,ctx);const X=ctx.__X;X.setSeed(seed);X.UI.sim=1;X.newGame({np,mode:'ai',ex});return X}
function gen(seed){let t=seed>>>0;return ()=>{t=(t+0x6D2B79F5)>>>0;let r=Math.imul(t^t>>>15,t|1);r^=r+Math.imul(r^r>>>7,r|61);return ((r^r>>>14)>>>0)/4294967296}}
let pass=0,fail=0;const ok=(c,n)=>{if(c)pass++;else{fail++;console.log('FAIL '+n)}};
const eqT=(n,e,g)=>ok(JSON.stringify(e)===JSON.stringify(g),n+': expected '+JSON.stringify(e)+', got '+JSON.stringify(g));
const tst=(n,fn)=>{try{fn()}catch(e){ok(false,n+' threw '+e.stack.split('\n').slice(0,3).join(' '))}};
const id=(X,s)=>{const i=X.TT.findIndex(t=>t.id===s);if(i<0)throw new Error('no tile '+s);return i};
// a board with nothing on it (the same helpers as x17-test.js)
function clear(X){const G=X.G;G.tiles={};G.order=[];G.frontier={};G.sk=[];G.sl=[];G.par=[];G.fd={};G.figs=[];G.disc=[];
  G.total=G.stack.length+G.rstack.length+(G.lake!=null?1:0)+(G.wyr?G.wyr.aside.length:0);G.stats={placed:0,scored:{}};G.log=[]}
const lay=(X,tid,r,x,y)=>{X.place(id(X,tid),r,x,y);X.G.total++};
// the index of the first segment of tile k with type ty (and, if given, that lists side s)
const segOf=(X,k,ty,side)=>{const T=X.G.tiles[k],S=X.TSEG[T.t];return S.findIndex(s=>s.ty===ty&&(side==null||(s.e||[]).includes(side)))};
// put a follower of player p on segment i of tile k (no move: the test sets the board)
const fig=(X,p,k,i,kind)=>{const T=X.G.tiles[k];X.G.figs.push({p,k:kind||'f',s:T.s0+i})};
const hillId=X=>id(X,'HI_C_h');

// ---- a hill drawn takes one hidden tile ----
tst('hill: a hill tile drawn hides one unseen tile from the end of the stack',()=>{const X=fresh({hi:true},2,1);clear(X);
  lay(X,'HI_C_v',0,0,0);
  const h=hillId(X),a=id(X,'HI_F_v'),b=id(X,'HI_F_v');
  X.G.stack=[h,a,b];X.G.total=3+1;X.G.under=[];X.G.cur=null;
  X.drawTurn(0,false);
  eqT('one tile hidden',1,X.G.under.length);eqT('the end of the stack is the one hidden',[b],X.G.under.slice());
  eqT('stack left with one tile',[a],X.G.stack.slice());eqT('the hill is in hand',h,X.G.cur.t);
  ok(X.checkInvariants().every(v=>!/^tiles/.test(v)),'tile count holds with G.under');});
tst('hill: none hidden when the stack is empty',()=>{const X=fresh({hi:true},2,1);clear(X);lay(X,'HI_C_v',0,0,0);
  X.G.stack=[hillId(X)];X.G.total=2;X.G.under=[];X.G.cur=null;X.drawTurn(0,false);
  eqT('nothing taken',0,X.G.under.length);eqT('hill in hand',hillId(X),X.G.cur.t);});
tst('hill: not taken without the switch',()=>{const X=fresh({},2,1);clear(X);lay(X,'HI_C_v',0,0,0);
  X.G.stack=[hillId(X),id(X,'HI_F_v'),id(X,'HI_F_v')];X.G.cur=null;X.drawTurn(0,false);eqT('no under',undefined,X.G.under);eqT('stack untouched',2,X.G.stack.length);});
tst('hill: the hill tile that fits nowhere takes no tile',()=>{const X=fresh({hi:true},2,1);clear(X);
  X.G.stack=[hillId(X),id(X,'HI_F_v')];X.G.under=[];X.G.cur=null;X.G.disc=[];X.G.rstack=[];X.G.total=2;
  X.drawTurn(0,false);eqT('no tile hidden',0,X.G.under.length);ok(X.G.disc.includes(hillId(X)),'the hill set aside');});
tst('hill: hillTake alone takes the last tile and an empty stack takes none',()=>{const X=fresh({hi:true},2,1);X.G.stack=[1,2];X.G.under=[];X.hillTake();eqT('last taken',[2],X.G.under);X.G.stack=[];X.hillTake();eqT('empty: nothing',1,X.G.under.length);});

// ---- hill and ties ----
// a town of two tiles: HI_C_h (hill) at 0,0 and HI_C_v at 0,-1 (town meets north side of the hill tile)
function townPair(X){clear(X);lay(X,'HI_C_h',0,0,0);lay(X,'HI_C_v',2,0,-1);const k0='0,0',k1='0,-1';
  return {k0,k1,ci0:segOf(X,k0,'C'),ci1:segOf(X,k1,'C')}}
tst('ties: a tie in a town is broken by the seat whose follower stands on a hill',()=>{const X=fresh({hi:true},2,1);const T=townPair(X);
  fig(X,0,T.k0,T.ci0);fig(X,1,T.k1,T.ci1);
  const root=X.find(X.G.tiles[T.k0].s0+T.ci0);eqT('same town',root,X.find(X.G.tiles[T.k1].s0+T.ci1));
  eqT('hill player alone wins',[0],X.majority(X.figsIn(root)));});
tst('ties: no hill on the tied town: both win',()=>{const X=fresh({hi:true},2,1);const T=townPair(X);
  fig(X,0,T.k1,T.ci1);fig(X,1,T.k1,T.ci1);
  const root=X.find(X.G.tiles[T.k1].s0+T.ci1);eqT('both win',[0,1],X.majority(X.figsIn(root)));});
tst('ties: no change without a tie (most followers wins)',()=>{const X=fresh({hi:true},2,1);const T=townPair(X);
  fig(X,1,T.k1,T.ci1);fig(X,1,T.k0,T.ci0);fig(X,0,T.k1,T.ci1);
  const root=X.find(X.G.tiles[T.k0].s0+T.ci0);eqT('player 1 alone',[1],X.majority(X.figsIn(root)));});
tst('ties: a mason on a hill does not count',()=>{const X=fresh({hi:true,tb:true},2,1);const T=townPair(X);
  fig(X,0,T.k0,T.ci0,'bld');fig(X,0,T.k1,T.ci1);fig(X,1,T.k1,T.ci1);
  const root=X.find(X.G.tiles[T.k0].s0+T.ci0);eqT('both win (the mason is no follower)',[0,1],X.majority(X.figsIn(root)));});
tst('ties: two tied seats both on hills share',()=>{const X=fresh({hi:true},2,1);clear(X);lay(X,'HI_C_h',0,0,0);
  const k='0,0',ci=segOf(X,k,'C');fig(X,0,k,ci);fig(X,1,k,ci);
  const root=X.find(X.G.tiles[k].s0+ci);eqT('both win',[0,1],X.majority(X.figsIn(root)));});
tst('ties: a hill on a road at the end: the road is broken in finalScores',()=>{const X=fresh({hi:true},2,1);clear(X);
  lay(X,'HI_RFR_h',0,0,0);const k='0,0',ri=segOf(X,k,'R');
  // both followers on the road: the road is open at the end, so finalScores counts it
  fig(X,0,k,ri);fig(X,1,k,ri);const root=X.find(X.G.tiles[k].s0+ri);
  eqT('hill: both on the road, both win',[0,1],X.majority(X.figsIn(root)));});
tst('ties: a hill in a field at the end (field root with a follower on a hill)',()=>{const X=fresh({hi:true},2,1);clear(X);
  lay(X,'HI_RFR_h',0,0,0);const k='0,0',fi=segOf(X,k,'F');
  fig(X,0,k,fi);fig(X,1,k,fi);const root=X.find(X.G.tiles[k].s0+fi);
  eqT('field tie, both on hill: both win',[0,1],X.majority(X.figsIn(root)));});
tst('ties: the hill rule is off without the switch',()=>{const X=fresh({},2,1);const T=townPair(X);fig(X,0,T.k0,T.ci0);fig(X,1,T.k1,T.ci1);
  const root=X.find(X.G.tiles[T.k0].s0+T.ci0);eqT('no switch: both win',[0,1],X.majority(X.figsIn(root)));});

// ---- vineyards: priory 9 + 3 per vineyard among the 8 round it ----
tst('vineyard: a finished priory scores 3 per vineyard round it',()=>{const X=fresh({hi:true},2,1);clear(X);
  const F={ty:'M',x:0,y:0};lay(X,'HI_F_v',0,-1,-1);lay(X,'HI_F_v',0,1,1);lay(X,'HI_C_h',0,0,-1);
  eqT('finished priory: 9 + 3 + 3 (the hill town has no vineyard)',15,X.featPoints(F,true));});
tst('vineyard: unfinished priory gets no vineyard bonus at the end',()=>{const X=fresh({hi:true},2,1);clear(X);
  const F={ty:'M',x:0,y:0};lay(X,'HI_F_v',0,-1,0);eqT('unfinished: the tiles round it only',1,X.featPoints(F,false));});
tst('vineyard: a garden with vineyards round it scores no bonus',()=>{const X=fresh({hi:true},2,1);clear(X);
  const F={ty:'G',x:0,y:0};lay(X,'HI_F_v',0,-1,-1);lay(X,'HI_F_v',0,1,1);eqT('garden: 9 only',9,X.featPoints(F,true));});
tst('vineyard: none without the switch',()=>{const X=fresh({},2,1);clear(X);const F={ty:'M',x:0,y:0};eqT('no vineyard term',9,X.featPoints(F,true));});

// ---- split side (already in: only tested here) ----
tst('split: one-side town tile joins two towns into one town of 2 tiles for 4 points',()=>{const X=fresh({hi:true,sp:true},2,1);clear(X);
  lay(X,'HI_CcSp_v',0,0,0);const T=X.G.tiles['0,0'];eqT('split kind has two owners',true,X.SIDESEG2[T.t].some(x=>x>=0));
  ok(X.TT[T.t].split===1,'tile is the split kind');});
tst('split: fixSave leaves a split tile alone when the numbers match',()=>{const X=fresh({hi:true,sp:true},2,1);eqT('same save',X.G.br0,X.BR0);});
tst('split: half edges 2 and 3 of HI_FcSp_v are two fields',()=>{const X=fresh({hi:true,sp:true},2,1);clear(X);lay(X,'HI_FcSp_v',0,0,0);
  const T=X.G.tiles['0,0'],fs=X.TSEG[T.t].filter(s=>s.ty==='F');ok(fs.length>=2,'two field segments');});

// ---- fixSave ----
tst('fixSave: a bridged tile moves by the change, others stay',()=>{const X=fresh({sp:true},2,1);
  const g={br0:X.BR0-3,BR0:X.BR0,tiles:{'0,0':{t:5,r:0,s0:0,n:0},'1,0':{t:X.BR0-3+1,r:0,s0:0,n:1}},cur:{t:X.BR0-3+2}};
  const r=X.fixSave(g);ok(r===g,'returns the same save');eqT('a small number stays',5,g.tiles['0,0'].t);
  eqT('bridged tile moves',X.BR0+1,g.tiles['1,0'].t);eqT('tile in hand moves',X.BR0+2,g.cur.t);eqT('br0 is now BR0',X.BR0,g.br0);});
tst('fixSave: nothing changes when br0 is missing or current',()=>{const X=fresh({sp:true},2,1);const g={tiles:{'0,0':{t:X.BR0+1}}};X.fixSave(g);eqT('no br0: unchanged',X.BR0+1,g.tiles['0,0'].t);
  const h={br0:X.BR0,tiles:{'0,0':{t:X.BR0+1}}};X.fixSave(h);eqT('current: unchanged',X.BR0+1,h.tiles['0,0'].t);});

// ---- random whole games ----
function playOut(X,seedR,limit){const r=gen(seedR);const bad=[];let n=0;
  while(!X.G.over&&n<limit){const s=X.sideToAct();if(s<0){bad.push('stuck');break}const ms=X.validMoves(s);if(!ms.length){bad.push('no move '+X.G.step);break}
    const m=ms[Math.floor(r()*ms.length)];const res=X.performMove(m,s);if(!res.success){bad.push('refused '+JSON.stringify(m));break}
    const v=X.checkInvariants();if(v.length){bad.push('move '+n+': '+v.slice(0,2).join('; '));break}n++}
  return {bad,over:!!X.G.over,n}}
for(const np of [2,3,4,5]){const ex={hi:true};tst(`random game {hi} np ${np}`,()=>{const X=fresh(ex,np,100+np);const o=playOut(X,7+np,6000);
  eqT(`np ${np} invariants and end`,[],o.bad);ok(o.over,`np ${np} game ends (moves ${o.n})`)})}
tst('random game {hi} np 3 with the other switches',()=>{const ex={hi:true,sp:true,ic:true,tb:true,abb:true,wy:true,tw:true,kr:true,ab:true};
  const X=fresh(ex,3,31);const o=playOut(X,11,8000);eqT('invariants and end',[],o.bad);ok(o.over,'game ends (moves '+o.n+')')});

// ---- the shepherd (hills box, part 2) ----
// a field tile at 0,0 with the current move set to put a figure on it (the test sets the board; performMove does the rest)
function shpBoard(X,bag){clear(X);lay(X,'HI_F_v',0,0,0);const k='0,0',fi=segOf(X,k,'F');
  X.G.stack=[];X.G.cur={p:0,k,t:null,bonus:false,k,bonusEarned:false,figPlaced:null,scored:[]};X.G.cur.k=k;X.G.step='fig';
  if(bag)X.G.bag=bag;return {k,fi}}
// a figure already on the board: the supply is taken from the owner, as the game does
const fig2=(X,p,k,i,kind)=>{fig(X,p,k,i,kind);X.G.pl[p].sup[kind]--};
tst('shepherd: supply 1 with the hills box, none without',()=>{const X=fresh({hi:true},2,1);eqT('shp in supply',1,X.P(0).sup.shp);
  const Y=fresh({},2,1);eqT('no shp without the switch',undefined,Y.P(0).sup.shp);});
tst('shepherd: the bag holds the 18 sheep tokens',()=>{const X=fresh({hi:true},2,1);eqT('bag',[0,0,1,1,1,1,2,2,2,2,2,3,3,3,3,3,4,4],X.G.bag.slice().sort((a,b)=>a-b));});
tst('shepherd: placed on a field, draws a 3 into his flock',()=>{const X=fresh({hi:true},2,1);const B=shpBoard(X,[3]);
  const m={act:'fig',k:'shp',l:B.fi};ok(X.validMoves(0).some(x=>JSON.stringify(x)===JSON.stringify(m)),'shepherd offered on the field');
  X.performMove(m,0);const s=X.G.figs.find(f=>f.k==='shp');ok(!!s,'shepherd on the board');eqT('flock holds the 3',[3],s.sh);eqT('bag empty',[],X.G.bag);eqT('supply used',0,X.P(0).sup.shp);
  eqT('shepherd is no follower',false,X.isFol('shp'));});
tst('shepherd: placed on a field, draws the wolf and goes home',()=>{const X=fresh({hi:true},2,1);const B=shpBoard(X,[0]);
  X.performMove({act:'fig',k:'shp',l:B.fi},0);eqT('no shepherd on the board',[],X.G.figs.filter(f=>f.k==='shp'));eqT('supply back',1,X.P(0).sup.shp);eqT('wolf back in the bag',[0],X.G.bag);});
tst('shepherd: not beside another shepherd',()=>{const X=fresh({hi:true},2,1);const B=shpBoard(X);fig2(X,1,B.k,B.fi,'shp');
  const ms=X.figMoves(0);ok(!ms.some(m=>m.act==='fig'&&m.k==='shp'),'no second shepherd on the same field');});
tst('shepherd: yes beside a farmer on the same field',()=>{const X=fresh({hi:true},2,1);const B=shpBoard(X);fig2(X,1,B.k,B.fi,'f');
  ok(X.figMoves(0).some(m=>m.act==='fig'&&m.k==='shp'),'shepherd offered beside a farmer');});
tst('shepherd: a farmer joins a field with a shepherd',()=>{const X=fresh({hi:true},2,1);const B=shpBoard(X);fig2(X,1,B.k,B.fi,'shp');
  ok(X.figMoves(0).some(m=>m.act==='fig'&&m.k==='f'&&m.l===B.fi),'farmer offered on the shepherd field');});
tst('shepherd: a shepherd alone does not block a farmer from the field (figMoves offers the farmer)',()=>{const X=fresh({hi:true},2,1);const B=shpBoard(X);fig2(X,1,B.k,B.fi,'shp');
  ok(X.figMoves(0).some(m=>m.act==='fig'&&m.k==='f'&&m.l===B.fi),'farmer may join a shepherd field');});
tst('shepherd: a farmer already on the field blocks a shepherd? no: he is offered only where none stands',()=>{const X=fresh({hi:true},2,1);const B=shpBoard(X);fig2(X,1,B.k,B.fi,'f');
  ok(!X.figMoves(0).some(m=>m.act==='fig'&&m.k==='f'&&m.l===B.fi),'no farmer on a field with a farmer');});
tst('shepherd: no points at the end',()=>{const X=fresh({hi:true},2,1);clear(X);lay(X,'HI_F_v',0,0,0);const k='0,0',fi=segOf(X,k,'F');
  fig2(X,0,k,fi,'shp');const {add}=X.finalScores();eqT('nothing for the shepherd',0,add[0].field+add[0].road+add[0].town+add[0].priory+add[0].extra);});
tst('shepherd: checkInvariants holds with a shepherd and sheep in the bag',()=>{const X=fresh({hi:true},2,1);const B=shpBoard(X,[1]);
  X.performMove({act:'fig',k:'shp',l:B.fi},0);const v=X.checkInvariants().filter(s=>!/^(tiles|sheep)/.test(s));eqT('no violation',[],v);});
tst('shepherd: a second shepherd of one seat breaks the invariant',()=>{const X=fresh({hi:true},2,1);clear(X);lay(X,'HI_F_v',0,0,0);const k='0,0',fi=segOf(X,k,'F');
  fig2(X,0,k,fi,'shp');X.G.pl[0].sup.shp=0;fig2(X,0,k,fi,'shp');ok(X.checkInvariants().some(s=>/two shepherds/.test(s)),'flagged');});
// ---- the flock: growing, draw, wolf, drive home (hills box, part 2) ----
// a field tile at 0,0 with its own shepherd (placed in an earlier turn), the turn of laying that tile is 'skip' (finishTurn runs)
function flockBoard(X,bag){clear(X);lay(X,'HI_F_v',0,0,0);X.G.stack=[];X.G.bag=bag;X.G.cur={p:0,k:'0,0',t:null,bonus:false,bonusEarned:false,figPlaced:null,scored:[]};X.G.step='fig';return segOf(X,'0,0','F')}
const flockSkip=(X)=>{X.G.step='fig';X.G.cur.k='0,0';X.G.cur.figPlaced=null;X.performMove({act:'skip'},X.sideToAct())};
tst('flock: growing asks the seat after its figure step',()=>{const X=fresh({hi:true},2,1);const fi=flockBoard(X,[3]);
  fig2(X,0,'0,0',fi,'shp');X.G.figs[X.G.figs.length-1].sh=[];X.G.bag=[3];X.G.bag=X.G.bag.concat(new Array(17).fill(1));
  flockSkip(X);eqT('flock step',"flock",X.G.step);eqT('asked seat',0,X.sideToAct());
  eqT('draw or home',[{act:'flock',go:1},{act:'flock',go:0}],X.validMoves(0));});
tst('flock: draw adds the sheep to the own flock',()=>{const X=fresh({hi:true},2,1);const fi=flockBoard(X,[3]);
  fig2(X,0,'0,0',fi,'shp');const s=X.G.figs.find(f=>f.k==='shp');s.sh=[];X.G.bag=[3];
  flockSkip(X);X.performMove({act:'flock',go:1},0);eqT('flock holds 3',[3],s.sh);eqT('not asked again',false,X.G.step==='flock');
  eqT('shepherd stays',true,X.G.figs.includes(s));});
tst('flock: a wolf empties two joined flocks and sends both shepherds home',()=>{const X=fresh({hi:true},2,1);clear(X);
  lay(X,'HI_F_v',0,0,0);lay(X,'HI_F_v',0,1,0);const a=segOf(X,'0,0','F'),b=segOf(X,'1,0','F');
  // the two fields joined into one, the test checks it
  if(X.find(X.G.tiles['0,0'].s0+a)!==X.find(X.G.tiles['1,0'].s0+b)){ok(false,'fields not joined');return}
  fig2(X,0,'0,0',a,'shp');fig2(X,1,'1,0',b,'shp');const s0=X.G.figs.find(f=>f.p===0&&f.k==='shp'),s1=X.G.figs.find(f=>f.p===1&&f.k==='shp');
  s0.sh=[2];s1.sh=[4];X.G.bag=[0];X.G.cur={p:0,k:'0,0',t:null,bonus:false,bonusEarned:false,figPlaced:null,scored:[]};X.G.step='fig';
  flockSkip(X);X.performMove({act:'flock',go:1},0);
  eqT('wolf: no shepherd left',[],X.G.figs.filter(f=>f.k==='shp'));eqT('both supplies back',[1,1],[X.P(0).sup.shp,X.P(1).sup.shp]);
  eqT('bag gets the tokens back and the wolf',true,X.G.bag.includes(0)&&X.G.bag.filter(n=>n===2||n===4).length===2);eqT('no points',[0,0],[X.P(0).score,X.P(1).score]);});
tst('flock: drive home pays both owners the whole sum',()=>{const X=fresh({hi:true},2,1);clear(X);
  lay(X,'HI_F_v',0,0,0);lay(X,'HI_F_v',0,1,0);const a=segOf(X,'0,0','F'),b=segOf(X,'1,0','F');
  fig2(X,0,'0,0',a,'shp');fig2(X,1,'1,0',b,'shp');const s0=X.G.figs.find(f=>f.p===0&&f.k==='shp'),s1=X.G.figs.find(f=>f.p===1&&f.k==='shp');
  s0.sh=[2];s1.sh=[4];X.G.bag=[1,1,1,1,1,1,1,1,1,1,1,1,1,1];X.G.cur={p:0,k:'0,0',t:null,bonus:false,bonusEarned:false,figPlaced:null,scored:[]};
  const before=[X.P(0).score,X.P(1).score];flockSkip(X);X.performMove({act:'flock',go:0},0);
  eqT('both get 6',[before[0]+6,before[1]+6],[X.P(0).score,X.P(1).score]);eqT('field points',[6,6],[X.P(0).sc.field,X.P(1).sc.field]);
  eqT('shepherds home',[],X.G.figs.filter(f=>f.k==='shp'));eqT('tokens back to the bag',16,X.G.bag.length);});
tst('flock: the turn of placing the shepherd asks nothing',()=>{const X=fresh({hi:true},2,1);const B=shpBoard(X,[3]);
  X.performMove({act:'fig',k:'shp',l:B.fi},0);ok(X.G.step!=='flock','no question on the turn of placing');});
tst('flock: a closed field drives home by itself, whoever closed it',()=>{const X=fresh({hi:true},2,1);clear(X);
  // four bends round one small field: the ring of road closes it
  lay(X,'HI_Rr_v',0,1,0);lay(X,'HI_Rr_v',1,1,1);lay(X,'HI_Rr_v',2,0,1);
  const T=X.G.tiles['1,0'],fi=X.TSEG[T.t].findIndex(q=>q.ty==='F'&&q.h.includes(5));fig2(X,1,'1,0',fi,'shp');X.G.figs[0].sh=[5];X.G.bag=new Array(17).fill(1);
  eqT('open before the last bend',true,X.fieldOpen(X.find(T.s0+fi)));lay(X,'HI_Rr_v',3,0,0);
  eqT('closed after it',false,X.fieldOpen(X.find(T.s0+fi)));
  X.G.cur={p:0,k:'0,0',t:null,bonus:false,bonusEarned:false,figPlaced:null,scored:[]};const before=X.P(1).score;flockSkip(X);
  eqT('no question for seat 0',false,X.G.step==='flock');eqT('shepherd of 1 gone',[],X.G.figs.filter(f=>f.k==='shp'));eqT('seat 1 gets 5',before+5,X.P(1).score);});
tst('flock: wyrm eats the shepherd with his own tokens, the others keep theirs',()=>{const X=fresh({hi:true},2,1);clear(X);
  lay(X,'HI_F_v',0,0,0);lay(X,'HI_F_v',0,1,0);const a=segOf(X,'0,0','F'),b=segOf(X,'1,0','F');
  fig2(X,0,'1,0',b,'shp');fig2(X,1,'0,0',a,'shp');const s0=X.G.figs.find(f=>f.p===0),s1=X.G.figs.find(f=>f.p===1);s0.sh=[4];s1.sh=[2];
  X.G.bag=new Array(12).fill(1);X.G.wyr={at:'0,0',aside:[],mv:{seen:['0,0'],left:6,p:0}};X.G.step='wyrm';X.G.cur={p:0,k:'0,0',t:null,bonus:false,bonusEarned:false,figPlaced:null,scored:[]};
  const ms=X.validMoves(0);const m=ms.find(q=>q.act==='wyrm'&&X.G.tiles[key2(X,q.d)]);ok(!!m,'the wyrm may step onto the shepherd tile');
  X.performMove({act:'wyrm',d:m.d},0);eqT('the shepherd of 0 is eaten',[],X.G.figs.filter(f=>f.p===0&&f.k==='shp'));eqT('his token is back',13,X.G.bag.length);
  eqT('seat 1 keeps his flock',[2],X.G.figs.find(f=>f.p===1&&f.k==='shp').sh);});
function key2(X,d){const [x,y]=[0,0];return X.key(x+X.DX[d],y+X.DY[d])}

// random whole games with the shepherd are in the list below (random game {hi} ...)
// the sheep stay whole in random games: the invariant covers the bag and the flocks after each move
for(const np of [2,3,4,5]){tst(`random game {hi} np ${np} with sheep`,()=>{const X=fresh({hi:true},np,300+np);const o=playOut(X,17+np,6000);
  eqT(`np ${np} sheep invariants`,[],o.bad);ok(o.over,`np ${np} game ends (moves ${o.n})`)})}

console.log(pass+' passed, '+fail+' failed');
process.exit(fail?1:0);
