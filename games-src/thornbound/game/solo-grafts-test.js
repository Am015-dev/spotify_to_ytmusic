// Tests for the difficulty grafts at the start of a solo game (side a / side b).
const TB=require('./src/data.js');require('./src/solo-data.js');require('./src/engine.js');require('./src/solo.js');require('./src/ai.js');const I=TB.internal;

// A two-seat game: the human (seat 0) and the Bramble. sim holds the solo options (grafts, x4, sab).
function fresh(sim){
  const G=TB.newGame({players:[{faction:'clans',name:'Reedfolk'}],seed:5,sim:sim||{}});
  I.setG(G);G.q=null;G.ag=[];
  return G;
}
// The human seat: every seat in the order except the Bramble.
function human(G){return G.order.find(q=>q!==G.sim.s);}
// Identity shuffle: keeps the set-up order so the counts are exact.
const same=a=>a;

function ok(c,m){if(!c)throw new Error(m||'assertion failed');}

let pass=0,fail=0;
function T(name,fn){
  try{fn();pass++;console.log('ok '+name);}
  catch(e){fail++;console.log('FAIL '+name+': '+e.message);}
}

// ---- Grafts 12, 13, 14, 16, 21, 27 (side a / side b): scene with a known Will card (3: Regions 0,1,2, arrow R).
(function(){
function scene(o){const G=TB.newGame(Object.assign({players:[{faction:'clans',name:'Reedfolk'}],seed:5},o||{}));I.setG(G);G.q=null;G.ag=[];G.sim.main=2;G.sim.side=[];G.sim.briar=[0,0,0];G.sim.cw=3;G.sim.cr=0;return G}

// Graft 12: gates. 12a: the Bramble's own claim is blocked; 12b: a player's claim is blocked.
T('G12a',()=>{
  const G=scene();G.sim.g={12:'a'};G.sim.gates=[4,5,0];
  ok(TB.solo.gate(4,true),'own claim at gate 4 not blocked');
  ok(!G.sim.gates.includes(4),'gate 4 not removed');
  ok(!TB.solo.gate(5,false),'player claim blocked under 12a');
  ok(TB.solo.gate(0,true),'gate 0 not blocked');
});
T('G12b',()=>{
  const G=scene();G.sim.g={12:'b'};G.sim.gates=[4,5,0];
  ok(TB.solo.gate(4,false),'player claim at gate 4 not blocked');
  ok(!G.sim.gates.includes(4),'gate 4 not removed');
  ok(!TB.solo.gate(5,true),'own claim blocked under 12b');
});

// Graft 13: the Will card. Without 13b the front card is taken; 13b takes the end.
T('G13a',()=>{
  const G=scene();G.sim.g={13:'a'};G.sim.cw=-1;G.sim.will=[5,6,7];
  TB.solo.open();
  ok(G.sim.cw===5,'cw is '+G.sim.cw+', want 5');
  ok(G.sim.will.join()==='6,7','will is '+G.sim.will.join());
});
T('G13b',()=>{
  const G=scene();G.sim.g={13:'b'};G.sim.cw=-1;G.sim.will=[5,6,7];
  TB.solo.open();
  ok(G.sim.cw===7,'cw is '+G.sim.cw+', want 7');
  ok(G.sim.will.join()==='5,6','will is '+G.sim.will.join());
  TB.solo.cleanup();
  ok(G.sim.will[0]===7,'cleanup puts the card at the front, will is '+G.sim.will.join());
  const v=TB.solo.view(G.sim,[],[[],[],[]]);
  ok(v.nextWill===null,'nextWill is not null with 13b');
});

// Graft 14: the Root card. 14a opens it with the Will card; 14b takes it from the end in spring.
T('G14a',()=>{
  const G=scene();G.sim.g={14:'a'};G.sim.cr=-1;G.sim.root=[4,5];
  TB.solo.open();
  ok(G.sim.cr===4,'cr is '+G.sim.cr+', want 4');
});
T('G14b',()=>{
  const G=scene();G.sim.g={14:'b'};G.sim.cr=-1;G.sim.root=[4,5,6];
  TB.solo.spring();
  ok(G.sim.cr===6,'cr is '+G.sim.cr+', want 6');
  TB.solo.cleanup();
  ok(G.sim.root[0]===6,'cleanup puts the card at the front, root is '+G.sim.root.join());
  const v=TB.solo.view(G.sim,[],[[],[],[]]);
  ok(v.nextRoot===null,'nextRoot is not null with 14b');
});

// Graft 16a: the action sol:stores readies one used Tactic, +2 cache, once a Round.
T('G16a',()=>{
  const G=scene();G.sim.g={16:'a'};G.sim.cache=0;
  const h=human(G),P=G.pl[h];
  P.tac[0].ex=true;
  TB.test.run(G,[['menus',{step:'spring',i:G.order.indexOf(h)}]]);
  const m=TB.moves(G,h).find(x=>x.a==='sol:stores');
  ok(m,'sol:stores not offered');
  TB.apply(G,m);
  ok(G.sim.cache===2,'cache is '+G.sim.cache+', want 2');
  ok(!TB.moves(G,h).some(x=>x.a==='sol:stores'),'sol:stores offered twice in a Round');
});

// Graft 21: Fair Wind. 21a: the last player places the Herald; 21b: the Herald follows the Root card.
T('G21a',()=>{
  const G=scene();G.sim.g={21:'a'};
  const h=human(G),P=G.pl[G.sim.s];
  TB.solo.herald();
  const m=TB.moves(G,h).find(x=>x.k==='l3');
  ok(m,'Herald location 3 not offered to the last player');
  TB.apply(G,m);
  ok(P.herald===3,'herald is '+P.herald+', want 3');
});
T('G21b',()=>{
  const G=scene();G.sim.g={21:'b'};
  const P=G.pl[G.sim.s];
  TB.solo.spring();
  const want=2*TB.SOLO.ROOT[0].r[0]+(TB.SOLO.WILL[3].a==='R'?1:0);
  ok(P.herald===want,'herald is '+P.herald+', want '+want);
});

// Graft 27: the first bid. 27a: each player gets 1 Influence; 27b: the Bramble gets 1.
T('G27a',()=>{
  const G=scene();G.sim.g={27:'a'};const s=G.sim.s,h=human(G);
  const before=G.pl[h].inf,bs=G.pl[s].inf;
  TB.solo.first(h);
  ok(G.pl[h].inf===before+1,'player inf is '+G.pl[h].inf+', want '+(before+1));
  TB.solo.first(s);
  ok(G.pl[s].inf===bs,'the Bramble gained Influence under 27a');
});
T('G27b',()=>{
  const G=scene();G.sim.g={27:'b'};const s=G.sim.s,h=human(G);
  const bs=G.pl[s].inf,before=G.pl[h].inf;
  TB.solo.first(s);
  ok(G.pl[s].inf===bs+1,'the Bramble inf is '+G.pl[s].inf+', want '+(bs+1));
  TB.solo.first(h);
  ok(G.pl[h].inf===before,'a player gained Influence under 27b');
});

// Whole games: 60 seeds, factions in turn, the AI on both sides; the invariants hold after every move.
T('GRAFT GAMES',()=>{
  const FAC=['nobility','clans','uprising','gathering'];
  let a=0,b=0;
  for(let seed=1;seed<=60;seed++){
    const fac=FAC[(seed-1)%FAC.length];
    const G=TB.newGame({players:[{faction:fac,name:'Test'}],seed,sim:{random:4}});
    I.setG(G);
    let guard=0;
    while(G.phase!=='over'){
      const seat=TB.pending(G).seats[0];
      TB.apply(G,TB.AI.choose(G,seat,'normal'));
      const inv=TB.invariants(G);
      ok(!inv||inv.length===0,'seed '+seed+': invariants '+JSON.stringify(inv));
      if(++guard>20000)throw new Error('seed '+seed+': game does not end');
    }
    a+=G.pl[human(G)].inf;b+=G.pl[G.sim.s].inf;
  }
  console.log('average Influence: player '+(a/60).toFixed(1)+', Bramble '+(b/60).toFixed(1));
});
})();

