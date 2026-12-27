/* ================= four later monsters (switch m11): 8 secret powers each, numbers and limits as printed (content/x15.json); names and looks ours.
   Their figures and drawn faces are those of earlier monsters in new colours (art: whose figure). boxes.js / engine.js call late*() ================= */
MONS.push(
 {n:'Sicklehop',c:'#4fb54a',d:'Hedge mantis with scythes where hands should be',box:'m11',art:19},
 {n:'Brickbite',c:'#e8a21c',d:'Builder who knocks down more than gets built',box:'m11',art:11},
 {n:'Redmane',c:'#d8402f',d:'Big red ape who wants everything shared out',box:'m11',art:15},
 {n:'Ampwyrm',c:'#b83fc4',d:'Dragon who plays every song at full volume',box:'m11',art:4});
MEVO.push(18,19,20,21);
[18,19,20,21].forEach((g,i)=>EVODECK[g]=[1,2,3,4,5,6,7,8].map(k=>230+i*10+k));
[18,19,20,21].forEach(g=>EVOOLD[g]=[]);
Object.assign(EVO,{
 /* Sicklehop */
 231:{n:'Bug Parade',t:'T',w:'roll',x:'Add a 3 to your roll.'},
 232:{n:'Reaping Arms',t:'P',w:'perm',x:'Add a 1 to your roll.'},
 233:{n:'Leaf Coat',t:'P',w:'perm',x:'When you would lose hearts, roll a die for each one. Every heart rolled saves 2 of them.'},
 234:{n:'Roach Plague',t:'P',w:'perm',x:'Add a 2 to your roll.'},
 235:{n:'Buzz Saw',t:'P',w:'perm',x:'Put 3 energy on this card. Once per turn move 1 off it to add a claw. A heart die may put 1 energy back instead of healing you.'},
 236:{n:'Hungry Season',t:'P',w:'perm',x:'At the start of your turn with fewer than 8 hearts, gain 1 energy; with fewer than 5, gain 2 instead.'},
 237:{n:'Locust Cloud',t:'T',w:'roll',x:'Roll 1 extra die this turn. While this card is discarded, three hearts bring it back to your hand.'},
 238:{n:'Shell Guard',t:'T',w:'react',x:'Play when you would lose hearts: you lose no hearts until the end of this turn.'},
 /* Brickbite */
 241:{n:'Secret Code',t:'T',w:'roll',x:'Play before your first reroll: this turn you may use a 1 as energy, and energy as a 1 or a claw.'},
 242:{n:'Second Run',t:'T',w:'react',x:'When you drop to 0 hearts: go back to 4 hearts, gain 2 energy and play on.'},
 243:{n:'Sharper Picture',t:'P',w:'perm',x:'Once per turn you may turn one 1 or 2 into energy.'},
 244:{n:'Shell Bounce',t:'P',w:'perm',x:'If you roll at least two energy, add a claw.'},
 245:{n:'Fast Finish',t:'T',w:'now',x:'Play while outside the city: gain 2 stars, and the monsters in the city must yield.'},
 246:{n:'Spoils',t:'P',w:'perm',x:'If your claws make two or more monsters lose hearts, gain 1 energy for each of them.'},
 247:{n:'Wall Smasher',t:'T',w:'now',x:'Every monster outside the city, you too, loses 2 hearts.'},
 248:{n:'Hard Hat',t:'P',w:'perm',x:'When another monster claws you, you may pay 1 energy to lose 1 heart less.'},
 /* Redmane */
 251:{n:'Gamma Cannon',t:'P',w:'perm',x:'Each set of three of a face you roll: the monsters on your left and right lose 1 heart.'},
 252:{n:'Red Curtain',t:'P',w:'perm',x:'When another monster yields the city, it loses 1 heart.'},
 253:{n:'Stubborn Machine',t:'P',w:'perm',x:'When you drop to 0 hearts, roll 3 dice. With a heart among them you stay in, on 2 hearts.'},
 254:{n:'Open Files',t:'P',w:'now',x:'Use it when you like on your turn: discard it, and every other monster discards one secret power from its hand or table.'},
 255:{n:'Work Crews',t:'P',w:'perm',x:'If you roll three 1s, then at the end of your turn every other monster loses 1 heart for each star you gained this turn.'},
 256:{n:'Fair Shares',t:'T',w:'now',x:'Collect all energy from all monsters, then deal it out one at a time, clockwise from you.'},
 257:{n:'Red Morning',t:'T',w:'now',x:'Every other monster loses 2 hearts.'},
 258:{n:'Star Rocket',t:'T',w:'roll',x:'Each 2 you roll this turn also adds a claw.'},
 /* Ampwyrm */
 261:{n:'Rocket Chorus',t:'P',w:'perm',x:'If you roll four of a kind, add 2 claws.'},
 262:{n:'Street Concert',t:'T',w:'roll',x:'Play while in the city: each heart you roll this turn gains 1 star.'},
 263:{n:'Wobble Note',t:'P',w:'perm',x:'Once per turn you may turn one claw into a 1 or a 2.'},
 264:{n:'Elbow Jets',t:'P',w:'perm',x:'A monster you claw that does not yield the city loses 2 more hearts.'},
 265:{n:'New Theme Song',t:'T',w:'roll',x:'Play before resolving: pick up all your dice and roll them three times again.'},
 266:{n:'Cyclone Wings',t:'P',w:'perm',x:'If you roll at least three hearts, every other monster loses 1 heart.'},
 267:{n:'Fame Cannon',t:'P',w:'perm',x:'If you roll at least three claws, roll a die. 1: take a power card. 2: gain 1 star. 3: lose 1 heart. Claw: add a claw. Heart: draw a secret power. Energy: gain 2 energy.'},
 268:{n:'Clean Sweep',t:'T',w:'roll',x:'Play when you roll two 1s, two 2s and two 3s: gain 5 stars.'}});
