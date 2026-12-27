// small9-test.js: the orchards (switch tr). The loader and helpers follow small4-test.js.
// Tree tiles: TR_F (tree 1), TR_C (2), TR_Rr (3), TR_RFR (4), TR_CFc (5), TR_CRr (6). FL_F6 is all fields, no tree.
// Run: node games-src/carc/small9-test.js  -> FAIL lines, then "N passed, M failed"; exit 1 on failure
const fs=require('fs'),vm=require('vm');const D=(process.env.RV_SRC||__dirname+'/game/src')+'/';
const src=['data.js','exp-data.js','../../test-faces.js','geo.js','engine.js','engine-exp.js','engine-exp2.js','engine-exp3.js','ai.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n')+';globalThis.__X={get G(){return G},set G(v){G=v},newGame,setSeed,performMove,validMoves,checkInvariants,UI,sideToAct,find,figsIn,figMoves,place,TT,TSEG,SIDESEG,key,P,unkey,DX,DY,isLegal,finalScores};';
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
const fruitOf=(X,k)=>X.G.fru[k];
const sumV=X=>Object.values(X.G.fru).reduce((a,F)=>a+F.v.length,0);
// a tree tile at 0,0 with its tokens made, and seat 0 on it with a follower on its field
function treeTurn(X,tile){clear(X);if(X.G.fru)X.G.fru={};lay(X,tile||'TR_F',0,0,0);X.ev('trInit("0,0")');turnOn(X,'0,0',0);putFig(X,0,sOf(X,'0,0','F'));X.G.cur.figPlaced={k:'f',l:segOf(X,'0,0','F')}}

// ---- the switch ----
tst('tr off: no fruit state at all',()=>{const X=fresh({},2,1);ok(X.G.fru===undefined,'no G.fru');ok(X.G.frS===undefined,'no G.frS');ok(X.G.pl[0].frt===undefined,'no p.frt')});
tst('tr off: a tree tile laid makes no tokens and no fruit step',()=>{const X=fresh({},2,1);clear(X);lay(X,'TR_F',0,0,0);turnOn(X,'0,0',0);putFig(X,0,sOf(X,'0,0','F'));X.G.cur.figPlaced={k:'f',l:segOf(X,'0,0','F')};X.ev('preFig()');ok(X.G.fru===undefined,'no fru after preFig');ok(X.G.step!=='fruit','no fruit step');});
tst('tr on: state keys exist, each seat has six counters',()=>{const X=fresh({tr:true},2,1);ok(X.G.fru&&typeof X.G.fru==='object','G.fru');eqT('frS',0,X.G.frS);X.G.pl.forEach(p=>eqT('frt',[0,0,0,0,0,0],p.frt))});
tst('tr on: the set is named Orchards',()=>{const X=fresh({tr:true},2,1);ok(X.G.log.some(l=>/Orchards/.test(l.t)),'Orchards in the start log');});

// ---- the tokens ----
tst('tokens: a laid tree tile gets four tokens of its fruit, values 5,4,3,2',()=>{const X=fresh({tr:true},2,1);treeTurn(X,'TR_RFR');
  const F=fruitOf(X,'0,0');eqT('fruit is the tree number',4,F.f);eqT('values',[2,3,4,5],F.v.slice().sort((a,b)=>a-b));eqT('four tokens',4,F.v.length);});
tst('tokens: made once per tile (a second call keeps the same tokens)',()=>{const X=fresh({tr:true},2,2);treeTurn(X,'TR_CFc');const a=JSON.stringify(fruitOf(X,'0,0'));X.ev('trInit("0,0")');X.ev('preFig()');eqT('unchanged',a,JSON.stringify(fruitOf(X,'0,0')));});
tst('tokens: the tokens are plain JSON (no object references in G)',()=>{const X=fresh({tr:true},2,3);treeTurn(X,'TR_C');const s=JSON.stringify(X.G);eqT('round trip',s,JSON.stringify(JSON.parse(s)));});
tst('tokens: a field tile gets none',()=>{const X=fresh({tr:true},2,4);clear(X);lay(X,'FL_F6',0,0,0);turnOn(X,'0,0',0);X.ev('preFig()');eqT('no tokens',0,sumV(X));});
tst('tokens: each tree tile of the six gets its own fruit number',()=>{const X=fresh({tr:true},2,5);const want={TR_F:1,TR_C:2,TR_Rr:3,TR_RFR:4,TR_CFc:5,TR_CRr:6};
  for(const t in want){treeTurn(X,t);eqT(t+' fruit',want[t],fruitOf(X,'0,0').f)}});

