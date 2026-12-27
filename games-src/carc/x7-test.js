// x7-test.js: whole games with a seeded random player over the wyrm and crown sets.
// Run: node games-src/carc/x7-test.js  -> counts per move kind, FAIL lines, then "N passed, M failed"; exit 1 on failure
const fs=require('fs'),vm=require('vm');const D=(process.env.RV_SRC||__dirname+'/game/src')+'/';
const src=['data.js','exp-data.js','geo.js','engine.js','engine-exp.js','engine-exp2.js','engine-exp3.js','ai.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n')+';globalThis.__X={get G(){return G},set G(v){G=v},newGame,setSeed,performMove,validMoves,checkInvariants,UI,sideToAct,find,figsIn,finalScores,place,TT,TSEG,wyrmDirs,tilesLeft,startTurn,figMoves,key}';
function fresh(ex,np,seed){const ctx={console,Math,JSON};vm.createContext(ctx);vm.runInContext(src,ctx);const X=ctx.__X;X.setSeed(seed);X.UI.sim=1;X.newGame({np,mode:'ai',ex});return X}
// own small generator (mulberry32), so the player does not depend on Math.random
function gen(seed){let t=seed>>>0;return ()=>{t=(t+0x6D2B79F5)>>>0;let r=Math.imul(t^t>>>15,t|1);r^=r+Math.imul(r^r>>>7,r|61);return ((r^r>>>14)>>>0)/4294967296}}
const configs=[
  {ex:{wy:true},np:2},{ex:{wy:true},np:4},{ex:{wy:true},np:5},
  {ex:{kr:true},np:2},{ex:{kr:true},np:3},{ex:{kr:true},np:5},
  {ex:{wy:true,kr:true,ic:true,tb:true,river:true,abb:true},np:2},
  {ex:{wy:true,kr:true,ic:true,tb:true,river:true,abb:true},np:6},
];
const seeds=[1,2,3,4,5,6];
const used={};let pass=0,fail=0;const ok=(c,n)=>{if(c)pass++;else{fail++;console.log('FAIL '+n)}};
// helpers (as in logic-test.js): tile index by id, put a tile in the hand and place it, place and optionally one figure, put a figure on a segment
const id=(X,s)=>{const i=X.TT.findIndex(t=>t.id===s);if(i<0)throw new Error('no tile '+s);return i};
function put(X,p,tid,x,y,r){const G=X.G;G.cur={p,t:id(X,tid),bonus:false,k:null,bonusEarned:false,figPlaced:null,scored:[]};G.step='place';return X.performMove({act:'place',x,y,r},p)}
function play(X,p,tid,x,y,r,fig){const a=put(X,p,tid,x,y,r);if(!a.success)return a;const G=X.G;if(G.step==='fig'&&G.cur.p===p&&G.cur.k===X.key(x,y)){const b=X.performMove(fig?{act:'fig',k:fig.k,l:fig.l}:{act:'skip'},p);if(!b.success)return b}return a}
function fig(X,p,k,x,y,l){const T=X.G.tiles[X.key(x,y)];X.G.figs.push({p,k,s:T.s0+l});X.G.pl[p].sup[k]--}
// ---- exact rules: wyrm, sprite, lady, sums (fresh 2-player games; start tile at 0,0) ----
const eqT=(n,e,g)=>ok(JSON.stringify(e)===JSON.stringify(g),n+': expected '+JSON.stringify(e)+', got '+JSON.stringify(g));
const tst=(n,fn)=>{try{fn()}catch(e){ok(false,n+' threw '+e.message)}};
const lay=(X,tid,r,x,y)=>{X.place(id(X,tid),r,x,y);X.G.total++};
const newG=ex=>fresh(ex,2,1);
const DX=[0,1,0,-1],DY=[-1,0,1,0];
const nbK=(X,k,d)=>{const [x,y]=k.split(',').map(Number);return X.key(x+DX[d],y+DY[d])};
const scores=X=>X.G.pl.map(p=>p.score);
tst('sums of tile counts per feature',()=>{const X=newG({wy:true});const sum=f=>X.TT.filter(f).reduce((a,d)=>a+d.c,0);
  eqT('sums',[30,6,12,6,6,5],[sum(d=>d.set==='wy'),sum(d=>d.vol&&d.set==='wy'),sum(d=>d.wyr),sum(d=>d.gate),sum(d=>d.lady!=null),sum(d=>d.set==='kr')])});
