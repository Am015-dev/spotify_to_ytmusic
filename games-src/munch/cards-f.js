// ---------- Stacked Decks (f): 54 new door cards and 40 new treasures; with the copies in XCOPY.f 70 and 42, as published. Rules: EXPANSION-RULES.md. Levels, bonuses and texts are our own. ----------
// New fields: cap = how many races or classes the card allows (99 = any number), many = a guest card for several monsters, up = a boost of a boost,
// plus = what an item worn by this cheat gives on top, any = this cheat also works in a fight, cp = copies.
// Shared by the later sets: SET(letter) gives the same short helpers as cards-y.js.
const SET=X=>{const reg=c=>{c.k='x'+X+'-'+c.ref;c.ref='dk-'+c.k;c.x3=X;c.y=1;c.cp=c.cp||1;if(c.t==='monster'&&c.lv==null)c.lv=1;if(c.t==='oneshot'&&c.b&&!c.sp)c.cb=1;
    if(c.steed&&c.b)c.asMon={k:c.k,n:c.n,t:'monster',d:'door',lvl:c.b*2,tr:1,lv:1,x:'A wild steed.',badt:'Lose a level.',bad:[['lvl',1]]};if(DEF[c.k])throw new Error('duplicate key '+c.k);CARDS.push(c);DEF[c.k]=c};
  const by=f=>(pic,...a)=>{const c=f(...a);c.pic=pic;reg(c)},sp=d=>(pic,ref,n,x,ops,z)=>reg(Object.assign({ref,pic,d,t:'special',sp:'do',n,x,do:ops},z||{}));
  return {reg,m:by(M),i:by(I),o:by(O),cu:by(C),l:by(L),d:sp('door'),dt:sp('tr'),
    s:(pic,ref,n,b,g,x,z)=>reg(Object.assign({ref,pic,d:'door',t:'item',steed:1,slot:'steed',hands:0,big:true,n,b,g,x},z||{})),
    h:(pic,ref,n,x,z)=>reg(Object.assign({ref,pic,d:'door',t:'special',sp:'hire',n,x},z||{})),
    e:(pic,ref,n,b,trb,x,z)=>reg(Object.assign({ref,pic,d:'door',t:'enh',n,b,trb,x},z||{})),
    c:(d,pic,ref,sp,n,x,z)=>reg(Object.assign({ref,pic,d,t:'special',sp,n,x},z||{}))}};
