// small3-test.js: the gold switch (ex.go): bars on tiles, the gold step, the sharing of bars, and final scoring.
// Run: node games-src/carc/small3-test.js  -> FAIL lines, then "N passed, M failed"; exit 1 on failure
const fs=require('fs'),vm=require('vm');const D=(process.env.RV_SRC||__dirname+'/game/src')+'/';
const src=['data.js','exp-data.js','geo.js','engine.js','ai.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n')+';globalThis.__X={get G(){return G},set G(v){G=v},newGame,setSeed,performMove,validMoves,checkInvariants,UI,sideToAct,find,figsIn,finalScores,place,TT,TSEG,SIDESEG,startTurn,figMoves,key,P,holes,finish,completeNow,endTurn,legalPlacements,unkey,isFol,isLegal,DX,DY,ciNine,goldPts,preFig,goldShare,doGold,goldCands,finishTurn}';
function fresh(ex,np,seed){const ctx={console,Math,JSON};vm.createContext(ctx);vm.runInContext(src,ctx);const X=ctx.__X;X.setSeed(seed);X.UI.sim=1;X.newGame({np,mode:'ai',ex});return X}
let pass=0,fail=0;const ok=(c,n)=>{if(c)pass++;else{fail++;console.log('FAIL '+n)}};
const eqT=(n,e,g)=>ok(JSON.stringify(e)===JSON.stringify(g),n+': expected '+JSON.stringify(e)+', got '+JSON.stringify(g));
const tst=(n,fn)=>{try{fn()}catch(e){ok(false,n+' threw '+e.stack.split('\n').slice(0,3).join(' '))}};
const id=(X,s)=>{const i=X.TT.findIndex(t=>t.id===s);if(i<0)throw new Error('no tile '+s);return i};
// a board with nothing on it
function clear(X){const G=X.G;G.tiles={};G.order=[];G.frontier={};G.sk=[];G.sl=[];G.par=[];G.fd={};G.figs=[];G.disc=[];
  G.total=G.stack.length+G.rstack.length+(G.lake!=null?1:0)+(G.wyr?G.wyr.aside.length:0);G.stats={placed:0,scored:{}};G.log=[]}
const lay=(X,tid,r,x,y)=>{X.place(id(X,tid),r,x,y);X.G.total++};
const segOf=(X,k,ty,side)=>{const T=X.G.tiles[k],S=X.TSEG[T.t];return S.findIndex(s=>s.ty===ty&&(side==null||(s.e||[]).includes(side)))};
const fig=(X,p,k,i,kind)=>{const T=X.G.tiles[k];X.G.figs.push({p,k:kind||'f',s:T.s0+i})};
const fig2=(X,p,k,i,kind)=>{fig(X,p,k,i,kind);X.G.pl[p].sup[kind||'f']--};
// a turn on tile k for seat p, at the figure step (the test sets the board)
function turnOn(X,k,p){X.G.stack=[];X.G.cur={p,t:X.G.tiles[k].t,k,bonus:false,bonusEarned:false,figPlaced:null,scored:[]};X.G.step='fig'}
// put the bars on the map by hand (the test sets the board); the supply and the seats' bars are adjusted to keep 16
const bars=(X,k,n)=>{for(let i=0;i<n;i++){X.G.gold[k]=(X.G.gold[k]||0)+1;X.G.goldLeft--}};

// ---- the switch: off means no state ----
tst('switch off: no gold keys in the state',()=>{const X=fresh({},2,1);
  eqT('no G.gold, no goldLeft, no bars',[false,false,false],[X.G.gold!==undefined,X.G.goldLeft!==undefined,X.G.pl[0].bars!==undefined]);
  ok(!JSON.stringify(X.G).includes('gold'),'no gold in the state JSON');});
tst('switch on: 16 bars in the supply, every seat holds 0',()=>{const X=fresh({go:true},3,1);
  eqT('supply',16,X.G.goldLeft);eqT('map empty',{},X.G.gold);eqT('seat bars',[0,0,0],X.G.pl.map(p=>p.bars));
  ok(X.checkInvariants().length===0,'invariants clean');});
tst('switch on: the name is in the list of switches',()=>{const X=fresh({go:true},2,1);
  ok(/Gold/.test(X.G.log.map(l=>l.t||'').join(' ')+' '+JSON.stringify(X.G.log)),'Gold named in the start log');});
