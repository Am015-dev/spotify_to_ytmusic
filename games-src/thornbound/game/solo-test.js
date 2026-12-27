// Plain node tests for the Bramble solo rules. Run: node games-src/thornbound/game/solo-test.js
require('./src/data.js');
require('./src/solo-data.js');
require('./src/engine.js');
require('./src/solo.js');
require('./src/ai.js');
const TB=globalThis.TB;
const S=TB.SOLO, solo=TB.solo, I=TB.internal;

let passed=0,failed=0;
function test(name,fn){
  try{fn();passed++;}
  catch(e){failed++;console.log('FAIL '+name+': '+(e&&e.message||e));}
}
function eq(a,b,msg){
  const A=JSON.stringify(a),B=JSON.stringify(b);
  if(A!==B)throw new Error((msg||'mismatch')+' expected '+B+' got '+A);
}
function ok(c,msg){if(!c)throw new Error(msg||'assertion failed');}
// small seeded PRNG (mulberry32) and a Fisher-Yates shuffle using it
function rng(seed){
  let a=seed>>>0;
  return ()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};
}
function shuffler(seed){
  const r=rng(seed);
  return arr=>{for(let i=arr.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]];}return arr;};
}
const OPTS={advCount:3,thorns:6};

// A fresh game with the Bramble at seat 1, bound as the engine's current state.
function scene(){
  const G=TB.newGame({players:[{faction:'clans',name:'Reedfolk'}],seed:5});
  I.setG(G);
  return G;
}

test('setup splits 20 distinct ids over deck, site, burned',()=>{
  const res=solo.setup(1,shuffler(7),OPTS);
  eq(res.deck.length,12,'deck size');
  eq(res.site.length,3,'site size');
  eq(res.burned.length,5,'burned size');
  const all=[...res.deck,...res.site,...res.burned];
  eq(new Set(all).size,20,'distinct count');
  for(const id of all){
    if(id<100||id>119)throw new Error('id out of seat 1 range: '+id);
  }
});

test('top deck card has tier 3 for 200 seeds',()=>{
  for(let seed=1;seed<=200;seed++){
    const res=solo.setup(2,shuffler(seed),OPTS);
    const tier=S.CARDS[res.deck[0]%100].tier;
    if(tier!==3)throw new Error('seed '+seed+' top tier '+tier);
  }
});

test('7 seeds + mark are the 8 seeds',()=>{
  const res=solo.setup(3,shuffler(11),OPTS);
  eq(res.sim.seeds.length,7,'seeds length');
  eq([...res.sim.seeds,res.sim.mark].sort((a,b)=>a-b),[...S.SEEDS].sort((a,b)=>a-b),'seed set');
});

test('5 cards left in sim.deck after main drawn',()=>{
  const res=solo.setup(1,shuffler(5),OPTS);
  eq(res.sim.deck.length,5,'sim.deck length');
  if(typeof res.sim.main!=='number')throw new Error('main not set');
});

test('sortTier keeps draw order inside a tier',()=>{
  // tiers: 109,110,111 -> 3; 105 -> 2; 100,101 -> 1
  const input=[109,100,110,105,101,111];
  const before=input.slice();
  eq(solo.sortTier(input),[109,110,111,105,100,101],'sorted');
  eq(input,before,'input unchanged');
});

test('next matches the Will data',()=>{
  // will[0]=6 -> WILL[6].r[0]=1 -> SUIT_OF_REGION[1]='oaths'
  eq(solo.next({will:[6]}),{r:1,suit:'oaths'},'next');
  eq(solo.next({will:[]}),null,'next empty');
});

test('back matches the Root data',()=>{
  // root[0]=2 -> ROOT[2].back=0
  eq(solo.back({root:[2]}),0,'back');
  eq(solo.back({root:[0]}),S.ROOT[0].back,'back from data');
});

// ---- seat: one player with 2 seats, Bramble first, Supporters and Lost Pile

test('plan card backs are the printed ones: 3 lie, all on all-Supporter cards',()=>{
  eq(S.ROOT.map(c=>c.back).join(''),'020121001122','backs');
  eq(S.ROOT.filter(c=>c.back!==c.r[0]).map(c=>c.all).join(''),'111','lying backs');
});

test('seat: 2 seats, Bramble first, 3 on board, 7 lost, invariants clean',()=>{
  const G=scene();
  eq(G.order.length,2,'two seats');
  eq(G.order[0],1,'Bramble first');
  eq(G.pl[1].supp.b,3,'board supporters');
  eq(G.pl[1].supp.l,7,'lost supporters');
  eq(TB.invariants(G),[],'invariants');
});

test('seat: stripView hides seed values, mark and Will/Root numbers',()=>{
  const G=scene();
  const v=TB.stripView(G,0).sim;
  eq(v.main,G.sim.main,'main shown');
  eq(v.used,G.sim.used,'used shown');
  eq(v.seeds.every(x=>x===0),true,'seeds hidden');
  eq(v.mark,0,'mark hidden');
  eq(v.will.every(x=>x===0),true,'will hidden');
  eq(v.root.every(x=>x===0),true,'root hidden');
});

// ---- draw, lore, reveal, year, seed

test('draw takes the top card; empty deck reshuffles the discard',()=>{
  const G=scene();const P=G.pl[1];
  P.deck=[110,111];P.disc=[];
  eq(solo.draw(),110,'top card');
  eq(P.deck,[111],'rest of deck');
  P.deck=[];P.disc=[112,113,114];
  const x=solo.draw();
  ok([112,113,114].includes(x),'drawn from discard');
  eq(P.disc.length,0,'discard emptied');
  eq(P.deck.length,2,'deck refilled');
});

