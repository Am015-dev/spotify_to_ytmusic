const TB=require('./src/data.js');require('./src/solo-data.js');require('./src/engine.js');require('./src/solo.js');require('./src/ai.js');const I=TB.internal;
function scene(o){const G=TB.newGame(Object.assign({players:[{faction:'clans',name:'Reedfolk'}],seed:5},o||{}));I.setG(G);G.q=null;G.ag=[];G.sim.main=2;G.sim.side=[];G.sim.briar=[0,0,0];G.sim.cw=3;G.sim.cr=0;return G}
const S=TB.SOLO,SO=TB.solo;
const sh=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));const x=a[i];a[i]=a[j];a[j]=x}return a};
let pass=0,fail=0;
function check(name,ok,info){if(ok){pass++;console.log('ok   '+name)}else{fail++;console.log('FAIL '+name+(info!==undefined?' ('+JSON.stringify(info)+')':''))}}

// Play a whole game against the Bramble with the computer choosing for every seat.
function play(G){
  let n=0;
  while(!G.over&&G.q&&n<20000){
    n++;
    let moved=false;
    for(const s of G.q.seats.slice()){
      const mv=TB.AI.choose(G,s,'easy');
      if(mv){TB.apply(G,mv);moved=true;break}
    }
    if(!moved)break;
  }
  return !!G.over;
}

// Ready-made opponents: the set-up follows the preset and the printed Bite; three whole games each.
function preset(id,nm){
  const p=S.PRESETS.find(x=>x.id===id);
  const G=TB.newGame({players:[{faction:'clans',name:'Reedfolk'}],seed:5,sim:{preset:id}});
  check(nm+': printed Bite',G.sim.bite===p.bite,G.sim.bite);
  check(nm+': grafts from the preset',JSON.stringify(Object.keys(G.sim.g).map(Number).sort((a,b)=>a-b))===JSON.stringify((p.grafts||[]).map(t=>+/^\d+/.exec(t)[0]).sort((a,b)=>a-b)));
  let done=0;
  for(const seed of [1,2,3]){
    const H=TB.newGame({players:[{faction:'clans',name:'Reedfolk'}],seed,sim:{preset:id}});
    if(play(H)){
      done++;
      const r=H.over.solo;
      check(nm+' game '+seed+': result stored',!!r&&r.bite===H.sim.bite-H.sim.cache,r);
    }
  }
  check(nm+': 3 whole games finish',done===3,done);
}
preset('hedge','O preset hedge');
preset('weed','O preset weed');
preset('oak','O preset oak');
preset('shade','O preset shade');
preset('seed','O preset seed');

// Aims of the presets, judged on a finished win (set by hand).
function aimScene(id,infP,infS){
  const G=scene();const s=G.sim.s;const p=G.order.find(q=>q!==s);
  G.sim.preset=id;G.sim.bite=5;G.sim.cache=0;G.pl[p].inf=infP;G.pl[s].inf=infS;
  G.over={winner:p,ranking:[p,s],scores:[],bonus:{},tieBreak:null};
  return {G,p,s};
}
{const {G}=aimScene('hedge',25,0);check('O preset hedge: aim at lead 20 or more',TB.solo.result().aim===true);}
{const {G}=aimScene('hedge',19,0);check('O preset hedge: no aim below lead 20',TB.solo.result().aim===false);}
{const {G}=aimScene('weed',10,0);check('O preset weed: aim without Secret Stores',TB.solo.result().aim===true);}
{const {G}=aimScene('weed',10,0);G.sim.cache=2;check('O preset weed: no aim with Secret Stores',TB.solo.result().aim===false);}
{const {G,p}=aimScene('oak',10,0);G.pl[p].site=[];check('O preset oak: no aim with an empty Site',TB.solo.result().aim===false);}
{const {G,p}=aimScene('oak',10,0);G.pl[p].site=[12];check('O preset oak: aim with a card on the Site',TB.solo.result().aim===true);}
{const {G}=aimScene('shade',10,0);check('O preset shade: no aim without Votes',TB.solo.result().aim===false);G.sim.co={relics:1,secrets:0,oaths:0};TB.test.put(G,1,'council','relics');check('O preset shade: more Votes in all than tokens reach it, one Council is enough',TB.solo.result().aim===true,TB.votes(G,0,'relics'));}
{const {G}=aimScene('seed',10,0);check('O preset seed: aim at lead 10 or more',TB.solo.result().aim===true);}
{const {G}=aimScene('seed',9,0);check('O preset seed: no aim below lead 10',TB.solo.result().aim===false);}

