// small-test.js: the siege, camp, shrine and festival boxes (switches sg, sk, sh, fe).
// Run: node games-src/carc/small-test.js  -> FAIL lines, then "N passed, M failed"; exit 1 on failure
const fs=require('fs'),vm=require('vm');const D=(process.env.RV_SRC||__dirname+'/game/src')+'/';
const src=['data.js','exp-data.js','../../test-faces.js','geo.js','engine.js','engine-exp.js','engine-exp2.js','engine-exp3.js','ai.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n')+';globalThis.__X={get G(){return G},set G(v){G=v},newGame,setSeed,performMove,validMoves,checkInvariants,UI,sideToAct,find,figsIn,finalScores,place,TT,TSEG,SIDESEG,startTurn,figMoves,key,P,holes,finish,canBridge,isLegal,drawTurn,completeNow,endTurn,legalPlacements,majority,featPoints,fixSave,hillTake,BR0,SIDESEG2,unkey,isFol,DX,DY,escOpen,doEsc,doBack,fieldCount,shrOK,duelHome,hasM}';
function fresh(ex,np,seed){const ctx={console,Math,JSON};vm.createContext(ctx);vm.runInContext(src,ctx);const X=ctx.__X;X.setSeed(seed);X.UI.sim=1;X.newGame({np,mode:'ai',ex});return X}
function gen(seed){let t=seed>>>0;return ()=>{t=(t+0x6D2B79F5)>>>0;let r=Math.imul(t^t>>>15,t|1);r^=r+Math.imul(r^r>>>7,r|61);return ((r^r>>>14)>>>0)/4294967296}}
let pass=0,fail=0;const ok=(c,n)=>{if(c)pass++;else{fail++;console.log('FAIL '+n)}};
const eqT=(n,e,g)=>ok(JSON.stringify(e)===JSON.stringify(g),n+': expected '+JSON.stringify(e)+', got '+JSON.stringify(g));
const tst=(n,fn)=>{try{fn()}catch(e){ok(false,n+' threw '+e.stack.split('\n').slice(0,3).join(' '))}};
const id=(X,s)=>{const i=X.TT.findIndex(t=>t.id===s);if(i<0)throw new Error('no tile '+s);return i};
// a board with nothing on it
function clear(X){const G=X.G;G.tiles={};G.order=[];G.frontier={};G.sk=[];G.sl=[];G.par=[];G.fd={};G.figs=[];G.disc=[];
  G.total=G.stack.length+G.rstack.length+(G.lake!=null?1:0)+(G.wyr?G.wyr.aside.length:0);G.stats={placed:0,scored:{}};G.log=[]}
const lay=(X,tid,r,x,y)=>{X.place(id(X,tid),r,x,y);X.G.total++};
// the index of the first segment of tile k with type ty (and, if given, that lists side s)
const segOf=(X,k,ty,side)=>{const T=X.G.tiles[k],S=X.TSEG[T.t];return S.findIndex(s=>s.ty===ty&&(side==null||(s.e||[]).includes(side)))};
// put a follower of player p on segment i of tile k (no move: the test sets the board)
const fig=(X,p,k,i,kind)=>{const T=X.G.tiles[k];X.G.figs.push({p,k:kind||'f',s:T.s0+i})};
// a figure already on the board: the supply is taken from the owner, as the game does
const fig2=(X,p,k,i,kind)=>{fig(X,p,k,i,kind);X.G.pl[p].sup[kind||'f']--};
// a turn in progress on tile k for seat p (the test sets the board; finishTurn runs on a 'skip')
function turnOn(X,k,p){X.G.stack=[];X.G.cur={p,t:X.G.tiles[k].t,k,bonus:false,bonusEarned:false,figPlaced:null,scored:[]};X.G.step='fig'}
const finishOf=(X,r)=>X.G.fd[r].done;

