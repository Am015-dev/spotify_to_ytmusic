// x17-test.js: the bridge box (switch ex.sp), part 1: the bridge of choice on a field tile.
// Run: node games-src/carc/x17-test.js  -> FAIL lines, then "N passed, M failed"; exit 1 on failure
const fs=require('fs'),vm=require('vm');const D=(process.env.RV_SRC||__dirname+'/game/src')+'/';
const src=['data.js','exp-data.js','geo.js','engine.js','engine-exp.js','engine-exp2.js','engine-exp3.js','ai.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n')+';globalThis.__X={get G(){return G},set G(v){G=v},newGame,setSeed,performMove,validMoves,checkInvariants,rebuildCheck,UI,sideToAct,find,figsIn,finalScores,place,TT,TSEG,SIDESEG,startTurn,figMoves,key,P,holes,finish,canBridge,BRV,isLegal,drawTurn,payKeeps,completeNow,endTurn,legalPlacements}';
function fresh(ex,np,seed){const ctx={console,Math,JSON};vm.createContext(ctx);vm.runInContext(src,ctx);const X=ctx.__X;X.setSeed(seed);X.UI.sim=1;X.newGame({np,mode:'ai',ex});return X}
function gen(seed){let t=seed>>>0;return ()=>{t=(t+0x6D2B79F5)>>>0;let r=Math.imul(t^t>>>15,t|1);r^=r+Math.imul(r^r>>>7,r|61);return ((r^r>>>14)>>>0)/4294967296}}
let pass=0,fail=0;const ok=(c,n)=>{if(c)pass++;else{fail++;console.log('FAIL '+n)}};
const eqT=(n,e,g)=>ok(JSON.stringify(e)===JSON.stringify(g),n+': expected '+JSON.stringify(e)+', got '+JSON.stringify(g));
const tst=(n,fn)=>{try{fn()}catch(e){ok(false,n+' threw '+e.stack.split('\n').slice(0,2).join(' '))}};
const id=(X,s)=>{const i=X.TT.findIndex(t=>t.id===s);if(i<0)throw new Error('no tile '+s);return i};
// a board with nothing on it (the same helpers as x11-test.js)
function clear(X){const G=X.G;G.tiles={};G.order=[];G.frontier={};G.sk=[];G.sl=[];G.par=[];G.fd={};G.figs=[];G.disc=[];
  G.total=G.stack.length+G.rstack.length+(G.lake!=null?1:0)+(G.wyr?G.wyr.aside.length:0);G.stats={placed:0,scored:{}};G.log=[]}
// put a tile on the board without a move (edges are NOT checked: see the note on bypass below)
const lay=(X,tid,r,x,y)=>{X.place(id(X,tid),r,x,y);X.G.total++};
// the tile k is the tile being decided in the fig step
const setCur=(X,tid,k)=>{X.G.cur={p:0,t:id(X,tid),bonus:false,k,bonusEarned:false,figPlaced:null,scored:[]};X.G.step='fig'};
const bridgeMoves=(X,k)=>X.validMoves(0).filter(m=>m.act==='bridge'&&(k==null||m.k===k));
// the bridge road of the tile at k: the last segment of its bridged kind
const brSeg=(X,k)=>{const T=X.G.tiles[k];return T.s0+X.TSEG[T.t].length-1};
const roadOf=(X,k,side)=>{const T=X.G.tiles[k];return T.s0+X.SIDESEG[T.t][(side-T.r+4)%4]};
// NOTE: a legal placement never puts a road against a field side (edges must match), so a bridge end with a road
// can only be set up with lay(), which skips the edge check. Those tests do not check invariants.

// ---- the switch and the supply ----
tst('sp: twelve tiles, eight of them with a bazaar',()=>{const X=fresh({sp:true},2,1);
  const sp=X.TT.filter(t=>t.set==='sp');const n=a=>a.reduce((q,t)=>q+t.c,0);eqT('sp tiles',12,n(sp));eqT('bazaar tiles',8,n(sp.filter(t=>t.baz)));});
tst('sp: bridge kinds exist for fields on both sides of an axis, none for river or abbey',()=>{const X=fresh({sp:true},2,1);
  const bk=X.TT.filter(t=>t.set==='brv');ok(bk.length>0,'some bridge kinds');ok(bk.every(t=>!t.V.length&&t.id!=='ABX'),'no river/abbey kind');
  ok(bk.every(t=>t.c===0),'not in any bag');const bt=X.TT[id(X,'BA_L')];ok(X.BRV[id(X,'BA_L')+'~0']!=null&&X.BRV[id(X,'BA_L')+'~1']!=null,'BA_L has both axes');});
tst('sp: no bridge kinds and no supply without the switch',()=>{const X=fresh({},2,1);ok(X.G.stack.every(t=>X.TT[t].set!=='brv'),'no bridge kinds in the bag');ok(X.G.pl.every(p=>p.brg===0),'no bridges');eqT('no total',undefined,X.G.brTotal);});
tst('sp: 3 bridges each with 4 players, 2 each with 5',()=>{const a=fresh({sp:true},4,1),b=fresh({sp:true},5,1);
  eqT('4 players',[3,3,3,3],a.G.pl.map(p=>p.brg));eqT('5 players',[2,2,2,2,2],b.G.pl.map(p=>p.brg));eqT('total 4',12,a.G.brTotal);eqT('total 5',10,b.G.brTotal);});
