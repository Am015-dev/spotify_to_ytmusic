// ---------- Hooves and Scales (g) as printed: every card of content/x7.json, and what it does (tests: hooves-test.js). Adds to P1 of printed.js ----------
// New fields: xh = a curse the computer likes to throw; all = one set that counts as head, armor and footgear; two = takes both footgear places; noup = no steed upgrade;
// only = a hireling that holds only what its race alone may use; anyfight = may join any fight; rabbit, santa, halo = what cards look for.
for(const c of CARDS)if(c.x3==='g')c.own=1;
(function(){const {m,i,o,cu,l,c,s,h,e,reg}=PSET('g');
// ---- races and their upgrades ----
reg({ref:'p-centaur',pic:'pony',d:'door',t:'race',race:'centaur',n:'Centaur',cp:7,x:'You may wear two footgears and ride any number of steeds.'});
reg({ref:'p-scale',pic:'lizards',d:'door',t:'race',race:'scale',n:'Scalefolk',cp:7,x:'Your single-use cards for monsters count double. Running: +1 from level 10 to 15, +2 from 16 up.'});
c('door','l1','p-oldtimer','rank','Old-Timer’s Glory','Upgrade for a class you have; gone with it. When you loot the room, draw 2 cards instead of 1.',{kind:'cls',cp:3});
c('door','l6','p-shelf','rank','Top-Shelf Membership','Upgrade for a class you have; gone with it. Against each monster: a bonus equal to its number of treasures.',{kind:'cls',cp:3});
c('door','title','p-ancestor','rank','Ripe Old Ancestor','Upgrade for a race you have; gone with it. When you fight alone, your level counts double.',{kind:'race',cp:3});
// ---- steeds (5) ----
s('antler','p-butter','Curly Head-Butter',2,400,'A steed. +1 to run away.',{run:1});
s('rooster','p-firebird','Reheated Firebird',5,1000,'A steed of fire; no upgrades. If you would die it dies instead, then is reborn under a player: roll to count to the left.',{tags:['fire'],noup:1});
s('slobber','p-billy','Blame-Taking Billy',3,300,'A steed. +1 to run away. Caught? Discard it to pass the bad stuff to any player.',{run:1});
s('moonsilver','p-onehorn','One-Horn Princess',3,700,'A steed. No curse another player throws can touch you.',{sp:'tinfoil'});
s('express','p-rollers','Rollerblade Racehorse',2,500,'A steed. Running: roll twice, keep the better. Only the monster’s own modifiers count.',{});
// ---- hirelings (3) ----
h('mirrors','p-crystal','Crystal Ball Temp','Hireling, no bonus. See the next door first; you may throw it and one card of yours away.',{b:0});
h('lizards','p-valet','Cold-Blooded Valet','Hireling, +2. Holds one item only Scalefolk may use; it works for you.',{b:2,carry:'scale',hr:'scale',only1:1});
h('porter','p-helper','Hoofed Helper','Hireling, +1. Holds one item only Centaurs may use, and may wear one steed upgrade.',{b:1,carry:'centaur',hr:'centaur',only1:1});
// ---- monster boosts (5) ----
e('frosty','p-chill','Totally Chill',-5,-1,'-5 to a monster. 1 treasure less (never below 1). Running from it: +1.',{runm:1});
e('nerd','p-fussy','Fussy Perfectionist',5,1,'+5 to a monster, 1 more treasure. With Scrub-a-Holic on the same monster: +15 together.');
e('furious','p-baby','Cranky Baby Mood',10,2,'+10 to a monster, 2 more treasures.');
e('water','p-scrub','Scrub-a-Holic',5,1,'+5 to a monster, 1 more treasure. With Fussy Perfectionist on the same monster: +15 together.');
e('gargantuan','p-brute','Brutishly Big',10,2,'+10 to a monster, 2 more treasures.');
// ---- curses (14) ----
const hgK=(pic,ref,n,x,ops,z)=>cu(pic,ref,n,x,ops,Object.assign({xh:1},z||{}));
hgK('hexid','p-heritage','Heritage on Holiday','Your races give you nothing until your next turn ends: you count as Human.',[['pers'],['hgmark']],{pers:{xrace:1}});
hgK('hexcrisis','p-butterfingers','Butter Amateur Hour','Your classes give you nothing until your next turn ends.',[['pers'],['hgmark']],{pers:{xcls:1}});
hgK('hexbig','p-piano','Piano Pending','The next curse that hits another player hits you too. Then this one is gone.',[['pers']],{pers:{piano:1}});
hgK('hexrace','p-stripes','Stripey Mutation','Discard all your race upgrades.',[['hgup','race']]);
hgK('hexsex','p-restroom','Restroom Riddle','You have no sex until you get rid of this curse; a sex change can’t touch you.',[['pers']],{pers:{xsex:1}});
hgK('hexlvl','p-commoner','Plain Old Commoner','Discard all your class upgrades.',[['hgup','cls']]);
hgK('fizz','p-bottles','Bottle Popping Spree','Show your hand and discard all your single-use items.',[['hgsingle']]);
hgK('mites','p-stocking','Stinging Stocking','Lose your footgear. With none, lose a level.',[['itemOr','footW',1]]);
hgK('slugs','p-delivery','Slimy Delivery','Lose your armor. With none, your next run-away roll fails.',[['hgslime']]);
hgK('bucket','p-hatoff','Hat Off, Head Too','Lose your headgear. With none, discard 3 cards from your hand.',[['hghat']]);
hgK('hexsock','p-leftfeet','Two Left Hooves','-1 to run away until you get rid of this curse.',[['pers']],{pers:{run:-1}});
hgK('hexgust','p-phones','Nature Phones Home','Lose your steed.',[['steedOr',0]]);
hgK('paste','p-greasy','Greasy Mitts','Discard one two-handed item or two one-handed items.',[['hgmitts',2]]);
hgK('hexrotten','p-tummy','Barnyard Tummy Bug','Lose all your steed upgrades.',[['hgungear']]);
// ---- monsters (23) ----
const hgV=(q,b)=>({[/^(warrior|wizard|thief|cleric|bard|ranger)$/.test(q)?'cls':'race']:q,b}),D=[['death']];
m('mites','p-filly','Forty-Footed Filly',2,1,'+3 against Centaurs, +2 against Trail Scouts.','She is always short of shoes. Lose your footgear.',[['item','footW','all']],{vs:[hgV('centaur',3),hgV('ranger',2)]});
m('poser','p-extra','Bit Part Bully',8,3,'-2 against Centaurs, +3 against Warriors.','Whoa! Lose your headgear.',[['item','headW','all']],{vs:[hgV('centaur',-2),hgV('warrior',3)]});
m('imp','p-matchmaker','Dimpled Matchmaker',4,2,'+3 against Elves, -2 against Trail Scouts.','Lose 1 level, unless you wear a halo.',[['hghalo']],{vs:[hgV('elf',3),hgV('ranger',-2)]});
m('pony','p-mane','Manila Mane Demon',16,4,'A horse demon. -2 against Centaurs.','A Centaur dies. Anyone else loses 2 levels.',[['hgmane']],{lv:2,vs:[hgV('centaur',-2)]});
m('lizards','p-couchad','Couch Gecko Advert',6,2,'+3 against Scalefolk, -2 against Gnomes.','Talk with a silly accent until your next turn, or lose 2 levels.',[['hgaccent']],{vs:[hgV('scale',3),hgV('gnome',-2)]});
m('horde','p-rush','Hissing Rush Hour',14,4,'-2 against Scalefolk, -3 against Warriors.','Discard all your Big items. With none, the item with the biggest bonus.',[['hgluggage']],{vs:[hgV('scale',-2),hgV('warrior',-3)]});
m('inferno','p-newtling','Campfire Newtling',4,2,'+4 against Scalefolk. Fire does nothing to it.','You get burnt: lose 1 level.',[['lvl',1]],{sp:'nofire',vs:[hgV('scale',4)]});
m('rooster','p-headliner','Feathered Headliner',4,2,'-2 against Bards, +3 against Elves.','It takes all your single-use cards.',[['hgsingle']],{vs:[hgV('bard',-2),hgV('elf',3)]});
m('troll','p-caveguy','Wandering Caveguy',10,3,'May join any fight, no other card needed.','Bonk: lose your headgear, or a level if you have none.',[['itemOr','headW',1]],{anyfight:1});
m('pitchman','p-velvet','Velvet Rope Reptiles',12,3,'-2 against Scalefolk, +4 against Bards.','Discard your most expensive item.',[['hgrich']],{vs:[hgV('scale',-2),hgV('bard',4)]});
m('slurper','p-deuce','Sir Deuce-a-Lot',12,3,'-2 against Centaurs, +4 against Orcs.','Centaurs lose every item that needs hands. Others lose 1 level.',[['hgdeuce']],{vs:[hgV('centaur',-2),hgV('orc',4)]});
m('pony','p-badpony','Bad Dream Pony',20,5,'+4 against Centaurs, +2 against everyone else.','You are dead.',D,{lv:2,sp:'hgpony'});
m('sniffer','p-whip','Pint-Size Whip Cracker',6,2,'No special powers.','He whips you: lose your dignity and 1 level.',[['lvl',1]]);
m('imp','p-cherub90','Ninety-Degree Cherub',9,3,'You lose a halo at once. +3 against Clerics.','Lose your races or your classes. With neither, draw a treasure.',[['hgcherub']],{sp:'hgnohalo',vs:[hgV('cleric',3)]});
m('gnawers','p-flipper','Flipper-Fingered Gecko',2,1,'+3 against Humans.','Tilt! Lose 1 level or your biggest bonus item, your choice.',[['hgtilt']],{vs:[{human:1,b:3}]});
m('genius','p-dunce','Dunce Cap Cherub',14,4,'-2 against Clerics, -3 against Dwarves. Has a halo? It hands you a treasure and leaves.','Don’t be that dim: you are dead.',D,{sp:'hgdunce',vs:[hgV('cleric',-2),hgV('dwarf',-3)]});
m('hexhen','p-salamander','Hexed Salamander Pal',2,1,'+2 against Scalefolk. A Wizard may undo its spell instead: treasure, no level.','Burn the witch! Discard all your potions.',[['hgpotions']],{sp:'hgspell',vs:[hgV('scale',2)]});
m('tentacles','p-noodle','Globe-Hugging Noodle',19,5,'Before the fight your fire items go. -3 against Scalefolk, +5 against Dwarves.','The world ends, at least for you: dead.',D,{lv:2,sp:'hgdouse',vs:[hgV('scale',-3),hgV('dwarf',5)]});
m('rattle','p-raider','Topless Raider',14,4,'Undead. -2 against Bards, +3 against Gnomes.','It takes YOUR head: you are dead.',D,{undead:true,vs:[hgV('bard',-2),hgV('gnome',3)]});
m('nerd','p-consultants','Snapping Consultants',10,3,'+3 against Scalefolk, +4 against Thieves.','An error in your level-up paperwork: lose 1 level.',[['lvl',1]],{vs:[hgV('scale',3),hgV('thief',4)]});
m('toads','p-frog','Ribbiting Royal',6,2,'No special powers.','Warts! Lose an item that needs a hand or two.',[['weapOr',0]]);
m('hellmouse','p-farmer','Paste-Happy Farmer',18,4,'+3 against Centaurs, +2 against Wizards.','Castrated, which here means dead.',D,{lv:2,vs:[hgV('centaur',3),hgV('wizard',2)]});
m('barfabunny','p-cottontail','Cocoa Cottontail',4,2,'A rabbit. -2 against Halflings, +3 against Elves.','Sugar coma: you can’t help anyone until your next turn.',[['hgcoma']],{rabbit:1,vs:[hgV('halfling',-2),hgV('elf',3)]});
// ---- level cards (6) ----
for(const [pic,ref,n] of [['l1','p-marathon','Rubber Suit Marathon'],['l3','p-doorbell','Beat the Doorbell'],['l4','p-commute','Horse Back Commute'],['l5','p-tinybribe','Tiny Army Bribe'],['l7','p-buddies','Backstab the Buddies']])l(pic,ref,n);
c('tr','l8','p-silver','p1','Silver Lining Grab','Go up a level. Only right after somebody has lost a hireling or a steed.',{p1:'hgsilver'});
// ---- steed upgrades ----
const hgG=(pic,ref,n,b,g,x,z)=>i(pic,ref,n,'-',b,g,x,Object.assign({req:'steed',gear:1},z||{}));
hgG('blazing','p-coal','Coal-Fired Haunches',0,500,'Upgrade: your steed is fire, +2 to run. Roll a 1 running and it burns up with its upgrades.',{run:2,tags:['fire']});
hgG('sousaphone','p-tooter','Saddle Tooter',1,200,'Upgrade for a steed: +1.');
hgG('jerkin','p-knit','Itchy Holiday Knit',2,200,'Upgrade for a steed: +2, and 2 more against Santa monsters.',{vsanta:2});
hgG('cloak','p-curtains','Eye Curtains',3,300,'Upgrade: +3, but your steed will not flee. When you run, you leave it behind.');
hgG('leggings','p-blanket','Sneaky Horse Blanket',0,500,'Upgrade for a steed: +1 to run away.',{run:1});
hgG('longbow','p-saddle','Minstrel Saddle',1,300,'Upgrade: +1. Win on your turn: draw 1 more treasure, then throw one back.',{luck:1});
// ---- things to wear and hold ----
i('headband','p-hare','Hare-Raising Headgear','head',4,800,'Headgear and 1 hand. +4. Instantly beats any rabbit, hare or bunny.',{});
CARDS[CARDS.length-1].hands=1;
i('flipflops','p-waders','Fuzzy Fashion Waders','foot',3,400,'Scalefolk only.',{req:'scale'});
i('rascal','p-lash','Snorting Lash','1h',1,200,'+3 instead for Centaurs.',{tb:{k:'centaur',b:3}});
i('stompy','p-hoofwear','Pinching Hoofwear','foot',6,800,'Centaurs only. Takes both footgear places.',{req:'centaur',two:1});
i('balloons','p-cluck','Cluck Costume','armor',2,200,'Centaurs only.',{req:'centaur'});
i('dart','p-whistle','Neigh Whistle','1h',2,300,'Not for Centaurs. With it on the table you may throw it away to take the last discarded steed.',{req:'!centaur'});
i('jerkin','p-pajamas','Lizard-Look Pajamas','armor',3,500,'Not for Scalefolk.',{req:'!scale'});
i('swash','p-loo','Loyal Loo Serpent','1h',2,300,'Scalefolk only.',{req:'scale'});
i('halberd','p-spanner','Moonlit Spanner','1h',1,300,'+3 instead from 19:00 to 7:00 on your clock, or always when worn by a cheat.',{night:1});
i('mace','p-whacker','Sunny Side Whacker','1h',1,300,'+3 instead from 7:00 to 19:00 on your clock, or always when worn by a cheat.',{day_:1});
i('wallshield','p-combo','Head-to-Toe Combo Deal','armor',12,1400,'One Big set: headgear, armor, footgear and 2 hands. What hits a part hits it all.',{big:true,all:1});
CARDS[CARDS.length-1].hands=2;
i('favor','p-bauble','Blessed Pointy Bauble','1h',3,400,'');
i('bucket','p-donut','Overhead Donut','head',2,700,'Stays when you die. After the looting you may throw it away, draw 4 doors and 4 treasures and go on.',{});
i('buzzsaw','p-basher','Breezy Basher','1h',3,500,'');
i('boulderitem','p-bonnet','Slow Stew Bonnet','head',2,200,'+4 instead for Scalefolk.',{tb:{k:'scale',b:4}});
i('lantern','p-incense','Hush-Hush Incense','1h',1,500,'+4 instead for Clerics.',{tb:{k:'cleric',b:4}});
// ---- one-shots ----
o('fizz','p-cordial','Skullberry Cordial',5,200,'+5 to either side in any fight.',{po:1});
o('sour','p-glaze','Gooey Pawn Glaze',3,200,'+3 to either side in any fight; the fighters get -1 to run away.',{xrun:-1});
const hgQ=(pic,ref,n,g,x,p1)=>c('tr',pic,ref,'p1',n,x,{p1,g});
hgQ('dart','p-cube','Meddler’s Red Cube',300,'After another player rolls a die: turn it to any side.','hgcube');
hgQ('undoring','p-catch','Catch of the Hex',700,'Cancel a curse. Then take any thrown-away curse: throw it at a rival at once, or keep it.','hgcatch');
o('vanish','p-double','Stunt Double of Myself',0,500,'Alone in a fight: a double with 3 times your level fights. Win: treasure, no level. Lose: you get away.',{sp:'p1o',p1:'hgstunt'});
for(const x of CARDS)if(x.x3==='g'&&!x.own)x.pub=2;
})();
if(DEF['xa-p-santa'])DEF['xa-p-santa'].santa=1;
// back on sale
{const j=XOUT.findIndex(x=>x.k==='g');if(j>=0){const S=XOUT.splice(j,1)[0];S.d='Centaurs and Scalefolk. Upgrades for races and classes, and steeds.';const at=EXPS.findIndex(x=>x.k>'g');EXPS.splice(at<0?EXPS.length:at,0,S)}}
// ---------- what they do ----------
const hgR=(p,r)=>p.race.some(id=>cd(id).k==='xg-p-'+r)&&isRace(p,r);
const hgHas=(p,k)=>p.eq.some(e=>e.on&&cd(e.id).k==='xg-p-'+k);
const hgRank=(p,k)=>(p.rank||[]).some(r=>cd(r.id).k==='xg-p-'+k&&(cd(r.id).kind==='race'?isRace(p,cd(r.to).race):isCls(p,cd(r.to).cls)));
const hgHalo=p=>eqItems(p).find(id=>/halo/i.test(cd(id).n));
const hgGear=(p,k)=>p.eq.find(e=>cd(e.id).k==='xg-p-'+k&&e.to!=null);
const hgInHand=(p,k)=>p.hand.find(id=>cd(id).k==='xg-p-'+k);
const hgRivals=p=>alive().filter(o=>o!==p&&!o.dead);
const hgSingles=p=>p.hand.filter(id=>cd(id).t==='oneshot');
const hgHour=()=>G.hour!=null?G.hour:new Date().getHours();
{const o=Object.assign({},P1);Object.assign(P1,{
  curseOf:(p,k)=>k==='amnr'?o.curseOf(p,'amn')??o.curseOf(p,'xrace'):k==='amnc'?o.curseOf(p,'amn')??o.curseOf(p,'xcls'):o.curseOf(p,k),
  noHelp:(x,cb)=>x.hgC!=null||o.noHelp(x,cb),
  twoFeet:p=>o.twoFeet(p)||hgR(p,'centaur'),
  clash(p,c,on){const w=this.hgslot(p,c,on);return w===undefined?o.clash(p,c,on):w?`you already wear ${c.slot==='head'?'headgear':c.slot==='foot'?'footgear':'armor'}`:null},
  hgslot(p,c,on){if(c.all)return on.some(x=>x.slot==='head'||x.slot==='armor'||x.slot==='foot');if(on.some(x=>x.all)&&['head','armor','foot'].includes(c.slot)&&!c.over2)return true;
    if(c.slot==='foot'&&!c.over2&&hgR(p,'centaur'))return on.filter(x=>x.slot==='foot'&&!x.over2).reduce((a,x)=>a+(x.two?2:1),c.two?2:1)>2},
  hosts(p){const l=steedIds(p).filter(id=>!cd(id).noup),h=p.hire;if(h!=null&&cd(h).k==='xg-p-helper'&&!p.eq.some(e=>e.to===h))l.push(h);return l},
  itemX(p,e,c,cb){let b=o.itemX(p,e,c,cb);if(c.night||c.day_){const h=hgHour();if(e.cheat!=null||(c.night?h>=19||h<7:h>=7&&h<19))b+=2}
    if(c.vsanta&&cb&&cb.mons.some(m=>mdef(m).santa))b+=c.vsanta;return b},
  noItem(p,c,cb){return special(cb,'nofire')&&((c.tags||[]).includes('fire')||p.eq.some(e=>cd(e.id)===c&&kidsOf(p,e.id).some(k=>tagged(k,'fire'))))||o.noItem(p,c,cb)},
  sex:(p,s)=>o.curseOf(p,'xsex')==null&&o.sex(p,s),
  side(f,cb){const lead=f.i===cb.who;
    if(cb.xdbl&&lead)return f.lvl*3-(special(cb,'bonusonly')?0:f.lvl)-itemBonus(f,cb)-persMod(f,'str')-(cb.mons.some(undeadM)?persMod(f,'und'):0)-cb.pb-cb.bers-cb.turnB-(isRace(f,'elf')?cb.water*2:0);
    let b=o.side(f,cb);if(hgRank(f,'shelf'))b+=cb.mons.reduce((a,m)=>a+monTr(m,cb),0);if(hgRank(f,'ancestor')&&lead&&cb.help<0)b+=f.lvl;
    if(lead&&special(cb,'nofire'))b-=cb.os.reduce((a,x)=>a+(x.side==='p'&&x.v&&tagged(x.id,'fire')?x.v:0),0);return b},
  mon(m,cb,c,enh){let s=o.mon(m,cb,c,enh);const k=enh.map(id=>cd(id).k);if(k.includes('xg-p-fussy')&&k.includes('xg-p-scrub'))s+=5;if(c.sp==='hgpony')s+=fighters(cb).some(f=>isRace(f,'centaur'))?4:2;return s},
  // the running hero against the monster at their heels
  run(p,cb,m){let x=o.run(p,cb,m);if(!cb)return x;
    if(m&&hgR(p,'scale')){const n=mdef(m).lvl;x+=n>=16?2:n>=10?1:0}if(hgR(p,'centaur')&&!steedIds(p).length)x-=1;return x+cb.os.reduce((a,z)=>a+(cd(z.id).xrun||0),0)},
  enter(id,first){const cb=G.cb,j=cb.mons.findIndex(m=>m.id===id),c=mdef(cb.mons[j]),fs=fighters(cb),f=fs[0];
    if((c.rabbit||/rabbit|hare\b|bunny/i.test(c.n))&&fs.some(x=>hgHas(x,'hare'))){lg(f.i,`${c.n}: one look at the headgear and it is done for.`);P1.away(j,true);return true}
    if(c.sp==='hgdunce'&&fs.some(x=>hgHalo(x)!=null)){lg(f.i,`${c.n} sees a halo, hands over a treasure and leaves.`);cb.mons.splice(j,1);discard(id);cb.loot=!cb.killed.length;drawTo(f,'treasure',1);checkEmpty();return true}
    if(c.sp==='hgnohalo')for(const x of fs){const h=hgHalo(x);if(h!=null)loseCard(x,h,'the cherub takes it')}
    if(c.sp==='hgdouse')for(const x of fs)for(const e of x.eq.slice())if(tagged(e.id,'fire')&&x.eq.includes(e))loseCard(x,e.id,'the fire is out');
    if(first===false&&c.anyfight){const z=G.log.find(z=>/adds undead/.test(z.t));if(z)z.t=z.t.replace('undead ','')}
    if(o.enter(id,first))return true;
    const w=c.sp==='hgspell'&&fs.find(x=>isCls(x,'wizard'));if(w)choose(w.i,'p1',['Undo the spell','Fight it'],{k:'p1',f:'hgspell',id},'A Wizard may undo the spell: take its treasure, no level.');return !G.cb||!G.cb.mons.some(m=>m.id===id)},
  // a die: the red cube first, then the cat
  cats(r,v,j){if(j===0){const h=G.pl.find(x=>x.i!==r.p&&!x.gone&&!x.dead&&!(r.xa||[]).includes(x.i)&&hgInHand(x,'cube')!=null);
      if(h){(r.xa=r.xa||[]).push(h.i);choose(h.i,'p1',['Let it be'].concat([1,2,3,4,5,6].map(n=>`Turn it to ${n}`)),{k:'p1',f:'hgcube',r,v,o:h.i},`${P(r.p).nm} rolled ${v}. Use your red cube?`);return}}
    o.cats(r,v,j)},
  ringOf(p){const a=o.ringOf(p);if(a!==undefined)return a;const id=hgInHand(p,'catch');if(id!==undefined)G.hgW={p:p.i,id};return id},
  ringRun(p,r){const g=hgGear(p,'curtains');if(g){const s=g.to;lg(p.i,`${cname(s)} will not flee and stays in the fight.`);if(p.eq.some(e=>e.id===s))loseCard(p,s,'left behind');else if(p.hire===s)dropHire(p,'left behind');revalidate(p)}return o.ringRun(p,r)},
  lucky:p=>eqItems(p).filter(id=>cd(id).luck).length?1:0,
  lootX:p=>hgRank(p,'oldtimer')?1:0,
  stunt:cb=>!!cb.xdbl,
  // dying: the firebird dies instead; the donut waits beside the curses until the looting is over
  dies(p){const b=p.eq.find(e=>cd(e.id).k==='xg-p-firebird');if(b){const n=G.pl.length,v=d6();let t=(p.i+v)%n;while(P(t).gone)t=(t+1)%n;const to=P(t);p.eq.splice(p.eq.indexOf(b),1);
      lg(p.i,`${cname(b.id)} dies in ${p.nm}'s place, rolls ${v} and is reborn under ${to.nm}.`);if(to!==p)roomSteed(to,'only one steed each');to.eq.push({id:b.id,on:true});return true}
    const d=p.eq.find(e=>cd(e.id).k==='xg-p-donut');if(d){p.eq.splice(p.eq.indexOf(d),1);p.curse.push(d.id);p.hgD=d.id}return false},
  blame(r){const p=P(r.w),b=p.eq.find(e=>cd(e.id).k==='xg-p-billy');if(!b||r.xb||!hgRivals(p).length)return false;r.xb=1;
    choose(p.i,'p1',hgRivals(p).map(x=>x.nm).concat('Take it myself'),{k:'p1',f:'hgblame',p:p.i,id:b.id,run:G.cb.runs.indexOf(r)},'Caught! Give up your Billy and pass the bad stuff to whom?');return true},
  piano(p,c,id){if((c.ops||[]).some(x=>x[0]==='pers'))return;for(const x of alive()){const q=x!==p&&!x.dead&&o.curseOf(x,'piano');if(q!=null&&q!==false){x.curse.splice(x.curse.indexOf(q),1);discard(q);lg(x.i,`The piano lands on ${x.nm} too!`);queue(x,c.ops||[],id)}}},
  turnEnd(p){for(const k of ['xrace','xcls']){const q=o.curseOf(p,k);if(q!=null&&G.turn>((p.hgT||{})[q]||0)){p.curse.splice(p.curse.indexOf(q),1);discard(q);lg(p.i,`${cname(q)} is over.`);revalidate(p)}}return o.turnEnd(p)},
  // after every move
  slips(){for(const p of G.pl){const n=steedIds(p).length+hires(p).length;if(p.hgN>n)G.hgLost=G.turn;p.hgN=n;
      const sx=o.curseOf(p,'xsex')!=null;if(sx&&!p.nosex){p.nosex=true;p.hgX=1}else if(!sx&&p.hgX){p.nosex=false;p.hgX=0}
      if(!P1.twoFeet(p)){let seen=0;for(const e of p.eq)if(e.on&&cd(e.id).slot==='foot'&&!cd(e.id).over2&&own(e)&&e.cheat==null&&seen++)e.on=false}
      if(p.hgC!=null&&G.active===p.i&&G.turn>p.hgC)p.hgC=null}
    const cb=G.cb;if(cb)for(const z of cb.os)if(z.side==='m'&&z.v&&z.by!=null&&!z.x2&&hgR(P(z.by),'scale')&&cd(z.id).t==='oneshot'){z.x2=1;cb.mb+=z.v;z.v*=2;lg(z.by,`Cold blood: ${cname(z.id)} counts double.`)}
    o.slips();if(G.q||G.ops.length||G.then||G.winner)return;
    const w=G.hgW;if(w){G.hgW=null;const p=P(w.p);if(!p.hand.includes(w.id)&&G.td.includes(w.id)){hgCatch(p);if(G.q)return}}
    if(!G.loot)for(const p of G.pl)if(p.hgD!=null){const id=p.hgD,j=p.curse.indexOf(id);p.hgD=null;if(j<0)continue;p.curse.splice(j,1);
      if(p.dead)choose(p.i,'p1',['Throw it: 4 doors, 4 treasures','Keep it'],{k:'p1',f:'hgdonut',p:p.i,id},'You still have your donut. Use it and carry on?');else p.eq.push({id,on:true});if(G.q)return}
    const p=curPl();if(G.phase!=='main'||p.dead)return;
    if(G.hgP!==G.turn&&hires(p).some(h=>h.k==='xg-p-crystal')&&p.hand.length&&G.door.length){G.hgP=G.turn;const t=G.door[G.door.length-1];
      choose(p.i,'p1',['Leave it on top','Throw it and a card away'],{k:'p1',f:'hgpeek',p:p.i,id:t},`Your crystal ball shows the next door: ${cname(t)}. ${cd(t).x}`);if(G.q)return}
    const horn=p.eq.find(e=>cd(e.id).k==='xg-p-whistle');if(horn&&G.hgH!==G.turn&&G.dd.some(x=>cd(x).steed)){G.hgH=G.turn;const s=G.dd.slice().reverse().find(x=>cd(x).steed);
      choose(p.i,'p1',['Keep the whistle','Blow it: take the steed'],{k:'p1',f:'hghorn',p:p.i,id:horn.id},`Throw the whistle away and take ${cname(s)}?`)}},
  plays(p,id,c,x){const yes=[{act:'play',card:id}];switch(c.p1){
    case 'hgcube':return [];
    case 'hgcatch':return G.phase!=='setup'&&p.curse.length?yes:[];
    case 'hgsilver':return G.phase!=='setup'&&G.hgLost===G.turn&&p.lvl<R.CAPL&&!dn('kill',p)?yes:[];
    case 'hgstunt':return x.inCb&&p.i===G.cb.who&&G.cb.help<0&&!G.cb.xdbl?yes:[]}
    return o.plays(p,id,c,x)},
  play(p,id,c){const cb=G.cb;switch(c.p1){
    case 'hgsilver':discard(id);lg(p.i,`${p.nm} plays ${c.n}.`);gainLv(p,1,c.n,false);break;
    case 'hgcatch':discard(id);lg(p.i,`${p.nm} plays ${c.n}.`);choose(p.i,'p1',p.curse.slice(),{k:'p1',f:'hglift',p:p.i},'Cancel which curse?');break;
    case 'hgstunt':cb.xdbl=1;cb.oil=true;cb.nohelp=true;cb.os.push({id,side:'p'});lg(p.i,`${p.nm} sends in a double: strength ${p.lvl*3}.`);return;
    default:return o.play(p,id,c)}
    if(cb&&G.cb===cb)reopen()},
  ai(p,opts,c){const cb=G.cb;switch(c&&c.f){
    case 'hgcube':{const who=P(c.r.p),bad=[1,2,3,4,5,6].filter(n=>!c.r.good.includes(n));return c.r.good.includes(c.v)&&bad.length&&threat(who)>=threat(p)&&who.lvl>=4?opts[bad[0]]:opts[0]}
    case 'hgspell':return opts[cb&&winning(cb)?1:0];
    case 'hgblame':{const r=cb.runs[c.run],bad=mdef(runMon(r)).bad||[];if(!bad.length)return opts[opts.length-1];const l=leader(p.i);return l&&opts.includes(l.nm)?l.nm:opts[0]}
    case 'hgdonut':case 'hghorn':return opts[c.f==='hgdonut'?0:steedB(p)<3?1:0];
    case 'hgpeek':{const x=cd(c.id),bad=x.t==='curse'||x.t==='monster'&&x.lvl>=pStr(p)+handBoost(p);return opts[bad&&p.hand.some(h=>cardValue(p,h)<6)?1:0]}
    case 'hgtake':return opts.slice().sort((a,b)=>curseHarm(leader(p.i)||p,b)-curseHarm(leader(p.i)||p,a))[0];
    case 'hgthrow':{const l=leader(p.i);return l&&opts.includes(l.nm)&&!aiHold(p,l)?l.nm:'Keep it'}
    case 'hgaccent':return opts[0];
    case 'hgtilt':return opts[p.lvl>1&&itemWorth(p,c.id)>5?0:p.lvl>1?1:1];
    case 'hgcherub':return opts.slice().sort((a,b)=>/class/.test(a)?1:-1)[0];
    case 'hgmitts':return opts.slice().sort((a,b)=>itemWorth(p,a)-itemWorth(p,b))[0]}
    return o.ai(p,opts,c)},
  aiMove(p,vm){const cb=G.cb,f=k=>vm.find(m=>m.act==='play'&&cd(m.card).p1===k);
    if(f('hgsilver'))return f('hgsilver');
    if(p.curse.length&&!cb&&f('hgcatch'))return f('hgcatch');
    if(cb&&cb.stage==='act'&&p.i===cb.who&&!winning(cb)&&p.lvl*3>monStr(cb)&&f('hgstunt'))return f('hgstunt');
    if(!cb&&G.phase!=='setup'&&!aiIdle(p)){const l=leader(p.i),m=l&&l.lvl>=p.lvl&&!aiHold(p,l)&&vm.find(m=>m.act==='play'&&cd(m.card).xh&&m.tgt===l.i&&!(cd(m.card).pers&&l.curse.some(x=>cd(x).k===cd(m.card).k)));if(m&&l.lvl>=3)return m}
    return o.aiMove(p,vm)}
});
P1.rolled.run=(run=>r=>{const cb=G.cb,q=cb.runs[r.run],p=P(r.p),m=runMon(q);let v=G.lastRoll&&G.lastRoll.who===r.p&&G.lastRoll.what==='run'?G.lastRoll.v:q.r;
  if(p.eq.some(e=>cd(e.id).k==='xg-p-rollers')){const w=d6();lg(p.i,`Rollerblades: a second roll, ${w}.`);v=Math.max(v,w);q.mod=(mdef(m).runm||0)+(m.enh||[]).reduce((a,id)=>a+(cd(id).runm||0),0)}
  q.r=v;q.ok=!q.nope&&v+q.mod>=R.RUN;
  if(p.hgF){p.hgF=0;q.ok=false;lg(p.i,'Still shaken by the delivery: this roll fails.')}
  if(v===1){const g=hgGear(p,'coal');if(g){const s=g.to;if(p.eq.some(e=>e.id===s))loseCard(p,s,'it catches fire');else if(p.hire===s)dropHire(p,'it catches fire');revalidate(p)}}
  run(r,v)})(P1.rolled.run);}
