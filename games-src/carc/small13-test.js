// small13-test.js: the lookout towers (switch lo). The loader and helpers follow small4-test.js.
// A lookout tile (flag look 1 to 5) pays its seats when a road or town of that tile is finished and a follower stands on that tile's own segment.
// Run: node games-src/carc/small13-test.js  -> FAIL lines, then "N passed, M failed"; exit 1 on failure
const fs=require('fs'),vm=require('vm');const D=(process.env.RV_SRC||__dirname+'/game/src')+'/';
const src=['data.js','exp-data.js','../../test-faces.js','geo.js','engine.js','engine-exp.js','engine-exp2.js','engine-exp3.js','ai.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n')+';globalThis.__X={get G(){return G},set G(v){G=v},newGame,setSeed,performMove,validMoves,checkInvariants,UI,sideToAct,find,figsIn,figMoves,place,TT,TSEG,SIDESEG,key,P,unkey,DX,DY,isLegal,endGame,pay,completeNow,lookPts,lookDo,scoreAfter};';
// the die: rnd is wrapped so that its next call returns the value set by force(); the game's own generator otherwise
function fresh(ex,np,seed){const ctx={console,Math,JSON};vm.createContext(ctx);vm.runInContext(src,ctx);
  vm.runInContext('var __ov=null;var __r0=rnd;rnd=function(n){if(__ov!==null){var v=__ov;__ov=null;return v}return __r0(n)};',ctx);
  const X=ctx.__X;X.setSeed(seed);X.UI.sim=1;X.newGame({np,mode:'ai',ex});X.force=v=>{vm.runInContext('__ov='+v,ctx)};return X}
function gen(seed){let t=seed>>>0;return ()=>{t=(t+0x6D2B79F5)>>>0;let r=Math.imul(t^t>>>15,t|1);r^=r+Math.imul(r^r>>>7,r|61);return ((r^r>>>14)>>>0)/4294967296}}
let pass=0,fail=0;const ok=(c,n)=>{if(c)pass++;else{fail++;console.log('FAIL '+n)}};
const eqT=(n,e,g)=>ok(JSON.stringify(e)===JSON.stringify(g),n+': expected '+JSON.stringify(e)+', got '+JSON.stringify(g));
const tst=(n,fn)=>{try{fn()}catch(e){ok(false,n+' threw '+e.stack.split('\n').slice(0,3).join(' '))}};
const id=(X,s)=>{const i=X.TT.findIndex(t=>t.id===s);if(i<0)throw new Error('no tile '+s);return i};
// a board with nothing on it
function clear(X){const G=X.G;G.tiles={};G.order=[];G.frontier={};G.sk=[];G.sl=[];G.par=[];G.fd={};G.figs=[];G.disc=[];
  G.total=G.stack.length+G.rstack.length+(G.lake!=null?1:0)+(G.wyr?G.wyr.aside.length:0);G.stats={placed:0,scored:{}};G.log=[]}
const lay=(X,tid,r,x,y)=>{X.place(id(X,tid),r,x,y);X.G.total++};
const segOf=(X,k,ty)=>{const T=X.G.tiles[k],S=X.TSEG[T.t];return S.findIndex(s=>s.ty===ty)};
const sOf=(X,k,ty)=>X.G.tiles[k].s0+segOf(X,k,ty);
// a figure of seat p on global segment s (the supply is taken, as the game does)
const putFig=(X,p,s,kind)=>{X.G.figs.push({p,k:kind||'f',s});X.G.pl[p].sup[kind||'f']--};
// a turn in progress on tile k for seat p (the stack is empty, so the game ends when the turn ends)
function turnOn(X,k,p){X.G.stack=[];X.G.cur={p,t:X.G.tiles[k].t,k,bonus:false,bonusEarned:false,figPlaced:null,scored:[]};X.G.step='fig'}
const logHas=(X,re)=>X.G.log.some(l=>re.test(l.t));
// the lookout tile LO_Rr (look 1, road) on 0,0 with its turn, and seat 0 with one follower on its road
const roadKit=(X,ex)=>{clear(X);lay(X,'LO_Rr',0,0,0);turnOn(X,'0,0',0)};

// ---- the switch and the state keys ----
tst('lo off: a lookout tile with a follower on its road pays nothing and adds no state',()=>{const X=fresh({},2,1);roadKit(X);
  putFig(X,0,sOf(X,'0,0','R'));X.completeNow(X.find(sOf(X,'0,0','R')));
  eqT('no look points',0,X.G.pl[0].sc.extra);ok(!('lookS' in X.G.cur),'no lookS key on the turn');eqT('no look log',false,logHas(X,/lookout tower/));});