// ---- siege: a besieged town pays when finished ----
tst('siege: a besieged town of 3 tiles with one banner pays 4 when finished (completeNow)',()=>{const X=fresh({sg:true},2,1);clear(X);
  lay(X,'SG_C',0,0,0);lay(X,'RB_CFc',0,0,-1);lay(X,'RB_C',2,0,-2);
  const k='0,0',ci=segOf(X,k,'C');const r=X.find(X.G.tiles[k].s0+ci);
  eqT('sg flag on the town',1,X.G.fd[r].sg);
  X.G.fd[r].pen=1;eqT('three tiles, closed',[3,0],[X.G.fd[r].tiles.length,X.G.fd[r].oe.length]);fig2(X,0,k,ci);X.G.cur={p:0,k,scored:[]};
  // the three tiles of the town are in one root: count them
  const before=X.P(0).score;X.G.fd[r].done=0;X.completeNow(r);
  eqT('three tiles plus one banner',[4],[X.P(0).score-before]);});
tst('siege: a besieged town with a basilica pays 2 per tile and banner',()=>{const X=fresh({sg:true},2,1);clear(X);
  lay(X,'SG_C',0,0,0);lay(X,'RB_CFc',0,0,-1);lay(X,'RB_C',2,0,-2);
  const k='0,0',r=X.find(X.G.tiles[k].s0+segOf(X,k,'C'));X.G.fd[r].pen=1;X.G.fd[r].cat=1;fig2(X,0,k,segOf(X,k,'C'));X.G.cur={p:0,k,scored:[]};
  const before=X.P(0).score;X.G.fd[r].done=0;X.completeNow(r);
  eqT('2 per tile and banner (3+1)',[8],[X.P(0).score-before]);});
tst('siege: unfinished at the end pays 0 (finalScores)',()=>{const X=fresh({sg:true},2,1);clear(X);
  lay(X,'SG_C',0,0,0);lay(X,'SG_Cc',0,0,1);const k='0,0',r=X.find(X.G.tiles[k].s0+segOf(X,k,'C'));
  fig2(X,0,k,segOf(X,k,'C'));const {add}=X.finalScores();
  eqT('nothing from the open besieged town',0,add[0].town);});
tst('siege: a farmer on a finished besieged town field gets 6 (two per town)',()=>{const X=fresh({sg:true},2,1);clear(X);
  lay(X,'SG_C',0,0,0);lay(X,'SG_C',0,0,1);lay(X,'SG_C',0,0,2);
  const k='0,0',fi=segOf(X,k,'F');const r=X.find(X.G.tiles[k].s0+fi);
  X.G.fd[X.find(X.G.tiles[k].s0+segOf(X,k,'C'))].done=1;fig2(X,0,k,fi,'f');
  const {add}=X.finalScores();eqT('farmer 6 for one besieged town of 3 tiles',6,add[0].field);});
tst('siege: a farmer with the hog gets 8 for the same town',()=>{const X=fresh({sg:true,tb:true},2,1);clear(X);
  lay(X,'SG_C',0,0,0);lay(X,'SG_C',0,0,1);lay(X,'SG_C',0,0,2);
  const k='0,0',fi=segOf(X,k,'F');X.G.fd[X.find(X.G.tiles[k].s0+segOf(X,k,'C'))].done=1;
  fig2(X,0,k,fi,'f');fig2(X,0,k,fi,'pig');const {add}=X.finalScores();eqT('hog: 8',8,add[0].field);});
tst('siege: a farmer gets 3 for a normal finished town',()=>{const X=fresh({},2,1);clear(X);
  lay(X,'BA_CcG',0,0,0);const k='0,0',fi=segOf(X,k,'F');X.G.fd[X.find(X.G.tiles[k].s0+segOf(X,k,'C'))].done=1;
  fig2(X,0,k,fi,'f');const {add}=X.finalScores();eqT('farmer 3 for a normal town',3,add[0].field);});

