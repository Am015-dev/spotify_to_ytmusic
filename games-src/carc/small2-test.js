// small2-test.js: the four small switches (cs, c2, ph, lb). Part 1: loader, and random whole games with each switch alone and all together.
// Run: node games-src/carc/small2-test.js  -> FAIL lines, then "N passed, M failed"; exit 1 on failure
const fs=require('fs'),vm=require('vm');const D=(process.env.RV_SRC||__dirname+'/game/src')+'/';
const src=['data.js','exp-data.js','geo.js','engine.js','engine-exp.js','engine-exp2.js','engine-exp3.js','ai.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n')+';globalThis.__X={get G(){return G},set G(v){G=v},newGame,setSeed,performMove,validMoves,checkInvariants,rebuildCheck,UI,sideToAct,finish,TT,TSEG,isFol,place,find,figsIn,majority,SETN,completeNow,finalScores,houseSum}';
function fresh(ex,np,seed){const ctx={console,Math,JSON};vm.createContext(ctx);vm.runInContext(src,ctx);const X=ctx.__X;X.setSeed(seed);X.UI.sim=1;X.newGame({np,mode:'ai',ex});return X}
function gen(seed){let t=seed>>>0;return ()=>{t=(t+0x6D2B79F5)>>>0;let r=Math.imul(t^t>>>15,t|1);r^=r+Math.imul(r^r>>>7,r|61);return ((r^r>>>14)>>>0)/4294967296}}
let pass=0,fail=0;const ok=(c,n)=>{if(c)pass++;else{fail++;console.log('FAIL '+n)}};
const tst=(n,fn)=>{try{fn()}catch(e){ok(false,n+' threw '+e.stack.split('\n').slice(0,3).join(' '))}};

// random whole game: every move is legal, invariants hold after every move, the game ends
function playRandom(ex,np,seed){const X=fresh(ex,np,seed),rnd=gen(seed*7+1);let steps=0,bad='';
  ok(X.checkInvariants().length===0,'start '+JSON.stringify(ex)+' np '+np+' seed '+seed+': invariants at start');
  while(!X.G.over&&steps<8000){const s=X.sideToAct();const ms=X.validMoves(s);
    if(!ms.length){bad='no move at step '+steps;break}
    const m=ms[Math.floor(rnd()*ms.length)];const r=X.performMove(m,s);
    if(!r.success){bad='move refused '+JSON.stringify(m);break}
    const v=X.checkInvariants();if(v.length){bad='invariants after '+JSON.stringify(m)+': '+v.slice(0,2).join('; ');break}
    steps++}
  const tag=JSON.stringify(ex)+' np '+np+' seed '+seed;
  ok(!bad,'random game '+tag+': '+bad);ok(!!X.G.over,'game ends '+tag+' (steps '+steps+')')}

const SW=['cs','c2','ph','lb'];
for(const sw of SW)for(let np=2;np<=5;np++)for(const seed of [1,2])tst('random '+sw+' np '+np,()=>playRandom({[sw]:true},np,seed));
for(const np of [3])for(const seed of [1,2,3])tst('random all np 3',()=>playRandom(Object.fromEntries(SW.map(s=>[s,true])),np,seed));
for(const seed of [1,2])tst('random base',()=>playRandom({},3,seed));

// ---------- field signs (switches cs, c2) ----------
// the scene: a sign tile with a field is laid alone at 5,5 (taken from the stack, so the tile count holds); the turn ends on it
// with farmers of the seats placed on its field; the sign step then runs
function signScene(np,seed,ex){const X=fresh(Object.assign({cs:true},ex||{}),np,seed),G=X.G,T=X.TT;G.disc.push(G.cur.t);   // the tile drawn by newGame is set aside
  const j=G.stack.findIndex(t=>T[t].sign==='f');if(j<0)return null;
  const t=G.stack[j];G.stack.splice(j,1);X.place(t,0,5,5);const k='5,5',s0=G.tiles[k].s0;
  const fi=X.TSEG[t].findIndex(s=>s.ty==='F');const seg=s0+fi;
  G.cur={p:0,t,bonus:false,k,bonusEarned:false,figPlaced:null,scored:[]};G.step='fig';
  return {X,G,seg,t,k}}
function farmer(G,p,seg){G.figs.push({p,k:'f',s:seg});G.pl[p].sup.f--}
function finishScene(X,G,active){X.UI.sim=1;const r=X.performMove({act:'skip'},active===undefined?G.cur.p:active);return r}