Object.assign(EVOG,{231:'A free 3 this turn',232:'A free 1 every turn',233:'Hearts you roll save 2 damage each',234:'A free 2 every turn',235:'Energy on the saw becomes claws',236:'Low on hearts? Free energy',237:'One more die this turn',238:'Lose no hearts this turn',
 241:'Swap 1s, energy and claws freely',242:'Come back from a K.O. with 4 ♥',243:'Once a turn, a 1 or 2 becomes energy',244:'Two energy: +1 claw',245:'2 ★ and the city must empty',246:'Hit two or more: 1 ⚡ each',247:'Everyone outside loses 2 ♥',248:'Pay 1 ⚡: lose 1 ♥ less',
 251:'Triples hurt your neighbours',252:'Yielding costs them 1 ♥',253:'A K.O. may not take',254:'Everyone else drops a secret power',255:'Three 1s: your stars hurt them',256:'Deal all the energy out again',257:'Everyone else loses 2 ♥',258:'Each 2 is also a claw',
 261:'Four of a kind: +2 claws',262:'Hearts score stars in the city',263:'Once a turn, a claw becomes 1 or 2',264:'Stayers lose 2 more ♥',265:'Three fresh rolls',266:'Three hearts hurt everyone else',267:'Three claws: a prize die',268:'1 1 2 2 3 3 scores 5 ★'});