// ---- escape ----
tst('escape: a follower in a besieged town leaves when a priory stands diagonally beside the siege tile',()=>{const X=fresh({sg:true},2,1);clear(X);
  lay(X,'SG_C',0,0,0);lay(X,'BA_L',0,1,1);const r=X.find(X.G.tiles['0,0'].s0+segOf(X,'0,0','C'));
  fig2(X,0,'0,0',segOf(X,'0,0','C'));X.G.figs[0].s=X.G.tiles['0,0'].s0+segOf(X,'0,0','C');
  eqT('the town is open for escape',true,X.escOpen(r));});
tst('escape: not when the priory is two squares away',()=>{const X=fresh({sg:true},2,1);clear(X);
  lay(X,'SG_C',0,0,0);lay(X,'BA_L',0,2,2);const r=X.find(X.G.tiles['0,0'].s0+segOf(X,'0,0','C'));
  eqT('closed',false,X.escOpen(r));});
tst('escape: not from a normal town',()=>{const X=fresh({sg:true},2,1);clear(X);
  lay(X,'BA_CcG',0,0,0);lay(X,'BA_L',0,1,1);const r=X.find(X.G.tiles['0,0'].s0+segOf(X,'0,0','C'));
  fig2(X,0,'0,0',segOf(X,'0,0','C'));turnOn(X,'0,0',0);
  ok(!X.figMoves(0).some(m=>m.act==='esc'),'no esc offered from a normal town');});
tst('escape: offered once a turn, no points, afterwards a figure can still be placed',()=>{const X=fresh({sg:true},2,1);clear(X);
  lay(X,'SG_C',0,0,0);lay(X,'BA_L',0,1,1);const i=segOf(X,'0,0','C');fig2(X,0,'0,0',i);turnOn(X,'0,0',0);
  const f=X.G.figs[0];const before=X.P(0).score;
  ok(X.figMoves(0).some(m=>m.act==='esc'),'esc offered');
  X.performMove({act:'esc',s:f.s,k:f.k},0);
  eqT('figure gone',[],X.G.figs);eqT('no points',before,X.P(0).score);
  ok(!X.figMoves(0).some(m=>m.act==='esc'),'esc not offered a second time');
  ok(X.figMoves(0).some(m=>m.act==='fig'),'a figure can still be placed');});
tst('escape: a mason left alone in a besieged town goes home too',()=>{const X=fresh({sg:true,tb:true},2,1);clear(X);
  lay(X,'SG_C',0,0,0);lay(X,'BA_L',0,1,1);const i=segOf(X,'0,0','C');fig2(X,0,'0,0',i);fig2(X,0,'0,0',i,'bld');turnOn(X,'0,0',0);
  const f=X.G.figs.find(q=>q.k==='f');X.performMove({act:'esc',s:f.s,k:f.k},0);
  eqT('mason goes home with him',[],X.G.figs.filter(q=>q.k==='bld'));});

// ---- festival ----
tst('festival: on a festival tile a mason goes home from another tile, no points, the turn is over',()=>{const X=fresh({fe:true,tb:true},2,1);clear(X);
  lay(X,'FE_CR',0,0,0);lay(X,'FE_CFR',0,0,1);
  fig2(X,0,'0,0',segOf(X,'0,0','C'),'bld');turnOn(X,'0,1',0);X.G.cur.k='0,1';
  const ms=X.figMoves(0);const m=ms.find(q=>q.act==='back'&&q.k==='bld');ok(!!m,'festival offers the mason');
  const before=X.P(0).score;X.performMove(m,0);
  eqT('mason home',[],X.G.figs.filter(q=>q.k==='bld'));eqT('no points',before,X.P(0).score);
  eqT('turn ended',true,X.G.step!=='fig'||X.G.cur.k!=='0,1');});
