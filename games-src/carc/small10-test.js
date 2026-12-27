// small10-test.js: the peasant risings (switch ri) and the protection of followers. The loader and helpers follow small4-test.js.
// A rising tile (flag rise: 1 towns, 2 roads, 3 priories) sends the unprotected followers of that kind home; protected ones pay 2.
// Protection: a figure put on a road, town or priory of the new tile for 4 points (move with pr:1), or one standing follower for 2 points (move prot).
// Run: node games-src/carc/small10-test.js  -> FAIL lines, then "N passed, M failed"; exit 1 on failure
const fs=require('fs'),vm=require('vm');const D=(process.env.RV_SRC||__dirname+'/game/src')+'/';
const src=['data.js','exp-data.js','../../test-faces.js','geo.js','engine.js','engine-exp.js','engine-exp2.js','engine-exp3.js','ai.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n')+';globalThis.__X={get G(){return G},set G(v){G=v},newGame,setSeed,performMove,validMoves,checkInvariants,UI,sideToAct,find,figsIn,figMoves,place,TT,TSEG,SIDESEG,key,P,unkey,DX,DY,isLegal,riseDo,drawTurn,sendHome,riDrop,RISEF,endGame,pay};';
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
  G.total=G.stack.length+G.rstack.length+(G.lake!=null?1:0)+(G.wyr?G.wyr.aside.length:0);G.stats={placed:0,scored:{}};G.log=[];G.stack=[]}
// a tile put on the board as it is (no legality check: the rules are not what these tests look at)
const lay=(X,tid,r,x,y)=>{X.place(id(X,tid),r,x,y);X.G.total++};
const sOf=(X,k,ty)=>{const T=X.G.tiles[k];return T.s0+X.TSEG[T.t].findIndex(s=>s.ty===ty)};
const lOf=(X,k,ty)=>X.TSEG[X.G.tiles[k].t].findIndex(s=>s.ty===ty);
// a figure of seat p on global segment s (the supply is taken, as the game does)
const putFig=(X,p,s,kind,pr)=>{const f={p,k:kind||'f',s};if(pr)f.pr=1;X.G.figs.push(f);X.G.pl[p].sup[kind||'f']--;return f};
// a turn in progress on tile k for seat p (the stack is empty, so the game ends when the turn ends)
function turnOn(X,k,p){X.G.stack=[];X.G.cur={p,t:X.G.tiles[k].t,k,bonus:false,bonusEarned:false,figPlaced:null,scored:[]};X.G.step='fig'}
const onS=(X,s)=>X.G.figs.filter(f=>f.s===s).length;
// two separate towns: a town tile at 0,0 and another at 0,5 (not touching), each with its town open
const towns=(X)=>{clear(X);lay(X,'BA_CFc_1',0,0,0);lay(X,'BA_CFc_1',0,0,5)};
const rise=id;

// ---- the switch and the set-up ----
tst('ri on: the set has twelve rising tiles, three of them are out of the bag',()=>{
  const X=fresh({ri:true},2,1);const all=X.TT.filter(d=>d.rise&&d.set==='ri').length;eqT('twelve tiles in the set',12,all);
  const inBag=X.G.stack.filter(t=>X.TT[t].rise).length;eqT('nine in the bag',9,inBag);});
tst('ri on: G.total follows the bag (the invariant counts every tile)',()=>{const X=fresh({ri:true},3,2);eqT('no tile count error',false,X.checkInvariants().some(s=>/^tiles/.test(s)));});
tst('ri off: no rising tile is in the bag, the total has no rising tiles',()=>{const X=fresh({},2,1);eqT('no rise tiles',0,X.G.stack.filter(t=>X.TT[t].rise).length);eqT('no ri set',false,!!X.G.ex.ri);});
tst('ri off: a drawn rising tile does nothing (no follower goes home, no points)',()=>{const X=fresh({},2,1);towns(X);putFig(X,1,sOf(X,'0,0','C'));
  X.G.stack=[rise(X,'RI_C')];X.drawTurn(0,false);eqT('follower still out',1,X.G.figs.length);eqT('no points',0,X.G.pl[1].score);});

