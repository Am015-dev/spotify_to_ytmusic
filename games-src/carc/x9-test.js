// x9-test.js: rule tests of the tower box (ex.tw): floors, tower and top moves, the cap step, prisoners, buy back, the wyrm.
// Run: node games-src/carc/x9-test.js  -> FAIL lines, counts per act, then "N passed, M failed"; exit 1 on failure
const fs=require('fs'),vm=require('vm');const D=(process.env.RV_SRC||__dirname+'/game/src')+'/';
const src=['data.js','exp-data.js','geo.js','engine.js','engine-exp.js','engine-exp2.js','engine-exp3.js','ai.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n')+';globalThis.__X={get G(){return G},set G(v){G=v},newGame,setSeed,performMove,validMoves,checkInvariants,UI,sideToAct,find,figsIn,finalScores,place,TT,TSEG,wyrmDirs,tilesLeft,startTurn,figMoves,key}';
function fresh(ex,np,seed){const ctx={console,Math,JSON};vm.createContext(ctx);vm.runInContext(src,ctx);const X=ctx.__X;X.setSeed(seed);X.UI.sim=1;X.newGame({np,mode:'ai',ex});return X}
// own small generator (mulberry32), so the player does not depend on Math.random
function gen(seed){let t=seed>>>0;return ()=>{t=(t+0x6D2B79F5)>>>0;let r=Math.imul(t^t>>>15,t|1);r^=r+Math.imul(r^r>>>7,r|61);return ((r^r>>>14)>>>0)/4294967296}}
const used={};let pass=0,fail=0;const ok=(c,n)=>{if(c)pass++;else{fail++;console.log('FAIL '+n)}};
// helpers (as in x7-test.js): tile index by id, put a tile on the map without a legality check, one figure on a segment
const id=(X,s)=>{const i=X.TT.findIndex(t=>t.id===s);if(i<0)throw new Error('no tile '+s);return i};
const eqT=(n,e,g)=>ok(JSON.stringify(e)===JSON.stringify(g),n+': expected '+JSON.stringify(e)+', got '+JSON.stringify(g));
const tst=(n,fn)=>{try{fn()}catch(e){ok(false,n+' threw '+e.message)}};
// a tile laid by hand comes out of the stack if it is there (so tiles are not counted twice), else the total grows
const lay=(X,tid,r,x,y)=>{const t=id(X,tid),G=X.G,i=G.stack.indexOf(t);if(i>=0)G.stack.splice(i,1);else G.total++;X.place(t,r,x,y)};
const newG=ex=>fresh(ex,2,1);
const scores=X=>X.G.pl.map(p=>p.score);
// set a tower's height by hand; the owner's floors go down by the same amount, as a played floor would
const raise=(X,q,h,pi)=>{const G=X.G;const d=h-G.tow[q].h;G.tow[q].h=h;G.pl[pi].fl-=d};
function fig(X,p,k,x,y,l){const T=X.G.tiles[X.key(x,y)];X.G.figs.push({p,k,s:T.s0+l});X.G.pl[p].sup[k]--}
// a turn in step fig over a placed tile k (no tile drawn, no placement)
// the tile drawn into the hand (step place) is filed in the discards first, so the tile count stays exact
function turn(X,p,k){const G=X.G;if(G.step==='place'&&G.cur&&G.cur.t!=null)G.disc.push(G.cur.t);G.cur={p,t:0,bonus:false,k,bonusEarned:false,figPlaced:null,scored:[]};G.step='fig';return G.cur}
// place a tile where the engine itself allows it: the first legal spot for this tile in the current hand
function pl(X,p,tid){const G=X.G;G.cur={p,t:id(X,tid),bonus:false,k:null,bonusEarned:false,figPlaced:null,scored:[]};G.step='place';
  const m=X.validMoves(p).find(q=>q.act==='place');if(!m)throw new Error('no legal place for '+tid);
  const r=X.performMove(m,p);return {ok:r.success,k:X.key(m.x,m.y)}}

