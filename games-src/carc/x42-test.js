// x42-test.js: the market city (switch fm). The loader and helpers follow small19-test.js; lay, putFig, turnOn and sOf follow small15-test.js; turn follows small18-test.js.
// Tiles: eight FM_xy tiles (x 0..3, y 0..1), the city is one finished town; four roads leave it (MKT_ROADS).
// Run: node games-src/carc/x42-test.js  -> FAIL lines, then "N passed, M failed"; exit 1 on failure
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
// a turn of seat p laying tile tid at x,y with rotation r; the stack keeps `left` tiles so that the turn does not end the game
function turn(X,p,tid,r,x,y,left){const t=id(X,tid);X.G.stack=Array(left==null?12:left).fill(id(X,'BA_L'));X.G.total=X.G.order.length+X.G.stack.length+1+(X.G.disc||[]).length;X.G.cur={p,t,k:null,bonus:false,bonusEarned:false,figPlaced:null,scored:[]};X.G.step='place';
  const q=X.performMove({act:'place',x,y,r},p);if(!q.success)throw new Error('place '+tid+' '+q.error);if(X.G.step==='fig')X.performMove({act:'skip'},p)}
// a turn on tile k with a figure step, for seat p
function turnOn(X,k,p){X.G.stack=[id(X,'FL_F6')];X.G.cur={p,t:X.G.tiles[k].t,k,bonus:false,bonusEarned:false,figPlaced:null,scored:[]};X.G.step='fig'}
const fmTiles=['wd','wa','md','ma','bd','ba','td','ta'].map(q=>'FM_'+q);
const cityRoot=X=>X.ev('find(G.tiles["1,1"].s0+TSEG[G.tiles["1,1"].t].findIndex(s=>s.ty==="C"))');
const roadRoot=(X,k)=>X.ev(`find(G.tiles["${k}"].s0+TSEG[G.tiles["${k}"].t].findIndex(s=>s.ty==="R"))`);
// the finished city (set-up) and a mkt step set up by hand: seat asked p for road r, the scoring seat c
function mktTurn(X,p,r,fs){X.G.cur={p,t:0,k:'0,0',bonus:false,bonusEarned:false,figPlaced:null,scored:[]};X.G.step='mkt';X.G.cur.mq=[{r,p}];X.G.cur.mkW={[r]:[p]};X.G.cur.mkS=[];X.G.cur.mkDone=1;return X}

// ---- set-up ----
// the road of FM_10 (north gate) is closed by a lane tile laid north of it: a finished linked road
const closeNorth=(X,p,followers)=>{for(const q of followers)putFig(X,q,sOf(X,'1,0','R'));turn(X,p,'BA_LR',0,1,-1,12)};
tst('the 8 tiles start the map; the start tile is not in the stack',()=>{const X=fresh({fm:true},2,1),G=X.G;
  eqT('8 tiles on the map',8,G.order.length);
  eqT('all eight are the city',[...fmTiles].sort(),G.order.map(k=>X.TT[G.tiles[k].t].id).sort());
  ok(!G.stack.some(t=>X.TT[t].start),'no start tile in the bag');
  ok(G.stack.every(t=>X.TT[t].set!=='fm'),'no city tile in the bag')});
tst('the city counts as a finished town for a farmer outside',()=>{const X=fresh({fm:true},2,2),G=X.G;
  const C=cityRoot(X);eqT('city finished at once',1,G.fd[C].done);eqT('a town',"C",G.fd[C].ty);
  ok(X.ev(`fieldCities(G.fd[find(G.tiles["0,2"].s0+TSEG[G.tiles["0,2"].t].findIndex(s=>s.ty==="F"))]).has(${C})`),'a field beside the city counts it')});
tst('the four roads are linked; a road behind a crossing is linked; one that is not joined is not',()=>{const X=fresh({fm:true},2,3),G=X.G;
  for(const k of ['1,0','3,1','2,3','0,2'])ok(X.ev(`mktLinked(${roadRoot(X,k)})`),'road of '+k+' is linked');
  // a three-way tile BE_RRR east of the east road: its road to the east lies behind the crossing
  lay(X,'BE_RRR',0,4,1);const behind=X.ev(`find(G.tiles["4,1"].s0+TSEG[G.tiles["4,1"].t].findIndex((s,i)=>s.ty==="R"&&s.e[0]===1))`);
  ok(X.ev(`mktLinked(${behind})`),'road behind the crossing is linked');
  lay(X,'BA_LR',0,6,6);eqT('a lone road is not linked',false,X.ev(`mktLinked(find(G.tiles["6,6"].s0+TSEG[G.tiles["6,6"].t].findIndex(s=>s.ty==="R")))`))});
