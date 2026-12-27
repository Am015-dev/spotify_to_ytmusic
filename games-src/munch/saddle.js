// ---------- Saddle Up (c) as printed: kind, level, treasures, bonus, price, copies and effect of every card are the published ones; names, words and pictures are ours.
// Facts per card: content/x3.json (n3 = its number there). The cards of our own design left the box (own:1). Loaded after songs.js; engine.js calls the few saddle* helpers. Tests: saddle-test.js ----------
// New fields: only1 = a hireling holds only an item for its own kind; only = who may hire it; xh = extra hand; dip = a second hireling; two2 = two steeds; notitem = never counts as an item to lose;
// howl = nobody takes it; nogear / nowing = no steed upgrades / no wings; wing = the wings upgrade; hup = hireling upgrade; smart = it never takes the fall; nocharm = the Wizard can't charm
for(const c of CARDS)if(c.x3==='c')c.own=1;
XCOPY.c=['elf','dwarf','halfling','warrior','wizard','thief','cleric','mixed','double','loophole','uninvited','uninvited','weighted','undoring','xa-orc','xb-gnome','xb-bard'];
// ---- engine.js asks ----
const saddleMany=p=>isRace(p,'centaur')?99:eqItems(p).some(id=>cd(id).two2)?2:1;
const saddleHosts=(p,c)=>(P1.hosts?.(p)||steedIds(p)).filter(id=>!(cd(id).nogear||c.wing&&cd(id).nowing));
const saddleHands=p=>hires(p).reduce((a,h)=>a+(h.xh||0),0);
const saddleOK=(p,c)=>!(c.only&&!P1.sex(p,c.only))&&!p.curse.some(id=>(cd(id).pers||{}).gas);
const saddleSmart=p=>p.eq.some(e=>e.to===p.hire&&cd(e.id).smart);
const saddleHs=c=>(G.hsex||{})[c.k]||c.hs;
// with the diploma a new hireling joins the first one
function saddleTwo(p,id){if(p.hire==null||p.hire2!=null||!eqItems(p).some(x=>cd(x).dip))return false;p.hire2=id;return true}
// cards in play that their owner may "drop": the steed-or-hireling pal, and boots that only a ring takes off
const saddleRing=p=>p.hand.find(x=>cd(x).sp==='ward')??P1.ringOf(p);
function saddleDrops(p){return p.eq.filter(e=>G.C[e.id]==='xc-p-palsteed'&&p.i===G.active||cd(e.id).weld&&saddleRing(p)!=null).map(e=>e.id)}
function saddleDrop(p,id){const k=G.C[id];if(k&&DEF[k].weld){const r=saddleRing(p);delete (G.weld||{})[id];spend(p,r);loseCard(p,id,'the ring breaks its grip');return true}
  if(k!=='xc-p-pal'&&k!=='xc-p-palsteed'||p.hire!==id&&!p.eq.some(e=>e.id===id))return false;if(p.i!==G.active)return false;
  const hired=k==='xc-p-pal';choose(p.i,'p1',[hired?'Ride it as a steed':'Hire it as a hireling','Let it go','Leave it as it is'],{k:'p1',f:'saddlePal',p:p.i,id},`What is ${cname(id)} now?`);return true}
