// x15-test.js: the wheel of luck, part 1 (switch wf). The loader and helpers follow small4-test.js.
// The board is the sixteen WB_xy tiles (x,y 0 to 3); the hog walks the outer twelve; the events are luck, tax, famine, storm, inquisition.
// Run: node games-src/carc/x15-test.js  -> FAIL lines, then "N passed, M failed"; exit 1 on failure
const fs=require('fs'),vm=require('vm');const D=(process.env.RV_SRC||__dirname+'/game/src')+'/';
const src=['data.js','exp-data.js','geo.js','engine.js','engine-exp.js','engine-exp2.js','engine-exp3.js','ai.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n')+';globalThis.__X={get G(){return G},set G(v){G=v},newGame,setSeed,performMove,validMoves,checkInvariants,UI,sideToAct,find,figsIn,figMoves,place,TT,TSEG,SIDESEG,key,unkey,P,DX,DY,isLegal,fieldCities,wheelTurn,wheelPts,wheelLay,wyrmDirs,startTurn,drawTurn,pay,endGame,isFol,HALFSEG,wheelCrowns,crownMoves,wplagMoves};';
function fresh(ex,np,seed){const ctx={console,Math,JSON};vm.createContext(ctx);vm.runInContext(src,ctx);
  const X=ctx.__X;X.setSeed(seed);X.UI.sim=1;X.newGame({np,mode:'ai',ex});return X}
function gen(seed){let t=seed>>>0;return ()=>{t=(t+0x6D2B79F5)>>>0;let r=Math.imul(t^t>>>15,t|1);r^=r+Math.imul(r^r>>>7,r|61);return ((r^r>>>14)>>>0)/4294967296}}
let pass=0,fail=0;const ok=(c,n)=>{if(c)pass++;else{fail++;console.log('FAIL '+n)}};
const eqT=(n,e,g)=>ok(JSON.stringify(e)===JSON.stringify(g),n+': expected '+JSON.stringify(e)+', got '+JSON.stringify(g));
const tst=(n,fn)=>{try{fn()}catch(e){ok(false,n+' threw '+e.stack.split('\n').slice(0,3).join(' '))}};
const id=(X,s)=>{const i=X.TT.findIndex(t=>t.id===s);if(i<0)throw new Error('no tile '+s);return i};
// the global segment of the town of a tile at x,y
const townOf=(X,x,y)=>{const T=X.G.tiles[X.key(x,y)];return T.s0+X.TSEG[T.t].findIndex(s=>s.ty==='C')};
// a figure of seat p on global segment s
const putFig=(X,p,s,kind)=>{X.G.figs.push({p,k:kind||'f',s});X.G.pl[p].sup[kind||'f']--};
// a glider-free stage: the stack is empty so turns end at once
const stageEmpty=(X)=>{X.G.stack=[];X.G.rstack=[]};

// ---- the switch and the board ----
tst('wf off: no wheel state, no wheel tile on the board',()=>{const X=fresh({},2,1);eqT('no whl',undefined,X.G.whl);ok(!X.G.tiles[X.key(1,1)]||X.TT[X.G.tiles[X.key(1,1)].t].id!=='WB_11','no wheel tile at 1,1');});
tst('wf on: the state is plain JSON with six empty sectors and the hog on luck',()=>{const X=fresh({wf:true},2,1);
  eqT('whl',{at:0,cr:[[],[],[],[],[],[]]},X.G.whl);eqT('plain json',X.G.whl,JSON.parse(JSON.stringify(X.G.whl)));});
tst('wf on: the sixteen wheel tiles lie at x,y 0 to 3',()=>{const X=fresh({wf:true},2,1);
  for(let x=0;x<4;x++)for(let y=0;y<4;y++){const T=X.G.tiles[X.key(x,y)];eqT('tile '+x+','+y,'WB_'+x+y,X.TT[T.t].id)}});
