// small11-test.js: the way markers (switch si). The loader and helpers follow small4-test.js.
// Way tiles (set si): flag way 1 = left and ahead, 2 = left and right, 3 = ahead and right.
// Run: node games-src/carc/small11-test.js  -> FAIL lines, then "N passed, M failed"; exit 1 on failure
const fs=require('fs'),vm=require('vm');const D=(process.env.RV_SRC||__dirname+'/game/src')+'/';
const src=['data.js','exp-data.js','geo.js','engine.js','engine-exp.js','engine-exp2.js','ai.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n')+';globalThis.__X={get G(){return G},set G(v){G=v},newGame,setSeed,performMove,validMoves,checkInvariants,UI,sideToAct,find,figsIn,figMoves,place,TT,TSEG,SIDESEG,key,P,unkey,DX,DY,pay,roadsAnew,waySigns,wayDir,featPoints,completeNow,finalScores};';
function fresh(ex,np,seed){const ctx={console,Math,JSON};vm.createContext(ctx);vm.runInContext(src,ctx);
  const X=ctx.__X;X.setSeed(seed);X.UI.sim=1;X.newGame({np,mode:'ai',ex});return X}
function gen(seed){let t=seed>>>0;return ()=>{t=(t+0x6D2B79F5)>>>0;let r=Math.imul(t^t>>>15,t|1);r^=r+Math.imul(r^r>>>7,r|61);return ((r^r>>>14)>>>0)/4294967296}}
let pass=0,fail=0;const ok=(c,n)=>{if(c)pass++;else{fail++;console.log('FAIL '+n)}};
const eqT=(n,e,g)=>ok(JSON.stringify(e)===JSON.stringify(g),n+': expected '+JSON.stringify(e)+', got '+JSON.stringify(g));
const tst=(n,fn)=>{try{fn()}catch(e){ok(false,n+' threw '+e.stack.split('\n').slice(0,3).join(' '))}};
const id=(X,s)=>{const i=X.TT.findIndex(t=>t.id===s);if(i<0)throw new Error('no tile '+s);return i};
// a board with nothing on it
function clear(X){const G=X.G;G.tiles={};G.order=[];G.frontier={};G.sk=[];G.sl=[];G.par=[];G.fd={};G.figs=[];G.disc=[];
  G.total=G.stack.length+G.rstack.length+(G.lake!=null?1:0);G.stats={placed:0,scored:{}};G.log=[]}
const lay=(X,tid,r,x,y)=>{X.place(id(X,tid),r,x,y);X.G.total++};
const segOf=(X,k,ty)=>{const T=X.G.tiles[k],S=X.TSEG[T.t];return S.findIndex(s=>s.ty===ty)};
const sOf=(X,k,ty)=>X.G.tiles[k].s0+segOf(X,k,ty);
// a figure of seat p on global segment s (the supply is taken, as the game does)
const putFig=(X,p,s,kind)=>{X.G.figs.push({p,k:kind||'f',s});X.G.pl[p].sup[kind||'f']--};
// a turn in progress on tile k for seat p
function turnOn(X,k,p){X.G.stack=[];X.G.cur={p,t:X.G.tiles[k].t,k,bonus:false,bonusEarned:false,figPlaced:null,scored:[]};X.G.step='fig'}
// tiles [[tile id, turn, x, y], ...] laid and joined into roads; returns the root of the road on 0,0
function roads(X,list){clear(X);for(const [t,r,x,y] of list)lay(X,t,r,x,y);X.roadsAnew();return X.find(sOf(X,'0,0','R'))}
const F=(X,r)=>X.G.fd[r];
// the marker is a straight north-south road (sides 0 and 2)

// ---- the switch and the counts ----
tst('si off: a way marker road has no signs',()=>{const X=fresh({},2,1);const r=roads(X,[['SI_RFR',0,0,0],['BA_RFr',1,0,-1]]);
  eqT('no signs',{n:0,k:0},X.waySigns(F(X,r)));});
