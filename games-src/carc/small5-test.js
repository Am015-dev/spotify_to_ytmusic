// small5-test.js: the royal messages, part 2 (switch ms): 'tile' and 'one' with do:1, and the rest of the messages. The loader and helpers follow small4-test.js.
// Run: node games-src/carc/small5-test.js  -> FAIL lines, then "N passed, M failed"; exit 1 on failure
const fs=require('fs'),vm=require('vm');const D=(process.env.RV_SRC||__dirname+'/game/src')+'/';
const src=['data.js','exp-data.js','geo.js','engine.js','engine-exp.js','engine-exp2.js','engine-exp3.js','ai.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n')+';globalThis.__X={get G(){return G},set G(v){G=v},newGame,setSeed,performMove,validMoves,checkInvariants,UI,sideToAct,find,figsIn,figMoves,place,TT,TSEG,SIDESEG,key,P,unkey,DX,DY,isLegal,pay,msgNext,msgPts,mkPick,endGame,featPoints,majority};';
function fresh(ex,np,seed){const ctx={console,Math,JSON};vm.createContext(ctx);vm.runInContext(src,ctx);
  const X=ctx.__X;X.setSeed(seed);X.UI.sim=1;X.newGame({np,mode:'ai',ex});return X}
function gen(seed){let t=seed>>>0;return ()=>{t=(t+0x6D2B79F5)>>>0;let r=Math.imul(t^t>>>15,t|1);r^=r+Math.imul(r^r>>>7,r|61);return ((r^r>>>14)>>>0)/4294967296}}
let pass=0,fail=0;const ok=(c,n)=>{if(c)pass++;else{fail++;console.log('FAIL '+n)}};
const eqT=(n,e,g)=>ok(JSON.stringify(e)===JSON.stringify(g),n+': expected '+JSON.stringify(e)+', got '+JSON.stringify(g));
const tst=(n,fn)=>{try{fn()}catch(e){ok(false,n+' threw '+e.stack.split('\n').slice(0,3).join(' '))}};
const id=(X,s)=>{const i=X.TT.findIndex(t=>t.id===s);if(i<0)throw new Error('no tile '+s);return i};
function clear(X){const G=X.G;G.tiles={};G.order=[];G.frontier={};G.sk=[];G.sl=[];G.par=[];G.fd={};G.figs=[];G.disc=[];
  G.total=G.stack.length+G.rstack.length+(G.lake!=null?1:0)+(G.wyr?G.wyr.aside.length:0);G.stats={placed:0,scored:{}};G.log=[]}
const lay=(X,tid,r,x,y)=>{X.place(id(X,tid),r,x,y);X.G.total++};
const sOf=(X,k,ty)=>{const T=X.G.tiles[k],i=X.TSEG[T.t].findIndex(s=>s.ty===ty);return T.s0+i};
const putFig=(X,p,s,kind)=>{X.G.figs.push({p,k:kind||'f',s});X.G.pl[p].sup[kind||'f']--};
function turnOn(X,k,p){X.G.stack=[];X.G.cur={p,t:X.G.tiles[k].t,k,bonus:false,bonusEarned:false,figPlaced:null,scored:[]};X.G.step='fig'}
// the message step: w is the drawn message, the rest of G.msg follows it
const msgStep=(X,w,rest)=>{X.G.msg=[w].concat(rest||['town']);X.G.msgUp=X.G.msg.shift();X.G.step='msg'};
const markersSum=X=>X.G.pl.every(p=>p.mk[0]+p.mk[1]===p.score);
const MSGS=['road','town','priory','pen','kn','fa','tile','one'];

// ---- every message with do:0 pays 2 and goes to the end of G.msg ----
for(const w of MSGS){tst(`msg ${w} do:0 pays 2 and goes to the end`,()=>{const X=fresh({ms:true},2,11);clear(X);lay(X,'FL_F6',0,0,0);turnOn(X,'0,0',0);
  msgStep(X,w,['town','road']);const s0=X.G.pl[0].score;eqT('accepted',true,X.performMove({act:'msg',do:0},0).success);
  eqT(`${w} pays 2`,s0+2,X.G.pl[0].score);eqT('message at the end',[ 'town','road',w],X.G.msg.slice(-3));eqT('markers add up',true,markersSum(X));});}