tst('sp: invariants hold at the start',()=>{const X=fresh({sp:true},3,2);eqT('invariants',[],X.checkInvariants());});

// ---- the bridge over a field between two road ends joins both roads into one ----
tst('bridge over a field between two road ends joins the roads, the tile counted',()=>{const X=fresh({sp:true},2,1);clear(X);
  lay(X,'BA_LR',0,0,-1);   // a road on its south side: faces the new tile
  lay(X,'BA_LR',2,0,1);    // a road on its north side
  lay(X,'BA_L',0,0,0);     // the field tile in the middle
  setCur(X,'BA_L','0,0');
  const r=X.performMove({act:'bridge',k:'0,0',a:0},0);ok(r.success,'bridge legal');
  const T=X.G.tiles['0,0'];ok(X.TT[T.t].br,'the tile is a bridged kind');
  const root=X.find(brSeg(X,'0,0'));eqT('the north road joins the bridge',root,X.find(roadOf(X,'0,-1',2)));
  eqT('the south road joins the bridge',root,X.find(roadOf(X,'0,1',0)));eqT('one road of three tiles',3,X.G.fd[root].tiles.length);
  eqT('brg used',2,X.P(0).brg);eqT('turn goes on: fig step',"fig",X.G.step);
  X.performMove({act:'skip'},0);eqT('the closed road is scored at the end of the turn',true,!!X.G.fd[root].done);});
// ---- over a town band: no cut of the town or the fields ----
tst('bridge over a town band: the town and the fields are not cut',()=>{const X=fresh({sp:true},2,1);clear(X);
  lay(X,'SP_CFc_b',0,0,0);setCur(X,'SP_CFc_b','0,0');
  const r=X.performMove({act:'bridge',k:'0,0',a:0},0);ok(r.success,'bridge over the band');
  const T=X.G.tiles['0,0'];eqT('kind is the bridged band',true,X.TT[T.t].br!=null);
  const tw=X.find(T.s0+0);eqT('town not joined to the bridge',1,X.G.fd[tw].tiles.length);eqT('town keeps two open edges',2,X.G.fd[tw].oe.length);
  const f1=X.find(T.s0+1),f2=X.find(T.s0+2);eqT('two fields, not joined to the bridge',true,f1!==X.find(brSeg(X,'0,0'))&&f2!==X.find(brSeg(X,'0,0')));
  eqT('fields still two',true,f1!==f2&&X.G.fd[f1].ty==='F'&&X.G.fd[f2].ty==='F');});
// ---- refused ----
tst('refused: a bridge end on a road of the tile itself',()=>{const X=fresh({sp:true},2,1);clear(X);lay(X,'BA_RFr',0,0,0);const a=X.TT[id(X,'BA_RFr')].e[0]==='R'?0:1;
  ok(!X.canBridge('0,0',a),'along its road: no');ok(X.canBridge('0,0',1-a),'across it, field to field: yes')});
tst('garden tiles take a bridge too, with and without abbots',()=>{for(const abb of [true,false]){const X=fresh({sp:true,abb},2,1);clear(X);lay(X,'BA_CG',0,0,0);setCur(X,'BA_CG','0,0');ok(X.performMove({act:'bridge',k:'0,0',a:1},0).success,'bridge, abbots '+abb);
  const l=X.figMoves(0).filter(m=>m.act==='fig'&&m.k==='f'&&X.TSEG[X.G.tiles['0,0'].t][m.l].ty==='R');eqT('a follower may stand on it, abbots '+abb,1,l.length);eqT('invariants',[],X.checkInvariants().filter(v=>!/open|closed/.test(v)));eqT('rebuild',[],X.rebuildCheck())}});
tst('refused: a bridge end on a town',()=>{const X=fresh({sp:true},2,1);clear(X);lay(X,'BA_Cc_1',2,0,-1);lay(X,'BA_L',0,0,0);
  ok(!X.canBridge(X.key(0,0),0),'a town at the north end refuses it');});
tst('refused: a bridge end on a neighbour field',()=>{const X=fresh({sp:true},2,1);clear(X);lay(X,'BA_L',0,0,-1);lay(X,'BA_L',0,0,0);
  ok(!X.canBridge(X.key(0,0),0),'a neighbour field refuses it');});
tst('refused: a tile with no field on the axis',()=>{const X=fresh({sp:true},2,1);clear(X);lay(X,'BA_LR',0,0,0);
  ok(!X.canBridge(X.key(0,0),0),'the road side is not field');});
// ---- one per tile; only the new tile or one touching it; once per turn ----
tst('one bridge per tile: after one, the tile takes no more',()=>{const X=fresh({sp:true},2,1);clear(X);lay(X,'BA_L',0,0,0);setCur(X,'BA_L','0,0');
  X.performMove({act:'bridge',k:'0,0',a:0},0);ok(!X.canBridge(X.key(0,0),0)&&!X.canBridge(X.key(0,0),1),'no second bridge on it');});
tst('only the new tile or a tile touching it: a far tile gets no bridge option',()=>{const X=fresh({sp:true},2,1);clear(X);
  lay(X,'BA_L',0,0,0);lay(X,'BA_L',0,1,0);lay(X,'BA_L',0,5,5);setCur(X,'BA_L','0,0');
  const ks=new Set(bridgeMoves(X).map(m=>m.k));ok(ks.has('0,0'),'the new tile');ok(ks.has('1,0'),'a tile touching it');ok(!ks.has('5,5'),'a far tile');});