tst('lo on: the lookout points come from a seat with a follower on the road',()=>{const X=fresh({lo:true},2,1);roadKit(X);
  putFig(X,0,sOf(X,'0,0','R'));X.completeNow(X.find(sOf(X,'0,0','R')));eqT('extra 2 (one follower, look 1)',2,X.G.pl[0].sc.extra);});

// ---- no figure ever stands on the tower ----
tst('lo on: the field of a lookout tile takes a farmer, the tower itself is no place',()=>{const X=fresh({lo:true},2,1);clear(X);lay(X,'LO_Cc',0,0,0);turnOn(X,'0,0',0);
  const T=X.TSEG[id(X,'LO_Cc')];eqT('places: town and field only',T.map((s,i)=>i),[...new Set(X.figMoves(0).filter(m=>m.act==='fig').map(m=>m.l))].sort());});
tst('lo off: the same field takes a follower',()=>{const X=fresh({},2,1);clear(X);lay(X,'LO_Cc',0,0,0);turnOn(X,'0,0',0);
  const F=segOf(X,'0,0','F');ok(X.figMoves(0).some(m=>m.act==='fig'&&m.l===F),'a follower is offered on the field with the switch off');});
tst('road: a seat with a follower on the lookout road is paid the look 1 points, before the road',()=>{const X=fresh({lo:true},2,1);roadKit(X);
  putFig(X,0,sOf(X,'0,0','R'));X.completeNow(X.find(sOf(X,'0,0','R')));eqT('look 2 pts',2,X.G.pl[0].sc.extra);eqT('road 1 pt',1,X.G.pl[0].sc.road);
  const iL=X.G.log.findIndex(l=>/lookout tower/.test(l.t)),iR=X.G.log.findIndex(l=>/road is finished/.test(l.t));ok(iL>iR,'lookout line is logged before the road line (older)');});
tst('road: two seats with a follower there are each paid the same look points',()=>{const X=fresh({lo:true},2,1);roadKit(X);
  putFig(X,0,sOf(X,'0,0','R'));putFig(X,1,sOf(X,'0,0','R'));X.completeNow(X.find(sOf(X,'0,0','R')));
  eqT('seat 0 look 4',4,X.G.pl[0].sc.extra);eqT('seat 1 look 4',4,X.G.pl[1].sc.extra);});
tst('road: a follower on the road of another tile does not trigger the lookout',()=>{const X=fresh({lo:true},2,1);clear(X);
  lay(X,'LO_Rr',0,0,0);lay(X,'FL_R4',0,0,1);turnOn(X,'0,1',0);const r=X.find(sOf(X,'0,1','R'));putFig(X,0,sOf(X,'0,1','R'));
  X.completeNow(r);eqT('no look pay, the far road has no lookout on it',0,X.G.pl[0].sc.extra);});
tst('road: a farmer on the lookout tile never triggers the lookout',()=>{const X=fresh({lo:true},2,1);clear(X);lay(X,'LO_Rr',0,0,0);turnOn(X,'0,0',0);
  const F=X.find(sOf(X,'0,0','F'));putFig(X,0,sOf(X,'0,0','F'),'f');X.lookDo(X.G.fd[F],F);eqT('no field trigger',0,X.G.pl[0].sc.extra);});

// ---- a town finished with a follower on the lookout tile ----
tst('town: look 2 pays 2 per banner on the lookout tiles (the tile banner)',()=>{const X=fresh({lo:true},2,1);clear(X);lay(X,'LO_Ccp',0,0,0);turnOn(X,'0,0',0);
  putFig(X,0,sOf(X,'0,0','C'));X.completeNow(X.find(sOf(X,'0,0','C')));eqT('2 for the one banner',2,X.G.pl[0].sc.extra);});
tst('town: a follower of any kind (big) on the lookout town triggers it',()=>{const X=fresh({lo:true,ic:true},2,1);clear(X);lay(X,'LO_Ccp',0,0,0);turnOn(X,'0,0',0);
  putFig(X,0,sOf(X,'0,0','C'),'big');X.completeNow(X.find(sOf(X,'0,0','C')));eqT('look pays for the champion',2,X.G.pl[0].sc.extra);});
tst('town: a follower on the town of a neighbour tile does not trigger the lookout',()=>{const X=fresh({lo:true},2,1);clear(X);
  lay(X,'LO_Ccp',0,0,0);lay(X,'BA_Cc_1',0,1,0);turnOn(X,'1,0',0);putFig(X,0,sOf(X,'1,0','C'));X.completeNow(X.find(sOf(X,'1,0','C')));
  eqT('no look on the neighbour town',0,X.G.pl[0].sc.extra);});

