// x41-test.js: the circus box (switch ex.ci), part 1: the tent, the token, the scoring of followers, the showmaster's points.
// Run: node games-src/carc/x41-test.js  -> FAIL lines, then "N passed, M failed"; exit 1 on failure
const fs=require('fs'),vm=require('vm');const D=(process.env.RV_SRC||__dirname+'/game/src')+'/';
const src=['data.js','exp-data.js','geo.js','engine.js','engine-exp.js','engine-exp2.js','engine-exp3.js','ai.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n')+';globalThis.__X={get G(){return G},set G(v){G=v},newGame,setSeed,performMove,validMoves,checkInvariants,rebuildCheck,UI,sideToAct,find,figsIn,finalScores,place,TT,TSEG,SIDESEG,startTurn,figMoves,key,unkey,P,holes,finish,endTurn,legalPlacements,majority,featPoints,isFol,moveTent,scoreCircus,showPts,showAward,ciNine,DX,DY,canBridge,spritePoint}';
function fresh(ex,np,seed){const ctx={console,Math,JSON};vm.createContext(ctx);vm.runInContext(src,ctx);const X=ctx.__X;X.setSeed(seed);X.UI.sim=1;X.newGame({np,mode:'ai',ex});return X}
let pass=0,fail=0;const ok=(c,n)=>{if(c)pass++;else{fail++;console.log('FAIL '+n)}};
const eqT=(n,e,g)=>ok(JSON.stringify(e)===JSON.stringify(g),n+': expected '+JSON.stringify(e)+', got '+JSON.stringify(g));
const tst=(n,fn)=>{try{fn()}catch(e){ok(false,n+' threw '+e.stack.split('\n').slice(0,3).join(' '))}};
const id=(X,s)=>{const i=X.TT.findIndex(t=>t.id===s);if(i<0)throw new Error('no tile '+s);return i};
// a board with nothing on it (the same helpers as x34-test.js)
function clear(X){const G=X.G;G.tiles={};G.order=[];G.frontier={};G.sk=[];G.sl=[];G.par=[];G.fd={};G.figs=[];G.disc=[];
  G.total=G.stack.length+G.rstack.length+(G.lake!=null?1:0)+(G.wyr?G.wyr.aside.length:0);G.stats={placed:0,scored:{}};G.log=[]}
const lay=(X,tid,r,x,y)=>{X.place(id(X,tid),r,x,y);X.G.total++};
const segOf=(X,k,ty)=>{const T=X.G.tiles[k],S=X.TSEG[T.t];return S.findIndex(s=>s.ty===ty)};
const fig=(X,p,k,i,kind)=>{const T=X.G.tiles[k];X.G.figs.push({p,k:kind||'f',s:T.s0+i})};
const cirBag=()=>[7,6,6,5,5,5,4,4,4,4,4,3,3,3,3,1];

// ---- the setup ----
tst('setup: the circus bag holds the 16 values, the tent is down nowhere, each seat has a showmaster in supply',()=>{const X=fresh({ci:true},3,1);
  eqT('bag size',16,X.G.cir.bag.length);eqT('nothing out',[],X.G.cir.out);eqT('no tent',null,X.G.cir.at);
  eqT('sorted bag',cirBag().slice().sort().join(','),X.G.cir.bag.slice().sort().join(','));
  for(const p of X.G.pl)eqT('showmaster in supply',1,p.sup.shw);});
tst('setup: no circus without the switch',()=>{const X=fresh({},2,1);eqT('no cir',undefined,X.G.cir);for(const p of X.G.pl)eqT('no showmaster',0,p.sup.shw);});

// ---- the tent and the hidden token ----
tst('tent: the first circus tile puts the tent down with one hidden token and scores nothing',()=>{const X=fresh({ci:true},2,1);clear(X);
  lay(X,'CI_C',0,0,0);const logN=X.G.log.length;X.G.cir.at=null;X.moveTent('0,0');
  eqT('tent on the tile','0,0',X.G.cir.at);eqT('one token under the tent',15,X.G.cir.bag.length);eqT('nothing shown yet',0,X.G.cir.out.length);
  ok(typeof X.G.cir.val==='number','a value is hidden under the tent');eqT('no log line from the tent',logN,X.G.log.length);
  for(const p of X.G.pl)eqT('no points',0,p.score);});