tst('vol: fire hill sets the wyrm and takes no figure',()=>{const X=newG({wy:true});const G=X.G;
  const a=put(X,0,'WY_F_v',0,1,0);ok(a.success,'fire hill legal');
  eqT('wyrm at its key',X.key(0,1),G.wyr.at);
  eqT('no fig move',false,X.figMoves(0).some(m=>m.act==='fig'));});
tst('vol: a follower of mine on the start road allows a sprite',()=>{const X=newG({wy:true});
  fig(X,0,'f',0,0,1);const a=put(X,0,'WY_F_v',0,1,0);ok(a.success,'fire hill legal');
  eqT('spr move present',true,X.figMoves(0).some(m=>m.act==='spr'));});
tst('aside: put-aside wyrm tiles return to the stack on the fire hill',()=>{const X=newG({wy:true});const G=X.G;
  G.wyr.aside=[id(X,'WY_RFr_w'),id(X,'WY_C_w')];const L=G.stack.length;
  fig(X,0,'f',0,0,1);   // a follower on the start road keeps the turn open, so no draw from the stack happens
  const a=put(X,0,'WY_F_v',0,1,0);ok(a.success,'fire hill legal');
  eqT('aside empty',[],G.wyr.aside);eqT('stack grows by 2',L+2,G.stack.length);});
tst('walk: one step each seat in turn, then the turn passes',()=>{const X=newG({wy:true});const G=X.G;
  lay(X,'WY_F_v',0,0,1);G.wyr.at=X.key(0,1);
  const b=put(X,0,'WY_RFr_w',0,2,0);ok(b.success,'wyrm road legal');
  const s=X.performMove({act:'skip'},0);ok(s.success,'skip');
  eqT('step wyrm',"wyrm",G.step);eqT('seat 0 steers first',0,X.sideToAct());
  const ok2=X.validMoves(0).every(m=>{const t=nbK(X,G.wyr.at,m.d);return !!G.tiles[t]&&!G.wyr.mv.seen.includes(t)});
  ok(ok2,'every wyrm move goes to a placed, unvisited tile');
  const first=X.validMoves(0)[0];const r1=X.performMove(first,0);ok(r1.success,'first step');
  eqT('after one step seat 1',1,X.sideToAct());
  while(G.step==='wyrm'){const m=X.validMoves()[0];X.performMove(m,X.sideToAct())}
  eqT('turn passes to seat 1',1,G.cur.p);});
tst('eaten: a wyrm stepping onto followers eats them, no score change',()=>{const X=newG({wy:true,tb:true});const G=X.G;
  lay(X,'WY_RFr_w',0,1,0);
  const ri=X.TSEG[G.tiles['0,0'].t].findIndex(s=>s.ty==='R');
  fig(X,1,'f',0,0,ri);fig(X,1,'bld',0,0,ri);
  G.wyr.at='1,0';G.wyr.mv={seen:['1,0'],left:1,p:0};
  G.cur={p:0,t:id(X,'WY_RFr_w'),bonus:false,k:'1,0',bonusEarned:false,figPlaced:null,scored:[],walked:1};G.step='wyrm';
  const before=scores(X);
  const r=X.performMove({act:'wyrm',d:3},0);ok(r.success,'wyrm steps west onto the road');
  eqT('seat 1 f back',7,G.pl[1].sup.f);eqT('seat 1 bld back',1,G.pl[1].sup.bld);
  eqT('no figures left',0,G.figs.length);eqT('no score change',before,scores(X));});
tst('sprite tile is not a wyrm direction',()=>{const X=newG({wy:true});const G=X.G;
  lay(X,'WY_RFr_w',0,1,0);G.wyr.at='1,0';G.wyr.mv={seen:['1,0'],left:6,p:0};
  G.spr={k:'0,0',id:null};
  eqT('no spr direction',false,X.wyrmDirs().includes(3));});