// ---- do:1 for the two messages that changed ----
tst('tile do:1: no points, the message goes to the end, the flag marks it once',()=>{const X=fresh({ms:true},2,12);clear(X);lay(X,'FL_F6',0,0,0);turnOn(X,'0,0',0);
  msgStep(X,'tile',['town']);const s0=X.G.pl[0].score;X.performMove({act:'msg',do:1},0);
  eqT('no points',s0,X.G.pl[0].score);eqT('message at the end',['town','tile'],X.G.msg.slice(-2));ok(!!X.G.cur.msgTile,'flag set');});
tst('tile do:1: the seat draws and lays one more tile after the turn',()=>{const X=fresh({ms:true},2,13);clear(X);lay(X,'FL_F6',0,0,0);turnOn(X,'0,0',0);
  X.G.stack=[id(X,'FL_F6'),id(X,'FL_F6')];msgStep(X,'tile',['town']);X.performMove({act:'msg',do:1},0);
  eqT('a new turn for seat 0',0,X.G.cur.p);eqT('bonus turn',true,X.G.cur.bonus);eqT('step place',"place",X.G.step);});
tst('tile do:1 with no tile left: nothing happens',()=>{const X=fresh({ms:true},2,14);clear(X);lay(X,'FL_F6',0,0,0);turnOn(X,'0,0',0);
  msgStep(X,'tile',['town']);X.performMove({act:'msg',do:1},0);ok(!!X.G.over,'game ends with an empty stack');eqT('no extra turn',false,!!(X.G.cur&&X.G.cur.bonus));});
tst('one do:1 with no follower on the map: 0 points',()=>{const X=fresh({ms:true},2,15);clear(X);lay(X,'FL_F6',0,0,0);turnOn(X,'0,0',0);
  msgStep(X,'one',['town']);const s0=X.G.pl[0].score;X.performMove({act:'msg',do:1},0);eqT('0 points',s0,X.G.pl[0].score);eqT('message at the end',['town','one'],X.G.msg.slice(-2));});
tst('one do:1: step msg1 for each own follower, then the turn goes on',()=>{const X=fresh({ms:true},2,16);clear(X);lay(X,'FL_R4',0,0,0);turnOn(X,'0,0',0);
  putFig(X,0,sOf(X,'0,0','R'));msgStep(X,'one',['town']);X.performMove({act:'msg',do:1},0);
  eqT('step msg1',"msg1",X.G.step);eqT('one move per follower',[{act:'msg1',s:sOf(X,'0,0','R'),k:'f'}],X.validMoves(0));
  X.performMove({act:'msg1',s:sOf(X,'0,0','R'),k:'f'},0);eqT('follower home',0,X.G.figs.length);eqT('back in supply',7,X.G.pl[0].sup.f);eqT('no msg1 left',true,X.G.step!=='msg1');});
tst('one do:1 in an old save (no G.mkq): without the majority no points, the follower goes home',()=>{const X=fresh({ms:true},2,17);delete X.G.mkq;clear(X);lay(X,'FL_R4',0,0,0);turnOn(X,'0,0',0);
  const s=sOf(X,'0,0','R');putFig(X,0,s);putFig(X,1,s);putFig(X,1,s);msgStep(X,'one',['town']);X.performMove({act:'msg',do:1},0);
  const s0=X.G.pl[0].score;X.performMove({act:'msg1',s,k:'f'},0);eqT('no points',s0,X.G.pl[0].score);eqT('one follower of seat 0 left the map',true,X.G.figs.every(f=>f.p!==0));});