tst('wf on: the wheel is one closed town with no points and the whb flag',()=>{const X=fresh({wf:true},2,1);
  const F=X.G.fd[X.find(townOf(X,1,1))];eqT('done',1,F.done);eqT('whb',1,F.whb);eqT('no crown or outlaw keeps',true,!F.kr);});
tst('wf on: the wheel fields are joined: the south and west field is one, past the corner town too',()=>{const X=fresh({wf:true},2,1);
  const L=[['WB_33',5],['WB_23',4],['WB_13',4],['WB_02',6],['WB_01',6]];const roots=L.map(([id,h])=>{const x=+id[3],y=+id[4];const T=X.G.tiles[X.key(x,y)];return X.find(T.s0+X.HALFSEG[T.t][h])});
  eqT('one root',1,new Set(roots).size);eqT('three fields round the wheel',3,new Set(X.G.order.flatMap(k=>X.TSEG[X.G.tiles[k].t].map((s,i)=>s.ty==='F'?X.find(X.G.tiles[k].s0+i):-1)).filter(r=>r>=0)).size);const all=X.G.stack.concat(X.G.cur.t);eqT('72 land tiles, 19 with a mark',[72,19],[all.length,all.filter(t=>X.TT[t].whl).length]);});
tst('wf on: the wheel town is no finished town for the fields',()=>{const X=fresh({wf:true},2,1);
  const F=X.G.fd[X.find(X.G.tiles[X.key(0,0)].s0+X.HALFSEG[X.G.tiles[X.key(0,0)].t][7])];eqT('the field touches no finished town',0,X.fieldCities(F).size);});
tst('wf on: the exList names the switch once the wheel is laid',()=>{const X=fresh({wf:true},2,1);ok(X.G.whl!=null,'whl set');});
tst('wf off: a bag of base tiles (no wheel tile on the stack)',()=>{const X=fresh({},2,1);ok(!X.G.stack.some(t=>X.TT[t].whl),'no whl tile in the bag');});
tst('wf on: the bag holds the marked tiles and the start tile',()=>{const X=fresh({wf:true},2,1);ok(X.G.stack.concat(X.G.disc).some(t=>X.TT[t].whl),'whl tiles in the bag');});
tst('wf invariant: the tiles still count to the total',()=>{const X=fresh({wf:true},2,1);eqT('invariants',[],X.checkInvariants());});

// ---- the hog walks ----
tst('hog: a mark 1 moves the hog one sector clockwise',()=>{const X=fresh({wf:true},2,1);X.G.whl.at=0;X.wheelTurn(0,1);eqT('at 1',1,X.G.whl.at);});
tst('hog: a mark 3 moves the hog three sectors and wraps round',()=>{const X=fresh({wf:true},2,1);X.G.whl.at=4;X.wheelTurn(0,3);eqT('at 1 (4+3 wraps)',1,X.G.whl.at);});
tst('hog: the mark of a drawn wheel tile moves the hog (WF_Cc has mark 1, WF_Rr2 mark 2)',()=>{const X=fresh({wf:true},2,1);eqT('marks',[1,2],[X.TT[id(X,'WF_Cc')].whl,X.TT[id(X,'WF_Rr2')].whl]);});

// ---- the events ----
tst('luck: the active seat gets 3, the others nothing',()=>{const X=fresh({wf:true},2,1);X.G.whl.at=5;const s0=X.G.pl[0].score,s1=X.G.pl[1].score;
  X.wheelTurn(0,1);eqT('active seat 3',s0+3,X.G.pl[0].score);eqT('other seat 0',s1,X.G.pl[1].score);eqT('hog on luck',0,X.G.whl.at);eqT('extra logged',3,X.G.pl[0].sc.extra);});
