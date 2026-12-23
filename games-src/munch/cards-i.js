// ---------- Tooth and Fossil (i): 49 new door cards and 41 new treasures; with the copies in XCOPY.i 67 and 45, as published. Rules: EXPANSION-RULES.md. Levels, bonuses and texts are our own. ----------
// New fields: item = this hireling has a price: he is an item, may be traded and sold; both = a booster for a steed or for an item.
EXPS.push({k:'i',n:'Tooth and Fossil',m:'T',r:'Tooth',d:'Very old, very big monsters. Steeds with teeth.'});
XCOPY.i=['xg-centaur','dwarf','elf','xb-gnome','halfling','xg-scale','xa-orc','xb-bard','cleric','xd-ranger','thief','warrior','wizard','mixed','double','loophole','uninvited','uninvited','weighted','weighted','undoring','undoring'];
(function(){const {m,i,o,cu,l,dt,e,s,h}=SET('i');
// ---- curses ----
cu('hexsmall','arms','Sleeves Far Too Long','Things that need two hands do nothing for you. It lasts until you shake it off.',[['pers']],{pers:{no2h:1}});
cu('hexcrisis','cave','Thrown Back a Million Years','Lose your race and your class.',[['race','all'],['cls','all']]);
cu('slobber','tar','Knee-Deep in Tar','Lose the footgear you wear. With none, lose a level.',[['itemOr','footW',1]]);
cu('inferno','volcano','Somebody Woke the Volcano','Everyone loses a level.',[['alllvl']]);
cu('horde','ring2','They Are All around You','-3 the next time you run away.',[['pers']],{pers:{run:-3,once:1}});
cu('ficus','branch2','The Tree Was Not Tall Enough','Lose the item that gives you your biggest bonus.',[['item','best']]);
cu('hexlvl','extinct','Nearly Extinct','Lose a level.',[['lvl',1]]);
// ---- steeds ----
s('leech','longneck','Longneck with a Ladder',4,600,'A steed. -1 to run away.',{run:-1});
s('duckbill','house','Something as Big as a House',5,800,'A steed. -2 to run away.',{run:-2});
s('skygrif','wings','Leathery Wings, Two Seats',2,600,'A steed. +2 to run away.',{run:2});
s('toads','quick','Quick One with Claws',3,600,'A steed. +1 to run away.',{run:1});
s('halberd','spiky','Do Not Sit on the Spikes',3,500,'A steed.');
// ---- hirelings: the first one has a price ----
h('hound','rex','Biter, a Good Boy','A hireling. +2 in every fight. He has a price: trade or sell him like an item.',{b:2,item:1,g:500});
h('nerd','digger','Lady with a Little Brush','A hireling. +1, and +1 to run away.',{b:1,run:1,hs:'f'});
h('halfling','junior2','Her Very Keen Student','A hireling. +1 in every fight.',{b:1});
h('imp','kid','The Student’s Little Brother','A hireling. Win a fight on your turn: 1 extra treasure.',{b:0,tr:1});
h('stepstool','umbrella','Guide with an Umbrella','A hireling. +2 to run away. Please stay together.',{b:0,run:2});
// ---- boosts ----
e('hatmuncher','eater','Eats Heroes Only',5,1,'+5 to a monster. If it is beaten, 1 more treasure.');
e('mirrors','unknown','New to Science',5,2,'+5 to a monster. If it is beaten, 2 more treasures.');
e('pyramid','walnut','with a Very Small Brain',-5,0,'-5 to a monster (never below level 1). Same treasure.');
e('antler','horns2','with Horns, Obviously',3,1,'+3 to a monster. If it is beaten, 1 more treasure.');
e('poser','leather','with Borrowed Wings',5,1,'+5 to a monster, and -2 to run away from it. 1 more treasure.',{runm:-2});
e('halberd','tail','with a Spiked Tail',10,2,'+10 to a monster. If it is beaten, 2 more treasures.');
// ---- monsters ----
m('barfabunny','plush','The One from the Toy Box',1,1,'+1 to run away. It is stuffed.','You take it home. It hugs you all night. Lose a level.',[['lvl',1]],{runm:1});
m('balloons','inflate','The One You Pump Up',1,1,'','It lands on you, slowly: discard a random card from your hand.',[['hand',1]]);
m('mites','tiny2','The Smallest Tyrant',1,1,'+3 against anyone of level 7 or more. It likes a challenge.','It bites your ankle: lose the footgear you wear.',[['item','footW']],{vs:[{lvl:7,b:3}]});
m('imp','babies','Eggs That Just Opened',2,1,'-1 to run away. So many of them.','They think you are their mother: discard 2 random cards.',[['hand',2]],{runm:-1});
m('rooster','worm2','Bird That Was There First',2,1,'+3 against Bards. It sings first, too.','It got the worm, and your hat: lose the headgear you wear.',[['item','headW']],{vs:[{cls:'bard',b:3}]});
m('rattle','docile','The Sleepy Skeleton',2,1,'Undead.','It leans on you: lose a level.',[['lvl',1]],{undead:true});
m('hexsock','mammal','A Furry Thing Ahead of Its Time',3,1,'-2 if a Ranger fights.','It evolves at your expense: lose a small item of your choice.',[['pick','small']],{vs:[{cls:'ranger',b:-2}]});
m('pergola','vine','The Biting Vine',4,2,'-3 if you bring fire or flame.','It keeps what it holds: lose a weapon you hold. With none, lose a level.',[['weapOr',1]],{vs:[{tag:'fire',b:-3}]});
m('sirens','choir','The Low Choir',4,2,'Weapons give you no bonus in this fight.','You hum it for weeks: lose a level.',[['lvl',1]],{sp:'noweap'});
m('sandwich','cellar','The Wine Critic',5,2,'+3 against Dwarves. He prefers grapes to beer.','He drinks your cellar: discard 2 cards of your choice.',[['handpick',2]],{vs:[{race:'dwarf',b:3}]});
m('slobber','behind','The Wrong End of Something Big',6,2,'','It did not even see you: lose the armor you wear.',[['item','armorW']]);
m('duckbill','bill','The Honking Duckface',6,2,'+3 against Elves.','Honk: lose your headgear and a level.',[['item','headW'],['lvl',1]],{vs:[{race:'elf',b:3}]});
m('twins','typo2','The Misprint',7,2,'It copies your gear: fight with your level alone.','You are corrected: lose a level and a random card.',[['lvl',1],['hand',1]],{sp:'lvlonly'});
m('furious','rapper','The Fast Talker',8,2,'-3 if a Bard fights. He knows when he is beaten.','You have no comeback: lose 2 levels.',[['lvl',2]],{vs:[{cls:'bard',b:-3}]});
m('gnawers','hostile','The Skeleton Nobody Woke Gently',8,2,'Undead. +3 against Clerics.','Bone by bone: lose 2 levels.',[['lvl',2]],{undead:true,vs:[{cls:'cleric',b:3}]});
m('hexrust','watt','The Armored Battery',9,2,'+3 against anyone wearing a Big item. It likes metal.','A short, sharp shock: lose the armor you wear and a level.',[['item','armorW'],['lvl',1]],{vs:[{big:1,b:3}]});
m('hatmuncher','hair2','The Woolly Eater',10,3,'+4 against Halflings.','It eats the hat, then the rest: lose your headgear and 2 levels.',[['item','headW'],['lvl',2]],{vs:[{race:'halfling',b:4}]});
m('halberd','spine','More Spikes than Animal',10,3,'+3 against anyone on a steed. No room for two.','You sat down: lose 2 levels.',[['lvl',2]],{vs:[{steed:1,b:3}]});
m('poser','curl','The One with the Quiff',12,3,'+4 against Warriors.','He leaves the building, with your things: lose 800 gold worth of items, or all of them.',[['gold',800]],{vs:[{cls:'warrior',b:4}]});
m('l3','roar','It Only Knows One Word',12,3,'+4 if you have no helper.','The word is NO. Lose 2 levels.',[['lvl',2]],{vs:[{alone:1,b:4}]});
m('skygrif','aunt3','Aunt with a Very Long Beak',14,4,'Won’t chase anyone of level 3 or lower.','She takes you out for lunch. You are lunch. Lose 3 levels.',[['lvl',3]],{nop:3});
m('boulder','horn2','The Charging Hill',14,4,'+4 against Wizards. He runs right through the spell.','Flat: lose the armor you wear and 2 levels.',[['item','armorW'],['lvl',2]],{vs:[{cls:'wizard',b:4}]});
m('lizards','joke2','The Rail through the Swamp',16,4,'Won’t chase anyone of level 3 or lower.','Hammered. You, not it. Dead.',[['death']],{lv:2,nop:3});
m('pharaoh','necro','The Late Lizard King',16,4,'Undead. Won’t chase anyone of level 3 or lower.','He collects heads of state, and others. Dead.',[['death']],{undead:true,lv:2,nop:3});
m('wyrm','mean','Meaner Than It Looks',18,5,'Won’t chase anyone of level 4 or lower.','It looks very mean. Dead.',[['death']],{lv:2,nop:4});
m('primordial','king','The King, with Tiny Arms',20,5,'Won’t chase anyone of level 5 or lower. -4 if you bring fire or flame.','He cannot clap. He can bite. Dead.',[['death']],{lv:2,nop:5,vs:[{tag:'fire',b:-4}]});
// ---- treasures ----
i('hexgoose','sweet','…with a Big Bow','-',2,400,'For the steed you ride. It stays on that steed for good.',{req:'steed',gear:1});
i('kneecaps','pink','…Painted Rose, with Nails','-',3,500,'A booster: fix it to your steed or to one item with a bonus. It stays there for good.',{att:'any',both:1});
i('longbow','spinebow','Bow Made of Somebody’s Back','2h',4,600,'Not for Dwarves.',{req:'!dwarf'});
i('bucket','bitey','Jaws, Worn as a Hat','head',3,600,'Not for Clerics.',{req:'!cleric'});
i('jerkin','camo','Leaf Armor, Very Subtle','armor',2,400,'+1 to run away.',{run:1});
i('cloak','costume2','Suit with a Zip down the Back','armor',3,600,'Not for Gnomes.',{req:'!gnome'});
i('shiv','tooth','Tooth on a Handle','1h',2,300,'+4 instead for Thieves.',{tb:{k:'thief',b:4}});
i('pole','stilts','Stilts of Old Bone','foot',2,500,'+1 to run away. A pole.',{run:1,tags:['pole']});
i('zaphat','bighead','Helmet for a Much Bigger Head','head',4,700,'',{big:true});
i('swash','dome','Helmet for Running into Walls','head',2,400,'+4 instead for Warriors.',{tb:{k:'warrior',b:4}});
i('fishing','pail','The Digger’s Bucket','1h',1,300,'Win a fight on your turn: 1 extra treasure.',{trw:1});
i('mace','skullmace','Skull on a Stick','1h',3,500,'Clerics only.',{req:'cleric'});
i('stubby','plates','Armor with Plates down the Back','armor',4,700,'Not for Wizards.',{req:'!wizard',big:true});
i('stompy','bigfeet','Extremely Large Feet','foot',3,600,'-1 to run away.',{run:-1});
i('boulderitem','stone2','Bone That Turned to Stone','1h',3,400,'',{big:true});
i('cudgel','tailclub','Somebody’s Tail','2h',4,600,'+6 instead for Orcs.',{tb:{k:'orc',b:6}});
i('dame','talons','Claws for Every Occasion','1h',3,500,'Not for Bards.',{req:'!bard'});
i('grater','four','The Four-Spiked Thing','2h',5,800,'-1 to run away.',{big:true,run:-1});
i('nerd','bookdino','Picture Book That Moves','1h',2,400,'+4 instead for Wizards.',{tb:{k:'wizard',b:4}});
i('antler','threehorn','Hat with Too Many Points','head',3,500,'Rangers only.',{req:'ranger'});
o('slurper','stones','Old Stones, Do Not Ask',2,100,'+2 to either side in any fight.');
o('courage','colada','Drink with a Tiny Umbrella',3,200,'+3 to either side in any fight.');
o('hexhen','eggs','Eggs of Uncertain Age',2,200,'+2 to either side in any fight.');
o('blazing','boom','Stick That Goes Boom',5,500,'+5 to either side in any fight.');
o('snackstick','wishbone','Wish for Two Strong Hands',0,500,'In your fight: win it and draw 2 extra treasures.',{sp:'loot2'});
o('hotsauce','dire','A Much Older Fire',4,300,'+4 to either side in any fight.',{tags:['fire']});
o('gooey','juice','Turns-to-Stone Juice',0,400,'Halve the level of one monster in the fight, rounded up.',{sp:'shrink'});
o('sandwich','skewer','Wing on a Skewer',3,200,'+3 to either side in any fight.');
o('weighted','die3','The Die That Rolled Before',0,300,'When you are losing: +3 to run away in this fight.',{sp:'legs'});
o('lantern','lens','The Making-Smaller Glass',0,400,'Halve the level of one monster in the fight, rounded up.',{sp:'shrink'});
dt('favor','amber','Very Old Honey','On your turn, draw 2 door cards.',[['drawd',2]]);
dt('flipflops','backwards','Shoes with the Heel in Front','On your turn, pick a rival and take a random card from their hand.',[['rival','card']]);
dt('hexbig','prints','Very Large Footprints','On your turn, draw a door card and a treasure.',[['drawd',1],['drawt',1]]);
i('tapsword','climb','Claws for Leaving Quickly','-',1,400,'+2 to run away.',{run:2});
dt('tiny','plastic','Bag of Rubber Monsters','On your turn: throw away one of your items, draw 2 treasures.',[['payitem'],['drawt',2]],{need:'item'});
l('l3','species','Name a Beetle after Yourself');l('l8','comet','Duck When the Comet Comes');l('hexid','evolve','Grow a Thumb');l('sousaphone','graa','Growl at the Mirror');l('l1','rock','Wait for the Ice to Melt');l('title','box2','Read the Title out Loud');
})();
Object.assign(SHORTY,{'xi-arms':'Two-handed things do nothing. Lasts.','xi-tar':'Lose your footgear. With none, lose a level.','xi-branch2':'Lose the item with your biggest bonus.','xi-rex':'A hireling. +2. You may trade or sell him.','xi-kid':'A hireling. Win on your turn: +1 treasure.','xi-umbrella':'A hireling. +2 to run away.','xi-eater':'+5 to a monster, and 1 more treasure.','xi-unknown':'+5 to a monster, and 2 more treasures.','xi-walnut':'-5 to a monster. Same treasure.','xi-horns2':'+3 to a monster, and 1 more treasure.','xi-leather':'+5 to a monster, -2 to run. 1 more treasure.','xi-tail':'+10 to a monster, and 2 more treasures.',
'xi-tiny2':'+3 against level 7 and up.','xi-worm2':'+3 against Bards.','xi-cellar':'+3 against Dwarves.','xi-typo2':'Fight with your level alone.','xi-rapper':'-3 if a Bard fights.','xi-watt':'+3 against Big items.','xi-spine':'+3 against anyone on a steed.','xi-aunt3':'Leaves level 3 or lower alone.','xi-horn2':'+4 against Wizards.','xi-joke2':'Leaves level 3 or lower alone.','xi-necro':'Undead. Leaves level 3 or lower alone.','xi-mean':'Leaves level 4 or lower alone.','xi-king':'Leaves level 5 or lower alone. Hates fire.','xi-choir':'Weapons give no bonus here.','xi-babies':'-1 to run away.',
'xi-sweet':'For one steed.','xi-pink':'For one steed or one item.','xi-pail':'Win on your turn: 1 extra treasure.','xi-wishbone':'Win this fight: 2 extra treasures.','xi-juice':'Halve the level of one monster.','xi-lens':'Halve the level of one monster.','xi-die3':'Losing? +3 to run in this fight.','xi-backwards':'Take a random card from a rival’s hand.','xi-plastic':'Throw away an item, draw 2 treasures.','xi-prints':'Draw a door card and a treasure.'});