tst('once per turn: no second bridge in the same turn',()=>{const X=fresh({sp:true},2,1);clear(X);lay(X,'BA_L',0,0,0);lay(X,'BA_L',0,1,0);setCur(X,'BA_L','0,0');
  X.performMove({act:'bridge',k:'0,0',a:0},0);ok(bridgeMoves(X).length===0,'no bridge moves left this turn');
  ok(!X.validMoves(0).some(m=>m.act==='bridge'),'none at all');});
// ---- a follower on the bridge road ----
tst('a follower can be placed on the bridge road',()=>{const X=fresh({sp:true},2,1);clear(X);lay(X,'BA_L',0,0,0);setCur(X,'BA_L','0,0');
  X.performMove({act:'bridge',k:'0,0',a:0},0);const n=X.TSEG[X.G.tiles['0,0'].t].length-1;
  const m=X.validMoves(0).find(q=>q.act==='fig'&&q.k==='f'&&q.l===n);ok(!!m,'a follower on the bridge road is offered');
  if(m){X.performMove(m,0);const f=X.G.figs.find(q=>q.k==='f');ok(!!f&&f.s===brSeg(X,'0,0'),'the follower stands on the bridge');}
  eqT('invariants',[],X.checkInvariants());});
// ---- keeps: a small town of two caps may become a keep ----
// seat p lays tile tid at x,y and puts nothing on it
const layMove=(X,p,tid,x,y,r)=>{X.G.cur={p,t:id(X,tid),bonus:false,k:null,bonusEarned:false,figPlaced:null,scored:[]};X.G.step='place';X.G.total++;const a=X.performMove({act:'place',x,y,r},p);if(!a.success)throw new Error(a.error);if(X.G.step==='fig'&&X.G.cur.p===p)X.performMove({act:'skip'},p)};
const put=(X,p,k,x,y,l)=>{const T=X.G.tiles[X.key(x,y)];X.G.figs.push({p,k,s:T.s0+l});X.G.pl[p].sup[k]--};
// a cap whose town looks south at (0,0); the closing cap goes to (0,1)
const hamlet=(ex,np)=>{const X=fresh(Object.assign({sp:true},ex||{}),np||2,1);clear(X);lay(X,'BA_C',2,0,0);return X};
tst('keeps in hand: 3 with four players, 2 with five',()=>{eqT('4',3,fresh({sp:true},4,1).P(0).kee);eqT('5',2,fresh({sp:true},5,1).P(0).kee)});
tst('keep, no: the town scores 4 as always',()=>{const X=hamlet();put(X,0,'f',0,0,0);layMove(X,1,'BA_C',0,1,0);eqT('its winner is asked',['keep',0],[X.G.step,X.sideToAct()]);eqT('two answers',[1,0],X.validMoves().map(m=>m.yes));X.performMove({act:'keep',yes:0},0);eqT('points',[4,0],X.G.pl.map(p=>p.score));eqT('home',7,X.P(0).sup.f);eqT('no keep used',3,X.P(0).kee)});
tst('keep, yes: no points, the follower moves in, others go home',()=>{const X=hamlet({ic:true,kr:true});put(X,0,'big',0,0,0);put(X,1,'f',0,0,0);layMove(X,1,'BA_C',0,1,0);X.performMove({act:'keep',yes:1},0);eqT('points',[0,0],X.G.pl.map(p=>p.score));eqT('one keep less, champion held, rival home',[2,0,7],[X.P(0).kee,X.P(0).sup.big,X.P(1).sup.f]);
  const K=X.G.keeps[0];eqT('six squares of a town lying north to south','-1,0 -1,1 0,0 0,1 1,0 1,1',K.area.slice().sort().join(' '));eqT('no crown for a keep',null,X.G.kr.crown);eqT('invariants',[],X.checkInvariants());eqT('next seat',0,X.G.cur.p)});
tst('six squares of a town lying west to east',()=>{const X=fresh({sp:true},2,1);clear(X);lay(X,'BA_C',1,0,0);put(X,0,'f',0,0,0);layMove(X,1,'BA_C',1,0,3);X.performMove({act:'keep',yes:1},0);eqT('area','0,-1 0,0 0,1 1,-1 1,0 1,1',X.G.keeps[0].area.slice().sort().join(' '))});
tst('two tied winners are asked in turn; both no: both score',()=>{const X=hamlet();put(X,0,'f',0,0,0);put(X,1,'f',0,0,0);layMove(X,1,'BA_C',0,1,0);eqT('the mover first',1,X.sideToAct());X.performMove({act:'keep',yes:0},1);eqT('then the other',0,X.sideToAct());X.performMove({act:'keep',yes:0},0);eqT('both 4',[4,4],X.G.pl.map(p=>p.score))});
tst('no question without a keep in hand, for a corner town, or for an empty one',()=>{let X=hamlet();put(X,0,'f',0,0,0);X.P(0).kee=0;X.G.keepTotal-=3;layMove(X,1,'BA_C',0,1,0);eqT('none left: scored',4,X.P(0).score);
  X=hamlet();layMove(X,1,'BA_C',0,1,0);ok(X.G.step!=='keep'&&X.G.keeps.length===0,'nobody there: no question');
  X=fresh({sp:true},2,1);clear(X);lay(X,'BA_Cc_1',2,0,0);lay(X,'BA_C',3,1,0);put(X,0,'f',0,0,0);layMove(X,1,'BA_C',0,1,0);ok(X.G.keeps.length===0&&X.G.step!=='keep'&&X.P(0).score===6,'three tiles: scored 6, got '+X.P(0).score)});