// ---- the look points (lookPts) for each kind, over the 3x3 round the tile ----
tst('look 1: 2 per follower of any seat on the 3x3 (farmers too)',()=>{const X=fresh({lo:true},2,1);clear(X);lay(X,'LO_Rr',0,0,0);
  putFig(X,0,sOf(X,'0,0','R'));putFig(X,1,sOf(X,'0,0','F'),'f');eqT('two followers, 4 points',4,X.lookPts('0,0'));});
tst('look 1: the points count the followers on the squares round it',()=>{const X=fresh({lo:true},2,1);clear(X);lay(X,'LO_Rr',0,0,0);lay(X,'BA_CcG',0,1,0);
  putFig(X,1,sOf(X,'1,0','C'));eqT('one follower beside it, 2 points',2,X.lookPts('0,0'));});
tst('look 2: 2 per banner printed on these tiles',()=>{const X=fresh({lo:true},2,1);clear(X);lay(X,'LO_Ccp',0,0,0);lay(X,'BA_Ccp',0,1,0);
  eqT('two banners, 4 points',4,X.lookPts('0,0'));});
tst('look 3: 3 per priory tile on the 3x3',()=>{const X=fresh({lo:true},2,1);clear(X);lay(X,'LO_RFR',0,0,0);lay(X,'BA_L',0,1,1);
  eqT('one priory, 3 points',3,X.lookPts('0,0'));});
tst('look 4: 1 per tile with a road on the 3x3',()=>{const X=fresh({lo:true},2,1);clear(X);lay(X,'LO_CRRR',0,0,0);lay(X,'LO_RRR',0,1,0);
  eqT('two road tiles, 2 points',2,X.lookPts('0,0'));});
tst('look 5: 1 per tile with a town piece on the 3x3',()=>{const X=fresh({lo:true},2,1);clear(X);lay(X,'LO_RRR',0,0,0);lay(X,'LO_Cp',0,1,0);
  eqT('one town tile, 1 point',1,X.lookPts('0,0'));});
tst('lookPts: no tile or no flag gives 0',()=>{const X=fresh({lo:true},2,1);clear(X);lay(X,'BA_L',0,0,0);eqT('no look flag',0,X.lookPts('0,0'));eqT('no tile',0,X.lookPts('5,5'));});

// ---- a road and a town of one lookout tile finished in one turn: each triggers for its own followers ----
tst('both: a road and a town of one tile each trigger for their own followers',()=>{const X=fresh({lo:true},2,1);clear(X);lay(X,'LO_CRRR',0,0,0);turnOn(X,'0,0',0);
  putFig(X,0,sOf(X,'0,0','R'));putFig(X,1,sOf(X,'0,0','C'));
  X.completeNow(X.find(sOf(X,'0,0','R')));X.completeNow(X.find(sOf(X,'0,0','C')));
  eqT('seat 0 on the road: one look',1,X.G.pl[0].sc.extra);eqT('seat 1 on the town: one look',1,X.G.pl[1].sc.extra);});

// ---- middle of the game only ----
tst('end: the lookout pays nothing at the end of the game',()=>{const X=fresh({lo:true},2,1);roadKit(X);
  putFig(X,0,sOf(X,'0,0','R'));const before=X.G.pl[0].sc.extra;X.endGame();eqT('no look at the end',before,X.G.pl[0].sc.extra);eqT('no look log',false,logHas(X,/lookout tower/));});

// ---- random whole games: np 2 to 5 with the switch alone, and np 3 with the big set ----
function playOut(X,seedR,limit){const r=gen(seedR);const bad=[];let n=0;
  while(!X.G.over&&n<limit){const s=X.sideToAct();if(s<0){bad.push('stuck');break}const ms=X.validMoves(s);if(!ms.length){bad.push('no move '+X.G.step);break}
    const m=ms[Math.floor(r()*ms.length)];const res=X.performMove(m,s);if(!res.success){bad.push('refused '+JSON.stringify(m));break}
    const v=X.checkInvariants();if(v.length){bad.push('move '+n+': '+v.slice(0,2).join('; '));break}n++}
  return {bad,over:!!X.G.over,n}}
for(const np of [2,3,4,5]){tst(`random game {lo} np ${np}`,()=>{const X=fresh({lo:true},np,900+np);const o=playOut(X,700+np,6000);
  eqT(`np ${np} invariants`,[],o.bad);ok(o.over,`np ${np} game ends (moves ${o.n})`)})}
tst('random game np 3 with {ic,tb,wy,tw,ab,sp,hi,rb,cs} and lo',()=>{const ex={ic:true,tb:true,wy:true,tw:true,ab:true,sp:true,hi:true,rb:true,cs:true,lo:true};
  const X=fresh(ex,3,990);const o=playOut(X,800,8000);eqT('invariants',[],o.bad);ok(o.over,'game ends (moves '+o.n+')')});

console.log(pass+' passed, '+fail+' failed');
process.exit(fail?1:0);
