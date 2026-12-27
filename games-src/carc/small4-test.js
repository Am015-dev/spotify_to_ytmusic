// small4-test.js: the gliders (switch fl). The loader and helpers follow small-test.js.
// The glider FL_F6 (all fields, flag west = dir 6) sits on 0,0; its flights go west, so a flight of n steps lands on -n,0.
// Tiles between are all-field fillers (FL_F6), so every touching edge matches.
// Run: node games-src/carc/small4-test.js  -> FAIL lines, then "N passed, M failed"; exit 1 on failure
const fs=require('fs'),vm=require('vm');const D=(process.env.RV_SRC||__dirname+'/game/src')+'/';
const src=['data.js','exp-data.js','geo.js','engine.js','engine-exp.js','engine-exp2.js','engine-exp3.js','ai.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n')+';globalThis.__X={get G(){return G},set G(v){G=v},newGame,setSeed,performMove,validMoves,checkInvariants,UI,sideToAct,find,figsIn,figMoves,place,TT,TSEG,SIDESEG,key,P,unkey,DX,DY,isLegal,flyCands,robAsk,robMoves,endGame,pay};';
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
// the glider on 0,0 with its turn
const kit=(X,tid,r)=>{clear(X);lay(X,tid||'FL_F6',r||0,0,0);turnOn(X,'0,0',0)};
// a row of fields from -1,0 to the square before the landing square -n,0
const fill=(X,n)=>{for(let i=1;i<n;i++)lay(X,'FL_F6',0,-i,0)};
const flies=(X,p)=>X.figMoves(p==null?0:p).filter(m=>m.act==='fly');
const onS=(X,s)=>X.G.figs.filter(f=>f.s===s).length;

// ---- the switch and the offer ----
tst('fl off: a glider tile offers no flight',()=>{const X=fresh({},2,1);kit(X);eqT('no fly moves',[],flies(X));});
tst('fl off: the switch is off and no figure has a flight',()=>{const X=fresh({},2,1);ok(!X.G.ex.fl,'fl is off');});
tst('fl on: the glider offers a flight for a follower in supply',()=>{const X=fresh({fl:true},2,1);kit(X);eqT('one flight, the follower',[{act:'fly',k:'f'}],flies(X));});
tst('fl on: a tile without a flag offers no flight',()=>{const X=fresh({fl:true},2,1);clear(X);lay(X,'BA_L',0,0,0);turnOn(X,'0,0',0);eqT('no fly',[],flies(X));});
tst('fl on: a kind with no figure in supply is not offered',()=>{const X=fresh({fl:true},2,1);kit(X);X.G.pl[0].sup.f=0;eqT('none without a follower',[],flies(X));});
tst('fl on: the champion, showmaster and reeve are offered when in supply',()=>{const X=fresh({fl:true,ic:true,ci:true,ab:true},2,1);kit(X);
  eqT('f big shw may',['f','big','shw','may'],flies(X).map(m=>m.k));});
tst('fl on: a turned glider is still offered once',()=>{const X=fresh({fl:true},2,1);kit(X,'FL_F6',1);eqT('one flight',1,flies(X).length);});

// ---- roll and direction ----
tst('fly: the roll is 1,1,2,2,3,3 for dice 0..5 (the landing is that many squares west)',()=>{
  const want={0:1,1:1,2:2,3:2,4:3,5:3};for(const v of [0,1,2,3,4,5]){const n=want[v];const X=fresh({fl:true},2,1);kit(X);fill(X,n);lay(X,'BA_L',0,-n,0);
    X.force(v);X.performMove({act:'fly',k:'f'},0);eqT('die '+v+' lands '+n+' west',1,onS(X,sOf(X,'-'+n+',0','M')));}});
tst('fly: a flight of 2 steps lands two tiles west, not the one between',()=>{const X=fresh({fl:true},2,1);kit(X);fill(X,2);lay(X,'BA_L',0,-2,0);
  X.force(2);X.performMove({act:'fly',k:'f'},0);eqT('on the tile two west',1,onS(X,sOf(X,'-2,0','M')));eqT('none on the field between',0,onS(X,sOf(X,'-1,0','F')));});
tst('fly: a turned glider flies in its turned flag (r 1: flag north)',()=>{const X=fresh({fl:true},2,1);kit(X,'FL_F6',1);lay(X,'BA_L',0,0,-1);
  X.force(0);X.performMove({act:'fly',k:'f'},0);eqT('landed north',1,onS(X,sOf(X,'0,-1','M')));});
tst('fly: a turned glider does not land west where the flag used to be',()=>{const X=fresh({fl:true},2,1);kit(X,'FL_F6',1);lay(X,'FL_F6',0,-1,0);lay(X,'BA_L',0,-2,0);
  X.force(2);X.performMove({act:'fly',k:'f'},0);eqT('no figure at all',0,X.G.figs.length);eqT('supply kept',7,X.G.pl[0].sup.f);});