test('draw with both empty gives null',()=>{
  const G=scene();const P=G.pl[1];
  P.deck=[];P.disc=[];
  eq(solo.draw(),null,'null');
});

test('lore 7 buys two cards from the Site of Power',()=>{
  const G=scene();const P=G.pl[1];
  P.lore=0;P.site=[118,116,117];P.deck=[];G.sim.site=3;
  solo.lore(7);
  eq(P.lore,1,'lore left');
  eq(P.site,[117],'one site card left');
  eq(G.sim.site,1,'sim site count');
  eq(P.deck,[116,118],'bought cards on top of deck');
});

test('reveal: first Thorn is main, later ones go to the side',()=>{
  const G=scene();const sim=G.sim;
  sim.main=0;sim.side=[];sim.deck=[5,3];
  solo.reveal();
  eq(sim.main,5,'main');
  eq(sim.deck,[3],'deck after main');
  solo.reveal();
  eq(sim.side,[3],'side');
  eq(sim.main,5,'main unchanged');
});

test('reveal: Thorn 22 reveals again',()=>{
  const G=scene();const sim=G.sim;
  sim.main=0;sim.side=[];sim.deck=[22,22,9];
  solo.reveal();
  eq(sim.main,22,'main is 22');
  eq(sim.side,[22,9],'22 twice then 9 to side');
  eq(sim.deck,[],'deck used');
});

test('year: with the Favour reveals one more Thorn',()=>{
  const G=scene();const sim=G.sim;
  sim.main=0;sim.side=[];sim.deck=[4,6,8];
  G.fav.h=1;
  solo.year();
  eq(sim.main,4,'main');
  eq(sim.side,[6],'Favour adds one');
  eq(sim.deck,[8],'deck');
});

test('year: without the Favour reveals only the main Thorn',()=>{
  const G=scene();const sim=G.sim;
  sim.main=0;sim.side=[];sim.deck=[4,6,8];
  G.fav.h=0;
  solo.year();
  eq(sim.main,4,'main');
  eq(sim.side,[],'no side');
  eq(sim.deck,[6,8],'deck');
});

test('seed: refills from used when empty and returns a bid seed',()=>{
  const G=scene();const sim=G.sim;
  sim.seeds=[];sim.used=[2,5];
  const x=solo.seed();
  ok(x===152||x===155,'seed id '+x);
  eq(sim.used,[],'used emptied into seeds');
  eq(sim.seeds.length,1,'one left');
});

// ---- bid

test('bid: takes by suit order, not by arrow first',()=>{
  // will 6: L arrow, suits oaths, relics, secrets. Road has secrets on the left, oaths on the right.
  const G=scene();const P=G.pl[1],sim=G.sim;
  sim.will=[6];G.road=[18,0,35,1];G.taken=false;P.bid=152;
  G.bstr[1]=0;
  solo.bid();
  eq(G.road,[18,0,0,1],'oaths taken from road first');
  eq(P.ks[0].kc,35,'placed in slot 0 (L, both empty)');
  eq(G.taken,true,'taken flag');
});

test('bid: arrow L takes the lowest index, R the highest',()=>{
  // will 6 (L): oaths first. road oaths at 0 and 2.
  const G=scene();const P=G.pl[1],sim=G.sim;
  sim.will=[6];G.road=[36,0,37,0];P.bid=152;G.bstr[1]=0;
  solo.bid();
  eq(P.ks[0].kc,36,'L takes index 0');
  eq(G.road,[0,0,37,0],'road after L');
  // will 3 (R): secrets first. road secrets at 0 and 3.
  const G2=scene();const P2=G2.pl[1];
  G2.sim.will=[3];G2.road=[18,0,0,19];P2.bid=152;G2.bstr[1]=0;
  solo.bid();
  eq(P2.ks[1].kc,19,'R takes index 3 into slot 1');
  eq(G2.road,[18,0,0,0],'road after R');
});

test('bid: a steal needs st and more Strength; +5 when the holder has card 5',()=>{
  // will 0: R arrow, st 1, suits oaths, relics, secrets. Seat 0 holds oaths card 35 with a card in slot.
  const G=scene();const P=G.pl[1],Q=G.pl[0];
  const occ=3; // seat 0 card, Strength via strOf
  const st=I.strOf(occ);
  Q.ks=[{kc:35,occ},null,null];
  G.sim.will=[0];G.road=[0,0,0,0];P.bid=152;G.bstr[1]=st+3;
  solo.bid();
  eq(Q.ks[0],null,'stolen from seat 0');
  ok(Q.hand.includes(occ),'card returned to seat 0 hand');
  eq(P.ks[1].kc,35,'placed by R arrow');
  eq(P.supp.b,4,'oaths bonus brings a Supporter back');
});

test('bid: no steal when Strength is not enough or the Will has no st',()=>{
  const G=scene();const P=G.pl[1],Q=G.pl[0];
  const occ=3;const st=I.strOf(occ);
  Q.ks=[{kc:35,occ},null,null];
  // card 5 held by seat 0: need st+6 to steal, st+3 is not enough
  Q.ks[1]={kc:5,occ:4};
  G.sim.will=[0];G.road=[0,0,0,0];P.bid=152;G.bstr[1]=st+3;
  solo.bid();
  eq(Q.ks[0]&&Q.ks[0].kc,35,'not stolen with card 5');
  // no st: Will 3 has st 0
  const G2=scene();const P2=G2.pl[1],Q2=G2.pl[0];
  Q2.ks=[{kc:35,occ},null,null];
  G2.sim.will=[3];G2.road=[0,0,0,0];P2.bid=152;G2.bstr[1]=st+10;
  solo.bid();
  eq(Q2.ks[0]&&Q2.ks[0].kc,35,'not stolen without st');
});