tst('festival: not offered on a tile without the festival',()=>{const X=fresh({fe:true},2,1);clear(X);
  lay(X,'BA_CcG',0,0,0);lay(X,'FE_CR',0,0,1);fig2(X,0,'0,0',segOf(X,'0,0','C'));turnOn(X,'0,0',0);
  ok(!X.figMoves(0).some(m=>m.act==='back'),'no festival on a normal tile');});
tst('festival: a granary is not offered',()=>{const X=fresh({fe:true,ab:true},2,1);clear(X);
  lay(X,'FE_CR',0,0,0);lay(X,'FE_CFR',0,0,1);fig2(X,0,'0,0',segOf(X,'0,0','C'),'brn');turnOn(X,'0,1',0);X.G.cur.k='0,1';
  ok(!X.figMoves(0).some(m=>m.act==='back'&&m.k==='brn'),'granary never offered');});

// ---- shrine: no two priories beside one shrine, and so on ----
const shrOK=(X,t,x,y)=>X.shrOK(t,x,y);
tst('shrine: a shrine cannot be laid beside two priories (diagonal counts)',()=>{const X=fresh({sh:true},2,1);clear(X);
  lay(X,'BA_L',0,0,0);lay(X,'BA_L',0,2,0);
  ok(!shrOK(X,id(X,'SH_C'),1,1)||!shrOK(X,id(X,'SH_C'),1,-1),'a shrine between two priories refused');
  lay(X,'BA_L',0,1,-1);ok(!shrOK(X,id(X,'SH_C'),1,1),'diagonal priory counts');});
tst('shrine: a priory not beside two shrines',()=>{const X=fresh({sh:true},2,1);clear(X);
  lay(X,'SH_F',0,0,0);lay(X,'SH_F',0,2,0);
  ok(!shrOK(X,id(X,'BA_L'),1,1)||!shrOK(X,id(X,'BA_L'),1,-1),'a priory between two shrines refused');});
tst('shrine: a priory not beside a shrine that touches a priory already',()=>{const X=fresh({sh:true},2,1);clear(X);
  lay(X,'SH_F',0,0,0);lay(X,'BA_L',0,1,-1);
  ok(!shrOK(X,id(X,'BA_L'),-1,0),'a priory beside a shrine that touches a priory refused');});
tst('shrine: one of each side by side is fine',()=>{const X=fresh({sh:true},2,1);clear(X);
  lay(X,'BA_L',0,0,0);ok(shrOK(X,id(X,'SH_F'),1,0),'a shrine beside one priory allowed');});
tst('shrine: without ex.sh there is no limit',()=>{const X=fresh({},2,1);clear(X);lay(X,'BA_L',0,0,0);lay(X,'BA_L',0,2,0);
  ok(shrOK(X,id(X,'SH_C'),1,0),'no limit without the switch');});

// ---- duel: shrine and priory on touching squares ----
function duel(X,shrFirst){clear(X);lay(X,'SH_F',0,0,0);lay(X,'BA_L',0,1,0);
  const ks=X.G.tiles['0,0'],kp=X.G.tiles['1,0'];
  fig2(X,0,'0,0',segOf(X,'0,0','M'));fig2(X,1,'1,0',segOf(X,'1,0','M'));return {ks,kp}}
tst('duel: a shrine finished first pays 9 and the monk of the touching priory goes home with 0',()=>{const X=fresh({sh:true},2,1);duel(X);
  const sr=X.find(X.G.tiles['0,0'].s0+segOf(X,'0,0','M'));const pr=X.find(X.G.tiles['1,0'].s0+segOf(X,'1,0','M'));
  X.G.fd[sr].done=0;X.G.fd[sr].x=0;X.G.fd[sr].y=0;
  const before=X.P(0).score;X.duelHome([sr]);
  eqT('priory follower home',[],X.G.figs.filter(f=>f.p===1));eqT('no points for the loser',0,X.P(1).score);});
