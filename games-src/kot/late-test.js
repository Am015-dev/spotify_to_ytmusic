// the four later monsters: data against content/x15.json, one position per secret power, 10 computer games. node late-test.js
const fs = require('fs'), path = require('path');
let src = fs.readFileSync(path.join(__dirname, 'box-test.js'), 'utf8');
src = src.slice(0, src.indexOf("/* ================= the base box"));
const T = `
const facts=JSON.parse(fs.readFileSync(path.join(__dirname,'content/x15.json')));let bad=0,n=0;const ok=(id,v,w)=>{n++;if(J(v)!==J(w)){bad++;console.log('FAIL',id,J(v),'want',J(w))}};
for(const c of facts.cards)ok('data '+c.id,J(S('[EVO['+c.id+'].t,EVO['+c.id+'].w]')),J([c.t,c.w]));ok('count',facts.cards.length,32);
const G4=o=>game(Object.assign({n:4,ex:{m11:true},evo:true,m:[20,0,1,2]},o));
const mine=(e,i=0)=>{S('P('+i+').evo.push('+e+')')};
const R1=(f)=>{roll(f)};
G4();R1(['3','3','E','E','H','H']);ok(231,S('P(0).vp'),1);G4();S("G.phase='roll';G.dice=['3','3','E','E','H','H'].map(f=>({f,k:true}));G.tf=tfBase()");play(0,231);S('resolve()');ok('231',S('P(0).vp'),4);
for(const [e,f] of [[232,'1'],[234,'2']]){G4();mine(e);R1([f,f,'E','E','H','H']);ok(e,S('P(0).vp'),+f+1);}
G4();mine(233);rand(H1);S('hitSync(P(0),4,P(1),"claw");flushHits(()=>{})');ok(233,S('P(0).hp'),10);
G4();play(0,235);ok('235 put',S('P(0).tok.saw'),3);S("G.city=1;G.phase='roll';G.tf=tfBase();G.dice=['E','E','1','1','2','3'].map(f=>({f,k:true}));doAct(P(0),'saw');resolve()");ok('235 claw',J([S('P(1).hp'),S('P(0).tok.saw')]),J([9,2]));
G4();mine(236);set(0,{hp:7});start();ok('236a',S('P(0).en'),1);G4();mine(236);set(0,{hp:4});start();ok('236b',S('P(0).en'),2);
G4();S("G.phase='roll';G.dice=[];G.tf=tfBase()");play(0,237);ok(237,S('G.dice.length'),1);roll(['H','H','H','E','1','2']);ok('237 back',S('P(0).hand.includes(237)'),true);
G4();S('P(0).hand.push(238);P(0).human=false;hitSync(P(0),5,P(1),"claw");flushHits(()=>{})');ok(238,S('P(0).hp'),10);
const B=()=>G4({m:[21,0,1,2]});
B();S("G.phase='roll';G.dice=['1','1','1','E','E','H'].map(f=>({f,k:true}));G.tf=tfBase();G.rolls=rerollsOf(P(0))");play(0,241);S("doAct(P(0),'codee')");ok(241,S('G.dice[3].f'),'1');
B();S('P(0).hand.push(242);P(0).hp=0;deaths()');ok(242,J([S('P(0).hp'),S('P(0).en'),S('P(0).alive')]),J([4,2,true]));
B();mine(243);S("G.phase='roll';G.dice=['2','E','E','H','1','1'].map(f=>({f,k:true}));G.tf=tfBase();doAct(P(0),'hd');doAct(P(0),'hd')");ok(243,S("G.dice.filter(d=>d.f==='E').length"),3);
B();mine(244);S('G.city=1');R1(['E','E','1','1','2','3']);ok(244,S('P(1).hp'),9);
B();S('G.city=1');S("G.phase='roll'");play(0,245);ok(245,J([S('P(0).vp'),S('G.city')]),J([2,-1]));
B();mine(246);R1(['C','1','1','2','2','3']);ok('246 one city',S('P(0).en'),0);B();mine(246);S('G.city=0');R1(['C','1','1','2','2','3']);ok(246,S('P(0).en'),3);
B();S('G.city=1');play(0,247);ok(247,all('hp'),J([8,10,8,8]));
B();mine(248);set(0,{en:3});S('P(0).human=false;hitSync(P(0),3,P(1),"claw");flushHits(()=>{})');ok(248,J([S('P(0).hp'),S('P(0).en')]),J([8,2]));
const M=()=>G4({m:[22,0,1,2]});
M();mine(251);R1(['1','1','1','E','E','H']);ok(251,all('hp'),J([10,9,10,9]));
M();mine(252,0);S('G.city=1');S('leaveCity(P(1),"yield");boxYield(P(1),P(2));flushHits(()=>{})');ok(252,S('P(1).hp'),9);
M();mine(253);rand(H1);S('P(0).hp=0;deaths()');ok(253,J([S('P(0).hp'),S('P(0).alive')]),J([2,true]));
M();S('P(1).hand.push(221);P(2).evo.push(232)');play(0,254);ok(254,J([S('P(1).hand.length+P(2).evo.length'),S('P(0).evo.length')]),J([0,0]));
M();mine(255);R1(['1','1','1','E','E','H']);end();ok(255,all('hp').slice(3,4)!=='',true);ok('255 loss',S('P(2).hp'),8);
M();set(1,{en:5});set(2,{en:2});play(0,256);ok(256,all('en'),J([2,2,2,1]));
M();play(0,257);ok(257,all('hp'),J([10,8,8,8]));
M();S('G.city=1');S("G.phase='roll';G.dice=[];G.tf=tfBase()");play(0,258);S("G.dice=['2','2','E','E','1','1'].map(f=>({f,k:true}));resolve()");ok(258,S('P(1).hp'),8);
const A=()=>G4({m:[23,0,1,2]});
A();mine(261);S('G.city=1');R1(['E','E','E','E','1','2']);ok(261,S('P(1).hp'),8);
A();S('G.city=0');S("G.phase='roll';G.dice=['H','H','E','E','1','2'].map(f=>({f,k:true}));G.tf=tfBase()");play(0,262);S('resolve()');ok(262,S('P(0).vp'),2);
A();mine(263);S("G.phase='roll';G.dice=['C','E','E','H','1','1'].map(f=>({f,k:true}));G.tf=tfBase();doAct(P(0),'vib1')");ok(263,S('G.dice[0].f'),'1');
A();mine(264);S('G.city=1');ans({'Stay or yield':'stay'});R1(['C','1','1','2','2','3']);ok(264,S('P(1).hp'),7);
A();S("G.phase='roll';G.dice=['1','1','1','1','1','1'].map(f=>({f,k:true}));G.tf=tfBase();G.rolls=0");play(0,265);ok(265,S('G.rolls'),2);
A();mine(266);R1(['H','H','H','E','1','2']);ok(266,all('hp'),J([10,9,9,9]));
A();mine(267);rand(C1);S('G.city=1');R1(['C','C','C','E','1','2']);ok(267,S('P(1).hp')<=7,true);
A();S("G.phase='roll';G.dice=['1','1','2','2','3','3'].map(f=>({f,k:true}));G.tf=tfBase()");play(0,268);S('resolve()');ok(268,S('P(0).vp'),6);
console.log((bad?'FAIL ':'PASS ')+(n-bad)+'/'+n);
let done=0;for(let s=1;s<=10;s++){try{S('Math.random=()=>_mathRandom()');DEAL({n:4,ex:{m11:true},evo:true,seed:s});S('G.pl.forEach((p,k)=>{p.m=20+k;p.edeck=shuffle(evoDeckOf(p.m));p.hand=[];p.human=false})');S('G.pl.forEach(p=>p.hand.push(p.edeck.pop()));UI.busy=false;if(G.phase!=="roll")startTurn()');
  let i=0;for(;i<4000&&!S('!!G.winner');i++){S('UI.busy=false;aiStep()')}const bads=S('checkInvariants()');if(S('!!G.winner')&&!bads.length)done++;else console.log('game',s,'turn',S('G.turn'),S('G.phase'),J(bads))}catch(e){console.log('game',s,e.stack.slice(0,300))}}
console.log('games finished '+done+'/10, winners ok');`;
eval(src + T);