test('bid: steal of card 9 gives Knife Guild 1 Influence to the Bramble',()=>{
  const G=scene();const P=G.pl[1],Q=G.pl[0];
  const occ=3;const st=I.strOf(occ);
  Q.ks=[{kc:9,occ},null,null];
  G.sim.will=[1];G.road=[0,0,0,0];P.bid=152;G.bstr[1]=st+3;
  const before=P.inf;
  solo.bid();
  eq(Q.ks[0],null,'card 9 stolen');
  // Knife Guild 1, then the relic bonus of card 9 gives 1 more
  eq(P.inf-before,2,'knife guild plus relic bonus');
});

test('bid: a full slot is replaced by the arrow side',()=>{
  // will 3 (R, secrets first), slots both full: R replaces slot 1
  const G=scene();const P=G.pl[1];
  P.ks=[{kc:2,occ:154},{kc:3,occ:155}];
  G.sim.will=[3];G.road=[0,0,0,20];P.bid=152;G.bstr[1]=0;
  solo.bid();
  eq(P.ks[1].kc,20,'slot 1 now holds 20');
  eq(P.ks[0].kc,2,'slot 0 unchanged');
  eq(G.kdisc,[3],'old card discarded');
  ok(G.sim.used.includes(5),'old seed 155 returned to used');
  // L replaces slot 0
  const G2=scene();const P2=G2.pl[1];
  P2.ks=[{kc:2,occ:154},{kc:3,occ:155}];
  G2.sim.will=[6];G2.road=[0,0,35,0];P2.bid=152;G2.bstr[1]=0;
  solo.bid();
  eq(P2.ks[0].kc,35,'L replaces slot 0');
  eq(G2.kdisc,[2],'slot 0 card discarded');
});

test('bid: nothing on an empty road puts the seed back',()=>{
  const G=scene();const P=G.pl[1];
  G.sim.will=[3];G.road=[0,0,0,0];P.bid=152;G.bstr[1]=0;G.sim.used=[];
  solo.bid();
  eq(P.ks,[null,null,null],'no slot change');
  eq(G.sim.used.includes(2),true,'seed used');
  eq(P.bid,null,'bid cleared');
});

test('bonus: relics gain Influence, secrets gain a token and Lore, oaths bring a Supporter back',()=>{
  const G=scene();const P=G.pl[1],sim=G.sim;
  sim.cw=3;// suits secrets, oaths, relics
  P.ks=[{kc:1,occ:150},{kc:20,occ:151},{kc:35,occ:152}];
  P.supp.l=7;P.supp.b=3;P.inf=0;P.lore=0;
  sim.co={relics:0,secrets:0,oaths:0};
  solo.bonus();
  eq(P.inf,1,'relic gives 1 Influence');
  eq(sim.co.secrets,1,'secrets token on suit of first region');
  eq(P.lore,1,'secrets gives 1 Lore');
  eq(P.supp.b,4,'oath brings 1 Supporter');
  eq(P.supp.l,6,'lost pile down by one');
});

test('herald: side from the Will card arrow',()=>{
  const G=scene();const P=G.pl[1],sim=G.sim;
  sim.cw=3;solo.herald();
  eq(P.herald,1,'R arrow: 2*0+1');
  sim.cw=6;solo.herald();
  eq(P.herald,2,'L arrow: 2*1+0');
});

test('place: three draws are placed by tier to the Regions of the Will card',()=>{
  const G=scene();const P=G.pl[1],sim=G.sim;
  sim.cw=3;// Regions 0,1,2
  P.deck=[100,109,105];P.disc=[];
  G.reg[0].down=[];G.reg[1].down=[];G.reg[2].down=[];
  solo.place();
  eq(G.reg[0].down,[109],'tier 3 to first Region');
  eq(G.reg[1].down,[105],'tier 2 to second Region');
  eq(G.reg[2].down,[100],'tier 1 to third Region');
});

// ---- spring

test('spring: Supporters all go to the first Region with the Briars',()=>{
  const G=scene();const P=G.pl[1],sim=G.sim;
  sim.root=[0];sim.main=4;// ROOT[0] all 1, Thorn 4 briars 3
  sim.deck=[5,6,7,8];sim.briar=[0,0,0];
  P.supp.b=3;P.supp.r=[0,0,0];
  solo.spring();
  eq(sim.cr,0,'root used');
  eq(sim.briar,[5,6,7],'three Briars');
  eq(P.supp.r,[3,0,0],'all to first Region');
  eq(P.supp.b,0,'board empty');
});

test('spring: Supporters spread round the three Regions and Briars count is 2 for Thorn 1',()=>{
  const G=scene();const P=G.pl[1],sim=G.sim;
  sim.root=[6];sim.main=1;// ROOT[6] all 0, Thorn 1 briars 2
  sim.deck=[5,6,7];sim.briar=[0,0,0];
  P.supp.b=4;P.supp.r=[0,0,0];
  solo.spring();
  eq(sim.briar,[5,6,0],'two Briars');
  eq(P.supp.r,[2,1,1],'spread 0,1,2,0');
  eq(P.supp.b,0,'board empty');
});

test('spring: menu calls spring at step spring',()=>{
  const G=scene();const P=G.pl[1],sim=G.sim;
  sim.root=[0];sim.main=4;sim.deck=[5,6,7,8];sim.briar=[0,0,0];
  P.supp.b=2;P.supp.r=[0,0,0];
  solo.menu({step:'spring'},G);
  eq(P.supp.r[0],2,'supporters moved');
});

test('addBriar: a taken Region puts the Thorn back on the deck',()=>{
  const G=scene();const sim=G.sim;
  sim.deck=[5,6];sim.briar=[9,0,0];
  solo.addBriar(0);
  eq(sim.briar[0],9,'Briar unchanged');
  eq(sim.deck,[6,5],'Thorn back at end of deck');
});

