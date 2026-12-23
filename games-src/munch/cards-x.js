// ---------- the five expansions: cards and dungeons. A game only holds them when their switch is on (DEFEX / G.ex); all off = the 168-card game of cards.js. ----------
// Rules of the new races, classes, steeds, hirelings, dungeons and portals follow the public rule sheets (rules-notes.md, "Expansions").
// pub:2 = level, bonus and effect published; pub:1 = the effect is published, the numbers are ours; no pub = our own design.
// pic = the existing picture a card borrows until its own file art/<k>.webp exists ('m:x' = media/x.webp). See ART-FLOW-EXPANSIONS.md.
EXPS.push(
  {k:'a',n:'Orcs at the Door',m:'O',r:'Orcs',d:'Orcs shrug off curses. More monsters and items.'},
  {k:'b',n:'Songs and Small Folk',m:'S',r:'Small Folk',d:'Gnomes make illusions. Bards charm helpers.'},
  {k:'c',n:'Saddle Up',m:'U',r:'Saddle Up',d:'Steeds to ride, hirelings to hire.'},
  {k:'d',n:'Wild Things',m:'W',r:'Wild Things',d:'Rangers tame monsters and ride them.'},
  {k:'e',n:'Shifting Cellars',m:'C',r:'Cellars',d:'One dungeon card changes a rule for all.'});
Object.assign(TRAITNAME,{orc:'Orc',gnome:'Gnome',bard:'Bard',ranger:'Ranger'});
// copies of base cards each expansion adds (published card lists). [key, expansion that must also be on]
const XCOPY={
 a:['elf','dwarf','halfling','warrior','wizard','thief','cleric','mixed','double','loophole','uninvited','uninvited','weighted','weighted','undoring'],
 b:['elf','dwarf','halfling','warrior','wizard','thief','cleric','mixed','double','loophole','uninvited','uninvited','weighted','undoring',['xa-orc','a']],
 c:['elf','dwarf','halfling','warrior','wizard','thief','cleric','mixed','double','loophole','uninvited','uninvited','weighted','undoring','l7',['xa-orc','a'],['xb-gnome','b'],['xb-bard','b']],
 d:['elf','dwarf','halfling','mixed','double','loophole','uninvited','uninvited','weighted','undoring','undoring',['xa-orc','a'],['xb-gnome','b']],e:[]};