// ---- the step ----
tst('step: a figure on a tree tile starts the fruit step',()=>{const X=fresh({tr:true},2,6);treeTurn(X);X.ev('finishTurn()');eqT('step fruit','fruit',X.G.step);});
tst('step: no figure on the new tile means no fruit step',()=>{const X=fresh({tr:true},2,7);treeTurn(X);X.G.figs=[];X.G.pl[0].sup.f=7;X.G.cur.figPlaced=null;X.ev('finishTurn()');ok(X.G.step!=='fruit','no step');});
tst('step: a figure on a tree neighbour tile starts it (new tile beside a tree)',()=>{const X=fresh({tr:true},2,8);clear(X);lay(X,'TR_F',0,0,0);X.ev('trInit("0,0")');lay(X,'FL_F6',0,1,0);
  turnOn(X,'1,0',0);putFig(X,0,sOf(X,'1,0','F'));X.G.cur.figPlaced={k:'f',l:segOf(X,'1,0','F')};X.ev('finishTurn()');eqT('step fruit','fruit',X.G.step);});
tst('step: a figure on a tile far from any tree gives no step',()=>{const X=fresh({tr:true},2,9);clear(X);lay(X,'TR_F',0,0,0);X.ev('trInit("0,0")');lay(X,'FL_F6',0,3,0);
  turnOn(X,'3,0',0);putFig(X,0,sOf(X,'3,0','F'));X.G.cur.figPlaced={k:'f',l:segOf(X,'3,0','F')};X.ev('finishTurn()');ok(X.G.step!=='fruit','no step');});
tst('step: no step when the only move would be nofruit',()=>{const X=fresh({tr:true},2,10);treeTurn(X);X.G.fru['0,0'].v=[];X.ev('finishTurn()');ok(X.G.step!=='fruit','no step with no tokens and nothing held');});
tst('step: the fruit step is once a turn (the flag is set when it is asked)',()=>{const X=fresh({tr:true},2,11);treeTurn(X);X.ev('finishTurn()');eqT('asked',1,X.G.cur.frDone);X.performMove({act:'nofruit'},0);ok(X.G.step!=='fruit','step over');});
tst('step: moves are the tree harvests, the sales and nofruit',()=>{const X=fresh({tr:true},2,12);treeTurn(X);X.ev('finishTurn()');
  const m=X.validMoves(0);ok(m.some(x=>x.act==='fruit'&&x.k==='0,0'),'harvest from 0,0');ok(m.some(x=>x.act==='nofruit'),'nofruit');eqT('no sale with nothing held',0,m.filter(x=>x.act==='sell').length);});
tst('step: sale moves list every set of 1 to 4 fruits held, sorted',()=>{const X=fresh({tr:true},2,13);treeTurn(X);X.G.pl[0].frt=[1,1,1,1,0,0];X.ev('finishTurn()');
  const s=X.validMoves(0).filter(x=>x.act==='sell').map(x=>x.set.join(''));eqT('15 sets',15,s.length);ok(s.includes('1234'),'the four');ok(s.includes('3'),'a single');ok(!s.some(z=>z.length>4),'no more than four');});
tst('step: a sale needs fruit the seat holds',()=>{const X=fresh({tr:true},2,14);treeTurn(X);X.G.pl[0].frt=[0,2,0,0,0,0];X.ev('finishTurn()');
  eqT('one kind, one set',[[2]],X.validMoves(0).filter(x=>x.act==='sell').map(x=>x.set));});
tst('step: sideToAct is the active seat',()=>{const X=fresh({tr:true},2,15);treeTurn(X);X.ev('finishTurn()');eqT('seat 0',0,X.sideToAct());});

// ---- harvest ----
tst('harvest: the top token pays its value at once (extra) and goes to the seat',()=>{const X=fresh({tr:true},2,16);treeTurn(X);X.ev('finishTurn()');
  const top=X.G.fru['0,0'].v[0];const before=X.G.pl[0].sc.extra;const r=X.performMove({act:'fruit',k:'0,0'},0);eqT('accepted',true,r.success);
  eqT('paid the top',before+top,X.G.pl[0].sc.extra);eqT('kept one, in slot 0 (TR_F is fruit 1)',1,X.G.pl[0].frt[0]);eqT('three left',3,X.G.fru['0,0'].v.length);ok(X.G.step!=='fruit','step over');});