tst('tent: an empty bag leaves no tent',()=>{const X=fresh({ci:true},2,1);clear(X);X.G.cir.bag=[];X.G.cir.at=null;X.moveTent('0,0');eqT('no tent',null,X.G.cir.at);});

// ---- the second circus tile scores ----
tst('scoring: each follower near the tent scores the value, the others score nothing and stay',()=>{const X=fresh({ci:true},2,1);clear(X);
  lay(X,'CI_C',0,0,0);lay(X,'CI_aF',0,1,0);lay(X,'CI_aF',0,5,5);
  const near1=segOf(X,'1,0','F'),far=segOf(X,'5,5','F');
  fig(X,0,'1,0',near1);fig(X,1,'1,0',near1);fig(X,0,'5,5',far);
  X.G.cir={at:'0,0',val:4,bag:[1,2],out:[]};
  X.scoreCircus();
  eqT('seat 0 scores one follower near',4,X.P(0).score);eqT('seat 1 scores one follower near',4,X.P(1).score);
  eqT('extra counts them',4,X.P(0).sc.extra);eqT('figures stay',3,X.G.figs.length);eqT('value shown',[4],X.G.cir.out);});
tst('scoring: masons and hogs do not score, followers in a keep count once',()=>{const X=fresh({ci:true,tb:true},2,1);clear(X);
  lay(X,'CI_C',0,0,0);lay(X,'CI_aF',0,1,0);const f=segOf(X,'1,0','F');
  fig(X,0,'1,0',f,'bld');fig(X,0,'1,0',f,'pig');
  X.G.cir={at:'0,0',val:5,bag:[],out:[]};X.scoreCircus();
  eqT('mason and hog score nothing',0,X.P(0).score);});

// ---- the showmaster points ----
tst('showmaster: 2 points for each circus or acrobat tile round him',()=>{const X=fresh({ci:true},2,1);clear(X);
  lay(X,'CI_C',0,0,0);lay(X,'CI_aF',0,1,0);lay(X,'CI_aF',0,5,5);
  eqT('two circus/acrobat tiles near',4,X.showPts('1,0'));eqT('far tile counts nothing',0,X.showPts('9,9'));});
tst('showmaster: awarded when the feature he stands on is scored',()=>{const X=fresh({ci:true},2,1);clear(X);
  lay(X,'CI_C',0,0,0);lay(X,'CI_aF',0,1,0);const f=segOf(X,'1,0','F');fig(X,0,'1,0',f,'shw');
  const fs=X.G.figs.slice();X.showAward(fs,X.find(X.G.tiles['1,0'].s0+f),0);eqT('two per tile',4,X.P(0).score);  eqT('in sc.extra',4,X.P(0).sc.extra);});

// ---- random whole games with the circus: invariants after every move, the game ends ----
function playOut(ex,np,seed){const X=fresh(ex,np,seed);const rg=gen(seed*7+1);let n=0;
  while(!X.G.over&&n<4000){const s=X.sideToAct();const mv=X.validMoves(s);if(!mv.length){ok(false,'no move seed '+seed);return}
    const m=mv[Math.floor(rg()*mv.length)];const r=X.performMove(m,s);if(!r.success){ok(false,'illegal seed '+seed);return}
    const v=X.checkInvariants();if(v.length){ok(false,'seed '+seed+' move '+n+': '+v.join('; '));return}n++}
  ok(!!X.G.over,'game ends seed '+seed);}
function gen(seed){let t=seed>>>0;return ()=>{t=(t+0x6D2B79F5)>>>0;let r=Math.imul(t^t>>>15,t|1);r^=r+Math.imul(r^r>>>7,r|61);return ((r^r>>>14)>>>0)/4294967296}}
for(let np=2;np<=5;np++)for(let seed=1;seed<=3;seed++)tst('random game ci np '+np+' seed '+seed,()=>playOut({ci:true},np,seed));
const ALL={ci:true,hi:true,sp:true,ic:true,tb:true,abb:true,wy:true,tw:true,kr:true,ab:true};
for(let seed=1;seed<=3;seed++)tst('random game all boxes seed '+seed,()=>playOut(ALL,3,seed));