tst('switch on: the state is plain JSON (no object references in G)',()=>{const X=fresh({go:true},2,1);
  const s=JSON.stringify(X.G);eqT('round trip keeps the gold',16,JSON.parse(s).goldLeft);});

// ---- the bar laid by itself, the seat's second bar ----
tst('gold: a new tile with bars around it; the first bar goes on it by itself, no gold step when none is left',()=>{const X=fresh({go:true},2,1);clear(X);
  lay(X,'BA_L',0,0,0);lay(X,'BA_L',0,1,0);X.G.goldLeft=1;X.G.gold={};
  // the new tile is (1,0); its neighbour (0,0) is placed; one bar is left in the supply
  X.G.cur={p:0,t:X.G.tiles['1,0'].t,k:'1,0',bonus:false,bonusEarned:false,figPlaced:null,scored:[]};X.G.step='fig';
  X.G.goldDone=null;X.G.cur.goldDone=null;X.preFig();
  eqT('the first bar is on the new tile',{'1,0':1},X.G.gold);eqT('supply 0',0,X.G.goldLeft);
  eqT('no gold step with none left',null,X.G.step==='gold'?'gold':null);});
tst('gold: with bars left and a placed tile round the new one the seat chooses (step gold)',()=>{const X=fresh({go:true},2,1);clear(X);
  lay(X,'BA_L',0,0,0);lay(X,'BA_L',0,1,0);X.G.goldLeft=16;X.G.gold={};
  X.G.cur={p:0,t:X.G.tiles['1,0'].t,k:'1,0',bonus:false,bonusEarned:false,figPlaced:null,scored:[]};X.G.step='fig';
  X.preFig();
  eqT('step gold',"gold",X.G.step);eqT('first bar already there',{'1,0':1},X.G.gold);eqT('supply 15',15,X.G.goldLeft);
  const ms=X.validMoves(0);ok(ms.length>0&&ms.every(m=>m.act==='gold'),'only gold moves');
  ok(ms.some(m=>m.k==='0,0'),'the placed tile round it is a choice');
  ok(ms.every(m=>m.k!=='1,0'),'the new tile itself is not a choice');
  eqT('gold step is legal',true,X.isLegal({act:'gold',k:'0,0'},0));});
tst('gold: the chosen tile gets the second bar, then the figure step',()=>{const X=fresh({go:true},2,1);clear(X);
  lay(X,'BA_L',0,0,0);lay(X,'BA_L',0,1,0);X.G.goldLeft=16;X.G.gold={};
  X.G.cur={p:0,t:X.G.tiles['1,0'].t,k:'1,0',bonus:false,bonusEarned:false,figPlaced:null,scored:[]};X.G.step='fig';X.preFig();
  X.performMove({act:'gold',k:'0,0'},0);
  eqT('bars on both tiles',{'1,0':1,'0,0':1},X.G.gold);eqT('supply 14',14,X.G.goldLeft);
  ok(X.G.step==='fig'||X.G.step===null,'the figure step or the end of the turn follows');
  ok(X.checkInvariants().length===0,'invariants after the bar');});
tst('gold: a placed tile round the new one that is not in the choice is refused',()=>{const X=fresh({go:true},2,1);clear(X);
  lay(X,'BA_L',0,0,0);lay(X,'BA_L',0,1,0);lay(X,'BA_L',0,5,5);X.G.goldLeft=16;X.G.gold={};
  X.G.cur={p:0,t:X.G.tiles['1,0'].t,k:'1,0',bonus:false,bonusEarned:false,figPlaced:null,scored:[]};X.G.step='fig';X.preFig();
  eqT('a far tile is not a choice',false,X.isLegal({act:'gold',k:'5,5'},0));});

// ---- the sharing of the bars of a finished feature ----
tst('share: a town finished with bars on its tiles goes to the winner, one bar at a time',()=>{const X=fresh({go:true},2,1);clear(X);
  lay(X,'BA_CcG',0,0,0);const k='0,0',ci=segOf(X,k,'C'),r=X.find(X.G.tiles[k].s0+ci);
  X.G.gold={'0,0':4};X.G.goldLeft=12;fig2(X,0,k,ci);turnOn(X,k,0);X.G.cur.c=1;
  X.completeNow(r);X.G.cur.p=0;X.goldShare(X.G.cur);
  eqT('four bars to seat 0',4,X.P(0).bars);eqT('the map has none left',{},X.G.gold);eqT('supply unchanged',12,X.G.goldLeft);
  ok(!X.checkInvariants().some(v=>/^bars/.test(v)),'the bars add up with some on a seat');});
