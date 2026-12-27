// small12-test.js: the gift cards, part 1 (switch gi). The loader and helpers follow small4-test.js.
// Tiles: BA_Cc_1 (corner town, sides north and west; a tile at r 1 has its town on the east and north sides), BA_L (priory in the fields),
// BA_RCr (town on the north side, straight road east-west), MO_F (monastery in the fields, with ex mo).
// Run: node games-src/carc/small12-test.js  -> FAIL lines, then "N passed, M failed"; exit 1 on failure
const fs=require('fs'),vm=require('vm');const D=(process.env.RV_SRC||__dirname+'/game/src')+'/';
const src=['data.js','exp-data.js','geo.js','engine.js','engine-exp.js','engine-exp2.js','engine-exp3.js','ai.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n')+';globalThis.__X={get G(){return G},set G(v){G=v},newGame,setSeed,performMove,validMoves,checkInvariants,UI,sideToAct,find,figsIn,figMoves,place,TT,TSEG,SIDESEG,key,P,unkey,DX,DY,isLegal,endGame,pay,preFig,giftCheck,giftDraw,giftMoves,cashCands};';
function fresh(ex,np,seed){const ctx={console,Math,JSON};vm.createContext(ctx);vm.runInContext(src,ctx);
  const X=ctx.__X;X.setSeed(seed);X.UI.sim=1;X.newGame({np,mode:'ai',ex});return X}
function gen(seed){let t=seed>>>0;return ()=>{t=(t+0x6D2B79F5)>>>0;let r=Math.imul(t^t>>>15,t|1);r^=r+Math.imul(r^r>>>7,r|61);return ((r^r>>>14)>>>0)/4294967296}}
let pass=0,fail=0,cur='';const ok=(c,n)=>{if(c)pass++;else{fail++;console.log('FAIL ['+cur+'] '+n)}};
const eqT=(n,e,g)=>ok(JSON.stringify(e)===JSON.stringify(g),n+': expected '+JSON.stringify(e)+', got '+JSON.stringify(g));
const tst=(n,fn)=>{cur=n;try{fn()}catch(e){ok(false,n+' threw '+e.stack.split('\n').slice(0,3).join(' '))}};
const id=(X,s)=>{const i=X.TT.findIndex(t=>t.id===s);if(i<0)throw new Error('no tile '+s);return i};
// a board with nothing on it and an empty stack
function clear(X){const G=X.G;G.stack=[];G.rstack=[];G.tiles={};G.order=[];G.frontier={};G.sk=[];G.sl=[];G.par=[];G.fd={};G.figs=[];G.disc=[];
  G.total=0;G.stats={placed:0,scored:{}};G.log=[]}
const lay=(X,tid,r,x,y)=>{X.place(id(X,tid),r,x,y);X.G.total++};
const segOf=(X,k,ty)=>{const T=X.G.tiles[k],S=X.TSEG[T.t];return S.findIndex(s=>s.ty===ty)};
const sOf=(X,k,ty)=>X.G.tiles[k].s0+segOf(X,k,ty);
// a figure of seat p on global segment s (the supply is taken, as the game does)
const putFig=(X,p,s,kind)=>{X.G.figs.push({p,k:kind||'f',s});X.G.pl[p].sup[kind||'f']--};
// the town tile A at -1,0 (r 1: its town on the east side) with a follower of seat 1 (and of seat 0 when own0)
// the active seat 0 holds the tile B (BA_Cc_1) in hand: step 'place'
const townKit=(X,own0,own1)=>{clear(X);lay(X,'BA_Cc_1',1,-1,0);if(own1!==false)putFig(X,1,sOf(X,'-1,0','C'));if(own0)putFig(X,0,sOf(X,'-1,0','C'));
  X.G.cur={p:0,t:id(X,'BA_Cc_1'),k:null,bonus:false,bonusEarned:false,figPlaced:null,scored:[]};X.G.step='place';X.G.total++};