test('addBriar: an empty deck places nothing',()=>{
  const G=scene();const sim=G.sim;
  sim.deck=[];sim.briar=[0,0,0];
  solo.addBriar(1);
  eq(sim.briar,[0,0,0],'no Briar');
});

test('order: Regions of the current Root card',()=>{
  const G=scene();
  G.sim.cr=2;
  eq(solo.order(),[1,0,2],'order of ROOT[2]');
});

// ---- engine hooks: the first Spring, played by first legal moves

test('first Spring: Bramble bids a seed, places 3 face-down cards and a Herald; invariants hold',()=>{
  for(let seed=1;seed<=30;seed++){
    const G=TB.newGame({players:[{faction:'clans',name:'Reedfolk'}],seed});
    const s=G.sim.s;
    let n=0;
    while(G.phase!=='summer'&&n++<2000){
      const p=TB.pending(G);
      if(!p)throw new Error('seed '+seed+': no pending question before summer');
      const mv=TB.moves(G,p.seats[0]);
      if(!mv.length)throw new Error('seed '+seed+': no legal move for seat '+p.seats[0]);
      const r=TB.apply(G,mv[0]);
      if(!r.ok)throw new Error('seed '+seed+': apply failed '+r.err);
      const E=TB.invariants(G);
      if(E.length)throw new Error('seed '+seed+': '+E.join('; '));
    }
    if(G.phase!=='summer')throw new Error('seed '+seed+': never reached summer');
    const P=G.pl[s];
    ok(P.ks.some(T=>T)||G.sim.used.length>0,'seed '+seed+': no Kingdom Card and no used seed');
    for(let r=0;r<3;r++){
      const mine=G.reg[r].down.filter(id=>id>=0&&Math.floor(id/100)===s);
      eq(mine.length,1,'seed '+seed+': Region '+r+' face-down cards of the Bramble');
    }
    ok(P.herald>=0&&P.herald<6,'seed '+seed+': Herald placed at '+P.herald);
  }
});

// ---- Placing cards in turn order: the Bramble and the player place one seat after the other

// A Spring placing step with the Bramble (seat 1) and one player (seat 0) holding three cards.
function placeOrderScene(order){
  const G=scene();
  G.sim.cw=3;               // Regions 0,1,2
  G.pl[1].deck=[100,109,105];
  G.pl[0].hand=[0,1,2];
  G.order=order;
  TB.test.run(G,[['placeCards',{}]]);
  return G;
}

test('PLACE ORDER first: the Bramble places before the player is asked',()=>{
  const G=placeOrderScene([1,0]);
  const p=TB.pending(G);
  ok(p&&p.kind==='place'&&p.seats.includes(0),'player is asked to place');
  for(let r=0;r<3;r++)eq(G.reg[r].down.filter(id=>I.own(id)===1).length,1,'Bramble card in Region '+r);
  const tiers=TB.stripView(G,0).sim.tiers.down;
  eq(tiers.length,3,'three Regions');
  for(const a of tiers)eq(a.length,1,'one tier per Region');
});

test('PLACE ORDER last: the player is asked before the Bramble places',()=>{
  const G=placeOrderScene([0,1]);
  const p=TB.pending(G);
  ok(p&&p.kind==='place'&&p.seats.includes(0),'player is asked to place');
  eq(G.reg.map(R=>R.down.filter(id=>I.own(id)===1).length),[0,0,0],'Bramble has no card yet');
  for(let i=0;i<3;i++)TB.test.answer(G,0,m=>m.t==='place');
  eq(TB.stripView(G,0).sim.tiers.down.map(a=>a.length),[1,1,1],'one tier per Region after the player placed three');
});

// ---- Summer, Autumn, Winter, Cleanup: hand-built scenes with the engine hooks stubbed

// Installs recording stubs on TB.internal for the duration of fn, then restores the originals.
function stubbed(fn){
  const names=['gainInf','stealInf','lg','locName','regionName','toDisc','leaveCouncil','cvotes','now','askPick','cname','attrition','drawUp','shuffle','cm','AG','PICKH'];
  const saved={};
  for(const k of names)saved[k]=I[k];
  const G=scene();
  const rec={gains:[],steals:[],disc:[],now:[],asks:[],att:[],drew:[],left:[],votes:{}};
  I.gainInf=(seat,n,why)=>rec.gains.push([seat,n,why]);
  I.stealInf=(th,v,n,why)=>rec.steals.push([th,v,n,why]);
  I.lg=()=>{};
  I.locName=l=>'Loc'+l;
  I.regionName=r=>'R'+r;
  I.toDisc=id=>rec.disc.push(id);
  I.leaveCouncil=(ids,why)=>{
    rec.left.push(...ids);
    for(const c of Object.keys(G.council))G.council[c]=G.council[c].filter(x=>!ids.includes(x));
  };
  I.cvotes=(seat,c)=>((rec.votes[seat]||{})[c])||0;
  I.now=(h,d)=>rec.now.push([h,d]);
  I.askPick=(seat,kind,title,opts,h,ctx)=>rec.asks.push({seat,kind,title,opts,h,ctx});
  I.cname=id=>'card'+id;
  I.attrition=seat=>rec.att.push(seat);
  I.drawUp=seat=>rec.drew.push(seat);
  I.shuffle=a=>a;
  I.cm=id=>{G.cmod[id]=G.cmod[id]||{tok:0};return G.cmod[id];};
  I.AG={};I.PICKH={};
  try{ fn(G,rec); }
  finally{ for(const k of names)I[k]=saved[k]; }
}
// Clears the shared board state the Summer and Autumn procedures read.
function board(G){
  G.reg=[0,1,2].map(()=>({up:[],down:[]}));
  G.council={relics:[],secrets:[],oaths:[]};
  G.loc=[0,1,2,3,4,5].map(()=>({kc:[]}));
  G.cmk={};G.cmod={};
  G.fav={h:-1,u:0};
  G.clash={r:0,parts:[0,1],cards:{},added:[],tp:0};
}
// Sets the Bramble's player fields for a hand-built scene.
function player(G,o){
  const P=G.pl[1];
  Object.assign(P,{deck:[],disc:[],hand:[],site:[],lore:0,mk:[0,0,0,0,0,0],herald:-1,
    supp:{b:0,l:0,x:[0,0,0],r:[0,0,0]}},o);
  return P;
}