// all add: a seat without a farmer is skipped; the active seat answers last
tst('sign: all add, seat without farmer skipped, active answers last',()=>{
  const z=signScene(3,1);if(!z){ok(false,'sign scene: no sign tile in the stack');return}
  const {X,G,seg}=z;farmer(G,0,seg);farmer(G,1,seg);
  const r=finishScene(X,G);ok(r.success,'skip ends the figure step');
  ok(G.step==='sign'&&G.sq&&G.sq.add==null,'sign step with the question open');ok(X.sideToAct()===0,'the active seat asks first');
  ok(X.validMoves().length===2&&X.validMoves().some(m=>m.act==='sign'&&m.add===1)&&X.validMoves().some(m=>m.act==='sign'&&m.add===0),'add 1 and add 0 offered');
  X.performMove({act:'sign',add:1},0);ok(JSON.stringify(G.sq.ask)===JSON.stringify([1,0]),'ask: seats in turn order from the one after the placer, placer last, no seat 2 ('+JSON.stringify(G.sq.ask)+')');
  ok(X.sideToAct()===1,'seat 1 answers first');
  const before=G.figs.length,sup1=G.pl[1].sup.f;
  const m=X.validMoves().find(q=>q.act==='sadd');ok(!!m,'seat 1 may add');
  X.performMove(m,1);ok(G.figs.length===before+1&&G.pl[1].sup.f===sup1-1,'seat 1 adds one follower');
  ok(X.sideToAct()===0,'then the active seat answers last');
  X.performMove({act:'spass'},0);ok(G.step!=='sign'&&!G.sq,'the question is closed after the last answer');
  ok(G.cur.p===1,'the turn goes on to the next seat');ok(X.checkInvariants().length===0,'invariants after the sign step: '+X.checkInvariants().join('; '));
})

// a seat with no supply left (sup.f 0) is not asked for add 1
tst('sign: add 1 skips seats with no farmer supply',()=>{
  const z=signScene(3,2);if(!z){ok(false,'sign scene (2)');return}
  const {X,G,seg}=z;farmer(G,0,seg);farmer(G,1,seg);G.pl[1].sup.f=0;
  finishScene(X,G);X.performMove({act:'sign',add:1},0);
  ok(JSON.stringify(G.sq.ask)===JSON.stringify([0]),'seat 1 is not asked ('+JSON.stringify(G.sq.ask)+')');
  X.performMove({act:'spass'},0);ok(!G.sq&&G.step!=='sign','closed');
})

// take one home: add 0 sends one figure of each asked seat home; the sprite leaves with the figure it names
tst('sign: take one home, the sprite leaves with it',()=>{
  const z=signScene(3,3);if(!z){ok(false,'sign scene (3)');return}
  const {X,G,seg}=z;farmer(G,0,seg);farmer(G,1,seg);farmer(G,2,seg);
  G.spr={k:G.sk[seg],id:''+seg+'f'+1};
  finishScene(X,G);X.performMove({act:'sign',add:0},0);
  ok(JSON.stringify(G.sq.ask)===JSON.stringify([1,2,0]),'all three seats asked ('+JSON.stringify(G.sq.ask)+')');
  const sup1=G.pl[1].sup.f;const m=X.validMoves().find(q=>q.act==='stake'&&X.sideToAct()===1);ok(!!m,'seat 1 may take one home');
  X.performMove(m,1);ok(G.pl[1].sup.f===sup1+1&&!G.figs.some(f=>f.p===1&&f.k==='f'),'seat 1 lost its one follower');
  ok(G.spr===null||G.spr.id===null,'the sprite on seat 1 left with its figure');
  ok(X.checkInvariants().length===0,'invariants after take: '+X.checkInvariants().join('; '));
  X.performMove({act:'stake',s:seg,k:'f'},2);X.performMove({act:'stake',s:seg,k:'f'},0);
  ok(!G.sq&&G.step!=='sign','closed when all took one')})

// pass: an answer of pass changes nothing
tst('sign: pass changes nothing',()=>{
  const z=signScene(2,4);if(!z){ok(false,'sign scene (4)');return}
  const {X,G,seg}=z;farmer(G,0,seg);farmer(G,1,seg);
  finishScene(X,G);X.performMove({act:'sign',add:1},0);const figs=G.figs.length,sup=G.pl.map(p=>p.sup.f);
  X.performMove({act:'spass'},1);X.performMove({act:'spass'},0);
  ok(G.figs.length===figs&&JSON.stringify(G.pl.map(p=>p.sup.f))===JSON.stringify(sup),'no figure moved');
  ok(!G.sq&&G.cur.p===1,'turn passes on to seat 1 after all passed')})

