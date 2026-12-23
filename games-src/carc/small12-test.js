// small12-test.js: the gift cards, part 1 (switch gi). The loader and helpers follow small4-test.js.
// Tiles: BA_Cc_1 (corner town, sides north and west; a tile at r 1 has its town on the east and north sides), BA_L (priory in the fields).
// Run: node games-src/carc/small12-test.js  -> FAIL lines, then "N passed, M failed"; exit 1 on failure
const fs=require('fs'),vm=require('vm');const D=(process.env.RV_SRC||__dirname+'/game/src')+'/';
const src=['data.js','exp-data.js','geo.js','engine.js','ai.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n')+';globalThis.__X={get G(){return G},set G(v){G=v},newGame,setSeed,performMove,validMoves,checkInvariants,UI,sideToAct,find,figsIn,figMoves,place,TT,TSEG,SIDESEG,key,P,unkey,DX,DY,isLegal,endGame,pay,preFig,giftCheck,giftDraw,giftMoves,cashCands};';
function fresh(ex,np,seed){const ctx={console,Math,JSON};vm.createContext(ctx);vm.runInContext(src,ctx);
  const X=ctx.__X;X.setSeed(seed);X.UI.sim=1;X.newGame({np,mode:'ai',ex});return X}
function gen(seed){let t=seed>>>0;return ()=>{t=(t+0x6D2B79F5)>>>0;let r=Math.imul(t^t>>>15,t|1);r^=r+Math.imul(r^r>>>7,r|61);return ((r^r>>>14)>>>0)/4294967296}}
let pass=0,fail=0;const ok=(c,n)=>{if(c)pass++;else{fail++;console.log('FAIL '+n)}};
const eqT=(n,e,g)=>ok(JSON.stringify(e)===JSON.stringify(g),n+': expected '+JSON.stringify(e)+', got '+JSON.stringify(g));
const tst=(n,fn)=>{try{fn()}catch(e){ok(false,n+' threw '+e.stack.split('\n').slice(0,3).join(' '))}};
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
const invOK=(X)=>X.checkInvariants().length===0;
const cnt=(a,k)=>a.filter(c=>c===k).length;

// ---- the switch ----
tst('gi off: no gift state and no gift moves',()=>{const X=fresh({},2,1);ok(!('gft' in X.G)&&!('gfd' in X.G),'deck keys');ok(X.G.pl.every(p=>!('gf' in p)),'hand keys');
  townKit(X,true,true);eqT('no gift move',false,hasGift(X));});
tst('gi on: 25 cards, five of each kind, all in the deck, no hands',()=>{const X=fresh({gi:true},3,2);eqT('deck 25',25,X.G.gft.length);eqT('discard empty',[],X.G.gfd);
  for(const k of ['synod','sweep','lie','cash','two'])eqT('five '+k,5,cnt(X.G.gft,k));eqT('hands empty',[[],[],[]],X.G.pl.map(p=>p.gf));ok(invOK(X),'invariants');});
tst('gi on: the held cards and the deck are plain strings and numbers (plain JSON)',()=>{const X=fresh({gi:true},2,3);X.G.pl[0].gf=['cash'];
  eqT('round trip',JSON.parse(JSON.stringify(X.G)).gft,X.G.gft);eqT('hand round trip',X.G.pl[0].gf,JSON.parse(JSON.stringify(X.G.pl[0].gf)));});

// ---- the gift after a tile joins another seat's town ----
tst('gift: a tile that joins a town of another seat (majority not the active seat) gives the seat one card',()=>{const X=fresh({gi:true},2,4);townKit(X,false,true);
  X.G.gft=['lie','cash'];X.G.gfd=[];const r=X.performMove({act:'place',x:0,y:0,r:0},0);eqT('move accepted',true,r.success);
  eqT('seat 0 holds the top card',['lie'],X.G.pl[0].gf);eqT('deck one less',['cash'],X.G.gft);eqT('seat 1 nothing',[],X.G.pl[1].gf);
  ok(X.G.log.some(l=>/gets a gift/.test(l.t)),'log line');ok(!X.G.log.some(l=>/lie|cash/.test(l.t)&&/gets a gift/.test(l.t)),'card not named');ok(invOK(X),'invariants');});