test('win: queues Herald reward, Location reward and region end at 2r+arrow',()=>{
  stubbed((G,rec)=>{
    board(G);player(G,{});
    G.sim.cw=3;G.clash.r=1; // Will 3: arrow R -> 2*1+1 = 3
    solo.win();
    eq(rec.now,[['heraldRw',{seat:1,l:3}],['solLoc',{l:3}],['regionDone',undefined]],'queued steps');
  });
});

test('tie: draws a card face-down into the Clash Region and counts a tie point',()=>{
  stubbed((G)=>{
    board(G);const P=player(G,{deck:[105]});
    G.sim.s=1;G.clash.r=2;
    solo.tie();
    eq(G.reg[2].down,[105],'card face-down');
    eq(G.clash.tp,1,'tie point');
    eq(P.deck,[],'drawn from deck');
  });
});

test('tie: an empty deck and discard adds nothing',()=>{
  stubbed((G)=>{
    board(G);player(G,{deck:[],disc:[]});
    G.clash.r=0;
    solo.tie();
    eq(G.reg[0].down,[],'nothing added');
    eq(G.clash.tp,0,'no tie point');
  });
});

test('day: Log reveals a Thorn and grows a Briar, Rustle keeps the better tier',()=>{
  stubbed((G,rec)=>{
    board(G);player(G,{deck:[110,100]});
    G.sim.main=0;G.sim.side=[];G.sim.deck=[5,6,7];G.sim.briar=[0,0,0];
    G.clash.r=0;G.clash.cards={1:[119,104]};
    solo.day();
    eq(G.sim.main,5,'Thorn revealed');
    eq(G.sim.briar[0],6,'Briar grew in the Clash Region');
    eq(G.reg[0].down,[110],'better card face-down');
    eq(G.clash.added,[110],'added list');
    eq(rec.disc,[100],'other card discarded');
  });
});

test('day: restrict array limits the cards that act',()=>{
  stubbed((G,rec)=>{
    board(G);player(G,{deck:[110,100]});
    G.sim.main=0;G.sim.side=[];G.sim.deck=[5,6,7];G.sim.briar=[0,0,0];
    G.clash.r=0;G.clash.cards={1:[119,104]};
    solo.day([104]);
    eq(G.sim.main,0,'Log not played');
    eq(G.sim.briar[0],0,'no Briar');
    eq(G.reg[0].down,[110],'Rustle still played');
  });
});

test('day: a Log with a Briar already there reveals but does not grow',()=>{
  stubbed((G)=>{
    board(G);player(G,{});
    G.sim.main=0;G.sim.side=[];G.sim.deck=[5,6];G.sim.briar=[9,0,0];
    G.clash.r=0;G.clash.cards={1:[119]};
    solo.day();
    eq(G.sim.main,5,'Thorn revealed');
    eq(G.sim.briar[0],9,'Briar unchanged');
  });
});

test('heraldReward: Herald gives Influence, steals from co-Heralds and gains Council tokens once',()=>{
  stubbed((G,rec)=>{
    board(G);const P=player(G,{herald:2});
    G.pl[0].herald=2;
    G.sim.co.relics=2;
    solo.heraldReward(2);
    eq(rec.gains,[[1,1,'Herald Reward'],[1,2,'its Council tokens']],'gains');
    eq(rec.steals,[[1,0,1,'Herald Reward']],'steal from co-Herald');
    eq(G.sim.co.relics,1,'one relic token used');
    ok(P.herald===2,'herald unchanged');
  });
});

test('heraldReward: does nothing when the Herald is elsewhere',()=>{
  stubbed((G,rec)=>{
    board(G);player(G,{herald:0});
    solo.heraldReward(2);
    eq(rec.gains,[],'no gains');
    eq(rec.steals,[],'no steals');
  });
});

test('loc 0: Council with the most player Votes is cleared and gets 2 tokens',()=>{
  stubbed((G,rec)=>{
    board(G);player(G,{});
    G.sim.cw=3; // suits: secrets, oaths, relics
    G.council.oaths=[201,202];G.council.secrets=[301];
    G.cmk.oaths={0:[1,2],1:[3,3]};
    rec.votes={0:{oaths:3,secrets:1}};
    G.sim.co={relics:0,secrets:0,oaths:0};
    solo.loc(0);
    eq(rec.gains,[[1,1,'Loc0']],'Location Influence');
    eq(rec.left,[201,202],'oaths Council cleared');
    eq(G.council.oaths,[],'empty');
    eq(G.council.secrets,[301],'other Council untouched');
    eq(G.cmk.oaths[0],[0,0],'player marker reset');
    eq(G.sim.co.oaths,2,'tokens added');
  });
});

test('loc 0: a tie or no Votes picks the first suit in the Will order',()=>{
  stubbed((G)=>{
    board(G);player(G,{});
    G.sim.cw=3; // first suit: secrets
    G.sim.co={relics:0,secrets:0,oaths:0};
    solo.loc(0);
    eq(G.sim.co.secrets,2,'first suit of Will gets tokens');
    eq(G.sim.co.oaths,0,'others untouched');
  });
});