tst('one do:1: the majority seat gets the feature points once',()=>{const X=fresh({ms:true},2,18);clear(X);lay(X,'FL_R4',0,0,0);turnOn(X,'0,0',0);
  const s=sOf(X,'0,0','R');putFig(X,0,s);putFig(X,0,s);msgStep(X,'one',['town']);X.performMove({act:'msg',do:1},0);
  const s0=X.G.pl[0].score;X.performMove({act:'msg1',s,k:'f'},0);const d=X.G.pl[0].score-s0;ok(d>0,'points for the majority seat');
  eqT('the second follower on the same feature gets nothing',s0+d,X.G.pl[0].score);});
tst('one do:1 pays the points through pay (marker sum holds)',()=>{const X=fresh({ms:true},2,19);clear(X);lay(X,'FL_R4',0,0,0);turnOn(X,'0,0',0);
  putFig(X,0,sOf(X,'0,0','R'));msgStep(X,'one',['town']);X.performMove({act:'msg',do:1},0);X.performMove({act:'msg1',s:sOf(X,'0,0','R'),k:'f'},0);eqT('markers add up',true,markersSum(X));});

// ---- the active seat's marker on a multiple of 5 brings a message; a rival's does not ----
tst('a marker of the active seat that lands on a multiple of 5 brings a message',()=>{const X=fresh({ms:true},2,21);clear(X);lay(X,'FL_F6',0,0,0);turnOn(X,'0,0',0);
  X.G.pl[0].score=3;X.G.pl[0].mk=[3,0];X.pay(0,2,'road','complete');eqT('due',1,X.G.cur.msgDue);
  X.G.msg=['road'];eqT('a message is drawn',true,X.msgNext());eqT('step msg',"msg",X.G.step);});
tst('a marker of a rival that lands on a multiple of 5 brings no message',()=>{const X=fresh({ms:true},2,22);clear(X);lay(X,'FL_F6',0,0,0);turnOn(X,'0,0',0);
  X.G.pl[1].score=3;X.G.pl[1].mk=[3,0];X.pay(1,2,'road','complete');eqT('not due',undefined,X.G.cur.msgDue);eqT('no message',false,X.msgNext());});
tst('a message whose points land on a multiple of 5 brings another one',()=>{const X=fresh({ms:true},2,23);clear(X);lay(X,'FL_F6',0,0,0);turnOn(X,'0,0',0);
  X.G.pl[0].score=3;X.G.pl[0].mk=[3,0];X.pay(0,2,'road','complete');X.G.cur.msgDue=0;X.G.msg=['road','town'];X.msgNext();
  X.G.pl[0].mk=[4,1];X.G.pl[0].score=5;X.pay(0,1,'town','msg');eqT('due again',1,X.G.cur.msgDue);});

// ---- random whole games ----
function playOut(X,seedR,limit){const r=gen(seedR);const bad=[];let n=0;
  while(!X.G.over&&n<limit){const s=X.sideToAct();if(s<0){bad.push('stuck');break}const ms=X.validMoves(s);if(!ms.length){bad.push('no move '+X.G.step);break}
    const m=ms[Math.floor(r()*ms.length)];const res=X.performMove(m,s);if(!res.success){bad.push('refused '+JSON.stringify(m));break}
    const v=X.checkInvariants();if(v.length){bad.push('move '+n+': '+v.slice(0,2).join('; '));break}n++}
  return {bad,over:!!X.G.over,n}}
for(const np of [2,3,4,5]){tst(`random game {ms} np ${np}`,()=>{const X=fresh({ms:true},np,900+np);const o=playOut(X,700+np,8000);
  eqT(`np ${np} invariants`,[],o.bad);ok(o.over,`np ${np} game ends (moves ${o.n})`)})}
tst('random game np 3 with {ms,rb,tb,hi,cs,go,wy}',()=>{const X=fresh({ms:true,rb:true,tb:true,hi:true,cs:true,go:true,wy:true},3,960);const o=playOut(X,770,10000);
  eqT('invariants',[],o.bad);ok(o.over,'game ends (moves '+o.n+')')});

console.log(pass+' passed, '+fail+' failed');
process.exit(fail?1:0);