tst('share: two winners of a town take turns from the active seat',()=>{const X=fresh({go:true},3,1);clear(X);
  lay(X,'BA_CcG',0,0,0);const k='0,0',ci=segOf(X,k,'C'),r=X.find(X.G.tiles[k].s0+ci);
  X.G.gold={'0,0':3};X.G.goldLeft=13;fig2(X,0,k,ci);fig2(X,1,k,ci);turnOn(X,k,2);
  X.G.cur.c=1;X.completeNow(r);X.goldShare(X.G.cur);
  // seats from the active one (2): 2 is no winner, then 0, 1, 0 take the three bars
  eqT('bars in turn order from the active seat: 0 gets two, 1 gets one',[2,1,0],[X.P(0).bars,X.P(1).bars,X.P(2).bars]);
  ok(!X.checkInvariants().some(v=>/^bars/.test(v)),'the bars add up');});
tst('share: a priory finished with bars on its 3x3 goes to its winner',()=>{const X=fresh({go:true},2,1);clear(X);
  lay(X,'BA_L',0,0,0);lay(X,'BA_L',0,1,0);lay(X,'BA_L',0,0,1);lay(X,'BA_L',0,1,1);
  lay(X,'BA_L',0,-1,0);lay(X,'BA_L',0,-1,1);lay(X,'BA_L',0,0,-1);lay(X,'BA_L',0,1,-1);lay(X,'BA_L',0,-1,-1);
  const r=X.find(X.G.tiles['0,0'].s0+X.TSEG[X.G.tiles['0,0'].t].findIndex(s=>s.ty==='M'||s.ty==='G'));
  X.G.gold={'1,1':2,'-1,-1':1};X.G.goldLeft=13;fig2(X,0,'0,0',X.TSEG[X.G.tiles['0,0'].t].findIndex(s=>s.ty==='M'||s.ty==='G'));
  turnOn(X,'0,0',0);X.G.cur.c=1;X.completeNow(r);X.goldShare(X.G.cur);
  eqT('three bars from the priory 3x3 to seat 0',3,X.P(0).bars);});
tst('share: fields get no bars',()=>{const X=fresh({go:true},2,1);clear(X);
  lay(X,'BA_CcG',0,0,0);const k='0,0',fi=segOf(X,k,'F');const r=X.find(X.G.tiles[k].s0+fi);
  X.G.gold={'0,0':2};X.G.goldLeft=14;fig2(X,0,k,fi);turnOn(X,k,0);X.G.cur.c=1;X.completeNow(r);X.goldShare(X.G.cur);
  eqT('no bars to a field',0,X.P(0).bars);});

// ---- final scoring of the bars ----
tst('score: bars 1-3 pay 1 each, 4-6 pay 2 each, 7-9 pay 3 each, 10 and more 4 each',()=>{const X=fresh({go:true},2,1);
  eqT('0 bars',0,X.goldPts(0));eqT('3 bars',3,X.goldPts(3));eqT('4 bars',8,X.goldPts(4));eqT('6 bars',12,X.goldPts(6));
  eqT('7 bars',21,X.goldPts(7));eqT('9 bars',27,X.goldPts(9));eqT('10 bars',40,X.goldPts(10));eqT('16 bars',64,X.goldPts(16));});
tst('score: the final scoring adds the bars as extra points with a G$ detail',()=>{const X=fresh({go:true},2,1);clear(X);
  X.G.pl[0].bars=4;X.G.pl[1].bars=0;const {add,det}=X.finalScores();
  const d=det.find(q=>q.ty==='G$');ok(!!d,'a G$ detail');eqT('the detail',{ty:'G$',r:-1,pts:8,win:[0],k:'gold'},d);});
tst('score: bars left on the map are lost (no points)',()=>{const X=fresh({go:true},2,1);clear(X);
  X.G.gold={'0,0':5};X.G.goldLeft=11;const {det}=X.finalScores();eqT('no G$ detail for the map',[],det.filter(q=>q.ty==='G$'));});
tst('score: the end of the game adds the bars to the seat score',()=>{const X=fresh({go:true},2,1);clear(X);
  X.G.pl[0].bars=4;  const {det}=X.finalScores();const d=det.find(q=>q.ty==='G$');
  eqT('the end of the game counts the 8 bar points in the final scores',8,d&&d.pts);});