const hasGift=(X,s)=>X.validMoves(s==null?0:s).some(m=>m.act==='gift');
const invOK=(X)=>{const v=X.checkInvariants();ok(v.length===0,'invariants: '+v.join('; '));return v.length===0};
const cnt=(a,k)=>a.filter(c=>c===k).length;
const KINDS=['synod','sweep','lie','cash','two'];
// the hands of the seats (hands[i] for seat i); the discard is disc; the deck is top (in order) and then the rest of the 25
function deal(X,hands,top,disc){X.G.pl.forEach((p,i)=>{p.gf=(hands[i]||[]).slice()});
  const used=[...(top||[]),...(disc||[]),...X.G.pl.flatMap(p=>p.gf)];const rest=KINDS.flatMap(k=>[k,k,k,k,k]);
  for(const u of used){const i=rest.indexOf(u);if(i<0)throw new Error('gift '+u+' more than five');rest.splice(i,1)}
  X.G.gft=[...(top||[]),...rest];X.G.gfd=(disc||[]).slice()}
// the active seat 0 with tile B in hand on a fresh board, ready for a gift in step 'place'
const handKit=(X)=>{clear(X);X.G.cur={p:0,t:id(X,'BA_Cc_1'),k:null,bonus:false,bonusEarned:false,figPlaced:null,scored:[]};X.G.step='place';X.G.total++};

// ---- the switch ----
tst('gi off: no gift state and no gift moves',()=>{const X=fresh({},2,1);ok(!('gft' in X.G)&&!('gfd' in X.G),'deck keys');ok(X.G.pl.every(p=>!('gf' in p)),'hand keys');
  townKit(X,true,true);eqT('no gift move',false,hasGift(X));});
tst('gi on: 25 cards, five of each kind, all in the deck, no hands',()=>{const X=fresh({gi:true},3,2);eqT('deck 25',25,X.G.gft.length);eqT('discard empty',[],X.G.gfd);
  for(const k of KINDS)eqT('five '+k,5,cnt(X.G.gft,k));eqT('hands empty',[[],[],[]],X.G.pl.map(p=>p.gf));invOK(X);});
tst('gi on: the held cards and the deck are plain strings and numbers (plain JSON)',()=>{const X=fresh({gi:true},2,3);deal(X,[['cash']]);
  eqT('round trip',JSON.parse(JSON.stringify(X.G)).gft,X.G.gft);eqT('hand round trip',X.G.pl[0].gf,JSON.parse(JSON.stringify(X.G.pl[0].gf)));});

// ---- the gift after a tile joins another seat's town ----
tst('gift: a tile that joins a town of another seat (majority not the active seat) gives the seat one card',()=>{const X=fresh({gi:true},2,4);townKit(X,false,true);
  deal(X,[[],[]],['lie']);const r=X.performMove({act:'place',x:0,y:0,r:0},0);eqT('move accepted',true,r.success);
  eqT('seat 0 holds the top card',['lie'],X.G.pl[0].gf);eqT('deck one less',24,X.G.gft.length);eqT('seat 1 nothing',[],X.G.pl[1].gf);
  ok(X.G.log.some(l=>/gets a gift/.test(l.t)),'log line');ok(!X.G.log.some(l=>/lie|cash/.test(l.t)&&/gets a gift/.test(l.t)),'card not named');invOK(X);});
tst('gift: the active seat holds the majority: no card',()=>{const X=fresh({gi:true},2,5);townKit(X,true,true);deal(X,[[],[]],['lie']);
  X.performMove({act:'place',x:0,y:0,r:0},0);eqT('no card for seat 0',[],X.G.pl[0].gf);ok(X.G.gft[0]==='lie','deck kept');invOK(X);});
tst('gift: a tile on a feature with no other tile gives no card',()=>{const X=fresh({gi:true},2,6);clear(X);lay(X,'BA_Cc_1',1,-1,0);putFig(X,1,sOf(X,'-1,0','C'));
  deal(X,[[],[]],['lie']);X.G.cur={p:0,t:0,k:'-1,0',bonus:false,bonusEarned:false,figPlaced:null,scored:[]};X.giftCheck(X.G.cur);eqT('no card',[],X.G.pl[0].gf);});