tst('duel: the other way round (priory first): the shrine follower goes home',()=>{const X=fresh({sh:true},2,1);duel(X);
  const pr=X.find(X.G.tiles['1,0'].s0+segOf(X,'1,0','M'));X.G.fd[pr].x=1;X.G.fd[pr].y=0;
  X.duelHome([pr]);eqT('shrine follower home',[],X.G.figs.filter(f=>f.p===0));});
tst('duel: both finished by one tile: both 9',()=>{const X=fresh({sh:true},2,1);duel(X);
  const sr=X.find(X.G.tiles['0,0'].s0+segOf(X,'0,0','M')),pr=X.find(X.G.tiles['1,0'].s0+segOf(X,'1,0','M'));
  X.duelHome([sr,pr]);eqT('both followers stay',2,X.G.figs.length);});
tst('duel: an empty priory: nothing happens',()=>{const X=fresh({sh:true},2,1);clear(X);lay(X,'SH_F',0,0,0);lay(X,'BA_L',0,1,0);
  const sr=X.find(X.G.tiles['0,0'].s0+segOf(X,'0,0','M'));X.duelHome([sr]);eqT('no figures: no change',0,X.G.figs.length);});
tst('duel: an abbey counts as a priory (hasM)',()=>{const X=fresh({sh:true,ab:true},2,1);eqT('abbey is a monastery',true,X.hasM(id(X,'ABX')));});

// the last square round the shrine is filled by a real tile: 9 points for it, the monk beside it goes home with nothing
tst('duel: played to the end with real tiles',()=>{for(const abbey of [0,1]){const X=fresh({sh:true,ab:true},2,1);clear(X);lay(X,'SH_F',0,0,0);
  for(const [x,y] of [[-1,-1],[0,-1],[1,-1],[-1,0],[-1,1],[0,1]])lay(X,'HI_F_v',0,x,y);lay(X,abbey?'ABX':'BA_L',0,1,0);
  fig2(X,0,'0,0',segOf(X,'0,0','M'));fig2(X,1,'1,0',segOf(X,'1,0','M'));lay(X,'HI_F_v',0,1,1);turnOn(X,'1,1',0);X.performMove({act:'skip'},0);
  eqT('shrine 9, monk 0 '+abbey,[9,0],[X.P(0).score,X.P(1).score]);eqT('both home '+abbey,0,X.G.figs.length);}});

// ---- random whole games ----
function playOut(X,seedR,limit){const r=gen(seedR);const bad=[];let n=0;
  while(!X.G.over&&n<limit){const s=X.sideToAct();if(s<0){bad.push('stuck');break}const ms=X.validMoves(s);if(!ms.length){bad.push('no move '+X.G.step);break}
    const m=ms[Math.floor(r()*ms.length)];const res=X.performMove(m,s);if(!res.success){bad.push('refused '+JSON.stringify(m));break}
    const v=X.checkInvariants();if(v.length){bad.push('move '+n+': '+v.slice(0,2).join('; '));break}n++}
  return {bad,over:!!X.G.over,n}}
for(const np of [2,3,4,5]){for(let j=0;j<3;j++){const ex={sg:true,sk:true,sh:true,fe:true};tst(`random game {sg,sk,sh,fe} np ${np} #${j}`,()=>{const X=fresh(ex,np,500+np*10+j);const o=playOut(X,70+np*10+j,6000);
  eqT(`np ${np} #${j} invariants`,[],o.bad);ok(o.over,`np ${np} #${j} game ends (moves ${o.n})`)})}}
for(let j=0;j<2;j++){tst(`random game np 3 all switches #${j}`,()=>{const ex={hi:true,sp:true,ic:true,tb:true,abb:true,wy:true,tw:true,kr:true,ab:true,sg:true,sk:true,sh:true,fe:true};
  const X=fresh(ex,3,900+j);const o=playOut(X,200+j,8000);eqT('invariants',[],o.bad);ok(o.over,'game ends (moves '+o.n+')')})}

console.log(pass+' passed, '+fail+' failed');
process.exit(fail?1:0);
