/* ================= eight later monsters (switch m11): 8 secret powers each, numbers and limits as printed (content/x15.json); names and looks ours.
   Their figures and drawn faces are those of earlier monsters in new colours (art: whose figure). boxes.js / engine.js call late*() ================= */
MONS.push(
 {n:'Sicklehop',c:'#4fb54a',d:'Masked bug in a green suit, with four busy arms',box:'m11',art:19},
 {n:'Brickbite',c:'#e8a21c',d:'Goggled mole who knocks down more than it builds',box:'m11',art:11},
 {n:'Redrock',c:'#d8402f',d:'Red stone giant who wants everything shared out',box:'m11',art:15},
 {n:'Ampbot',c:'#b83fc4',d:'Boxy robot that plays every song at full volume',box:'m11',art:4},
 {n:'Dustplate',c:'#b9863f',d:'Armoured pangolin who keeps the law its own way',box:'m11',art:9},
 {n:'Inkskipper',c:'#2a8f8a',d:'One-eyed squid who hauls monsters in like a catch',box:'m11',art:1},
 {n:'Gridclaw',c:'#8f97a8',d:'Metal cat that runs on the city power grid',box:'m11',art:17},
 {n:'Loanjaw',c:'#44617f',d:'All-teeth lantern fish that lends and wants it back',box:'m11',art:10});
