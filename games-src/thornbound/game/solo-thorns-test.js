// Tests for the Thorns that act at Night and at the result of a Clash (solo.js: afterNight, tied18, decided).
const TB=require('./src/data.js');require('./src/solo-data.js');require('./src/engine.js');require('./src/solo.js');require('./src/ai.js');
const I=TB.internal;

function scene(thorn,briars){
  const G=TB.newGame({players:[{faction:'clans',name:'Reedfolk'}],seed:5});
  I.setG(G);G.q=null;G.ag=[];
  G.sim.main=thorn;G.sim.side=[];G.sim.briar=briars;G.sim.cw=3;G.sim.cr=0;
  return G;
}

// The Bramble seat and the single player seat (player card ids 0..18 belong to seat 0).
function seats(G){
  const s=G.sim.s;
  const p=G.order.find(q=>q!==s);
  return {s,p};
}

function clash(G,r,parts,cards){
  G.clash={r,parts,first:true,cards,added:[],used:{},bonus:{},n:1,skip:false,winner:-1,tot:{}};
  return G.clash;
}

let pass=0,fail=0;
function check(name,cond){
  if(cond){pass++;console.log('ok   '+name);}
  else{fail++;console.log('FAIL '+name);}
}

const co=G=>G.sim.co;
const total=G=>co(G).relics+co(G).secrets+co(G).oaths;

// ---- Thorn 4 (Sweet Scent): the Bramble wins and takes Influence per token on the top wish's suit.
// Region 0 with cw=3 has the suit 'secrets' (Will card 3: Regions 0,1,2 suits secrets, oaths, relics).
{
  const G=scene(4,[1,0,0]);
  const {s,p}=seats(G);
  co(G).secrets=2;
  G.pl[s].inf=0;
  clash(G,0,[s,p],{[s]:[],[p]:[]});
  TB.solo.decided(s);
  check('Thorn 4 won: the Bramble gains 2 Influence for 2 tokens on its wish suit',G.pl[s].inf===2);
}
// Thorn 4 lost: a player wins, the Council gets one more token on the wish suit.
{
  const G=scene(4,[1,0,0]);
  const {s,p}=seats(G);
  co(G).secrets=2;
  const before=total(G);
  clash(G,0,[s,p],{[s]:[],[p]:[]});
  TB.solo.decided(p);
  check('Thorn 4 lost: one token is added to the Council',total(G)===before+1&&co(G).secrets===3);
}

// ---- Thorn 8 (Creeping Gain): won gives 1 Influence.
{
  const G=scene(8,[1,0,0]);
  const {s,p}=seats(G);
  G.pl[s].inf=0;
  clash(G,0,[s,p],{[s]:[],[p]:[]});
  TB.solo.decided(s);
  check('Thorn 8: won gives exactly 1 Influence',G.pl[s].inf===1);
}

// ---- Thorn 13 (Heavy Burden): a player burns one Site card of its own.
{
  const G=scene(13,[1,0,0]);
  const {s,p}=seats(G);
  TB.test.put(G,15,'site');
  TB.test.put(G,16,'site');
  G.pl[p].lore=2;
  const before=G.pl[p].site.length;
  clash(G,0,[s,p],{[s]:[],[p]:[]});
  TB.solo.decided(p);
  check('Thorn 13 site: the player burns one Site card',G.pl[p].site.length===before-1);
}
// Thorn 13 empty site: the player's Lore becomes 0.
{
  const G=scene(13,[1,0,0]);
  const {s,p}=seats(G);
  G.pl[p].site=[];
  G.pl[p].lore=2;
  clash(G,0,[s,p],{[s]:[],[p]:[]});
  TB.solo.decided(p);
  check('Thorn 13 empty site: the player Lore becomes 0',G.pl[p].lore===0);
}

// ---- Thorn 17 (The Great Tree): won gives 3 Influence and 3 Lore.
{
  const G=scene(17,[1,0,0]);
  const {s,p}=seats(G);
  G.pl[s].inf=0;G.pl[s].lore=0;G.pl[s].site=[];
  clash(G,0,[s,p],{[s]:[],[p]:[]});
  TB.solo.decided(s);
  check('Thorn 17: won gives 3 Influence and 3 Lore',G.pl[s].inf===3&&G.pl[s].lore===3);
}

// ---- Thorn 18 (Tie Back): a single player win is turned into a tie (tied18).
{
  const G=scene(18,[1,0,0]);
  const {s,p}=seats(G);
  clash(G,0,[s,p],{[s]:[],[p]:[]});
  check('Thorn 18: a single player win counts as a tie in the first Clash',TB.solo.tied18(p)===true);
  check('Thorn 18: the Bramble win is not a tie',TB.solo.tied18(s)===false);
  G.clash.n=2;
  check('Thorn 18: the second Clash is not a tie',TB.solo.tied18(p)===false);
}

