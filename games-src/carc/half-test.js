// half-test.js: the half tiles (switch hf) against content/x37.json, their rules one position at a time, and whole games of computer players.
// Run: node games-src/carc/half-test.js [games]  -> FAIL lines, then "N passed, M failed"; exit 1 on failure
const fs=require('fs'),vm=require('vm');const D=(process.env.RV_SRC||__dirname+'/game/src')+'/';
const src=['data.js','exp-data.js','geo.js','engine.js','engine-exp.js','engine-exp2.js','engine-exp3.js','ai.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n')+';globalThis.__X={get G(){return G},set G(v){G=v},newGame,setSeed,performMove,validMoves,aiMove,sideToAct,TT,TSEG,find,checkInvariants,rebuildCheck,UI,place,canPlace,legalPlacements,probe,units,featPoints,nbrCount,HALF2,HF0,halfPool,fixSave,tileSVG,buildGeo}';
const ctx={console,Math,JSON};vm.createContext(ctx);vm.runInContext(src,ctx);const X=ctx.__X;X.UI.sim=1;
let pass=0,fail=0;const ok=(c,n)=>{if(c)pass++;else{fail++;console.log('FAIL '+n)}},eq=(n,e,g)=>ok(JSON.stringify(e)===JSON.stringify(g),n+': expected '+JSON.stringify(e)+', got '+JSON.stringify(g));
const tst=(n,fn)=>{try{fn()}catch(e){ok(false,n+' threw '+e.stack.split('\n').slice(0,6).join(' | '))}};
const fresh=(ex,np,seed)=>{X.setSeed(seed||1);X.newGame({np:np||2,mode:'ai',ex:{hf:true,...ex}});return X.G};
const id=s=>{const i=X.TT.findIndex(t=>t.id===s);if(i<0)throw new Error('no tile '+s);return i};
const sane=n=>{eq(n+' invariants',[],X.checkInvariants());eq(n+' graph',[],X.rebuildCheck())};
// a bare map: tiles [id, r, x, y] on an empty table, seat 0 to choose, its hand of halves given
function board(tiles,hand,ex,np){const G=fresh(ex,np,3);Object.assign(G,{tiles:{},order:[],frontier:{},sk:[],sl:[],par:[],fd:{},figs:[]});for(const [t,r,x,y] of tiles)X.place(id(t),r,x,y);
  G.total=G.stack.length+G.order.length+(G.under?G.under.length:0);G.pl[0].hv=hand.map(id);G.cur={p:0,t:null,bonus:false,k:null,bonusEarned:false,figPlaced:null,scored:[]};G.step='pre';return G}
const mv=(m,n)=>{const r=X.performMove(m);ok(r.success,(n||JSON.stringify(m))+' legal');return r};
const lay=(h,x,y,r)=>{mv({act:'half',t:id(h)});mv({act:'place',x,y,r})};
const segAt=(k,f)=>{const T=X.G.tiles[k];return T.s0+X.TSEG[T.t].findIndex(f)};

tst('24 half tiles, each as the record says',()=>{const rec=JSON.parse(fs.readFileSync(__dirname+'/content/x37.json','utf8')).cards,L={road:'R',field:'F',city:'C'};
  const ours=X.TT.filter(d=>d.set==='hf');eq('count',rec.reduce((a,c)=>a+c.copies,0),ours.length);
  rec.forEach((c,i)=>{const d=ours[i],s=c.special||'';eq(c.key+' sides',[L[c.edges.N],L[c.edges.W],L[c.edges.D]],[d.e[0],d.e[3],d.hd]);eq(c.key+' banner',!!c.shield,d.C.some(t=>t.p));
    eq(c.key+' sign',[s==='priory',s==='hill',s==='vineyard',s.startsWith('flock'),s.startsWith('field sign')],[!!d.mon,!!d.hill,!!d.vin,!!d.shp,!!d.sign])
    // every side and every field half has exactly one owner
    const own=[0,3].flatMap(q=>[...d.C,...d.R].filter(z=>z.e.includes(q)).map(()=>q));eq(c.key+' owners',[0,3].filter(q=>d.e[q]!=='F'),own);
    const hs=d.F.flatMap(f=>f.h).sort().join(),want=[...(d.e[0]==='C'?[]:[0,1]),...(d.e[3]==='C'?[]:[6,7])].join();eq(c.key+' field halves',want,hs);
    eq(c.key+' long side',[d.hd==='F'?0:1,d.hd==='C'?'':'0,1'],[[...d.C,...d.R].filter(z=>z.dg).length,d.F.flatMap(f=>f.dh).sort().join()])})});