MEVO.push(18,19,20,21,22,23,24,25);
[18,19,20,21,22,23,24,25].forEach((g,i)=>EVODECK[g]=[1,2,3,4,5,6,7,8].map(k=>230+i*10+k));
[18,19,20,21,22,23,24,25].forEach(g=>EVOOLD[g]=[]);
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
 266:{n:'Cyclone Fans',t:'P',w:'perm',x:'If you roll at least three hearts, every other monster loses 1 heart.'},
 267:{n:'Fame Cannon',t:'P',w:'perm',x:'If you roll at least three claws, roll a die. 1: take a power card. 2: gain 1 star. 3: lose 1 heart. Claw: add a claw. Heart: draw a secret power. Energy: gain 2 energy.'},
 268:{n:'Clean Sweep',t:'T',w:'roll',x:'Play when you roll two 1s, two 2s and two 3s: gain 5 stars.'},
 /* Dustplate */
 271:{n:'Stand-in',t:'T',w:'react',x:'Play when another monster\'s claws would wound you: gain 1 star instead and lose no hearts.'},
 272:{n:'Long Lasso',t:'P',w:'perm',x:'At the start of your turn you may roll 1 die fewer and make a monster yield the city.'},
 273:{n:'Short Arm of the Law',t:'P',w:'perm',x:'Your claws also wound the monsters on your left and right.'},
 274:{n:'Quick Draw',t:'T',w:'react',x:'Play when another monster\'s claws would wound you: roll 6 dice. With a claw you lose nothing, and the attacker loses 1 heart per claw.'},
 275:{n:'Lone Badge',t:'P',w:'perm',x:'If you roll exactly one 1, gain 1 star.'},
 276:{n:'One Town, One Boss',t:'P',w:'perm',x:'At the start of your turn, every other monster in the city loses 1 heart.'},
 277:{n:'Ancient Bellow',t:'T',w:'roll',x:'Play when your dice show a claw: every other monster loses 1 heart when you resolve.'},
 278:{n:'Wanted Poster',t:'P',w:'perm',x:'A monster that claws you gets this poster. The next claws that wound it pay the attacker 1 energy per heart; you get 1 energy and the poster back.'},
 /* Inkskipper */
 281:{n:'Heavy Anchor',t:'P',w:'perm',x:'Hang it on a monster you wound. To enter or leave the city it must pay 3 in energy or hearts; then the anchor is yours again.'},
 282:{n:'Out of the Limelight',t:'T',w:'now',x:'On your turn with at least 3 stars: lose 3 stars and gain 5 in any mix of hearts and energy.'},
 283:{n:'Sunk Liner Curse',t:'P',w:'perm',x:'If you wound just one monster and it loses at least 2 hearts, every other rival loses 1 heart.'},
 284:{n:'Catch and Release',t:'T',w:'now',x:'Play after your dice, outside the city: the monsters in the city lose 1 heart and yield, then you take the city.'},
 285:{n:'Deep Shell',t:'P',w:'perm',x:'Put 3 energy on this card. Each one you take off stops 1 heart of loss. You may pay 3 energy to put 1 back.'},
 286:{n:'Tide King Mail',t:'P',w:'perm',x:'If you would lose exactly 2 hearts, you lose none.'},
 287:{n:'Starfish Blood',t:'T',w:'roll',x:'This turn each heart you roll heals 1 extra, past 10 and up to 12.'},
 288:{n:'Haul Back',t:'T',w:'react',x:'Play after a monster in the city claws you: it swaps places with another monster, you if you like.'},
 /* Gridclaw */
 291:{n:'Power Grid',t:'P',w:'perm',x:'When any monster, you too, gains 2 or more energy at once, 1 of it goes on this card. Discard the card to take it all.'},
 292:{n:'Stretch Limbs',t:'P',w:'perm',x:'Two or more 1s: steal 1 star from the monster with the most. Two or more 2s: steal 1 heart from the healthiest.'},
 293:{n:'Endless Loop',t:'T',w:'start',x:'Play before rolling: every energy you roll this turn is taken at once and that die is rolled again for free.'},
 294:{n:'Silver Searchlight',t:'P',w:'perm',x:'Add a 1 or a 2 to your roll.'},
 295:{n:'In the Spotlight',t:'T',w:'now',x:'This turn gain 1 energy for every star you gain.'},
 296:{n:'Hard Reboot',t:'T',w:'start',x:'Play before your turn starts: skip it, gain 3 hearts and 3 energy and draw a secret power.'},
 297:{n:'Bad Logic',t:'T',w:'start',x:'Play before rolling: take two turns in a row, each with a single roll.'},
 298:{n:'Coil Booster',t:'P',w:'perm',x:'If you roll at least two energy, add a claw.'},
 /* Loanjaw */
 301:{n:'Ambush Bite',t:'T',w:'react',x:'When claws wound you, you may discard this and draw a secret power. If it is Ambush Bite, the attacker loses 3 hearts. Then shuffle your discards back. Once per turn.'},
 302:{n:'Three-Point Fork',t:'P',w:'perm',x:'Once per turn you may turn a 1 into a claw.'},
 303:{n:'The Arrangement',t:'P',w:'perm',x:'When you claw a monster in the city you may name a price in energy. If it pays you, it loses no hearts but must yield.'},
 304:{n:'Loan With Teeth',t:'P',w:'perm',x:'At the start of your turn you may lend 3 energy and this card to a monster in the city. Each of its turns it pays you 6 energy or loses 1 heart; paying returns the card.'},
 305:{n:'Ambush Bite',t:'T',w:'react',x:'When claws wound you, you may discard this and draw a secret power. If it is Ambush Bite, the attacker loses 3 hearts. Then shuffle your discards back. Once per turn.'},
 306:{n:'Pale Reaper',t:'P',w:'perm',x:'Roll 1 extra die. You cannot win with stars.'},
 307:{n:'Off-Beat Dancer',t:'T',w:'roll',x:'Each 1 you roll this turn gains 1 extra star.'},
 308:{n:'Card Shark',t:'P',w:'perm',x:'In your buy step you may pay 2 energy to turn up 3 more cards for you. Those you leave are discarded at the end of the turn.'}});
Object.assign(EVOG,{271:'A star instead of a wound',272:'1 die fewer to clear the city',273:'Your claws also hit your neighbours',274:'6 dice: claws turn the hit back',275:'Exactly one 1: +1 ★',276:'City monsters lose 1 ♥ each your turn',277:'Everyone else loses 1 ♥',278:'Your attacker gets a price on its head',
 281:'It costs them 3 to move',282:'3 ★ for 5 ♥ or ⚡',283:'One big hit hurts them all',284:'Throw them out and take the city',285:'3 energy that soaks damage',286:'Losses of exactly 2 miss you',287:'Heart dice heal double, up to 12',288:'Swap your attacker out',
 291:'Skim their energy',292:'Pairs of 1s or 2s steal',293:'Energy dice pay and roll again',294:'A free 1 or 2',295:'Every star also pays ⚡',296:'Skip: +3 ♥, +3 ⚡, a power',297:'Two turns, one roll each',298:'Two energy: +1 claw',
 301:'Draw for a 3-heart bite',302:'Once a turn, a 1 becomes a claw',303:'They may pay to lose nothing',304:'Lend 3 ⚡, collect 6',305:'Draw for a 3-heart bite',306:'1 more die, no star win',307:'Each 1 is also a star',308:'3 more cards, for you only'});