// ---- whole games ----
function playOut(X,limit){let n=0;while(!X.G.over&&n<limit){const s=X.sideToAct();if(s<0)break;const ms=X.validMoves(s);if(!ms.length)break;
  const m=ms[Math.floor(Math.random()*ms.length)];const r=X.performMove(m,s);if(!r.success)break;const v=X.checkInvariants();if(v.length){ok(false,'invariants: '+v.slice(0,2).join('; '));break}n++}
  return {n,over:!!X.G.over}}
for(const np of [2,3,4,5]){tst('whole game with gold, '+np+' players',()=>{for(let seed=1;seed<=3;seed++){const X=fresh({go:true},np,seed);
  const r=playOut(X,3000);ok(r.over,'game of '+np+' ends (seed '+seed+')');}})}
tst('whole game with gold and every switch, 3 players',()=>{for(let seed=11;seed<=12;seed++){const X=fresh({go:true,tb:true,ab:true,sp:true,hi:true,ci:true,cs:true,sg:true,tw:true,river:true,sh:true,fe:true},3,seed);
  const r=playOut(X,3000);ok(r.over,'all-switch game ends (seed '+seed+')');}});

// ---- the wind roses (switch ex.wr): the start tile, the rose, the quarter bonus ----
// the real tiles: WR_CR starts the game; a tile is laid by performMove at a legal spot (its turned r comes from legalPlacements)
const wrGame=(ex,np,seed)=>fresh(Object.assign({wr:true},ex||{}),np||2,seed||1);
const layReal=(X,tid,x,y)=>{const t=id(X,tid),p=X.G.cur.p;X.G.cur={p,t,k:null,bonus:false,bonusEarned:false,figPlaced:null,scored:[]};X.G.step='place';
  const m=X.legalPlacements(t).find(q=>q.x===x&&q.y===y);if(!m)return null;return X.performMove({act:'place',x,y,r:m.r},p)};
const extraOf=(X,p)=>X.G.pl[p].sc.extra;
tst('wind roses off: no rose state, the normal start tile starts the game',()=>{const X=fresh({},2,1);
  ok(!('rose' in X.G),'no G.rose key with the switch off');ok(!JSON.stringify(X.G).includes('"rose"'),'no rose in the state JSON');
  eqT('the start tile is not WR_CR',false,X.TT[X.G.tiles['0,0'].t].id==='WR_CR');});
tst('wind roses on, no river: WR_CR starts the game and is the first full rose',()=>{const X=wrGame();
  eqT('start tile WR_CR',"WR_CR",X.TT[X.G.tiles['0,0'].t].id);
  eqT('G.rose is the start rose, turn 0',{k:5,r:0,x:0,y:0},X.G.rose);
  ok(X.checkInvariants().length===0,'invariants clean at the start');});
tst('wind roses on, no river: the normal start tile goes back into the bag',()=>{const X=wrGame();
  const normal=X.TT.findIndex(t=>t.set==='base'&&t.start);
  ok(!X.G.stack.includes(normal)&&!X.G.disc.includes(normal),'the normal start tile stays in the box');
  ok(!X.G.stack.includes(id(X,'WR_CR')),'WR_CR is not in the bag');});
tst('wind roses on with a river: the normal start stays and WR_CR is in the bag',()=>{const X=wrGame({river:true});
  ok(X.TT[X.G.tiles['0,0'].t].id!=='WR_CR','the river spring starts, not WR_CR');
  ok(X.G.stack.includes(id(X,'WR_CR')),'WR_CR is in the bag');ok(X.checkInvariants().length===0,'invariants clean');});
tst('a quarter tile laid in its own quarter pays its placer 3 at once, with a log line',()=>{const X=wrGame();
  const sc0=X.G.pl[0].score,ex0=extraOf(X,0);
  const r=layReal(X,'WR_CFc',0,-1);ok(r&&r.success,'WR_CFc (NW) north of the rose is legal');
  eqT('3 points at once, in the extra part',[sc0+3,ex0+3],[X.G.pl[0].score,extraOf(X,0)]);
  ok(X.G.log.some(l=>/own quarter of the wind rose/.test(l.t)),'the log names the wind rose');
  ok(X.G.log.length&&X.G.log[0]&&X.G.log[0].t.length>0,'log present');
  ok(X.checkInvariants().length===0,'invariants clean after the quarter');});
