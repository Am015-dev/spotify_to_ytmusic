// ---------- Tooth and Fossil (i) as printed: all 112 cards. Facts per card: content/x9.json; names, words and pictures are ours. Tests: fossils-test.js ----------
// New fields: dino = a dinosaur monster; bone = an item with bone in its name; paleo = a paleontologist hireling; fire / see "opt" = fire only when wished; firex = fire attacks fail on it; firedbl = they count double;
// nb = neighbours without a steed get +2; bite = the steed that bites on a die roll of 1; shoes2 = two footgears; noold = none of the older made-up race perks; also = a second slot it fills; cute = higher levels leave you alone
for(const c of CARDS)if(c.x3==='i')c.own=1;
(function(){const {m,i,o,l,cu,s,h,e,c,reg}=PSET('i');
XCOPY.i=['elf','wizard','loophole','xa-orc','warrior','thief','mixed','double','xb-bard','uninvited','uninvited','xb-gnome','dwarf','halfling','cleric','undoring','undoring','weighted','weighted'];
// ---- doors: race and class cards of this box ----
reg({ref:'p-scout',pic:'longbow',d:'door',t:'class',cls:'ranger',sup2:2,n:'Trail Scout Badge',x:'Tame a monster in your own fight: discard your steed and cards = its treasures; it is your steed with that bonus. +2 when you help.'});
reg({ref:'p-scale',pic:'lizards',d:'door',t:'race',race:'scale',noold:1,n:'Scaly Sunbathers Lodge',x:'Scalefolk. One-shots you play for monsters count double. +1 to run from monsters of level 10-15, +2 from level 16 up.'});
reg({ref:'p-centaur',pic:'pony',d:'door',t:'race',race:'centaur',noold:1,shoes2:1,n:'Half-Gallop Society',x:'Centaur. You may wear two footgears and ride any number of steeds.'});
// ---- curses: 7 ----
cu('inferno','p-lava','Lava Shower','Lose your armor.',[['item','armor','all']]);
cu('mites','p-biters','Ringed by Little Biters','Lose 1 level.',[['lvl',1]]);
cu('ficus','p-shrub','Shrub Was Too Small','Lose 1 level.',[['lvl',1]]);
cu('hexlvl','p-fittest','Survival of the Fittest','Lose 1 level.',[['lvl',1]]);
cu('slobber','p-bog','Sticky Black Bog','Lose your footgear.',[['item','foot','all']]);
cu('hexsex','p-panic','Caveman Panic Attack','Lose your headgear.',[['item','head','all']]);
cu('hexsmall','p-arms','Stubby Forearms','Lose an item.',[['loseany',1]]);
// ---- steeds: 5 ----
s('skygrif','p-glider','Leathery Glider',2,400,'A steed. +2 bonus.');
s('pony','p-charger','Three-Horn Charger',3,500,'A steed. +3 bonus.');
s('leech','p-longneck','Gigantic Long-Neck',3,500,'A steed. +3. The players right and left of you get +2 if they have no steed.',{nb:1});
s('rooster','p-scraper','Gentle Sky Scraper',2,400,'A steed. +2 bonus.');
s('hound','p-sprinter','Snappy Sprinter',4,400,'A steed. +4. When you roll a 1 on any die, it bites you (discard 2 cards) and runs off.',{bite:1});
s('wyrm','p-tyrant','Tiny-Arm Tyrant',4,600,'+4. When you get it, choose: a steed, or a hireling that you cannot sell.',{tyr:1});
DEF['xi-p-tyranthire']={k:'xi-p-tyranthire',ref:'dk-xi-p-tyranthire',x3:'i',pub:2,y:1,d:'door',t:'special',sp:'hire',n:'Tiny-Arm Tyrant, Hired',b:4,back:'xi-p-tyrant',pic:'wyrm',x:'A hireling. +4 bonus. It cannot be sold.'};
// ---- hirelings: 5 ----
h('nerd','p-brusher','Eager Bone Brusher','Paleontologist hireling. +2, and +1 more against a monster with Dino or Saur in its name.',{b:2,paleo:1});
h('halfling','p-digger','Littlest Digger','Paleontologist hireling. +1, and +1 more against a monster with Dino or Saur in its name.',{b:1,paleo:1});
h('genius','p-trowel','Dr. Trowel','Paleontologist hireling. +3, and +1 more against a monster with Dino or Saur in its name.',{b:3,paleo:1});
h('hellmouse','p-claw','Loyal Sickle Claw','A hireling. +3, and +3 more for each monster added to the fight: it calls its relatives.',{b:3,pack3:1});
h('porter','p-docent','Flag-Waving Docent','A hireling. +2. Nobody can add wandering monsters to your fight.',{b:2,guard:1});
// ---- boosts: 6 ----
e('hexhen','p-horned','Horned Headache',10,2,'+10 to a monster. If it is beaten, 2 more treasures.');
e('hatmuncher','p-appetite','Appetite for Heroes',5,1,'+5 to a monster. If it is beaten, 1 more treasure.');
e('sirens','p-flappy','Flappy Addition',5,1,'+5 to a monster. If it is beaten, 1 more treasure.');
e('pyramid','p-peabrain','Pea-Brained',-5,-1,'-5 to a monster. If it is beaten, 1 treasure fewer (never below 1).');
e('halberd','p-prickly','Prickly Rear',10,2,'+10 to a monster. If it is beaten, 2 more treasures.');
e('mirrors','p-uncatalog','Never Catalogued',5,1,'+5 to a monster. If it is beaten, 1 more treasure.');
// ---- monsters: 25 ----
m('gnawers','p-grazer','Beard-Nibbling Grazer',13,3,'Discard your headgear before the fight starts.','Lose your armor as well.',[['item','armor','all']],{sp:'i_hat'});
m('boulder','p-rhymer','Rhyming Claw Beast',12,3,'No special modifiers.','You are eaten: you are dead.',[['death']]);
m('rascal','p-furball','Out-of-Era Furball',10,3,'Items that take hands and all one-shots give double bonus against it.','None. It is not really here.',[],{sp:'i_fur'});
m('twins','p-harmony','Three-Part Harmony Saur',11,3,'A dinosaur. Does not chase heroes with a two-race card.','Discard one card for each of its three heads.',[['handtable',3]],{dino:1,sp:'i_half'});
m('duckbill','p-quack','Quacking Saur-Duck',7,2,'A dinosaur. +5 if another card with a picture of a duck has been on the table this game.','Lose 1 level and one item.',[['lvl',1],['loseany',1]],{dino:1,sp:'i_duck'});
m('tentacles','p-swinger','Saur-Tail Swinger',9,3,'A dinosaur. One-shots do not work against it.','Lose your armor. If you have none, you are dead.',[['i_armordie']],{dino:1,sp:'i_noshot'});
m('lizards','p-static','Static-Cling Saur',6,2,'A dinosaur. +1 for each different class in play.','Lose 1 level, unless you wear footgear: it insulates you.',[['i_insul']],{dino:1,sp:'i_classes'});
m('imp','p-saurling','Pocket-Size Saurling',5,2,'A dinosaur. Footgear gives double bonus against it.','Lose your footgear. If you have none, lose 1 level.',[['i_footor']],{dino:1,sp:'i_foot'});
m('slurper','p-sloshed','Sloshed Saur',8,2,'A dinosaur. +3 if your level is 5 or lower.','Lose your footgear.',[['item','foot','all']],{dino:1,sp:'i_low5'});
m('slugs','p-misprint','Misprint-o-Saur',5,2,'An undead dinosaur. Fire attacks do not work on it.','Give one random card to each rival whose level is lower than yours.',[['i_share']],{dino:1,undead:true,sp:'i_nofire',firex:1});
m('pergola','p-vine','Creeper Saur Vine',3,1,'A dinosaur. +3 against everyone except the lowest-level players.','Lose footgear; none: headgear; none: armor; none: discard a card.',[['i_cascade']],{dino:1,sp:'i_notlow'});
m('pharaoh','p-rockabilly','Rockabilly Saur',4,2,'An undead dinosaur. Ask every player for help until one agrees or all have refused.','Discard 1 card for each player who refused to help you.',[['i_refused']],{dino:1,undead:true,sp:'i_ask'});
m('rattle','p-bonepile','Mellow Bone Pile',3,1,'Undead. Fire attacks do not work on it.','Nothing much: just discard one card.',[['handtable',1]],{undead:true,sp:'i_nofire',firex:1});
m('balloons','p-blowup','Blow-Up Saur',4,2,'A dinosaur. +3 against anyone who has a class.','Discard the item that gives you the biggest bonus.',[['item','best']],{dino:1,sp:'i_hascls'});
m('barfabunny','p-cuddle','Cuddle-Me Saur',3,1,'A dinosaur. Fire attacks give double bonus against it.','Your level drops to that of the lowest-level player.',[['i_tolow']],{dino:1,sp:'i_hot',firedbl:1});
m('parrot','p-breakfast','The Breakfast Bird',2,1,'+6 if there are birds in your home.','Lose 1 level and discard one card.',[['lvl',1],['handtable',1]],{sp:'i_birds'});
m('toads','p-nest','Nestful of Saurlings',1,1,'A dinosaur. Instead of fighting, you may take the highest monster in the discards into your hand.','Their mother comes back: you are dead.',[['death']],{dino:1,sp:'i_nest'});
m('mites','p-quill','Quill Critter',1,1,'With two classes or two races from a mix card, nobody can help you.','Lose your armor. If you have none, lose 1 level.',[['i_armorlv']],{sp:'i_mix'});
m('horde','p-horno','Charging Horn-o-Saur',19,5,'A dinosaur. Does not chase anyone of level 2 or lower.','Discard one item. A Big one if you have any.',[['i_bigfirst']],{dino:1,lv:2,nop:2});
m('dread','p-boss','Snarling Saur Boss',20,5,'A dinosaur. Before you run it eats a steed or hireling. Does not chase level 4 or lower.','It eats one more. With no steed or hireling left, lose 2 levels.',[['i_eatmore']],{dino:1,lv:2,nop:4,sp:'i_eat'});
m('hexgoose','p-backside','Backside-First Saur',18,5,'A dinosaur. You get +2 to run away.','It sits on you. Twice. Lose 2 levels.',[['lvl',2]],{dino:1,lv:2,runm:2});
m('hexrotten','p-bonedry','Bone-Dry Saur',17,4,'An undead dinosaur. Fire attacks give double bonus against it.','Lose all items with Bone in their name. With none, lose 1 level.',[['i_nobones']],{dino:1,undead:true,lv:2,sp:'i_hot',firedbl:1});
m('hexcrisis','p-godfather','Leather-Wing Godfather',16,4,'+5 more against anyone with two classes by a two-class card.','You go to feed the prehistoric fish: you are dead.',[['death']],{lv:2,sp:'i_twocls'});
m('sniffer','p-museum','Cranky Museum Skeleton',15,4,'Undead. +5 if you are the highest-level player, or tied.','Lose your class.',[['cls','all']],{undead:true,lv:2,sp:'i_top'});
m('troll','p-bellow','Bellowing Saur',14,4,'A dinosaur. Your armor bonus goes to the monster, and armor powers do not work.','You are deafened: lose your headgear.',[['item','head','all']],{dino:1,sp:'i_bellow'});
// ---- one-shots ----
o('weighted','p-claycube','Meddler’s Clay Cube',0,300,'After your own die roll, turn it to any side. Single use.',{sp:'die'});
o('toads','p-eggs','Scrambled Saur Shells',3,200,'+3 to either side in any fight.');
o('sour','p-smoothie','Saur Smoothie',3,200,'+3 to either side in any fight.');
o('hugjuice','p-roar','Mighty Bellow',3,null,'Roar! +3 to either side, or kill the Bellowing Saur outright.',{sp:'garlic',kill:'roars back'});
o('slugs','p-doodoo','Fossil Doodoo',3,200,'+3 to either side in any fight.');
o('wildfire','p-skyrock','Sky Rock Delivery',5,null,'+5 to either side in any fight. A fire attack.',{tags:['fire']});
o('paste','p-resin','Stuck In Resin',3,300,'+3 to either side in any fight.');
o('hotsauce','p-stirfry','Stir-Fried Flyer',2,300,'+2 to either side, or +4 if the monster has a boost. A fire attack.',{tags:['fire'],stew:1});
o('pole','p-plaster','Clawprint Plaster Cast',2,200,'+2 to either side in any fight.');
o('pole','p-toys','Flung Toy Saurs',2,200,'+2 to either side in any fight.');
o('blazing','p-boomsticks','Bundle of Boom Sticks',4,400,'+4 to either side in any fight. A fire attack.',{tags:['fire']});
o('courage','p-statue','Instant Statue Syrup',3,400,'+3 to either side in any fight, or +6 against undead.',{vu:3});
// ---- level cards: 6 ----
l('l1','p-monkey','Sudden Monkey Upgrade');l('l2','p-naming','Name It After Yourself');l('l3','p-prank','Period-Drama Prank');
l('l5','p-outlive','Outlive the Ice Age','Go up a level. Or play it after a failed run-away roll: you escape.',{esc:1});
l('l6','p-lucky','Lucky Saur Tooth','Play rock-paper-scissors with a rival: the winner goes up a level, the loser draws a face-down door card.',{sp:'rps'});
// ---- items: 22 ----
i('stompy','p-clompers','Thunder-Foot Clompers','foot',4,500,'+4 bonus.',{big:true,wear:1});
i('flipflops','p-wrongway','Wrong-Way Slippers','foot',1,400,'+1 bonus and +2 to run away.',{run:2,wear:1});
i('sneakers','p-extenders','Ancient Leg Extenders','foot',2,400,'+2 bonus. Effects that take your footgear do nothing to you.',{keepfoot:1,wear:1});
i('leggings','p-clawed','Clawed Sneakers','foot',2,100,'+2 bonus. If you fail to run away, you may try once more.',{retry:1,wear:1});
i('headband','p-jawhat','Jumbo Jaw Hat','head',4,500,'+4. Rivals cannot boost your monsters. -1 to run, unless you discard it before rolling.',{big:true,run:-1,jaw:1,wear:1});
i('zaphat','p-thickskull','Thick-Skull Helmet','head',2,400,'+2 bonus, +2 more against a monster of level 12 or higher.',{lvb:[[12,2]],wear:1});
i('bucket','p-pail','Digger’s Bucket','head',1,100,'+1 bonus. Discard it to escape from a monster of level 1 or 2.',{esc2:1,wear:1});
i('antler','p-stovepipe','Three-Prong Stovepipe','head',3,400,'+3 bonus.',{wear:1});
i('jerkin','p-plates','Plate-Back Vest','armor',3,500,'+3 bonus.',{wear:1});
i('gooey','p-suit','Zip-Up Saur Suit','armor',5,700,'+5 bonus. It takes the headgear and the armor slot.',{also:'head',big:true,wear:1});
i('cloak','p-fronds','Palm Frond Camouflage','armor',3,500,'+3 bonus.',{wear:1});
i('nerd','p-bigbook','Big Book of Big Lizards','1h',2,400,'+2 bonus, +1 more for each paleontologist hireling you have.',{book:1});
i('buzzsaw','p-scythes','Scythe Claws','1h',3,500,'+3 bonus.');
i('shiv','p-fang','Fang Shiv','1h',2,300,'+2 bonus.');
i('cudgel','p-cudgel','Petrified Bone Cudgel','1h',2,300,'+2 bonus.',{bone:1});
i('rod','p-spyglass','Shrink Spyglass','1h',3,500,'+3 bonus.');
i('rascal','p-chomper','Chomper on a Stick','1h',1,300,'+1 bonus, +1 more against a monster of level 3 or lower.',{small1:1});
i('shinhammer','p-tailmace','Knobbly Tail Mace','1h',3,600,'+3. +1 more against a monster of level 10 up, or +2 more against level 16 up.',{lvb:[[16,2],[10,1]]});
i('moonsilver','p-torch','Ominous Blue Torch','1h',1,200,'+1 bonus. It counts as a fire attack if you wish.',{tags:['fire'],opt:1});
i('longbow','p-bonebow','Vertebra Bone Bow','2h',5,700,'+5 bonus, +1 more against undead.',{vu:1,bone:1});
i('halberd','p-spiketail','Spike-Tail Swinger','2h',4,600,'+4 bonus.',{big:true});
i('mace','p-noggin','Noggin Basher','2h',5,600,'+5 bonus.');
// ---- boosters ----
i('hexgoose','p-adorable','Too Adorable','-',0,null,'For your steed, for good: heroes of a higher level than you cannot play cards against you.',{req:'steed',gear:1,cute:1});
i('kneecaps','p-punkpink','Punk Rock Pink','-',2,null,'Fix to your steed or to an item with a bonus, for good: +2 more.',{att:'any',both:1});
for(const k of CARDS)if(k.x3==='i'&&!k.own)k.pub=2;
})();
// the box is printed, so it is on sale again
{const e=XOUT.find(x=>x.k==='i');if(e){XOUT.splice(XOUT.indexOf(e),1);const j=EXPS.findIndex(x=>x.k>'i');EXPS.splice(j<0?EXPS.length:j,0,e)}
  const x=EXPS.concat(XOUT).find(x=>x.k==='i');x.d='Dinosaurs, bones and hungry steeds. All 112 cards.'}