// ---- Graft 1: the Bramble's board of Supporters (a: 1, b: 5).
T('G1a',()=>{
  const G=fresh({grafts:['1a']});const P=G.pl[G.sim.s];
  ok(TB.solo.has(1,'a'),'has(1,a) is false');
  ok(P.supp.b===1,'board is '+P.supp.b+', want 1');
});
T('G1b',()=>{
  const G=fresh({grafts:['1b']});const P=G.pl[G.sim.s];
  ok(P.supp.b===5,'board is '+P.supp.b+', want 5');
});

// ---- Graft 3: hand size (a: 7, b: 5).
T('G3a',()=>{
  const G=fresh({});const s=G.sim.s,p=human(G),Q=G.pl[p];
  G.sim.g={3:'a'};Q.hs=6;Q.hand=[0];Q.deck=[1,2];
  TB.solo.start();
  ok(Q.hs===7,'hs is '+Q.hs+', want 7');
  ok(Q.hand.join()==='0,1','hand is '+Q.hand.join()+', want 0,1');
  ok(Q.deck.join()==='2','deck is '+Q.deck.join()+', want 2');
  void s;
});
T('G3b',()=>{
  const G=fresh({});const p=human(G),Q=G.pl[p];
  G.sim.g={3:'b'};Q.hand=[0,1,2,3,4,5,13];Q.deck=[];
  TB.solo.start();
  ok(Q.hs===5,'hs is '+Q.hs+', want 5');
  ok(Q.hand.length===6,'hand has '+Q.hand.length+' cards, want 6');
  ok(Q.hand.includes(13),'the Heir left the hand');
  ok(Q.deck[0]===5,'deck top is '+Q.deck[0]+', want 5');
});