// Catch of the Hex: after the cancelled curse, any curse of the discards
function hgCatch(p){const l=G.dd.filter(id=>cd(id).t==='curse');if(l.length)choose(p.i,'p1',l,{k:'p1',f:'hgtake',p:p.i},'Take which curse from the discards?')}
Object.assign(P1.cont,{
  hgcube(c,v){const r=c.r;if(/^Let/.test(v))return P1.cats(r,c.v,0);const n=+v.slice(-1),o=P(c.o),id=hgInHand(o,'cube');spend(o,id);r.xa=[c.o];P1.rolls(r,n,G.lastRoll.id+1);lg(c.o,`${o.nm} turns ${P(r.p).nm}'s die to ${n}.`);
    const die=P(r.p).hand.find(x=>cd(x).sp==='die');if(die!=null)return choose(r.p,'p1',[`Keep the ${n}`].concat([1,2,3,4,5,6].filter(x=>x!==n).map(x=>`Turn it to ${x}`)),{k:'p1',f:'dieturn',r,v:n,die},`Your die now shows ${n}. Use your ${cname(die)}?`);P1.cats(r,n,0)},
  hgspell(c,v){const cb=G.cb,j=cb?cb.mons.findIndex(m=>m.id===c.id):-1;if(j>=0&&/^Undo/.test(v)){lg(cb.who,`The spell is undone. ${mdef(cb.mons[j]).n} leaves its treasure.`);P1.away(j,false)}},
  hgblame(c,v){const p=P(c.p),r=G.cb.runs[c.run],to=hgRivals(p).find(x=>x.nm===v);if(!to)return finishRun(r);const m=runMon(r),d=mdef(m);loseCard(p,c.id,'it takes the blame');revalidate(p);r.done=true;
    lg(p.i,`The bad stuff of ${d.n} goes to ${to.nm}.`);queue(to,d.bad||[],m.id);G.then='run';runOps()},
  hgdonut(c,v){const p=P(c.p);if(/^Throw/.test(v)){discard(c.id);p.dead=false;lg(p.i,`${p.nm} eats the donut and is back.`);drawTo(p,'door',4);drawTo(p,'treasure',4)}else p.eq.push({id:c.id,on:true})},
  hghorn(c,v){const p=P(c.p);if(/^Blow/.test(v)){loseCard(p,c.id,'blown');queue(p,[['callsteed']],null)}},
  hgpeek(c,v){const p=P(c.p);if(!/^Throw/.test(v)||G.door[G.door.length-1]!==c.id||!p.hand.length)return;discard(G.door.pop());lg(p.i,`${p.nm} throws away ${cname(c.id)} unopened.`);choose(p.i,'pay',p.hand.slice(),{k:'toss1',p:p.i},'And one card of yours.')},
  hglift(c,v){const p=P(c.p),j=p.curse.indexOf(v);if(j<0)return;p.curse.splice(j,1);discard(v);for(const e of p.eq)if(e.fk===v)delete e.fk;lg(p.i,`${p.nm} cancels ${cname(v)}.`);revalidate(p);hgCatch(p)},
  hgtake(c,v){const p=P(c.p);if(v==null||!G.dd.includes(v))return;G.dd.splice(G.dd.lastIndexOf(v),1);p.hand.push(v);choose(p.i,'p1',hgRivals(p).map(x=>x.nm).concat('Keep it'),{k:'p1',f:'hgthrow',p:p.i,id:v},`Throw ${cname(v)} at whom?`)},
  hgthrow(c,v){const p=P(c.p),to=hgRivals(p).find(x=>x.nm===v);if(!to||!p.hand.includes(c.id))return;p.hand.splice(p.hand.indexOf(c.id),1);applyCurse(to,c.id,p.i,false)},
  hgaccent(c,v){const p=P(c.p);if(/^Lose/.test(v))applyOp(p,['lvl',2]);else lg(p.i,`${p.nm} talks in a very silly accent.`)},
  hgtilt(c,v){const p=P(c.p);if(/level/.test(v))applyOp(p,['lvl',1]);else{loseCard(p,c.id);revalidate(p)}},
  hgcherub(c,v){const p=P(c.p);(/class/.test(v)?p.cls:p.race).slice().forEach(id=>dropTrait(p,id))},
  hgmitts(c,v){const p=P(c.p);if(v==null)return;const one=cd(v).hands<2;loseCard(p,v);revalidate(p);if(c.n>1&&one)queue(p,[['hgmitts',1]],null,true)}
});
Object.assign(OPS2,{
  hgmark(p,op,src){(p.hgT=p.hgT||{})[src]=G.turn;revalidate(p)},
  hgup(p,op){for(const r of (p.rank||[]).slice())if(cd(r.id).kind===op[1]){p.rank.splice(p.rank.indexOf(r),1);discard(r.id);lg(p.i,`${p.nm} loses ${cname(r.id)}.`)}},
  hgsingle(p){const l=hgSingles(p);if(p.hand.length)lg(p.i,`${p.nm} shows the hand.`);l.forEach(id=>spend(p,id));if(l.length)lg(p.i,`${l.length} single-use card${l.length>1?'s':''} gone.`)},
  hgpotions(p){const l=p.hand.concat(itemPool(p,'any')).filter(id=>cd(id).po);l.forEach(id=>spend(p,id))},
  hgslime(p){const l=itemPool(p,'armorW');if(l.length){loseCard(p,l[0]);revalidate(p)}else{p.hgF=1;lg(p.i,`${p.nm} is so startled that the next run fails.`)}},
  hghat(p){const l=itemPool(p,'headW');if(l.length){loseCard(p,l[0]);revalidate(p)}else applyOp(p,['handpick',3],null)},
  hgmitts(p,op){const l=itemPool(p,'hands').filter(id=>op[1]>1||cd(id).hands<2);if(l.length)choose(p.i,'lose',l,{k:'p1',f:'hgmitts',p:p.i,n:op[1]},op[1]>1?'Discard a two-handed item, or one of two one-handed ones.':'And one more one-handed item.')},
  hgungear(p){for(const e of p.eq.slice())if(cd(e.id).gear)loseCard(p,e.id)},
  hghalo(p,op,src){if(hgHalo(p)!=null)lg(p.i,`${p.nm}'s halo protects.`);else applyOp(p,['lvl',1],src)},
  hgmane(p,op,src){if(isRace(p,'centaur'))die(p,src?cd(src).n:'');else applyOp(p,['lvl',2],src)},
  hgaccent(p){choose(p.i,'p1',['Talk like that','Lose 2 levels'],{k:'p1',f:'hgaccent',p:p.i},'Talk with a silly accent until your next turn?')},
  hgluggage(p){const big=itemPool(p,'big'),l=big.length?big:itemPool(p,'best').slice(0,1);l.forEach(id=>{if(p.eq.some(e=>e.id===id))loseCard(p,id)});revalidate(p)},
  hgrich(p){const l=itemPool(p,'any').sort((a,b)=>goldOf(p,b)-goldOf(p,a));if(l.length){loseCard(p,l[0]);revalidate(p)}},
  hgdeuce(p,op,src){if(!isRace(p,'centaur'))return applyOp(p,['lvl',1],src);itemPool(p,'hands').forEach(id=>loseCard(p,id));revalidate(p)},
  hgcherub(p){const o=[];if(p.race.length)o.push('My races');if(p.cls.length)o.push('My classes');if(!o.length)return drawTo(p,'treasure',1);choose(p.i,'p1',o,{k:'p1',f:'hgcherub',p:p.i},'What do you lose?')},
  hgtilt(p){const id=itemPool(p,'best')[0];if(id==null)return applyOp(p,['lvl',1],null);choose(p.i,'p1',['Lose 1 level',`Lose ${cname(id)}`],{k:'p1',f:'hgtilt',p:p.i,id},'Tilt! What do you lose?')},
  hgcoma(p){p.hgC=G.turn;lg(p.i,`${p.nm} can't help anyone until their next turn.`)}
});