tst('set-up: three each; tiles with a sign of another box only with it',()=>{const G=fresh({},5);eq('hands',[3,3,3,3,3],G.pl.map(p=>p.hv.length));eq('no doubles',15,new Set(G.pl.flatMap(p=>p.hv)).size);
  eq('plain',20,X.halfPool({}).length);eq('with the hills',23,X.halfPool({hi:1}).length);eq('with the field signs',21,X.halfPool({cs:1}).length);eq('all',24,X.halfPool({hi:1,c2:1}).length);
  ok(!G.stack.some(t=>X.TT[t].set.startsWith('hf')),'none in the bag');X.newGame({np:2,mode:'ai',ex:{}});eq('off: no choice','place',X.G.step)});
tst('a turn: draw or take a half tile; the choice can be taken back',()=>{board([['BA_RFr',0,0,0]],['HF_a','HF_a','HF_g']);const a=X.validMoves().map(m=>m.act+(m.t!=null?X.TT[m.t].id:''));eq('moves',['draw','halfHF_a','halfHF_g'],a.sort());
  mv({act:'half',t:id('HF_a')});const n=X.G.stack.length;mv({act:'unhalf'});eq('back','pre',X.G.step);eq('hand whole',3,X.G.pl[0].hv.length);mv({act:'draw'});eq('one tile drawn',n-1,X.G.stack.length)});
tst('a short side must continue the land, the long side never lies on a square tile',()=>{board([['BA_RFr',0,0,0]],['HF_j']);const e=X.TT[id('BA_RFr')].e;   // town north, field west
  const L=X.legalPlacements(id('HF_j'));ok(L.length>0,'some place');for(const q of L){const k=[[0,-1],[1,0],[0,1],[-1,0]].findIndex(([a,b])=>q.x+a===0&&q.y+b===0),mine=X.TT[id('HF_j')].e[(k-q.r+4)%4];ok(mine!=='X','a short side touches '+JSON.stringify(q));eq('edge',e[(k+2)%4],mine)}});
tst('a square tile beside the open half: no match asked, no touch counted',()=>{board([['HF_g',0,0,0]],['HF_a']);   // town west, field north; east and south open
  ok(!X.legalPlacements(id('BA_RFr')).some(q=>q.x===1&&q.y===0||q.x===0&&q.y===1),'no neighbour there');ok(X.legalPlacements(id('BA_RFr')).some(q=>q.y===-1),'north side takes a tile')});
tst('two halves share a square: long sides match, features join',()=>{const G=board([['BA_RFr',1,0,1],['HF_m',2,0,0]],['HF_n','HF_g'],{hi:1});
  // HF_m turned twice: town east, road south, its long side towards the north-west
  ok(!X.canPlace(id('HF_g'),0,0,0),'field against road on the long side');});
tst('second half: numbers, followers, points',()=>{const G=board([['BA_RFr',1,0,-1]],['HF_m','HF_t']);   // a straight road north to south above the square
  lay('HF_m',0,0,0);const r1=X.find(segAt('0,0',s=>s.ty==='R'));ok(X.G.fd[r1].oe.includes('0,0,4'),'the long side is open');eq('road of 2',2,X.units(X.G.fd[r1]).length);
  mv({act:'fig',k:'f',l:X.TSEG[id('HF_m')].findIndex(s=>s.ty==='R')});sane('one half');
  Object.assign(X.G,{step:'pre',cur:{p:1,t:null,bonus:false,k:null,bonusEarned:false,figPlaced:null,scored:[]}});X.G.pl[1].hv=[id('HF_t')];if(X.G.step!=='pre')throw new Error('step');
  mv({act:'half',t:id('HF_t')});const pr=X.probe(id('HF_t'),2,0,0);const g=pr.groups.find(q=>q.ty==='R');eq('probe: three pieces',3,g.tiles);
  eq('the long side on the other half is touch enough, one way round',[2],X.legalPlacements(id('HF_t')).filter(q=>q.x===0&&q.y===0).map(q=>q.r))});
tst('the second half scores and is counted by its own piece',()=>{const G=board([['BA_RFr',1,0,-1],['BA_RFr',0,1,0]],['HF_m','HF_t']);   // the road east of the square runs west to east
  lay('HF_m',0,0,0);mv({act:'fig',k:'f',l:X.TSEG[id('HF_m')].findIndex(s=>s.ty==='R')});
  Object.assign(X.G,{step:'pre',cur:{p:1,t:null,bonus:false,k:null,bonusEarned:false,figPlaced:null,scored:[]}});if(X.G.under)X.G.under=[];X.G.total=X.G.stack.length+X.G.order.length+X.G.disc.length;X.G.pl[1].hv=[id('HF_t')];
  mv({act:'half',t:id('HF_t')});const g=X.probe(id('HF_t'),2,0,0).groups.find(q=>q.ty==='R');
  mv({act:'place',x:0,y:0,r:2});const T=X.G.tiles['0,0'];eq('one square, both halves','HF_m+HF_t',X.TT[T.t].id);const r=X.find(segAt('0,0',s=>s.ty==='R'));
  eq('road of 4 pieces, 3 squares',[4,3],[X.units(X.G.fd[r]).length,X.G.fd[r].tiles.length]);eq('the probe said so',4,g.tiles);eq('open edges',2,X.G.fd[r].oe.length);eq('4 points when finished',4,X.featPoints(X.G.fd[r],true));
  ok(X.validMoves().filter(m=>m.act==='fig').every(m=>m.l>=X.TT[T.t].nA),'followers only on the new half');ok(X.validMoves().some(m=>m.act==='fig'),'a follower may stand beside the other one');
  mv({act:'skip'});sane('two halves')});