Object.assign(EVOV,{231:3,232:4,233:5,234:4,235:4,236:3,237:2,238:4,241:3,242:5,243:4,244:4,245:4,246:3,247:3,248:4,251:4,252:3,253:4,254:3,255:3,256:3,257:4,258:3,261:3,262:3,263:3,264:4,265:3,266:4,267:4,268:2});
Object.assign(AIWAIT,{256:p=>{const O=others(p),t=p.en+O.reduce((a,q)=>a+q.en,0);return Math.ceil(t/(O.length+1))<=p.en},254:p=>!others(p).some(q=>q.evo.length+q.hand.length),247:p=>inCity(p.i)?false:p.hp<=4,245:()=>false});
const twos=c=>['1','2','3'].every(f=>c[f]>=2);
function lateUsable(p,e){const roll=G.phase==='roll'&&p===cur();switch(e){case 241:return roll&&G.rolls>=rerollsOf(p);case 245:return p===cur()&&!inCity(p.i);case 262:return roll&&inCity(p.i);case 268:return roll&&twos(counts());case 254:return p===cur()}}
/* returns true when it calls done itself */
function latePlay(p,e,done){const oth=others(p),end=()=>{deaths();done()},hit=(L,n)=>hitAll(L.map(q=>({q,a:n,src:p,kind:'fx'})),end);
  switch(e){
    case 231:G.tf.add3=1;break;
    case 235:p.tok.saw=3;break;
    case 237:G.dice.push({f:faceOf({}),k:false,x:true});G.rollId++;break;
    case 241:G.tf.code=true;break;
    case 245:gainVP(p,2);[G.city,G.bay].filter(i=>i>=0).map(P).forEach(q=>{leaveCity(q,'yield');lg(q.i,`${mname(q)} must leave the city.`)});break;
    case 247:hit(alive().filter(q=>!inCity(q.i)),2);return true;
    case 254:{const k=p.evo.indexOf(254);if(k>=0){p.evo.splice(k,1);p.edisc.push(254)}
      seq(oth,(q,next)=>{const L=[...q.hand,...q.evo];if(!L.length){next();return}ask(q.i,EVO[254].n,`${mname(p)} opens the files: discard one of your secret powers.`,L.map(x=>({k:String(x),l:evoName(x),d:evoText(x)})),()=>String(L.slice().sort((a,b)=>(EVOV[a]||3)-(EVOV[b]||3))[0]),x=>{if(q.hand.includes(+x)){q.hand.splice(q.hand.indexOf(+x),1);evoDisc(q,+x)}else dropEvo(q,+x);next()},{nocancel:true})},end);return true}
    case 256:{const all=alive();let t=all.reduce((a,q)=>a+q.en,0),k=all.indexOf(p);all.forEach(q=>q.en=0);for(;t>0;t--)all[k++%all.length].en++;break}
    case 257:hit(oth,2);return true;
    case 258:G.tf.rocket=true;break;
    case 262:G.tf.concert=true;break;
    case 265:G.dice.forEach(d=>{d.k=false});reroll();G.rolls=2;break;
    case 268:G.tf.sweep=true;break}
  return false}
/* faces added to the roll */
function lateCounts(p,c){if(!G.evoOn)return;if(hasE(p,232))c['1']++;if(hasE(p,234))c['2']++;if(G.tf.add3)c['3']++}
function lateFaces(p,c,R){const hitO=(n,k)=>{others(p).forEach(q=>hitSync(q,n,p,'fx'));cov('evo:'+k);R.out.push(evoName(k).toLowerCase())};
  if(c.H>=3){const j=p.edisc.indexOf(237);if(j>=0){p.edisc.splice(j,1);p.hand.push(237);cov('evo:237:back')}}
  if(hasE(p,251)){const n=FACES.reduce((a,f)=>a+Math.floor(c[f]/3),0);if(n){neighbours(p.i).forEach(j=>hitSync(P(j),n,p,'fx'));cov('evo:251');R.out.push('gamma cannon')}}
  if(hasE(p,244)&&c.E>=2){R.add++;cov('evo:244')}
  if(hasE(p,261)&&FACES.some(f=>c[f]>=4)){R.add+=2;cov('evo:261')}
  if(G.tf.rocket){R.add+=c['2'];cov('evo:258:claws')}
  if(hasE(p,255)&&c['1']>=3)G.tf.union=true;
  if(G.tf.concert&&c.H){gainVP(p,c.H);cov('evo:262:stars')}
  if(G.tf.sweep&&twos(c)){R.out.push(gainVP(p,5)+'★ clean sweep');cov('evo:268:stars')}
  if(hasE(p,266)&&c.H>=3)hitO(1,266);
  if(hasE(p,267)&&c.C>=3){const f=FACES[rnd(6)];cov('evo:267');R.out.push(`fame cannon: ${fname(f)}`);
    if(f==='1')later(next=>{const id=p.alive&&draw();if(!id){next();return}acquire(p,id,false,next)});
    else if(f==='2')gainVP(p,1);else if(f==='3')hitSync(p,1,null,'fx');else if(f==='C')R.add++;else if(f==='H')later(next=>{if(p.alive)pickEvo(p,false,next);else next()});else gainE(p,2)}}
