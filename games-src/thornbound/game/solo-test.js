// Plain node tests for the Bramble solo rules. Run: node games-src/thornbound/game/solo-test.js
require('./src/data.js');
require('./src/solo-data.js');
require('./src/engine.js');
require('./src/solo.js');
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
  // root[0]=2 -> ROOT[2].back=1
  eq(solo.back({root:[2]}),1,'back');
  eq(solo.back({root:[0]}),S.ROOT[0].back,'back from data');
});

// ---- seat: one player with 2 seats, Bramble first, Supporters and Lost Pile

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

console.log('solo tests: '+passed+' passed, '+failed+' failed');
process.exit(failed?1:0);