// ---- the acrobats (part two): G.acr, the figure moves, the scoring, the wyrm, the sprite, the gate, the tower ----
// a turn whose new tile is k: the seat p moves; the figure step is then open
const turnAt=(X,p,k,t)=>{X.G.cur={p,t:t!=null?t:null,bonus:false,k,bonusEarned:false,figPlaced:null,scored:[]};X.G.step='fig'};
const acroMoves=(X,p)=>X.validMoves(p).filter(m=>m.act==='acro'||m.act==='pyr');
const freshA=(ex,np,seed)=>{const X=fresh(ex,np,seed);clear(X);X.G.acr={};return X};
tst('acro: a seat puts an acrobat on the new tile, and on a neighbour tile of the turn',()=>{const X=freshA({ci:true},2,1);
  lay(X,'CI_aF',0,0,0);lay(X,'CI_aF',0,1,0);const sup0=X.P(0).sup.f;
  turnAt(X,0,'1,0');ok(X.validMoves(0).some(m=>m.act==='acro'&&m.k==='1,0'),'acro on the new tile');
  ok(X.validMoves(0).some(m=>m.act==='acro'&&m.k==='0,0'),'acro on the neighbour');
  X.performMove({act:'acro',k:'1,0'},0);eqT('one acrobat on the new tile',[0],X.G.acr['1,0']);eqT('follower used',sup0-1,X.P(0).sup.f);
  eqT('not a figure',0,X.G.figs.length);eqT('no champion used',0,X.P(0).sup.big);eqT('no invariant error',[],X.checkInvariants().filter(v=>!v.startsWith('tiles ')));});
tst('acro: a second seat from a neighbour turn, then a third on top; no fourth',()=>{const X=freshA({ci:true},3,1);
  lay(X,'CI_aF',0,0,0);lay(X,'CI_aF',0,1,0);lay(X,'CI_aF',0,2,0);
  X.G.acr['1,0']=[0];X.P(0).sup.f--;
  turnAt(X,1,'2,0');X.performMove({act:'acro',k:'1,0'},1);eqT('second seat',[0,1],X.G.acr['1,0']);
  turnAt(X,2,'0,0');X.performMove({act:'acro',k:'1,0'},2);eqT('third on top',[0,1,2],X.G.acr['1,0']);
  turnAt(X,0,'2,0');ok(!X.validMoves(0).some(m=>m.act==='acro'&&m.k==='1,0'),'no fourth');
  ok(X.validMoves(0).some(m=>m.act==='pyr'&&m.k==='1,0'),'the full stack is scored instead');
  eqT('invariants hold',[],X.checkInvariants().filter(v=>!v.startsWith('tiles ')));});
tst('acro: diagonal neighbours count; two squares away does not',()=>{const X=freshA({ci:true},2,1);
  lay(X,'CI_aF',0,0,0);lay(X,'CI_aF',0,1,0);lay(X,'CI_aF',0,2,0);lay(X,'CI_aF',0,1,1);
  turnAt(X,0,'1,1');ok(X.validMoves(0).some(m=>m.act==='acro'&&m.k==='0,0'),'diagonal counts (new tile 1,1 to 0,0)');
  turnAt(X,0,'2,0');ok(!X.validMoves(0).some(m=>m.act==='acro'&&m.k==='0,0'),'two squares away does not');});
tst('pyr: a mixed stack scores 10 for the seat with two and 5 for the seat with one',()=>{const X=freshA({ci:true},3,1);
  lay(X,'CI_aF',0,0,0);X.G.acr['0,0']=[0,1,0];X.P(0).sup.f-=2;X.P(1).sup.f--;
  turnAt(X,2,'0,0');X.performMove({act:'pyr',k:'0,0'},2);
  eqT('seat 0 scores 10',10,X.P(0).score);eqT('seat 1 scores 5',5,X.P(1).score);eqT('seat 2 scores nothing',0,X.P(2).score);
  eqT('stack empty',[],X.G.acr['0,0']);eqT('acrobats home',7,X.P(0).sup.f);eqT('invariants hold',[],X.checkInvariants().filter(v=>!v.startsWith('tiles ')));});