tst('lady: calls a knight home, spr stays, turn ends',()=>{const X=newG({wy:true});const G=X.G;
  const ci=X.TSEG[G.tiles['0,0'].t].findIndex(s=>s.ty==='C');
  fig(X,1,'f',0,0,ci);
  G.spr={k:'0,0',id:null};const spr0=JSON.stringify(G.spr);
  const p=put(X,0,'WY_Cc_l',0,-1,2);ok(p.success,'lady tile legal');
  const lm=X.figMoves(0).filter(m=>m.act==='lady');eqT('one lady move',1,lm.length);
  const r=X.performMove(lm[0],0);ok(r.success,'lady move');
  eqT('knight back',7,G.pl[1].sup.f);eqT('spr stays',spr0,JSON.stringify(G.spr));
  eqT('turn over, seat 1 to act',1,G.cur.p);eqT('step place',"place",G.step);});
tst('sprite: owner gets 1 at the start of his turn, not on a bonus turn or for another seat',()=>{const X=newG({wy:true});const G=X.G;
  const ri=X.TSEG[G.tiles['0,0'].t].findIndex(s=>s.ty==='R');
  fig(X,0,'f',0,0,ri);const f=G.figs[G.figs.length-1];G.spr={k:'0,0',id:''+f.s+f.k+f.p};
  X.startTurn(1,false);eqT('other seat starts: nothing',[0,0],scores(X));
  X.startTurn(0,true);eqT('bonus turn: nothing',[0,0],scores(X));
  X.startTurn(0,false);eqT('owner starts: 1 point',[1,0],scores(X));eqT('sc.extra 1',1,G.pl[0].sc.extra);});
tst('sprite: closed road pays its owner 3, the road goes to the majority',()=>{const X=newG({wy:true,ic:true});const G=X.G;
  const ri=X.TSEG[G.tiles['0,0'].t].findIndex(s=>s.ty==='R');
  fig(X,1,'f',0,0,ri);fig(X,1,'big',0,0,ri);fig(X,0,'f',0,0,ri);
  const f=G.figs[G.figs.length-1];G.spr={k:'0,0',id:''+f.s+f.k+f.p};
  const a=play(X,0,'BA_LR',1,0,1);ok(a.success,'first road end legal');eqT('road still open',[0,0],scores(X));
  const b=play(X,1,'BA_LR',-1,0,3);ok(b.success,'second road end legal');
  eqT('seat 1 road points, seat 0 sprite',[3,3],scores(X));
  eqT('sprite extra exactly 3',3,G.pl[0].sc.extra);eqT('sprite cleared',null,G.spr.id);eqT('spr k unchanged','0,0',G.spr.k);});
tst('sprite: an open farmer field pays its owner 3 at the end',()=>{const X=newG({wy:true});const G=X.G;
  const fi=X.TSEG[G.tiles['0,0'].t].findIndex(s=>s.ty==='F');
  fig(X,0,'f',0,0,fi);const f=G.figs[G.figs.length-1];G.spr={k:'0,0',id:''+f.s+f.k+f.p};
  const fs=X.finalScores();eqT('end extra of seat 0',3,fs.add[0].extra);eqT('seat 1 no extra',0,fs.add[1].extra);});