Object.assign(EVOV,{271:4,272:3,273:5,274:4,275:3,276:4,277:4,278:3,281:2,282:3,283:3,284:4,285:4,286:4,287:2,288:2,291:4,292:4,293:3,294:4,295:2,296:3,297:2,298:4,301:3,302:4,303:3,304:3,305:3,306:2,307:3,308:2});
Object.assign(EVOG,{231:'A free 3 this turn',232:'A free 1 every turn',233:'Hearts you roll save 2 damage each',234:'A free 2 every turn',235:'Energy on the saw becomes claws',236:'Low on hearts? Free energy',237:'One more die this turn',238:'Lose no hearts this turn',
 241:'Swap 1s, energy and claws freely',242:'Come back from a K.O. with 4 ♥',243:'Once a turn, a 1 or 2 becomes energy',244:'Two energy: +1 claw',245:'2 ★ and the city must empty',246:'Hit two or more: 1 ⚡ each',247:'Everyone outside loses 2 ♥',248:'Pay 1 ⚡: lose 1 ♥ less',
 251:'Triples hurt your neighbours',252:'Yielding costs them 1 ♥',253:'A K.O. may not take',254:'Everyone else drops a secret power',255:'Three 1s: your stars hurt them',256:'Deal all the energy out again',257:'Everyone else loses 2 ♥',258:'Each 2 is also a claw',
 261:'Four of a kind: +2 claws',262:'Hearts score stars in the city',263:'Once a turn, a claw becomes 1 or 2',264:'Stayers lose 2 more ♥',265:'Three fresh rolls',266:'Three hearts hurt everyone else',267:'Three claws: a prize die',268:'1 1 2 2 3 3 scores 5 ★'});
Object.assign(EVOV,{231:3,232:4,233:5,234:4,235:4,236:3,237:2,238:4,241:3,242:5,243:4,244:4,245:4,246:3,247:3,248:4,251:4,252:3,253:4,254:3,255:3,256:3,257:4,258:3,261:3,262:3,263:3,264:4,265:3,266:4,267:4,268:2});
Object.assign(AIWAIT,{256:p=>{const O=others(p),t=p.en+O.reduce((a,q)=>a+q.en,0);return Math.ceil(t/(O.length+1))<=p.en},254:p=>!others(p).some(q=>q.evo.length+q.hand.length),282:p=>p.vp>=winAt(p)-4||maxhp(p)-p.hp<2&&p.en>=4,284:p=>p.hp<=6,295:p=>!(G.tf.vpGot||{})[p.i],247:p=>inCity(p.i)?false:p.hp<=4,245:()=>false});
const twos=c=>['1','2','3'].every(f=>c[f]>=2);
function lateUsable(p,e){const roll=G.phase==='roll'&&p===cur();switch(e){case 241:return roll&&G.rolls>=rerollsOf(p);case 245:return p===cur()&&!inCity(p.i);case 262:return roll&&inCity(p.i);case 277:return roll&&G.dice.some(d=>d.f==='C'||d.f==='C2');case 268:return roll&&twos(counts());case 254:case 295:return p===cur();case 282:return p===cur()&&p.vp-maskStars(p)>=3;case 284:return p===cur()&&G.phase==='buy'&&!inCity(p.i)&&G.city>=0;case 287:return roll}}
/* returns true when it calls done itself */
function latePlay(p,e,done){const oth=others(p),end=()=>{deaths();done()},hit=(L,n)=>hitAll(L.map(q=>({q,a:n,src:p,kind:'fx'})),end);
  switch(e){
    case 231:G.tf.add3=1;break;
    case 235:p.tok.saw=3;break;
    case 285:p.tok.shell=3;break;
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
    case 268:G.tf.sweep=true;break;
    case 277:G.tf.roar=true;break;
    case 282:{const opts=[0,1,2,3,4,5].map(h=>({k:String(h),l:`${h} ♥ and ${5-h} ⚡`})),pay=h=>{loseVP(p,3);heal(p,h);gainE(p,5-h)};
      ask(p.i,EVO[282].n,'Lose 3 stars. Take your 5 as:',opts,()=>String(Math.min(5,maxhp(p)-p.hp)),h=>{pay(+h);done()},{nocancel:true});return true}
    case 284:{const L=[G.city,G.bay].filter(i=>i>=0).map(P);hitAll(L.map(q=>({q,a:1,src:p,kind:'fx'})),()=>{L.forEach(q=>{if(q.alive)leaveCity(q,'yield')});deaths();if(p.alive&&!inCity(p.i)){if(G.city===-1)enterCity(p,'storms');else if(G.bayOn&&G.bay===-1)enterBay(p)}done()});return true}
    case 287:G.tf.star=p.i;break;
    case 293:G.tf.loop=true;break;
    case 295:gainE(p,(G.tf.vpGot||{})[p.i]||0);G.tf.spot=p.i;break;
    case 296:G.tf.skip=true;heal(p,3);gainE(p,3);pickEvo(p,false,done);return true;
    case 297:G.tf.one=true;G.tf.illogic=true;break;
    case 307:G.tf.leftStars=true;break}
  return false}