// ---- set and floors ----
tst('tw set: 17 tiles, counts sum to 18, every tile has a base',()=>{const X=newG({tw:true});const T=X.TT.filter(d=>d.set==='tw');
  eqT('sum of c',18,T.reduce((a,d)=>a+d.c,0));ok(T.every(d=>!!d.base),'every tw tile has a base');});
tst('floors: 10, 9, 7, 6, 5 for 2 to 6 players (6 with ic)',()=>{const want={2:10,3:9,4:7,5:6,6:5};
  for(const np of [2,3,4,5,6]){const X=fresh(np===6?{tw:true,ic:true}:{tw:true},np,1);const G=X.G;
    eqT('floors per player np'+np,Array(np).fill(want[np]),G.pl.map(p=>p.fl));eqT('flTotal np'+np,want[np]*np,G.flTotal);}});

// ---- placed base tile, offers on later turns ----
tst('a placed base tile is in G.tow with h 0 and no top',()=>{const X=newG({tw:true});const G=X.G;
  const a=pl(X,0,'TW_F');ok(a.ok,'base tile placed');
  eqT('G.tow entry',{h:0,f:null},G.tow[a.k]);});
tst('tower is offered for a base tile on any later turn, not only on the new tile',()=>{const X=newG({tw:true});
  const a=pl(X,0,'TW_F');ok(a.ok,'base placed');const q=a.k;
  ok(X.validMoves(0).some(m=>m.act==='tower'&&m.q===q),'offered on the turn it is placed');
  ok(X.performMove({act:'skip'},0).success,'seat 0 skips the floor');
  const b=pl(X,1,'BA_L');ok(b.ok,'seat 1 places a plain tile');ok(b.k!==q,'seat 1 tile is not the base tile');
  ok(X.validMoves(1).some(m=>m.act==='tower'&&m.q===q),'offered on seat 1 turn for the old base tile');});

// ---- top: only at h 1 or more, k f or big ----
tst('top is only offered at h 1 or more, as f or big, never abb, bld or pig',()=>{const X=newG({tw:true,ic:true,tb:true,abb:true});const G=X.G;
  lay(X,'TW_F',0,3,3);const q='3,3';const tops=()=>X.validMoves(0).filter(m=>m.act==='top');
  turn(X,0,'0,0');eqT('no top at h 0',[],tops());
  ok(X.validMoves(0).some(m=>m.act==='tower'&&m.q===q),'tower offered at h 0');
  ok(X.performMove({act:'tower',q},0).success,'first floor');
  turn(X,0,'0,0');
  eqT('two tops at h 1: f and big',['big','f'],tops().map(m=>m.k).sort());
  ok(tops().every(m=>m.q===q),'tops only on the tower');});

// ---- cap step after the first floor and the second ----
tst('after the first floor: figures on the tower tile and the four neighbours, not diagonal, not 2 away',()=>{const X=newG({tw:true});const G=X.G;
  lay(X,'TW_F',0,3,3);lay(X,'BA_L',0,3,2);lay(X,'BA_L',0,4,3);lay(X,'BA_L',0,4,2);lay(X,'BA_L',0,3,1);lay(X,'BA_L',0,5,3);
  for(const [x,y] of [[3,3],[3,2],[4,3],[4,2],[3,1],[5,3]])fig(X,1,'f',x,y,0);
  turn(X,0,'0,0');ok(X.performMove({act:'tower',q:'3,3'},0).success,'first floor');
  eqT('step is cap',"cap",G.step);
  eqT('reached: tower tile and the two neighbours placed',['3,2','3,3','4,3'],X.validMoves(0).filter(m=>m.act==='cap').map(m=>G.sk[m.s]).sort());});