// ---------- what these cards do ----------
{const enter2=P1.enter2,side=P1.side,mon=P1.mon,noItem=P1.noItem,run=P1.run,ringRun=P1.ringRun,slips=P1.slips,ai=P1.ai,aiMove=P1.aiMove;
const dino=c=>!!c.dino||/saur|dino/i.test(c.n),mons=cb=>cb.mons.map(mdef),has1=(p,f)=>eqItems(p).some(id=>cd(id)[f]),mine=(p,f)=>p.race.concat(p.cls).some(id=>cd(id)[f]);
const fire=c=>(c.tags||[]).includes('fire'),noFire=cb=>cb.mons.length>0&&mons(cb).every(c=>c.firex),duck=c=>c.pic==='duckbill'||c.k==='duckbill'||c.k==='xa-p-duck';
// items in play that work in this fight
const worn=(f,cb)=>eqItems(f).filter(id=>{const e=f.eq.find(e=>e.id===id);return e.to==null&&!P1.noItem(f,cd(id),cb)});
const seenDuck=(cb,self)=>G.duck=G.duck||G.dd.concat(G.td,...G.pl.map(p=>p.eq.map(e=>e.id)),cb?cb.mons.map(m=>m.id):[]).some(id=>id!==self&&duck(cd(id))&&cd(id).k!=='xi-p-quack');
const pets=p=>steedIds(p).concat([p.hire,p.hire2].filter(x=>x!=null));
function eaten(p,id){lg(p.i,`It eats ${cname(id)}.`);if(p.hire2===id)swapHire(p);if(p.hire===id){leaveHire(p);discard(id);fixBig(p)}else if(p.tame===id){p.tame=null;kidsGo(p,id);discard(id)}else loseCard(p,id,'eaten');revalidate(p)}
const feed=(p,then)=>{const l=pets(p);if(l.length)choose(p.i,'p1',l,{k:'p1',f:'i_feed',p:p.i,then},'The Saur Boss is hungry. Which one does it eat?');return l.length};
function rps(c){choose(c.p,'p1',['Rock','Paper','Scissors'],{k:'p1',f:'i_rps1',p:c.p,o:c.o},'Rock, paper, scissors: your pick?')}
const bite=i=>{const p=P(i),e=p&&p.eq.find(e=>cd(e.id).bite);if(!e)return;loseCard(p,e.id,'it bit and ran');queue(p,[['handtable',2]],null,true);revalidate(p)};
for(const k of Object.keys(P1.rolled)){const f=P1.rolled[k];P1.rolled[k]=(r,v)=>{if(v===1){if(G.lastRoll)G.lastRoll.bit=1;bite(r.p)}return f(r,v)}}
Object.assign(P1,{
  enter2(id,j,c,f,first){const cb=G.cb;if(enter2(id,j,c,f,first))return true;
    if(c.sp==='i_hat')itemPool(f,'head').forEach(x=>loseCard(f,x,'nibbled off'));
    if(c.sp==='i_mix'&&(f.sup!=null&&f.cls.length>1||f.half!=null&&f.race.length>1)){cb.nohelp=true;cb.help=-1;cb.offer=0}
    if(c.sp==='i_birds'&&f.human&&cb.birds==null){cb.birds=0;choose(f.i,'p1',['No birds here','Yes, birds at home'],{k:'p1',f:'i_birds'},'Are there birds in your home?')}
    if(c.sp==='i_nest'){const best=G.dd.filter(x=>x!==id&&cd(x).t==='monster').sort((a,b)=>cd(b).lvl-cd(a).lvl)[0];
      if(best!=null){choose(f.i,'p1',['Fight them',`Take ${cname(best)} instead`],{k:'p1',f:'i_nest',p:f.i,id,best},'Fight the nest, or search the discards?');return G.cb!==cb||!cb.mons.some(m=>m.id===id)}}
    return false},
  // extra strength of the heroes' side
  side(x,cb){let b=side(x,cb);const ms=mons(cb),top=Math.max(0,...ms.map(c=>c.lvl)),low=Math.min(99,...ms.map(c=>c.lvl)),sp=k=>ms.some(c=>c.sp===k);
    for(const h of hires(x)){if(h.paleo&&ms.some(dino))b+=1;if(h.pack3)b+=3*Math.max(0,cb.mons.length-1)}
    for(const id of worn(x,cb)){const c=cd(id);if(c.book)b+=hires(x).filter(h=>h.paleo).length;if(c.small1&&low<=3)b+=1;const v=(c.lvb||[]).find(v=>top>=v[0]);if(v)b+=v[1];
      if(sp('i_fur')&&c.hands)b+=fullB(x,id);if(sp('i_foot')&&c.slot==='foot')b+=fullB(x,id);if(fire(c)&&ms.some(c=>c.firedbl))b+=fullB(x,id)}
    // the +2 of a helping Trail Scout: wilds.js
    const l=G.pl.filter(o=>!o.gone),n=l.indexOf(x);if(!steedIds(x).length&&n>=0&&[l[(n+1)%l.length],l[(n+l.length-1)%l.length]].some(o=>o!==x&&has1(o,'nb')))b+=2;
    return b},
  mon(m,cb,c,enh){let s=mon(m,cb,c,enh);const fs=fighters(cb),any=f=>fs.some(f);
    switch(c.sp){
    case 'i_duck':if(seenDuck(cb,m.id))s+=5;break;
    case 'i_classes':s+=new Set(alive().flatMap(classes)).size;break;
    case 'i_low5':if(any(f=>f.lvl<=5))s+=3;break;
    case 'i_notlow':{const low=Math.min(...alive().map(o=>o.lvl));if(any(f=>f.lvl>low))s+=3;break}
    case 'i_hascls':if(any(f=>classes(f).length))s+=3;break;
    case 'i_birds':if(cb.birds)s+=6;break;
    case 'i_twocls':if(any(f=>f.sup!=null&&f.cls.length>1))s+=5;break;
    case 'i_top':if(any(f=>f.lvl>=highestLvl()))s+=5;break;
    case 'i_bellow':for(const f of fs)for(const id of eqItems(f))if(cd(id).slot==='armor'&&f.eq.some(e=>e.id===id&&e.to==null))s+=fullB(f,id);break}
    return s},
  noItem:(p,c,cb)=>noItem(p,c,cb)||!!cb&&(c.slot==='armor'&&special(cb,'i_bellow')||fire(c)&&!c.opt&&noFire(cb)),
  run(p,cb,m){let x=run(p,cb);if(!m)return x;const lvl=mdef(m).lvl;
    if(mine(p,'noold')&&isRace(p,'scale'))x+=lvl>=16?2:lvl>=10?1:0;
    if(mine(p,'noold')&&isRace(p,'centaur')&&!steedIds(p).length)x-=1;
    if(cb&&special(cb,'i_bellow'))for(const id of eqItems(p))if(cd(id).slot==='armor')x-=cd(id).run||0;
    return x},
  // before a hero runs: the Boss eats, the Jaw Hat may go, half-breeds are left alone
  ringRun(p,r){const c=mdef(runMon(r));
    if(c.sp==='i_half'&&p.half!=null){r.ok=r.glued=true;lg(p.i,`${c.n} does not chase half-breeds.`);finishRun(r);return true}
    if(c.sp==='i_eat'&&!r.ate&&!(p.lvl<=c.nop)){r.ate=1;if(feed(p,1))return true}
    const e=p.eq.find(e=>e.on&&cd(e.id).jaw);if(e&&!r.hatq&&!G.cb.oil){r.hatq=1;choose(p.i,'p1',['Keep the hat (-1 to run)','Discard the hat'],{k:'p1',f:'i_jaw',p:p.i,id:e.id},'Running away with the Jaw Hat?');return true}
    return ringRun(p,r)},
  // what may be played: the Docent, the Tail Swinger, the hat, the cute steed, the roar, the rps card
  sift(p,out){const cb=G.cb,s=p.i,fs=cb?fighters(cb):[],cute=o=>o!==p&&p.lvl>o.lvl&&has1(o,'cute'),against=fs.some(f=>f.i===s)?false:fs.some(cute),jaw=fs.some(f=>f.i!==s&&has1(f,'jaw'));
    out=out.filter(m=>{if(m.card==null)return true;const c=cd(m.card),shot=c.t==='oneshot'||c.t==='special'&&c.sp==='p1'&&m.tgt!=null;
      if(c.sp==='rps'&&m.tgt!==s)return false;
      if((c.t==='curse'||c.t==='level'&&c.sp==='kind'||c.sp==='steal'||c.sp==='poach')&&m.tgt!==s&&P(m.tgt)&&cute(P(m.tgt)))return false;
      if(!cb)return true;
      if((c.sp==='wander'||m.act==='join')&&has1Hire(P(cb.who),'guard'))return false;
      if(c.t==='enh'&&(c.b||0)>0&&(jaw||against))return false;
      if(against&&(m.act==='join'||c.sp==='wander'||c.t==='oneshot'&&m.tgt==='m'))return false;
      if(c.t==='oneshot'&&m.tgt!=='m'&&special(cb,'i_noshot'))return false;
      return !(c.kill&&typeof m.tgt==='number')});
    if(cb&&!special(cb,'i_noshot'))for(const id of p.hand)if(cd(id).kill&&out.some(m=>m.card===id))cb.mons.forEach((m,j)=>{if(mdef(m).sp==='i_bellow')out.push({act:'play',card:id,tgt:j})});
    return out},
  // the strength of a one-shot
  shot(p,c,tgt,b,cb){if(c.stew&&cb.mons.some(m=>m.enh.length))b+=2;
    if(tgt==='m')return mine(p,'noold')&&isRace(p,'scale')?2*b:b;
    if(special(cb,'i_noshot')||fire(c)&&noFire(cb))return 0;
    return b*(special(cb,'i_fur')?2:1)*(fire(c)&&mons(cb).some(c=>c.firedbl)?2:1)},
  keepFoot:(p,a,pool)=>/^foot/.test(a)&&has1(p,'keepfoot')?[]:pool,
  // one piece per slot; a Centaur wears two footgears; a suit fills two slots
  clash(p,c,on){for(const z of [c.slot,c.also])if(z&&on.filter(o=>(o.slot===z||o.also===z)&&!o.over2===!c.over2).length>=(z==='foot'&&P1.twoFeet(p)?2:1))return `you already wear ${z==='head'?'headgear':z==='foot'?'footgear':'armor'}`;return null},
  claw(p,r){if(r.claw||!has1(p,'retry'))return false;r.claw=1;lg(p.i,`${p.nm} digs in and tries once more.`);roll(r);return true},
  askAll(cb){if(!special(cb,'i_ask')||cb.help>=0||cb.nohelp||cb.dbl||cb.phantom)return false;const p=P(cb.who);
    return alive().some(o=>o!==p&&!o.dead&&!cb.asked.includes(o.i)&&together(p,o)&&!P1.noHelp(o,cb)&&!persMod(o,'spook'))},
  rps(p){const l=alive().filter(o=>o!==p&&!o.dead).map(o=>o.i);if(l.length)choose(p.i,'cave',l,{k:'p1',f:'i_foe',p:p.i},'Rock, paper, scissors: against whom?')},
  slips(){slips();if(G.q||G.ops.length||G.then||G.winner)return;
    for(const p of G.pl){if(p.eq.some(e=>duck(cd(e.id))&&cd(e.id).k!=='xi-p-quack'))G.duck=true;
      const feet=p.eq.filter(e=>e.on&&!e.hb&&e.cheat==null&&cd(e.id).slot==='foot'&&!cd(e.id).over2);if(feet.length>1&&!P1.twoFeet(p))feet[1].on=false;
      const t=p.eq.find(e=>cd(e.id).tyr&&!e.pick);if(t){t.pick=1;choose(p.i,'p1',['A steed','A hireling'],{k:'p1',f:'i_tyrant',p:p.i,id:t.id},'Tiny-Arm Tyrant: what is it for you?');if(G.q)return}}
    const r=G.lastRoll;if(r&&r.v===1&&!r.bit){r.bit=1;bite(r.who);runOps()}},
  ai(p,opts,c){switch(c&&c.f){
    case 'i_birds':return opts[0];
    case 'i_nest':return opts[winning(G.cb)?0:1];
    case 'i_feed':return opts.slice().sort((a,b)=>(cd(a).b||0)-(cd(b).b||0))[0];
    case 'i_jaw':return opts[aiRisk(p)?1:0];
    case 'i_tyrant':return opts[hireC(p)==null&&steedId(p)!==c.id?1:0];
    case 'i_rps1':case 'i_rps2':return opts[rnd(3)]}
    return ai(p,opts,c)},
  aiMove(p,vm){const cb=G.cb;
    if(cb&&cb.stage==='act'&&p.i===cb.who&&P1.askAll(cb)){const l=vm.filter(m=>m.act==='ask');if(l.length)return l.find(m=>m.opt===(winning(cb)?0:1))||l[0]}
    if(cb&&(p.i===cb.who||p.i===cb.help)&&!winning(cb)){const k=vm.find(m=>m.act==='play'&&cd(m.card).kill&&typeof m.tgt==='number');if(k)return k}
    return aiMove(p,vm)}
});
function has1Hire(p,f){return hires(p).some(h=>h[f])}
Object.assign(P1.cont,{
  i_birds(c,v){G.cb.birds=/^Yes/.test(v)?1:0},
  i_nest(c,v){const cb=G.cb,p=P(c.p);if(!/^Take/.test(v)||!cb)return;const j=cb.mons.findIndex(m=>m.id===c.id);if(j<0)return;const m=cb.mons.splice(j,1)[0];m.enh.forEach(discard);
    G.dd.splice(G.dd.lastIndexOf(c.best),1);p.hand.push(c.best);discard(m.id);lg(p.i,`${p.nm} leaves the nest alone and takes ${cname(c.best)}.`);cb.loot=!cb.killed.length;checkEmpty()},
  i_feed(c,v){eaten(P(c.p),v);if(c.then)nextRun()},
  i_jaw(c,v){const p=P(c.p);if(/^Discard/.test(v)){loseCard(p,c.id,'thrown off to run');revalidate(p)}nextRun()},
  i_tyrant(c,v){const p=P(c.p);if(!/hireling/.test(v)||!p.eq.some(e=>e.id===c.id))return;kidsGo(p,c.id);p.eq.splice(p.eq.findIndex(e=>e.id===c.id),1);G.C[c.id]='xi-p-tyranthire';newHire(p,c.id);lg(p.i,`${p.nm} hires the Tiny-Arm Tyrant.`)},
  i_foe(c,v){if(v!=null)rps({p:c.p,o:v})},
  i_rps1(c,v){choose(c.o,'p1',['Rock','Paper','Scissors'],{k:'p1',f:'i_rps2',p:c.p,o:c.o,a:v},`${P(c.p).nm} challenges you. Your pick?`)},
  i_rps2(c,v){const n=['Rock','Paper','Scissors'],d=(n.indexOf(c.a)-n.indexOf(v)+3)%3;lg(c.p,`${P(c.p).nm}: ${c.a}. ${P(c.o).nm}: ${v}.`);if(!d)return rps(c);
    const w=P(d===1?c.p:c.o),lo=P(d===1?c.o:c.p);gainLv(w,1,'rock, paper, scissors',false);drawTo(lo,'door',1);lg(w.i,`${w.nm} wins and goes up. ${lo.nm} draws a door card.`)}
});
const lvl=(p,n)=>applyOp(p,['lvl',n],null),lose=(p,l)=>l.forEach(id=>loseCard(p,id));
Object.assign(OPS2,{
  i_armordie(p,op,src){const l=itemPool(p,'armor');if(l.length)lose(p,l);else die(p,src?cd(src).n:'')},
  i_armorlv(p){const l=itemPool(p,'armor');if(l.length)lose(p,l);else lvl(p,1)},
  i_insul(p){if(!eqItems(p).some(id=>cd(id).slot==='foot'))lvl(p,1)},
  i_footor(p){const l=itemPool(p,'foot');if(!l.length)lvl(p,1);else lose(p,P1.keepFoot(p,'foot',l))},
  i_cascade(p){for(const z of ['foot','head','armor']){const l=itemPool(p,z);if(l.length){lose(p,P1.keepFoot(p,z,l));return}}queue(p,[['handpick',1]],null,true)},
  i_share(p){for(const o of alive())if(o!==p&&!o.dead&&o.lvl<p.lvl&&p.hand.length){o.hand.push(p.hand.splice(rnd(p.hand.length),1)[0]);lg(o.i,`${o.nm} gets a card from ${p.nm}.`)}},
  i_refused(p){const cb=G.cb,n=cb?cb.asked.filter(i=>i!==cb.help).length:0;if(n)queue(p,[['handtable',n]],null,true)},
  i_tolow(p){const n=p.lvl-Math.min(...alive().map(o=>o.lvl));if(n>0)lvl(p,n)},
  i_bigfirst(p){const big=itemPool(p,'big'),l=big.length?big:itemPool(p,'any');if(l.length)choose(p.i,'lose',l,{k:'p1',f:'loseany',p:p.i},'Choose an item to lose.')},
  i_eatmore(p){if(!feed(p,0))lvl(p,2)},
  i_nobones(p){const l=p.eq.filter(e=>cd(e.id).bone).map(e=>e.id);if(l.length)lose(p,l);else lvl(p,1)}
});}
