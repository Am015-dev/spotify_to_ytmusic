// ghost-test.js: the fog and ghosts box (switch gh) against content/x50.json, its rules one position at a time, and whole games of computer players.
// Run: node games-src/carc/ghost-test.js [games]  -> FAIL lines, then "N passed, M failed"; exit 1 on failure
const fs=require('fs'),vm=require('vm');const D=(process.env.RV_SRC||__dirname+'/game/src')+'/';
const src=['data.js','exp-data.js','geo.js','engine.js','engine-exp.js','engine-exp2.js','engine-exp3.js','ai.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n')+';globalThis.__X={get G(){return G},set G(v){G=v},newGame,setSeed,performMove,validMoves,aiMove,sideToAct,TT,TSEG,find,checkInvariants,rebuildCheck,UI,place,canPlace,legalPlacements,probe,units,featPoints,nbrCount,HALF2,HF0,halfPool,fixSave,fogTouch,ghLeft,figsIn,finalScores,tileSVG,buildGeo}';
const ctx={console,Math,JSON};vm.createContext(ctx);vm.runInContext(src,ctx);const X=ctx.__X;X.UI.sim=1;
let pass=0,fail=0;const ok=(c,n)=>{if(c)pass++;else{fail++;console.log('FAIL '+n)}},eq=(n,e,g)=>ok(JSON.stringify(e)===JSON.stringify(g),n+': expected '+JSON.stringify(e)+', got '+JSON.stringify(g));
const tst=(n,fn)=>{try{fn()}catch(e){ok(false,n+' threw '+e.stack.split('\n').slice(0,6).join(' | '))}};
const fresh=(ex,np,seed)=>{X.setSeed(seed||1);X.newGame({np:np||2,mode:'ai',ex:{gh:true,...ex}});return X.G};
const id=s=>{const i=X.TT.findIndex(t=>t.id===s);if(i<0)throw new Error('no tile '+s);return i};

const sane=n=>{eq(n+' invariants',[],X.checkInvariants());eq(n+' graph',[],X.rebuildCheck())};
// a bare map: tiles [id, r, x, y]; seat 0 has the tile t in hand
function board(tiles,t,np,ex){const G=fresh(ex,np,3);Object.assign(G,{tiles:{},order:[],frontier:{},sk:[],sl:[],par:[],fd:{},figs:[]});for(const [q,r,x,y] of tiles)X.place(id(q),r,x,y);G.total=G.stack.length+G.order.length+1;hand(t);return G}
const hand=(t,p)=>{Object.assign(X.G,{step:'place',cur:{p:p||0,t:id(t),bonus:false,k:null,bonusEarned:false,figPlaced:null,scored:[]}})};
const mv=(m,n)=>{const r=X.performMove(m);ok(r.success,(n||JSON.stringify(m))+' legal');return r};
const segAt=(k,f)=>{const T=X.G.tiles[k];return T.s0+X.TSEG[T.t].findIndex(f)};
const fig=(p,k,s,gh)=>{const f={p,k,s};if(gh)f.gh=gh;X.G.figs.push(f);X.G.pl[p].sup[k]--;return f};
const R=s=>s.ty==='R',C=s=>s.ty==='C',F=s=>s.ty==='F',M=s=>s.ty==='M';

tst('60 tiles, each as the record says',()=>{const rec=JSON.parse(fs.readFileSync(__dirname+'/content/x50.json','utf8')).cards,S='NESW',ours=X.TT.filter(d=>d.set==='gh'&&d.c);eq('count',rec.reduce((a,c)=>a+c.copies,0),ours.length);
  rec.forEach((c,i)=>{const d=ours[i];eq(c.key+' sides',c.edges,d.e.join(''));eq(c.key+' fog',c.mist.split('').sort().join(''),(d.fog||[]).map(s=>S[s]).sort().join(''));
    eq(c.key+' towns',c.towns.map(t=>t.split('+').sort().join('')).sort(),d.C.map(t=>t.e.map(s=>S[s]).sort().join('')).sort());eq(c.key+' banner',!!c.shield,d.C.some(t=>t.p));
    eq(c.key+' place',[c.feature==='graveyard',/^keep/.test(c.feature||'')],[!!d.yard,!!d.crag]);eq(c.key+' lanes',c.lanes.length,d.R.length);
    const fogH=h=>(d.fog||[]).includes(h>>1);eq(c.key+' field halves',[0,1,2,3,4,5,6,7].filter(h=>d.e[h>>1]!=='C'&&!fogH(h)).join(),d.F.flatMap(f=>f.h).sort().join());
    const g=X.buildGeo(id(d.id));ok(!g.err.length,c.key+' drawing '+g.err.join('; '));ok(!/NaN|undefined/.test(X.tileSVG(id(d.id))),c.key+' picture')})});