// two followers of one seat on one segment: they win the field against one; the invariants accept it
tst('sign: two followers of one seat on one field, majority',()=>{
  const z=signScene(2,5);if(!z){ok(false,'sign scene (5)');return}
  const {X,G,seg}=z;farmer(G,0,seg);farmer(G,0,seg);farmer(G,1,seg);
  ok(X.checkInvariants().length===0,'two followers of one seat on one field: invariants hold: '+X.checkInvariants().join('; '));
  const root=X.find(seg),win=X.majority(X.figsIn(root));ok(JSON.stringify(win)==='[0]','two of seat 0 beat one of seat 1 ('+JSON.stringify(win)+')');
  G.spr={k:G.sk[seg],id:''+seg+'f'+0};finishScene(X,G);X.performMove({act:'sign',add:0},0);
  X.performMove({act:'stake',s:seg,k:'f'},1);X.performMove({act:'stake',s:seg,k:'f'},0);
  ok(G.figs.filter(f=>f.p===0).length===1,'take one of two: one stays; the sprite stays while a figure of its id remains');
  ok(G.spr&&G.spr.id===''+seg+'f'+0,'sprite kept');
  ok(X.checkInvariants().length===0,'invariants after one of two taken')})

// the turn goes on afterwards, the mason's extra turn too
tst('sign: a mason extra turn still comes after the sign step',()=>{
  const z=signScene(2,6,{tb:true});if(!z){ok(false,'sign scene (6)');return}
  const {X,G,seg}=z;farmer(G,0,seg);G.cur.bonusEarned=true;
  finishScene(X,G);X.performMove({act:'sign',add:1},0);X.performMove({act:'spass'},0);
  ok(G.cur.p===0&&G.cur.bonus===true,'the same seat draws the extra turn ('+G.cur.p+', bonus '+G.cur.bonus+')');
})

// the switch off: no sign step, no state key
tst('sign: switch off changes nothing',()=>{
  const X=fresh({},2,7),G=X.G;ok(!('sq' in G),'no sq key with the switch off');
  ok(X.SETN.cs==='Field signs'&&X.SETN.c2==='More field signs','labels');})

// random whole games with the new switches
for(let np=2;np<=5;np++)for(const seed of [1,2])tst('random cs+c2 np '+np,()=>playRandom({cs:true,c2:true},np,seed));
const ALLSW=Object.fromEntries(Object.keys(fresh({},2,1).SETN).filter(k=>k!=='base').map(k=>[k,true]));
for(const seed of [1,2,3])tst('random all switches np 3',()=>playRandom(ALLSW,3,seed));

// ---------- shadow helper (switch ph) ----------
// the scene: a tile from the stack laid alone at 5,5, the turn of seat 0 at its figure step
function phScene(np,seed,ex){const X=fresh(Object.assign({ph:true},ex||{}),np,seed),G=X.G,T=X.TT;G.disc.push(G.cur.t);
  const j=G.stack.findIndex(t=>!T[t].vol&&X.TSEG[t].some(s=>s.ty==='R'));if(j<0)return null;
  const t=G.stack[j];G.stack.splice(j,1);X.place(t,0,5,5);const k='5,5';
  G.cur={p:0,t,bonus:false,k,bonusEarned:false,figPlaced:null,scored:[]};G.step='fig';
  return {X,G,k,t}}
tst('ph: switch off adds no state',()=>{const X=fresh({},2,8),G=X.G;
  ok(G.pl.every(p=>!('ph' in p.sup)),'no sup.ph with the switch off');ok(X.SETN.ph==='Shadow helper','label');
  ok(!('ph' in G),'no G key');})
tst('ph: newGame gives each seat one shadow helper',()=>{const X=fresh({ph:true},3,9);
  ok(X.G.pl.every(p=>p.sup.ph===1),'sup.ph 1 for every seat');ok(X.checkInvariants().length===0,'invariants at start');})