tst('harvest: the seat counts the token under its fruit (tree 1 counts in slot 0)',()=>{const X=fresh({tr:true},2,17);treeTurn(X,'TR_F');X.ev('finishTurn()');X.performMove({act:'fruit',k:'0,0'},0);eqT('slot 0',1,X.G.pl[0].frt[0]);});
tst('harvest: an empty tree is no harvest',()=>{const X=fresh({tr:true},2,18);treeTurn(X);X.G.fru['0,0'].v=[];X.G.pl[0].frt=[0,0,0,0,0,0];X.ev('finishTurn()');ok(!X.validMoves(0).some(x=>x.act==='fruit'),'no fruit move');});
tst('harvest: the tile beside a tree is a harvest source too (its tree tile counts)',()=>{const X=fresh({tr:true},2,19);clear(X);lay(X,'TR_C',0,0,0);X.ev('trInit("0,0")');lay(X,'FL_F6',0,1,0);
  turnOn(X,'1,0',0);putFig(X,0,sOf(X,'1,0','F'));X.G.cur.figPlaced={k:'f',l:segOf(X,'1,0','F')};X.ev('finishTurn()');ok(X.validMoves(0).some(x=>x.act==='fruit'&&x.k==='0,0'),'harvest from the tree beside');});

// ---- sale ----
tst('sale: 1, 2, 3, 4 kinds give 3, 6, 10, 15 points, and the tokens leave the game',()=>{for(const [set,pts] of [[[1],3],[[1,2],6],[[1,2,3],10],[[1,2,3,4],15]]){
  const X=fresh({tr:true},2,20);treeTurn(X);X.G.pl[0].frt=[1,1,1,1,0,0];X.ev('finishTurn()');const before=X.G.pl[0].sc.extra;
  const r=X.performMove({act:'sell',set},0);eqT('accepted '+set,true,r.success);eqT('points '+set,before+pts,X.G.pl[0].sc.extra);
  eqT('tokens left the seat',4-set.length,X.G.pl[0].frt.reduce((a,b)=>a+b,0));eqT('sold count',set.length,X.G.frS);}});
tst('sale: nofruit leaves everything as it was',()=>{const X=fresh({tr:true},2,21);treeTurn(X);X.ev('finishTurn()');const a=JSON.stringify([X.G.fru,X.G.pl[0].frt,X.G.pl[0].sc]);
  X.performMove({act:'nofruit'},0);eqT('unchanged',a,JSON.stringify([X.G.fru,X.G.pl[0].frt,X.G.pl[0].sc]));ok(X.G.step!=='fruit','step over');});

// ---- invariants ----
tst('invariant: tokens on trees + held + sold = 4 per tree tile laid',()=>{const X=fresh({tr:true},2,22);treeTurn(X);X.ev('finishTurn()');eqT('clean',[],X.checkInvariants().filter(s=>/^fruit/.test(s)));
  X.performMove({act:'fruit',k:'0,0'},0);eqT('clean after harvest',[],X.checkInvariants().filter(s=>/^fruit/.test(s)));});
tst('invariant: a lost token is reported',()=>{const X=fresh({tr:true},2,23);treeTurn(X);X.G.fru['0,0'].v.pop();ok(X.checkInvariants().some(s=>/^fruit/.test(s)),'reported');});

// ---- final scoring ----
tst('final: a held token scores 1 point (extra, with a det entry)',()=>{const X=fresh({tr:true},2,24);treeTurn(X);X.G.pl[0].frt=[2,0,1,0,0,0];
  const f=X.finalScores();eqT('extra',3,f.add[0].extra);ok(f.det.some(d=>d.ty==='FR'&&d.pts===3&&d.win[0]===0),'det entry');});
tst('final: no held token, no fruit points',()=>{const X=fresh({tr:true},2,25);const f=X.finalScores();eqT('extra 0',0,f.add[0].extra);ok(!f.det.some(d=>d.ty==='FR'),'no det');});

// ---- random whole games ----
function playOut(X,seed,label){const r=gen(seed);let n=0;let bad=null;
  while(!X.G.over&&n<20000){const ms=X.validMoves();if(!ms.length){bad='no move at '+X.G.step;break}
    const m=ms[Math.floor(r()*ms.length)];const s=X.sideToAct();const res=X.performMove(m,s);n++;
    if(!res.success){bad='move refused '+JSON.stringify(m);break}
    const v=X.checkInvariants();if(v.length){bad='after '+JSON.stringify(m)+': '+v.join('; ');break}}
  ok(!bad,label+' '+(bad||''));ok(X.G.over,label+' ends (moves '+n+')');return n}
const T0=Date.now();
for(let np=2;np<=5;np++){tst('random game np '+np,()=>{playOut(fresh({tr:true},np,100+np),100+np,'orchards np'+np)})}
tst('random game np 3 with the other switches',()=>{playOut(fresh({tr:true,ic:true,tb:true,wy:true,tw:true,ab:true,sp:true,hi:true,rb:true,cs:true},3,777),777,'mixed np3')});
const secs=(Date.now()-T0)/1000;ok(secs<40,'under 40 seconds ('+secs+')');
console.log(`${pass} passed, ${fail} failed`);process.exit(fail?1:0);