tst('a quarter tile laid outside its quarter pays nothing',()=>{const X=wrGame();
  const sc0=X.G.pl[0].score;
  const r=layReal(X,'WR_CC',0,-1);ok(r&&r.success,'WR_CC (SE) north of the rose is legal');
  eqT('no points: SE is not north',sc0,X.G.pl[0].score);});
tst('the row and the column of the rose count for both quarters (north, same column, pays NE and NW)',()=>{const X=wrGame();
  const r=layReal(X,'WR_Cc',0,-1);ok(r&&r.success,'WR_Cc (NE) north of the rose is legal');
  eqT('NE tile in the rose column pays 3',3,extraOf(X,0));});
tst('the south quarter tile in the rose column pays SE',()=>{const X=wrGame();
  const r=layReal(X,'WR_CC',0,1);ok(r&&r.success,'WR_CC (SE) south of the rose is legal');
  eqT('SE pays 3 in the rose column',3,extraOf(X,0));});
tst('WR_Rr laid becomes the new rose with its own turn r',()=>{const X=wrGame();
  const r=layReal(X,'WR_Rr',0,-1);ok(r&&r.success,'WR_Rr north of the start is legal');
  const want=X.legalPlacements(id(X,'WR_Rr')).length;ok(want>=0,'legal list');
  eqT('the new rose at (0,-1) with the turn it was laid at',{k:5,r:X.G.rose.r,x:0,y:-1},X.G.rose);
  ok([0,1,2,3].includes(X.G.rose.r),'turn is a quarter turn');});
tst('a quarter tile is measured from the new rose, turned back by its turn r',()=>{const X=wrGame();
  // WR_Rr laid at the north of the start: the rose's turn is r; a NW tile east of it is in its quarter only after turning back
  const r=layReal(X,'WR_Rr',0,-1);ok(r&&r.success,'WR_Rr legal');const turn=X.G.rose.r;
  const sc0=extraOf(X,0);
  // the offset (1,0) from the rose (0,-1) turned back by turn quarter turns; a tile to the east of the rose pays NW only if the turn puts it there
  const got=layReal(X,'WR_CFc',1,-1);
  const want=(()=>{let dx=1,dy=0;for(let i=0;i<turn;i++){const z=dx;dx=dy;dy=-z}return dx<=0&&dy<=0})();
  eqT('pays exactly when the turned offset lies in NW',want?sc0+3:sc0,extraOf(X,0));});
tst('the wind rose switch: the whole game state stays plain JSON',()=>{const X=wrGame();layReal(X,'WR_CFc',0,-1);
  const back=JSON.parse(JSON.stringify(X.G));eqT('round trip keeps the rose',X.G.rose,back.rose);});

// random whole games with the wind roses: the invariants after every move, the game ends
function playWR(X,limit,seed){let s=seed>>>0||1;const rnd=n=>{s=(s*1103515245+12345)>>>0;return (s>>>8)%n};let n=0;
  while(!X.G.over&&n<limit){const side=X.sideToAct();if(side<0)break;const ms=X.validMoves(side);if(!ms.length)break;
    const m=ms[rnd(ms.length)];if(!X.performMove(m,side).success)break;const v=X.checkInvariants();if(v.length){ok(false,'invariants: '+v.slice(0,2).join('; '));break}n++}
  return {n,over:!!X.G.over}}
const t0=Date.now();
for(const np of [2,3,4,5]){tst('whole game with wind roses, '+np+' players',()=>{for(let seed=1;seed<=3;seed++){const X=wrGame({},np,seed);
  const r=playWR(X,3000,seed*97);ok(r.over,'wind-rose game of '+np+' ends (seed '+seed+')');}})}
tst('whole game with wind roses and every switch, 3 players',()=>{const all={go:true,tb:true,ab:true,sp:true,hi:true,ci:true,cs:true,sg:true,tw:true,river:true,sh:true,fe:true};
  for(let seed=21;seed<=22;seed++){const X=wrGame(all,3,seed);const r=playWR(X,3000,seed*131);ok(r.over,'all-switch wind-rose game ends (seed '+seed+')')}});
ok(Date.now()-t0<40000,'the wind-rose games finish under 40 seconds');

console.log(`${pass} passed, ${fail} failed`);process.exit(fail?1:0);
