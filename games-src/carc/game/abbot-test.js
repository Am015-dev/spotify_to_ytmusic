// abbot-test.js: gardens, the abbot and the drawn start player, against the published supplement sheet. node abbot-test.js [games]
const fs=require('fs'),vm=require('vm'),D=__dirname+'/src/';
const src=['data.js','exp-data.js','geo.js','engine.js','engine-exp.js','engine-exp2.js','engine-exp3.js','ai.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n')+';globalThis.__X={get G(){return G},set G(v){G=v},newGame,setSeed,performMove,validMoves,legalPlacements,figMoves,aiMove,sideToAct,checkInvariants,rebuildCheck,find,key,TT,TSEG,UI,buildGeo,abbotOut,finalScores,nbrCount,place}';
const ctx={console,Math,JSON};vm.createContext(ctx);vm.runInContext(src,ctx);const X=ctx.__X;X.UI.sim=1;
let bad=0,n=0;const ok=(c,t)=>{n++;if(!c){bad++;console.log('FAIL',t)}};
const id=s=>X.TT.findIndex(t=>t.id===s);
const game=(ex,o)=>{X.setSeed((o&&o.seed)||5);X.newGame(Object.assign({np:2,mode:'ai',ex:Object.assign({abb:true},ex)},o))};
const give=(p,t)=>{X.G.cur={p,t:id(t),bonus:false,k:null,bonusEarned:false,figPlaced:null,scored:[]};X.G.step='place'};
const drop=(x,y)=>{X.place(id('BA_L'),0,x,y);X.G.total++};   // a plain neighbour
// a garden tile on open ground: every neighbour is a field tile
function gardenAt(p){game();const L=X.legalPlacements;give(p,'BA_RFrG');const q=L(X.G.cur.t)[0];ok(q,'a place for the garden tile');X.G.total++;X.performMove({act:'place',x:q.x,y:q.y,r:q.r},p);return q}
{ok(X.TT.filter(t=>t.gar&&t.set==='base').reduce((a,t)=>a+t.c,0)===8,'8 garden tiles in the base box')}
{const q=gardenAt(0),T=X.G.tiles[X.key(q.x,q.y)],l=X.TSEG[T.t].findIndex(s=>s.ty==='G'),m=X.figMoves(0);
  ok(m.some(a=>a.k==='abb'&&a.l===l),'the abbot may stand on a garden');ok(!m.some(a=>a.l===l&&a.k!=='abb'),'nobody else may');ok(!m.some(a=>a.k==='abb'&&a.l!==l),'the abbot goes nowhere else on this tile');ok(!m.some(a=>a.act==='abb'),'no early return without an abbot on the map');
  ok(X.performMove({act:'fig',k:'abb',l},0).success,'place it');const r=X.G.figs.find(f=>f.k==='abb').s;ok(X.G.pl[0].sup.abb===0,'supply 0');
  // next own turn: take it back
  X.G.cur.p=0;const before=X.G.pl[0].score,want=X.nbrCount(q.x,q.y);X.G.step='fig';X.G.cur.k=X.key(q.x,q.y);ok(X.figMoves(0).some(a=>a.act==='abb'),'early return offered');
  const res=X.performMove({act:'abb'},0);ok(res.success,'early return');ok(X.G.pl[0].score===before+want,'early return pays '+want);ok(X.G.pl[0].sup.abb===1,'the abbot is home');ok(X.checkInvariants().filter(v=>!/^tiles/.test(v)).length===0,'invariants '+X.checkInvariants())}
{const q=gardenAt(0),T=X.G.tiles[X.key(q.x,q.y)],l=X.TSEG[T.t].findIndex(s=>s.ty==='G');X.performMove({act:'fig',k:'abb',l},0);const fs=X.finalScores();ok(fs.add[0].priory===X.nbrCount(q.x,q.y),'at the end 1 and 1 per neighbour')}
{game({abb:false});give(0,'BA_RFrG');const q=X.legalPlacements(X.G.cur.t)[0];X.performMove({act:'place',x:q.x,y:q.y,r:q.r},0);ok(!X.figMoves(0).some(a=>a.k==='abb'),'without the option there is no abbot');ok(!Object.values(X.G.fd).some(f=>f.ty==='G'),'and no garden feature');ok(X.G.pl[0].sup.abb===0,'none in the supply')}
{game();give(0,'BA_L');const q=X.legalPlacements(X.G.cur.t)[0];X.performMove({act:'place',x:q.x,y:q.y,r:q.r},0);const l=X.TSEG[id('BA_L')].findIndex(s=>s.ty==='M'),m=X.figMoves(0).filter(a=>a.l===l).map(a=>a.k).sort().join();ok(m==='abb,f','a priory takes a follower or the abbot, got '+m)}
{const c={};for(let s=1;s<=300;s++){game({}, {np:3,draw:1,seed:s*7919});c[X.G.cur.p]=(c[X.G.cur.p]||0)+1}ok([0,1,2].every(i=>c[i]>70&&c[i]<130),'start player drawn evenly '+JSON.stringify(c));game({},{np:3,first:2});ok(X.G.cur.p===2,'a set start player');game({},{np:3});ok(X.G.cur.p===0,'seat 1 without the draw')}
{for(let t=0;t<X.TT.length;t++)if(X.TT[t].gar){const g=X.buildGeo(t);const s=g.spots,l=X.TSEG[t].findIndex(q=>q.ty==='G');const near=Math.min(...s.filter((_,i)=>i!==l).map(p=>Math.hypot(p[0]-s[l][0],p[1]-s[l][1])));ok(near>=18,X.TT[t].id+' garden circle too near another: '+near.toFixed(0))}}
// whole games
const N=+process.argv[2]||60,st={g:0,stuck:0,inv:0,put:0,early:0,nine:0,pr:0,pts:0,win:{},len:0},t0=Date.now();
for(let g=0;g<N&&Date.now()-t0<55000;g++){const np=[2,3,5][g%3],all=g%2===1;game(all?{river:1,ic:1,tb:1}:{},{np,seed:900+g*31,draw:1,lv:Array(np).fill('normal')});let k=0;
  while(!X.G.over&&k++<1500){const s=X.sideToAct(),m=X.aiMove(s);if(!m||!X.performMove(m,s).success){st.stuck++;break}if(m.k==='abb')st.put++;if(m.act==='abb')st.early++;if(k%40===0&&(X.checkInvariants().length||X.rebuildCheck().length)){st.inv++;console.log(X.checkInvariants(),X.rebuildCheck())}}
  if(!X.G.over){st.stuck++;continue}if(X.checkInvariants().length)st.inv++;st.g++;st.len+=X.G.turn;st.pts+=X.G.pl.reduce((a,p)=>a+p.score,0)/np;st.pr+=X.G.pl.reduce((a,p)=>a+p.sc.priory+p.end.priory,0)/np;const f=X.G.first;for(const w of X.G.over.win){const seat=np+'p:'+((w-f+np)%np+1);st.win[seat]=(st.win[seat]||0)+1/X.G.over.win.length}}
console.log(n-bad+' passed, '+bad+' failed');console.log('games',st.g,'stuck',st.stuck,'broken',st.inv,'turns',(st.len/st.g).toFixed(0),'score',(st.pts/st.g).toFixed(0),'priory and garden points',(st.pr/st.g).toFixed(1),'abbots placed per game',(st.put/st.g).toFixed(1),'taken back early',(st.early/st.g).toFixed(1),'wins by turn order',JSON.stringify(Object.fromEntries(Object.entries(st.win).sort().map(([k,v])=>[k,+v.toFixed(1)]))),((Date.now()-t0)/1000).toFixed(0)+'s');
process.exit(bad||st.stuck||st.inv?1:0);