// Bite: Thorns and advanced cards.
check('O bite: 7 Thorns +1, 12 Thorns +4 (at most), 4 Thorns -2, 6 Thorns 0',SO.bite({thorns:[1,2,3,4,5,6,7]})===1&&SO.bite({thorns:[1,2,3,4,5,6,7,8,9,10,11,12]})===4&&SO.bite({thorns:[21,22,23,24]})===-2&&SO.bite({thorns:[19,20,21,22,23,24]})===0);
check('O bite: 5 adv give +2 (at most 2)',SO.bite({adv:[12,13,14,15,16]})===2,SO.bite({adv:[12,13,14,15,16]}));
check('O bite: 2 adv give -2',SO.bite({adv:[12,13]})===-2,SO.bite({adv:[12,13]}));
check('O bite: graft 29a ignores the adv count (its own -4 only)',SO.bite({grafts:['29a'],adv:[12,13]})===S.GRAFTS[28].a.bite,SO.bite({grafts:['29a'],adv:[12,13]}));
check('O bite: graft 4a minus x4, 4b plus x4',SO.bite({grafts:['4a'],x4:3})===-3&&SO.bite({grafts:['4b'],x4:3})===3,SO.bite({grafts:['4b'],x4:3}));
check('O bite: graft 16b adds 2*sab',SO.bite({grafts:['16b'],sab:2})===S.GRAFTS[15].b.bite+4,SO.bite({grafts:['16b'],sab:2}));

// Random Grafts: n different ones, a random side each.
{
  const o=SO.options({random:4},sh);
  const nums=o.grafts.map(t=>+/^\d+/.exec(t)[0]);
  check('O random: 4 grafts',o.grafts.length===4,o.grafts);
  check('O random: all different and 1..30',new Set(nums).size===4&&nums.every(n=>n>=1&&n<=30),nums);
  check('O random: each has side a or b',o.grafts.every(t=>/^\d+[ab]$/.test(t)),o.grafts);
  const b=SO.setup(1,sh,{random:4});
  check('O random: set-up uses those grafts',Object.keys(b.sim.g).length===4,b.sim.g);
}

// Trophies, metals and scores.
{
  const G=scene();const s=G.sim.s;const p=G.order.find(q=>q!==s);
  G.sim.bite=10;G.sim.cache=0;G.pl[p].inf=12;G.pl[s].inf=0;
  G.over={winner:p,ranking:[p,s],scores:[],bonus:{},tieBreak:null};
  const r=TB.solo.result();
  check('O trophy: bite 10 gives Rose',r.trophy==='Rose',r);
  check('O trophy: lead 12 gives bronze',r.metal==='bronze',r);
}
{
  const G=scene();const s=G.sim.s;const p=G.order.find(q=>q!==s);
  G.sim.bite=10;G.sim.cache=0;G.pl[p].inf=0;G.pl[s].inf=0;
  G.over={winner:s,ranking:[s,p],scores:[],bonus:{},tieBreak:null};
  check('O trophy: no win gives no trophy',TB.solo.result().trophy===null);
}
{
  const G=scene();const s=G.sim.s;const p=G.order.find(q=>q!==s);
  G.sim.bite=10;G.sim.cache=0;G.pl[p].inf=5;G.pl[s].inf=5;
  G.over={winner:p,ranking:[p,s],scores:[],bonus:{},tieBreak:'order'};
  check('O trophy: lead 0 is wooden',TB.solo.result().metal==='wooden');
}
{
  const G=scene();const s=G.sim.s;const p=G.order.find(q=>q!==s);
  G.sim.bite=10;G.sim.cache=0;G.pl[p].inf=12;G.pl[s].inf=0;
  G.over={winner:p,ranking:[p,s],scores:[],bonus:{},tieBreak:null};
  const r=TB.solo.result();
  check('O score: lead times bite with a win',r.score===120&&r.bite===10&&r.lead===12,r);
  check('O score: word from the scores',r.word==='excellent',r.word);
}
{
  const G=scene();const s=G.sim.s;const p=G.order.find(q=>q!==s);
  G.sim.bite=0;G.sim.cache=0;G.pl[p].inf=12;G.pl[s].inf=0;
  G.over={winner:p,ranking:[p,s],scores:[],bonus:{},tieBreak:null};
  check('O score: bite below 1 gives 0',TB.solo.result().score===0);
}
{
  const G=scene();const s=G.sim.s;const p=G.order.find(q=>q!==s);
  G.sim.bite=10;G.sim.cache=0;G.pl[p].inf=0;G.pl[s].inf=12;
  G.over={winner:s,ranking:[s,p],scores:[],bonus:{},tieBreak:null};
  check('O score: a loss gives 0',TB.solo.result().score===0);
}