tst('gift: the deck empty takes the discard in and shuffles it',()=>{const X=fresh({gi:true},2,7);X.G.pl.forEach(p=>p.gf=[]);X.G.gft=[];X.G.gfd=KINDS.flatMap(k=>[k,k,k,k,k]);X.giftDraw(0);
  eqT('one card held',1,X.G.pl[0].gf.length);eqT('24 left in the deck',24,X.G.gft.length);eqT('discard emptied',[],X.G.gfd);eqT('total 25',25,X.G.gft.length+X.G.pl[0].gf.length);});
tst('gift: both deck and discard empty: no card',()=>{const X=fresh({gi:true},2,8);deal(X,[KINDS.flatMap(k=>[k,k,k,k,k])]);X.G.gft=[];X.G.gfd=[];X.giftDraw(0);eqT('no card',25,X.G.pl[0].gf.length);});
tst('gift: the top card of the deck is taken',()=>{const X=fresh({gi:true},2,9);deal(X,[],['cash','two']);X.giftDraw(0);eqT('top card',['cash'],X.G.pl[0].gf);ok(X.G.gft[0]==='two','rest starts with two');});

// ---- opening a gift in step 'place' ----
tst('gift: a cash card is offered only when a follower of his stands on a feature',()=>{const X=fresh({gi:true},2,10);townKit(X,true,true);deal(X,[['cash']]);
  eqT('offered',[{act:'gift',c:'cash'}],X.validMoves(0).filter(m=>m.act==='gift'));});
tst('gift: a cash card is not offered without a follower of his own',()=>{const X=fresh({gi:true},2,11);townKit(X,false,true);deal(X,[['cash']]);eqT('not offered',false,hasGift(X));});
tst('gift: synod and sweep are not offered without a priory or a road',()=>{const X=fresh({gi:true},2,12);townKit(X,true,true);deal(X,[['synod','sweep']]);eqT('none',false,hasGift(X));});
tst('gift: lie is offered when a follower of his can go to a field of the same tile',()=>{const X=fresh({gi:true},2,12);townKit(X,true,true);deal(X,[['lie']]);eqT('offered',true,hasGift(X));});
tst('gift: gift moves are only in step place',()=>{const X=fresh({gi:true},2,13);townKit(X,true,true);deal(X,[['cash']]);X.G.step='fig';eqT('none in fig',false,hasGift(X));});

// ---- cash ----
tst('gift cash: opens, the card goes to the discard, step gcash, 2 points per follower on the feature, his follower goes home',()=>{
  const X=fresh({gi:true},2,14);townKit(X,true,true);deal(X,[['cash']]);
  eqT('open',true,X.performMove({act:'gift',c:'cash'},0).success);eqT('step gcash','gcash',X.G.step);eqT('card to discard',['cash'],X.G.gfd);eqT('hand empty',[],X.G.pl[0].gf);
  const m=X.validMoves(0).find(q=>q.act==='gcash');ok(!!m,'a gcash move');eqT('one follower of his on the town',1,X.validMoves(0).filter(q=>q.act==='gcash').length);
  eqT('pay 4 (two followers)',true,X.performMove(m,0).success);eqT('score 4',4,X.G.pl[0].score);eqT('extra 4',4,X.G.pl[0].sc.extra);
  eqT('back to place','place',X.G.step);eqT('his follower gone',0,X.G.figs.filter(f=>f.p===0).length);eqT('rival kept',1,X.G.figs.filter(f=>f.p===1).length);invOK(X);});
tst('gift cash: pays 2 for a single follower of any seat when he has only the one',()=>{const X=fresh({gi:true},2,15);townKit(X,true,false);deal(X,[['cash']]);
  X.performMove({act:'gift',c:'cash'},0);X.performMove(X.validMoves(0).find(q=>q.act==='gcash'),0);eqT('score 2',2,X.G.pl[0].score);});