tst('spr move: offered per own follower not already the sprite, never for mason or hog; turn ends',()=>{const X=newG({wy:true,ic:true,tb:true});const G=X.G;
  const TS=X.TSEG[G.tiles['0,0'].t];const ri=TS.findIndex(s=>s.ty==='R'),ci=TS.findIndex(s=>s.ty==='C'),fi=TS.findIndex(s=>s.ty==='F');
  fig(X,0,'f',0,0,ri);fig(X,0,'big',0,0,ci);fig(X,0,'bld',0,0,ri);fig(X,0,'pig',0,0,fi);fig(X,1,'f',0,0,ri);
  const sp=()=>X.figMoves(0).filter(m=>m.act==='spr');
  const a=put(X,0,'WY_F_v',0,1,0);ok(a.success,'fire hill legal');eqT('step fig',"fig",G.step);
  eqT('two own followers offered',2,sp().length);
  eqT('no mason or hog',[],sp().filter(m=>m.k==='bld'||m.k==='pig'));
  const f=G.figs[0];G.spr={k:'0,0',id:''+f.s+f.k+f.p};
  eqT('the sprite itself not offered',['big'],sp().map(m=>m.k));
  G.spr=null;const m=sp().find(q=>q.k==='big');const n=G.figs.length;
  const r=X.performMove(m,0);ok(r.success,'spr move');
  eqT('turn passes to seat 1',1,G.cur.p);eqT('step place',"place",G.step);eqT('no new figure',n,G.figs.length);
  const bg=G.figs.find(q=>q.k==='big');eqT('sprite now the big follower',''+bg.s+'big'+0,G.spr.id);});
// gate: a WY_RRR_g tile on the east of the start tile; the start town is empty, the start road is held by seat 1
const gateSetup=ex=>{const X=newG(ex);const G=X.G;const T0=G.tiles['0,0'];const TS=X.TSEG[T0.t];
  const ri=TS.findIndex(s=>s.ty==='R'),ci=TS.findIndex(s=>s.ty==='C');fig(X,1,'f',0,0,ri);
  const a=put(X,0,'WY_RRR_g',1,0,0);ok(a.success,'gate tile legal');
  return {X,G,T0,TS,ri,ci}};
const gmv=X=>X.figMoves(0).filter(m=>m.act==='gate');
tst('gate: start town offered, start road (held by seat 1) not',()=>{const {X,G,ci,ri}=gateSetup({wy:true});
  const gm=gmv(X);ok(gm.some(m=>G.sk[m.s]==='0,0'&&G.sl[m.s]===ci),'start town offered');
  ok(!gm.some(m=>G.sk[m.s]==='0,0'&&G.sl[m.s]===ri),'start road not offered');});
tst('gate: never a mason or hog (tb)',()=>{const X=newG({wy:true,tb:true,ic:true});const G=X.G;
  const ci=X.TSEG[G.tiles['0,0'].t].findIndex(s=>s.ty==='C');
  const a=put(X,0,'WY_RRR_g',1,0,0);ok(a.success,'gate tile legal');
  const gm=gmv(X);ok(gm.length>0,'some gate moves');eqT('no bld/pig gate move',[],gm.filter(m=>m.k==='bld'||m.k==='pig'));});
tst('gate: abbot gate moves only on M or G segments (abb)',()=>{const X=newG({wy:true,abb:true,ic:true});const G=X.G;
  const a=put(X,0,'WY_RRR_g',1,0,0);ok(a.success,'gate tile legal');
  const ab=gmv(X).filter(m=>m.k==='abb');
  eqT('abb gate moves only on M/G',[],ab.filter(m=>{const s=X.TSEG[G.tiles[G.sk[m.s]].t][G.sl[m.s]];return !(s.ty==='M'||s.ty==='G')}).map(m=>m.s));});
tst('gate: a finished feature is never offered',()=>{const {X,G,ci}=gateSetup({wy:true});
  const r=X.find(G.tiles['0,0'].s0+ci);G.fd[r].done=1;
  ok(!gmv(X).some(m=>G.sk[m.s]==='0,0'&&G.sl[m.s]===ci),'finished town not offered');});
tst('gate: performing one puts the figure on the old tile and takes it from the supply',()=>{const {X,G,ci}=gateSetup({wy:true});
  const m=gmv(X).find(q=>G.sk[q.s]==='0,0'&&G.sl[q.s]===ci&&q.k==='f');ok(!!m,'a follower gate move to the town');
  const sup0=G.pl[0].sup.f,n=G.figs.length;const r=X.performMove(m,0);ok(r.success,'gate move');
  eqT('one more figure',n+1,G.figs.length);const f=G.figs[G.figs.length-1];
  eqT('on the old tile segment',[0,'f',m.s],[f.p,f.k,f.s]);eqT('key of the old tile','0,0',G.sk[f.s]);
  eqT('supply down by one',sup0-1,G.pl[0].sup.f);});
