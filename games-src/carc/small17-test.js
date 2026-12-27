// small17-test.js: the city festival (switch da). The loader and helpers follow small15-test.js.
// Tiles: DA_C4 (town all round, the hall), DA_RRRR and DA_RR (churches with a lily).
// Run: node games-src/carc/small17-test.js  -> FAIL lines, then "N passed, M failed"; exit 1 on failure
const fs=require('fs'),vm=require('vm');const D=(process.env.RV_SRC||__dirname+'/game/src')+'/';
const src=['data.js','exp-data.js','geo.js','engine.js','engine-exp.js','engine-exp2.js','engine-exp3.js','ai.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n')+';globalThis.__X={get G(){return G},set G(v){G=v},newGame,setSeed,performMove,validMoves,checkInvariants,UI,sideToAct,find,figsIn,figMoves,place,TT,TSEG,SIDESEG,key,P,unkey,DX,DY,isLegal,finalScores};';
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
// a turn of seat p on tile k with a figure step; the stack keeps one tile so that the turn does not end the game
// seat p lays tile tid at x,y (rotation r); without a follower; the stack keeps `left` tiles
function turn(X,p,tid,r,x,y,left){const t=id(X,tid);X.G.stack=Array(left==null?12:left).fill(id(X,'BA_L'));X.G.total=X.G.order.length+X.G.stack.length+1+(X.G.disc||[]).length;X.G.cur={p,t,k:null,bonus:false,bonusEarned:false,figPlaced:null,scored:[]};X.G.step='place';
  const q=X.performMove({act:'place',x,y,r},p);if(!q.success)throw new Error('place '+tid+' '+q.error);if(X.G.step==='fig')X.performMove({act:'skip'},p)}
const sc=X=>X.G.pl.map(p=>p.score);const at=(X,k,ty)=>{const T=X.G.tiles[k];return T.s0+X.TSEG[T.t].findIndex(s=>s.ty===ty)};

// the hall at 0,0 with town caps on three sides; the fourth is laid last
function hall(X){clear(X);lay(X,'DA_C4',0,0,0);lay(X,'BA_C',2,0,-1);lay(X,'BA_C',3,1,0);lay(X,'BA_C',0,0,1)}
tst('three tiles, only with the switch',()=>{eqT('3',3,fresh({da:true},2,1).G.total-fresh({},2,1).G.total);ok(!fresh({},2,1).G.stack.some(t=>fresh({},2,1).TT[t].set==='da'),'none without it')});
tst('hall: the seat with the majority gets 3 more',()=>{const X=fresh({da:true},2,1);hall(X);putFig(X,0,at(X,'0,0','C'));turn(X,1,'BA_C',1,-1,0);eqT('5 tiles, 10 points and 3',[13,0],sc(X))});
tst('hall: a tie pays both',()=>{const X=fresh({da:true},2,1);hall(X);putFig(X,0,at(X,'0,0','C'));putFig(X,1,at(X,'0,1','C'));turn(X,1,'BA_C',1,-1,0);eqT('13 each',[13,13],sc(X))});
tst('hall and churches, unfinished: 3 at the end of the game',()=>{const X=fresh({da:true},2,1);hall(X);putFig(X,0,at(X,'0,0','C'));church2(X);putFig(X,1,at(X,'9,8','M'));const f=X.finalScores();eqT('hall for seat 0, church for the seat with most round it',[3,3],[f.add[0].extra,f.add[1].extra])});
function church2(X){lay(X,'DA_RRRR',0,9,9);lay(X,'BA_L',0,9,8)}
tst('the second church stands at one bending road',()=>{const X=fresh({da:true},2,1);eqT('one road, two ends',[[1,2]],X.TT[id(X,'DA_RR')].R.map(r=>r.e))});
function church(X){clear(X);X.place(id(X,'DA_RR'),0,0,0);for(const [x,y,t,r] of [[-1,-1,'BA_L',0],[0,-1,'BA_L',0],[1,-1,'BA_L',0],[-1,0,'BA_L',0],[1,0,'BA_LR',1],[-1,1,'BA_L',0],[0,1,'BA_LR',2]])X.place(id(X,t),r,x,y)}
tst('lily: 9 for the monk and 3 for most followers round it',()=>{const X=fresh({da:true},2,1);church(X);putFig(X,0,at(X,'0,0','M'));putFig(X,1,at(X,'-1,-1','M'));putFig(X,1,at(X,'1,-1','M'));turn(X,1,'BA_L',0,1,1);eqT('monk 9, rival 3',[9,3],sc(X))});
tst('lily: the monk counts too, ties all get 3',()=>{const X=fresh({da:true},2,1);church(X);putFig(X,0,at(X,'0,0','M'));putFig(X,1,at(X,'-1,-1','M'));turn(X,1,'BA_L',0,1,1);eqT('both 3',[12,3],sc(X))});
tst('lily: no follower at all, no points',()=>{const X=fresh({da:true},2,1);church(X);turn(X,1,'BA_L',0,1,1);eqT('nothing',[0,0],sc(X))});
const SEEN={},SETS=[[2,{da:true},5],[5,{da:true},3],[3,{da:true,be:true,ic:true,tb:true,wy:true,ab:true,mg:true,tw:true},4]];
for(const [np,ex,n] of SETS)tst('whole games '+JSON.stringify(ex)+' '+np,()=>{for(let g=1;g<=n;g++){const X=fresh(ex,np,g),rnd=gen(g);let k=0;while(!X.G.over&&k++<5000){const s=X.sideToAct(),v=X.validMoves(s),m=v[Math.floor(rnd()*v.length)],r=X.performMove(m,s);if(!r.success)throw new Error('refused '+JSON.stringify(m));SEEN[m.act]=(SEEN[m.act]||0)+1;const c=X.checkInvariants();if(c.length)throw new Error(c[0])}ok(!!X.G.over,'ends '+g)}});
if(typeof AFTER==='function')AFTER();
console.log(pass+' passed, '+fail+' failed');if(fail)process.exit(1);