function lateWound(p,R){if(hasE(p,246)&&R.hurt.length>=2){gainE(p,R.hurt.length);cov('evo:246')}}
/* after the yields: whoever was clawed and is still in the city */
function lateStay(p,R){if(hasE(p,264))R.hurt.filter(q=>q.alive&&inCity(q.i)).forEach(q=>{hitSync(q,2,p,'fx');cov('evo:264')})}
function lateYield(q){others(q).forEach(x=>{if(hasE(x,252)){hitSync(q,1,x,'fx');cov('evo:252')}})}
function lateStart(p){if(hasE(p,236)&&p.hp<8){gainE(p,p.hp<5?2:1);cov('evo:236')}}
function lateEnd(p){const n=G.tf.union&&(G.tf.vpGot||{})[p.i];if(n){others(p).forEach(q=>hitSync(q,n,p,'fx'));cov('evo:255')}}
function lateSave(q){if(!G.evoOn)return false;
  if(q.hand.includes(242)){playHand(q,242);q.hp=4;gainE(q,2);fx(q.i,'AGAIN!','heal');return true}
  if(hasE(q,253)){const r=[0,1,2].map(()=>FACES[rnd(6)]);lg(q.i,`${mname(q)} rolls ${r.map(fname).join(', ')}.`);if(r.includes('H')){q.hp=2;cov('evo:253');fx(q.i,'STILL ON!','heal');return true}}
  return false}
function lateShade(q,a){if(!hasE(q,233))return a;let s=0;for(let k=0;k<a;k++)if(rnd(6)===5)s++;if(s){cov('evo:233');fx(q.i,'hidden!','heal')}return Math.max(0,a-2*s)}
/* reactions to a loss */
Object.assign(BOXRX,{s238:q=>{playHand(q,238);G.tf.safe[q.i]=true;return 0},hat:(q,a)=>{q.en--;cov('evo:248');fx(q.i,'clonk!','heal');return a-1}});
function lateRx(q,a,src,kind,o){if(inHand(q,238)>=0)o.push({k:'s238',l:`Play ${evoName(238)}`,d:'No hearts lost this turn.'});if(kind==='claw'&&src&&src.i!==q.i&&q.en>=1&&hasE(q,248))o.push({k:'hat',l:`${evoName(248)} (pay 1 ⚡)`,d:'Lose 1 heart less.'})}
/* buttons that change dice: [key, card, label, from faces, to faces] */
const LATEDIE=[['code1',0,'Use a 1 as energy',['1'],['E']],['codee',0,'Use energy as a 1',['E'],['1']],['codec',0,'Use energy as a claw',['E'],['C']],['hd',243,'A 1 or 2 becomes energy',['1','2'],['E']],['vib1',263,'A claw becomes a 1',['C'],['1']],['vib2',263,'A claw becomes a 2',['C'],['2']]];
const lateDie=(p,d)=>(d[1]?hasE(p,d[1])&&!onceUsed(String(d[1])):!!G.tf.code)&&G.dice.some(x=>d[3].includes(x.f)&&!x.fz&&!x.t);
function lateTurn(p,d,to){const x=G.dice.find(x=>d[3].includes(x.f)&&!x.fz&&!x.t);x.f=to;G.rollId++;if(d[1]){useOnce(String(d[1]));cov('evo:'+d[1])}else cov('evo:241:use')}
function lateActions(p,add,roll){if(!roll||!G.evoOn)return;LATEDIE.forEach(d=>{if(lateDie(p,d))add(d[0],d[2],false,EVO[d[1]||241].n)});
  if(hasE(p,235)&&p.tok.saw>0&&!onceUsed('saw'))add('saw','Use the saw: +1 claw',false,`${p.tok.saw} energy on it`)}
function lateAct(p,a){if(G.phase!=='roll')return false;if(a==='saw'){if(hasE(p,235)&&p.tok.saw>0&&!onceUsed('saw')){p.tok.saw--;G.tf.saw=1;useOnce('saw');cov('evo:235');refresh()}return true}
  const d=LATEDIE.find(x=>x[0]===a);if(!d)return false;if(lateDie(p,d)){lateTurn(p,d,d[4][0]);refresh()}return true}
function lateAiTweak(p){if(!G.evoOn)return false;
  if(hasE(p,235)&&p.tok.saw>0&&!onceUsed('saw')&&scoreDice(p,G.dice).targets.length){p.tok.saw--;G.tf.saw=1;useOnce('saw');cov('evo:235');return true}
  for(const d of LATEDIE){if(!lateDie(p,d))continue;const i=G.dice.findIndex(x=>d[3].includes(x.f)&&!x.fz&&!x.t),E2=G.dice.map(x=>({f:x.f,t:x.t}));E2[i].f=d[4][0];if(evalDice(p,E2)>evalDice(p,G.dice)+.4){lateTurn(p,d,d[4][0]);return true}}
  return false}
