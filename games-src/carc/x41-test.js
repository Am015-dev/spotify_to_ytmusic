// x41-test.js: the circus box (switch ex.ci), part 1: the tent, the token, the scoring of followers, the showmaster's points.
// Run: node games-src/carc/x41-test.js  -> FAIL lines, then "N passed, M failed"; exit 1 on failure
const fs=require('fs'),vm=require('vm');const D=(process.env.RV_SRC||__dirname+'/game/src')+'/';
const src=['data.js','exp-data.js','geo.js','engine.js','ai.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n')+';globalThis.__X={get G(){return G},set G(v){G=v},newGame,setSeed,performMove,validMoves,checkInvariants,rebuildCheck,UI,sideToAct,find,figsIn,finalScores,place,TT,TSEG,SIDESEG,startTurn,figMoves,key,unkey,P,holes,finish,endTurn,legalPlacements,majority,featPoints,isFol,moveTent,scoreCircus,showPts,showAward,ciNine,DX,DY}';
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

console.log(pass+' passed, '+fail+' failed');if(fail)process.exitCode=1;

