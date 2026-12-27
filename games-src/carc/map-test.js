// map-test.js: the country map (switch mp) against content/x45.json, its rules one position at a time, and whole games of computer players.
// Run: node games-src/carc/map-test.js [games]  -> FAIL lines, then "N passed, M failed"; exit 1 on failure
const fs=require('fs'),vm=require('vm');const D=(process.env.RV_SRC||__dirname+'/game/src')+'/';
const src=['data.js','exp-data.js','geo.js','engine.js','engine-exp.js','engine-exp2.js','ai.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n')+';globalThis.__X={get G(){return G},set G(v){G=v},newGame,setSeed,performMove,validMoves,aiMove,sideToAct,TT,TSEG,find,checkInvariants,rebuildCheck,UI,place,canPlace,legalPlacements,probe,units,featPoints,nbrCount,HALF2,HF0,halfPool,fixSave,MAPA,onMap,townOn,nbrFull,figsIn,finalScores,tileSVG,buildGeo}';
const ctx={console,Math,JSON};vm.createContext(ctx);vm.runInContext(src,ctx);const X=ctx.__X;X.UI.sim=1;
let pass=0,fail=0;const ok=(c,n)=>{if(c)pass++;else{fail++;console.log('FAIL '+n)}},eq=(n,e,g)=>ok(JSON.stringify(e)===JSON.stringify(g),n+': expected '+JSON.stringify(e)+', got '+JSON.stringify(g));
const tst=(n,fn)=>{try{fn()}catch(e){ok(false,n+' threw '+e.stack.split('\n').slice(0,6).join(' | '))}};
const fresh=(ex,np,seed)=>{X.setSeed(seed||1);X.newGame({np:np||2,mode:'ai',ex:{mp:true,...ex}});return X.G};
const id=s=>{const i=X.TT.findIndex(t=>t.id===s);if(i<0)throw new Error('no tile '+s);return i};

const sane=n=>{eq(n+' invariants',[],X.checkInvariants());eq(n+' graph',[],X.rebuildCheck())};

const mv=(m,n)=>{const r=X.performMove(m);ok(r.success,(n||JSON.stringify(m))+' legal');return r};
const segAt=(k,f)=>{const T=X.G.tiles[k];return T.s0+X.TSEG[T.t].findIndex(f)};
const R=s=>s.ty==='R',C=s=>s.ty==='C',M=s=>s.ty==='M';
// an empty sheet: towns and links only, then the given tiles [id, r, x, y]; seat 0 has the tile t in hand
function sheet(tiles,t){const G=fresh({},2,3);Object.assign(G,{tiles:{},order:[],frontier:{},sk:[],sl:[],par:[],fd:{},figs:[]});for(const [q,x,y] of X.MAPA.town)X.place(id(q),0,x,y);for(const [q,x,y,r] of X.MAPA.link)X.place(id(q),r,x,y);
  for(const [q,r,x,y] of tiles)X.place(id(q),r,x,y);G.total=G.stack.length+G.order.length+1;hand(t);return G}
const hand=t=>Object.assign(X.G,{step:'place',cur:{p:0,t:id(t),bonus:false,k:null,bonusEarned:false,figPlaced:null,scored:[]}});
const fig=(s,k)=>{X.G.figs.push({p:0,k:'f',s});X.G.pl[0].sup.f--};
tst('the sheet is the printed one',()=>{const rec=JSON.parse(fs.readFileSync(__dirname+'/content/x45.json','utf8')).boards.find(b=>b.key==='x45_map_a');eq('squares',rec.grid,X.MAPA.grid);eq('157 squares',rec.squares,rec.grid.join('').replace(/\./g,'').length);
  const S='NESW',D=[[0,1],[-1,0],[0,-1],[1,0]];eq('towns on the C squares',rec.grid.flatMap((r,y)=>[...r].flatMap((c,x)=>c==='C'?[x+','+y]:[])).sort(),X.MAPA.town.map(t=>t[1]+','+t[2]).sort());
  eq('town sides and banners',rec.towns.map(t=>[t.at.join(),t.sides,t.shields]),X.MAPA.town.map(([q,x,y])=>{const d=X.TT[id(q)];return [x+','+y,d.e.map((e,i)=>e==='C'?S[i]:'').join(''),d.C[0].p||0]}));
  eq('links',rec.links.map(l=>[l.square.join(),l.side,l.kind,l.shields]).sort(),X.MAPA.link.map(([q,x,y,r])=>{const d=X.TT[id(q)],[dx,dy]=[[0,-1],[1,0],[0,1],[-1,0]][r];return [(x+dx)+','+(y+dy),S[(r+2)%4],d.C.length?'town':'road',(d.C[0]||d.R[0]).p]}).sort());
  for(const [,x,y,r] of X.MAPA.link){const [dx,dy]=[[0,-1],[1,0],[0,1],[-1,0]][r];ok(X.onMap(x+dx,y+dy)&&!X.onMap(x,y),'link at '+x+','+y+' stands outside a square')}
  for(const d of X.TT.filter(d=>d.set==='mp'))ok(!/NaN|undefined/.test(X.tileSVG(id(d.id)))&&!X.buildGeo(id(d.id)).err.length,'picture '+d.id)});