// ---- when the rising happens: as soon as the tile is drawn, before it is laid ----
tst('ri: a rising tile drawn by drawTurn is hit before it is laid',()=>{const X=fresh({ri:true},2,1);towns(X);putFig(X,1,sOf(X,'0,0','C'));
  const before=X.G.order.length;X.G.stack=[rise(X,'RI_C')];X.drawTurn(0,false);eqT('still the same tiles on the board',before,X.G.order.length);
  eqT('the follower went home',0,X.G.figs.filter(f=>f.p===1).length);eqT('the seat has it back',7,X.G.pl[1].sup.f);eqT('step place',"place",X.G.step);});
tst('ri: a plain tile drawn causes no rising',()=>{const X=fresh({ri:true},2,1);towns(X);putFig(X,1,sOf(X,'0,0','C'));
  X.G.stack=[id(X,'BA_L')];X.drawTurn(0,false);eqT('follower stays',1,X.G.figs.length);});

// ---- seat order and the first seat hit ----
tst('ri: unprotected follower on a town goes home, no points, the seat is hit',()=>{const X=fresh({ri:true},2,1);towns(X);putFig(X,1,sOf(X,'0,0','C'));
  X.riseDo(rise(X,'RI_C'),0);eqT('home',0,X.G.figs.length);eqT('supply back',7,X.G.pl[1].sup.f);eqT('no points',0,X.G.pl[1].score);});
tst('ri: seats are asked from the active seat on, a protected one pays 2 and stays',()=>{const X=fresh({ri:true},2,1);towns(X);
  const pf=putFig(X,1,sOf(X,'0,5','C'),'f',true);putFig(X,0,sOf(X,'0,0','C'));X.riseDo(rise(X,'RI_C'),1);
  eqT('seat 1 protected brings 2 (extra)',2,X.G.pl[1].sc.extra);eqT('seat 0 unprotected goes home',7,X.G.pl[0].sup.f);
  eqT('the protected one stays',true,X.G.figs.includes(pf));eqT('score 2',2,X.G.pl[1].score);});
tst('ri: the first seat that had to send one home ends the rising (later seats keep theirs)',()=>{const X=fresh({ri:true},2,1);towns(X);
  putFig(X,0,sOf(X,'0,0','C'));const keep=putFig(X,1,sOf(X,'0,5','C'));X.riseDo(rise(X,'RI_C'),0);
  eqT('seat 1 keeps its follower',true,X.G.figs.includes(keep));eqT('no hit for seat 1',0,X.G.pl[1].sc.extra);});
tst('ri: the first hit ends it, a protected follower of a later seat is not paid',()=>{const X=fresh({ri:true},2,1);towns(X);
  putFig(X,0,sOf(X,'0,0','C'));putFig(X,1,sOf(X,'0,5','C'),'f',true);X.riseDo(rise(X,'RI_C'),0);eqT('later seat not paid',0,X.G.pl[1].sc.extra);});
tst('ri: no follower hit: all seats are asked and it is logged',()=>{const X=fresh({ri:true},3,1);towns(X);putFig(X,1,sOf(X,'0,0','C'),'f',true);
  X.G.log=[];X.riseDo(rise(X,'RI_C'),0);eqT('seat 1 protected pays 2',2,X.G.pl[1].sc.extra);eqT('no hit logged',true,X.G.log.some(l=>/No follower is hit/.test(l.t)));});

// ---- the three kinds ----
tst('ri roads: a road rising hits a road follower, not a town one',()=>{const X=fresh({ri:true},2,1);clear(X);lay(X,'BA_RCr',0,0,0);
  putFig(X,1,sOf(X,'0,0','R'));putFig(X,0,sOf(X,'0,0','C'));X.riseDo(rise(X,'RI_Rr'),0);eqT('town follower stays',1,X.G.figs.filter(f=>f.p===0).length);eqT('road follower home',0,X.G.figs.filter(f=>f.p===1).length);});