tst('set-up',()=>{const G=fresh({},4);eq('the start tile covers four squares',4,G.order.length);eq('60 with the 71 of the base box',131,G.stack.length+1);eq('five followers, two guards',[5,2],[G.pl[0].sup.f,G.pl[0].sup.grd]);eq('three guards wait',[3,3,3,3],G.gh.res);eq('15 ghosts',15,X.ghLeft());sane('start');
  X.newGame({np:2,mode:'ai',ex:{gh:true,river:true}});ok(!X.G.ex.gh&&X.G.pl[0].sup.f===7,'not with the river')});
tst('fog that grows sends a ghost to another player',()=>{const G=board([['GH_t08',0,0,0]],'GH_t19');fig(1,'f',segAt('0,0',C));fig(0,'f',segAt('0,0',F));   // fog on the north side
  mv({act:'place',x:0,y:-1,r:0});eq('a ghost for the other seat only',[['ghost',1]],X.validMoves().map(m=>[m.act,m.p]));mv(X.validMoves()[0]);eq('one ghost',1,X.G.figs[0].gh);eq('14 left',14,X.ghLeft());eq('then a follower','fig',X.G.step);mv({act:'skip'});sane('one ghost')});
tst('fog that is stopped sends a ghost to me; both together: theirs first',()=>{const G=board([['GH_t08',0,0,0],['GH_t39',0,1,-1]],'GH_t23');   // the new tile: fog north, east and south, town west
  fig(0,'f',segAt('0,0',F));fig(1,'f',segAt('0,0',C));const T=X.fogTouch(id('GH_t23'),0,0,-1);eq('grows and is stopped',{o:1,m:1},T);mv({act:'place',x:0,y:-1,r:0});eq('theirs first',[1],X.validMoves().map(m=>m.p));mv(X.validMoves()[0]);eq('then mine',[0],X.validMoves().map(m=>m.p));mv(X.validMoves()[0]);eq('fig','fig',X.G.step)});
tst('no fog touched, no ghost; no target, no question',()=>{board([['GH_t39',0,0,0]],'GH_t44');fig(0,'f',segAt('0,0',C));const q=X.legalPlacements(id('GH_t44'))[0];mv({act:'place',...q});ok(X.G.step!=='ghost','no fog');
  board([['GH_t08',0,0,0]],'GH_t19');fig(1,'grd',segAt('0,0',C));mv({act:'place',x:0,y:-1,r:0});ok(X.G.step!=='ghost','a guard takes no ghost')});
tst('the third ghost drives a follower off',()=>{const G=board([['GH_t08',0,0,0]],'GH_t19');fig(1,'f',segAt('0,0',C),2);mv({act:'place',x:0,y:-1,r:0});mv(X.validMoves()[0]);eq('gone',0,X.G.figs.length);eq('home',5,X.G.pl[1].sup.f);eq('all ghosts back',15,X.ghLeft());eq('no points',0,X.G.pl[1].score)});
tst('a scored follower loses 2 a ghost, a guard nothing, no total under 0',()=>{for(const [gh,start,want] of [[0,0,4],[1,0,2],[2,0,0],[2,1,1]]){const G=board([['GH_t39',0,0,0]],'GH_t03');fig(0,'f',segAt('0,0',C),gh);G.pl[0].score=G.pl[0].sc.extra=start;
    mv({act:'place',x:0,y:1,r:0});mv({act:'skip'});eq(gh+' ghosts on a town of 4 points',want,X.G.pl[0].score);eq('ghosts back',15,X.ghLeft())}});