// ---- Graft 4: Head Start (a: each player gets x4, b: the Bramble gets 2*x4).
T('G4a',()=>{
  const G=fresh({});const p=human(G),Q=G.pl[p];
  G.sim.g={4:'a'};G.sim.x4=2;
  const before=Q.inf;
  TB.solo.start();
  ok(Q.inf-before===2,'player gained '+(Q.inf-before)+', want 2');
});
T('G4b',()=>{
  const G=fresh({});const P=G.pl[G.sim.s];
  G.sim.g={4:'b'};G.sim.x4=2;
  const before=P.inf;
  TB.solo.start();
  ok(P.inf-before===4,'Bramble gained '+(P.inf-before)+', want 4');
});

// ---- Graft 8b: two Thorns at set-up, one more in year().
T('G8b',()=>{
  const G=fresh({});const p=human(G);
  G.sim.g={8:'b'};G.sim.main=11;G.sim.side=[];G.sim.deck=[12,13];G.fav.h=p;
  TB.solo.start();
  ok(G.sim.main===11,'main is '+G.sim.main+', want 11');
  ok(G.sim.side.join()==='12','side is '+G.sim.side.join()+', want 12');
  TB.solo.year();
  ok(G.sim.side.join()==='12,13','after year side is '+G.sim.side.join()+', want 12,13');
});

// ---- Graft 9: the Bramble first (a) or last (b) in the turn order.
T('G9a',()=>{
  const G=fresh({});const s=G.sim.s,p=human(G);
  G.sim.g={9:'a'};G.order=[p,s];
  TB.solo.start();
  ok(G.order[0]===s,'order is '+G.order.join()+', want the Bramble first');
});
T('G9b',()=>{
  const G=fresh({});const s=G.sim.s,p=human(G);
  G.sim.g={9:'b'};G.order=[s,p];
  TB.solo.start();
  ok(G.order[G.order.length-1]===s,'order is '+G.order.join()+', want the Bramble last');
});