tst('ri priories: a priory rising hits a priory follower',()=>{const X=fresh({ri:true},2,1);clear(X);lay(X,'BA_L',0,0,0);putFig(X,1,sOf(X,'0,0','M'));
  X.riseDo(rise(X,'RI_F'),0);eqT('home',0,X.G.figs.length);});
tst('ri farmers are never hit by a rising',()=>{const X=fresh({ri:true},2,1);towns(X);putFig(X,1,sOf(X,'0,0','F'),'f');X.riseDo(rise(X,'RI_C'),0);eqT('the farmer stays',1,X.G.figs.length);});
tst('ri finished features hold no follower: a finished town is not hit',()=>{const X=fresh({ri:true},2,1);towns(X);putFig(X,1,sOf(X,'0,0','C'));X.G.fd[X.find(sOf(X,'0,0','C'))].done=1;
  X.riseDo(rise(X,'RI_C'),0);eqT('the follower stays',1,X.G.figs.length);});

// ---- protection on the figure step: 4 points, the figure goes down protected ----
tst('ri protect fig: a figure on a town of the new tile may be placed protected, 4 points',()=>{const X=fresh({ri:true},2,1);clear(X);lay(X,'BA_CFc_1',0,0,0);turnOn(X,'0,0',0);
  const l=lOf(X,'0,0','C'),ms=X.validMoves(0);eqT('plain and protected form',true,ms.some(m=>m.act==='fig'&&m.k==='f'&&m.l===l&&m.pr===1));
  X.performMove({act:'fig',k:'f',l,pr:1},0);eqT('the figure is protected',1,X.G.figs[0].pr);eqT('sc extra -4',-4,X.G.pl[0].sc.extra);});
tst('ri protect fig: the protected form is on road, town and priory, not on a field',()=>{const X=fresh({ri:true},2,1);clear(X);lay(X,'BA_RCr',0,0,0);turnOn(X,'0,0',0);
  const ms=X.validMoves(0).filter(m=>m.act==='fig'&&m.pr===1);eqT('a road and a town',true,ms.some(m=>X.TSEG[X.G.tiles['0,0'].t][m.l].ty==='R')&&ms.some(m=>X.TSEG[X.G.tiles['0,0'].t][m.l].ty==='C'));
  eqT('no field',false,ms.some(m=>X.TSEG[X.G.tiles['0,0'].t][m.l].ty==='F'));});
tst('ri protect fig: the score may go below 0',()=>{const X=fresh({ri:true},2,1);clear(X);lay(X,'BA_CFc_1',0,0,0);turnOn(X,'0,0',0);
  X.performMove({act:'fig',k:'f',l:lOf(X,'0,0','C'),pr:1},0);eqT('extra -4 (the score may be below 0)',-4,X.G.pl[0].sc.extra);eqT('no marks with ms off',undefined,X.G.pl[0].mk);});
tst('ri protect fig: without the switch there is no protected form',()=>{const X=fresh({},2,1);clear(X);lay(X,'BA_CFc_1',0,0,0);turnOn(X,'0,0',0);
  eqT('none',false,X.validMoves(0).some(m=>m.pr));});

// ---- protection without a figure: 2 points, the move prot ends the step ----
tst('ri prot: a seat with no figure may protect one follower on a road, town or priory for 2',()=>{const X=fresh({ri:true},2,1);clear(X);lay(X,'BA_CFc_1',0,0,0);turnOn(X,'0,0',0);
  const f=putFig(X,0,sOf(X,'0,0','C'));const ms=X.validMoves(0).filter(m=>m.act==='prot');eqT('offered for the follower',[{act:'prot',s:f.s,k:'f'}],ms);
  X.performMove({act:'prot',s:f.s,k:'f'},0);eqT('protected',1,f.pr);eqT('sc extra -2',-2,X.G.pl[0].sc.extra);});
tst('ri prot: the move ends the figure step like skip',()=>{const X=fresh({ri:true},2,1);clear(X);lay(X,'BA_CFc_1',0,0,0);turnOn(X,'0,0',0);
  const f=putFig(X,0,sOf(X,'0,0','C'));X.performMove({act:'prot',s:f.s,k:'f'},0);eqT('not on the same tile step fig',true,X.G.step!=='fig'||X.G.cur.p!==0||X.G.cur.k!=='0,0');});