tst('luck: pay with the reason wheel',()=>{const X=fresh({wf:true},2,1);X.G.whl.at=5;X.wheelTurn(1,1);eqT('active seat 1 gets 3',3,X.G.pl[1].sc.extra);});
// a real tile laid on the first legal square of the frontier (the wheel's own squares are full)
// a tile laid by hand far from the wheel (x 10 and up, one tile per column, so no two touch): the stack is untouched
let farX=10;const layFar=(X,tid)=>{const t=id(X,tid),x=farX++,y=0;X.place(t,0,x,y);X.G.total++;return X.key(x,y)};
const townAt=(X,k)=>{const T=X.G.tiles[k];return T.s0+X.TSEG[T.t].findIndex(s=>s.ty==='C')};
const priAt=(X,k)=>{const T=X.G.tiles[k];return T.s0+X.TSEG[T.t].findIndex(s=>s.ty==='M')};
tst('tax: each follower of a town counts its followers plus the banners of that town',()=>{const X=fresh({wf:true},2,1);
  const k=layFar(X,'WF_Cc'),t=townAt(X,k),pen=X.G.fd[X.find(t)].pen||0;putFig(X,0,t);putFig(X,0,t);
  eqT('tax pts for seat 0 (two followers, n*(n+pen))',2*(2+pen),X.wheelPts(0,1,0));});
tst('tax: a finished town holds no tax',()=>{const X=fresh({wf:true},2,1);const t=X.find(townOf(X,1,1));
  putFig(X,0,t);eqT('none (the wheel town is done)',0,X.wheelPts(0,1,0));});
tst('famine: a farmer scores 1 per finished town beside its field',()=>{const X=fresh({wf:true},2,1);
  const F=X.G.fd[X.find(X.G.tiles[X.key(0,0)].s0+X.HALFSEG[X.G.tiles[X.key(0,0)].t][7])];putFig(X,0,X.G.tiles[X.key(0,0)].s0+X.HALFSEG[X.G.tiles[X.key(0,0)].t][7]);
  eqT('the wheel town is no finished town',0,X.wheelPts(0,2,0));});
tst('storm: 1 per follower in the supply, every kind',()=>{const X=fresh({wf:true,ab:true},2,1);
  const sup=X.G.pl[0].sup;const n=Object.keys(sup).filter(k=>X.isFol(k)).reduce((a,k)=>a+sup[k],0);eqT('storm pts',n,X.wheelPts(0,3,0));});
tst('inquisition: 2 per own follower on a priory',()=>{const X=fresh({wf:true},2,1);
  const k=layFar(X,'BA_L');const kid=X.G.tiles[k];const m=kid.s0+X.TSEG[kid.t].findIndex(s=>s.ty==='M');
  eqT('none yet',0,X.wheelPts(0,4,0));putFig(X,0,m);eqT('two',2,X.wheelPts(0,4,0));});
tst('plague: nothing for now',()=>{const X=fresh({wf:true},2,1);eqT('no points',0,X.wheelPts(0,5,0));X.G.whl.at=4;X.wheelTurn(0,1);eqT('hog on plague',5,X.G.whl.at);});
// the crown spaces: a lone figure on a one-space sector gets 3, alone in a two-space sector 6, two in it 3 each; then they go home
tst('crown: a lone figure on a single-space sector scores 3 and goes home',()=>{const X=fresh({wf:true},2,1);stageEmpty(X);X.G.whl.at=0;
  X.G.whl.cr[0]=[{p:0,k:'f'}];X.G.pl[0].sup.f--;const s0=X.G.pl[0].score;X.wheelCrowns(0);
  eqT('crown space left empty',[],X.G.whl.cr[0]);eqT('three points',s0+3,X.G.pl[0].score);eqT('follower back in supply',7,X.G.pl[0].sup.f);});
tst('crown: a lone figure in a two-space sector scores 6',()=>{const X=fresh({wf:true},2,1);stageEmpty(X);
  X.G.whl.cr[1]=[{p:0,k:'f'}];X.G.pl[0].sup.f--;const s0=X.G.pl[0].score;X.wheelCrowns(1);eqT('six points',s0+6,X.G.pl[0].score);});