// ---- Graft 10: the top card of the deck and the top Site card swap places.
T('G10a',()=>{
  const G=fresh({});const P=G.pl[G.sim.s];
  G.sim.g={10:'a'};P.deck=[7,8];P.site=[9];
  TB.solo.start();
  ok(P.site.join()==='7,9','site is '+P.site.join()+', want 7,9');
  ok(P.deck.join()==='8','deck is '+P.deck.join()+', want 8');
  ok(G.sim.site===2,'sim.site is '+G.sim.site+', want 2');
});
T('G10b',()=>{
  const G=fresh({});const P=G.pl[G.sim.s];
  G.sim.g={10:'b'};P.deck=[9];P.site=[7,8];
  TB.solo.start();
  ok(P.deck.join()==='7,9','deck is '+P.deck.join()+', want 7,9');
  ok(P.site.join()==='8','site is '+P.site.join()+', want 8');
  ok(G.sim.site===1,'sim.site is '+G.sim.site+', want 1');
});

// ---- Graft 16b: Tactics of each player start exhausted-free (ex) as set by sim.sab.
T('G16b',()=>{
  const G=fresh({});const Q=G.pl[human(G)];
  Q.tac.forEach(t=>{t.ex=false;});
  G.sim.g={16:'b'};G.sim.sab=2;
  TB.solo.start();
  const n=Q.tac.filter(t=>t.ex).length;
  ok(n===2,'ex tactics: '+n+', want 2');
});

// ---- Graft 29: the Bramble's advanced cards (a: 1, b: 5).
T('G29a',()=>{
  const q=TB.solo.setup(0,same,{grafts:['29a']});
  ok(q.site.length===1,'site is '+q.site.length+', want 1');
  ok(q.burned.length===7,'burned is '+q.burned.length+', want 7');
});
T('G29b',()=>{
  const q=TB.solo.setup(0,same,{grafts:['29b']});
  ok(q.site.length===5,'site is '+q.site.length+', want 5');
  ok(q.burned.length===3,'burned is '+q.burned.length+', want 3');
});

// ---- Grafts of its economy: 2, 5, 6, 7, 8a, 11, 20, 24, 25, 26, 30 (side a / side b).
// A Thorn with n Briars (its printed count), a Kingdom Card of a suit, a Bramble tier list, a Will card with a steal.
function thornWith(n){const i=TB.SOLO.THORNS.findIndex(t=>t.briars===n);return i<0?null:i+1;}
function kcOf(suit){for(let k=1;k<80;k++){let d=null;try{d=I.KCD(k);}catch(e){d=null;}if(d&&d.suit===suit)return k;}return -1;}
function tierIds(t){const out=[];for(let k=0;k<20;k++)if(TB.SOLO.CARDS[k].tier===t)out.push(k);return out;}
function stWill(){for(let i=0;i<TB.SOLO.WILL.length;i++)if(TB.SOLO.WILL[i].st)return i;return -1;}

// Graft 2: spring() places one Briar less (at least 1) or one more (at most 3).
T('G2a',()=>{
  const G=fresh({});const sim=G.sim;const th=thornWith(2);ok(th,'no Thorn with 2 Briars');
  sim.g={2:'a'};sim.main=th;sim.root=[0];sim.cr=-1;sim.briar=[0,0,0];sim.deck=[20,21,22,23,24];
  TB.solo.spring();
  const n=sim.briar.filter(x=>x).length;
  ok(n===1,'briars '+n+', want 1');
});
T('G2b',()=>{
  const G=fresh({});const sim=G.sim;const th=thornWith(1);ok(th,'no Thorn with 1 Briar');
  sim.g={2:'b'};sim.main=th;sim.root=[0];sim.cr=-1;sim.briar=[0,0,0];sim.deck=[20,21,22,23,24];
  TB.solo.spring();
  const n=sim.briar.filter(x=>x).length;
  ok(n===2,'briars '+n+', want 2');
});