tst('ph: follower on the road, shadow still to come on the new tile',()=>{const z=phScene(2,11);if(!z){ok(false,'ph scene: no road tile');return}
  const {X,G}=z;const ms=X.validMoves(0).filter(m=>m.act==='fig'&&m.k==='f');if(!ms.length){ok(false,'follower offered');return}
  X.performMove(ms[0],0);ok(G.step==='fig'&&G.cur.p===0,'the seat acts once more');
  const sh=X.validMoves(0).filter(m=>m.k==='ph'||m.act==='skip');ok(sh.some(m=>m.act==='fig'&&m.k==='ph')||sh.some(m=>m.act==='gate'&&m.k==='ph')||sh.length===1,'only shadow places or skip offered');
  ok(X.validMoves(0).every(m=>m.act==='skip'||m.k==='ph'),'nothing else after the first figure');
  X.performMove({act:'skip'},0);ok(G.cur.p===1||G.over,'skip ends the turn');ok(X.checkInvariants().length===0,'invariants: '+X.checkInvariants().join('; '));})
tst('ph: none after the lady',()=>{const z=phScene(2,12);if(!z){ok(false,'ph scene (lady): no road tile');return}
  const {X,G}=z;G.cur.lady=1;   // doLady sets c.lady: secondFig must not fire
  X.performMove({act:'skip'},0);ok(G.cur.p===1||G.over,'the lady turn ends with no shadow');ok(X.checkInvariants().length===0,'invariants after the lady turn');})
tst('ph: random games {ph} np 2 to 5',()=>{for(let np=2;np<=5;np++)for(const seed of [1,2])playRandom({ph:true},np,seed)});
tst('ph: random games {ph,wy,tw,ab,ci} np 3',()=>{for(const seed of [1,2])playRandom({ph:true,wy:true,tw:true,ab:true,ci:true},3,seed)});
tst('ph: random games all switches np 3',()=>{for(const seed of [1,2])playRandom(ALLSW_PH(),3,seed)});
function ALLSW_PH(){return Object.fromEntries(Object.keys(fresh({},2,1).SETN).filter(k=>k!=='base').map(k=>[k,true]))}

// ---------- little buildings (switch lb) ----------
// a feature is set up by hand: a new root segment index with its own fd entry; the buildings sit in G.bl by tile key
// the scene's supply stays true: a follower or a building put by hand comes out of the seat's supply
function addFeat(X,fd,folSeat){const G=X.G,r=G.par.length;G.par.push(r);G.fd[r]=fd;if(folSeat!=null){G.figs.push({p:folSeat,k:'f',s:r});G.pl[folSeat].sup.f--}return r}
function putBld(X,k,b,seat){const G=X.G;(G.bl[k]=G.bl[k]||[]).push(b);G.pl[seat].bld[b]--}
function lbScene(np,seed,rules){const X=fresh({lb:true},np,seed),G=X.G;G.rules=Object.assign({},G.rules,rules||{});G.cur={p:0,t:G.tiles['0,0'].t,k:'0,0',bonus:false,figPlaced:null,scored:[]};return X}

tst('lb: newGame deals floor(18/np) buildings per seat, h t s in turn',()=>{
  for(let np=2;np<=5;np++){const X=fresh({lb:true},np,11),G=X.G,n=Math.floor(18/np);
    ok(G.bl&&Object.keys(G.bl).length===0,'lb: G.bl starts empty ('+np+')');
    for(const p of G.pl){ok(p.bld.h+p.bld.t+p.bld.s===n,'lb: seat '+p.i+' has '+n+' buildings (np '+np+')');}
    ok(X.checkInvariants().length===0,'lb: invariants at start np '+np+': '+X.checkInvariants().join('; '))}
  const X=fresh({lb:true},3,12);ok(X.G.pl[0].bld.h===2&&X.G.pl[0].bld.t===2&&X.G.pl[0].bld.s===2,'lb: 6 buildings, 2 of each, np 3');
  const Y=fresh({},3,12);ok(!('bl' in Y.G)&&Y.G.pl.every(p=>!('bld' in p)),'lb: switch off adds no keys');
  ok(Y.SETN.lb==='Little buildings','lb: label')})

tst('lb: town of 2 tiles with one house pays 5',()=>{
  const X=lbScene(2,21),G=X.G;const r=addFeat(X,{ty:'C',tiles:['0,0','1,0'],oe:[],pen:0,gd:{wine:0,grain:0,cloth:0},done:0},0);
  putBld(X,'1,0','h',0);const before=G.pl[0].score;X.completeNow(r);
  ok(G.pl[0].score-before===5,'town 2 tiles + house = 5 ('+(G.pl[0].score-before)+')');
  ok(G.pl[0].sc.town===5,'booked as a town');
  ok(X.checkInvariants().length===0,'invariants: '+X.checkInvariants().join('; '))})