tst('second floor 2 tiles away reaches a figure over an empty square',()=>{const X=newG({tw:true});const G=X.G;
  lay(X,'TW_F',0,3,3);lay(X,'BA_L',0,3,1);lay(X,'BA_L',0,5,3);lay(X,'BA_L',0,4,2);
  fig(X,1,'f',3,1,0);fig(X,1,'f',5,3,0);fig(X,1,'f',4,2,0);
  raise(X,'3,3',1,0);turn(X,0,'0,0');ok(X.performMove({act:'tower',q:'3,3'},0).success,'second floor');
  eqT('height 2',2,G.tow['3,3'].h);
  eqT('reached (3,1) and (5,3) over the empty (3,2) and (4,3); not the diagonal (4,2)',['3,1','5,3'],X.validMoves(0).filter(m=>m.act==='cap').map(m=>G.sk[m.s]).sort());});

// ---- capture: a rival's follower is a prisoner, an own one goes home ----
tst('cap: a rival follower goes to p.pris, not to his supply, and scores nothing',()=>{const X=newG({tw:true});const G=X.G;
  lay(X,'TW_F',0,3,3);lay(X,'TW_F',0,3,2);fig(X,1,'f',3,2,0);const sup1=G.pl[1].sup.f;
  turn(X,0,'0,0');ok(X.performMove({act:'tower',q:'3,3'},0).success,'floor');
  const m=X.validMoves(0).find(q=>q.act==='cap'&&q.p===1);ok(!!m,'rival follower offered');
  ok(X.performMove(m,0).success,'capture');
  eqT('prisoner in captor list',[{p:1,k:'f'}],G.pl[0].pris);eqT('not in his supply',sup1,G.pl[1].sup.f);
  eqT('no points',[0,0],scores(X));eqT('no figure left on map',0,G.figs.length);});
tst('cap: an own follower goes back to my supply',()=>{const X=newG({tw:true});const G=X.G;
  lay(X,'TW_F',0,3,3);lay(X,'TW_F',0,3,2);fig(X,0,'f',3,2,0);const sup0=G.pl[0].sup.f;
  turn(X,0,'0,0');X.performMove({act:'tower',q:'3,3'},0);
  const m=X.validMoves(0).find(q=>q.act==='cap');ok(!!m,'own follower offered');
  X.performMove(m,0);eqT('back in my supply',sup0+1,G.pl[0].sup.f);eqT('no prisoner',[],G.pl[0].pris);});
tst('cap: mason and hog are never offered; they go home with the last follower there',()=>{const X=newG({tw:true,tb:true});const G=X.G;
  lay(X,'TW_F',0,3,3);lay(X,'TW_F',0,3,2);fig(X,1,'f',3,2,0);fig(X,1,'pig',3,2,0);
  turn(X,0,'0,0');X.performMove({act:'tower',q:'3,3'},0);
  const cm=X.validMoves(0).filter(m=>m.act==='cap');
  eqT('no pig offer',[],cm.filter(m=>m.k==='pig'));eqT('offered: the follower only',['f'],cm.map(m=>m.k));
  X.performMove(cm[0],0);eqT('hog home to seat 1',1,G.pl[1].sup.pig);eqT('no hog left on map',0,G.figs.filter(f=>f.k==='pig').length);
  eqT('follower is a prisoner',[{p:1,k:'f'}],G.pl[0].pris);});
tst('cap: a mason on a road goes home with the last follower on that road',()=>{const X=newG({tw:true,tb:true});const G=X.G;
  lay(X,'TW_F',0,3,3);lay(X,'TW_RR',0,3,2);const TS=X.TSEG[G.tiles['3,2'].t];const ri=TS.findIndex(s=>s.ty==='R');
  fig(X,1,'f',3,2,ri);fig(X,1,'bld',3,2,ri);
  turn(X,0,'0,0');X.performMove({act:'tower',q:'3,3'},0);
  const cm=X.validMoves(0).filter(m=>m.act==='cap');eqT('no mason offer',[],cm.filter(m=>m.k==='bld'));
  ok(X.performMove(cm.find(m=>m.k==='f'),0).success,'capture the follower');
  eqT('mason home',1,G.pl[1].sup.bld);eqT('no mason on the map',0,G.figs.filter(f=>f.k==='bld').length);});
