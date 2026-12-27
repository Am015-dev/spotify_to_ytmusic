// small19-test.js: the third river (switch r3). The loader and helpers follow small15-test.js.
// Tiles: R3_s (the spring with a road), one river tile and ten land tiles; the lake and the rest come from the first river.
// Run: node games-src/carc/small19-test.js  -> FAIL lines, then "N passed, M failed"; exit 1 on failure
const fs=require('fs'),vm=require('vm');const D=(process.env.RV_SRC||__dirname+'/game/src')+'/';
const src=['data.js','exp-data.js','geo.js','engine.js','engine-exp.js','engine-exp2.js','engine-exp3.js','ai.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n')+';globalThis.__X={get G(){return G},set G(v){G=v},newGame,setSeed,performMove,validMoves,checkInvariants,UI,sideToAct,find,figsIn,figMoves,place,TT,TSEG,SIDESEG,key,P,unkey,DX,DY,isLegal,finalScores};';
function fresh(ex,np,seed){const ctx={console,Math,JSON};vm.createContext(ctx);vm.runInContext(src,ctx);
  const X=ctx.__X;X.setSeed(seed);X.UI.sim=1;X.newGame({np,mode:'ai',ex});X.ev=s=>vm.runInContext(s,ctx);return X}
function gen(seed){let t=seed>>>0;return ()=>{t=(t+0x6D2B79F5)>>>0;let r=Math.imul(t^t>>>15,t|1);r^=r+Math.imul(r^r>>>7,r|61);return ((r^r>>>14)>>>0)/4294967296}}
let pass=0,fail=0;const ok=(c,n)=>{if(c)pass++;else{fail++;console.log('FAIL '+n)}};
const eqT=(n,e,g)=>ok(JSON.stringify(e)===JSON.stringify(g),n+': expected '+JSON.stringify(e)+', got '+JSON.stringify(g));
const tst=(n,fn)=>{try{fn()}catch(e){ok(false,n+' threw '+e.stack.split('\n').slice(0,8).join(' | '))}};
const id=(X,s)=>{const i=X.TT.findIndex(t=>t.id===s);if(i<0)throw new Error('no tile '+s);return i};
const cnt=(X,set)=>X.TT.filter(t=>t.set===set).reduce((a,t)=>a+t.c,0);
tst('set-up: 12 tiles; the switch brings the river',()=>{const X=fresh({r3:true},3,1),G=X.G;eqT('12 tiles',12,cnt(X,'r3'));eqT('river on',true,!!G.ex.river);
  eqT('the spring with a road starts the map','R3_s',X.TT[G.tiles['0,0'].t].id);const ids=G.rstack.map(t=>X.TT[t]);
  eqT('1 of them in the river pile',1,ids.filter(d=>d.set==='r3').length);ok(!ids.some(d=>d.spring),'only one spring in the game');ok(G.lake!=null,'one lake ends the river');eqT('10 among the land tiles',10,G.stack.concat(G.cur.t==null?[]:[G.cur.t]).filter(t=>X.TT[t].set==='r3'&&!X.TT[t].V.length).length)});
tst('the spring: its road cuts the field in two',()=>{const X=fresh({r3:true},2,1),T=X.G.tiles['0,0'],f=X.TSEG[T.t].map((s,i)=>[s.ty,X.find(T.s0+i)]).filter(q=>q[0]==='F');eqT('two fields',2,new Set(f.map(q=>q[1])).size);
  const m=X.TSEG[T.t].findIndex(s=>s.ty==='R');eqT('the road is open on one side',1,X.G.fd[X.find(T.s0+m)].oe.length)});
tst('with the second river: its own spring and fork start, the tiles are mixed in',()=>{const X=fresh({r3:true,r2:true},2,1),G=X.G;eqT('spring of the second river','R2_s',X.TT[G.tiles['0,0'].t].id);ok(![...G.rstack].some(t=>X.TT[t].id==='R3_s'),'the other spring is left out');eqT('1 river tile mixed in',1,G.rstack.filter(t=>X.TT[t].set==='r3').length)});
tst('off: no tile of the set',()=>{const X=fresh({river:true},2,1);ok(!X.G.rstack.some(t=>X.TT[t].set==='r3')&&X.TT[X.G.tiles['0,0'].t].set==='river','the first river as before')});
for(const [np,ex,n] of [[2,{r3:true},6],[4,{r3:true},4],[3,{r3:true,r2:true},5],[3,{r3:true,ic:true,tb:true,wy:true,ab:true,fr:true},4]])tst('whole games '+JSON.stringify(ex)+' '+np,()=>{for(let g=1;g<=n;g++){const X=fresh(ex,np,g),rnd=gen(g);let k=0;while(!X.G.over&&k++<5000){const s=X.sideToAct(),v=X.validMoves(s),m=v[Math.floor(rnd()*v.length)],r=X.performMove(m,s);if(!r.success)throw new Error('refused '+JSON.stringify(m));const c=X.checkInvariants();if(c.length)throw new Error(c[0])}ok(!!X.G.over,'ends '+g)}});
console.log(pass+' passed, '+fail+' failed');if(fail)process.exit(1);