tst('gift: one gift per turn (no second open after the first)',()=>{const X=fresh({gi:true},2,16);townKit(X,true,true);deal(X,[['cash','cash']]);
  X.performMove({act:'gift',c:'cash'},0);X.performMove(X.validMoves(0).find(q=>q.act==='gcash'),0);eqT('no second gift',false,hasGift(X));eqT('one card left',['cash'],X.G.pl[0].gf);});

// ---- two ----
tst('gift two: offered when a tile is left that fits; draws one more tile into step gtwo with both choices',()=>{const X=fresh({gi:true},2,17);townKit(X,false,true);
  deal(X,[['two']]);X.G.stack=[id(X,'BA_L')];X.G.total++;eqT('offered',true,hasGift(X));
  X.performMove({act:'gift',c:'two'},0);eqT('step gtwo','gtwo',X.G.step);eqT('two tiles',[id(X,'BA_Cc_1'),id(X,'BA_L')],X.G.cur.two);eqT('drawn from the bag',0,X.G.stack.length);
  eqT('choices',[{act:'gtwo',i:0},{act:'gtwo',i:1}],X.validMoves(0));eqT('card in discard',['two'],X.G.gfd);invOK(X);});
tst('gift two: he keeps the chosen tile and the other goes back into the bag',()=>{const X=fresh({gi:true},2,18);townKit(X,false,true);
  deal(X,[['two']]);X.G.stack=[id(X,'BA_L')];X.G.total++;X.performMove({act:'gift',c:'two'},0);
  eqT('accepted',true,X.performMove({act:'gtwo',i:1},0).success);eqT('kept the priory',id(X,'BA_L'),X.G.cur.t);eqT('step place','place',X.G.step);
  eqT('other back in bag',[id(X,'BA_Cc_1')],X.G.stack);invOK(X);});
tst('gift two: keeping the first tile puts the second back',()=>{const X=fresh({gi:true},2,19);townKit(X,false,true);
  deal(X,[['two']]);X.G.stack=[id(X,'BA_L')];X.G.total++;X.performMove({act:'gift',c:'two'},0);X.performMove({act:'gtwo',i:0},0);
  eqT('kept the town',id(X,'BA_Cc_1'),X.G.cur.t);eqT('priory back',[id(X,'BA_L')],X.G.stack);invOK(X);});
tst('gift two: not offered with no tile left in the bag',()=>{const X=fresh({gi:true},2,20);townKit(X,false,true);deal(X,[['two']]);X.G.stack=[];eqT('not offered',false,hasGift(X));});
tst('gift two: not offered when the next tile fits nowhere',()=>{const X=fresh({gi:true},2,21);townKit(X,false,true);deal(X,[['two']]);X.G.stack=[id(X,'BA_RRRR')];X.G.total++;eqT('not offered',false,hasGift(X));});

// ---- synod: a follower onto an open priory where a rival's monk stands ----
tst('gift synod: a follower goes onto a priory with a rival monk; both score at the finish',()=>{const X=fresh({gi:true,mo:true},2,30);handKit(X);
  lay(X,'MO_F',0,0,0);putFig(X,1,sOf(X,'0,0','M'));deal(X,[['synod']]);
  eqT('open',true,X.performMove({act:'gift',c:'synod'},0).success);eqT('step gsyn','gsyn',X.G.step);
  const m=X.validMoves(0).find(q=>q.act==='gsyn'&&q.k==='f'&&q.s===sOf(X,'0,0','M'));ok(!!m,'a gsyn move on the priory');
  eqT('place',true,X.performMove(m,0).success);eqT('back to place','place',X.G.step);
  eqT('two monks on the priory',2,X.G.figs.filter(f=>f.s===sOf(X,'0,0','M')).length);
  // the tile in hand is not yet placed; the game end clears the hand, so the tile count is checked before the end only
  X.endGame();const a=X.G.pl[0].score,b=X.G.pl[1].score;ok(a>0&&b>0,'both score: '+a+' '+b);eqT('equal split',a,b);});