tst('ri prot: not offered with no follower of the seat',()=>{const X=fresh({ri:true},2,1);clear(X);lay(X,'BA_CFc_1',0,0,0);turnOn(X,'0,0',0);
  eqT('no prot',false,X.validMoves(0).some(m=>m.act==='prot'));});
tst('ri prot: a field follower may not be protected',()=>{const X=fresh({ri:true},2,1);clear(X);lay(X,'BA_CFc_1',0,0,0);turnOn(X,'0,0',0);
  putFig(X,0,sOf(X,'0,0','F'));eqT('no prot on a field',false,X.validMoves(0).some(m=>m.act==='prot'));});

// ---- a protected follower: scores as any other, not protected when put down again ----
tst('ri protected follower comes home and is not protected when put down again',()=>{const X=fresh({ri:true},2,1);clear(X);lay(X,'BA_CFc_1',0,0,0);turnOn(X,'0,0',0);
  const f=putFig(X,0,sOf(X,'0,0','C'),'f',true);X.sendHome([f]);eqT('home',0,X.G.figs.length);
  turnOn(X,'0,0',0);X.performMove({act:'fig',k:'f',l:lOf(X,'0,0','C')},0);eqT('put down unprotected',undefined,X.G.figs[0].pr);});

// ---- invariants ----
tst('ri invariant: pr only on roads, towns and priories',()=>{const X=fresh({ri:true},2,1);clear(X);lay(X,'BA_CFc_1',0,0,0);putFig(X,0,sOf(X,'0,0','F'),'f',true);
  eqT('a field with pr is flagged',true,X.checkInvariants().some(s=>/protected figure/.test(s)));});
tst('ri invariant: a protected town follower is fine',()=>{const X=fresh({ri:true},2,1);clear(X);lay(X,'BA_CFc_1',0,0,0);putFig(X,0,sOf(X,'0,0','C'),'f',true);
  eqT('no flag',false,X.checkInvariants().some(s=>/protected figure/.test(s)));});

// ---- random whole games: invariants after every move, the games end ----
function playOut(X,seedR,limit){const r=gen(seedR);const bad=[];let n=0,rises=0;
  while(!X.G.over&&n<limit){const s=X.sideToAct();if(s<0){bad.push('stuck');break}const ms=X.validMoves(s);if(!ms.length){bad.push('no move '+X.G.step);break}
    const m=ms[Math.floor(r()*ms.length)];const lg0=X.G.logN;const res=X.performMove(m,s);if(!res.success){bad.push('refused '+JSON.stringify(m));break}
    const newLines=X.G.logN-lg0;rises+=X.G.log.slice(0,newLines).filter(l=>/peasants rise/.test(l.t)).length;
    const v=X.checkInvariants();if(v.length){bad.push('move '+n+': '+v.slice(0,2).join('; '));break}n++}
  return {bad,over:!!X.G.over,n,rises}}
let riseSeen=0;
for(const np of [2,3,4,5]){tst(`random game {ri} np ${np}`,()=>{const X=fresh({ri:true},np,820+np);const o=playOut(X,520+np,6000);
  riseSeen+=o.rises;eqT(`np ${np} invariants`,[],o.bad);ok(o.over,`np ${np} game ends (moves ${o.n})`)})}
tst('random game np 3 {ic,tb,wy,tw,ab,sp,hi,rb,cs} with ri',()=>{const ex={ic:true,tb:true,wy:true,tw:true,ab:true,sp:true,hi:true,rb:true,cs:true,ri:true};
  const X=fresh(ex,3,960);const o=playOut(X,610,8000);riseSeen+=o.rises;eqT('invariants',[],o.bad);ok(o.over,'game ends (moves '+o.n+')')});
tst('random games: risings happened',()=>{ok(riseSeen>0,'no rising in the random games')});

console.log(pass+' passed, '+fail+' failed');
process.exit(fail?1:0);