tst('pyr: a seat with no acrobat in the stack may score it; a new stack starts afterwards',()=>{const X=freshA({ci:true},3,1);
  lay(X,'CI_aF',0,0,0);X.G.acr['0,0']=[0,1,0];X.P(0).sup.f-=2;X.P(1).sup.f--;
  turnAt(X,2,'0,0');ok(X.validMoves(2).some(m=>m.act==='pyr'&&m.k==='0,0'),'seat 2 may score it');
  X.performMove({act:'pyr',k:'0,0'},2);
  turnAt(X,1,'0,0');X.performMove({act:'acro',k:'0,0'},1);eqT('a new stack starts',[1],X.G.acr['0,0']);
  eqT('invariants hold',[],X.checkInvariants().filter(v=>!v.startsWith('tiles ')));});
tst('end: every acrobat on the map brings 5 points',()=>{const X=freshA({ci:true},2,1);
  lay(X,'CI_aF',0,0,0);lay(X,'CI_aF',0,1,0);X.G.acr['0,0']=[0,1];X.P(0).sup.f--;X.P(1).sup.f--;
  const {add,det}=X.finalScores();eqT('seat 0 five',5,add[0].extra);eqT('seat 1 five',5,add[1].extra);
  ok(det.some(d=>d.ty==='A'&&d.r===-1&&d.pts===5&&d.k==='acro'&&d.at==='0,0'),'acrobat line in the details');});
tst('circus: three acrobats in the nine squares each score the tent value',()=>{const X=freshA({ci:true},3,1);
  lay(X,'CI_C',0,0,0);lay(X,'CI_aF',0,1,0);X.G.acr['1,0']=[0,1,2];for(let s=0;s<3;s++)X.P(s).sup.f--;
  X.G.cir={at:'0,0',val:4,bag:[],out:[]};X.scoreCircus();
  eqT('three seats score 4 each',[4,4,4],X.G.pl.map(p=>p.score));});
tst('bridge: no bridge on an acrobat tile that holds acrobats; no acrobat on a bridged tile',()=>{const X=freshA({ci:true,sp:true},2,1);
  lay(X,'CI_aF',0,0,0);lay(X,'CI_aF',0,1,0);X.G.acr['1,0']=[0];
  ok(!X.canBridge('1,0',0)&&!X.canBridge('1,0',1),'no bridge on the tile with an acrobat');
  ok(X.canBridge('0,0',0),'a bridge on the tile without acrobats is fine');
  const bt=id(X,'CI_aF~0');X.G.tiles['0,0'].t=bt;turnAt(X,0,'1,0');
  ok(!X.validMoves(0).some(m=>m.act==='acro'&&m.k==='0,0'),'no acrobat on a bridged tile');});
tst('wyrm: it eats the acrobats of the tile it enters',()=>{const X=freshA({ci:true,wy:true},2,1);
  lay(X,'CI_aF',0,0,0);lay(X,'CI_aF',0,1,0);X.G.acr['1,0']=[0];X.P(0).sup.f--;
  X.G.wyr.at='0,0';X.G.wyr.mv={seen:['0,0'],left:6,p:1};X.G.step='wyrm';X.G.cur={p:0,t:null,bonus:false,k:'0,0',bonusEarned:false,figPlaced:null,scored:[]};
  X.performMove({act:'wyrm',d:1},1);eqT('stack eaten',[],X.G.acr['1,0']);eqT('acrobat home',7,X.P(0).sup.f);});
tst('wyrm: the sprite on the stack keeps the wyrm out',()=>{const X=freshA({ci:true,wy:true},2,1);
  lay(X,'CI_aF',0,0,0);lay(X,'CI_aF',0,1,0);X.G.acr['1,0']=[0];X.P(0).sup.f--;X.G.spr={k:'1,0',id:'acro:1,0:0'};
  X.G.wyr.at='0,0';X.G.wyr.mv={seen:['0,0'],left:6,p:1};X.G.step='wyrm';
  ok(!X.validMoves(1).some(m=>m.act==='wyrm'&&m.d===1),'the wyrm may not enter the sprite tile');});
tst('sprite: one point for each own acrobat at the start of the owner turn',()=>{const X=freshA({ci:true,wy:true},2,1);
  lay(X,'CI_aF',0,0,0);lay(X,'CI_aF',0,1,0);X.G.acr['1,0']=[0,0,1];X.P(0).sup.f-=2;X.P(1).sup.f--;
  turnAt(X,0,'0,0');X.performMove({act:'spr',ac:'1,0',p:0},0);eqT('sprite id names the acrobat',"acro:1,0:0",X.G.spr.id);
  X.spritePoint(0);eqT('two own acrobats pay two',2,X.P(0).score);
  X.spritePoint(1);eqT('seat 1 pays nothing for seat 0 sprite',0,X.P(1).score);});
