// together-test.js: the game together against the fog (switch co, levels 1 to 6) against content/x50.json, its rules one position at a time, and whole games of computer players.
// Run: node games-src/carc/together-test.js [games] [level]  -> FAIL lines, wins per level, then "N passed, M failed"; exit 1 on failure
const fs=require('fs'),vm=require('vm');const D=(process.env.RV_SRC||__dirname+'/game/src')+'/';
const src=['data.js','exp-data.js','geo.js','engine.js','engine-exp.js','engine-exp2.js','engine-exp3.js','ai.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n')+';globalThis.__X={get G(){return G},set G(v){G=v},newGame,setSeed,performMove,validMoves,aiMove,sideToAct,TT,TSEG,find,checkInvariants,rebuildCheck,UI,place,legalPlacements,COLV,coSum,coLeft,coBank,figsIn,tileSVG,buildGeo,featPoints}';
const ctx={console,Math,JSON};vm.createContext(ctx);vm.runInContext(src,ctx);const X=ctx.__X;X.UI.sim=1;
let pass=0,fail=0;const ok=(c,n)=>{if(c)pass++;else{fail++;console.log('FAIL '+n)}},eq=(n,e,g)=>ok(JSON.stringify(e)===JSON.stringify(g),n+': expected '+JSON.stringify(e)+', got '+JSON.stringify(g));
const tst=(n,fn)=>{try{fn()}catch(e){ok(false,n+' threw '+e.stack.split('\n').slice(0,6).join(' | '))}};
const fresh=(co,np,seed,lv)=>{X.setSeed(seed||1);X.newGame({np,seats:Array(np).fill('ai'),lv:Array(np).fill(lv||'normal'),ex:{co,river:true,ic:true}});return X.G};
const id=n=>{const i=X.TT.findIndex(t=>t.id==='GH_'+n);if(i<0)throw new Error('no tile '+n);return i};
const sane=n=>{eq(n+' invariants',[],X.checkInvariants());eq(n+' graph',[],X.rebuildCheck())};
const mv=(m,n)=>{const r=X.performMove(m);ok(r.success,(n||JSON.stringify(m))+' legal: '+(r.error||''));return r};
const hand=n=>Object.assign(X.G,{step:'place',cur:{p:0,t:id(n),bonus:false,k:null,scored:[]}});
// the start tile and some tiles [name, r, x, y]; seat 0 has a tile in hand
function table(lv,tiles,t,np){const G=fresh(lv,np||3,3);for(const [q,r,x,y] of tiles)X.place(id(q),r,x,y);G.total=G.stack.length+G.order.length+1;hand(t);return G}
const seg=(k,ty)=>{const T=X.G.tiles[k];return T.s0+X.TSEG[T.t].findIndex(s=>s.ty===ty)},fig=(p,s,hd)=>{X.G.figs.push({p,k:'f',s,...(hd?{hd}:{})});X.G.pl[p].sup.f--};
const lay=(x,y,r)=>mv({act:'place',x,y,r}),skip=()=>{if(X.G.step==='fig')mv({act:'skip'})};
const rec=JSON.parse(fs.readFileSync(__dirname+'/content/x50.json','utf8'));
tst('printed pieces',()=>{for(const c of rec.cards){const d=X.TT[id('t'+c.key.slice(-2))];eq(c.key+' ghosts',c.ghosts,d.gs||0);ok(!!c.ghosts===!!c.mist,c.key+' ghosts only in fog');
    const pic=X.tileSVG(id('t'+c.key.slice(-2)));eq(c.key+' ghosts drawn',c.ghosts,(pic.match(/#e8f4fa/g)||[]).length)}
  eq('start ghosts',[1,2],[X.TT[id('00')].gs,X.TT[id('11')].gs]);for(const l of rec.together.levels)eq('level '+l.level,[l.ghosts,l.points],[X.COLV[l.level].g,X.COLV[l.level].t])});
tst('set-up',()=>{let G=fresh(1,3);eq('level 1: 50 tiles, no graveyard or castle',[50,0],[G.stack.length+1,G.stack.filter(t=>X.TT[t].mon).length]);eq('five each',5,G.pl[1].sup.f);eq('three ghosts, twelve left',[3,12],[X.coSum(),X.coLeft()]);ok(!G.ex.ic,'no other box');
  G=fresh(2,4);eq('level 2: 60 tiles',60,G.stack.length+1);G=fresh(3,3);eq('three piles of 20',[19,20,20],[G.co.pile,...G.co.out]);G=fresh(3,2);eq('two people: four colours of three',[4,3,2],[G.pl.length,G.pl[3].sup.f,G.co.n]);G=fresh(6,1);eq('alone: four colours of three',[4,3,1],[G.pl.length,G.pl[3].sup.f,G.co.n]);sane('start')});
tst('ghosts come, one fewer when the bank goes on, none when it is closed',()=>{table(1,[],'t19');lay(2,1,1);   // fog on E and W after a quarter turn: goes on the fog on the east side of the start tile
  eq('3 printed, one fewer',2,X.G.co.on['2,1']);skip();hand('t44');eq('no fog, no ghosts',5,X.coSum());
  table(1,[],'t11');X.G.co.on['1,1']=0;X.G.co.on={'0,0':3};lay(-1,0,0);eq('the bank is closed, its ghosts leave',[0,undefined],[X.coSum(),X.G.co.on['-1,0']])});
tst('too few ghosts lose the game',()=>{table(1,[],'t08');X.G.co.on={'0,0':14};const m=X.legalPlacements(id('t08')).find(q=>{const k=[q.x,q.y];return q.y===-1});ok(m,'a place away from the fog');lay(m.x,m.y,m.r);ok(X.G.over&&!X.G.over.win.length&&X.G.over.why==='ghosts','lost')});
tst('points for each colour, or three ghosts away',()=>{for(const cut of [0,1]){const G=table(1,[['t28',2,1,-1]],'t28');   // the town of the start tile's north-east corner
    const C=seg('1,-1','C');fig(0,C);fig(1,C);const L=X.legalPlacements(id('t28')).filter(q=>q.x===2);const m=L[0];if(!m){ok(false,'a place');return}
    G.fd[X.find(C)].oe=[];G.cur.k='1,-1';G.cur.q=[['feat',X.find(C)]];G.co.on={'0,0':3};const n=G.fd[X.find(C)].tiles.length,p=X.featPoints(G.fd[X.find(C)],true);eq('two for each tile',2*n,p);
    vm.runInContext('coRun()',ctx);eq('asked','cocut',X.G.step);if(cut){mv({act:'cocut',k:'0,0'});eq('no points, no ghosts',[0,0],[X.G.co.sc,X.coSum()])}else{mv({act:'cocut',pts:1});eq('for two colours',[2*p,3],[X.G.co.sc,X.coSum()])}eq('followers home',[5,5],[X.G.pl[0].sup.f,X.G.pl[1].sup.f])}});
tst('a graveyard closes with four tiles, a follower is buried',()=>{const G=table(2,[['t44',0,2,0],['t03',0,2,-1]],'t44');void G;   // only the queue is tested: any graveyard with four neighbours
  const y='2,-1';G.co.on[y]=2;fig(1,seg('2,0','C'),1);for(const [x,z] of [[1,-1],[3,-1],[2,-2]])X.place(X.TT.findIndex(d=>d.back),0,x,z);G.total+=3;G.cur.k='2,0';G.cur.q=[['bury'],['ghosts']];vm.runInContext('coRun()',ctx);eq('asked','cobury',X.G.step);mv({act:'cobury',s:seg('2,0','C'),p:1});
  eq('rests there, ghosts and hound gone',[1,undefined,0],[X.G.co.bur[y],X.G.co.on[y],X.G.figs.length])});
tst('an open graveyard gets one more ghost',()=>{const G=table(2,[['t44',0,2,0],['t03',0,2,-1]],'t19');lay(2,1,3);eq('yard',1,X.G.co.on['2,-1'])});
tst('haunted: ghosts round a new graveyard, a tile face down each turn, closed by eight',()=>{const G=table(5,[['t44',0,2,0]],'t03');const n0=G.stack.length,p0=G.co.pile;lay(2,-1,0);skip();eq('asked','codead',X.G.step);const m=X.validMoves().find(q=>q.k==='3,-2');ok(m,'any of the eight squares');mv(m);eq('one tile less, next player',[n0-2,p0-2,1],[X.G.stack.length,X.G.co.pile,X.G.cur.p]);eq('face down','CO_X',X.TT[X.G.tiles['3,-2'].t].id);
  ok(!X.legalPlacements(id('t44')).some(q=>q.x===4&&q.y===-2),'nobody builds against it alone')});
tst('hounds: the target, two tiles, the next pile, one point a ghost',()=>{const G=table(3,[],'t44');fig(0,seg('0,0','R'));fig(1,seg('1,1','R'));G.co.sc=14;G.co.on={'0,0':4,'1,1':4,'1,0':1};G.co.pile=5;G.cur.k='0,0';G.cur.q=[['pay',0,2],['reach']];vm.runInContext('coRun()',ctx);eq('asked','cohound',X.G.step);eq('piles joined',25,X.G.co.pile);
  mv({act:'cohound',s:seg('1,1','R'),p:1});mv({act:'codog',k:'0,0'});eq('a second tile',"codog",X.G.step);ok(!X.validMoves().some(q=>q.k==='0,0'),'a different one');X.G.cur.q=[['feat',X.find(seg('1,1','R'))]];mv({act:'codog',k:'1,1'});eq('three each',3,X.coSum());eq('scored','cocut',X.G.step);const p=X.G.cur.ask.pts;mv({act:'cocut',pts:1});eq('and one a ghost',16+p+3,X.G.co.sc)});
tst('piles: the target in time, or lost',()=>{const G=table(3,[],'t44');G.co.pile=0;G.co.sc=14;vm.runInContext('drawTurn(1)',ctx);ok(X.G.over&&!X.G.over.win.length,'lost');table(1,[],'t44');X.G.co.sc=49;X.G.cur.k='0,0';X.G.cur.q=[['pay',0,1],['reach']];vm.runInContext('coRun()',ctx);eq('won',3,X.G.over.win.length)});
tst('level 6: three markers',()=>{const G=table(6,[],'t44',4);G.co.m=[10,9,9];G.cur.k='0,0';G.cur.q=[['pay',1,3],['pay',3,2],['reach']];vm.runInContext('coRun()',ctx);eq('the fourth colour chooses','comark',X.G.step);mv({act:'comark',i:2});eq('all reached',[10,12,11],X.G.co.m);eq('one target',1,X.G.co.gi)});
const N=+(process.argv[2]||10),only=+process.argv[3]||0,out=[];
for(let L=1;L<=6;L++){if(only&&L!==only)continue;tst('whole games, level '+L,()=>{let w=0,ends={},pts=0;for(let g=1;g<=N;g++){fresh(L,[3,2,4,1,5][g%5],g*31+L,process.env.LV||'normal');let n=0;while(!X.G.over&&n++<2000){const s=X.sideToAct(),m=X.aiMove(s),r=X.performMove(m,s);if(!r.success)throw new Error(g+' '+X.G.step+' '+r.error);const v=X.checkInvariants();if(v.length)throw new Error('game '+g+' turn '+X.G.turn+' after '+JSON.stringify(m)+': '+v.slice(0,3).join('; '))}
    ok(!!X.G.over,'level '+L+' game '+g+' ends');const e=X.G.over.win.length?'won':X.G.over.why;ends[e]=(ends[e]||0)+1;pts+=X.G.co.m?Math.min(...X.G.co.m):X.G.co.sc;if(g===1)eq('graph',[],X.rebuildCheck())}out.push(`level ${L}: ${JSON.stringify(ends)} points ${(pts/N).toFixed(0)}`)})}
console.log(out.join('\n'));console.log(pass+' passed, '+fail+' failed');if(fail)process.exit(1);