// Graft 5: Site of Power costs 1 less (at least 1) or 1 more, only above 0.
T('G5a',()=>{
  const G=fresh({});G.sim.g={5:'a'};
  ok(TB.solo.cost(3)===2,'cost 3 is '+TB.solo.cost(3)+', want 2');
  ok(TB.solo.cost(1)===1,'cost 1 is '+TB.solo.cost(1)+', want 1');
  ok(TB.solo.cost(0)===0,'cost 0 is '+TB.solo.cost(0)+', want 0');
});
T('G5b',()=>{
  const G=fresh({});G.sim.g={5:'b'};
  ok(TB.solo.cost(3)===4,'cost 3 is '+TB.solo.cost(3)+', want 4');
  ok(TB.solo.cost(0)===0,'cost 0 is '+TB.solo.cost(0)+', want 0');
});

// Graft 6: lore() needs 4 Lore (a) or 2 (b) for a Site card.
T('G6a',()=>{
  const G=fresh({});const P=G.pl[G.sim.s];
  G.sim.g={6:'a'};P.site=[14];P.deck=[];P.lore=0;
  TB.solo.lore(3);
  ok(P.site.length===1,'a card was bought at 3 Lore');
  TB.solo.lore(1);
  ok(P.site.length===0,'no card bought at 4 Lore');
  ok(P.deck[0]===14,'deck top is '+P.deck[0]+', want 14');
});
T('G6b',()=>{
  const G=fresh({});const P=G.pl[G.sim.s];
  G.sim.g={6:'b'};P.site=[14];P.deck=[];P.lore=0;
  TB.solo.lore(2);
  ok(P.site.length===0,'no card bought at 2 Lore');
  ok(P.deck[0]===14,'deck top is '+P.deck[0]+', want 14');
});

// Graft 7: bonus() pays nothing (a) or runs twice (b).
T('G7a',()=>{
  const G=fresh({});const P=G.pl[G.sim.s];
  G.sim.g={7:'a'};G.sim.cw=3;const k=kcOf('relics');ok(k>0,'no relics Kingdom Card');
  P.ks=[{kc:k,occ:null},null,null];
  const before=P.inf;TB.solo.bonus();
  ok(P.inf-before===0,'gained '+(P.inf-before)+', want 0');
});
T('G7b',()=>{
  const G=fresh({});const P=G.pl[G.sim.s];
  G.sim.g={7:'b'};G.sim.cw=3;const k=kcOf('relics');ok(k>0,'no relics Kingdom Card');
  P.ks=[{kc:k,occ:null},null,null];
  const before=P.inf;TB.solo.bonus();
  ok(P.inf-before===2,'gained '+(P.inf-before)+', want 2');
});

// Graft 8a: loc(2) gives 1 more Influence and never moves the Favour.
T('G8a',()=>{
  const G=fresh({});const P=G.pl[G.sim.s];const h=human(G);
  G.sim.g={8:'a'};G.fav.h=h;G.fav.u=3;
  const before=P.inf;TB.solo.loc(2);
  ok(P.inf-before===TB.SOLO.LOC[2][0]+1,'gained '+(P.inf-before)+', want '+(TB.SOLO.LOC[2][0]+1));
  ok(G.fav.h===h,'the Favour moved to '+G.fav.h);
});