(function(){
let X='';const reg=c=>{c.k='x'+X+'-'+c.ref;c.ref='dk-'+c.k;c.x3=X;c.cp=c.cp||1;if(c.t==='monster'&&c.lv==null)c.lv=1;if(c.t==='oneshot'&&c.b&&!c.sp)c.cb=1;
  if(c.steed&&c.b)c.asMon={k:c.k,n:c.n,t:'monster',d:'door',lvl:c.b*2,tr:1,lv:1,x:'A wild steed.',badt:'Lose a level.',bad:[['lvl',1]]};
  if(DEF[c.k])throw new Error('duplicate key '+c.k);CARDS.push(c);DEF[c.k]=c};
const m=(pic,...a)=>{const c=M(...a);c.pic=pic;reg(c)},i=(pic,...a)=>{const c=I(...a);c.pic=pic;reg(c)},o=(pic,...a)=>{const c=O(...a);c.pic=pic;reg(c)},cu=(pic,...a)=>{const c=C(...a);c.pic=pic;reg(c)},l=(pic,...a)=>{const c=L(...a);c.pic=pic;reg(c)};
const s=(pic,ref,n,b,g,x,z)=>reg(Object.assign({ref,pic,d:'door',t:'item',steed:1,slot:'steed',hands:0,big:true,n,b,g,x},z||{}));
const h=(pic,ref,n,x,z)=>reg(Object.assign({ref,pic,d:'door',t:'special',sp:'hire',n,x},z||{}));
const enh=(pic,ref,n,b,trb,x)=>reg({ref,pic,d:'door',t:'enh',n,b,trb,x:x||(b>0?`+${b} to a monster. If it is beaten, ${trb} more treasure${trb>1?'s':''}.`:`${b} to a monster (never below level 1). If it is beaten, 1 less treasure (never below 1).`)});
const UP=z=>Object.assign({},z);

X='a';// ---- Orcs at the Door ----
reg({ref:'orc',pic:'m:camp-grub',pub:2,d:'door',t:'race',race:'orc',n:'Orc',cp:4,x:'Hit by a curse? You may lose a level instead (not at level 1). Beat a monster alone by more than 10: one extra level.'});
m('horde','parade','Goblin Parade',4,2,'+4 against Orcs. They want you to join.','They march off with your boots. Then lose a small item of your choice.',[['item','footW'],['pick','small']],{vs:[{race:'orc',b:4}]});
m('hexrace','oak','Gnarled Family Oak',8,2,'-4 if you bring fire or flame.','It adopts you. Lose your race and a level.',[['race','all'],['lvl',1]],{vs:[{tag:'fire',b:-4}]});
m('primordial','idol','Lava-Faced Idol',16,4,'Won’t chase anyone of level 3 or lower.','You step into the lava. Dead.',[['death']],{lv:2,nop:3});
m('furious','fireball','Cranky Fireball',6,2,'+3 against Wizards.','It burns your cards: discard your whole hand.',[['hand','all']],{vs:[{cls:'wizard',b:3}]});
m('hexbig','chest','Chest with Hands',10,4,'Lots of treasure, and it knows it.','It keeps the item that gives you your biggest bonus.',[['item','best']]);
m('hexmirror','mirror','Grinning Mirror',8,2,'It copies your gear: fight with your level alone.','Bad luck: lose 2 levels.',[['lvl',2]],{sp:'lvlonly'});
m('hexlvl','cat','Cat under the Ladder',2,1,'-1 to run away.','Lose a level.',[['lvl',1]],{runm:-1});
m('plusone','brothers','The Shaggy Brothers',12,3,'+3 against Elves.','A hug from both sides: lose 3 levels.',[['lvl',3]],{vs:[{race:'elf',b:3}]});
m('l3','referee','Goblin Referee',4,1,'+4 against Thieves.','Penalty! Discard 2 random cards from your hand.',[['hand',2]],{vs:[{cls:'thief',b:4}]});
m('cloak','cloak','The Walking Cloak',12,3,'Undead. +3 against Dwarves.','It wraps you up: lose your armor and 2 levels.',[['item','armorW'],['lvl',2]],{undead:true,vs:[{race:'dwarf',b:3}]});
m('l2','boot','The Big Boot',14,4,'Won’t chase anyone of level 2 or lower.','Stomped flat: lose your headgear and 2 levels.',[['item','headW'],['lvl',2]],{nop:2});
m('balloons','balloon','Suspicious Balloons',1,1,'+1 to run away.','Pop! Lose a level.',[['lvl',1]],{runm:1});
enh('moonsilver','silver','Silver-Plated',5,1);enh('sandwich','fed','Full of Sandwich',5,1);enh('snooze','sleepy','In a Nightcap',-5,-1);
cu('pile','gifts','Open Treasure Chest','Each rival takes one of your treasure cards, in play or in hand.',[['hippo']],{pub:1});
cu('loophole','rules','New House Rules','Everyone loses a level.',[['alllvl']],{pub:2});
cu('garlic','stink','Garlic Cloud','Nobody will help you in your next fight.',[['pers']],{pub:2,pers:{nohelp:1,once:1}});
cu('tiny','boots','Tiny Boot Trouble','Your feet swell. Footgear does nothing for you. It lasts until you shake it off.',[['pers']],{pers:{noslot:'foot'}});
i('halberd','cutlery','Cutlery on a Pole','2h',4,600,'Orcs only. A pole.',{req:'orc',tags:['pole']});
i('cudgel','club','Bearded Club','1h',3,400,'Orcs only.',{req:'orc'});
i('stompy','spikes','Iron-Toed Boots','foot',3,600,'Not for Elves.',{req:'!elf'});
i('headband','wrap','Skull Headwrap','head',3,600,'Warriors only.',{req:'warrior'});
i('boulderitem','siege','Throwing Boulder','2h',4,600,'-1 to run away.',{big:true,run:-1,pub:2});
i('antler','twigs','Twiggy Helmet','head',1,400,'Curses that rivals play don’t affect you.',{sp:'tinfoil',pub:1});
i('wildfire','branch','Burning Branch','1h',2,400,'Fire and flame.',{tags:['fire']});
i('wallshield','door','Barrel Door Shield','1h',3,400,'',{big:true});
i('jerkin','vest','Patchwork Vest','armor',2,400,'');
o('notmine','ghost','Ghost in a Bottle',0,300,'The fighters must run away at once, even when they are winning.',{sp:'coward',pub:2});
o('sour','green','Fizzy Green Bottle',3,200,'+3 to either side in any fight.');
o('cizzy','swirl','Bottle of Purple Bubbles',2,100,'+2 to either side in any fight.');
l('l1','gold','Shower of Gold');l('l6','crown','Crowned Bottle');

X='b';// ---- Songs and Small Folk ----
reg({ref:'gnome',pic:'m:camp-hobb',pub:2,d:'door',t:'race',race:'gnome',n:'Gnome',cp:5,x:'Fighting alone, play one monster from your hand as an illusion: add its level. +1 for each item starting with G or N. Monsters take you for a Halfling. Noses never catch you.'});
reg({ref:'bard',pic:'m:camp-bodkin',pub:2,d:'door',t:'class',cls:'bard',n:'Bard',cp:5,x:'Enthrall: discard a card, pick a rival, both roll. Roll higher and they help for free (not for the last level). Win on your turn: draw 1 extra treasure, then discard one.'});
m('parrot','parrot','Off-Key Parrot',1,1,'+5 against Bards.','Discard 2 cards of your choice.',[['handpick',2]],{vs:[{cls:'bard',b:5}],pub:2});
m('duckbill','bear','Duck-Billed Bear',14,4,'+5 against Halflings and Dwarves.','It sits on you. Lose a level, unless you wear armor.',[['lvlNoArmor',1]],{vs:[{race:'halfling',b:5},{race:'dwarf',b:5}],pub:2});
m('hexgust','whirl','Whirlwind of Hats',6,2,'+3 against Bards.','Lose the headgear you wear and a level.',[['item','headW'],['lvl',1]],{vs:[{cls:'bard',b:3}]});
m('moonsilver','armor','Empty Silver Armor',12,3,'Undead. +3 against Warriors.','It wants your outfit: lose your armor and 2 levels.',[['item','armorW'],['lvl',2]],{undead:true,vs:[{cls:'warrior',b:3}]});
m('lizards','frogs','The Frog Judges',8,2,'+4 against Thieves.','Guilty! Lose your class, or 2 levels if you have none.',[['clsOr',2]],{vs:[{cls:'thief',b:4}]});
m('boulder','sleeper','Mossy Stone Sleeper',16,4,'Won’t chase anyone of level 4 or lower.','He rolls over in his sleep. Dead.',[['death']],{lv:2,nop:4});
m('barfabunny','bunny','Green-Faced Bunny',3,1,'','You slip: discard your whole hand.',[['hand','all']]);
m('ficus','plant','Potted Grudge',4,2,'-3 if you bring fire or flame.','Leaves everywhere: lose your boots and a level.',[['item','footW'],['lvl',1]],{vs:[{tag:'fire',b:-3}]});
m('twin','fencers','The Two Red Fencers',10,3,'+3 against Gnomes.','Lose the item that gives you your biggest bonus.',[['item','best']],{vs:[{race:'gnome',b:3}]});
m('sirens','trio','The Rock Trio',8,2,'-4 if a Bard fights.','You sing along: lose 2 levels.',[['lvl',2]],{vs:[{cls:'bard',b:-4}]});
m('dread','eyes','Hood Full of Eyes',18,5,'Won’t chase anyone of level 4 or lower.','It blinks. Dead.',[['death']],{lv:2,nop:4});
m('pyramid','slime','Slime with a Sword in It',6,2,'+1 to run away.','Lose a small item of your choice.',[['pick','small']],{runm:1});
m('slurper','laundry','Laundry Monster',2,1,'','Lose the footgear you wear.',[['item','footW']]);
enh('sousaphone','loud','Very Loud',5,1);enh('pile','rich','Sitting on Gold',5,2);
cu('hexid','amnesia','Forgot Everything','Lose your race and your class.',[['race','all'],['cls','all']]);
cu('kneecaps','knees','Rusty Knee Spikes','Lose everything you wear below the waist, or a level if that is nothing.',[['belowOr',1]]);
cu('porter','backpack','Overstuffed Backpack','Roll a die. Discard that many random cards from your hand.',[['handroll']],{pub:1});
cu('l8','scroll','Somebody’s Leftovers','The Mishap of the top monster in the door discards happens to you.',[['topbad']],{pub:2});
i('grater','gilded','Gilded Grater','1h',2,400,'');
i('longbow','night','Nice Ribboned Bow','2h',3,500,'');
i('rapier','needle','Needle Rapier','1h',3,400,'Gnomes only.',{req:'gnome'});
i('blazing','glow','Glowing Breastplate','armor',3,600,'Not for Elves. Fire and flame.',{req:'!elf',tags:['fire']});
i('sneakers','nimble','Nimble Winged Shoes','foot',1,500,'+1 to run away.',{run:1});
i('sousaphone','horn','Golden Sousaphone','2h',3,600,'Bards only.',{req:'bard'});
i('tapsword','sword','Singing Sword','1h',3,500,'Bards only.',{req:'bard'});
i('zaphat','hat','Crooked Pointy Hat','head',2,400,'Not for Warriors.',{req:'!warrior'});
i('shiv','spring','Springy Shiv','1h',1,400,'You may backstab like a Thief. A Thief backstabs for -3.',{sp:'stab',pub:1});
i('leggings','tights','Striped Tights','-',2,400,'',{tags:['below'],art:'legs'});
o('snooze','apathy','Nightcap Bottle',0,200,'The helper leaves the fight. Someone else may be asked.',{sp:'apathy',pub:2});
o('snackstick','bait','Sausage Bait',0,200,'In any fight, all the monsters leave. No treasure.',{sp:'flee',pub:2});
o('water','spring2','Leafy Spring Bottle',2,100,'+2 to either side in any fight.');
o('frosty','ice','Bottled Blizzard',4,300,'+4 to either side in any fight.');
l('l9','shout','Shout Louder');l('l4','count','Creative Counting');

X='c';// ---- Saddle Up ----
s('wyrm','wyrm','Saddled Green Wyrm',5,1000,'A steed.',{pub:2});
s('rooster','rooster','Racing Rooster',1,400,'A steed. You always get away from a monster that can be escaped.',{sp:'autorun',pub:2});
s('boulder','stone','Slow Stone Steed',4,600,'A steed. -1 to run away.',{run:-1,pub:1});
s('pony','pony','Pink-Maned Pony',2,400,'A steed.');
s('skygrif','grif','Golden Skygrif',3,700,'A steed. +1 to run away.',{run:1});
s('hound','puppy','Enormous Puppy',2,300,'A steed.');
s('hellmouse','mouse','Red-Eyed Riding Mouse',1,200,'A steed.');
s('toads','toad','Jumping Toad',1,400,'A steed. +2 to run away.',{run:2});
s('hexgoose','goose','Battle Goose',3,500,'A steed.');
h('wallshield','squire','Squire behind a Shield','A hireling. +1, and carries one extra Big item.',{b:1,bigx:1});
h('favor','monk','Cheerful Monk','A hireling. +1, or +3 against undead.',{b:1,vu:2});
h('dwarf','carrier','Dwarf with a Backpack','A hireling. Carries two extra Big items.',{b:0,bigx:2,hr:'dwarf'});
h('amazon','guard','Shield-Maid for Hire','A hireling. +2 in every fight.',{b:2,hs:'f'});
h('nerd','prof','Goblin Professor','A hireling. +1, and +1 to run away.',{b:1,run:1});
h('twin','fencer','Red-Coated Fencer','A hireling. +2 in every fight.',{b:2});
h('heist','burglar','Masked Helper','A hireling. Win a fight on your turn: 1 extra treasure.',{b:0,tr:1});
h('porter','budget','Budget Goblin','A hireling. Carries nothing, but takes the fall for you.',{b:0,never:1,pub:2});
m('hexrust','knight','Rusty Whirling Knight',8,2,'Undead. +3 against Warriors.','Your armor rusts away. Lose it and a level.',[['item','armorW'],['lvl',1]],{undead:true,vs:[{cls:'warrior',b:3}]});
m('hexhen','hen','Man under a Hen',2,1,'','Pecked: lose a level.',[['lvl',1]]);
m('hexsmall','sack','Goblin Sack-Thief',4,2,'+3 against Dwarves.','Lose a small item of your choice.',[['pick','small']],{vs:[{race:'dwarf',b:3}]});
m('cudgel','stump','Walking Stump',6,2,'-3 if you bring fire or flame.','Splinters: lose your boots and a level.',[['item','footW'],['lvl',1]],{vs:[{tag:'fire',b:-3}]});
m('gargantuan','shadow','Shadow of a Giant',18,5,'Won’t chase anyone of level 4 or lower.','It turns out the giant is real. Dead.',[['death']],{lv:2,nop:4});
m('tentacles','pond','Pond Full of Arms',12,3,'+3 against anyone on a steed.','It drags off your steed. With none, lose 2 levels.',[['steedOr',2]],{vs:[{steed:1,b:3}]});
m('slobber','frog','Drooling Frog Thing',10,3,'','Your hireling runs away screaming. With none, lose 2 levels.',[['hireOr',2]]);
m('gnawers','bones','Bone Collectors',10,3,'Undead.','They collect the item with your biggest bonus.',[['item','best']],{undead:true});
m('weighted','die','Winking Die',1,1,'','Discard a random card from your hand.',[['hand',1]]);
m('pitchman','salesman','Plaid Zombie Salesman',14,4,'Undead. Won’t chase anyone of level 3 or lower.','He sells you a bridge. Lose 600 gold worth of items, or all of them.',[['gold',600]],{undead:true,nop:3});
enh('stubby','plated','In Dwarven Armor',5,1);enh('pergola','toothy','All Teeth',5,1);
cu('hextax','payroll','Goblin Payroll','Your hireling quits. With none, lose a level.',[['hireOr',1]]);
cu('hexsock','bolt','Bolting Goblin','He spooks your steed and it runs off. With none, lose a level.',[['steedOr',1]]);
cu('paste','glue','Glue Underfoot','-2 the next time you run away.',[['pers']],{pers:{run:-2,once:1},pub:1});
i('sneakers','hooves','Winged Horseshoes','-',2,300,'For the steed you ride. It stays on that steed for good. +1 to run away.',{req:'steed',run:1,gear:1,pub:1});
i('hotsauce','pepper','Pepper for Your Steed','-',3,400,'For the steed you ride. It stays on that steed for good. Fire and flame.',{req:'steed',tags:['fire'],gear:1,pub:1});
i('stepstool','steps','Mounting Steps','-',2,300,'For the steed you ride. It stays on that steed for good.',{req:'steed',gear:1});
i('pole','lance','Bent Lance','2h',3,400,'A pole.',{tags:['pole']});
i('rascal','cutlass','Curvy Cutlass','1h',3,500,'Not for Clerics.',{req:'!cleric'});
i('gooey','mail','Slimed Chainmail','armor',2,300,'');
i('stompy','riding','Spiked Riding Boots','foot',2,400,'');
o('courage','lion','Lion Bottle',3,200,'+3 to either side in any fight.');
o('dart','arrow','Lightning Arrow',4,300,'+4 to either side in any fight.');
reg({ref:'offer',pic:'l7',d:'tr',t:'special',sp:'poach',n:'A Better Offer',x:'Take a rival’s hireling. Your old one leaves.',pub:1});
l('l5','print','Read the Small Print');l('uninvited','party','Throw a Party');

X='d';// ---- Wild Things ----
reg({ref:'ranger',pic:'elf',pub:2,d:'door',t:'class',cls:'ranger',n:'Ranger',cp:6,x:'Tame: instead of fighting a monster, discard as many cards as it has treasures, and your old steed. It becomes your steed. Its bonus is its number of treasures.'});
s('slugs','slugs','Slime-Trail Slugs',2,500,'A steed. +1 to run away.',{run:1,cp:2,pub:2});
s('leech','worm','Lovestruck Worm',2,400,'A steed.');
s('duckbill','duck','Duck-Bear with a Saddle',4,700,'A steed.');
s('sniffer','nose','Flying Purple Nose',1,300,'A steed. +2 to run away.',{run:2});
h('hexsock','runner','Fast Goblin Runner','A hireling. +1, and +1 to run away.',{b:1,run:1});
h('wizard','oldwiz','Old Wizard for Hire','A hireling. +1, and holds one item a Wizard may use.',{b:1,carry:'wizard',hc:'wizard'});
m('twins','laugh','The Laughing Twins',16,4,'Undead. -2 against Wizards and Bards. -5 if you bring fire or flame.','Lose your headgear. With none, you die laughing.',[['headOrDie']],{lv:2,undead:true,vs:[{any:['wizard','bard'],b:-2},{tag:'fire',b:-5}],pub:2});
m('hound','mutt','Stick-Crazed Mutt',1,1,'','A slobbery nip: lose a level.',[['lvl',1]]);
m('hexgrab','hands','Too Many Hands',8,2,'+3 against Thieves.','The players beside you each take a random card from your hand.',[['grab']],{vs:[{cls:'thief',b:3}]});
m('bucket','bucket','Haunted Bucket',2,1,'Undead.','It lands on your head: lose your headgear, or a level with none.',[['itemOr','headW',1]],{undead:true});
m('fizz','skull','Skull in Green Smoke',6,2,'Undead. +3 against Clerics.','You breathe it in: lose 2 levels.',[['lvl',2]],{undead:true,vs:[{cls:'cleric',b:3}]});
m('imp','devil','Crutch Devil',4,1,'+1 to run away.','Whacked: lose a level.',[['lvl',1]],{runm:1});
m('inferno','fireking','Ram-Horned Fire King',20,5,'Won’t chase anyone of level 5 or lower.','Well done. And dead.',[['death']],{lv:2,nop:5});
m('rattle','dancer','Dancing Bones',4,2,'Undead.','You lose the dance and a level.',[['lvl',1]],{undead:true});
m('hatmuncher','hay','Walking Haystack',10,3,'-4 if you bring fire or flame.','Lose your headgear and a level.',[['item','headW'],['lvl',1]],{vs:[{tag:'fire',b:-4}]});
m('troll','clerk','Paperwork Troll',12,3,'+3 against Rangers. You have no licence.','Fill in the form: discard your hand, or lose 2 levels.',[['handOr',2]],{vs:[{cls:'ranger',b:3}]});
m('pixie','sprite','Green-Hooded Sprite',3,1,'-1 to run away.','Lose a small item of your choice.',[['pick','small']],{runm:-1});
m('mirrors','smoke','The Purple Smoke Gang',14,4,'Won’t chase anyone of level 2 or lower.','Lose 3 levels.',[['lvl',3]],{nop:2});
enh('gargantuan','puffed','Puffed Up',5,1);enh('genius','clever','Suddenly Clever',5,1);
cu('hexcls','costume','Wrong Costume','Discard a class (your choice if you have two). With no class, lose a level.',[['clsOr1']]);
cu('mites','crabs','Rain of Crabs','Lose the armor you wear.',[['item','armorW']]);
cu('hexcrisis','quest','Endless Quest List','Discard 2 cards of your choice.',[['handpick',2]]);
i('longbow','bow','Ribbon Longbow','2h',4,600,'Rangers only.',{req:'ranger'});
i('elf','cape','Green Forest Cape','-',2,400,'Rangers and Elves only.',{req1:['ranger','elf']});
i('dame','ribbon','Ribbon Sword','1h',2,300,'');
i('swash','pirate','Pirate Door Shield','1h',3,500,'Not for Clerics.',{req:'!cleric'});
i('flipflops','clover','Clover Sandals','foot',1,400,'+1 to run away.',{run:1});
i('moonsilver','moon','Shiny Moon Armor','armor',4,800,'Not for Thieves.',{big:true,req:'!thief'});
i('leggings','stripes','Striped Steed Trousers','-',2,300,'For the steed you ride. It stays on that steed for good.',{req:'steed',gear:1,cp:2,pub:1});
o('vanish','violet','Violet Bottle',3,200,'+3 to either side in any fight.');
o('garlic','breath','Garlic Bottle',2,100,'+2 to either side in any fight.');
o('hugjuice','love','Big Heart Bottle',4,300,'+4 to either side in any fight.');
l('l6','swagger','Pour a Golden Drink');l('l1','rich','Dance in Coins');

X='e';// ---- Shifting Cellars: portals (door cards). The dungeons themselves are a deck of their own, below. ----
const p=(pic,ref,pk,n,x,pub)=>reg(Object.assign({ref,pic,d:'door',t:'special',sp:'portal',pk,n,cp:2,x},pub?{pub}:{}));
p('m:back-door','red','solo','The Red Door','Only you walk into a new dungeon. The others follow at the start of their own turn. Until then: no help, no trade between you.');
p('rod','rubble','cave','Rubble Slide','Pick a rival to lose a level. Then a new dungeon.',2);
p('twin','mirror','loot','The Mirror Door','You draw a treasure. A new dungeon opens beside the old one: both count.');
p('pole','tunnel','low','The Long Tunnel','The lowest-level players go up a level. Then a new dungeon.',1);
p('hexsock','shortcut','pick','Goblin Shortcut','Look at two dungeons and pick the next one.');
p('fishing','sign','stay','Signpost to Nowhere','You walk in a circle. The dungeon stays. Draw a treasure.',1);
p('favor','light','out','Ray of Daylight','You leave the dungeon. No dungeon rule until the next portal.',1);
p('hexgust','wind','doors','Whirlwind Ride','Everyone draws a door card. A new dungeon opens beside the old one: both count.');
})();
// ---- the dungeon deck (18). x = the rule in one sentence; tag = what the table shows where it matters. ----
const DUNS=[
 {k:'barrel',n:'The Barrel Cellar',pic:'m:back-cellar-oak',big:1,tag:'+1 Big item',x:'Everyone may carry one extra Big item.',pub:1},
 {k:'bones',n:'The Hall of Bones',pic:'m:back-crypt-bone',undead:1,tag:'all undead',x:'Every monster is undead: Clerics get +3 a card, any undead may join.',pub:1},
 {k:'brass',n:'The Brass Corridor',pic:'m:back-corridor-brass',guests:1,tag:'monsters may join',x:'Anyone may add a monster from their hand to any fight.',pub:1},
 {k:'vault',n:'The Golden Vault',pic:'m:table-golden-vault',tr:1,tag:'+1 treasure',x:'Every won fight gives 1 extra treasure.',pub:1},
 {k:'slab',n:'The Cold Stone Floor',pic:'m:table-vault-stone',mon:-2,tag:'monsters -2',x:'Every monster is 2 weaker.',pub:1},
 {k:'tavern',n:'The Tavern Table',pic:'m:table-tavern',enter:'treat',tag:'a treasure for everyone',x:'Everyone draws a treasure on the way in. No other rule.',pub:2},
 {k:'pool',n:'The Flooded Cave',pic:'fishing',mon:2,tag:'monsters +2',x:'Every monster is 2 stronger.'},
 {k:'glue',n:'The Glue Corridor',pic:'paste',run:-1,tag:'-1 to run',x:'Everyone has -1 to run away.',pub:1},
 // with the epic rules this one also gives everybody the epic powers [public: one dungeon does]
 {k:'wind',n:'The Windy Passage',pic:'hexgust',run:1,epic:1,get tag(){return ep()?'epic powers, +1 to run':'+1 to run'},get x(){return ep()?'Everyone has the epic powers, at any level, and +1 to run away.':'Everyone has +1 to run away.'}},
 {k:'beetle',n:'The Beetle Floor',pic:'l2',kill:1,tag:'levels only from kills',x:'You only go up levels by killing monsters.',pub:2},
 {k:'mirror',n:'The Mirror Gallery',pic:'hexsex',enter:'sex',leave:'sex',tag:'sexes swapped',x:'Everyone changes sex, and back again on the way out.',pub:1},
 {k:'tree',n:'The Old Family Tree',pic:'hexrace',elf:1,tag:'all are Elves',x:'Everyone is also an Elf: +1 to run, +1 level for helping a kill.',pub:2},
 {k:'chest',n:'The Greedy Chest',pic:'hexbig',enter:'dwarf',stingy:1,tag:'no charity',x:'No charity: extra cards are thrown away. Dwarves go up a level on the way in.',pub:1},
 {k:'smoke',n:'The Purple Smoke Room',pic:'mirrors',curse:1,tag:'curses hit all',x:'A curse on one hero hits every hero.',pub:2},
 {k:'scroll',n:'The Scroll Room',pic:'loophole',free:1,tag:'wear anything',x:'Wear any item: race, class and sex don’t matter.',pub:1},
 {k:'office',n:'The Goblin Office',pic:'hextax',sell:700,tag:'700 gold a level',x:'Selling 700 gold of items buys a level, not 1,000.'},
 {k:'party',n:'The Party Room',pic:'uninvited',helpup:1,tag:'helpers +1 level',x:'Help win a fight and you go up a level too (never the last one).'},
 {k:'spring',n:'The Spring Wall Room',pic:'wall',alone:1,tag:'no helpers',x:'Nobody can help in a fight.'}];
const DUN={};DUNS.forEach(d=>{d.slot='xe-dun-'+d.k;DUN[d.k]=d});