EXPS.push({k:'f',n:'Stacked Decks',m:'D',r:'Stacked',d:'Three races at once. Bigger cheats. Boosts on top of boosts.'});
XCOPY.f=['mixed','mixed','mixed','double','double','double','loophole','loophole','loophole','loophole','loophole','loophole','uninvited','uninvited','uninvited','uninvited','weighted','weighted'];
(function(){const {m,i,o,cu,l,dt,e,c}=SET('f');
// ---- more races, more classes, more guests ----
c('door','mixed','three','half','Complicated Family','You may have three races. With one race: all its perks, none of its drawbacks.',{cap:3,cp:3});
c('door','hexrace','everyone','half','Related to Everybody','You may have any number of races. With one race: all its perks, none of its drawbacks.',{cap:99});
c('door','double','jobs','super','Three Jobs','You may have three classes. With one class: all its perks, none of its drawbacks.',{cap:3,cp:3});
c('door','title','career','super','No Free Evenings','You may have any number of classes. With one class: all its perks, none of its drawbacks.',{cap:99});
c('door','uninvited','friends','wander','They Brought Friends','Any fight: send in up to 2 monsters from your hand.',{many:2,cp:2});
c('door','horde','bus','wander','The Whole Bus','Any fight: send in up to 3 monsters from your hand.',{many:3,cp:2});
c('door','nerd','gifted','junior','Gifted Child','You have the epic powers of your races and classes, at any level.',{cp:3});
cu('loophole','fine','The Fine Print','All your cheat cards go, and what is not allowed comes off. With none, lose a level.',[['nocheat',1]]);
cu('hexid','decide','Make Up Your Mind','Lose the card that gives you more races or classes. With none, lose a level.',[['undual',1]]);
// ---- boosts ----
e('gnawers','grave','Dug Up Last Night',5,1,'+5 to a monster, and it is undead now. 1 more treasure.',{und:1,cp:3});
e('nerd','classic','From the Good Old Days',2,1,'+2 to a monster, or +7 if a Warrior or Wizard fights. 1 more treasure.',{vs:[{any:['warrior','wizard'],b:5}],cp:3});
e('hexrust','tin','In a Tin Suit',5,1,'+5 to a monster. If it is beaten, 1 more treasure.');
e('snooze','duvet','Still in Bed',-5,0,'-5 to a monster (never below level 1). Same treasure.');
e('courage','gym','Fresh from the Gym',5,1,'+5 to a monster. If it is beaten, 1 more treasure.');
e('dread','grim','Dressed for a Funeral',10,2,'+10 to a monster. If it is beaten, 2 more treasures.');
e('hexmirror','sequel','The Cheap Second Part',-5,-1,'-5 to a monster (never below level 1). 1 less treasure (never below 1).');
e('fizz','tipsy','After the Party',-3,0,'-3 to a monster, and +1 to run away from it.',{runm:1});
e('blazing','fuse','With a Lit Fuse',10,2,'+10 to a monster, and -1 to run away from it. 2 more treasures.',{runm:-1});
e('slurper','fur','Needs a Haircut',3,1,'+3 to a monster. If it is beaten, 1 more treasure.');
e('sandwich','family','Family Pack',10,2,'+10 to a monster. If it is beaten, 2 more treasures.');
e('hugjuice','love','In Love with You',-3,0,'-3 to a monster, and -1 to run away from it.',{runm:-1});
e('vanish','tiptoe','On Tiptoe',5,1,'+5 to a monster, and -2 to run away from it. 1 more treasure.',{runm:-2});
e('mites','gums','Forgot Its Teeth',-5,0,'-5 to a monster (never below level 1). Same treasure.');
e('pile','rare','One of a Kind',5,2,'+5 to a monster. If it is beaten, 2 more treasures.');
e('paste','cheese','Under Melted Cheese',3,1,'+3 to a monster, and +1 to run away from it. 1 more treasure.',{runm:1});
const up=(pic,ref,n,b,trb,z)=>e(pic,ref,n,b,trb,`Only on a boosted monster. ${b} more the way the boost goes: stronger or weaker.${trb?' Stronger: 1 more treasure.':''}`,Object.assign({up:1},z));
up('primordial','very','Very',5,1);up('gargantuan','very2','Very, Very',5,1);up('furious','silly','Beyond Silly',5,1);up('pile','legal','More Than Is Legal',5,1);up('l4','rather','Rather',3,0);up('troll','maths','Against All Maths',10,1);
// ---- monsters ----
m('garlic','whiff','The Lingering Whiff',2,1,'-1 to run away. It follows you home.','It moves in: discard a random card from your hand.',[['hand',1]],{runm:-1});
m('hexsock','hamper','What the Hamper Hid',4,2,'','It wears your things now: lose the armor you wear.',[['item','armorW']]);
m('stompy','tracks','Tracks That Lead to You',6,2,'+3 against Thieves. They know who made them.','They walk over you: lose a level.',[['lvl',1]],{vs:[{cls:'thief',b:3}]});
m('snackstick','chips','A Side of Angry Chips',1,1,'+4 against Halflings. They know the look.','Greasy fingers: lose a small item of your choice.',[['pick','small']],{vs:[{race:'halfling',b:4}]});
m('pitchman','shopkeeper','The Shopkeeper at Closing Time',10,3,'+3 against anyone with a hireling. One customer at a time.','You break it, you bought it: lose 700 gold worth of items, or all of them.',[['gold',700]],{vs:[{hire:1,b:3}]});
m('ficus','scribble','Rude Writing on the Wall',3,1,'+3 against Wizards. It corrects their spelling.','You read it twice: lose a level.',[['lvl',1]],{vs:[{cls:'wizard',b:3}]});
m('horde','toysoldiers','The Plastic Platoon',8,2,'+3 against anyone who fights without a helper.','You step on one, barefoot: lose the footgear you wear and a level.',[['item','footW'],['lvl',1]],{vs:[{alone:1,b:3}]});
m('balloons','grin','The Grin without a Face',12,3,'+4 against Clerics.','You cannot stop smiling: lose 2 levels.',[['lvl',2]],{vs:[{cls:'cleric',b:4}]});
m('slugs','puppet','The Left-Hand Puppet',5,2,'-2 if a Bard fights. It wants to be on stage.','It speaks for you now: discard 2 random cards.',[['hand',2]],{vs:[{cls:'bard',b:-2}]});
m('hexmirror','cutout','The Cardboard Hero',14,4,'It copies your gear: fight with your level alone.','It gets your fan mail: lose 2 levels.',[['lvl',2]],{sp:'lvlonly'});
m('inferno','screen','The Screen That Watches Back',16,4,'Won’t chase anyone of level 3 or lower.','One more episode. And one more. Dead.',[['death']],{lv:2,nop:3});
// ---- treasures: boosters for one item of any kind ----
const b=(pic,ref,n,v,g,x,z)=>i(pic,ref,n,'-',v,g,'A booster: fix it to one item with a bonus you have. It stays there for good.'+(x?' '+x:''),Object.assign({att:'any'},z||{}));
b('water','drafty','…with a Draught',1,300,'+1 to run away.',{run:1});
b('shiv','pointy','…with a Better Point',3,400);
b('sousaphone','loud','…Far Too Loud',4,600,'-1 to run away.',{run:-1});
b('pile','gilt','…Nearly Gold',1,900);
b('moonsilver','double2','…Twice as Thick',2,300);
b('paste','soapy','…Always Clean',2,400);
b('flipflops','heel','…a Bit Taller',2,300);
b('toads','bouncy','…That Won’t Sit Still',1,400,'+1 to run away.',{run:1});
b('kneecaps','toecap','…with a Steel Cap',3,400);
b('gooey','nonstick','…Non-Stick',2,300);
b('halberd','nails','…Full of Nails',4,500);
l('nerd','snacks','Bring the Snacks');
l('l4','headache','Ask One More Question');
l('loophole','notes','Look under the Screen');
l('favor','again','Skip the Funeral');
c('tr','loophole','twohands','cheat','Cheat with a Straight Face','Wear one item the rules forbid you, and it gives 2 more. Or ride or hire one more.',{plus:2,cp:3});
c('tr','heist','tomorrow','cheat','Cheat Like Nobody Is Watching','Wear one item the rules forbid you. Also in the middle of a fight. Or ride or hire one more.',{any:1});
i('weighted','penny','Coin You Found Yourself','-',1,100,'Win a fight on your turn: 1 extra treasure.',{trw:1});
i('undoring','charm','Charm from the Fair','-',2,300,'+1 to run away.',{run:1,cp:4});
i('title','skills','Big Book of Being Good at Things','1h',3,600,'You may hold 1 more card at the end of your turn.',{hl:1});
i('porter','pocket','Pocket with No Bottom','-',0,700,'You may carry 1 extra Big item.',{bigx:1});
i('jerkin','almost','Almost a Costume','armor',1,400,'+3 instead for Bards.',{tb:{k:'bard',b:3}});
o('hugjuice','cells','Potion of Better Relatives',4,400,'+4 to either side in any fight.');
o('gargantuan','huge','Growth Spurt in a Bottle',6,600,'+6 to either side in any fight.');
o('sour','plain','Scroll of Plain Truth',0,400,'Every monster boost in this fight comes off.',{sp:'strip'});
o('lantern','moths','Polite Little Fireflies',3,200,'+3 to either side in any fight.');
dt('l2','talent','Hidden Talent','On your turn, draw a door card and a treasure.',[['drawd',1],['drawt',1]]);
dt('balloons','double3','Spare Hero, Folded','On your turn: throw away one of your items, draw 2 treasures.',[['payitem'],['drawt',2]],{need:'item'});
i('sousaphone','eleven','Horn That Goes One Louder','1h',4,700,'Not for Thieves.',{big:true,req:'!thief'});
dt('hextax','aunt2','Rent Out Your Aunt','On your turn: if nobody has a lower level, go up a level. If not, draw a treasure.',[['upLow',1]]);
o('hotsauce','theme','Band That Follows You',2,200,'+2 to either side in any fight.');
dt('l7','voucher','Voucher, Slightly Used','On your turn, draw a door card and a treasure.',[['drawd',1],['drawt',1]]);
i('borrow','mine','Hands Off, That Is Mine','-',2,400,'Curses that rivals play don’t affect you.',{sp:'tinfoil',cp:3});
})();
Object.assign(SHORTY,{'xf-three':'Have three races. With one: only its perks.','xf-everyone':'Any number of races. With one: only its perks.','xf-jobs':'Have three classes. With one: only its perks.','xf-career':'Any number of classes. With one: only its perks.',
'xf-friends':'Send up to 2 monsters into any fight.','xf-bus':'Send up to 3 monsters into any fight.','xf-gifted':'Epic powers at any level.','xf-fine':'Your cheat cards go. With none, lose a level.','xf-decide':'Lose your card for more races or classes.',
'xf-grave':'+5 to a monster, undead now. 1 more treasure.','xf-classic':'+2 to a monster. +7 against Warrior or Wizard.','xf-tin':'+5 to a monster, and 1 more treasure.','xf-duvet':'-5 to a monster. Same treasure.','xf-gym':'+5 to a monster, and 1 more treasure.','xf-grim':'+10 to a monster, and 2 more treasures.','xf-sequel':'-5 to a monster, and 1 less treasure.','xf-tipsy':'-3 to a monster, and +1 to run from it.',
'xf-fuse':'+10 to a monster, -1 to run. 2 more treasures.','xf-fur':'+3 to a monster, and 1 more treasure.','xf-family':'+10 to a monster, and 2 more treasures.','xf-love':'-3 to a monster, and -1 to run from it.','xf-tiptoe':'+5 to a monster, -2 to run. 1 more treasure.','xf-gums':'-5 to a monster. Same treasure.','xf-rare':'+5 to a monster, and 2 more treasures.','xf-cheese':'+3 to a monster, +1 to run. 1 more treasure.',
'xf-tracks':'+3 against Thieves.','xf-chips':'+4 against Halflings.','xf-shopkeeper':'+3 against anyone with a hireling.','xf-scribble':'+3 against Wizards.','xf-toysoldiers':'+3 if you have no helper.','xf-puppet':'-2 if a Bard fights.','xf-cutout':'Fight with your level alone.','xf-screen':'Leaves level 3 or lower alone.',
'xf-twohands':'Wear a forbidden item. It gives 2 more.','xf-tomorrow':'Wear a forbidden item, even in a fight.','xf-penny':'Win on your turn: 1 extra treasure.','xf-skills':'Hold 1 more card.','xf-pocket':'Carry 1 extra Big item.','xf-plain':'All monster boosts in this fight come off.','xf-talent':'Draw a door card and a treasure.','xf-double3':'Throw away an item, draw 2 treasures.','xf-aunt2':'Lowest level? +1 level. If not, a treasure.','xf-voucher':'Draw a door card and a treasure.'});
for(const c of CARDS)if(c.x3==='f'&&!SHORTY[c.k]){if(c.up)SHORTY[c.k]=`Only on a boosted monster: ${c.b} more its way.`;else if(c.att)SHORTY[c.k]='For one item with a bonus.'+(c.run?` ${c.run>0?'+':''}${c.run} to run.`:'')}