// Graft 11: a draw that reshuffles loses one random tier-3 card (a), or tier 1 (else tier 2) (b).
T('G11a',()=>{
  const G=fresh({});const s=G.sim.s,P=G.pl[s];
  G.sim.g={11:'a'};
  const t3=tierIds(3);ok(t3.length,'no tier 3 card');
  const lost=s*100+t3[0],keep=s*100+tierIds(1)[0];
  P.deck=[];P.disc=[lost,keep];
  const got=TB.solo.draw();
  ok(G.lost.includes(lost),'the tier-3 card is not in the Lost Pile');
  ok(got===keep,'draw returned '+got+', want '+keep);
});
T('G11b',()=>{
  const G=fresh({});const s=G.sim.s,P=G.pl[s];
  G.sim.g={11:'b'};
  const t2=tierIds(2),t1=tierIds(1),t3=tierIds(3);ok(t2.length&&t1.length&&t3.length,'missing tier card');
  // A tier-1 card goes to the Lost Pile.
  P.deck=[];P.disc=[s*100+t1[0],s*100+t2[0]];
  const got=TB.solo.draw();
  ok(G.lost.includes(s*100+t1[0]),'the tier-1 card is not in the Lost Pile');
  ok(got===s*100+t2[0],'draw returned '+got+', want the tier-2 card');
  // With no tier-1 card, a tier-2 card goes to the Lost Pile.
  P.deck=[];P.disc=[s*100+t2[0],s*100+t3[0]];
  const got2=TB.solo.draw();
  ok(G.lost.includes(s*100+t2[0]),'the tier-2 card is not in the Lost Pile');
  ok(got2===s*100+t3[0],'second draw returned '+got2+', want the tier-3 card');
});

// Graft 20: govern() puts nothing (a) or two tokens (b).
T('G20a',()=>{
  const G=fresh({});G.sim.g={20:'a'};G.sim.cw=3;G.sim.co={relics:0,secrets:0,oaths:0};
  const suit=TB.SOLO.SUIT_OF_REGION[TB.SOLO.WILL[3].r[0]];
  TB.solo.govern();
  ok(G.sim.co[suit]===0,'tokens '+G.sim.co[suit]+', want 0');
});
T('G20b',()=>{
  const G=fresh({});G.sim.g={20:'b'};G.sim.cw=3;G.sim.co={relics:0,secrets:0,oaths:0};
  const suit=TB.SOLO.SUIT_OF_REGION[TB.SOLO.WILL[3].r[0]];
  TB.solo.govern();
  ok(G.sim.co[suit]===2,'tokens '+G.sim.co[suit]+', want 2');
});

// Graft 24: winter() needs 3 Lore (a) or 1 (b) for 1 Influence.
T('G24a',()=>{
  const G=fresh({});const P=G.pl[G.sim.s];
  G.sim.g={24:'a'};P.site=[];P.lore=5;
  const before=P.inf;TB.solo.winter();
  ok(P.inf-before===1,'gained '+(P.inf-before)+', want 1');
  ok(P.lore===2,'lore is '+P.lore+', want 2');
});
T('G24b',()=>{
  const G=fresh({});const P=G.pl[G.sim.s];
  G.sim.g={24:'b'};P.site=[];P.lore=3;
  const before=P.inf;TB.solo.winter();
  ok(P.inf-before===3,'gained '+(P.inf-before)+', want 3');
  ok(P.lore===0,'lore is '+P.lore+', want 0');
});

// Graft 25: bid() never steals (a) or always tries to steal (b).
function stealScene(side){
  const G=fresh({});const sim=G.sim,s=sim.s,p=human(G),Q=G.pl[p],P=G.pl[s];
  const w=stWill();ok(w>=0,'no Will card with a steal');
  const suit=TB.SOLO.SUIT_OF_REGION[TB.SOLO.WILL[w].r[0]];
  const k=kcOf(suit);ok(k>0,'no Kingdom Card of '+suit);
  sim.g={25:side};sim.will=[w];sim.cw=-1;
  G.bstr[s]=9;G.road=[0,0,0,0];
  Q.ks=[{kc:k,occ:p*100+2},null,null];
  P.bid=s*100+50+1;
  return {G,Q,P,k};
}
T('G25a',()=>{
  const {Q,k}=stealScene('a');
  TB.solo.bid();
  ok(Q.ks[0]&&Q.ks[0].kc===k,'the Kingdom Card was stolen');
});
T('G25b',()=>{
  const {P,Q,k}=stealScene('b');
  TB.solo.bid();
  ok(Q.ks[0]===null,'the Kingdom Card was not stolen');
  ok(P.ks.some(x=>x&&x.kc===k),'the Bramble does not hold the stolen card');
});