test('loc: a Toll Bridge pays its owner 1 Influence',()=>{
  stubbed((G,rec)=>{
    board(G);player(G,{});
    G.loc[3].kc=[{n:11,o:0},{n:5,o:0}];
    solo.loc(3);
    eq(rec.gains,[[1,S.LOC[3][0],'Loc3'],[0,1,'Toll Bridge']],'one toll only');
  });
});

test('loc 1: gains 2 Lore',()=>{
  stubbed((G)=>{
    board(G);const P=player(G,{lore:0});
    solo.loc(1);
    eq(P.lore,2,'lore');
  });
});

test('loc 2: takes the Favour, or gains 1 Influence if already held',()=>{
  stubbed((G,rec)=>{
    board(G);player(G,{});
    solo.loc(2);
    eq(G.fav,{h:1,u:3},'Favour taken');
    solo.loc(2);
    eq(rec.gains.slice(-1),[[1,1,'the Favour']],'Influence instead');
  });
});

test('loc 4: queues a Wishing Well for each other player and registers the step',()=>{
  stubbed((G,rec)=>{
    board(G);player(G,{});
    solo.loc(4);
    eq(rec.now,[['solWell',{seat:0,left:2}]],'queued');
    ok(typeof I.AG.solWell==='function','step registered');
    ok(typeof I.PICKH.solWell==='function','answer registered');
  });
});

test('loc 5: top three of the deck go to the discard, Blooms return to the top',()=>{
  stubbed((G)=>{
    board(G);const P=player(G,{deck:[101,110,102,103,104],disc:[]});
    solo.loc(5);
    eq(P.deck,[110,103,104],'Bloom on top, then rest of deck');
    eq(P.disc,[101,102],'other cards discarded');
  });
});

test('wishing well: asks for a discard from hand and deck, then asks again with one less',()=>{
  stubbed((G,rec)=>{
    board(G);const P=player(G,{deck:[120],hand:[201,202]});
    solo.init();
    I.AG.solWell({seat:1,left:2});
    eq(rec.asks.length,1,'asked once');
    const opts=rec.asks[0].opts.map(o=>o.k);
    eq(opts,['deck','c201','c202'],'options');
    eq(rec.asks[0].title,'Wishing Well: discard a card (2 left).','title');
    I.PICKH.solWell(1,{k:'c201',id:201},{left:2});
    eq(P.hand,[202],'card left hand');
    eq(rec.disc,[201],'card discarded');
    eq(rec.now,[['solWell',{seat:1,left:1}]],'asks again with left-1');
  });
});

test('wishing well: fewer than 2 cards means attrition and a redraw',()=>{
  stubbed((G,rec)=>{
    board(G);player(G,{hand:[201]});
    solo.init();
    I.AG.solWell({seat:1,left:2});
    eq(rec.att,[1],'attrition');
    eq(rec.drew,[1],'drawn up');
    eq(rec.asks,[],'no question');
  });
});

test('ram: a lone Ram in a non-top Region gets a token and moves to the top wish Region',()=>{
  stubbed((G)=>{
    board(G);player(G,{});
    G.sim.cw=3; // top wish in Region 0
    G.reg[1].up=[103];
    solo.ram();
    eq(G.cmod[103].tok,1,'token');
    eq(G.reg[1].up,[],'left Region 1');
    eq(G.reg[0].up,[103],'moved to Region 0');
  });
});

test('ram: two Active cards in a Region means no token',()=>{
  stubbed((G)=>{
    board(G);player(G,{});
    G.sim.cw=3;
    G.reg[2].up=[103,101];
    solo.ram();
    ok(!G.cmod[103]||!G.cmod[103].tok,'no token');
    eq(G.reg[2].up,[103,101],'no move');
  });
});

test('govern: the top wish suit gets a Council token',()=>{
  stubbed((G)=>{
    board(G);player(G,{});
    G.sim.cw=3;G.sim.co={relics:0,secrets:0,oaths:0}; // Region 0 = secrets
    solo.govern();
    eq(G.sim.co.secrets,1,'secrets token');
    eq(G.sim.co.oaths,0,'others unchanged');
  });
});

test('secrets: markers stack on the lowest marked Location, else the Herald',()=>{
  stubbed((G)=>{
    board(G);const P=player(G,{herald:2});
    G.sim.co={relics:0,secrets:3,oaths:0};
    solo.secrets();
    eq(P.mk,[0,0,3,0,0,0],'three markers on Herald Location');
  });
});

test('secrets: a fourth marker triggers the Location, the rest go to the Herald',()=>{
  stubbed((G,rec)=>{
    board(G);const P=player(G,{herald:2});
    G.sim.co={relics:0,secrets:5,oaths:0};
    solo.secrets();
    eq(P.mk[2],1,'four used, one left');
    eq(rec.gains.slice(-1)[0][2],'Loc2','Location 2 rewarded');
  });
});

test('secrets: no Herald means markers are not placed',()=>{
  stubbed((G)=>{
    board(G);const P=player(G,{herald:-1});
    G.sim.co={relics:0,secrets:2,oaths:0};
    solo.secrets();
    eq(P.mk,[0,0,0,0,0,0],'no markers');
  });
});

test('oaths: Supporters come back from the Lost Pile, then the Map',()=>{
  stubbed((G)=>{
    board(G);const P=player(G,{supp:{b:0,l:1,x:[1,0,0],r:[1,0,0]}});
    G.sim.co={relics:0,secrets:0,oaths:3};
    solo.oaths();
    eq(P.supp.b,3,'one for each token');
    eq(P.supp.l,0,'lost emptied');
    eq(P.supp.x,[0,0,0],'Map x emptied');
    eq(P.supp.r,[0,0,0],'Region 0 emptied');
  });
});