// ---- exchange: both hold one of the other, both go home at once ----
tst('exchange: when both hold one of the other, both go home at once',()=>{const X=newG({tw:true});const G=X.G;
  lay(X,'TW_F',0,3,3);lay(X,'TW_F',0,3,2);fig(X,1,'f',3,2,0);
  G.pl[0].pris=[{p:1,k:'f'}];G.pl[0].sup.f--;G.pl[1].pris=[{p:0,k:'f'}];G.pl[1].sup.f--;
  turn(X,0,'0,0');X.performMove({act:'tower',q:'3,3'},0);
  const m=X.validMoves(0).find(q=>q.act==='cap');ok(X.performMove(m,0).success,'capture');
  eqT('seat 0 keeps only the new prisoner',[{p:1,k:'f'}],G.pl[0].pris);eqT('seat 1 holds none',[],G.pl[1].pris);
  eqT('seat 1 home (5 +1)',6,G.pl[1].sup.f);eqT('seat 0 home',7,G.pl[0].sup.f);
  ok(X.checkInvariants().length===0,'invariants: '+X.checkInvariants().join('; '));});
// ---- top: a follower on the tower top blocks it; captop by another tower re-opens it ----
tst('top: a follower on top means no floor and no second top on that tower',()=>{const X=newG({tw:true,ic:true});const G=X.G;
  lay(X,'TW_F',0,3,3);raise(X,'3,3',1,0);G.tow['3,3'].f={p:0,k:'f'};G.pl[0].sup.f--;
  turn(X,0,'0,0');eqT('no tower or top there',[],X.validMoves(0).filter(m=>m.q==='3,3'));
  turn(X,1,'0,0');eqT('rival: no tower or top there either',[],X.validMoves(1).filter(m=>m.q==='3,3'));});
tst('captop: another tower in range takes the top figure; the tower is open again',()=>{const X=newG({tw:true});const G=X.G;
  lay(X,'TW_F',0,3,3);raise(X,'3,3',1,0);G.tow['3,3'].f={p:1,k:'f'};G.pl[1].sup.f--;
  lay(X,'TW_F',0,3,1);raise(X,'3,1',1,0);
  turn(X,0,'0,0');ok(X.performMove({act:'tower',q:'3,1'},0).success,'floor on the second tower (h 2 reaches (3,3))');
  const m=X.validMoves(0).find(q=>q.act==='captop');ok(!!m&&m.q==='3,3','captop on (3,3) offered');
  ok(X.performMove(m,0).success,'captop');
  eqT('top cleared',null,G.tow['3,3'].f);eqT('prisoner of seat 0',[{p:1,k:'f'}],G.pl[0].pris);
  turn(X,1,'0,0');ok(X.validMoves(1).some(q=>q.act==='tower'&&q.q==='3,3'),'tower open again: floor offered');
  ok(X.validMoves(1).some(q=>q.act==='top'&&q.q==='3,3'),'and a top');
  ok(X.checkInvariants().length===0,'invariants: '+X.checkInvariants().join('; '));});
// ---- buy back: 3 points, once per turn, placing step ----
function buySetup(score){const X=newG({tw:true});const G=X.G;G.pl[1].pris=[{p:0,k:'f'}];G.pl[0].sup.f--;
  G.pl[0].score=score;G.pl[0].sc.extra=score;G.cur={p:0,t:id(X,'BA_L'),bonus:false,k:null,bonusEarned:false,figPlaced:null,scored:[]};G.step='place';return {X,G}}
tst('buy: with 3 points a buy move in the place step; it costs 3, pays 3, the figure is home',()=>{const {X,G}=buySetup(3);
  const bm=X.validMoves(0).filter(m=>m.act==='buy');eqT('one buy move',[{act:'buy',i:1,k:'f'}],bm);
  ok(X.performMove(bm[0],0).success,'buy');
  eqT('points 3-3, 0+3 for the holder',[0,3],scores(X));eqT('figure home',7,G.pl[0].sup.f);eqT('prisoner gone',[],G.pl[1].pris);
  ok(X.checkInvariants().length===0,'invariants: '+X.checkInvariants().join('; '));});
