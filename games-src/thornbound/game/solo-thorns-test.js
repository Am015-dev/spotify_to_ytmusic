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

console.log(pass+' passed, '+fail+' failed');
process.exit(fail?1:0);