(function(){const {m,i,o,cu,l,reg,bo}=PSET('c');
const t=(n,c)=>{c.n3=n;c.pub=2};
// every card made through these gets its number in the facts
const W=f=>(n,...a)=>{const len=CARDS.length;f(...a);for(const c of CARDS.slice(len))t(n,c)};
const M=W(m),I=W(i),O=W(o),CU=W(cu),L=W(l),B=W(bo),R=W(reg);
const sadSP=(n,d,pic,ref,p1,name,x,z)=>R(n,Object.assign({ref,pic,d,t:'special',sp:'p1',p1,n:name,x},z||{}));
const H=(n,pic,ref,name,b,x,z)=>R(n,Object.assign({ref,pic,d:'door',t:'special',sp:'hire',n:name,b,x},z||{}));
const sadS=(n,pic,ref,name,b,g,x,z)=>R(n,Object.assign({ref,pic,d:'door',t:'item',steed:1,slot:'steed',hands:0,big:true,n:name,b,g,x},z||{}));
const G_=(n,pic,ref,name,b,g,x,z)=>I(n,pic,ref,name,'-',b,g,x,Object.assign({req:'steed',gear:1},z||{}));
const sadV=(k,b)=>({[/^(warrior|wizard|thief|cleric|bard)$/.test(k)?'cls':'race']:k,b});
// ---- treasures: 32 ----
I(1,'headband','p-bonnet','Spare Elbow Bonnet','head',0,400,'Gives you 1 extra hand.',{xh:1});
sadSP(3,'tr','tiny','p-dust','teeny','Teeny Dust','On your turn: one Big item of anyone is not Big. This stays with the item until a ring of undoing removes it.',{item:1,g:300,pers:{keep:1}});
sadSP(4,'tr','water','p-cordial','cordial','Switcheroo Cordial','Any time: you or your own hireling change sex. No penalty.',{item:1,g:600});
sadSP(5,'tr','sousaphone','p-horn','horn','Lonely Heart Horn','Your turn: rivals with a steed roll, the lowest gives you one. Already riding? It goes to your hand.',{item:1,g:300});
for(const [n,ref,p1,name,x] of [[6,'p-saddle','offsteed','Oops Went the Saddle','Go up a level. Also choose any steed in play: it is discarded with all that is on it.'],[7,'p-payroll','offhire','Accident at Payroll','Go up a level. Also choose any hireling in play: it is discarded. Its items stay with its owner.']])sadSP(n,'tr','loophole',ref,p1,name,x);
L(8,'l1','p-l1','Cosplay Commitment');L(13,'l4','p-l2','Lava Surprise Delivery');L(14,'l5','p-l3','Self-Service Shrine Raid');L(15,'l6','p-l4','Jackboot Bowling');
G_(9,'favor','p-lozenge','Gabby Lozenge',2,400,'Your steed talks: +2. It stays on that steed.');
sadSP(10,'tr','genius','p-gumdrops','upgrade','Brainy Gumdrops','On a hireling, any time: +2. Too clever now to take the fall for you. It goes where the hireling goes.',{item:1,g:400,b:2,hup:1,smart:1});
sadSP(11,'tr','sandwich','p-bits','bits','Crunchy Bribe Bits','Your turn, no steed yet: take another hero’s steed. It is yours now.',{item:1,g:200});
I(16,'favor','p-sparkly','Extra Sparkly','-',2,null,'Fix it to an item with a bonus, for good: +2 more.',{att:'any'});
G_(17,'sneakers','p-feathers','Clip-Clop Feathers',2,600,'Wings for your steed: +2, and +1 to run away. It stays on that steed.',{run:1,wing:1});
sadSP(18,'tr','hotsauce','p-tonic','upgrade','Grump Tonic','On a hireling, any time: +3. It goes where the hireling goes.',{item:1,g:500,b:3,hup:1});
G_(19,'blazing','p-reins','Spicy Reins',3,600,'Your steed breathes fire: +3, a fire attack. It stays on that steed.',{tags:['fire']});
I(20,'undoring','p-kismet','Kismet Edition','-',2,null,'Fix it to an item with a bonus, for good: +2 more.',{att:'any'});
I(21,'rod','p-gizmo','Turbo Gizmo Deluxe','-',2,null,'Fix it to an item with a bonus, for good: +2 more.',{att:'any'});
I(22,'jerkin','p-cuirass','Fry Basket Cuirass','armor',2,400,'+2 bonus.');
I(23,'rod','p-stick','Sizzle Stick','1h',3,700,'A fire attack.',{tags:['fire']});
I(24,'antler','p-noggin','Hockey Night Noggin','head',2,500,'+2 bonus.');
I(25,'stompy','p-tootsies','Toxic Tootsies','foot',2,null,'No other footgear. No curse or mishap takes them; only a ring of undoing gets them off. No gold value.',{weld:1,notitem:1,wear:1});
I(26,'sneakers','p-stompers','Stunt Stompers','foot',0,500,'You may ride two steeds, with all that is good and bad about both.',{two2:1,wear:1});
sadSP(27,'tr','heist','p-poach','poach','Poach the Help','Your turn: discard this and two more cards to take any hireling in play.');
I(28,'title','p-diploma','Middle Manager Diploma','-',0,400,'You may have 1 more hireling.',{dip:1});
sadSP(29,'tr','hexgoose','p-quacker','quack','Royal Quacker Roulette','Take the duck or bin it. Roll: 1-2 lose a level, 6 gain one, else a treasure face up and a door face down.');
I(30,'longbow','p-twang','Twangy Grumpstring','2h',3,500,'+3 bonus.');
I(31,'cudgel','p-bonker','Stinky Bonker','1h',3,500,'+3 bonus.');
I(32,'bucket','p-barrel','Barrel of Regret','armor',1,100,'+1 bonus.');
I(33,'pole','p-plank','Detention Plank','1h',2,500,'+2 bonus.');
I(34,'halberd','p-reaper','Double-Ended Reaper Toy','2h',4,600,'+4 bonus.');
// ---- steeds: 9 ----
sadS(49,'rascal','p-stripecat','Nine-Lives Stripecat',3,600,'A steed. If it is killed, it comes back to your hand.',{lives:1});
sadS(52,'hound','p-howler','Loyal Howler',2,500,'A steed. No card or power lets another hero take it. It can still be sold or thrown away.',{howl:1});
sadS(55,'rooster','p-clucker','Yellow-Bellied Clucker',1,300,'A steed. All your rolls to run away succeed.',{sp:'autorun'});
sadS(56,'wyrm','p-limo','Scaly Limousine',5,1000,'A steed: +1 to run away. No steed upgrade works on it.',{run:1,nogear:1});
sadS(63,'skygrif','p-flyer','Feathered Frequent Flyer',2,500,'A steed: +2 to run away. No strap-on wings: it has wings.',{run:2,nowing:1});
sadS(65,'pony','p-trots','Sir Trots-a-Lot',2,500,'A steed. You may carry 1 more Big item.',{bigx:1});
sadS(87,'toads','p-shell','Shellback Express',2,500,'A steed: -1 to run away. 1 more Big item, and 2 more cards in your hand.',{run:-1,bigx:1,hl:2});
sadS(89,'boulder','p-hopper','Colossal Desert Hopper',3,700,'A steed. A curse hits you? Roll: on 5 or 6 you may ignore it.',{sp:'camel'});
sadS(90,'hellmouse','p-neck','Stubborn Long-Neck',3,500,'A steed that won’t flee. To run you must discard it, then you get away. Keep it and the mishap happens.',{sp:'stubborn'});
// ---- hirelings: 15 ----
const hold=(who,z)=>Object.assign({carry:who,only1:1},z);
const sadX=who=>`Holds and uses one item for ${who} only.`;
H(40,'nerd','p-tinker','Pocket Tinker Helper',1,sadX('Gnomes')+' One more Big item. He is male.',hold('gnome',{hr:'gnome',hs:'m',bigx:1}));
H(42,'amazon','p-buxom','Buxom Backup',2,'+2, no other power. Only a man may hire her.',{only:'m',hs:'f'});
H(44,'porter','p-snack','Short Snack Porter',1,sadX('Halflings')+' The next item you lose comes back to your hand.',hold('halfling',{hr:'halfling',porter:1}));
H(50,'swash','p-pal','Hefty Peter Pal',2,'+2. A hireling or a steed, your choice: change it on your own turn. Never an item.',{pal:1});
H(61,'longbow','p-archer','Perky Archer Intern',2,sadX('Elves'),hold('elf',{hr:'elf'}));
H(68,'swash','p-temp','Tusky Temp',2,sadX('Orcs'),hold('orc',{hr:'orc'}));
H(69,'dwarf','p-axebud','Beardy Axe Buddy',3,sadX('Dwarves'),hold('dwarf',{hr:'dwarf'}));
H(85,'thief','p-shady','Shady Pocket Pal',1,sadX('Thieves')+' You have 1 more hand.',hold('thief',{hc:'thief',xh:1}));
H(86,'wizard','p-spark','Apprentice Sparkfingers',2,sadX('Wizards'),hold('wizard',{hc:'wizard'}));
H(88,'warrior','p-beef','Purring Beefcake',2,'+2, no other power. Only a woman may hire him.',{only:'f',hs:'m'});
H(93,'twin','p-ballad','Ballad-Belting Sidekick',1,sadX('Bards')+' +1 to run away.',hold('bard',{hc:'bard',run:1}));
H(99,'halberd','p-recruit','Spear-Carrying Recruit',2,sadX('Warriors'),hold('warrior',{hc:'warrior'}));
H(103,'porter','p-grandpa','Discount Grandpa',0,'No bonus, no power. Good only to take the fall. Not even a Loophole gives him more.',{never:1});
H(108,'favor','p-sister','Sister Backup',1,sadX('Clerics')+' +2 more against undead and demons.',hold('cleric',{hc:'cleric',vu:2}));
// ---- curses: 5 ----
CU(37,'hexrust','p-gas','Gassy Saddle Buddy','Your steed has wind. Your hirelings run off, and you take no new one while you ride that steed.',[['pers']],{pers:{gas:1}});
CU(54,'paste','p-glue','Glue Trap Tiles','Everyone has -1 to run away for the rest of the game. Only a ring of undoing removes it.',[['pers']],{pers:{glue:1}});
CU(64,'hextax','p-wage','Wage Day Shakedown','Everyone with a hireling: pay two cards for each, or let it go.',[['saddleWages']]);
CU(76,'sandwich','p-pantry','Empty Pantry','All riders roll. The lowest feeds the others with their steed: discard it.',[['saddleFeed']]);
CU(92,'hexrace','p-misery','Misery Loves Company','Every player but the one who played this loses 1 level. A ring of undoing saves its owner only.',[['saddleMisery']]);
// ---- monsters: 30 ----
M(36,'barfabunny','p-huffy','Huffy Bunny',10,3,'Fire counts double against it.','You doze off. The player on your left picks one of your items; it is gone.',[['saddleLeft']],{sp:'cold'});
M(41,'rooster','p-hooter','Plucked Hooter',9,3,'A Wizard may give it new feathers: its treasure without a fight, but no level.','It eats your steed. None? It eats the first steed it finds, going round the table.',[['saddleEat']],{sp:'saddleOwl'});
M(43,'hexhen','p-egg','Ominous Omelette-To-Be',1,1,'+4 against Clerics.','It hatches all over you. Lose 1 level.',[['lvl',1]],{vs:[sadV('cleric',4)]});
M(45,'mites','p-dangler','Teensy Web Dangler',1,1,'+2 against women.','One tiny bite and you die.',[['death']],{vs:[{sex:'f',b:2}]});
M(46,'hatmuncher','p-barber','Fuzzball Barber',8,2,'-3 against Dwarves.','It takes your hair. Lose your headgear.',[['item','head','all']],{vs:[sadV('dwarf',-3)]});
M(47,'genius','p-gamer','Basement Gamer Brute',6,2,'','It takes your die: at your next roll the player on your left just names the result.',[['saddleDie']]);
M(53,'troll','p-potter','Gorilla Ceramicist',15,4,'+3 against Wizards, -3 against Elves. Won’t chase level 2 or lower.','Lose all items that only your class may use.',[['saddleClass']],{lv:2,nop:2,vs:[sadV('wizard',3),sadV('elf',-3)]});
M(57,'snooze','p-smasher','Snooze Smasher',2,1,'+3 against Orcs.','You wake up, it was a dream. Discard your whole hand.',[['hand','all']],{vs:[sadV('orc',3)]});
M(58,'lizards','p-deadbeats','Buzzing Deadbeats',2,1,'Undead.','Give up one item of your choice; the player on your right picks it up.',[['saddleRight']],{undead:true});
M(66,'dread','p-snitch','Bloodshot Snitch',16,4,'+4 against Thieves. Won’t chase level 3 or lower.','It tells all: show your hand.',[['saddleShow']],{lv:2,nop:3,vs:[sadV('thief',4)]});
M(67,'boulderitem','p-colossus','Sneaky Colossus',19,5,'-2 against Thieves. Won’t chase level 5 or lower.','You die, unless you have a Big item to hide behind.',[['saddleHide']],{lv:2,nop:5,vs:[sadV('thief',-2)]});
M(70,'slugs','p-pudding','Trigger-Happy Pudding',4,2,'+3 against Elves, -3 against Orcs.','Holes and goo. Discard your armor.',[['item','armor','all']],{vs:[sadV('elf',3),sadV('orc',-3)]});
M(72,'imp','p-yorick','Huggable Yorick',1,1,'Undead. +2 against women.','A man becomes a woman, -5 in the next fight. A woman discards one card.',[['saddleYorick']],{undead:true,vs:[{sex:'f',b:2}]});
M(73,'horde','p-buffalo','Blah Blah Buffalo',7,2,'-4 against Bards.','No headgear? You plug your ears with your boots: lose your footgear.',[['saddleEars']],{vs:[sadV('bard',-4)]});
M(74,'rattle','p-paper','Poltergeist Paperwork',5,2,'Undead. +4 against Warriors.','If you have hirelings, one of them flees.',[['saddleFlee']],{undead:true,vs:[sadV('warrior',4)]});
M(75,'gooey','p-wobble','Purple Wobble Spread',3,1,'+3 against Dwarves, +2 against Halflings.','A steed licks it off. No steed? Lose one small item.',[['saddleLick']],{vs:[sadV('dwarf',3),sadV('halfling',2)]});
M(77,'pyramid','p-whatsit','Forgetful Whatsit',11,3,'','Show your hand. Each rival, lowest level first, takes one card.',[['saddleTakes']]);
M(78,'ficus','p-shrub','Lurking Shrubbery',3,1,'Undead. -2 against Thieves.','Lose 1 level.',[['lvl',1]],{undead:true,vs:[sadV('thief',-2)]});
M(80,'duckbill','p-polar','Moody Polar Pal',13,3,'Roll when met. Even: fight. Odd: it runs off for good.','Roll. Even: discard two cards. Odd: draw a treasure.',[['saddleBear']],{sp:'saddlePolar'});
M(81,'parrot','p-squawk','Origami Squawker',2,1,'+4 against Bards.','Your die hates you: your next roll to run away fails.',[['saddleFail']],{vs:[sadV('bard',4)]});
M(83,'hexmirror','p-sphinx','Stand-Up Sphinx',12,3,'Tell it a silly joke, or it gets +5.','Lose 1 level.',[['lvl',1]],{sp:'saddleJoke'});
M(84,'primordial','p-boss','Wand-Waving Mob Boss',14,4,'-4 against Clerics.','Lose a hireling. None? Lose your steed.',[['saddleMob']],{vs:[sadV('cleric',-4)]});
M(94,'hound','p-jowl','Droopy Jowl Hound',5,2,'+2 against Halflings and Gnomes.','Lose your footgear.',[['item','foot','all']],{vs:[{or:[{race:'halfling'},{race:'gnome'}],b:2}]});
M(95,'gnawers','p-super','Skeleton Shift Supervisor',18,5,'Undead. -4 against Halflings and Warriors. Won’t chase level 4 or lower.','Discard all items with +3 or more, except steeds.',[['saddleBig3']],{lv:2,nop:4,undead:true,vs:[sadV('halfling',-4),sadV('warrior',-4)]});
M(97,'balloons','p-cyclone','Windbag Cyclone',20,5,'Won’t chase level 5 or lower.','All your items except Big ones blow away.',[['saddleBlow']],{lv:2,nop:5});
M(102,'pitchman','p-mutton','Ahoy Mutton Matey',4,2,'+4 against men.','Discard the item with your biggest bonus.',[['item','best']],{vs:[{sex:'m',b:4}]});
M(110,'inferno','p-vroom','Vroom Vroom Beast',17,4,'+4 against anyone on a steed. Won’t chase level 4 or lower.','Giant wheels roll over you. Lose 2 levels.',[['lvl',2]],{lv:2,nop:4,vs:[{steed:1,b:4}]});
// ---- monster boosts: 9 ----
const plus=(n,pic,ref,name,who)=>B(n,pic,ref,name,5,1,`+5 to a monster${who?`, and 5 more against ${who}s`:''}. If it is beaten, 1 more treasure.`,who?{vs:[sadV(who.toLowerCase(),5)]}:{});
plus(59,'snooze','p-tiptoe','Tiptoeing','Thief');plus(60,'fizz','p-fangs','Fangtastic');plus(100,'wildfire','p-brim','Straight Outta Brimstone','Cleric');plus(105,'rod','p-tin','Tin-Plated','Warrior');plus(107,'sousaphone','p-kilt','Kilted Serenade','Bard');
B(71,'wall','p-proof','Spell-Proof',5,1,'+5, and 5 more against Wizards. The Wizard’s charm does nothing to it. If beaten, 1 more treasure.',{vs:[sadV('wizard',5)],nocharm:1});
B(79,'slurper','p-snack-mad','Snack-Deprived',10,2,'+10 to a monster. If it is beaten, 2 more treasures.');
B(104,'tiny','p-fun','Fun-Sized',-5,-1,'-5 to a monster. If it is beaten, 1 less treasure (never below 1).');
})();
// the steed side of the pal: not in the deck, the card turns into it
DEF['xc-p-palsteed']={k:'xc-p-palsteed',ref:'dk-xc-p-pal',x3:'c',pub:2,d:'door',t:'item',steed:1,slot:'steed',hands:0,big:true,notitem:1,pic:'swash',n:'Hefty Peter Pal',b:2,g:null,x:'+2. Ridden as a steed. Drop it on your turn to make it a hireling again.'};
// the box is on sale again
{const e=XOUT.find(e=>e.k==='c');if(e){XOUT.splice(XOUT.indexOf(e),1);EXPS.push(e);EXPS.sort((a,b)=>a.k<b.k?-1:1)}}
// ---------- what the cards do ----------
const saddleRiders=ex=>alive().filter(o=>!o.dead&&o!==ex&&steedIds(o).length);
const saddleSteeds=(ex,takeable)=>alive().filter(o=>!o.dead&&o!==ex).flatMap(o=>steedIds(o).filter(id=>!takeable||!cd(id).howl&&o.eq.some(e=>e.id===id)));
const saddleHired=ex=>alive().filter(o=>!o.dead&&o!==ex).flatMap(o=>[o.hire,o.hire2].filter(x=>x!=null));
const saddleOwner=id=>alive().find(o=>o.hire===id||o.hire2===id||o.tame===id||o.eq.some(e=>e.id===id));
const saddleOwn=p=>itemPool(p,'any').filter(id=>!cd(id).steed);
const saddleBig=()=>alive().flatMap(o=>o.eq.filter(e=>!cd(e.id).steed&&e.to==null&&P1.bigE(o,e.id)).map(e=>e.id));
const saddleCards=(p,not)=>p.hand.concat(itemPool(p,'any')).filter(id=>id!==not);
function saddleMount(p,id){const have=steedIds(p).length;if(have<saddleMany(p)){const o=saddleOwner(id);p.eq.push(...lift(o,id));lg(p.i,`${p.nm} takes ${cname(id)} from ${o.nm} and rides it.`);syncKids(p)}else{const o=saddleOwner(id),l=lift(o,id);p.hand.push(id);l.slice(1).forEach(x=>discard(x.id));lg(p.i,`${p.nm} takes ${cname(id)} from ${o.nm} into the hand.`)}}
// ---- the things that only show after a move: upgrades and boots follow their card, comebacks ----
function saddleTick(){const gone=id=>G.td.includes(id)||G.dd.includes(id),pull=id=>{for(const z of [G.td,G.dd]){const j=z.lastIndexOf(id);if(j>=0)z.splice(j,1)}};
  const news=G.log.filter(l=>l.n>(G.saddleLn||0)).map(l=>l.s);G.saddleLn=G.ln;const thrown=news.some(s=>/ sells |only one steed|only one hireling/.test(s));
  for(const id in G.C){const k=G.C[id],n=+id;if(k==='xc-p-palsteed'&&!alive().some(o=>o.eq.some(e=>e.id===n)))G.C[id]='xc-p-pal'}
  for(const p of G.pl){
    for(const e of p.eq.slice()){const c=cd(e.id);if(c.hup&&e.to!==p.hire&&e.to!==p.hire2){p.eq.splice(p.eq.indexOf(e),1);const o=G.pl.find(o=>o.hire===e.to||o.hire2===e.to);if(o)o.eq.push(e);else{discard(e.id);lg(p.i,`${cname(e.id)} goes with the hireling.`)}}
      if(c.weld&&e.on)(G.weld=G.weld||{})[e.id]=p.i;if(c.lives)(G.lives=G.lives||{})[e.id]=p.i}
    if(p.dead)continue;
    if(p.hire2!=null&&p.hcheat==null&&!eqItems(p).some(x=>cd(x).dip)){const id=p.hire2;p.hire2=null;for(const e of p.eq)if(e.hb===2){e.hb=0;e.on=false}discard(id);lg(p.i,`${p.nm} can't keep ${cname(id)} without the diploma.`)}
    for(const q of p.curse.slice())if((cd(q).pers||{}).gas){G.gas=G.gas||{};if(G.gas[q]==null)G.gas[q]=steedId(p)??-1;
      if(!steedIds(p).includes(G.gas[q])){delete G.gas[q];p.curse.splice(p.curse.indexOf(q),1);discard(q);lg(p.i,`The air is clear again around ${p.nm}.`)}else while(p.hire!=null)dropHire(p,'the smell')}
    if(p.hire!=null&&hireC(p).only&&!P1.sex(p,hireC(p).only))dropHire(p,'only for the other sex');
    for(const q of p.curse.slice()){const it=(G.small||{})[q];if(it!=null&&!alive().some(o=>o.hand.includes(it)||o.eq.some(e=>e.id===it))){delete G.small[q];p.curse.splice(p.curse.indexOf(q),1);discard(q)}}
    for(const h of [p.hire,p.hire2])if(h!=null&&cd(h).porter){G.porter=G.porter||{};const r=G.porter[h],mine=p.eq.map(e=>e.id).concat(p.hand).filter(x=>cd(x).t==='item');
      if(!r||r.p!==p.i)G.porter[h]={p:p.i,items:mine};else if(r.items){const x=r.items.find(gone);if(x!=null){pull(x);p.hand.push(x);r.items=null;lg(p.i,`${cname(x)} comes back to ${p.nm}'s hand.`)}else r.items=mine}}}
  for(const h in G.porter||{})if(!alive().some(o=>o.hire===+h||o.hire2===+h))delete G.porter[h];
  for(const k in G.weld||{}){const id=+k,o=P(G.weld[k]),e=o.eq.find(e=>e.id===id);if(o.dead||G.loot){delete G.weld[k];continue}if(e){e.on=true;continue}
    const other=alive().find(x=>x.hand.includes(id)||x.eq.some(e=>e.id===id));let kids=[];if(other){const j=other.hand.indexOf(id);if(j>=0)other.hand.splice(j,1);else kids=lift(other,id).slice(1)}else if(gone(id))pull(id);else{delete G.weld[k];continue}o.eq.push({id,on:true},...kids);lg(o.i,`${cname(id)} will not leave ${o.nm}.`)}
  for(const k in G.lives||{}){const id=+k,o=P(G.lives[k]);if(!gone(id))continue;delete G.lives[k];if(o.dead||thrown)continue;pull(id);o.hand.push(id);lg(o.i,`${cname(id)} has lives left: back to ${o.nm}'s hand.`)}}
{const {slips,enter,plays,play,ai,aiMove,run,cats,ringRun,worn2,bigE}=P1,amulet=P1.rolled.amulet;
// the die the Gamer took, and the roll that must fail
const set=(r,v,fail)=>{let ok=r.good.includes(v);if(r.what==='run'){const q=G.cb.runs[r.run];q.r=v;if(fail)q.nope=1;q.ok=ok=!fail&&P1.ok(v,q.mod)}G.lastRoll=Object.assign({},G.lastRoll,{v,ok,id:G.lastRoll.id+1})};
Object.assign(P1,{
  slips(){if(!G.q&&!G.ops.length&&!G.then&&!G.winner)saddleTick();slips()},
  worn2:(p,s)=>worn2(p,s)||s==='amulet'&&worn2(p,'camel'),
  bigE:(p,id)=>bigE(p,id)&&!Object.entries(G.small||{}).some(([q,it])=>it===id&&G.pl.some(o=>o.curse.includes(+q))),
  run(p,cb,m){const s=steedIds(p).map(id=>cd(id).run||0).filter(Boolean);return run(p,cb,m)+(alive().some(o=>o.curse.some(id=>(cd(id).pers||{}).glue))?-1:0)+(s.length>1?s.reduce((a,x)=>a+x,0)-Math.max(...s):0)},
  cats(r,v,i){const p=P(r.p);if(i===0){const by=(G.die3||{})[r.p];
      if(by!=null){delete G.die3[r.p];choose(by,'p1',[1,2,3,4,5,6],{k:'p1',f:'saddleDie',r,p:r.p},`Name ${p.nm}'s die roll.`);return}
      if(p.saddleFail&&r.what==='run'){p.saddleFail=false;set(r,v,true);lg(r.p,`${p.nm}'s die refuses: no escape.`)}}
    cats(r,v,i)},
  ringRun(p,q){const cb=G.cb,m=runMon(q),neck=steedIds(p).find(id=>cd(id).sp==='stubborn'),k='ln'+p.i,c=mdef(m);
    if(neck!=null&&cb.used[k]===undefined&&!(c.nop&&p.lvl<=c.nop)){choose(p.i,'p1',['Leave it and get away','Keep it: take the mishap'],{k:'p1',f:'saddleNeck',p:p.i,id:neck},`${cname(neck)} won't run.`);return true}
    if(cb.used[k]){q.ok=cb.used[k]===1;q.glued=true;if(!q.ok)lg(p.i,`${p.nm} stays with the Long-Neck.`);finishRun(q);return true}
    return ringRun(p,q)},
  enter(id,first){if(enter(id,first))return true;const cb=G.cb,j=cb.mons.findIndex(m=>m.id===id);if(j<0)return false;const c=mdef(cb.mons[j]),f=P(cb.who);
    if(c.sp==='saddleOwl'&&isCls(f,'wizard'))choose(f.i,'p1',['New feathers: treasure, no fight','Fight it'],{k:'p1',f:'saddleOwl',m:id},'The bird looks cold.');
    if(c.sp==='saddleJoke')choose(f.i,'p1',['Tell it a silly joke','Say nothing: it gets +5'],{k:'p1',f:'saddleJoke',m:id},'Why did the hero kick the door? The knob was too high. Tell it?');
    if(c.sp==='saddlePolar'){const v=d6();lg(f.i,`${f.nm} rolls ${v} for ${c.n}: ${v%2?'it runs off!':'it wants to fight.'}`);if(v%2){const m=cb.mons.splice(j,1)[0];m.enh.forEach(discard);discard(m.id);cb.loot=!cb.killed.length;checkEmpty();return true}}
    return false},
  plays(p,id,c,x){const o=[{act:'play',card:id}],cb=G.cb,yes=a=>a?o:[],my=x.my&&calmPh(),any=x.inCb||my;switch(c.p1){
    case 'teeny':return yes(my&&saddleBig().length);
    case 'cordial':return yes(any);
    case 'horn':return yes(my&&saddleRiders(p).some(r=>saddleSteeds(p,true).some(s=>r.eq.some(e=>e.id===s))));
    case 'offsteed':case 'offhire':return yes(any&&!dn('kill',p));
    case 'upgrade':return yes(any&&[p.hire,p.hire2].some(h=>h!=null&&!cd(h).never));
    case 'bits':return yes(my&&!steedIds(p).length&&saddleSteeds(p,true).length);
    case 'poach':return yes(my&&saddleCards(p,id).length>=2&&saddleHired(p).length);
    case 'quack':return yes(my)}
    return plays(p,id,c,x)},
  play(p,id,c){const s=p.i,cb=G.cb;if(!['teeny','cordial','horn','offsteed','offhire','upgrade','bits','poach','quack'].includes(c.p1))return play(p,id,c);
    if(c.p1!=='teeny'&&c.p1!=='upgrade')discard(id);lg(s,`${p.nm} plays ${c.n}.`);const again=()=>{if(cb&&G.cb===cb&&s!==cb.who)reopen()};
    switch(c.p1){
    case 'teeny':choose(s,'p1',saddleBig(),{k:'p1',f:'saddleDust',p:s,id},'Which item is not Big any more?');return;
    case 'cordial':{const h=[p.hire,p.hire2].filter(x=>x!=null);choose(s,'p1',['Change my own sex'].concat(h),{k:'p1',f:'saddleSex',p:s},'Who changes?');return}
    case 'horn':{let low=saddleRiders(p).filter(r=>saddleSteeds(p,true).some(x=>r.eq.some(e=>e.id===x)));while(low.length>1){const v=low.map(()=>d6()),m=Math.min(...v);lg(s,low.map((o,i)=>`${o.nm} ${v[i]}`).join(', ')+'.');low=low.filter((o,i)=>v[i]===m)}
      if(low[0])choose(low[0].i,'p1',saddleSteeds(p,true).filter(x=>low[0].eq.some(e=>e.id===x)),{k:'p1',f:'saddleTakeSteed',p:s},`The horn calls: give ${p.nm} one of your steeds.`);return}
    case 'offsteed':case 'offhire':{gainLv(p,1,c.n,false);const l=c.p1==='offsteed'?saddleSteeds(null):saddleHired(null);if(l.length&&!G.winner)choose(s,'p1',l,{k:'p1',f:c.p1==='offsteed'?'saddleOffSteed':'saddleOffHire'},c.p1==='offsteed'?'Which steed goes?':'Which hireling goes?');again();return}
    case 'upgrade':{const h=[p.hire,p.hire2].filter(x=>x!=null&&!cd(x).never);choose(s,'p1',h,{k:'p1',f:'saddleUp',p:s,id},'Which hireling gets it?');return}
    case 'bits':choose(s,'p1',saddleSteeds(p,true),{k:'p1',f:'saddleTakeSteed',p:s},'Take which steed?');return;
    case 'poach':queue(p,[['saddlePay',2,id],['saddleSteal']],id);runOps();return;
    case 'quack':choose(s,'p1',['Accept the duck','Just discard it'],{k:'p1',f:'saddleDuck',p:s},'Accept the duck?');return}},
  ai(p,opts,c){const worst=()=>opts.slice().sort((a,b)=>cardValue(p,a)-cardValue(p,b))[0],best=()=>opts.slice().sort((a,b)=>cardValue(p,b)-cardValue(p,a))[0],
      enemy=()=>opts.slice().sort((a,b)=>{const v=id=>{const o=saddleOwner(id);return !o||o===p?-99:threat(o)+(cd(id).b||0)};return v(b)-v(a)})[0];
    switch(c&&c.f){
    case 'saddleDie':return opts.find(v=>!c.r.good.includes(v))||1;
    case 'saddleNeck':return opts[aiRisk(p)?0:1];
    case 'saddleOwl':return opts[winning(G.cb)&&p.lvl>=7?1:0];
    case 'saddleSex':return opts[0];
    case 'saddleDust':return opts.find(id=>saddleOwner(id)===p)||opts[0];
    case 'saddleTakeSteed':return opts.includes(steedId(p))?worst():opts.length&&saddleOwner(opts[0])===p?worst():best();
    case 'saddleOffSteed':case 'saddleOffHire':return enemy();
    case 'saddleUp':return best();
    case 'saddlePal':return steedId(p)==null&&p.hand.some(x=>cd(x).sp==='hire')?opts[0]:opts[2];
    case 'saddleSteal':return enemy();
    case 'saddleWage':return opts[saddleOwn(p).concat(p.hand).filter(x=>cardValue(p,x)<8).length>=2&&hireV(cd(c.h))>3?0:1];
    case 'saddleGiveRight':return worst()}
    return ai(p,opts,c)},
  aiMove(p,vm){const cb=G.cb,f=k=>vm.find(m=>m.act==='play'&&cd(m.card).p1===k);let m;
    if(!G.q){const calm=!cb||cb.stage==='run',l=leader(p.i),two=eqItems(p).some(x=>cd(x).dip)&&p.hire2==null&&p.hire!=null;
      if(calm){if(m=two&&vm.find(m=>m.act==='play'&&cd(m.card).sp==='hire'))return m;
        const rich=o=>o&&o!==p;
        if(m=f('upgrade')||f('quack')&&p.lvl<7&&f('quack')||f('bits')||f('horn')||f('offsteed')&&saddleSteeds(p).length&&f('offsteed')||f('offhire')&&saddleHired(p).length&&f('offhire'))return m;
        if((m=f('poach'))&&!p.hire&&saddleCards(p,m.card).filter(x=>cardValue(p,x)<6).length>=2)return m;
        if((m=f('teeny'))&&saddleOwn(p).some(x=>P1.bigE(p,x))&&p.hand.some(x=>cd(x).t==='item'&&cd(x).big&&!cd(x).steed))return m;
        const cur=vm.filter(m=>m.act==='play'&&/^xc-p-(gas|wage|pantry|misery|glue)$/.test(G.C[m.card])&&rich(P(m.tgt))&&l&&m.tgt===l.i).find(m=>{const k=G.C[m.card];return k==='xc-p-gas'?steedId(l)!=null&&l.hire!=null:k==='xc-p-wage'?saddleHired(p).length&&p.hire==null:k==='xc-p-pantry'?steedId(p)==null&&saddleRiders(p).length:l.lvl>p.lvl});if(cur&&G.phase!=='setup'&&!aiHold(p,l))return cur}
      else if(p.i===cb.who||p.i===cb.help){if(m=f('upgrade'))return m;if(!winning(cb)&&(m=f('cordial'))){const s=p.sex;p.sex=s==='m'?'f':'m';const w=winning(cb);p.sex=s;if(w)return m}}}
    return aiMove(p,vm)}
});
P1.rolled.amulet=(r,v)=>{const p=P(r.p);if(worn2(p,'amulet'))return amulet(r,v);if(v<5)return curseOn(p,r.id,r.by,r.kicked);lg(p.i,`A ${v}: ${p.nm}'s steed steps over the curse.`);discard(r.id)};
Object.assign(P1.cont,{
  saddleDie(c,v){const r=c.r;G.lastRoll.who=c.p;set(r,v);lg(c.p,`The roll is called: ${v}.`);cats(r,v,0)},
  saddleNeck(c,v){const p=P(c.p),leave=/^Leave/.test(v);G.cb.used['ln'+c.p]=leave?1:2;if(leave){loseCard(p,c.id,'left behind');revalidate(p)}nextRun()},
  saddleOwl(c,v){const j=G.cb?G.cb.mons.findIndex(m=>m.id===c.m):-1;if(j>=0&&/^New/.test(v))P1.away(j,false)},
  saddleJoke(c,v){const m=G.cb&&G.cb.mons.find(m=>m.id===c.m);if(m&&/^Say/.test(v)){m.add=(m.add||0)+5;lg(G.cb.who,'Not funny enough: +5.')}},
  saddleDust(c,v){const p=P(c.p);if(v==null){discard(c.id);return}p.curse.push(c.id);(G.small=G.small||{})[c.id]=v;lg(c.p,`${cname(v)} is not Big any more.`)},
  saddleSex(c,v){const p=P(c.p);if(typeof v==='number'){const h=cd(v);(G.hsex=G.hsex||{})[h.k]=saddleHs(h)==='m'?'f':'m';lg(p.i,`${h.n} is ${G.hsex[h.k]==='m'?'male':'female'} now.`)}else{p.sex=p.sex==='m'?'f':'m';p.nosex=false;lg(p.i,`${p.nm} is ${p.sex==='m'?'male':'female'} now, with no penalty.`);revalidate(p)}if(G.cb&&G.cb.stage!=='run')reopen()},
  saddleTakeSteed(c,v){if(v!=null)saddleMount(P(c.p),v)},
  saddleOffSteed(c,v){const o=saddleOwner(v);if(!o)return;if(o.tame===v){dropSteed(o,'thrown off');return}loseCard(o,v,'thrown off');revalidate(o)},
  saddleOffHire(c,v){const o=saddleOwner(v);if(!o)return;if(o.hire2===v)swapHire(o);leaveHire(o,true);discard(v);fixBig(o);lg(o.i,`${o.nm} loses ${cname(v)}.`)},
  saddleUp(c,v){const p=P(c.p);if(v==null){discard(c.id);return}p.eq.push({id:c.id,on:true,to:v});lg(c.p,`${cname(v)} gets ${cname(c.id)}: +${cd(c.id).b}.`);if(G.cb&&G.cb.stage!=='run'&&c.p!==G.cb.who)reopen()},
  saddleSteal(c,v){const p=P(c.p),o=saddleOwner(v);if(!o)return;if(o.hire2===v)swapHire(o);const e=o.eq.find(e=>e.hb===1),it=e?lift(o,e.id):[];o.hire=null;nextHire(o);fixBig(o);newHire(p,v);p.eq.push(...it);lg(c.p,`${p.nm} takes ${cname(v)} from ${o.nm}.`)},
  saddlePal(c,v){const p=P(c.p),id=c.id;if(/^Leave/.test(v))return;const hired=p.hire===id;
    if(/^Ride/.test(v)){leaveHire(p,true);roomSteed(p,'only one steed each');G.C[id]='xc-p-palsteed';p.eq.push({id,on:true})}
    else{if(hired)leaveHire(p,true);else{kidsGo(p,id);lift(p,id);G.C[id]='xc-p-pal'}if(/^Hire/.test(v))newHire(p,id);else discard(id)}fixBig(p)},
  saddlePay(c,v){if(v!=null)spend(P(c.p),v)},
  saddleDuck(c,v){if(!/^Accept/.test(v))return;const p=P(c.p),x=d6();lg(c.p,`${p.nm} rolls ${x} for the duck.`);if(x<3)loseLv(p,1);else if(x===6)gainLv(p,1,'the duck',false);else{const h=p.hand.length;drawTo(p,'treasure',1);if(p.hand.length>h)lg(c.p,`Face up: ${cname(p.hand[p.hand.length-1])}.`);drawTo(p,'door',1)}},
  saddleWage(c,v){const p=P(c.p);if(/^Pay/.test(v))queue(p,[['handtable',2]],null,true);else if(p.hire===c.h||p.hire2===c.h){if(p.hire2===c.h)swapHire(p);dropHire(p,'unpaid')}},
  saddleGiveRight(c,v){if(v==null)return;const p=P(c.p),o=P(c.o),l=lift(p,v);if(!l.length)return;o.hand.push(...l.map(e=>e.id));lg(o.i,`${o.nm} picks up ${cname(v)}.`)}
});
}
const saddleNext=(p,d)=>{const n=G.pl.length;for(let j=1;j<n;j++){const o=P((p.i+d*j+n)%n);if(!o.gone&&!o.dead)return o}return null};
const saddleDrop1=(p,pool)=>{if(pool.length===1)loseCard(p,pool[0]);else if(pool.length)choose(p.i,'lose',pool,{k:'lose',p:p.i},'Choose what you lose.')};
Object.assign(OPS2,{
  saddlePay(p,op){const l=saddleCards(p,op[2]);if(!op[1]||!l.length)return;G.ops.unshift({p:p.i,op:['saddlePay',op[1]-1,op[2]],src:null});choose(p.i,'pay',l,{k:'p1',f:'saddlePay',p:p.i},'Discard a card to pay.')},
  saddleSteal(p){const l=saddleHired(p);if(l.length)choose(p.i,'p1',l,{k:'p1',f:'saddleSteal',p:p.i},'Take which hireling?')},
  saddleWages(){for(const o of alive())if(!o.dead)for(const h of [o.hire,o.hire2])if(h!=null)queue(o,[['saddleWage',h]],null)},
  saddleWage(p,op){const h=op[1];if(p.hire!==h&&p.hire2!==h)return;if(p.hand.length+saddleOwn(p).length<2)return void P1.cont.saddleWage({p:p.i,h},'No');choose(p.i,'p1',['Pay two cards',`Let ${cname(h)} go`],{k:'p1',f:'saddleWage',p:p.i,h},`${cname(h)} wants wages.`)},
  saddleFeed(){let low=saddleRiders(null);if(!low.length)return;while(low.length>1){const v=low.map(()=>d6()),m=Math.min(...v);lg(-1,low.map((o,i)=>`${o.nm} ${v[i]}`).join(', ')+'.');if(v.every(x=>x===m))continue;low=low.filter((o,i)=>v[i]===m)}dropSteed(low[0],'it feeds the others')},
  saddleMisery(p,op,src){const by=(G.cby||{})[src]??p.i;for(const o of alive())if(o.i!==by&&!o.dead&&o.lvl>1){if(o!==p&&o.hand.some(x=>cd(x).sp==='ward'))queue(o,[['ringq']],null);else{loseLv(o,1);lg(o.i,`${o.nm} loses 1 level.`)}}},
  saddleLeft(p){const o=saddleNext(p,1),l=saddleOwn(p);if(o&&l.length)choose(o.i,'dowse',l,{k:'p1',f:'lose',p:p.i},`Which item does ${p.nm} lose?`)},
  saddleRight(p){const o=saddleNext(p,-1),l=saddleOwn(p);if(o&&l.length)choose(p.i,'lose',l,{k:'p1',f:'saddleGiveRight',p:p.i,o:o.i},`Which item does ${o.nm} pick up?`)},
  saddleEat(p){if(steedIds(p).length)return void dropSteed(p,'eaten');const n=G.pl.length;for(let j=1;j<n;j++){const o=P((p.i+j)%n);if(!o.gone&&!o.dead&&steedIds(o).length)return void dropSteed(o,'eaten')}},
  saddleDie(p){const o=saddleNext(p,1);if(o){(G.die3=G.die3||{})[p.i]=o.i;lg(p.i,`${o.nm} will call ${p.nm}'s next roll.`)}},
  saddleClass(p){const mine=p.cls.map(id=>cd(id).cls);saddleOwn(p).filter(id=>{const c=cd(id),r=c.req1||(c.req?[].concat(c.req):[]);return r.length&&r.every(k=>mine.includes(k))}).forEach(id=>loseCard(p,id))},
  saddleShow(p){lg(p.i,`${p.nm}'s hand: ${p.hand.map(cname).join(', ')||'empty'}.`)},
  saddleHide(p){if(!saddleOwn(p).some(id=>P1.bigE(p,id)))die(p,'the Colossus')},
  saddleYorick(p,op,src){if(P1.both(p)||p.nosex)return;if(p.sex==='m')applyOp(p,['sex'],src);else applyOp(p,['handtable',1],src)},
  saddleEars(p,op,src){if(!saddleOwn(p).some(id=>cd(id).slot==='head'))applyOp(p,['item','foot','all'],src)},
  saddleFlee(p){if(p.hire!=null)dropHire(p,'terrified')},
  saddleMob(p){if(p.hire!=null)dropHire(p,'the boss');else dropSteed(p,'the boss')},
  saddleLick(p){if(!steedIds(p).length)saddleDrop1(p,saddleOwn(p).filter(id=>!P1.bigE(p,id)))},
  saddleTakes(p){const os=alive().filter(o=>o!==p&&!o.dead).sort((a,b)=>a.lvl-b.lvl);lg(p.i,`${p.nm}'s hand: ${p.hand.map(cname).join(', ')||'empty'}.`);os.forEach(o=>queue(p,[['saddleTake',o.i]],null))},
  saddleTake(p,op){if(p.hand.length)choose(op[1],'dowse',p.hand.slice(),{k:'p1',f:'take1',v:p.i,o:op[1]},`Take one card from ${p.nm}.`)},
  saddleBear(p){const v=d6();lg(p.i,`${p.nm} rolls ${v}.`);if(v%2)drawTo(p,'treasure',1);else applyOp(p,['handtable',2],null)},
  saddleFail(p){p.saddleFail=true},
  saddleBig3(p){saddleOwn(p).filter(id=>fullB(p,id)>=3).forEach(id=>loseCard(p,id))},
  saddleBlow(p){saddleOwn(p).filter(id=>!P1.bigE(p,id)).forEach(id=>loseCard(p,id))}
});
