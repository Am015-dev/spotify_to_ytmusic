// small18-test.js: the wagers (switch be). The loader and helpers follow small15-test.js.
// Tiles: ten BE_ tiles with a betting table. A chip is an index in CHIPS: 0 2/6, 1 3/6, 2 3/5, 3 the single 4 (8 points), 4 4/7+, 5 5/8+.
// Run: node games-src/carc/small18-test.js  -> FAIL lines, then "N passed, M failed"; exit 1 on failure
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
// a turn of seat p on tile k with a figure step; the stack keeps one tile so that the turn does not end the game
// seat p lays tile tid at x,y (rotation r); without a follower; the stack keeps `left` tiles
function turn(X,p,tid,r,x,y,left){const t=id(X,tid);X.G.stack=Array(left==null?12:left).fill(id(X,'BA_L'));X.G.total=X.G.order.length+X.G.stack.length+1+(X.G.disc||[]).length;X.G.cur={p,t,k:null,bonus:false,bonusEarned:false,figPlaced:null,scored:[]};X.G.step='place';
  const q=X.performMove({act:'place',x,y,r},p);if(!q.success)throw new Error('place '+tid+' '+q.error);if(X.G.step==='fig')X.performMove({act:'skip'},p)}
const sc=X=>X.G.pl.map(p=>p.score);const at=(X,k,ty)=>{const T=X.G.tiles[k];return T.s0+X.TSEG[T.t].findIndex(s=>s.ty===ty)};

const steps=(X,l)=>{for(const c of l){const s=X.sideToAct(),r=X.performMove(c==null?{act:'bet',no:1}:{act:'bet',c},s);if(!r.success)throw new Error('bet '+r.error)}};
// a town edge at 0,1 whose cap is open; the bet tile BE_C goes to 0,0 with its town to the north
tst('ten tiles, six chips a seat',()=>{const X=fresh({be:true},3,1);eqT('10',10,X.G.total-fresh({},3,1).G.total);eqT('chips',[0,1,2,3,4,5],X.G.pl[2].chips)});
tst('after the turn every seat from the mover may lay one chip face down',()=>{const X=fresh({be:true},3,1);clear(X);lay(X,'BA_L',0,0,1);turn(X,1,'BE_C',0,0,0);eqT('step',['bet',1],[X.G.step,X.sideToAct()]);steps(X,[0]);eqT('then seat 2',2,X.sideToAct());steps(X,[null]);eqT('then seat 0',0,X.sideToAct());steps(X,[3]);eqT('the next turn',2,X.G.cur.p);
  eqT('two chips on the tile',[1,0],X.G.bets['0,0'].l.map(q=>q.p));eqT('gone from the hand',[1,2,3,4,5],X.G.pl[1].chips);ok(!X.G.log.some(l=>/2\/6|chip 0/.test(l.t)),'the log does not name the chip')});
tst('settled when the town is finished: the number of tiles counts, chips go home',()=>{const X=fresh({be:true},3,1);clear(X);lay(X,'BA_L',0,0,1);turn(X,1,'BE_C',0,0,0);steps(X,[0,1,3]);turn(X,2,'BA_C',2,0,-1);eqT('town of 2: chip 2/6 brings 2, the others nothing',[0,2,0],sc(X));eqT('chips back',[[0,1,2,3,4,5],[0,1,2,3,4,5],[0,1,2,3,4,5]],X.G.pl.map(p=>p.chips));ok(!X.G.bets['0,0'],'the pile is gone')});
const road=(X,n)=>{clear(X);lay(X,'BA_LR',1,0,0);for(let i=1;i<n-2;i++)lay(X,'BA_RFR',1,i,0)};
tst('the single 4 brings 8, a plus also counts for more tiles',()=>{for(const [n,want] of [[4,[8,4,0]],[8,[0,7,8]],[5,[0,0,5]]]){const X=fresh({be:true},3,1);clear(X);lay(X,'BA_L',0,0,1);turn(X,0,'BE_RFR',0,0,0,40);steps(X,[3,4,5]);
  // the road runs from -1,0 to n-2,0; both ends stop at a priory
  const B=X.G.bets['0,0'];let x=1;for(;x<n-2;x++)lay(X,'BE_RFR',0,x,0);lay(X,'BA_LR',3,-1,0)==null;const right=x;turn(X,0,'BA_LR',1,right,0,40);eqT(n+' tiles',want,sc(X))}});
tst('no chips when nothing on the tile is open, and none for the last tile',()=>{const X=fresh({be:true},2,1);clear(X);lay(X,'BA_C',2,0,-1);turn(X,0,'BE_C',0,0,0);ok(X.G.step!=='bet','town finished at once');const Y=fresh({be:true},2,1);clear(Y);lay(Y,'BA_L',0,0,1);turn(Y,0,'BE_C',0,0,0,0);ok(!!Y.G.over,'the last tile ends the game')});
tst('the end of the game settles what is left with the tiles laid so far',()=>{const X=fresh({be:true},2,1);clear(X);lay(X,'BA_L',0,1,0);turn(X,0,'BE_CC',0,0,0,1);if(X.G.step==='bet'){steps(X,[0,1])}X.G.stack=[];X.ev('betEnd()');eqT('chips back',true,X.G.pl.every(p=>p.chips.length===6));eqT('one tile only: nobody wins',[0,0],sc(X))});
tst('two features of one pile finished at once: the mover picks before the chips show',()=>{const X=fresh({be:true},2,1);clear(X);lay(X,'BA_L',0,1,0);turn(X,0,'BE_CC',0,0,0);steps(X,[0,null]);
  // both towns are closed in the turn of seat 1 (marked done by hand); the mover chooses the south one, made 3 tiles large
  lay(X,'BA_C',2,0,-1);const T=X.G.tiles['0,0'],C=X.TSEG[T.t].map((q,i)=>q.ty==='C'?T.s0+i:-1).filter(q=>q>=0);for(const g of C)X.G.fd[X.find(g)].done=1;turn(X,1,'BA_L',0,2,0);
  eqT('step betw, the mover picks',['betw',1],[X.G.step,X.sideToAct()]);const v=X.validMoves();eqT('two choices',2,v.length);const two=v.find(m=>X.G.fd[X.find(m.s)].tiles.length===2);ok(X.performMove(two,1).success,'picked');eqT('chip 2/6 on 2 tiles',[2,0],sc(X));ok(!X.G.bets['0,0'],'settled once')});
const AFTER=()=>{ok(SEEN.bet>50,'chips were laid in the random games')};
const SEEN={},SETS=[[2,{be:true},6],[5,{be:true},3],[3,{be:true,da:true,sl:true,ic:true,tb:true,wy:true,ab:true,mg:true,tw:true},4]];
for(const [np,ex,n] of SETS)tst('whole games '+JSON.stringify(ex)+' '+np,()=>{for(let g=1;g<=n;g++){const X=fresh(ex,np,g),rnd=gen(g);let k=0;while(!X.G.over&&k++<5000){const s=X.sideToAct(),v=X.validMoves(s),m=v[Math.floor(rnd()*v.length)],r=X.performMove(m,s);if(!r.success)throw new Error('refused '+JSON.stringify(m));SEEN[m.act]=(SEEN[m.act]||0)+1;const c=X.checkInvariants();if(c.length)throw new Error(c[0])}ok(!!X.G.over,'ends '+g)}});
if(typeof AFTER==='function')AFTER();
console.log(pass+' passed, '+fail+' failed');if(fail)process.exit(1);
