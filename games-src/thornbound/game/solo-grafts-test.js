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
  G.sim.g={8:'b'};G.sim.main=0;G.sim.side=[];G.sim.deck=[11,12,13];G.fav.h=p;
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

console.log(pass+' passed, '+fail+' failed');
process.exit(fail?1:0);