tst('si off: state has no way switch on',()=>{const X=fresh({},2,1);eqT('si off',undefined,X.G.ex.si);});
tst('si on: a straight neighbour north counts ahead (1 sign, 1 kind)',()=>{const X=fresh({si:true},2,1);
  const r=roads(X,[['SI_RFR',0,0,0],['BA_RFr',1,0,-1]]);eqT('ahead',{n:1,k:1},X.waySigns(F(X,r)));});
tst('si on: a bend north turns left: the left sign counts (way 1 also counts ahead)',()=>{const X=fresh({si:true},2,1);
  const r=roads(X,[['SI_RFR',0,0,0],['BA_Rr',0,0,-1],['BA_RFr',1,0,1]]);eqT('left and ahead',{n:2,k:2},X.waySigns(F(X,r)));});
tst('si on: a bend north on its own gives the left sign only',()=>{const X=fresh({si:true},2,1);
  const r=roads(X,[['SI_RFR',0,0,0],['BA_Rr',0,0,-1]]);eqT('left',{n:1,k:1},X.waySigns(F(X,r)));});
tst('si on: way 2 (left and right) takes a right turn',()=>{const X=fresh({si:true},2,1);
  const r=roads(X,[['SI_RFR2',0,0,0],['BA_Rr',3,0,-1]]);eqT('right',{n:1,k:1},X.waySigns(F(X,r)));});
tst('si on: way 3 (ahead and right) takes a straight road ahead',()=>{const X=fresh({si:true},2,1);
  const r=roads(X,[['SI_RFR3',0,0,0],['BA_RFr',1,0,-1]]);eqT('ahead',{n:1,k:1},X.waySigns(F(X,r)));});
tst('si on: a sign counts at most once (two ahead directions give one sign)',()=>{const X=fresh({si:true},2,1);
  const r=roads(X,[['SI_RFR',0,0,0],['BA_RFr',1,0,-1],['BA_RFr',1,0,1]]);eqT('one ahead sign',{n:1,k:1},X.waySigns(F(X,r)));});
tst('si on: a junction beside the marker counts nothing',()=>{const X=fresh({si:true},2,1);
  const r=roads(X,[['SI_RFR',0,0,0],['BA_RRR',0,0,-1]]);eqT('junction ends the road',{n:0,k:0},X.waySigns(F(X,r)));});
tst('si on: an empty square beside the marker counts nothing',()=>{const X=fresh({si:true},2,1);
  const r=roads(X,[['SI_RFR',0,0,0]]);eqT('nothing',{n:0,k:0},X.waySigns(F(X,r)));});
tst('si on: two marker tiles on one road each count their own signs',()=>{const X=fresh({si:true},2,1);
  const r=roads(X,[['SI_RFR',0,0,0],['SI_RFR',0,0,-1],['SI_RFR3',0,0,1]]);eqT('three markers',{n:3,k:1},X.waySigns(F(X,r)));});
tst('si on: a sign of a turned marker is read after the turn',()=>{const X=fresh({si:true},2,1);
  const r=roads(X,[['SI_RFR',1,0,0],['BA_RFr',2,-1,0]]);eqT('turned: ahead is west',{n:1,k:1},X.waySigns(F(X,r)));});

// ---- points: featPoints, completeNow, final scoring ----
tst('featPoints: a finished road gets its correct signs times the kinds',()=>{const X=fresh({si:true},2,1);
  const r=roads(X,[['SI_RFR',0,0,0],['BA_Rr',0,0,-1],['BA_RFr',1,0,1]]);const w=X.waySigns(F(X,r));
  eqT('base 3 plus 2 signs times 2 kinds',3+w.n*w.k,X.featPoints(F(X,r),true));eqT('two kinds 2 signs = 4',4,w.n*w.k);});