// ---- no place ----
tst('fly: no place to land: the follower goes back to the supply and the figure step is over',()=>{const X=fresh({fl:true},2,1);kit(X);
  X.force(0);const r=X.performMove({act:'fly',k:'f'},0);eqT('move accepted',true,r.success);
  eqT('no figure on the board',0,X.G.figs.length);eqT('supply back',7,X.G.pl[0].sup.f);eqT('no land step',true,X.G.step!=='land');});
tst('fly: a field is never a landing place',()=>{const X=fresh({fl:true},2,1);kit(X);lay(X,'FL_F6',0,-1,0);
  X.force(0);X.performMove({act:'fly',k:'f'},0);eqT('no figure on the field',0,X.G.figs.length);eqT('supply back',7,X.G.pl[0].sup.f);});
tst('fly: a finished priory is no landing place',()=>{const X=fresh({fl:true},2,1);kit(X);lay(X,'BA_L',0,-1,0);
  X.G.fd[X.find(sOf(X,'-1,0','M'))].done=1;X.force(0);X.performMove({act:'fly',k:'f'},0);eqT('no figure',0,X.G.figs.length);});
tst('fly: a priory with its eight squares full is no landing place',()=>{const X=fresh({fl:true},2,1);kit(X);lay(X,'BA_L',0,-1,0);
  for(const [x,y] of [[-2,-1],[-1,-1],[0,-1],[-2,0],[-2,1],[-1,1],[0,1]])lay(X,'FL_F6',0,x,y);
  X.force(0);X.performMove({act:'fly',k:'f'},0);eqT('no figure on the full priory',0,onS(X,sOf(X,'-1,0','M')));eqT('supply back',7,X.G.pl[0].sup.f);});

// ---- one place and several places ----
tst('fly: one place: the follower lands there at once (a road)',()=>{const X=fresh({fl:true},2,1);kit(X);lay(X,'FL_R4',0,-1,0);
  X.force(0);X.performMove({act:'fly',k:'f'},0);eqT('on the road of that tile',1,onS(X,sOf(X,'-1,0','R')));eqT('no land step',true,X.G.step!=='land');});
tst('fly: several places: step land with one move per place (road and priory)',()=>{const X=fresh({fl:true},2,1);kit(X);fill(X,2);lay(X,'BA_LR',2,-2,0);
  X.force(2);X.performMove({act:'fly',k:'f'},0);eqT('step land','land',X.G.step);eqT('fly kept',{k:'f'},X.G.cur.fly);
  const R=sOf(X,'-2,0','R'),M=sOf(X,'-2,0','M');
  eqT('two land moves (the road and the priory)',[{act:'land',s:R},{act:'land',s:M}].sort((a,b)=>a.s-b.s),X.validMoves(0).slice().sort((a,b)=>a.s-b.s));});
tst('fly: land chooses the priory: the follower stands on it, the step is over',()=>{const X=fresh({fl:true},2,1);kit(X);fill(X,2);lay(X,'BA_LR',2,-2,0);
  X.force(2);X.performMove({act:'fly',k:'f'},0);const M=sOf(X,'-2,0','M');
  X.performMove({act:'land',s:M},0);eqT('on the priory',1,onS(X,M));eqT('fly cleared',null,X.G.cur.fly);eqT('supply down by one',6,X.G.pl[0].sup.f);});
tst('fly: more than one follower may share one segment',()=>{const X=fresh({fl:true},2,1);kit(X);fill(X,2);lay(X,'BA_L',0,-2,0);
  putFig(X,1,sOf(X,'-2,0','M'));X.force(2);X.performMove({act:'fly',k:'f'},0);
  eqT('two followers on that priory',2,onS(X,sOf(X,'-2,0','M')));});
tst('fly: a reeve lands only in a town (a priory is no place for it)',()=>{const X=fresh({fl:true,ab:true},2,1);kit(X);lay(X,'BA_L',0,-1,0);
  X.force(0);X.performMove({act:'fly',k:'may'},0);eqT('no reeve on the priory',0,X.G.figs.length);eqT('reeve kept',1,X.G.pl[0].sup.may);});
tst('fly: a reeve lands in a town',()=>{const X=fresh({fl:true,ab:true},2,1);kit(X);lay(X,'BA_CcG',0,-1,0);
  X.force(0);X.performMove({act:'fly',k:'may'},0);eqT('the reeve in the town',1,onS(X,sOf(X,'-1,0','C')));});