tst('an unpaid keep earns nothing; its follower is home at the end',()=>{const X=hamlet();put(X,0,'f',0,0,0);layMove(X,1,'BA_C',0,1,0);X.performMove({act:'keep',yes:1},0);X.G.stack=[];X.finish();eqT('0 points',0,X.P(0).score);eqT('home',7,X.P(0).sup.f)});

tst('a keep through real moves: built, then a road beside it is finished two turns later',()=>{const X=hamlet({},2);put(X,0,'f',0,0,0);layMove(X,1,'BA_C',0,1,0);X.performMove({act:'keep',yes:1},0);
  lay(X,'BA_LR',3,1,0);const T=X.G.tiles['1,0'],road=T.s0+X.TSEG[T.t].findIndex(q=>q.ty==='R');X.G.figs.push({p:1,k:'f',s:road});X.P(1).sup.f--;layMove(X,1,'BA_LR',2,0,1);
  eqT('the road pays 2 to its owner and 2 to the keep',[2,2],X.G.pl.map(p=>p.score));eqT('both home',[7,7],X.G.pl.map(p=>p.sup.f));eqT('invariants (the helper swaps the tile in hand)',[],X.checkInvariants().filter(v=>!/^tiles/.test(v)))});
// ---- bridge while placing (bridgePlacements): the tile fails only at a road against a field, one bridge cures it ----
// tile helpers: a base tile (not a river, abbey or bridge kind) matching a predicate on its sides at rotation 0
const baseTiles=X=>X.TT.map((d,t)=>t).filter(t=>{const d=X.TT[t];return !d.V.length&&d.id!=='ABX'&&d.set!=='brv'&&!d.br});
const pickT=(X,pred,what)=>{const t=baseTiles(X).find(t=>pred(X.TT[t].e));if(t==null)throw new Error('no tile for '+what);return t};
// the placements of tile t at k (bridged or not), from the move list of the placing side
const placesAt=(X,x,y,withB)=>X.validMoves(0).filter(m=>m.act==='place'&&m.x===x&&m.y===y&&(withB?!!m.b:!m.b));
// a neighbour at (0,-1) and the new tile at (0,0): the neighbour is the only placed tile
tst('bridge while placing: my road runs into a neighbour field: refused without, legal with a bridge there',()=>{const X=fresh({sp:true},2,1);clear(X);
  const nT=pickT(X,e=>e[0]==='F'&&e[2]==='F','field-field neighbour');
  const mT=pickT(X,e=>e.includes('R')&&!e.includes('F'),'road tile with no field');
  lay(X,X.TT[nT].id,0,0,-1);X.G.cur={p:0,t:mT,bonus:false,k:null,bonusEarned:false,figPlaced:null,scored:[]};X.G.step='place';
  eqT('no plain placement at 0,0',0,placesAt(X,0,0,false).length);
  const bm=placesAt(X,0,0,true);ok(bm.length>0,'a bridged placement is offered');
  ok(bm.some(m=>m.b[0]==='0,-1'&&m.b[1]===0),'the bridge is on the neighbour, north-south');
  ok(X.isLegal({act:'place',x:0,y:0,r:bm[0].r,b:['0,-1',0]},0)||bm.every(m=>X.isLegal(m,0)),'legal with the bridge');
  const m=bm.find(q=>q.b[0]==='0,-1'&&q.b[1]===0);const r=X.performMove(m,0);ok(r.success,'the move is performed');
  ok(!!X.TT[X.G.tiles['0,-1'].t].br,'the neighbour now has the bridge kind');eqT('one bridge used',2,X.P(0).brg);
  eqT('the new tile is placed',true,!!X.G.tiles['0,0']);eqT('my road joins the bridge road',X.find(brSeg(X,'0,-1')),X.find(roadOf(X,'0,0',0)));});
tst('bridge while placing: a neighbour road runs into my field: legal with a bridge on my tile',()=>{const X=fresh({sp:true},2,1);clear(X);
  const nT=pickT(X,e=>e[2]==='R','neighbour with a road on its south');
  const mT=pickT(X,e=>e[0]==='F'&&e[2]==='F'&&!e.includes('R'),'field-field tile with no road');
  lay(X,X.TT[nT].id,0,0,-1);X.G.cur={p:0,t:mT,bonus:false,k:null,bonusEarned:false,figPlaced:null,scored:[]};X.G.step='place';
  eqT('no plain placement',0,placesAt(X,0,0,false).length);
  const bm=placesAt(X,0,0,true).filter(m=>m.b[0]==='0,0'&&m.b[1]===0);ok(bm.length>0,'a bridge on my tile, north-south');
  if(bm.length){ok(X.performMove(bm[0],0).success,'performed');ok(!!X.TT[X.G.tiles['0,0'].t].br,'my tile has the bridge kind');eqT('bridge used',2,X.P(0).brg)}});