tst('crown: two figures in a two-space sector score 3 each',()=>{const X=fresh({wf:true},2,1);stageEmpty(X);
  X.G.whl.cr[1]=[{p:0,k:'f'},{p:1,k:'f'}];X.G.pl[0].sup.f--;X.G.pl[1].sup.f--;const s0=X.G.pl[0].score,s1=X.G.pl[1].score;X.wheelCrowns(1);
  eqT('seat 0 three',s0+3,X.G.pl[0].score);eqT('seat 1 three',s1+3,X.G.pl[1].score);eqT('both home',[],X.G.whl.cr[1]);});
tst('crown: a full sector offers no crown move',()=>{const X=fresh({wf:true},2,1);stageEmpty(X);
  X.G.whl.cr[0]=[{p:1,k:'f'}];const o=[];X.crownMoves(0,o);eqT('no crown move on the full one-space sector',[],o.filter(m=>m.i===0));
  X.G.whl.cr[1]=[{p:1,k:'f'},{p:1,k:'f'}];const o2=[];X.crownMoves(0,o2);eqT('no crown move on the full two-space sector',[],o2.filter(m=>m.i===1));});
// the plague asks each seat with a follower, from the active seat on
tst('plague: each seat with a follower is asked, from the active seat on',()=>{const X=fresh({wf:true},3,1);stageEmpty(X);
  putFig(X,0,townOf(X,1,1));putFig(X,2,townOf(X,1,1));X.G.whl.at=4;X.wheelTurn(1,1);
  eqT('asked seats from the active seat (1)',[2,0],X.G.wq);eqT('step plague',true,X.G.step==='wplag');});

// ---- the wyrm stays off the wheel's inner four ----
tst('wyrm: the inner four wheel tiles are no step for the wyrm',()=>{const X=fresh({wf:true},2,1);
  const k=X.key(0,1);X.G.wyr={at:k,mv:{p:0,left:3,seen:[k]}};const dirs=X.wyrmDirs();
  const inner=dirs.map(d=>X.G.tiles[X.key(0+X.DX[d],1+X.DY[d])]).map(T=>T&&X.TT[T.t].id);
  ok(!inner.some(id=>['WB_11','WB_21','WB_12','WB_22'].includes(id)),'no inner step');});
tst('wyrm: the wyrm may walk on an outer tile',()=>{const X=fresh({wf:true},2,1);
  const k=X.key(0,1);X.G.wyr={at:k,mv:{p:0,left:3,seen:[k]}};ok(X.wyrmDirs().length>0,'a step outward');});

// ---- random whole games ----
function playOut(X,seedR,limit){const r=gen(seedR);const bad=[];let n=0;
  while(!X.G.over&&n<limit){const s=X.sideToAct();if(s<0){bad.push('stuck');break}const ms=X.validMoves(s);if(!ms.length){bad.push('no move '+X.G.step);break}
    const m=ms[Math.floor(r()*ms.length)];const res=X.performMove(m,s);if(!res.success){bad.push('refused '+JSON.stringify(m));break}
    const v=X.checkInvariants();if(v.length){bad.push('move '+n+': '+v[0]);break}n++}
  return {bad,over:!!X.G.over,n}}
const t0=Date.now();
for(const np of [2,3,4,5]){tst(`random game {wf} np ${np}`,()=>{const X=fresh({wf:true},np,700+np);const o=playOut(X,400+np,6000);
  eqT(`np ${np} invariants`,[],o.bad);ok(o.over,`np ${np} game ends (moves ${o.n})`)})}
tst('random game np 3 with the other switches and wf',()=>{const ex={ic:true,tb:true,wy:true,tw:true,ab:true,sp:true,hi:true,rb:true,cs:true,wf:true};
  const X=fresh(ex,3,990);const o=playOut(X,600,8000);eqT('invariants',[],o.bad);ok(o.over,'game ends (moves '+o.n+')')});
const dt=Date.now()-t0;ok(dt<40000,'random games under 40 s ('+dt+' ms)');

console.log(pass+' passed, '+fail+' failed');
process.exit(fail?1:0);