tst('gift: the active seat holds the majority: no card',()=>{const X=fresh({gi:true},2,5);townKit(X,true,true);X.G.gft=['lie'];X.G.gfd=[];
  X.performMove({act:'place',x:0,y:0,r:0},0);eqT('no card for seat 0',[],X.G.pl[0].gf);eqT('deck kept',['lie'],X.G.gft);});
tst('gift: a tile on a feature with no other tile gives no card',()=>{const X=fresh({gi:true},2,6);clear(X);lay(X,'BA_Cc_1',1,-1,0);putFig(X,1,sOf(X,'-1,0','C'));
  X.G.gft=['lie'];X.G.gfd=[];X.G.cur={p:0,t:0,k:'-1,0',bonus:false,bonusEarned:false,figPlaced:null,scored:[]};X.giftCheck(X.G.cur);eqT('no card',[],X.G.pl[0].gf);});
tst('gift: the deck empty takes the discard in and shuffles it',()=>{const X=fresh({gi:true},2,7);X.G.gft=[];X.G.gfd=['lie','lie','cash'];X.giftDraw(0);
  eqT('one card held',1,X.G.pl[0].gf.length);eqT('two left in the deck',2,X.G.gft.length);eqT('discard emptied',[],X.G.gfd);eqT('total three',3,X.G.gft.length+X.G.pl[0].gf.length);});
tst('gift: both deck and discard empty: no card',()=>{const X=fresh({gi:true},2,8);X.G.gft=[];X.G.gfd=[];X.giftDraw(0);eqT('no card',[],X.G.pl[0].gf);});
tst('gift: the top card of the deck is taken',()=>{const X=fresh({gi:true},2,9);X.G.gft=['cash','two'];X.G.gfd=[];X.giftDraw(0);eqT('top card',['cash'],X.G.pl[0].gf);eqT('rest',['two'],X.G.gft);});

// ---- opening a gift in step 'place' ----
tst('gift: a cash card is offered only when a follower of his stands on a feature',()=>{const X=fresh({gi:true},2,10);townKit(X,true,true);X.G.pl[0].gf=['cash'];
  eqT('offered',[{act:'gift',c:'cash'}],X.validMoves(0).filter(m=>m.act==='gift'));});
tst('gift: a cash card is not offered without a follower of his own',()=>{const X=fresh({gi:true},2,11);townKit(X,false,true);X.G.pl[0].gf=['cash'];eqT('not offered',false,hasGift(X));});
tst('gift: synod, sweep and lie are not offered yet',()=>{const X=fresh({gi:true},2,12);townKit(X,true,true);X.G.pl[0].gf=['synod','sweep','lie'];eqT('none',false,hasGift(X));});
tst('gift: gift moves are only in step place',()=>{const X=fresh({gi:true},2,13);townKit(X,true,true);X.G.pl[0].gf=['cash'];X.G.step='fig';eqT('none in fig',false,hasGift(X));});

// ---- cash ----
tst('gift cash: opens, the card goes to the discard, step gcash, 2 points per follower on the feature, his follower goes home',()=>{
  const X=fresh({gi:true},2,14);townKit(X,true,true);X.G.pl[0].gf=['cash'];X.G.gfd=[];
  eqT('open',true,X.performMove({act:'gift',c:'cash'},0).success);eqT('step gcash','gcash',X.G.step);eqT('card to discard',['cash'],X.G.gfd);eqT('hand empty',[],X.G.pl[0].gf);
  const m=X.validMoves(0).find(q=>q.act==='gcash');ok(!!m,'a gcash move');eqT('one follower of his on the town',1,X.validMoves(0).filter(q=>q.act==='gcash').length);
  eqT('pay 4 (two followers)',true,X.performMove(m,0).success);eqT('score 4',4,X.G.pl[0].score);eqT('extra 4',4,X.G.pl[0].sc.extra);
  eqT('back to place','place',X.G.step);eqT('his follower gone',0,X.G.figs.filter(f=>f.p===0).length);eqT('rival kept',1,X.G.figs.filter(f=>f.p===1).length);ok(invOK(X),'invariants');});