// ---- Advanced set-up, more players against the Bramble, coop.
const FACT=['clans','nobility','uprising','gathering'];
const humans=n=>Array.from({length:n},(_,i)=>({faction:FACT[i%4],name:'P'+i}));
// Play on with the computer for every human seat; invariants are checked after every move.
function playChecked(G){
  let n=0;const bad=[];
  while(!G.over&&G.q&&n<20000){
    n++;let moved=false;
    for(const s of G.q.seats.slice()){
      const mv=TB.AI.choose(G,s,'easy');
      if(mv){TB.apply(G,mv);moved=true;const E=TB.invariants(G);if(E&&E.length)bad.push(E);break}
    }
    if(!moved)break;
  }
  return {over:!!G.over,bad};
}

// Advanced set-up: the Bramble is skipped in every step and gets a Kingdom Card with a seed.
{
  const G=TB.newGame({players:humans(1),seed:7,advanced:true,sim:{}});
  const s=G.sim.s,B=G.pl[s];
  let asked=false,n=0,atRound=null;
  while(G.round===0&&!G.over&&G.q&&n<2000){
    n++;
    if(G.q.seats.includes(s))asked=true;
    const who=G.q.seats.find(x=>x!==s);
    if(who===undefined)break;
    const mv=TB.AI.choose(G,who,'easy');
    if(!mv)break;
    TB.apply(G,mv);
  }
  atRound=B.ks[0];
  check('O advanced: the Bramble is never asked in set-up',!asked);
  check('O advanced: the Bramble holds a Kingdom Card with a seed',!!atRound&&typeof atRound.kc==='number'&&atRound.occ>=s*100+50&&atRound.occ<s*100+100,atRound);
  check('O advanced: the Bramble card is from the Kingdom deck',!!atRound&&!G.kdeck.includes(atRound.kc));
}

// Rival mode with 2 and 3 players (one Bramble seat added, 3 or 4 seats in all).
{const G=TB.newGame({players:humans(2),seed:3,sim:{mode:'rival'}});check('O rival 2: 3 seats, rival mode',G.pl.length===3&&G.sim.mode==='rival'&&G.order.includes(G.sim.s),G.pl.length);}
{const G=TB.newGame({players:humans(3),seed:3,sim:{mode:'rival'}});check('O rival 3: 4 seats, rival mode',G.pl.length===4&&G.sim.mode==='rival'&&G.order.includes(G.sim.s),G.pl.length);}

// Coop end: won only if every player has more Influence than the Bramble (Graft 15a: at least as much).
function coopEnd(n,bram,others,g15){
  const G=TB.newGame({players:humans(n),seed:4,sim:{mode:'coop'}});I.setG(G);
  const s=G.sim.s;G.pl.forEach(P=>{P.inf=0});G.pl[s].inf=bram;
  G.order.filter(q=>q!==s).forEach((q,i)=>{G.pl[q].inf=others[i]});
  if(g15)G.sim.g[15]=g15;
  I.endGame();
  return {G,s};
}
{const {G,s}=coopEnd(2,5,[10,9]);check('O coop won',G.over.coop.won===true&&G.over.winner!==s,G.over);}
{const {G,s}=coopEnd(2,5,[9,5]);check('O coop lost',G.over.coop.won===false&&G.over.winner===s,G.over);}
{const {G,s}=coopEnd(3,5,[9,4]);check('O coop lost: one player behind is enough',G.over.coop.won===false&&G.over.winner===s,G.over);}
{const {G,s}=coopEnd(2,5,[9,5],'a');check('O coop won: Graft 15a allows a tie',G.over.coop.won===true&&G.over.winner!==s,G.over);}

// Whole games: 10 seeds each with 2 and 3 players in both modes; invariants clean after every move.
for(const mode of ['rival','coop'])for(const n of [2,3])for(let seed=1;seed<=10;seed++){
  const G=TB.newGame({players:humans(n),seed,sim:{mode}});
  const r=playChecked(G);
  check(`O ${mode} ${n}p game ${seed}: finishes, invariants clean`,r.over&&r.bad.length===0,{over:r.over,bad:r.bad.length});
}

console.log(pass+' passed, '+fail+' failed');
process.exit(fail?1:0);
