// x7-test.js: whole games with a seeded random player over the wyrm and crown sets.
// Run: node games-src/carc/x7-test.js  -> counts per move kind, FAIL lines, then "N passed, M failed"; exit 1 on failure
const fs=require('fs'),vm=require('vm');const D=(process.env.RV_SRC||__dirname+'/game/src')+'/';
const src=['data.js','exp-data.js','geo.js','engine.js','ai.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n')+';globalThis.__X={get G(){return G},set G(v){G=v},newGame,setSeed,performMove,validMoves,checkInvariants,UI,sideToAct,find,figsIn,finalScores,place,TT,TSEG,wyrmDirs,tilesLeft,startTurn,figMoves,key}';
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
  eqT('sums',[30,6,12,6,6,5],[sum(d=>d.set==='wy'),sum(d=>d.vol),sum(d=>d.wyr),sum(d=>d.gate),sum(d=>d.lady!=null),sum(d=>d.set==='kr')])});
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