// Thorn 18 through the clashTally step: the first Clash becomes a tie (no winner), the second keeps the player win.
{
  const G=scene(18,[1,0,0]);
  const {s,p}=seats(G);
  TB.test.put(G,13,'up',0);
  clash(G,0,[s,p],{[s]:[],[p]:[13]});
  G.clash.n=1;
  I.AG.clashTally();
  check('Thorn 18 step, first Clash: tied, nobody wins',G.clash.winner===-1);
  G.pl[p].inf=0;
  clash(G,0,[s,p],{[s]:[],[p]:[13]});
  G.clash.n=2;
  I.AG.clashTally();
  check('Thorn 18 step, second Clash: the player wins',G.clash.winner===p);
}

// ---- Thorn 23 (Looking Down): the Bramble's cards stronger than the best player card steal Influence.
// Player card 2 has Strength 1; Bramble cards 100 (3) and 105 (8) are both stronger, so 2 Influence is stolen.
{
  const G=scene(23,[1,0,0]);
  const {s,p}=seats(G);
  TB.test.put(G,2,'up',0);
  G.pl[p].inf=5;G.pl[s].inf=0;
  clash(G,0,[s,p],{[s]:[100,105],[p]:[2]});
  TB.solo.afterNight();
  check('Thorn 23: the Bramble steals 2 Influence from the player',G.pl[s].inf===2&&G.pl[p].inf===3);
}

// ---- Thorn 24 (All of Them): won gives 1 Influence.
{
  const G=scene(24,[1,0,0]);
  const {s,p}=seats(G);
  G.pl[s].inf=0;
  clash(G,0,[s,p],{[s]:[],[p]:[]});
  TB.solo.decided(s);
  check('Thorn 24: won gives exactly 1 Influence',G.pl[s].inf===1);
}

// ---- Day and Autumn Thorns (solo.js: dayThorns, autumn, and the question steps).
TB.solo.init();

// Thorn 3 (Deep Roots): the strongest Bramble card Active next to a Briar gets a token.
{
  const G=scene(3,[1,0,0]);
  TB.test.put(G,100,'up',0);TB.test.put(G,105,'up',0);
  TB.solo.autumn();
  check('Thorn 3: the strongest Bramble card in the Region gets a token',I.cm(105).tok===1&&!I.cm(100).tok);
}

// Thorn 6 (Fresh Shoots): without a tier 3 card in the Clash, a draw goes face-down.
{
  const G=scene(6,[1,0,0]);
  const {s,p}=seats(G);
  G.pl[s].deck=[];TB.test.put(G,103,'deck');
  clash(G,0,[s,p],{[s]:[100],[p]:[]});
  const before=G.reg[0].down.length;
  TB.solo.day();
  check('Thorn 6 no tier 3: a card is added face-down and to the Clash',G.reg[0].down.length===before+1&&G.reg[0].down.includes(103)&&G.clash.added.includes(103));
}
// Thorn 6 with a tier 3 card (109) in the Clash: nothing is drawn.
{
  const G=scene(6,[1,0,0]);
  const {s,p}=seats(G);
  G.pl[s].deck=[];TB.test.put(G,103,'deck');
  clash(G,0,[s,p],{[s]:[109],[p]:[]});
  const before=G.reg[0].down.length;
  TB.solo.day();
  check('Thorn 6 with tier 3: no card is drawn',G.reg[0].down.length===before&&G.pl[s].deck.includes(103));
}

// Thorn 9 (Torn Coats), enough hand cards: two Active cards in the Region, two hand cards are discarded.
{
  const G=scene(9,[1,0,0]);
  const {s,p}=seats(G);
  G.pl[p].hand=[];
  TB.test.put(G,0,'up',0);TB.test.put(G,1,'up',0);
  clash(G,0,[s,p],{[s]:[],[p]:[0,1]});
  TB.test.put(G,2,'hand');TB.test.put(G,3,'hand');TB.test.put(G,4,'hand');
  TB.test.run(G,[['solTorn',{seat:p}]]);
  check('Thorn 9 enough: the player is asked to discard 2 hand cards',G.q&&G.q.h==='solTorn'&&G.q.min===2&&G.q.max===2);
  I.SELH.solTorn(p,[2,3],{seat:p,need:2});
  check('Thorn 9 enough: the chosen hand cards are discarded and nothing more is asked',G.pl[p].disc.includes(2)&&G.pl[p].disc.includes(3)&&G.pl[p].hand.length===1&&!G.ag.some(x=>x.h==='solTorn2'));
}
// Thorn 9, too few hand cards: the rest is discarded from the Active cards in the Region.
{
  const G=scene(9,[1,0,0]);
  const {s,p}=seats(G);
  G.pl[p].hand=[];
  TB.test.put(G,0,'up',0);TB.test.put(G,1,'up',0);
  clash(G,0,[s,p],{[s]:[],[p]:[0,1]});
  TB.test.put(G,4,'hand');
  TB.test.run(G,[['solTorn',{seat:p}]]);
  check('Thorn 9 too few: the player is asked to discard the 1 hand card',G.q&&G.q.h==='solTorn'&&G.q.min===1&&G.q.max===1);
  I.SELH.solTorn(p,[4],{seat:p,need:2});
  check('Thorn 9 too few: one more Active card is queued',G.ag.some(x=>x.h==='solTorn2'&&x.d.n===1));
  TB.test.run(G,[['solTorn2',{seat:p,n:1}]]);
  check('Thorn 9 too few: the player picks one Active card in the Region',G.q&&G.q.h==='solTorn2'&&G.q.max===1);
  I.SELH.solTorn2(p,[0]);
  check('Thorn 9 too few: the chosen Active card is discarded',G.pl[p].disc.includes(0)&&!G.reg[0].up.includes(0));
}