tst('finishing a linked road asks each scorer in turn order from the mover',()=>{const X=fresh({fm:true},3,4),G=X.G;
  closeNorth(X,0,[2,1]);
  eqT('step mkt',"mkt",G.step);eqT('mover first, then the others in turn order',[1,2],G.cur.mq.map(q=>q.p));
  ok(G.cur.mq.every(q=>q.r===roadRoot(X,'1,0')),'all for the north road')});
tst('sending: 0 points for the road; the follower is in the quarter, neither in supply nor on the map',()=>{const X=fresh({fm:true},2,5),G=X.G;
  const sup0=G.pl[0].sup.f;closeNorth(X,0,[0]);eqT('step mkt',"mkt",G.step);
  const figs0=G.figs.length,sup1=G.pl[0].sup.f;const r=X.performMove({act:'mkt',q:'mint',k:'f'},0);ok(r.success,'the send is taken');
  eqT('one follower in the mint',1,G.mkt.q.mint.length);eqT('seat 0 in the mint',0,G.mkt.q.mint[0].p);
  eqT('one figure fewer on the map',figs0-1,G.figs.length);eqT('supply unchanged by the send',sup1,G.pl[0].sup.f);
  ok(!G.figs.some(f=>f.p===0&&f.k==='f'&&X.find(f.s)===roadRoot(X,'1,0')),'not on the road');
  eqT('no points for the road',0,G.pl[0].score);ok(sup0>=sup1,'supply was taken before')});
tst('mktno scores normally',()=>{const X=fresh({fm:true},2,6),G=X.G;closeNorth(X,0,[0]);
  const r=X.performMove({act:'mktno'},0);ok(r.success,'mktno is taken');ok(G.step!=='mkt','the step moves on');eqT('the road pays seat 0',true,G.pl[0].score>0);eqT('nothing in the quarters',0,G.mkt.q.wagon.length+G.mkt.q.mint.length+G.mkt.q.binder.length+G.mkt.q.tanner.length)});
tst('two scorers decide separately',()=>{const X=fresh({fm:true},3,7),G=X.G;closeNorth(X,0,[1,2]);
  eqT('two asked',2,G.cur.mq.length);
  const r1=X.performMove({act:'mktno'},1);ok(r1.success,'seat 1 says no');eqT('seat 2 asked next',2,G.cur.mq[0].p);
  const r2=X.performMove({act:'mkt',q:'binder',k:'f'},2);ok(r2.success,'seat 2 sends');eqT('seat 2 in binder',2,G.mkt.q.binder[0].p);eqT('seat 1 still scores',0,G.mkt.q.binder.filter(f=>f.p===1).length)});
tst('one follower a seat in each quarter: a seat with a follower in every quarter is not asked',()=>{const X=fresh({fm:true},2,8),G=X.G;
  for(const q of ['wagon','mint','binder','tanner'])G.mkt.q[q].push({p:0,k:'f'});closeNorth(X,0,[0]);eqT('seat 0 not asked',true,!G.cur||!G.cur.mq||G.cur.mq.length===0||G.cur.mq.every(q=>q.p!==0))});
tst('wagon: 1 more per tile when scoring a finished road (linked or not)',()=>{const X=fresh({fm:true},2,9),G=X.G;
  G.mkt.q.wagon.push({p:0,k:'f'});const r=roadRoot(X,'1,0');const T=G.fd[r].tiles.length;
  X.ev(`mktPaid(G.fd[${r}],${r},5,[0],[])`);eqT('wagon pays the tiles of the road',T,G.pl[0].score);
  G.pl[0].score=0;X.ev(`mktPaid(G.fd[${r}],${r},5,[],[])`);eqT('not winning, no wagon',0,G.pl[0].score);
  // a road that is not linked to the city: the wagon still pays its tiles (the link decides who is asked, not the pay)
  G.pl[0].score=0;lay(X,'BA_LR',0,6,6);const u=X.ev(`find(G.tiles["6,6"].s0+TSEG[G.tiles["6,6"].t].findIndex(s=>s.ty==="R"))`);
  X.ev(`mktPaid(G.fd[${u}],${u},5,[0],[])`);eqT('unlinked road: wagon pays 1 for its one tile',1,G.pl[0].score)});