// ---- random whole games ----
function playOut(X,seedR,limit){const r=gen(seedR);const bad=[];let n=0,fl=0;
  while(!X.G.over&&n<limit){const s=X.sideToAct();if(s<0){bad.push('stuck');break}const ms=X.validMoves(s);if(!ms.length){bad.push('no move '+X.G.step);break}
         const m=ms[Math.floor(r()*ms.length)];if(m.act==='fly'||m.act==='land')fl++;if(m.act==='rob')robSeen++;const res=X.performMove(m,s);if(!res.success){bad.push('refused '+JSON.stringify(m));break}
    const v=X.checkInvariants();if(v.length){bad.push('move '+n+': '+v.slice(0,2).join('; '));break}n++}
  return {bad,over:!!X.G.over,n,fl}}
let flSeen=0,robSeen=0;
for(const np of [2,3,4,5]){for(let j=0;j<2;j++){tst(`random game {fl} np ${np} #${j}`,()=>{const X=fresh({fl:true},np,700+np*10+j);const o=playOut(X,300+np*10+j,6000);
  flSeen+=o.fl;eqT(`np ${np} #${j} invariants`,[],o.bad);ok(o.over,`np ${np} #${j} game ends (moves ${o.n})`)})}}
for(let j=0;j<2;j++){tst(`random game np 3 every switch #${j}`,()=>{const ex={hi:true,sp:true,ic:true,tb:true,abb:true,wy:true,tw:true,kr:true,ab:true,sg:true,sk:true,sh:true,fe:true,cs:true,c2:true,ci:true,fl:true};
  const X=fresh(ex,3,950+j);const o=playOut(X,400+j,8000);flSeen+=o.fl;eqT('invariants',[],o.bad);ok(o.over,'game ends (moves '+o.n+')')})}
tst('random games: flights were made',()=>{ok(flSeen>0,'no fly or land move in the random games')});

// ---- the robbers (switch rb): the step, the moves, the payment, the end ----
// the money bag tile RB_C on 0,0 with its turn; the step is not asked yet
const bagKit=(X)=>{clear(X);lay(X,'RB_C',0,0,0);turnOn(X,'0,0',0)};
tst('rb off: a money bag tile asks nothing',()=>{const X=fresh({},2,1);bagKit(X);eqT('no ask',false,X.robAsk());eqT('still fig',"fig",X.G.step);});
tst('rb on: a plain tile asks nothing',()=>{const X=fresh({rb:true},2,1);clear(X);lay(X,'BA_L',0,0,0);turnOn(X,'0,0',0);eqT('no ask',false,X.robAsk());eqT('still fig',"fig",X.G.step);});
tst('rb on: a money bag tile goes to step rob, asking the active seat',()=>{const X=fresh({rb:true},2,1);bagKit(X);
  eqT('asked',true,X.robAsk());eqT('step',"rob",X.G.step);eqT('rq',[0],X.G.rq);eqT('side to act',0,X.sideToAct());});
tst('rb on: asked once a turn',()=>{const X=fresh({rb:true},2,1);bagKit(X);X.robAsk();X.G.step='fig';eqT('no second ask',false,X.robAsk());});
tst('rb on: the active seat is asked even with his robber out',()=>{const X=fresh({rb:true},2,1);bagKit(X);X.robAsk();X.G.pl[0].rob=2;X.G.pl[1].score=4;
  eqT('moves',[{act:'rob',v:4},{act:'rob',v:null,no:1}],X.validMoves(0));});
tst('rb moves: a score for every seat other than the asked one, and no-move',()=>{const X=fresh({rb:true},3,1);bagKit(X);X.robAsk();
  X.G.pl[0].score=0;X.G.pl[1].score=3;X.G.pl[2].score=7;eqT('scores 3 and 7 and no',[{act:'rob',v:3},{act:'rob',v:7},{act:'rob',v:null,no:1}],X.validMoves(0));});
tst('rb moves: a score only the asked seat stands on is not offered',()=>{const X=fresh({rb:true},2,1);bagKit(X);X.robAsk();X.G.pl[0].score=6;X.G.pl[1].score=0;
  eqT('only no',[{act:'rob',v:0},{act:'rob',v:null,no:1}],X.validMoves(0));});
tst('rb move: sets the robber, then the next seat in turn order with a robber in stock is asked',()=>{const X=fresh({rb:true},2,1);bagKit(X);X.robAsk();
  X.G.pl[1].score=5;eqT('accepted',true,X.performMove({act:'rob',v:5},0).success);eqT('robber on 5',5,X.G.pl[0].rob);eqT('seat 1 asked',[1],X.G.rq);eqT('still rob',"rob",X.G.step);});