// Graft 26: autumn Lore is 0 (a) or 2 (b).
T('G26a',()=>{
  const G=fresh({});const P=G.pl[G.sim.s];TB.solo.init();
  G.sim.g={26:'a'};G.sim.cw=3;G.sim.cr=0;G.sim.co={relics:0,secrets:0,oaths:0};P.site=[];P.lore=0;
  TB.internal.AG.solGovern({});
  ok(P.lore===0,'lore is '+P.lore+', want 0');
});
T('G26b',()=>{
  const G=fresh({});const P=G.pl[G.sim.s];TB.solo.init();
  G.sim.g={26:'b'};G.sim.cw=3;G.sim.cr=0;G.sim.co={relics:0,secrets:0,oaths:0};P.site=[];P.lore=0;
  TB.internal.AG.solGovern({});
  ok(P.lore===2,'lore is '+P.lore+', want 2');
});

// Graft 30: seeds count 3 less (at least 1) or 3 more; the printed value stays on seedUsed.
T('G30a',()=>{
  const G=fresh({});const s=G.sim.s;G.sim.g={30:'a'};G.sim.used=[];
  const id=s*100+50+5;
  ok(I.cdef(id).s===2,'seed value '+I.cdef(id).s+', want 2');
  ok(I.cdef(s*100+50+2).s===1,'seed 2 value is not at least 1');
  I.seedUsed(id);
  ok(G.sim.used.includes(5),'seedUsed did not keep the printed value 5');
});
T('G30b',()=>{
  const G=fresh({});const s=G.sim.s;G.sim.g={30:'b'};
  const id=s*100+50+5;
  ok(I.cdef(id).s===8,'seed value '+I.cdef(id).s+', want 8');
});

// ---- Graft 15: a tie of a player and the Bramble (a: first tied player on the Order Track, b: the Bramble); equal Influence ranks likewise.
T('G15a',()=>{
  const G=fresh({});const s=G.sim.s,p=human(G);
  G.sim.g={15:'a'};G.order=[s,p];
  const w=TB.solo.tie15([s,p]);
  ok(w.length===1&&w[0]===p,'tie winners '+w.join()+', want the player '+p);
  ok(TB.solo.rank15(p,s)<0,'equal Influence: the player does not rank first');
});
T('G15b',()=>{
  const G=fresh({});const s=G.sim.s,p=human(G);
  G.sim.g={15:'b'};G.order=[p,s];
  const w=TB.solo.tie15([p,s]);
  ok(w.length===1&&w[0]===s,'tie winners '+w.join()+', want the Bramble '+s);
  ok(TB.solo.rank15(p,s)>0,'equal Influence: the Bramble does not rank after the player');
});

// ---- Graft 17: Supporters count 2 each for players (a) or the Bramble (b).
function strengthScene(){
  const G=fresh({});const s=G.sim.s,p=human(G);
  G.clash={r:0,parts:[p,s],cards:{[p]:[],[s]:[]},bonus:{}};
  return {G,s,p};
}
T('G17a',()=>{
  const {G,p}=strengthScene();
  G.sim.g={17:'a'};G.pl[p].supp.r[0]=2;
  const v=I.clashStrength(p);
  ok(v===4,'player strength '+v+', want 4 (2 Supporters at 2 each)');
});
T('G17b',()=>{
  const {G,s}=strengthScene();
  G.sim.g={17:'b'};G.pl[s].supp.r[0]=2;
  const v=I.clashStrength(s);
  ok(v===4,'Bramble strength '+v+', want 4 (2 Supporters at 2 each)');
});