tst('bridge while placing: not when the far end would hit a town',()=>{const X=fresh({sp:true},2,1);clear(X);
  const nT=pickT(X,e=>e[2]==='R','neighbour with a road on its south');
  const mT=pickT(X,e=>e[0]==='F'&&e[2]==='F'&&!e.includes('R'),'field-field tile with no road');
  const tw=pickT(X,e=>e[0]==='C','town tile with a town on its north');
  lay(X,X.TT[nT].id,0,0,-1);lay(X,X.TT[tw].id,0,0,1);X.G.cur={p:0,t:mT,bonus:false,k:null,bonusEarned:false,figPlaced:null,scored:[]};X.G.step='place';
  eqT('no bridged placement at 0,0',0,placesAt(X,0,0,true).length);});
tst('bridge while placing: not with 0 bridges',()=>{const X=fresh({sp:true},2,1);clear(X);
  const nT=pickT(X,e=>e[2]==='R','neighbour with a road on its south');
  const mT=pickT(X,e=>e[0]==='F'&&e[2]==='F'&&!e.includes('R'),'field-field tile with no road');
  lay(X,X.TT[nT].id,0,0,-1);X.G.cur={p:0,t:mT,bonus:false,k:null,bonusEarned:false,figPlaced:null,scored:[]};X.G.step='place';X.P(0).brg=0;
  eqT('no bridged placement',0,placesAt(X,0,0,true).length);});
tst('bridge while placing: a tile that fits only with a bridge is not set aside',()=>{const X=fresh({sp:true},2,1);clear(X);
  const nT=pickT(X,e=>e[2]==='R','neighbour with a road on its south');
  const mT=pickT(X,e=>e[0]==='F'&&e[2]==='F'&&!e.includes('R'),'field-field tile with no road');
  lay(X,X.TT[nT].id,0,0,-1);X.G.stack=[mT];X.G.rstack=[];X.G.lake=null;X.G.disc=[];X.G.step='draw';
  X.drawTurn(0,false);eqT('the tile is drawn',mT,X.G.cur.t);eqT('not discarded',[],X.G.disc);});
tst('bridge while placing: a tile with no legal placement at all is still set aside',()=>{const X=fresh({sp:true},2,1);clear(X);
  const nT=pickT(X,e=>e[2]==='F','neighbour with a field on its south');
  const mT=pickT(X,e=>e.every(s=>s==='C'),'town-only tile');
  lay(X,X.TT[nT].id,0,0,-1);X.G.stack=[mT];X.G.rstack=[];X.G.lake=null;X.G.disc=[];X.G.step='draw';
  X.drawTurn(0,false);eqT('discarded',[mT],X.G.disc);});
// ---- keeps pay out (payKeeps, called at the end of the turn): a keep of an earlier turn earns from a finished feature beside it ----
const AREA=['0,0','0,1','-1,0','-1,1','1,0','1,1'],KS=['0,0','0,1'];
// a clean board with turn 5, a current turn of seat 0 that finished the given features, and the keeps given
const kst=(fin,keeps)=>{const X=fresh({sp:true},2,1);clear(X);X.G.par=[];for(let i=0;i<12;i++)X.G.par.push(i);X.G.turn=5;
  X.G.cur={p:0,t:null,bonus:false,k:null,bonusEarned:false,figPlaced:null,scored:[],fin:fin||[]};X.G.keeps=keeps||[];return X};
const KEEP=(o)=>Object.assign({r:0,p:0,k:'f',ks:KS,area:AREA,born:4,paid:0},o);
tst('keep pays the points of a road through its squares finished in a later turn, a rival owning the road',()=>{
  const X=kst([{r:7,pts:5,keys:['1,1','2,1']}],[KEEP({})]);X.P(0).sup.f=6;X.payKeeps();
  eqT('owner paid 5',5,X.P(0).score);eqT('town points',5,X.P(0).sc.town);eqT('paid once',1,X.G.keeps[0].paid);eqT('follower home',7,X.P(0).sup.f);});
tst('keep pays also when nobody stands on the road',()=>{const X=kst([{r:7,pts:5,keys:['1,1']}],[KEEP({})]);X.payKeeps();eqT('5',5,X.P(0).score)});
tst('no pay for a keep built in this turn',()=>{const X=kst([{r:7,pts:5,keys:['1,1']}],[KEEP({born:5})]);X.payKeeps();eqT('0',0,X.P(0).score);eqT('unpaid',0,X.G.keeps[0].paid)});
tst('no pay for a feature that touches none of the six squares',()=>{const X=kst([{r:7,pts:5,keys:['5,5','5,6']}],[KEEP({})]);X.payKeeps();eqT('0',0,X.P(0).score)});
tst('a priory pays only when its own square is in the area',()=>{let X=kst([{r:7,pts:4,keys:['9,9']}],[KEEP({})]);X.payKeeps();eqT('outside: 0',0,X.P(0).score);
  X=kst([{r:7,pts:4,keys:['1,1']}],[KEEP({})]);X.payKeeps();eqT('inside: 4',4,X.P(0).score)});
tst('two features touching the keep at once: the higher one pays',()=>{const X=kst([{r:7,pts:3,keys:['1,1']},{r:8,pts:5,keys:['0,1']}],[KEEP({})]);X.payKeeps();eqT('5',5,X.P(0).score)});
tst('a keep beside a keep: both paid from one road',()=>{const K2=KEEP({r:1,k:'big',ks:['5,5','5,6'],area:['0,0','0,1','5,5','5,6']});
  const X=kst([{r:7,pts:5,keys:['1,1','2,1']}],[KEEP({}),K2]);X.payKeeps();eqT('both 5',10,X.P(0).score);eqT('both paid',[1,1],X.G.keeps.map(K=>K.paid))});