tst('rb move: no robber for the asked seat keeps it in stock',()=>{const X=fresh({rb:true},2,1);bagKit(X);X.robAsk();X.G.pl[1].score=5;
  X.performMove({act:'rob',v:null,no:1},0);eqT('stays null',null,X.G.pl[0].rob);});
tst('rb move: the second asked seat answers, then the figure step follows',()=>{const X=fresh({rb:true},2,1);bagKit(X);X.robAsk();X.G.pl[1].score=5;
  X.performMove({act:'rob',v:null,no:1},0);X.performMove({act:'rob',v:null,no:1},1);eqT('step fig',"fig",X.G.step);eqT('rq cleared',null,X.G.rq);});
tst('rb move: only one more seat is asked in a 3 player game',()=>{const X=fresh({rb:true},3,1);bagKit(X);X.robAsk();for(const q of X.G.pl)q.score=2;
  X.performMove({act:'rob',v:null,no:1},0);eqT('seat 1 asked',[1],X.G.rq);X.performMove({act:'rob',v:null,no:1},1);eqT('step fig, seat 2 not asked',"fig",X.G.step);});
tst('rb move: nobody is asked when no other seat has a robber in stock',()=>{const X=fresh({rb:true},3,1);bagKit(X);X.robAsk();X.G.pl[1].rob=3;X.G.pl[2].rob=4;
  X.performMove({act:'rob',v:null,no:1},0);eqT('straight to fig',"fig",X.G.step);});
tst('rb pay: a robber on a seat\'s score takes half its gain (rounded up) and goes home',()=>{const X=fresh({rb:true},2,1);clear(X);
  X.G.pl[0].rob=5;X.G.pl[1].score=5;X.pay(1,2,'road','complete');eqT('owner gets 1',1,X.G.pl[0].score);eqT('robber home',null,X.G.pl[0].rob);eqT('robbed seat 7',7,X.G.pl[1].score);});
tst('rb pay: an odd gain rounds the robbed half up',()=>{const X=fresh({rb:true},2,1);clear(X);
  X.G.pl[0].rob=5;X.G.pl[1].score=5;X.pay(1,3,'town','complete');eqT('owner gets 2',2,X.G.pl[0].score-0);});
tst('rb off: a robber marker is never read',()=>{const X=fresh({},2,1);clear(X);X.G.pl[1].score=5;X.pay(1,2,'road','complete');eqT('no robbery',0,X.G.pl[0].score);eqT('no robber key',false,'rob' in X.G.pl[0]);});
tst('rb end: a robber still out pays its owner 3 as an extra, then leaves',()=>{const X=fresh({rb:true},2,1);clear(X);X.G.pl[0].rob=4;
  const before=X.G.pl[0].score,ex0=X.G.pl[0].sc.extra;X.endGame();eqT('owner +3 extra',ex0+3,X.G.pl[0].sc.extra);eqT('total +3 at least',true,X.G.pl[0].score>=before+3);eqT('robber home',null,X.G.pl[0].rob);});
tst('rb invariant: a robber must be null or a whole number',()=>{const X=fresh({rb:true},2,1);clear(X);X.G.pl[0].rob=-1;eqT('a score below 0 is possible',false,X.checkInvariants().some(s=>/robber/.test(s)));
  X.G.pl[0].rob=1.5;eqT('flagged fraction',true,X.checkInvariants().some(s=>/robber/.test(s)));X.G.pl[0].rob=2;eqT('ok whole',false,X.checkInvariants().some(s=>/robber/.test(s)));});
tst('rb invariant: asked seats outside the rob step are flagged',()=>{const X=fresh({rb:true},2,1);bagKit(X);X.G.rq=[0];eqT('flagged',true,X.checkInvariants().some(s=>/asked seats/.test(s)));});

// random games with the robbers: np 2 to 5, and np 3 with every switch; invariants after every move; they end
for(const np of [2,3,4,5]){tst(`random game {rb} np ${np}`,()=>{const X=fresh({rb:true},np,800+np);const o=playOut(X,500+np,6000);
  eqT(`np ${np} invariants`,[],o.bad);ok(o.over,`np ${np} game ends (moves ${o.n})`)})}
tst('random game np 3 every switch, rb on',()=>{const ex={hi:true,sp:true,ic:true,tb:true,abb:true,wy:true,tw:true,kr:true,ab:true,sg:true,sk:true,sh:true,fe:true,cs:true,c2:true,ci:true,fl:true,rb:true,mg:true,go:true,lb:true,wr:true,ph:true};
  const X=fresh(ex,3,990);const o=playOut(X,600,8000);eqT('invariants',[],o.bad);ok(o.over,'game ends (moves '+o.n+')')});
tst('random games: the robbers were asked',()=>{ok(robSeen>0,'no rob move in the random games')});

console.log(pass+' passed, '+fail+' failed');
process.exit(fail?1:0);