tst('gate and wyrm: no gate move onto the wyrm tile',()=>{const {X,G}=gateSetup({wy:true});
  lay(X,'WY_F_v',0,0,1);G.wyr.at='0,1';
  ok(!gmv(X).some(m=>G.sk[m.s]==='0,1'),'no gate move to the wyrm tile');});
// crown: seat 0 closes a 2-tile town (start north + BA_C at 0,-1) where seat 1 has the knight
tst('crown: closing towns moves the crown only for a larger town; finalScores pays the holder',()=>{const X=newG({kr:true,ic:true});const G=X.G;
  const ci=X.TSEG[G.tiles['0,0'].t].findIndex(s=>s.ty==='C');
  fig(X,1,'big',0,0,ci);
  const a=play(X,0,'BA_C',0,-1,2);ok(a.success,'closing tile legal');
  eqT('crown to seat 0',0,G.kr.crown);eqT('crown town size 2',2,G.kr.cs);eqT('seat 1 has the points',[0,4],scores(X));
  // seat 1 closes another 2-tile town: the crown stays
  lay(X,'BA_C',0,2,0);
  const b=play(X,1,'BA_C',2,-1,2);ok(b.success,'second closing tile legal');
  eqT('2-tile town does not move the crown',0,G.kr.crown);eqT('size still 2',2,G.kr.cs);
  // seat 1 closes a 3-tile town: the crown moves
  lay(X,'BA_CFc_1',3,-2,-1);lay(X,'BA_C',0,-2,0);
  const c=play(X,1,'BA_C',-2,-2,2);ok(c.success,'third closing tile legal');
  eqT('3-tile town moves the crown to seat 1',1,G.kr.crown);eqT('crown town size 3',3,G.kr.cs);
  const fs=X.finalScores();eqT('crown holder extra = finished towns (3)',3,fs.add[1].extra);eqT('other seat no crown extra',0,fs.add[0].extra);});
tst('crown: a closed road pays the outlaw holder, finalScores counts it',()=>{const X=newG({kr:true,ic:true});const G=X.G;
  const ri=X.TSEG[G.tiles['0,0'].t].findIndex(s=>s.ty==='R');
  fig(X,1,'big',0,0,ri);
  const a=play(X,0,'BA_LR',1,0,1);ok(a.success,'east road end legal');eqT('road still open',null,G.kr.outlaw);
  const b=play(X,0,'BA_LR',-1,0,3);ok(b.success,'west road end legal');
  eqT('outlaw to seat 0',0,G.kr.outlaw);eqT('outlaw road size 3 (start + 2 ends)',3,G.kr.os);
  const fs=X.finalScores();eqT('outlaw holder extra = closed roads (1)',1,fs.add[0].extra);eqT('crown none',null,G.kr.crown);});
for(const cfg of configs)for(const seed of seeds){
  const X=fresh(cfg.ex,cfg.np,seed);const rnd=gen(seed*7919+cfg.np);const name=JSON.stringify(cfg.ex)+' np'+cfg.np+' seed'+seed;
  let moves=0,bad=null;
  while(!X.G.over&&moves<20000){const ms=X.validMoves();if(!ms.length){bad='no legal move';break}
    const m=ms[Math.floor(rnd()*ms.length)];const r=X.performMove(m,X.sideToAct());
    if(!r.success){bad='move failed '+r.error;break}
    used[m.act]=(used[m.act]||0)+1;moves++;
    const v=X.checkInvariants();if(v.length){bad='invariants: '+v.slice(0,3).join('; ');break}}
  ok(!bad,name+' '+(bad||''));ok(X.G.over,name+' game ends');
}
const kinds=['gate','lady','spr','wyrm'];
console.log('moves used: '+Object.keys(used).sort().map(k=>k+' '+used[k]).join(', '));
for(const k of kinds)ok(used[k]>0,k+' never occurred');
console.log(pass+' passed, '+fail+' failed');
process.exit(fail?1:0);