tst('set-up',()=>{const G=fresh({},2);eq('nine followers',9,G.pl[0].sup.f);const on=G.order.filter(k=>!['mp'].includes(X.TT[G.tiles[k].t].set));eq('three start villages',['4,15','6,9','7,2'],on.sort());ok(on.some(k=>X.TT[G.tiles[k].t].start),'the start tile is one of them');sane('start');eq('one tile in hand, 68 left','place,68',G.step+','+(G.stack.length+0));
  X.newGame({np:2,mode:'ai',ex:{mp:true,river:true}});ok(!X.G.ex.mp&&X.G.pl[0].sup.f===7,'not with the river')});
tst('only on squares; a printed town opens once a tile touches it',()=>{sheet([['BA_RRRR',0,7,2]],'BA_RFr');for(let k=0;k<3;k++)for(const q of X.legalPlacements(id('BA_RFr')))ok(X.onMap(q.x,q.y),'on the sheet');ok(!X.townOn('4,3'),'the town at 4,3 waits');
  ok(!X.legalPlacements(id('BA_RFr')).some(q=>Math.abs(q.x-4)+Math.abs(q.y-3)===1),'nobody builds there yet');const T=X.TT.findIndex(d=>d.set==='base'&&d.e.join('')==='CFFF'&&!d.C[0].p);ok(T>=0,'a town edge tile');X.place(T,2,4,2);ok(X.townOn('4,3'),'joined');
  ok(X.legalPlacements(T).some(q=>q.x===5&&q.y===3),'now the other side is open');});
tst('a double town is joined as one',()=>{const T=X.TT.findIndex(d=>d.set==='base'&&d.e.join('')==='CFFF'&&!d.C[0].p);sheet([],'BA_RFr');X.place(T,2,1,7);ok(X.townOn('1,8')&&X.townOn('1,9'),'both halves')});
tst('links must match, plain borders take anything and close it',()=>{sheet([['BA_RFr',1,4,1]],'BA_RFr');   // a road north to south at 4,1; above it the square 4,0 with the road over the border
  const L=X.legalPlacements(id('BA_RFr')).filter(q=>q.x===4&&q.y===0);ok(L.length&&L.every(q=>q.r%2===1),'only with the road to the north');fig(segAt('4,1',R));mv({act:'place',x:4,y:0,r:1});const r=X.find(segAt('4,1',R));eq('three pieces with the link, two banners',[3,2],[X.units(X.G.fd[r]).length,X.G.fd[r].pen]);
  eq('open to the south only',1,X.G.fd[r].oe.length);eq('unfinished: 3 and 2',5,X.featPoints(X.G.fd[r],false));eq('finished: 3 and 4',7,X.featPoints(X.G.fd[r],true));mv({act:'skip'});sane('link')});
tst('a road that runs over a plain border is finished there',()=>{const G=sheet([['BA_RFr',0,4,0]],'BA_RFr');G.tiles;const r=X.find(segAt('4,0',R));eq('one open side (west)',['4,0,3'],X.G.fd[r].oe)});
tst('a priory at the border needs only the squares there are',()=>{const P0=X.TT.findIndex(d=>d.mon&&d.set==='base'&&!d.R.length);sheet([[X.TT[P0].id,0,3,0]],'BA_Rr');eq('six squares with its own',4,X.nbrFull(3,0));for(const [x,y] of [[4,0],[3,1]])X.place(id('ABX'),0,x,y);X.G.total+=2;fig(segAt('3,0',M));
  const F=X.G.fd[X.find(segAt('3,0',M))];eq('unfinished 3',3,X.featPoints(F,false));X.G.cur.k='4,1';X.place(id('ABX'),0,4,1);X.G.cur.t=id('ABX');X.G.total++;vm.runInContext('scoreAfter()',ctx);eq('4 points for four squares',4,X.G.pl[0].score)});
const N=+(process.argv[2]||5);let games=0;
for(const [np,ex] of [[2,{}],[4,{abb:true}],[2,{ic:true,tb:true}],[3,{ic:true,tb:true,ab:true,hf:true,hi:true}],[3,{sp:true,tw:true,fr:true,tu:true,be:true,sl:true}],[2,{wy:true,ph:true,ci:true,mg:true,pl:true,go:true,lb:true,sh:true}]])tst('whole games '+JSON.stringify(ex)+' '+np,()=>{
  for(let g=1;g<=N;g++){fresh(ex,np,g*77);for(const p of X.G.pl)p.lv=['normal','easy','normal','hard'][(p.i+g)%4];let n=0;while(!X.G.over&&n++<6000){const s=X.sideToAct(),m=X.aiMove(s),r=X.performMove(m,s);if(!r.success)throw new Error(g+' '+X.G.step+' '+r.error);
      const v=X.checkInvariants();if(v.length)throw new Error('game '+g+' turn '+X.G.turn+' after '+JSON.stringify(m)+': '+v.slice(0,3).join('; '))}
    ok(!!X.G.over,'game '+g+' ends');ok(X.G.order.every(k=>X.onMap(...k.split(',').map(Number))||X.TT[X.G.tiles[k].t].stub),'all on the sheet');games++}});
console.log(games+' games');console.log(pass+' passed, '+fail+' failed');if(fail)process.exit(1);