/* faces added to the roll */
function lateCounts(p,c){if(!G.evoOn)return;if(hasE(p,232))c['1']++;if(hasE(p,234))c['2']++;if(G.tf.add3)c['3']++;
  if(hasE(p,294)){const sc=(f,n)=>n>=3?f+n-3:0,a=sc(1,c['1']+1)-sc(1,c['1']),b=sc(2,c['2']+1)-sc(2,c['2']);if(b>a||b===a&&c['2']>=c['1'])c['2']++;else c['1']++}}
/* steal from the monster with the most; the owner picks on a tie */
function lateSteal(p,key,id,take){const L=mostOf(key,others(p));if(!L.length)return;cov('evo:'+id);if(L.length===1){take(L[0]);return}
  later(next=>{ask(p.i,EVO[id].n,'A tie: from whom?',L.map(q=>({k:String(q.i),l:mname(q)})),()=>String(L[0].i),k=>{take(P(+k));next()},{nocancel:true})})}
function lateFaces(p,c,R){const hitO=(n,k)=>{others(p).forEach(q=>hitSync(q,n,p,'fx'));cov('evo:'+k);R.out.push(evoName(k).toLowerCase())};
  if(c.H>=3){const j=p.edisc.indexOf(237);if(j>=0){p.edisc.splice(j,1);p.hand.push(237);cov('evo:237:back')}}
  if(hasE(p,251)){const n=FACES.reduce((a,f)=>a+Math.floor(c[f]/3),0);if(n){neighbours(p.i).forEach(j=>hitSync(P(j),n,p,'fx'));cov('evo:251');R.out.push('gamma cannon')}}
  if(hasE(p,244)&&c.E>=2){R.add++;cov('evo:244')}
  if(hasE(p,298)&&c.E>=2){R.add++;cov('evo:298')}
  if(hasE(p,275)&&c['1']===1){gainVP(p,1);cov('evo:275')}
  if(G.tf.leftStars&&c['1']){gainVP(p,c['1']);cov('evo:307:stars')}
  if(hasE(p,292)){if(c['1']>=2)lateSteal(p,'vp',292,q=>gainVP(p,loseVP(q,1)));if(c['2']>=2)lateSteal(p,'hp',292,q=>{hitSync(q,1,p,'fx');heal(p,1)})}
  if(hasE(p,261)&&FACES.some(f=>c[f]>=4)){R.add+=2;cov('evo:261')}
  if(G.tf.rocket){R.add+=c['2'];cov('evo:258:claws')}
  if(hasE(p,255)&&c['1']>=3)G.tf.union=true;
  if(G.tf.concert&&c.H){gainVP(p,c.H);cov('evo:262:stars')}
  if(G.tf.sweep&&twos(c)){R.out.push(gainVP(p,5)+'★ clean sweep');cov('evo:268:stars')}
  if(hasE(p,266)&&c.H>=3)hitO(1,266);
  if(hasE(p,267)&&c.C>=3){const f=FACES[rnd(6)];cov('evo:267');R.out.push(`fame cannon: ${fname(f)}`);
    if(f==='1')later(next=>{const id=p.alive&&draw();if(!id){next();return}acquire(p,id,false,next)});
    else if(f==='2')gainVP(p,1);else if(f==='3')hitSync(p,1,null,'fx');else if(f==='C')R.add++;else if(f==='H')later(next=>{if(p.alive)pickEvo(p,false,next);else next()});else gainE(p,2)}}