tst('a total never falls below 0',()=>{const G=board([['GH_t05',0,0,0]],'GH_t01');fig(0,'f',segAt('0,0',R),2);G.pl[0].score=G.pl[0].sc.extra=1;mv({act:'place',x:0,y:1,r:0});if(X.G.step==='fig')mv({act:'skip'});eq('road of 2 points, two ghosts: 1 + 2 - 4 stops at 0',0,X.G.pl[0].score)});
const around=(c,fogs)=>{const L=[[-1,-1],[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0]];return L.map(([x,y],i)=>['ABX',0,x,y])};
tst('graveyard: the keeper brings a guard from the supply',()=>{const T=around().slice(0,7),G=board([['GH_t01',0,0,0],...T],'BA_Rr');fig(0,'grd',segAt('0,0',M));G.gh.res[0]=1;X.place(id('ABX'),0,-1,0);G.total+=1;G.cur.k='-1,0';G.cur.t=id('ABX');G.cur.ghq=[];
  vm.runInContext('G.stack.push(G.stack[0]);G.total++;scoreAfter()',ctx);eq('one more guard',3,X.G.pl[0].sup.grd);eq('supply',0,X.G.gh.res[0]);eq('no points',0,X.G.pl[0].score);eq('counted',3,X.G.figTotal[0].grd);vm.runInContext('ghGuard(0)',ctx);eq('none left, none given',3,X.G.pl[0].sup.grd)});
tst('old castle: 2 for each foggy tile of the nine; at the end 1 and 1 each around',()=>{const T=[['GH_t44',0,-1,-1],['GH_t42',0,0,-1]];const G=board([['GH_t51',0,0,0]],'BA_Rr');const s=segAt('0,0',M);fig(0,'f',s);
  for(const [x,y,t] of [[-1,-1,'GH_t23'],[1,-1,'GH_t07'],[1,1,'BA_Rr']])X.place(id(t),0,x,y);const F0=X.G.fd[X.find(s)];eq('end: castle 1 and two foggy tiles',3,X.featPoints(F0,false));eq('full: three foggy tiles',6,X.featPoints(F0,true))});
tst('final scoring: 1 a ghost, graveyards nothing',()=>{const G=board([['GH_t01',0,0,0]],'BA_Rr');fig(0,'f',segAt('0,0',M));fig(1,'f',segAt('0,0',F),2);G.pl[1].score=1;const {add}=X.finalScores();eq('graveyard',0,add[0].priory);eq('not below 0',-1,add[1].extra);G.pl[1].score=9;eq('two ghosts',-2,X.finalScores().add[1].extra)});
tst('fog parts fields',()=>{board([['GH_t08',0,0,0]],'GH_t39');const T=X.G.tiles['0,0'];eq('no field on the foggy side',[-1,-1],[0,1].map(h=>vm.runInContext('HALFSEG['+T.t+']['+h+']',ctx)));});
const N=+(process.argv[2]||5),sum={games:0,ghosts:0,off:0,guards:0,castles:0};
for(const [np,ex] of [[2,{}],[4,{abb:true}],[3,{ic:true,tb:true,ab:true,hf:true}],[3,{hi:true,cs:true,tw:true,sp:true,rb:true,ms:true}],[2,{wy:true,ph:true,ci:true,mg:true,pl:true,go:true,lb:true,sh:true}]])tst('whole games '+JSON.stringify(ex)+' '+np,()=>{
  for(let g=1;g<=N;g++){fresh(ex,np,g*77);for(const p of X.G.pl)p.lv=['normal','easy','normal','hard'][(p.i+g)%4];let n=0;while(!X.G.over&&n++<6000){const s=X.sideToAct(),m=X.aiMove(s),was=X.G.step==='ghost'?X.G.figs.length:0,r=X.performMove(m,s);if(!r.success)throw new Error(g+' '+X.G.step+' '+r.error);if(m.act==='ghost'){sum.ghosts++;if(X.G.figs.length<was)sum.off++}
      const v=X.checkInvariants();if(v.length)throw new Error('game '+g+' turn '+X.G.turn+' after '+JSON.stringify(m)+': '+v.slice(0,3).join('; '))}
    ok(!!X.G.over,'game '+g+' ends');sum.games++;sum.guards+=X.G.gh.res.reduce((a,b)=>a+3-b,0);sum.castles+=X.G.order.filter(k=>X.TT[X.G.tiles[k].t].crag).length}});
console.log(JSON.stringify(sum));console.log(pass+' passed, '+fail+' failed');if(fail)process.exit(1);