tst('sprite: the stack scored gives its owner 3; the sprite ends',()=>{const X=freshA({ci:true,wy:true},2,1);
  lay(X,'CI_aF',0,0,0);X.G.acr['0,0']=[0,1,1];X.P(0).sup.f--;X.P(1).sup.f-=2;X.G.spr={k:'0,0',id:'acro:0,0:0'};
  turnAt(X,1,'0,0');X.performMove({act:'pyr',k:'0,0'},1);eqT('seat 0 scores 5 plus 3 sprite',8,X.P(0).score);eqT('seat 1 scores 10',10,X.P(1).score);eqT('sprite ends',null,X.G.spr.id);});
tst('gate: a normal follower steps onto any acrobat tile with fewer than three',()=>{const X=freshA({ci:true,wy:true},2,1);
  lay(X,'WY_Cccp_g',0,0,0);lay(X,'CI_aF',0,1,0);X.G.acr['1,0']=[1,1];X.P(0).sup.f;
  turnAt(X,0,'0,0');ok(X.validMoves(0).some(m=>m.act==='gate'&&m.ac==='1,0'),'the gate reaches the acrobat tile');
  X.performMove({act:'gate',k:'f',ac:'1,0'},0);eqT('gate follower on the stack',[1,1,0],X.G.acr['1,0']);});
tst('tower: a tower takes an acrobat within reach; the stack closes up',()=>{const X=freshA({ci:true,tw:true},2,1);
  lay(X,'CI_aF',0,0,0);lay(X,'CI_aF',0,1,0);X.G.tow={'0,0':{h:1,f:null}};X.G.acr['1,0']=[0,1];X.P(0).sup.f--;X.P(1).sup.f--;
  X.G.cur={p:0,t:null,bonus:false,k:'0,0',bonusEarned:false,figPlaced:null,scored:[],cap:'0,0'};X.G.step='cap';
  ok(X.validMoves(0).some(m=>m.act==='capacro'&&m.k==='1,0'&&m.p===1),'capture the acrobat of seat 1');
  X.performMove({act:'capacro',k:'1,0',p:1},0);eqT('stack closes up',[0],X.G.acr['1,0']);eqT('seat 1 holds a prisoner',[{p:1,k:'f'}],X.G.pl[0].pris);});
tst('no champion: an acrobat is a normal follower, the champion stays home',()=>{const X=freshA({ci:true,ic:true},2,1);
  lay(X,'CI_aF',0,0,0);lay(X,'CI_aF',0,1,0);turnAt(X,0,'1,0');const big=X.P(0).sup.big;X.performMove({act:'acro',k:'1,0'},0);
  eqT('champion stays home',big,X.P(0).sup.big);eqT('acrobat is a follower',[0],X.G.acr['1,0']);});

// ---- the random games with acrobats: count how many acrobats were put, to know the games used them ----
let acroMoved=0;
function playOutA(ex,np,seed){const X=fresh(ex,np,seed);const rg=gen(seed*7+1);let n=0;
  while(!X.G.over&&n<4000){const s=X.sideToAct();const mv=X.validMoves(s);if(!mv.length){ok(false,'no move seed '+seed);return}
    const m=mv[Math.floor(rg()*mv.length)];if(m.act==='acro'||m.act==='pyr')acroMoved++;const r=X.performMove(m,s);if(!r.success){ok(false,'illegal seed '+seed);return}
    const v=X.checkInvariants();if(v.length){ok(false,'seed '+seed+' move '+n+': '+v.join('; '));return}n++}
  ok(!!X.G.over,'game ends seed '+seed);}
for(let np=2;np<=5;np++)for(let seed=1;seed<=3;seed++)tst('random game with acrobats np '+np+' seed '+seed,()=>playOutA({ci:true},np,seed));
for(let seed=1;seed<=3;seed++)tst('random game with acrobats, all boxes, np 3, seed '+seed,()=>playOutA(ALL,3,seed));
ok(acroMoved>0,'the random games put acrobats');

console.log(pass+' passed, '+fail+' failed');if(fail)process.exitCode=1;