function lateWound(p,R){
  if(hasE(p,283)&&R.hurt.length===1&&((G.tf.wound[p.i]||{})[R.hurt[0].i]||0)>=2){others(p).filter(q=>q!==R.hurt[0]).forEach(q=>hitSync(q,1,p,'fx'));cov('evo:283')}
  if(hasE(p,281)&&!lateHeld('anchor')){const L=R.hurt.filter(q=>q.alive);if(L.length){const q=L.slice().sort((a,b)=>b.vp-a.vp)[0];G.anchor={o:p.i,t:q.i};cov('evo:281');lg(p.i,`${mname(p)} hangs an anchor on ${mname(q)}.`)}}if(hasE(p,246)&&R.hurt.length>=2){gainE(p,R.hurt.length);cov('evo:246')}}
/* after the yields: whoever was clawed and is still in the city */
function lateStay(p,R){if(hasE(p,264))R.hurt.filter(q=>q.alive&&inCity(q.i)).forEach(q=>{hitSync(q,2,p,'fx');cov('evo:264')})}
function lateYield(q){others(q).forEach(x=>{if(hasE(x,252)){hitSync(q,1,x,'fx');cov('evo:252')}})}
/* a card left with another monster (anchor, loan, poster): {o: owner, t: holder}, void once the owner no longer has it */
const MARKID={anchor:281,loan:304,bounty:278};
function lateHeld(k){const m=G[k];return m&&P(m.o).alive&&P(m.t).alive&&hasE(P(m.o),MARKID[k])?m:null}
const lateCanLeave=q=>{const m=G.evoOn&&lateHeld('anchor');return !m||m.t!==q.i||q.en+q.hp-1>=3};
function lateAnchor(q){const m=G.evoOn&&lateHeld('anchor');if(!m||m.t!==q.i)return;const e=Math.min(3,q.en),h=Math.min(3-e,Math.max(0,q.hp-1));q.en-=e;q.hp-=h;G.anchor=null;cov('evo:281:pay');lg(q.i,`${mname(q)} drags the anchor free: ${e} energy and ${h} hearts.`)}
function lateLoop(p){for(const d of G.dice){let n=0;while(d.f==='E'&&!d.fz&&!d.t&&n++<30){gainE(p,1);d.f=faceOf(d);cov('evo:293:loop')}}}
function lateGrid(p,n){if(!G||!G.evoOn||n<2)return;const q=G.pl.find(q=>q.alive&&hasE(q,291));if(q&&p.en>0){p.en--;q.tok.grid=(q.tok.grid||0)+1;cov('evo:291')}}
function lateStartQ(p,Q){const m=lateHeld('loan');
  if(m&&m.t===p.i)Q.push(next=>{const o=P(m.o),go=k=>{if(k==='p'){p.en-=6;o.en+=6;G.loan=null;cov('evo:304:paid')}else{hitSync(p,1,o,'fx');cov('evo:304:late')}flushHits(()=>{deaths();next()})};if(p.en<6){go('h');return}
    ask(p.i,EVO[304].n,`Pay ${mname(o)} 6 energy, or lose 1 heart?`,[{k:'p',l:'Pay 6 energy'},{k:'h',l:'Lose 1 heart'}],()=>p.hp<=5?'p':'h',go,{nocancel:true})});
  if(hasE(p,304)&&!lateHeld('loan')&&p.en>=3)Q.push(next=>{const L=others(p).filter(q=>inCity(q.i));if(!L.length||p.en<3){next();return}ask(p.i,EVO[304].n,'Lend 3 energy to a monster in the city?',[...L.map(q=>({k:String(q.i),l:mname(q)})),{k:'n',l:'No'}],()=>L[0].en<3&&p.en>=5?String(L[0].i):'n',k=>{if(k!=='n'){p.en-=3;P(+k).en+=3;G.loan={o:p.i,t:+k};cov('evo:304')}next()})});
  if(hasE(p,272))Q.push(next=>{const L=others(p).filter(q=>inCity(q.i)&&lateCanLeave(q));if(!L.length){next();return}ask(p.i,EVO[272].n,'Roll 1 die fewer to make a monster leave the city?',[...L.map(q=>({k:String(q.i),l:mname(q)})),{k:'n',l:'No'}],()=>p.hp>=7?String(L[0].i):'n',k=>{if(k!=='n'){G.tf.lasso=true;leaveCity(P(+k),'yield');cov('evo:272');lg(p.i,`${mname(p)} lassos ${mname(P(+k))} out of the city.`)}next()})})}
