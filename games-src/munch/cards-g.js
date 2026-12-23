// ---------- Hooves and Scales (g): 73 new door cards and 33 new treasures; with the copies in XCOPY.g 77 and 35, as published. Rules: EXPANSION-RULES.md. Levels, bonuses and texts are our own. ----------
// New fields: sp 'rank' = a title for a race or class (kind, b, hl, run, nohate), st = a hireling's bonus while you ride, set = +1 for each of headgear, armor and footgear worn.
EXPS.push({k:'g',n:'Hooves and Scales',m:'H',r:'Hooves',d:'Centaurs and Scalefolk. Titles for your race and class.'});
XCOPY.g=['mixed','mixed','double','loophole','weighted','undoring'];
(function(){const {reg,m,i,o,cu,l,dt,e,c,s,h}=SET('g');
reg({ref:'centaur',pic:'pony',d:'door',t:'race',race:'centaur',n:'Centaur',cp:7,x:'Ride any number of steeds, no cheat card needed. +1 to run away while you have no steed.'});
reg({ref:'scale',pic:'lizards',d:'door',t:'race',race:'scale',n:'Scalefolk',cp:7,x:'With no armor on, your scales give +2. Caught while running, once a fight: leave an item behind like a tail and get away.'});
c('door','title','old','rank','Venerable','A title for a race you have: +1, and monsters stop hating that race. Gone when the race goes.',{kind:'race',b:1,nohate:1,cp:3});
c('door','l1','board','rank','Certified','A title for a class you have: +2. Gone when the class goes.',{kind:'cls',b:2,cp:3});
c('door','l6','famous','rank','World-Famous','A title for a class you have: +1, and hold 1 more card. Gone when the class goes.',{kind:'cls',b:1,hl:1,cp:3});
// ---- curses ----
cu('garlic','hay2','Yesterday’s Hay','Your steed gets a bellyache and goes home. With none, lose a level.',[['steedOr',1]]);
cu('paste','butter','Buttered Gloves','Lose a weapon you hold. With none, lose a level.',[['weapOr',1]]);
cu('uninvited','meeting','Called into a Meeting','Your hireling is gone. With none, lose a level.',[['hireOr',1]]);
cu('flipflops','laces','Laces Tied Together','-2 the next time you run away.',[['pers']],{pers:{run:-2,once:1}});
cu('bucket','beam','Mind the Beam','Lose the headgear you wear. With none, lose a level.',[['itemOr','headW',1]]);
cu('hexsex','cubicle','The Wrong Changing Room','You change sex, and have -5 in your next fight.',[['sex']]);
cu('hexrace','ancestors','Shuffled Ancestors','Your race changes to the last race thrown away. If there is none, you lose yours.',[['swap','race']]);
cu('dread','feeling','A Bad Feeling about This','-3 in your next fight.',[['pers']],{pers:{str:-3,once:1}});
cu('kneecaps','thumbs','All Thumbs','It hits your hand: you have one hand less. It lasts until you shake it off.',[['pers']],{pers:{hand:-1}});
cu('hexid','papers','Lost Your Papers','Lose every race you have.',[['race','all']]);
cu('slugs','post','The Slow Post','Discard 2 cards of your choice.',[['handpick',2]]);
cu('mites','ants','Boots Full of Ants','Lose the footgear you wear. With none, lose a level.',[['itemOr','footW',1]]);
cu('water','leaky','The Bottom Falls Out','Lose a small item of your choice.',[['pick','small']]);
cu('hexcrisis','ordinary','Quite Ordinary, Really','Lose every title on your races and classes. With none, lose a level.',[['rankOr',1]]);
// ---- steeds and hirelings ----
s('rooster','ember','Bird That Catches Fire',3,600,'A steed. Fire and flame.',{tags:['fire']});
s('antler','ram','Very Stubborn Ram',4,600,'A steed. -1 to run away.',{run:-1});
s('slugs','express','Express Snail',1,400,'A steed. +2 to run away.',{run:2});
s('moonsilver','onehorn','Pony with One Horn',2,500,'A steed. Curses behind doors don’t affect you.',{sp:'sandals'});
h('stepstool','porter2','Centaur with a Side Job','A hireling. +1, and holds one item a Centaur may use.',{b:1,carry:'centaur',hr:'centaur'});
h('lizards','lodger','Scaly Lodger','A hireling. +1 to run away. Holds one item a Scalefolk may use.',{b:0,run:1,carry:'scale',hr:'scale'});
h('mirrors','palm','Reader of Palms','A hireling. You may hold 1 more card at the end of your turn.',{b:0,hl:1,hs:'f'});
h('halfling','stable','Stable Lad','A hireling. +1, or +3 while you ride a steed.',{b:1,st:2,hs:'m'});
// ---- boosts ----
e('furious','grumpy','Got Up Too Early',5,1,'+5 to a monster. If it is beaten, 1 more treasure.');
e('halberd','wild2','Raised by Wolves',10,2,'+10 to a monster, and -1 to run away from it. 2 more treasures.',{runm:-1});
e('water','tea','After Some Tea',-5,0,'-5 to a monster (never below level 1). Same treasure.');
e('nerd','counting','Has to Count Everything',-3,0,'-3 to a monster, and +1 to run away from it.',{runm:1});
e('l3','hobby','With a Difficult Hobby',3,1,'+3 to a monster, or +6 if a Thief or Bard fights. 1 more treasure.',{vs:[{any:['thief','bard'],b:3}]});
// ---- monsters ----
m('barfabunny','cocoa','The Cocoa Rabbit',1,1,'+1 to run away. It melts.','Sticky paws: discard a random card from your hand.',[['hand',1]],{runm:1});
m('leech','newt2','Someone Who Got Better',1,1,'','It tells you all about it: lose a level.',[['lvl',1]]);
m('toads','heir','The Toad Who Would Be King',2,1,'+3 against Elves. It wants a kiss.','You kiss it. Nothing happens. Lose a level.',[['lvl',1]],{vs:[{race:'elf',b:3}]});
m('boulder','caveman','The Neighbour from the Cave',2,1,'','He borrows it and never brings it back: lose a small item of your choice.',[['pick','small']]);
m('sirens','bridle','Hen Night at the Stable',3,1,'+3 against Centaurs. They want a ride.','They ride off with your steed. With none, lose a level.',[['steedOr',1]],{vs:[{race:'centaur',b:3}]});
m('hexsock','gecko','Lizard in the Letterbox',3,1,'-1 to run away.','It eats your post: discard 2 random cards.',[['hand',2]],{runm:-1});
m('hellmouse','goat','The Goat to Blame',4,2,'-2 if a Thief fights. It takes the blame for him.','It was you all along: lose a level.',[['lvl',1]],{vs:[{cls:'thief',b:-2}]});
m('lizards','sofa','The Cousins on the Couch',4,2,'+3 against Scalefolk. Family trouble.','They sit on it: lose the headgear you wear.',[['item','headW']],{vs:[{race:'scale',b:3}]});
m('imp','cherub','A Rather Sharp Cherub',5,2,'+3 against Clerics. He reports to the same boss.','He files you under Z: lose a level and a random card.',[['lvl',1],['hand',1]],{vs:[{cls:'cleric',b:3}]});
m('mites','hundred','The Hundred-Hoofed Horse',6,2,'-1 to run away. So many hooves.','Trampled a hundred times: lose the footgear you wear and a level.',[['item','footW'],['lvl',1]],{runm:-1});
m('genius','obtuse','The Slow-Witted Seraph',6,2,'+3 against Wizards.','He asks you to explain it again: lose a level.',[['lvl',1]],{vs:[{cls:'wizard',b:3}]});
m('inferno','campfire','Newt in the Campfire',7,2,'Beat it with fire: an extra level.','Singed: lose the armor you wear.',[['item','armorW']],{sp:'fire'});
m('horde','carriage','Snakes in the Carriage',8,2,'+4 against anyone on a steed. They are bored of the carriage.','Everybody out: lose 2 levels.',[['lvl',2]],{vs:[{steed:1,b:4}]});
m('stompy','bumper','The Bouncing Iguana',8,2,'Weapons give you no bonus in this fight.','Boing: lose your headgear and a level.',[['item','headW'],['lvl',1]],{sp:'noweap'});
m('pitchman','swamp','Swamp Butlers',9,2,'+3 if you have no helper.','They take your coat: lose the armor you wear and a level.',[['item','armorW'],['lvl',1]],{vs:[{alone:1,b:3}]});
m('poser','racket','His Lordship with the Racket',10,3,'+4 against Warriors. He finds them loud.','Game, set, match: lose 2 levels.',[['lvl',2]],{vs:[{cls:'warrior',b:4}]});
m('pharaoh','head2','Tall Warrior, Head to Follow',10,3,'Undead. +3 against anyone wearing a Big item.','He needs one of yours: lose your headgear and 2 levels.',[['item','headW'],['lvl',2]],{undead:true,vs:[{big:1,b:3}]});
m('rooster','rockstar','The Loudest Bird in the World',12,3,'-3 if a Bard fights. Professional respect.','Your ears give up: lose 2 levels.',[['lvl',2]],{vs:[{cls:'bard',b:-3}]});
m('dread','rightangle','The Seraph Who Is Always Right',12,3,'+4 against Halflings.','You sign a full confession: lose your class, or 2 levels with none.',[['clsOr',2]],{vs:[{race:'halfling',b:4}]});
m('skygrif','horsehead','Tall Thing with a Horse’s Head',14,4,'Won’t chase anyone of level 3 or lower.','It leads you in circles: lose 3 levels.',[['lvl',3]],{nop:3});
m('pony','nightmare','The Horse You Dreamed About',16,4,'Undead. Won’t chase anyone of level 3 or lower.','You never wake up. Dead.',[['death']],{undead:true,lv:2,nop:3});
m('tentacles','ring','The Snake around the World',18,5,'Won’t chase anyone of level 4 or lower.','It is hungry and you are in the world. Dead.',[['death']],{lv:2,nop:4});
m('duckbill','slipper','The Fluffy Winged Horror',20,5,'Won’t chase anyone of level 5 or lower. Nobody will help you against it.','So soft. So dead.',[['death']],{lv:2,nop:5,sp:'nohelp'});
// ---- treasures: things for steeds ----
i('gooey','quilt2','Quilt with Studs','-',3,500,'For the steed you ride. It stays on that steed for good.',{req:'steed',gear:1});
i('zaphat','flaps','Blinkers','-',2,300,'For the steed you ride. It stays on that steed for good.',{req:'steed',gear:1});
i('blazing','rear','Rocket under the Tail','-',1,500,'For the steed you ride: +2 to run away. It stays on that steed for good.',{req:'steed',gear:1,run:2});
i('swash','horn','Lance Rest','-',4,600,'For the steed you ride. It stays on that steed for good.',{req:'steed',gear:1});
// ---- treasures: things to wear and hold ----
i('garlic','smoker','Swinging Smoke Pot','1h',3,500,'Clerics only.',{req:'cleric'});
i('jerkin','jumper','Jumper from Your Aunt','armor',2,300,'+4 instead for Dwarves.',{tb:{k:'dwarf',b:4}});
i('bucket','stew','Stew Pot with Teeth','head',3,500,'Not for Scalefolk.',{req:'!scale'});
i('undoring','keyring','Ring with a Hook','-',1,400,'Win a fight on your turn: 1 extra treasure.',{trw:1});
i('favor','glow2','Second-Hand Halo','head',2,500,'+5 instead in a fight with undead.',{vu:3});
i('mace','ball','Blessed Iron Hedgehog','1h',4,600,'Clerics only.',{req:'cleric'});
i('antler','plumes','Hat with Too Many Feathers','head',3,500,'Centaurs only.',{req:'centaur'});
i('longbow','crop','Long Leather Whip','1h',2,400,'+4 instead for Centaurs.',{tb:{k:'centaur',b:4}});
i('stompy','fur2','Boots of Somebody Furry','foot',2,400,'+4 instead for Scalefolk.',{tb:{k:'scale',b:4}});
i('dame','star','Star on a Chain','1h',3,500,'Not for Thieves.',{req:'!thief'});
i('lantern','torch2','Watchman’s Stick','1h',2,300,'+4 instead for Thieves.',{tb:{k:'thief',b:4}});
i('pole','drain','Very Long Drain Cleaner','2h',4,500,'A pole.',{tags:['pole']});
i('blazing','scales2','Armor of Borrowed Scales','armor',4,600,'Not for Scalefolk.',{req:'!scale',big:true});
i('wallshield','opera','Opera Costume, Real Spear','2h',5,800,'Not for Bards. A pole.',{req:'!bard',big:true,tags:['pole']});
o('cloak','blanket','Blanket Nobody Can See',0,300,'Caught while running? You get away from that monster after all.',{sp:'invis'});
o('stompy','shoes','Lucky Iron Shoes',3,200,'+3 to either side in any fight.');
o('fizz','syrup','Thick Brown Syrup',4,300,'+4 to either side in any fight.');
o('hotsauce','berries','Berries You Shouldn’t Eat',0,400,'Halve the level of one monster in the fight, rounded up.',{sp:'shrink'});
o('weighted','again2','Die with a Lead Side',0,300,'When you are losing: +3 to run away in this fight.',{sp:'legs'});
i('l9','set','All of It Matches','-',0,600,'+1 for each of headgear, armor and footgear you wear.',{set:1});
dt('sousaphone','whistle','Whistle for a Horse','On your turn: take the top steed from the door discards. If there is none, draw a door card.',[['callsteed']]);
dt('plusone','fans','People Who Wave Flags','On your turn, draw a door card and a treasure.',[['drawd',1],['drawt',1]]);
dt('mirrors','other','The Better You','On your turn: throw off every curse that sits on you, then draw a treasure.',[['cure'],['drawt',1]]);
l('thief','party2','Forget to Mention the Trap');l('title','figures','Polish the Dealer’s Dice');l('pony','half','Take the Scenic Route');l('heist','early2','Save Everyone a Seat');l('l5','both','Look on the Bright Side');l('hexmirror','films','Stay Up for the Late Film');
})();
Object.assign(SHORTY,{'xg-centaur':'Ride any number of steeds. On foot +1 to run.','xg-scale':'No armor: +2. Caught? Leave an item, get away.','xg-old':'For a race: +1, and no more hate.','xg-board':'For a class: +2.','xg-famous':'For a class: +1, and hold 1 more card.',
'xg-beam':'Lose your headgear. With none, lose a level.','xg-ants':'Lose your footgear. With none, lose a level.','xg-hay2':'Your steed leaves. With none, lose a level.','xg-ancestors':'Lose your race. Take a discarded one, if any.','xg-thumbs':'You have one hand less. Lasts.','xg-ordinary':'Lose all your titles. With none, a level.','xg-porter2':'+1. Holds a Centaur’s item.','xg-lodger':'+1 to run. Holds a Scalefolk’s item.','xg-palm':'A hireling. You may hold 1 more card.','xg-stable':'A hireling. +1, or +3 while you ride.','xg-onehorn':'A steed. No curses from behind doors.',
'xg-grumpy':'+5 to a monster, and 1 more treasure.','xg-wild2':'+10 to a monster, -1 to run. 2 more treasures.','xg-tea':'-5 to a monster. Same treasure.','xg-counting':'-3 to a monster, and +1 to run from it.','xg-hobby':'+3 to a monster. +6 against Thief or Bard.','xg-goat':'-2 if a Thief fights.','xg-cherub':'+3 against Clerics.','xg-carriage':'+4 against anyone on a steed.','xg-racket':'+4 against Warriors.','xg-head2':'Undead. +3 against Big items.','xg-rockstar':'-3 if a Bard fights.','xg-horsehead':'Leaves level 3 or lower alone.','xg-nightmare':'Undead. Leaves level 3 or lower alone.','xg-ring':'Leaves level 4 or lower alone.','xg-slipper':'Leaves level 5 or lower alone. No helpers.',
'xg-quilt2':'For one steed.','xg-flaps':'For one steed.','xg-horn':'For one steed.','xg-rear':'For one steed. +2 to run.','xg-bridle':'+3 against Centaurs.','xg-keyring':'Win on your turn: 1 extra treasure.','xg-blanket':'Caught? You get away from that monster.','xg-berries':'Halve the level of one monster.','xg-set':'+1 for each: headgear, armor, footgear.','xg-whistle':'Take the last discarded steed.','xg-other':'Throw off all your curses, draw a treasure.','xg-bumper':'Weapons give no bonus here.'});