tst('gift synod: not offered once no unfinished priory is left',()=>{const X=fresh({gi:true,mo:true},2,31);handKit(X);deal(X,[['synod']]);eqT('no priory',false,hasGift(X));});

// ---- sweep: the road's winner gets the finished points, his follower goes home, the road stays open ----
tst('gift sweep: the winner gets the finished road points, his follower goes home, the road stays open and can be swept again',()=>{
  const X=fresh({gi:true},2,40);handKit(X);lay(X,'BA_RCr',0,0,0);putFig(X,0,sOf(X,'0,0','R'));deal(X,[['sweep']]);
  const rs=sOf(X,'0,0','R');eqT('open',true,X.performMove({act:'gift',c:'sweep'},0).success);eqT('step gswp','gswp',X.G.step);
  const m=X.validMoves(0).find(q=>q.act==='gswp');ok(!!m,'a gswp move');eqT('the road',true,X.performMove(m,0).success);
  eqT('back to place','place',X.G.step);eqT('pays the road',true,X.G.pl[0].score>0);eqT('pays the road as sc.road',X.G.pl[0].score,X.G.pl[0].sc.road);
  eqT('his follower home',0,X.G.figs.length);eqT('supply back',X.G.figTotal[0].f,X.G.pl[0].sup.f);
  const root=X.find(rs);ok(X.G.fd[root].done===0,'road open again');ok(X.G.fd[root].oe.length>0,'road still has open ends');invOK(X);
  // the sweep needs a follower on the road: a rival's follower stands on it again, the road is still open
  putFig(X,1,rs);deal(X,[['sweep']],[],X.G.gfd);X.G.cur.gfUsed=0;eqT('can be swept again',true,X.validMoves(0).some(q=>q.act==='gift'));});
tst('gift sweep: not offered without an unfinished road',()=>{const X=fresh({gi:true},2,41);handKit(X);deal(X,[['sweep']]);eqT('no road',false,hasGift(X));});

// ---- lie: a follower on a road goes to the field of the same tile and back, never from road to town ----
tst('gift lie: a follower on a road goes to the field of the same tile and back, never to the town',()=>{
  const X=fresh({gi:true},2,50);handKit(X);lay(X,'BA_RCr',0,0,0);putFig(X,0,sOf(X,'0,0','R'));deal(X,[['lie','lie']]);
  X.performMove({act:'gift',c:'lie'},0);eqT('step glie','glie',X.G.step);
  const out=X.validMoves(0).filter(q=>q.act==='glie');ok(out.length>0,'lie moves exist');
  ok(out.every(q=>X.G.fd[X.find(q.to)].ty==='F'),'road goes only to a field: '+JSON.stringify(out));
  const to=out.find(q=>q.to===sOf(X,'0,0','F'))||out[0];
  X.performMove(to,0);eqT('back to place','place',X.G.step);ok(X.G.fd[X.find(X.G.figs[0].s)].ty==='F','now on a field');invOK(X);
  X.G.cur.gfUsed=0;X.G.step='place';X.performMove({act:'gift',c:'lie'},0);
  // from a field the follower may go to the road or to the town of the same tile, never onto a field
  const back=X.validMoves(0).filter(q=>q.act==='glie');ok(back.length>0,'lie back moves exist');
  ok(back.every(q=>['R','C'].includes(X.G.fd[X.find(q.to)].ty)),'field goes to a road or town only: '+JSON.stringify(back));
  const toRoad=back.find(q=>X.G.fd[X.find(q.to)].ty==='R');ok(!!toRoad,'a move back to the road');
  X.performMove(toRoad,0);ok(X.G.fd[X.find(X.G.figs[0].s)].ty==='R','back on the road');invOK(X);});
tst('gift lie: not offered for a seat with no follower on a road, town, priory or field',()=>{const X=fresh({gi:true},2,51);clear(X);lay(X,'BA_RCr',0,0,0);
  X.G.cur={p:0,t:id(X,'BA_Cc_1'),k:null,bonus:false,bonusEarned:false,figPlaced:null,scored:[]};X.G.step='place';X.G.total++;
  putFig(X,1,sOf(X,'0,0','R'));deal(X,[['lie']]);eqT('none',false,hasGift(X));});