// ---- Graft 18: Heirs are Invulnerable (a: players' Heirs; b: the Bramble's Heirs, which go back to the deck top without a token at Winter).
T('G18a',()=>{
  const G=fresh({});const p=human(G);
  G.sim.g={18:'a'};TB.test.put(G,p*100+13,'up',0);
  ok(I.eff(p*100+13).tr.has('inv'),'the player Heir is not Invulnerable');
});
T('G18b',()=>{
  const G=fresh({});const s=G.sim.s;
  G.sim.g={18:'b'};TB.test.put(G,s*100+109-100,'up',0);
  ok(I.eff(s*100+9).tr.has('inv'),'the Bramble Heir is not Invulnerable');
  G.pl[s].deck=[];
  TB.solo.heirReturn();
  ok(G.pl[s].deck[0]===s*100+9,'the Heir without a token is not on top of the deck');
  ok(!G.reg[0].up.includes(s*100+9),'the Heir is still Active');
});

// ---- Graft 19: Heirs are Deadly (a: players' Heirs; b: the Bramble's Heirs).
T('G19a',()=>{
  const G=fresh({});const p=human(G);
  G.sim.g={19:'a'};TB.test.put(G,p*100+13,'up',0);
  ok(I.eff(p*100+13).cm.deadly,'the player Heir is not Deadly');
});
T('G19b',()=>{
  const G=fresh({});const s=G.sim.s;
  G.sim.g={19:'b'};TB.test.put(G,s*100+9,'up',0);
  ok(I.eff(s*100+9).cm.deadly,'the Bramble Heir is not Deadly');
});

// ---- Graft 22: a: the Bramble's cards lose Resilient; b: with Deadly, a card is Invulnerable.
T('G22a',()=>{
  const G=fresh({});const s=G.sim.s;
  G.sim.g={22:'a'};TB.test.put(G,s*100+9,'up',0);
  ok(!I.eff(s*100+9).tr.has('res'),'the Bramble card is still Resilient');
});
T('G22b',()=>{
  const G=fresh({});const s=G.sim.s;
  G.sim.g={22:'b'};TB.test.put(G,s*100+8,'up',0);
  const e=I.eff(s*100+8);
  ok(e.cm.deadly,'precondition: the card is not Deadly');
  ok(e.tr.has('inv'),'the Deadly Bramble card is not Invulnerable');
});

// ---- Graft 23: the Herald reward is nothing (a) or twice (b).
function heraldScene(){
  const G=fresh({});const s=G.sim.s,P=G.pl[s];
  G.sim.cw=3;G.sim.co={relics:0,secrets:0,oaths:0};
  P.herald=0;G.agI=0;
  return {G,P};
}
T('G23a',()=>{
  const {G,P}=heraldScene();
  G.sim.g={23:'a'};
  const before=P.inf;
  TB.solo.heraldReward(0);
  ok(P.inf-before===0,'gained '+(P.inf-before)+', want 0');
});
T('G23b',()=>{
  const {G,P}=heraldScene();
  G.sim.g={23:'b'};
  const before=P.inf;
  TB.solo.heraldReward(0);
  ok(P.inf-before===2,'gained '+(P.inf-before)+', want 2');
});

// ---- Graft 28: after a Night with an Eliminated card (a: each player chooses; b: by the wish suit).
T('G28a',()=>{
  const G=fresh({});const s=G.sim.s,p=human(G);
  G.sim.g={28:'a'};G.sim.cw=3;G.agI=0;
  TB.solo.solFallen();
  const asks=G.ag.filter(x=>x.h==='sol28');
  ok(asks.length===1&&asks[0].d.seat===p,'queued '+asks.length+' sol28 steps, want one for the player');
  void s;
});
T('G28b',()=>{
  const G=fresh({});const s=G.sim.s,P=G.pl[s];
  G.sim.g={28:'b'};G.sim.cw=3;G.agI=0;
  P.lore=0;const before=P.inf;
  TB.solo.solFallen();
  // Will card 3's top wish is secrets: the Bramble gains 1 Lore, no Influence.
  ok(P.lore===1,'lore is '+P.lore+', want 1');
  ok(P.inf===before,'Influence changed by '+(P.inf-before)+', want 0');
});

console.log(pass+' passed, '+fail+' failed');
process.exit(fail?1:0);