test('oaths: no bonus when a player has enough Votes',()=>{
  stubbed((G,rec)=>{
    board(G);const P=player(G,{supp:{b:0,l:5,x:[0,0,0],r:[0,0,0]}});
    rec.votes={0:{oaths:2}};
    G.sim.co={relics:0,secrets:0,oaths:2};
    solo.oaths();
    eq(P.supp.b,2,'exactly the token count');
    eq(P.supp.l,3,'Lost Pile');
  });
});

test('autumn: Ram, Governing, Secrets, Oaths and 1 Lore in order',()=>{
  stubbed((G)=>{
    board(G);const P=player(G,{herald:-1});
    G.sim.cw=3;G.sim.co={relics:0,secrets:0,oaths:0};
    solo.autumn();I.AG.solGovern();
    eq(G.sim.co.secrets,1,'governed');
    eq(P.lore,1,'Lore');
  });
});

test('menu: day and autumn steps call the matching procedures',()=>{
  stubbed((G)=>{
    board(G);const P=player(G,{herald:-1});
    G.sim.cw=3;G.sim.co={relics:0,secrets:0,oaths:0};
    G.sim.main=0;G.sim.side=[];G.sim.deck=[5];G.sim.briar=[0,0,0];
    G.clash.cards={1:[119]};
    solo.menu({step:'day',restrict:[]},G);
    eq(G.sim.main,0,'day with empty restrict does nothing');
    solo.menu({step:'autumn'},G);I.AG.solGovern();
    eq(P.lore,1,'autumn ran');
  });
});

test('winter: with an empty Site every 2 Lore becomes 1 Influence',()=>{
  stubbed((G,rec)=>{
    board(G);player(G,{lore:5,site:[]});
    solo.winter();
    eq(rec.gains,[[1,1,'the Root Cellar'],[1,1,'the Root Cellar']],'two Influence');
    eq(G.pl[1].lore,1,'one Lore left');
  });
});

test('winter: a Site that still has cards pays nothing',()=>{
  stubbed((G,rec)=>{
    board(G);player(G,{lore:5,site:[120]});
    solo.winter();
    eq(rec.gains,[],'nothing');
    eq(G.pl[1].lore,5,'Lore kept');
  });
});

test('cleanup: Map Supporters go 3 to the board and the rest lost; Thorns and Briars shuffled to the deck end; cards used',()=>{
  stubbed((G)=>{
    board(G);const P=player(G,{herald:2,supp:{b:0,l:0,x:[2,0,0],r:[2,0,0]}});
    G.sim.main=4;G.sim.side=[7];G.sim.briar=[5,0,6];G.sim.deck=[9];
    G.sim.will=[1];G.sim.cw=3;G.sim.root=[0];G.sim.cr=2;
    solo.cleanup();
    eq(P.herald,-1,'herald cleared');
    eq(P.supp.b,3,'3 to board');
    eq(P.supp.l,1,'rest to Lost Pile');
    eq(P.supp.x,[0,0,0],'Map emptied');
    eq(P.supp.r,[0,0,0],'Regions emptied');
    eq(G.sim.deck,[9,4,7,5,6],'deck gets main, side, Briars at end');
    eq(G.sim.main,0,'main reset');
    eq(G.sim.side,[],'side reset');
    eq(G.sim.briar,[0,0,0],'briars reset');
    eq(G.sim.will,[1,3],'Will card used');
    eq(G.sim.root,[0,2],'Root card used');
    eq(G.sim.cw,-1,'cw reset');
    eq(G.sim.cr,-1,'cr reset');
  });
});

// ---- Thorns that change Strength, traits and commands (real engine, no stubs)

// A scene with Thorn n open and a Briar in Region 0 only.
function thornScene(n){
  const G=scene();
  G.sim.main=n;G.sim.side=[];G.sim.briar=[9,0,0];
  return G;
}
// Puts card id alone in Region r's Active row (removed from the other Regions).
function place(G,id,r){
  for(const R of G.reg)R.up=R.up.filter(x=>x!==id);
  G.reg[r].up.push(id);
}
// A player's basic card with a printed Invulnerable or Resilient, found in the data.
function innateCard(){
  for(let k=0;k<14;k++){
    const d=I.cdef(k);
    if((d.tr||[]).some(t=>t==='inv'||t==='res'))return k;
  }
  throw new Error('no basic card with inv or res');
}

test('Thorn 1 Bare Spikes: Bramble card next to a Briar gains Deadly, not elsewhere',()=>{
  const G=thornScene(1);
  place(G,101,0);
  ok(I.eff(101).cm.deadly,'Deadly in Region 0');
  place(G,101,1);
  ok(!I.eff(101).cm.deadly,'no Deadly in Region 1');
});

test('Thorn 2 Thick Bark: Bramble card next to a Briar gains Invulnerable, not elsewhere',()=>{
  const G=thornScene(2);
  // Hedge Captain (105) has no printed Invulnerable, so it gains it only next to a Briar.
  place(G,105,0);
  ok(I.eff(105).tr.has('inv'),'Invulnerable in Region 0');
  place(G,105,1);
  ok(!I.eff(105).tr.has('inv'),'no Invulnerable in Region 1');
});

test('Thorn 5 Tall Growth: +3 Strength next to a Briar, not elsewhere',()=>{
  const G=thornScene(5);
  eq(solo.strength(0),3,'+3 in Region 0');
  eq(solo.strength(1),0,'none in Region 1');
});