// ---- a gift that can do nothing is not offered ----
tst('gift: a kind that can do nothing is not offered (synod, sweep, lie, cash on empty board)',()=>{const X=fresh({gi:true},2,60);handKit(X);
  deal(X,[['synod','sweep','lie','cash']]);eqT('none',false,hasGift(X));});

// ---- final scoring ----
tst('gift final: a held card pays 2 at the end (extra)',()=>{const X=fresh({gi:true},2,22);clear(X);deal(X,[['lie','cash']]);X.endGame();
  eqT('extra 4',4,X.G.pl[0].end.extra);invOK(X);});

// ---- random whole games (switch alone, and np 3 with the other switches) ----
let giftSeen=0;
function playOut(X,seedR,limit){const r=gen(seedR);const bad=[];let n=0;
  while(!X.G.over&&n<limit){const s=X.sideToAct();if(s<0){bad.push('stuck');break}const ms=X.validMoves(s);if(!ms.length){bad.push('no move '+X.G.step);break}
    const m=ms[Math.floor(r()*ms.length)];if(m.act==='gift')giftSeen++;const res=X.performMove(m,s);if(!res.success){bad.push('refused '+JSON.stringify(m));break}
    const v=X.checkInvariants();if(v.length){bad.push('move '+n+': '+v.slice(0,2).join('; '));break}n++}
  return {bad,over:!!X.G.over,n}}
for(const np of [2,3,4,5]){tst(`random game {gi} np ${np}`,()=>{const X=fresh({gi:true},np,900+np);const o=playOut(X,700+np,6000);
  eqT(`np ${np} invariants`,[],o.bad);ok(o.over,`np ${np} game ends (moves ${o.n})`)})}
tst('random game np 3 with ic,tb,wy,tw,ab,sp,hi,rb,cs and gi',()=>{const ex={ic:true,tb:true,wy:true,tw:true,ab:true,sp:true,hi:true,rb:true,cs:true,gi:true};
  const X=fresh(ex,3,990);const o=playOut(X,800,8000);eqT('invariants',[],o.bad);ok(o.over,'game ends (moves '+o.n+')')});
tst('random games: gifts were opened',()=>{ok(giftSeen>0,'no gift move in the random games')});

tst('lie: of two on one spot the unprotected one moves; an abbot of an abbey becomes a plain follower',()=>{const X=fresh({gi:true,ri:true,m2:true},2,1),G=X.G;handKit(X);lay(X,'BA_RCr',0,0,0);const r=sOf(X,'0,0','R'),f=sOf(X,'0,0','F');
  putFig(X,0,r);putFig(X,0,r);G.figs[0].pr=1;G.figs[1].ab=1;G.cur={p:0,t:id(X,'BA_L'),k:null,bonus:false,bonusEarned:false,figPlaced:null,scored:[]};G.step='glie';
  const rr=X.performMove({act:'glie',s:r,k:'f',to:f},0);ok(rr.success,'moved');eqT('the protected one stays on the road',r,G.figs.find(q=>q.pr).s);const m=G.figs.find(q=>!q.pr);eqT('the other lies on the field, a plain follower',[f,undefined],[m.s,m.ab])});
tst('synod: not onto the tile of the wyrm',()=>{const X=fresh({gi:true,wy:true},2,1);handKit(X);lay(X,'BA_L',0,0,0);lay(X,'BA_L',0,1,0);X.G.wyr.at='0,0';eqT('only the other priory',['1,0'],[...new Set((X.G.cur={p:0,t:id(X,'BA_L'),k:null,bonus:false,bonusEarned:false,figPlaced:null,scored:[]},X.G.step='gsyn',X.validMoves(0)).map(m=>X.G.sk[m.s]))])});
console.log(pass+' passed, '+fail+' failed');
process.exit(fail?1:0);