tst('lb: unfinished road with two buildings',()=>{
  const X=lbScene(2,22),G=X.G;const r=addFeat(X,{ty:'R',tiles:['0,0','1,0'],oe:['5,5,0'],done:0},0);
  putBld(X,'0,0','h',0);putBld(X,'1,0','s',0);const a=X.finalScores().add[0].road;
  ok(a===4,'road 2 tiles + 2 buildings unfinished = 4 ('+a+')');
  G.rules={bigbl:true};const b=X.finalScores().add[0].road;
  ok(b===2+2+1,'bigbl: 2 tiles + house 2 + stable 1 = 5 ('+b+')')})

tst('lb: finished priory with one on a corner square',()=>{
  const X=lbScene(2,23),G=X.G;const r=addFeat(X,{ty:'M',x:5,y:5,done:0},0);
  putBld(X,'6,6','t',0);putBld(X,'7,7','h',0);const before=G.pl[0].score;X.completeNow(r);
  ok(G.pl[0].score-before===10,'priory 9 + corner building 1 = 10 ('+(G.pl[0].score-before)+'); outside square ignored');
  ok(X.checkInvariants().length===0,'invariants: '+X.checkInvariants().join('; '))})

tst('lb: field at the end gets the buildings of its tiles',()=>{
  const X=lbScene(2,24,{bigbl:true}),G=X.G;
  const t=addFeat(X,{ty:'C',tiles:['0,0'],oe:[],pen:0,gd:{wine:0,grain:0,cloth:0},done:1},null);
  const f=addFeat(X,{ty:'F',tiles:['2,0'],ct:[t]},0);putBld(X,'2,0','h',0);
  const fs=X.finalScores();ok(fs.add[0].field===3+2,'field: 3 for the town + 2 for the house ('+fs.add[0].field+')');
  G.rules={};const fs2=X.finalScores();ok(fs2.add[0].field===3+1,'field: no bigbl, house counts 1 ('+fs2.add[0].field+')');
  G.figs=G.figs.filter(g=>g.s!==f);const fs3=X.finalScores();ok(fs3.add[0].field===0,'field without a follower pays nothing and adds nothing');
  ok(X.houseSum(['2,0'])===1,'houseSum counts 1 for a house')})

tst('lb: a field that pays 0 gets no building points',()=>{
  const X=lbScene(2,25,{bigbl:true}),G=X.G;
  addFeat(X,{ty:'F',tiles:['2,0'],ct:[]},0);putBld(X,'2,0','t',0);
  ok(X.finalScores().add[0].field===0,'field with no finished town pays 0, buildings stay 0')})

tst('lb: the figure step is used up by a house',()=>{
  const X=lbScene(2,26),G=X.G;G.step='fig';
  const hs=X.validMoves(0).filter(m=>m.act==='house');
  const want=['h','t','s'].filter(b=>G.pl[0].bld[b]>0).length;
  ok(hs.length===want&&want>0,'house moves offered for each building kind held ('+hs.length+')');
  const b=hs[0].b;const left=G.pl[0].bld[b];
  const r=X.performMove({act:'house',b},0);ok(r.success,'house move accepted');
  ok(G.pl[0].bld[b]===left-1,'one building left the supply');
  ok(JSON.stringify(G.bl['0,0'])===JSON.stringify([b]),'the building stands on the tile');
  ok(G.step!=='fig','the figure step is over');
  const onMap=Object.values(G.bl).reduce((a,l)=>a+l.length,0),inSup=G.pl.reduce((a,p)=>a+p.bld.h+p.bld.t+p.bld.s,0);
  ok(onMap+inSup===Math.floor(18/G.np)*G.np,'buildings on the map + in supply = 18 after the house ('+onMap+'+'+inSup+')')})

tst('lb: switch off: no house moves, no state keys',()=>{
  const X=fresh({},2,27),G=X.G;G.step='fig';G.cur={p:0,t:G.tiles['0,0'].t,k:'0,0',bonus:false,figPlaced:null,scored:[]};
  ok(!X.validMoves(0).some(m=>m.act==='house'),'no house move with the switch off');
  ok(!('bl' in G),'no G.bl')})

// random whole games with lb: np 2..5 (seeded), np 3 with all switches
for(let np=2;np<=5;np++)for(const seed of [4,5])tst('random lb np '+np,()=>playRandom({lb:true},np,seed));
tst('random lb all switches np 3',()=>playRandom(Object.fromEntries(Object.keys(fresh({},2,1).SETN).filter(k=>k!=='base').map(k=>[k,true])),3,9));

console.log(pass+' passed, '+fail+' failed');
process.exit(fail?1:0);