tst('a paid keep never pays again',()=>{const X=kst([{r:7,pts:5,keys:['1,1']}],[KEEP({})]);X.payKeeps();X.payKeeps();eqT('still 5',5,X.P(0).score)});
tst('unpaid at the end: 0 points and the follower goes home',()=>{const X=kst([],[KEEP({})]);X.P(0).sup.f=6;X.finish();eqT('0 points',0,X.P(0).score);eqT('home',7,X.P(0).sup.f)});
// the fields: a field with two finished towns, one of them a keep
const fieldKst=(figs)=>{const X=kst([],[]);X.G.fd[8]={ty:'F',ct:[9,10],tiles:[],oe:[]};X.G.fd[9]={ty:'C',done:1,keep:1,tiles:['0,0'],oe:[]};X.G.fd[10]={ty:'C',done:1,tiles:['0,1'],oe:[]};
  X.G.figs=figs;return X};
tst('a farmer beside one keep and one town: 7, with the hog 9',()=>{let X=fieldKst([{p:0,k:'f',s:8}]);eqT('farmer',7,X.finalScores().add[0].field);
  X=fieldKst([{p:0,k:'f',s:8},{p:0,k:'pig',s:8}]);eqT('farmer + hog',9,X.finalScores().add[0].field)});
tst('a granary beside one keep and one town: 9',()=>{const X=fieldKst([{p:0,k:'brn',s:8}]);eqT('granary',9,X.finalScores().add[0].field)});
tst('a tavern road pays its higher value to a keep beside it',()=>{const X=kst([],[]);X.G.fd[7]={ty:'R',tiles:['1,1','2,1','3,1'],inn:1,oe:[],done:0};X.G.figs=[];X.G.par[7]=7;
  X.G.par[7]=7;X.completeNow(7);eqT('2 per tile: 6',[6],X.G.cur.fin.map(e=>e.pts));eqT('its squares',['1,1','2,1','3,1'],X.G.cur.fin[0].keys)});
tst('a basilica town pays its higher value to a keep beside it',()=>{const X=kst([],[]);X.G.fd[9]={ty:'C',tiles:['1,1','2,1'],cat:1,pen:0,oe:[],done:0};X.G.figs=[];X.G.par[9]=9;
  X.completeNow(9);eqT('3 per tile: 6',[6],X.G.cur.fin.map(e=>e.pts))});
// ---- whole random games ----
const SETS=[{sp:true},{sp:true,ic:true,tb:true,wy:true,tw:true,kr:true,ab:true}];
let gi=0,nbp=0;for(const ex of SETS)for(const np of [2,4,5]){if(gi++>=6)break;
  tst(`random game ${gi} ${JSON.stringify(Object.keys(ex))} ${np} players`,()=>{const X=fresh(ex,np,100+gi);const rnd=gen(7+gi);let steps=0,bad=null,nb=0;
    while(!X.G.over&&steps<6000){const s=X.sideToAct();const ms=X.validMoves(s);if(!ms.length){bad='no move';break}
      const m=ms[Math.floor(rnd()*ms.length)];if(m.act==='bridge')nb++;if(m.act==='place'&&m.b)nbp++;const r=X.performMove(m,s);if(!r.success){bad='move refused '+JSON.stringify(m);break}
      const v=X.checkInvariants();if(v.length){bad='after move '+steps+': '+v.join('; ');break}steps++}
    ok(!bad,'random game: '+bad);ok(!!X.G.over,'game ends (steps '+steps+')');eqT('rebuild clean',[],X.rebuildCheck());});
}
tst('random games: bridged placements are picked',()=>{ok(nbp>0,'bridged placements chosen in the random games: '+nbp)});
// ---- the bazaar auction (switch ex.sp): start, bidding, sharing out the tiles, laying them ----
// the placer ends his turn with a bazaar tile drawn from the stack: the auction starts (the stack holds tiles)
// the tile the game drew for the seat is put back on the stack top, so the count of tiles stays right
const takeHand=(X)=>{if(X.G.cur&&X.G.cur.t!=null){X.G.stack.unshift(X.G.cur.t);X.G.cur.t=null}};
const startAuction=(X,by)=>{takeHand(X);X.G.bazDue={p:by};X.G.cur={p:by,t:null,bonus:false,k:null,bonusEarned:false,figPlaced:null,scored:[]};X.G.step='place';X.endTurn()};
// the queue turns, one tile each, until the queue is empty and the normal turn of the next seat begins; returns the seats in order
const layAll=(X)=>{const seen=[];let turn=-1,guard=0;
  while(X.G.bazQ&&(X.G.bazQ.length||(X.G.cur&&X.G.cur.auct&&X.G.step))&&guard++<50){
    const c=X.G.cur;if(c.auct&&X.G.turn!==turn){turn=X.G.turn;seen.push(c.p)}
    const s=X.sideToAct(),ms=X.validMoves(s);const m=ms.find(q=>q.act==='place')||ms.find(q=>q.act==='skip')||ms[0];X.performMove(m,s)}
  return seen};