tst('gift cash: pays 2 for a single follower of any seat when he has only the one',()=>{const X=fresh({gi:true},2,15);townKit(X,true,false);X.G.pl[0].gf=['cash'];
  X.performMove({act:'gift',c:'cash'},0);X.performMove(X.validMoves(0).find(q=>q.act==='gcash'),0);eqT('score 2',2,X.G.pl[0].score);});
tst('gift: one gift per turn (no second open after the first)',()=>{const X=fresh({gi:true},2,16);townKit(X,true,true);X.G.pl[0].gf=['cash','cash'];
  X.performMove({act:'gift',c:'cash'},0);X.performMove(X.validMoves(0).find(q=>q.act==='gcash'),0);eqT('no second gift',false,hasGift(X));eqT('one card left',['cash'],X.G.pl[0].gf);});

// ---- two ----
tst('gift two: offered when a tile is left that fits; draws one more tile into step gtwo with both choices',()=>{const X=fresh({gi:true},2,17);townKit(X,false,true);
  X.G.pl[0].gf=['two'];X.G.stack=[id(X,'BA_L')];X.G.total++;eqT('offered',true,hasGift(X));
  X.performMove({act:'gift',c:'two'},0);eqT('step gtwo','gtwo',X.G.step);eqT('two tiles',[id(X,'BA_Cc_1'),id(X,'BA_L')],X.G.cur.two);eqT('drawn from the bag',0,X.G.stack.length);
  eqT('choices',[{act:'gtwo',i:0},{act:'gtwo',i:1}],X.validMoves(0));eqT('card in discard',['two'],X.G.gfd);ok(invOK(X),'invariants');});
tst('gift two: he keeps the chosen tile and the other goes back into the bag',()=>{const X=fresh({gi:true},2,18);townKit(X,false,true);
  X.G.pl[0].gf=['two'];X.G.stack=[id(X,'BA_L')];X.G.total++;X.performMove({act:'gift',c:'two'},0);
  eqT('accepted',true,X.performMove({act:'gtwo',i:1},0).success);eqT('kept the priory',id(X,'BA_L'),X.G.cur.t);eqT('step place','place',X.G.step);
  eqT('other back in bag',[id(X,'BA_Cc_1')],X.G.stack);ok(invOK(X),'invariants');});
tst('gift two: keeping the first tile puts the second back',()=>{const X=fresh({gi:true},2,19);townKit(X,false,true);
  X.G.pl[0].gf=['two'];X.G.stack=[id(X,'BA_L')];X.G.total++;X.performMove({act:'gift',c:'two'},0);X.performMove({act:'gtwo',i:0},0);
  eqT('kept the town',id(X,'BA_Cc_1'),X.G.cur.t);eqT('priory back',[id(X,'BA_L')],X.G.stack);ok(invOK(X),'invariants');});
tst('gift two: not offered with no tile left in the bag',()=>{const X=fresh({gi:true},2,20);townKit(X,false,true);X.G.pl[0].gf=['two'];X.G.stack=[];eqT('not offered',false,hasGift(X));});
tst('gift two: not offered when the next tile fits nowhere',()=>{const X=fresh({gi:true},2,21);townKit(X,false,true);X.G.pl[0].gf=['two'];X.G.stack=[id(X,'BA_RRRR')];X.G.total++;eqT('not offered',false,hasGift(X));});

// ---- final scoring ----
tst('gift final: a held card pays 2 at the end (extra)',()=>{const X=fresh({gi:true},2,22);clear(X);X.G.pl[0].gf=['lie','cash'];X.endGame();
  eqT('extra 4',4,X.G.pl[0].end.extra);ok(invOK(X),'invariants');});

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

console.log(pass+' passed, '+fail+' failed');
process.exit(fail?1:0);