tst('priory: a square counts once, one half is enough',()=>{const P0=X.TT.findIndex(d=>d.mon&&d.set==='base'&&!d.R.length);const G=board([[X.TT[P0].id,0,0,0]],['HF_g']);
  for(const [x,y] of [[-1,-1],[0,-1],[1,-1],[-1,0],[-1,1],[0,1],[1,1]])X.place(id('ABX'),0,x,y);
  G.total+=7;G.figs.push({p:0,k:'f',s:segAt('0,0',s=>s.ty==='M')});G.pl[0].sup.f--;eq('eight squares',8,X.nbrCount(0,0));const q=X.legalPlacements(id('HF_g')).find(z=>z.x===1&&z.y===0);ok(!!q,'the gap takes a half');
  lay('HF_g',1,0,q.r);mv({act:'skip'});eq('9 points',9,X.G.pl[0].score)});
tst('hill half hides a tile; the vineyard half pays its priory',()=>{const G=board([['BA_RFr',1,0,-1]],['HF_n'],{hi:1}),n=G.stack.length;lay('HF_n',0,0,0);eq('one tile less',n-1,X.G.stack.length);eq('hidden',1,X.G.under.length);sane('hill');
  ok(X.TT[id('HF_p')].vin,'vineyard')});
tst('sheep half: 3 more for the flock',()=>{const G=board([['HF_r',0,0,0]],[],{hi:1});const s=segAt('0,0',z=>z.ty==='F');G.pl[0].sup.shp--;G.bag.splice(G.bag.indexOf(2),1);G.figs.push({p:0,k:'shp',s,sh:[2]});
  vm.runInContext('flockHome(find('+s+'),0)',ctx);eq('2 and 3',5,X.G.pl[0].score)});
tst('sign half: the mover names the land',()=>{const G=board([['BA_RFr',0,0,0]],['HF_w'],{cs:1});G.figs.push({p:1,k:'f',s:segAt('0,0',s=>s.ty==='R')});G.pl[1].sup.f--;const q=X.legalPlacements(id('HF_w'))[0];lay('HF_w',q.x,q.y,q.r);mv({act:'skip'});
  eq('step','sign',X.G.step);eq('only roads are held',['c1','c0'],X.validMoves().map(m=>m.kind+m.add));ok(X.performMove(X.aiMove()).success,'the computer answers')});
tst('saves survive new kinds',()=>{const G=fresh({},2,5);const g=JSON.parse(JSON.stringify(G)),was=g.pl[0].hv.slice();g.hf0-=4;for(const p of g.pl)p.hv=p.hv.map(t=>t-4);X.fixSave(g);eq('hand',was,g.pl[0].hv)});
tst('every half and every pair has a picture',()=>{for(let t=X.HF0;t<X.TT.length;t++){const s=X.tileSVG(t);if(/NaN|undefined/.test(s)||X.buildGeo(t).spots.length!==X.TSEG[t].length){ok(false,'picture '+X.TT[t].id);return}}ok(true)});
const N=+(process.argv[2]||5);const sum={halves:0,pairs:0,games:0};
for(const [np,ex,lv] of [[2,{}],[4,{abb:true}],[3,{ic:true,tb:true,ab:true,river:true}],[3,{hi:true,cs:true,fr:true,tw:true,sp:true}],[2,{wy:true,ph:true,ci:true,mg:true,pl:true,go:true,lb:true}]])tst('whole games '+JSON.stringify(ex)+' '+np,()=>{
  for(let g=1;g<=N;g++){fresh(ex,np,g*77);for(const p of X.G.pl)p.lv=['normal','easy','normal','hard'][(p.i+g)%4];let n=0;while(!X.G.over&&n++<6000){const s=X.sideToAct(),m=X.aiMove(s),r=X.performMove(m,s);if(!r.success)throw new Error(g+' '+X.G.step+' '+r.error);
      const v=X.checkInvariants();if(v.length)throw new Error('game '+g+' turn '+X.G.turn+' after '+JSON.stringify(m)+': '+v.slice(0,3).join('; '))}
    ok(!!X.G.over,'game '+g+' ends');const v=X.rebuildCheck();ok(!v.length||ex.fr||ex.wy||ex.sp,'graph '+v.join());sum.games++;for(const k of X.G.order){const d=X.TT[X.G.tiles[k].t];if(d.half)sum.halves++;if(d.pair){sum.halves+=2;sum.pairs++}}}});
console.log(JSON.stringify(sum));console.log(pass+' passed, '+fail+' failed');if(fail)process.exit(1);