test('Thorn 7 Tangled Feet: no Rally or Retreat next to a Briar, not elsewhere',()=>{
  const G=thornScene(7);
  place(G,101,0);
  eq(solo.allows(0,'cmd:rally',{card:101}),false,'Rally blocked in Region 0');
  eq(solo.allows(0,'cmd:retreat',{card:101}),false,'Retreat blocked in Region 0');
  eq(solo.allows(0,'cmd:ambush',{card:101}),true,'Ambush not affected');
  place(G,101,1);
  eq(solo.allows(0,'cmd:rally',{card:101}),true,'Rally allowed in Region 1');
});

test('Thorn 10 Wall of Green: +5 Strength next to a Briar, not elsewhere',()=>{
  const G=thornScene(10);
  eq(solo.strength(0),5,'+5 in Region 0');
  eq(solo.strength(1),0,'none in Region 1');
});

test('Thorn 12 Heavy Hearts: Herald Reward doubled next to a Briar, not elsewhere',()=>{
  stubbed((G,rec)=>{
    G.sim.main=12;G.sim.side=[];G.sim.briar=[9,0,0];
    player(G,{herald:0});G.pl[0].herald=-1;
    eq(solo.mult(0),2,'doubled in Region 0');
    eq(solo.mult(1),1,'single in Region 1');
    solo.heraldReward(0);
    eq(rec.gains,[[1,2,'Herald Reward']],'Influence doubled in Region 0');
    rec.gains=[];
    G.pl[1].herald=2;
    solo.heraldReward(2);
    eq(rec.gains,[[1,1,'Herald Reward']],'Influence single in Region 1');
  });
});

test('Thorn 16 Rust and Rot: printed Invulnerable and Resilient lost next to a Briar, not elsewhere',()=>{
  const id=innateCard();
  const t=I.cdef(id).tr.find(x=>x==='inv'||x==='res');
  const G=thornScene(16);
  place(G,id,0);
  ok(!I.eff(id).tr.has(t),'lost in Region 0');
  place(G,id,1);
  ok(I.eff(id).tr.has(t),'kept in Region 1');
});

test('Thorn 19 No Way Through: no Ambush or Flank next to a Briar, not elsewhere',()=>{
  const G=thornScene(19);
  place(G,101,0);
  eq(solo.allows(0,'cmd:ambush',{card:101}),false,'Ambush blocked in Region 0');
  eq(solo.allows(0,'cmd:flank',{card:101}),false,'Flank blocked in Region 0');
  eq(solo.allows(0,'cmd:rally',{card:101}),true,'Rally not affected');
  place(G,101,1);
  eq(solo.allows(0,'cmd:flank',{card:101}),true,'Flank allowed in Region 1');
});

test('Thorn 21 Overgrown Paths: no Location Reward on the arrow side next to a Briar, not elsewhere',()=>{
  const G=thornScene(21);
  G.sim.cw=3; // Will 3: arrow R, so odd Locations
  eq(solo.blocked(0,1),true,'R side of Region 0 blocked');
  eq(solo.blocked(0,0),false,'L side of Region 0 open');
  eq(solo.blocked(0,3),false,'Region 1 open');
});

test('Thorn 24 All of Them: Bramble cards next to a Briar count as Followers, not elsewhere',()=>{
  const G=thornScene(24);
  place(G,105,0);
  ok(I.eff(105).fol,'Follower in Region 0');
  place(G,105,1);
  ok(!I.eff(105).fol,'not a Follower in Region 1');
});

test('Thorn 5 and 10 together give +8 Strength next to a Briar',()=>{
  const G=thornScene(5);
  G.sim.side=[10];
  eq(solo.strength(0),8,'3 + 5');
  eq(solo.strength(1),0,'none in Region 1');
});

// Whole games: one computer player (seat 0, level normal, one world a decision) against the Bramble (seat 1), factions in turn, seeds 1-40.
test('WHOLE GAMES: 40 solo games finish in Round 5 with invariants clean after every move',()=>{
  const FACS=['nobility','clans','uprising','gathering'];
  const t0=Date.now();
  let wins=0,games=0,sumMe=0,sumBr=0;
  const problems=[];
  for(let seed=1;seed<=40;seed++){
    const faction=FACS[(seed-1)%FACS.length];
    const G=TB.newGame({players:[{faction,name:'Computer'}],seed});
    let n=0;
    while(G.phase!=='over'){
      if(n++>20000){problems.push('seed '+seed+': no end after 20000 decisions');break}
      const p=TB.pending(G);
      if(!p){problems.push('seed '+seed+': stalled in '+G.phase+' '+G.step);break}
      const s=p.seats[0];
      const r=TB.apply(G,TB.AI.choose(G,s,'normal',{samples:1}));   // the planner of the hint, with the least thinking
      if(!r||!r.ok){problems.push('seed '+seed+': move refused: '+(r&&r.err));break}
      const inv=TB.invariants(G);
      if(inv.length){problems.push('seed '+seed+': invariant after move: '+inv.slice(0,2).join('; '));break}
    }
    games++;
    if(G.phase==='over'){
      if(G.round!==5)problems.push('seed '+seed+': ended in Round '+G.round);
      if(G.over.winner===0)wins++;
      sumMe+=G.pl[0].inf;sumBr+=G.pl[1].inf;
    }
  }
  const secs=(Date.now()-t0)/1000;
  console.log('WHOLE GAMES: '+games+' games in '+secs.toFixed(1)+' s; computer win rate '+(100*wins/games).toFixed(1)+'% ('+wins+'/'+games+'); average score computer '+(sumMe/games).toFixed(1)+', Bramble '+(sumBr/games).toFixed(1));
  if(problems.length)throw new Error(problems.slice(0,3).join(' | '));
  ok(secs<60,'took '+secs.toFixed(1)+' s, over 60 s');
});

console.log('solo tests: '+passed+' passed, '+failed+' failed');
process.exit(failed?1:0);