tst('featPoints: an unfinished road pays 1 per sign whatever the kinds',()=>{const X=fresh({si:true},2,1);
  const r=roads(X,[['SI_RFR',0,0,0],['BA_Rr',0,0,-1],['BA_RFr',1,0,1]]);const w=X.waySigns(F(X,r));
  eqT('base 3 plus 2 signs',3+w.n,X.featPoints(F(X,r),false));});
tst('featPoints: off, the road is worth its tiles only',()=>{const X=fresh({},2,1);
  const r=roads(X,[['SI_RFR',0,0,0],['BA_Rr',0,0,-1],['BA_RFr',1,0,1]]);eqT('complete 3',3,X.featPoints(F(X,r),true));eqT('open 3',3,X.featPoints(F(X,r),false));});
tst('completeNow: the winner is paid the road plus its signs, and the log says signs',()=>{const X=fresh({si:true},2,1);
  const r=roads(X,[['SI_RFR',0,0,0],['BA_Rr',0,0,-1],['BA_RFr',1,0,1]]);putFig(X,0,sOf(X,'0,0','R'));turnOn(X,'0,0',0);
  const want=X.featPoints(F(X,r),true),before=X.G.pl[0].score;X.completeNow(r);
  eqT('paid',want,X.G.pl[0].score-before);ok(X.G.log.some(l=>/signs/.test(l.t)),'log says signs');});
tst('completeNow: with the switch off the same road pays 3',()=>{const X=fresh({},2,1);
  const r=roads(X,[['SI_RFR',0,0,0],['BA_Rr',0,0,-1],['BA_RFr',1,0,1]]);putFig(X,0,sOf(X,'0,0','R'));turnOn(X,'0,0',0);
  X.completeNow(r);eqT('paid 3',3,X.G.pl[0].score);});
tst('finalScores: an unfinished road pays its correct signs, 1 each',()=>{const X=fresh({si:true},2,1);
  const r=roads(X,[['SI_RFR',0,0,0],['BA_Rr',0,0,-1],['BA_RFr',1,0,1]]);putFig(X,0,sOf(X,'0,0','R'));
  const w=X.waySigns(F(X,r));const d=X.finalScores().det.find(q=>q.ty==='R'&&q.r===r);
  ok(!!d,'road in the breakdown');eqT('pts 3 plus signs',3+w.n,d&&d.pts);});
tst('a marker with one straight neighbour has one correct sign',()=>{const X=fresh({si:true},2,1);
  const r=roads(X,[['SI_RFR',0,0,0],['BA_RFr',1,0,-1]]);ok(X.waySigns(F(X,r)).n===1,'one sign');});

// ---- random whole games ----
function playOut(X,seedR,limit){const r=gen(seedR);const bad=[];let n=0;
  while(!X.G.over&&n<limit){const s=X.sideToAct();if(s<0){bad.push('stuck');break}const ms=X.validMoves(s);if(!ms.length){bad.push('no move '+X.G.step);break}
    const m=ms[Math.floor(r()*ms.length)];const res=X.performMove(m,s);if(!res.success){bad.push('refused '+JSON.stringify(m));break}
    const v=X.checkInvariants();if(v.length){bad.push('move '+n+': '+v.slice(0,2).join('; '));break}n++}
  return {bad,over:!!X.G.over,n}}
for(const np of [2,3,4,5]){tst(`random game {si} np ${np}`,()=>{const X=fresh({si:true},np,900+np);const o=playOut(X,700+np,6000);
  eqT(`np ${np} invariants`,[],o.bad);ok(o.over,`np ${np} game ends (moves ${o.n})`)})}
tst('random game np 3 every switch, si on',()=>{const ex={si:true,ic:true,tb:true,wy:true,tw:true,ab:true,sp:true,hi:true,rb:true,cs:true};
  const X=fresh(ex,3,990);const o=playOut(X,600,8000);eqT('invariants',[],o.bad);ok(o.over,'game ends (moves '+o.n+')')});

console.log(pass+' passed, '+fail+' failed');
process.exit(fail?1:0);