tst('mint: 3 per banner of a finished town with a follower in it, also without the majority',()=>{const X=fresh({fm:true},2,10),G=X.G;
  G.mkt.q.mint.push({p:1,k:'f'});const C=cityRoot(X);
  X.ev(`G.fd[${C}].pen=2;mktPaid(G.fd[${C}],${C},3,[],[{p:1,k:'f'}])`);eqT('mint 3 per banner for seat 1',6,G.pl[1].score)});
tst('binder: 4 for every finished priory of anybody',()=>{const X=fresh({fm:true},2,11),G=X.G;G.mkt.q.binder.push({p:0,k:'f'});
  X.ev(`mktPaid({ty:'M'},0,0,[],[])`);eqT('binder 4 for seat 0 on the priory of anybody',4,G.pl[0].score)});
tst('tanner: 2 for each farm building in a field with the majority, only in finalScores()',()=>{const X=fresh({fm:true},2,12),G=X.G;
  for(const q of ['tanner','wagon','mint','binder'])G.mkt.q[q].push({p:0,k:'f'});
  putFig(X,0,sOf(X,'1,0','F'));const mk=X.finalScores().det.filter(d=>d.ty==='MK');   // the first field of the wagon makers' road: the south field of the double tile, it holds its farm building
  eqT('one farm building, 2 points',[[2,[0],'tanner']],mk.map(d=>[d.pts,d.win,d.k]))});
tst('a second follower on the road scores it although the first was sent',()=>{const X=fresh({fm:true},2,14),G=X.G;closeNorth(X,0,[0,0,1]);
  X.performMove({act:'mkt',q:'wagon',k:'f'},0);eqT('3 squares and 3 from the wagon makers',[6,0],G.pl.map(p=>p.score));eqT('one stays, one is home again',1,G.mkt.q.wagon.length)});
tst('not with the river: the market city is off with the river',()=>{const X=fresh({fm:true,river:true},2,13);ok(!X.G.mkt,'no market with the river')});

// ---- whole games ----
const SEEN={sent:0};
function playOut(X,seed,label){const r=gen(seed);let n=0;let bad=null;
  while(!X.G.over&&n<20000){const ms=X.validMoves();if(!ms.length){bad='no move at '+X.G.step;break}
    const m=ms[Math.floor(r()*ms.length)];const s=X.sideToAct();const res=X.performMove(m,s);n++;
    if(!res.success){bad='move refused '+JSON.stringify(m);break}
    if(m.act==='mkt')SEEN.sent++;
    const v=X.checkInvariants();if(v.length){bad='after '+JSON.stringify(m)+': '+v.join('; ');break}}
  ok(!bad,label+' '+(bad||''));ok(X.G.over,label+' ends (moves '+n+')');return n}
const T0=Date.now();
for(let np=2;np<=5;np++){tst('random game fm np '+np,()=>{playOut(fresh({fm:true},np,300+np),300+np,'fm np'+np)})}
tst('random game fm with fm ic tb wy ab tw mg fr np 3',()=>{playOut(fresh({fm:true,ic:true,tb:true,wy:true,ab:true,tw:true,mg:true,fr:true},3,401),401,'fm+ic tb wy ab tw mg fr np3')});
tst('computer games fm np 3 seeds 1-6, at least 5 followers sent',()=>{let sent=0;for(let g=1;g<=6;g++){const X=fresh({fm:true},3,g);let k=0;
  while(!X.G.over&&k++<5000){const s=X.sideToAct();let mv=X.ev('aiMove('+s+')');if(!mv){const v=X.validMoves(s);mv=v[0]}const r=X.performMove(mv,s);if(!r.success)throw new Error('ai refused '+JSON.stringify(mv));if(mv.act==='mkt')sent++;
    const v=X.checkInvariants();if(v.length)throw new Error(v[0])}ok(!!X.G.over,'ends '+g)}ok(sent>=5,'at least 5 followers sent in the computer games ('+sent+')')});
const secs=(Date.now()-T0)/1000;ok(secs<40,'under 40 seconds ('+secs+')');
console.log(`${pass} passed, ${fail} failed`);process.exit(fail?1:0);