/* after a loss: posters, ambushes and hauling back */
function lateLost(q,src,lost,kind){if(!G.evoOn)return;
  if(kind==='claw'){const m=lateHeld('bounty');if(m&&m.t===q.i){gainE(src,lost);gainE(P(m.o),1);G.bounty=null;cov('evo:278:paid')}else if(!m&&hasE(q,278)){G.bounty={o:q.i,t:src.i};cov('evo:278')}}
  const bite=()=>[301,305].find(e=>inHand(q,e)>=0);
  if(kind==='claw'&&bite()&&!G.tf.uses['bite'+q.i])later(next=>{const e=bite();if(!e||!q.alive||G.tf.uses['bite'+q.i]){next();return}ask(q.i,EVO[e].n,`Discard it and draw? Drawing the other one costs ${mname(src)} 3 hearts.`,[{k:'y',l:'Play it'},{k:'n',l:'Keep it'}],()=>'y',k=>{if(k!=='y'){next();return}
    G.tf.uses['bite'+q.i]=1;playHand(q,e);const x=evoTop(q);if(x!==undefined)q.hand.push(x);q.edeck=shuffle(q.edeck.concat(q.edisc));q.edisc=[];if(x===301||x===305){cov('evo:301:strike');lg(q.i,`${mname(q)} draws ${EVO[x].n}: ${mname(src)} is bitten.`);if(src.alive)hitSync(src,3,q,'fx')}flushHits(()=>{deaths();next()})})});
  if(kind==='claw'&&inHand(q,288)>=0&&inCity(src.i))later(next=>{const L=alive().filter(x=>x!==src&&!inCity(x.i));if(!q.alive||!src.alive||!inCity(src.i)||inHand(q,288)<0||!L.length){next();return}
    ask(q.i,EVO[288].n,`Swap ${mname(src)} out of the city?`,[...L.map(x=>({k:String(x.i),l:x===q?'Take its place':mname(x)})),{k:'n',l:'No'}],()=>q.hp>=7&&L.includes(q)?String(q.i):'n',k=>{if(k==='n'){next();return}playHand(q,288);const top=G.city===src.i;leaveCity(src,'swap');(top?enterCity:enterBay)(P(+k),'is hauled');next()})})}
function lateGodfather(src,q,a,done){const go=n=>{if(!n){done(a);return}ask(q.i,EVO[303].n,`Pay ${mname(src)} ${n} energy, lose nothing and leave the city?`,[{k:'y',l:'Pay and leave'},{k:'n',l:'Refuse'}],()=>q.hp<=a+2||n<=2&&q.hp<=6?'y':'n',k=>{if(k!=='y'){done(a);return}q.en-=n;src.en+=n;cov('evo:303');leaveCity(q,'yield');done(0)})};
  const max=Math.min(q.en,5);if(!max||!lateCanLeave(q)){done(a);return}
  ask(src.i,EVO[303].n,`Name a price for ${mname(q)}.`,[...Array.from({length:max},(_,k)=>({k:String(k+1),l:`${k+1} energy`})),{k:'0',l:'No offer'}],()=>String(src.hp<=4?0:Math.min(2,max)),n=>go(+n),{nocancel:true})}