tst('buy: no second buy in the same turn',()=>{const {X,G}=buySetup(6);G.pl[1].pris=[{p:0,k:'f'},{p:0,k:'f'}];G.pl[0].sup.f--;
  ok(X.performMove(X.validMoves(0).find(m=>m.act==='buy'),0).success,'first buy');
  eqT('no second buy move',[],X.validMoves(0).filter(m=>m.act==='buy'));});
tst('buy: with 2 points none',()=>{const {X}=buySetup(2);eqT('no buy move',[],X.validMoves(0).filter(m=>m.act==='buy'));});
// ---- wyrm: entering a tile with a top figure sends him home ----
tst('wyrm: entering a tile with a top figure sends him home',()=>{const X=newG({tw:true,wy:true});const G=X.G;
  lay(X,'WY_RFr_w',0,1,0);lay(X,'TW_F',0,2,0);raise(X,'2,0',1,0);G.tow['2,0'].f={p:1,k:'f'};const f1=G.pl[1].sup.f;G.pl[1].sup.f--;
  G.wyr.at='1,0';G.wyr.mv={seen:['1,0'],left:6,p:0};
  G.cur={p:0,t:id(X,'WY_RFr_w'),bonus:false,k:'1,0',bonusEarned:false,figPlaced:null,scored:[],walked:1};G.step='wyrm';
  const m=X.validMoves(0).find(q=>q.act==='wyrm'&&q.d===1);ok(!!m,'the wyrm may step east onto the tower');
  ok(X.performMove(m,0).success,'wyrm steps');
  eqT('top cleared',null,G.tow['2,0'].f);eqT('figure home',f1,G.pl[1].sup.f);eqT('wyrm on the tower tile','2,0',G.wyr.at);});
tst('wyrm: a sprite follower on the map is still captured by a floor',()=>{const X=newG({tw:true,wy:true});const G=X.G;
  lay(X,'TW_F',0,3,3);lay(X,'TW_F',0,3,2);fig(X,1,'f',3,2,0);const f=G.figs[0];G.spr={k:'3,2',id:''+f.s+f.k+f.p};
  turn(X,0,'0,0');X.performMove({act:'tower',q:'3,3'},0);
  ok(X.performMove(X.validMoves(0).find(q=>q.act==='cap'),0).success,'capture despite the sprite');
  eqT('prisoner',[{p:1,k:'f'}],G.pl[0].pris);eqT('sprite cleared',null,G.spr.id);});

// ---- twelve whole games with a seeded random player (own generator) ----
const configs=[{ex:{tw:true},np:[2,3,4,5]},{ex:{tw:true,wy:true},np:[2,3,4,5]},{ex:{tw:true,wy:true,kr:true,ic:true,tb:true,river:true,abb:true},np:[2,4,5,6]}];
let games=0;
for(const cfg of configs)for(const np of cfg.np){
  const seed=games+1;games++;
  const X=fresh(cfg.ex,np,seed);const rnd=gen(seed*7919+np);const name=JSON.stringify(cfg.ex)+' np'+np+' seed'+seed;
  let moves=0,bad=null;
  while(!X.G.over&&moves<20000){const ms=X.validMoves();if(!ms.length){bad='no legal move';break}
    const m=ms[Math.floor(rnd()*ms.length)];const r=X.performMove(m,X.sideToAct());
    if(!r.success){bad='move failed '+r.error;break}
    used[m.act]=(used[m.act]||0)+1;moves++;
    const v=X.checkInvariants();if(v.length){bad='invariants: '+v.slice(0,3).join('; ');break}}
  ok(!bad,name+' '+(bad||''));ok(X.G.over,name+' game ends');
}
eqT('twelve games run',12,games);
console.log('moves used: '+Object.keys(used).sort().map(k=>k+' '+used[k]).join(', '));
console.log(pass+' passed, '+fail+' failed');
process.exit(fail?1:0);