tst('bazaar: starts after the placer; the picker is the next seat; any tile at 0 to 6',()=>{const X=fresh({sp:true},3,1);startAuction(X,0);
  eqT('step',"baz",X.G.step);eqT('picker seat 1',1,X.sideToAct());eqT('tiles up',3,X.G.baz.tiles.length);
  eqT('21 picks: 3 tiles at 0 to 6',21,X.validMoves().length);ok(X.validMoves().every(m=>m.act==='pick'),'only picks');
  ok(X.isLegal({act:'pick',i:2,b:99},1),'any whole price up to 99');ok(!X.isLegal({act:'pick',i:0,b:100},1),'not 100');
  eqT('invariants',[],X.checkInvariants());});
tst('bazaar: seat 1 picks for 2, seat 2 passes, seat 0 bids 3, seat 1 takes: seat 1 -3, seat 0 +3, seat 1 has the tile',()=>{const X=fresh({sp:true},3,1);startAuction(X,0);
  ok(X.performMove({act:'pick',i:0,b:2},1).success,'pick');eqT('seat 2 asked first',2,X.sideToAct());
  ok(X.performMove({act:'nobid'},2).success,'seat 2 passes');eqT('then seat 0',0,X.sideToAct());
  ok(X.performMove({act:'bid',b:3},0).success,'seat 0 bids 3');eqT('then the picker decides',1,X.sideToAct());
  eqT('take or sell',['sell','take'],X.validMoves().map(m=>m.act).sort());
  ok(X.performMove({act:'take'},1).success,'seat 1 takes');
  eqT('points',[3,-3,0],X.G.pl.map(p=>p.score));eqT('seat 1 owns it',true,X.G.baz.own[1]!=null);eqT('seat 2 picks next',2,X.sideToAct());
  eqT('invariants',[],X.checkInvariants());});
tst('bazaar: seat 2 picks for 2, only seat 0 may bid: 3, seat 2 sells: seat 2 +3, seat 0 -3; the last tile is free for seat 2',()=>{const X=fresh({sp:true},3,1);startAuction(X,0);
  X.performMove({act:'pick',i:0,b:2},1);X.performMove({act:'nobid'},2);X.performMove({act:'bid',b:3},0);X.performMove({act:'take'},1);
  ok(X.performMove({act:'pick',i:0,b:2},2).success,'seat 2 picks');eqT('only seat 0 asked',0,X.sideToAct());
  eqT('bids above 2 only',[3,4,5,6,7,'nobid'],X.validMoves().map(m=>m.act==='bid'?m.b:m.act));
  ok(X.performMove({act:'bid',b:3},0).success,'seat 0 bids 3');ok(X.performMove({act:'sell'},2).success,'seat 2 sells');
  eqT('points',[0,-3,3],X.G.pl.map(p=>p.score));eqT('seat 2 gets the last tile free: laying begins with seat 1',1,X.G.cur.p);
  eqT('invariants',[],X.checkInvariants());});
tst('bazaar: laying order 1, 2, 0; then seat 1 has the normal turn',()=>{const X=fresh({sp:true},3,1);startAuction(X,0);
  X.performMove({act:'pick',i:0,b:2},1);X.performMove({act:'nobid'},2);X.performMove({act:'bid',b:3},0);X.performMove({act:'take'},1);
  X.performMove({act:'pick',i:0,b:2},2);X.performMove({act:'bid',b:3},0);X.performMove({act:'sell'},2);
  eqT('the first queued turn starts at once: seat 1',[1,[2,0]],[X.G.cur.p,X.G.bazQ.map(q=>q.p)]);eqT('no auction left',null,X.G.baz);
  const seen=layAll(X);eqT('laying order',[1,2,0],seen);eqT('then seat 1 has the normal turn',1,X.G.cur.p);eqT('a normal turn',undefined,X.G.cur.auct);
  eqT('invariants',[],X.checkInvariants());});
tst('bazaar: an unbid pick costs the picker his bid and pays nobody',()=>{const X=fresh({sp:true},3,1);startAuction(X,0);
  X.performMove({act:'pick',i:1,b:2},1);X.performMove({act:'nobid'},2);X.performMove({act:'nobid'},0);
  eqT('seat 1 pays his bid to nobody',[0,-2,0],X.G.pl.map(p=>p.score));eqT('owned',true,X.G.baz.own[1]!=null);eqT('invariants',[],X.checkInvariants());});
tst('bazaar: too few tiles left: no auction',()=>{const X=fresh({sp:true},3,1);takeHand(X);X.G.stack=X.G.stack.slice(0,2);X.G.total=X.G.stack.length+X.G.order.length+X.G.disc.length;
  X.G.bazDue={p:0};X.G.cur={p:0,t:null,bonus:false,k:null,bonusEarned:false,figPlaced:null,scored:[]};X.G.step='place';X.endTurn();
  ok(X.G.step!=='baz'&&!X.G.baz,'no auction');eqT('seat 1 plays on',1,X.G.cur.p);});