function lateTable(p,a){if(a==='table'){if(G.phase!=='buy'||!hasE(p,308)||onceUsed('table')||p.en<2)return true;p.en-=2;useOnce('table');lateClear();G.extra=[];for(let j=0;j<3;j++){const c=draw();if(c){G.extra.push(c);G.limbo=(G.limbo||[]).concat([c])}}cov('evo:308')}
  const L=(G.extra||[]).filter(c=>buyOK(p,c)&&purse(p)>=costOf(p,c));if(!L.length){refresh();return true}
  ask(p.i,EVO[308].n,'Turned up for you: '+G.extra.map(CN).join(', ')+'.',[...L.map(c=>({k:c,l:`${CN(c)} (${costOf(p,c)} ⚡)`,d:CARDS[base(c)].x})),{k:'n',l:'Not now'}],()=>L.slice().sort((x,y)=>cardValue(p,y)-cardValue(p,x))[0],k=>{if(k==='n'){refresh();return}
    payCard(p,costOf(p,k),()=>{G.extra=G.extra.filter(x=>x!==k);G.limbo.splice(G.limbo.indexOf(k),1);p.tok&&(G.tf.bought=true);cov('evo:308:buy');lg(p.i,`${mname(p)} buys “${CN(k)}” from under the table.`);acquire(p,k,true,()=>afterBuy(p))})});return true}
function lateClear(){(G.extra||[]).forEach(c=>{const k=(G.limbo||[]).indexOf(c);if(k>=0){G.limbo.splice(k,1);G.disc.push(c)}});G.extra=[]}
function lateStart(p){if(hasE(p,276)){others(p).filter(q=>inCity(q.i)).forEach(q=>hitSync(q,1,p,'fx'));cov('evo:276')}if(hasE(p,236)&&p.hp<8){gainE(p,p.hp<5?2:1);cov('evo:236')}}
function lateEnd(p){lateClear();const n=G.tf.union&&(G.tf.vpGot||{})[p.i];if(n){others(p).forEach(q=>hitSync(q,n,p,'fx'));cov('evo:255')}}
function lateSave(q){if(!G.evoOn)return false;
  if(q.hand.includes(242)){playHand(q,242);q.hp=4;gainE(q,2);fx(q.i,'AGAIN!','heal');return true}
  if(hasE(q,253)){const r=[0,1,2].map(()=>FACES[rnd(6)]);lg(q.i,`${mname(q)} rolls ${r.map(fname).join(', ')}.`);if(r.includes('H')){q.hp=2;cov('evo:253');fx(q.i,'STILL ON!','heal');return true}}
  return false}
function lateShade(q,a){if(a===2&&hasE(q,286)){cov('evo:286');fx(q.i,'mail!','heal');return 0}if(!hasE(q,233))return a;let s=0;for(let k=0;k<a;k++)if(rnd(6)===5)s++;if(s){cov('evo:233');fx(q.i,'hidden!','heal')}return Math.max(0,a-2*s)}
/* reactions to a loss */
Object.assign(BOXRX,{s238:q=>{playHand(q,238);G.tf.safe[q.i]=true;return 0},hat:(q,a)=>{q.en--;cov('evo:248');fx(q.i,'clonk!','heal');return a-1},
  dep:q=>{playHand(q,271);gainVP(q,1);return 0},
  duel:(q,a,src)=>{playHand(q,274);const n=[0,1,2,3,4,5].filter(()=>FACES[rnd(6)]==='C').length;lg(q.i,`${mname(q)} draws first: ${n} claws.`);if(!n)return a;cov('evo:274:hit');applyLoss(src,n,q,'fx',null);return 0},
  deep:(q,a)=>{const n=Math.min(a,q.tok.shell||0);q.tok.shell-=n;cov('evo:285:use');return a-n}});
function lateRx(q,a,src,kind,o){if(kind==='claw'&&src&&src.i!==q.i){if(inHand(q,271)>=0)o.push({k:'dep',l:`Play ${evoName(271)}`,d:'Lose nothing and gain 1 star.'});if(inHand(q,274)>=0)o.push({k:'duel',l:`Play ${evoName(274)}`,d:'Roll 6 dice: a claw turns the hit back.'})}
  if(hasE(q,285)&&q.tok.shell>0)o.push({k:'deep',l:`${evoName(285)}: take ${Math.min(a,q.tok.shell)} off`,d:`${q.tok.shell} energy on the card.`});if(inHand(q,238)>=0)o.push({k:'s238',l:`Play ${evoName(238)}`,d:'No hearts lost this turn.'});if(kind==='claw'&&src&&src.i!==q.i&&q.en>=1&&hasE(q,248))o.push({k:'hat',l:`${evoName(248)} (pay 1 ⚡)`,d:'Lose 1 heart less.'})}