// Thorn 11 (Whispering Leaves): an Active card of the player is sent to the Lost Pile.
{
  const G=scene(11,[1,0,0]);
  const {s,p}=seats(G);
  TB.test.put(G,0,'up',0);
  TB.test.run(G,[['sol11',{seat:p,r:0}]]);
  const mv=TB.moves(G,p).find(m=>m.k==='a0');
  check('Thorn 11 card: the Active card can be sent to the Lost Pile',!!mv);
  TB.apply(G,mv);
  check('Thorn 11 card: the card is in the Lost Pile',G.lost.includes(0));
}
// Thorn 11 Council: no Active card, a Council card is discarded.
{
  const G=scene(11,[1,0,0]);
  const {s,p}=seats(G);
  G.council.relics=[];G.council.secrets=[];G.council.oaths=[];
  TB.test.put(G,5,'council','relics');
  TB.test.run(G,[['sol11',{seat:p,r:0}]]);
  const mv=TB.moves(G,p).find(m=>m.k==='k5');
  check('Thorn 11 Council: the Council card can be discarded',!!mv);
  TB.apply(G,mv);
  check('Thorn 11 Council: the card leaves the Council',!G.council.relics.includes(5)&&G.pl[p].disc.includes(5));
}
// Thorn 11 nothing: no card to choose, the Bramble gains 2 Influence.
{
  const G=scene(11,[1,0,0]);
  const {s,p}=seats(G);
  G.council.relics=[];G.council.secrets=[];G.council.oaths=[];
  G.pl[s].inf=0;
  TB.test.run(G,[['sol11',{seat:p,r:0}]]);
  check('Thorn 11 nothing: the Bramble gains 2 Influence',G.pl[s].inf===2&&!G.q);
}

// Thorn 14 (Morning Dew): with an Active Bramble card next to a Briar, it gains 3 Lore.
{
  const G=scene(14,[1,0,0]);
  const {s,p}=seats(G);
  TB.test.put(G,100,'up',0);
  G.pl[s].site=[];G.pl[s].lore=0;
  TB.solo.autumn();
  check('Thorn 14: the Bramble gains 3 Lore',G.pl[s].lore===3);
}

// Thorn 15 (Black Night): the player's Active card in the Region goes to the Lost Pile.
{
  const G=scene(15,[1,0,0]);
  const {s,p}=seats(G);
  TB.test.put(G,0,'up',0);
  TB.solo.autumn();
  check('Thorn 15: a step is queued for the player in the Region',G.ag.some(x=>x.h==='sol15'&&x.d.seat===p&&x.d.r===0));
  TB.test.run(G,[['sol15',{seat:p,r:0}]]);
  check('Thorn 15: the player is asked which card goes to the Lost Pile',G.q&&G.q.t==='pick');
  TB.apply(G,TB.moves(G,p).find(m=>m.k==='c0'));
  check('Thorn 15: the chosen card is in the Lost Pile',G.lost.includes(0));
}

// Thorn 20 (Swallowed): the player's Clash cards of Strength 4 or less go to the Lost Pile.
{
  const G=scene(20,[1,0,0]);
  const {s,p}=seats(G);
  clash(G,0,[s,p],{[s]:[100],[p]:[2,12]});
  TB.solo.day();
  check('Thorn 20: the weak card (Strength 1) goes to the Lost Pile',G.lost.includes(2));
  check('Thorn 20: the strong card (Strength 9) stays',!G.lost.includes(12));
}

// Thorns 5, 3 and 14 open at once: Tall Growth (main), Deep Roots and Morning Dew (side).
{
  const G=scene(5,[1,0,0]);
  const {s,p}=seats(G);
  G.sim.side=[3,14];
  TB.test.put(G,100,'up',0);TB.test.put(G,105,'up',0);
  G.pl[s].site=[];G.pl[s].lore=0;
  TB.solo.autumn();
  check('Thorns 5, 3, 14 open: the strongest card gets a token and the Bramble gains 3 Lore',I.cm(105).tok===1&&!I.cm(100).tok&&G.pl[s].lore===3);
}

console.log(pass+' passed, '+fail+' failed');
process.exit(fail?1:0);