tst('bazaar: a bazaar tile drawn from the stack sets bazDue; an auctioned tile does not',()=>{const X=fresh({sp:true},2,1);
  const bz=X.TT.findIndex((d,t)=>d.baz&&X.legalPlacements(t).length>0);ok(bz>=0,'a bazaar tile with a place');
  takeHand(X);X.G.cur={p:0,t:bz,bonus:false,k:null,bonusEarned:false,auct:undefined,figPlaced:null,scored:[]};X.G.step='place';X.G.stack=X.G.stack.filter(t=>t!==bz);X.G.total=X.G.stack.length+X.G.rstack.length+1;
  ok(X.performMove(X.validMoves(0).find(m=>m.act==='place'),0).success,'laid');while(X.G.step==='fig')X.performMove({act:'skip'},0);
  eqT('drawn tile starts the auction at its placer',['baz',0],[X.G.step,X.G.baz&&X.G.baz.by]);
  const X2=fresh({sp:true},2,1);const bz2=X2.TT.findIndex((d,t)=>d.baz&&X2.legalPlacements(t).length>0);
  X2.G.cur={p:0,t:bz2,bonus:false,k:null,bonusEarned:false,auct:1,figPlaced:null,scored:[]};X2.G.step='place';
  X2.performMove(X2.validMoves(0).find(m=>m.act==='place'),0);while(X2.G.step==='fig')X2.performMove({act:'skip'},0);
  eqT('auctioned tile: no new auction',[null,null],[X2.G.bazDue,X2.G.baz]);});
tst('bazaar: none without the switch',()=>{const X=fresh({},3,1);eqT('no bazaar state',undefined,X.G.baz);eqT('no queue',undefined,X.G.bazQ);});
// ---- bazaar without bidding (rules.nobid): each seat in turn takes one tile, no money moves ----
tst('nobid: picks in turn order, only price 0, the last seat gets the last tile, no score change',()=>{const X=fresh({sp:true},3,1);X.G.rules={nobid:true};startAuction(X,0);
  const before=X.G.pl.map(p=>p.score);eqT('picker seat 1',1,X.sideToAct());
  eqT('only pick at 0',true,X.validMoves().every(m=>m.act==='pick'&&m.b===0));eqT('3 tiles, 3 moves',3,X.validMoves().length);
  eqT('price 1 refused',false,X.isLegal({act:'pick',i:0,b:1},1));
  ok(X.performMove({act:'pick',i:0,b:0},1).success,'seat 1 takes a tile');eqT('seat 1 owns one',true,X.G.baz.own[1]!=null);eqT('seat 2 next',2,X.sideToAct());
  ok(X.performMove({act:'pick',i:0,b:0},2).success,'seat 2 takes a tile');eqT('seat 0 gets the last tile',true,X.G.bazQ.some(q=>q.p===0&&q.t!=null));
  eqT('no auction left',null,X.G.baz);eqT('scores unchanged',before,X.G.pl.map(p=>p.score));eqT('invariants',[],X.checkInvariants());});
tst('nobid: laying order 1, 2, 0 after the picks',()=>{const X=fresh({sp:true},3,1);X.G.rules={nobid:true};startAuction(X,0);
  X.performMove({act:'pick',i:0,b:0},1);X.performMove({act:'pick',i:0,b:0},2);
  const seen=layAll(X);eqT('laying order',[1,2,0],seen);eqT('invariants',[],X.checkInvariants());});
tst('nobid: a pick at a price is refused, a pick at 0 is accepted',()=>{const X=fresh({sp:true},3,1);X.G.rules={nobid:true};startAuction(X,0);
  eqT('refused',false,X.performMove({act:'pick',i:0,b:3},1).success);eqT('accepted',true,X.performMove({act:'pick',i:0,b:0},1).success);});
tst('nobid: one random whole game with pick at 0 only, invariants hold, the game ends',()=>{const X=fresh({sp:true},3,777);X.G.rules={nobid:true};const rnd=gen(77);let steps=0,bad=null,picks=0;
  while(!X.G.over&&steps<8000){const s=X.sideToAct();const ms=X.validMoves(s);if(!ms.length){bad='no move in '+X.G.step;break}
    const m=ms[Math.floor(rnd()*ms.length)];if(m.act==='pick'){picks++;if(m.b!==0){bad='price '+m.b;break}}
    const r=X.performMove(m,s);if(!r.success){bad='refused '+JSON.stringify(m);break}
    const v=X.checkInvariants();if(v.length){bad='after move '+steps+': '+v.join('; ');break}steps++}
  ok(!bad,'random game: '+bad);ok(!!X.G.over,'game ends (steps '+steps+')');ok(picks>0,'some picks');});
// whole random games (invariants after every move; the game ends)
const BSETS=[[{sp:true},2],[{sp:true},3],[{sp:true},4],[{sp:true},5],[{sp:true,ic:true,tb:true,wy:true,tw:true,kr:true,ab:true},3],[{sp:true,ic:true,tb:true,wy:true,tw:true,kr:true,ab:true},5]];
BSETS.forEach(([ex,np],i)=>tst(`bazaar random game ${i+1}: ${np} players, ${Object.keys(ex).length} switches`,()=>{const X=fresh(ex,np,300+i);const rnd=gen(40+i);let steps=0,bad=null,picks=0;
  while(!X.G.over&&steps<8000){const s=X.sideToAct();const ms=X.validMoves(s);if(!ms.length){bad='no move in '+X.G.step;break}
    const m=ms[Math.floor(rnd()*ms.length)];if(m.act==='pick')picks++;const r=X.performMove(m,s);if(!r.success){bad='refused '+JSON.stringify(m);break}
    const v=X.checkInvariants();if(v.length){bad='after move '+steps+': '+v.join('; ');break}steps++}
  ok(!bad,'random game: '+bad);ok(!!X.G.over,'game ends (steps '+steps+')');ok(picks>=0,'picks '+picks)}));
console.log(`${pass} passed, ${fail} failed`);process.exit(fail?1:0);