/* buttons that change dice: [key, card, label, from faces, to faces] */
const LATEDIE=[['code1',0,'Use a 1 as energy',['1'],['E']],['codee',0,'Use energy as a 1',['E'],['1']],['codec',0,'Use energy as a claw',['E'],['C']],['hd',243,'A 1 or 2 becomes energy',['1','2'],['E']],['vib1',263,'A claw becomes a 1',['C'],['1']],['vib2',263,'A claw becomes a 2',['C'],['2']],['fork',302,'A 1 becomes a claw',['1'],['C']]];
const lateDie=(p,d)=>(d[1]?hasE(p,d[1])&&!onceUsed(String(d[1])):!!G.tf.code)&&G.dice.some(x=>d[3].includes(x.f)&&!x.fz&&!x.t);
function lateTurn(p,d,to){const x=G.dice.find(x=>d[3].includes(x.f)&&!x.fz&&!x.t);x.f=to;G.rollId++;if(d[1]){useOnce(String(d[1]));cov('evo:'+d[1])}else cov('evo:241:use')}
function lateActions(p,add,roll){if(!G.evoOn)return;
  if(hasE(p,285))add('shell','Put 1 energy on the shell',p.en<3,`3 ⚡; ${p.tok.shell||0} on it`);
  if(hasE(p,291)&&p.tok.grid>0)add('grid',`Take ${p.tok.grid} energy, lose the grid`,false,EVO[291].n);
  if(G.phase==='buy'&&hasE(p,308))add('table',onceUsed('table')?'Buy from your extra cards':'Turn up 3 extra cards',!onceUsed('table')&&p.en<2,onceUsed('table')?EVO[308].n:'2 ⚡');
  if(!roll)return;LATEDIE.forEach(d=>{if(lateDie(p,d))add(d[0],d[2],false,EVO[d[1]||241].n)});
  if(hasE(p,235)&&p.tok.saw>0&&!onceUsed('saw'))add('saw','Use the saw: +1 claw',false,`${p.tok.saw} energy on it`)}
function lateAct(p,a){if(a==='shell'){if(hasE(p,285)&&p.en>=3){p.en-=3;p.tok.shell=(p.tok.shell||0)+1;cov('evo:285:fill');refresh()}return true}
  if(a==='grid'){if(hasE(p,291)&&p.tok.grid>0){p.en+=p.tok.grid;p.tok.grid=0;dropEvo(p,291);cov('evo:291:take');refresh()}return true}
  if(a==='table')return lateTable(p,a);
  if(G.phase!=='roll')return false;if(a==='saw'){if(hasE(p,235)&&p.tok.saw>0&&!onceUsed('saw')){p.tok.saw--;G.tf.saw=1;useOnce('saw');cov('evo:235');refresh()}return true}
  const d=LATEDIE.find(x=>x[0]===a);if(!d)return false;if(lateDie(p,d)){lateTurn(p,d,d[4][0]);refresh()}return true}
function lateAiBuy(p){if(!G.evoOn)return false;if(hasE(p,285)&&p.en>=6&&(p.tok.shell||0)<2){lateAct(p,'shell');return true}
  if(hasE(p,308)&&!onceUsed('table')&&p.en>=7){doAct(p,'table');return true}return false}
function lateAiTweak(p){if(!G.evoOn)return false;
  if(hasE(p,291)&&p.tok.grid>=5){lateAct(p,'grid');return true}
  if(hasE(p,235)&&p.tok.saw>0&&!onceUsed('saw')&&scoreDice(p,G.dice).targets.length){p.tok.saw--;G.tf.saw=1;useOnce('saw');cov('evo:235');return true}
  for(const d of LATEDIE){if(!lateDie(p,d))continue;const i=G.dice.findIndex(x=>d[3].includes(x.f)&&!x.fz&&!x.t),E2=G.dice.map(x=>({f:x.f,t:x.t}));E2[i].f=d[4][0];if(evalDice(p,E2)>evalDice(p,G.dice)+.4){lateTurn(p,d,d[4][0]);return true}}
  return false}
