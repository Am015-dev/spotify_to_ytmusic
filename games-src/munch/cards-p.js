// ---------- the printed content of the expansions: kind, level, treasures, bonus, price, copies and effect of every card are the published ones; names, words and pictures are ours.
// Facts and sources per card: content/x1.json. The cards of our own design leave the box (own:1) and come back with the switch "Our own extras" (DEFEX.own). ----------
// New fields: vs {or, human, day}; po = a potion; wear = clothing or armor; dw = counts as a Dwarf for items and monsters; helm = a Thief can do nothing to you;
// over2 = may be worn over another piece of the same slot; rain = rivals' potions do nothing in your fight; saint = turn undead like a Cleric; what else a card does: P1 below.
(function(){const {m,i,o,cu,l,dt,d,reg}=SET('a');
for(const c of CARDS)if(c.x3==='a'&&c.k!=='xa-orc')c.own=1;
const pub=()=>{for(const c of CARDS)if(c.x3==='a'&&!c.own)c.pub=2};
const bo=(pic,ref,n,b,trb,x,z)=>reg(Object.assign({ref,pic,d:'door',t:'enh',n,b,trb,x},z||{}));
const sx=(deck,pic,ref,p1,n,x,z)=>reg(Object.assign({ref,pic,d:deck,t:'special',sp:'p1',p1,n,x},z||{}));
// ---- monsters: 27 ----
m('hexlvl','p-hats','Cat That Eats Hats',7,2,'+5 against Elves or Humans.','It eats what is on your head. Lose your headgear.',[['item','head','all']],{vs:[{or:[{race:'elf'},{human:1}],b:5}]});
m('horde','p-parade','Goblin Marching Band',7,2,'+5 against Humans.','Lose 3 levels. Throw away potions at once: one level back for each.',[['lvlpot',3]],{vs:[{human:1,b:5}]});
m('hexmirror','p-palm','Helping Hand',5,2,'Undead. Give it a Ring of Undoing and it stays with you: a small item, +3.','It pulls your pants up very high. Lose 2 levels.',[['lvl',2]],{undead:true,sp:'ringpal'});
m('sirens','p-trio','The Moonlit Trio',7,2,'Weapons do nothing here. No bonus from things in your hands.','They giggle at your cards: everyone else takes one card of their choice from your hand.',[['eachtake']],{sp:'noweap'});
m('ficus','p-spore','Potted Mushroom',5,2,'Made Gargantuan, it gets +25 instead of +10.','Lose a level, Elves lose 2. Twice as much if it was Gargantuan.',[['spore']],{sp:'spore'});
m('l3','p-judge','Goblin High Judge',17,4,'+5 against Thieves.','Resisting arrest. Dead, and all your cards are evidence: nobody loots you.',[['deathnl']],{lv:2,vs:[{cls:'thief',b:5}]});
m('parrot','p-ptero','Parrot of Unusual Size',11,3,'+5 against Halflings.','It drops you from very high up. Discard your whole hand or all your small items.',[['handsmall']],{vs:[{race:'halfling',b:5}]});
m('hellmouse','p-rats','Rats with a Cough',5,2,'-1 to run away. They flee from an Orc and leave their treasure.','Lose 2 levels.',[['lvl',2]],{runm:-1,sp:'fear',fear:'orc'});
m('twin','p-clowns','The Two Unfunny Fencers',9,3,'Undead. +5 against Halflings.','You laugh until it hurts. Lose 3 levels.',[['lvl',3]],{undead:true,vs:[{race:'halfling',b:5}]});
m('barfabunny','p-cute','Bunny with Huge Eyes',9,3,'+5 against Orcs.','Scratches and sneezes. Roll a die: discard that many cards from your hand.',[['handroll']],{vs:[{race:'orc',b:5}]});
m('balloons','p-nuts','Balloon with a Grudge',3,1,'Won’t fight a woman, or anyone in Iron Pants.','Your voice goes up. Your level goes down: lose 1.',[['lvl',1]],{sp:'wont'});
m('boulder','p-jabber','The Thing in the Poem',17,4,'+3 against Dwarves, +3 against Wizards. Won’t chase anyone of level 4 or lower.','Choose: down to level 1, or lose all your items.',[['oneorall']],{lv:2,nop:4,vs:[{race:'dwarf',b:3},{cls:'wizard',b:3}]});
m('primordial','p-frost','Lava Idol, Switched Off',15,4,'Very cold. Things with fire or flame count twice against it.','Every thing you have with fire or flame goes out for good.',[['firegone']],{lv:2,sp:'cold'});
m('duckbill','p-teddy','Somebody’s Lost Teddy',5,2,'+5 against Orcs.','Discard your whole hand. Was it more than one card? Then draw 1 treasure while it cackles.',[['teddy']],{vs:[{race:'orc',b:5}]});
m('cloak','p-suit','The Suit without a Lawyer',11,3,'Undead. +5 against Wizards, +5 against Thieves.','You picture it in court. Lose 3 levels.',[['lvl',3]],{undead:true,vs:[{cls:'wizard',b:5},{cls:'thief',b:5}]});
m('dread','p-demon','Hood Full of Tentacles',15,4,'+5 against Clerics. Won’t chase anyone of level 2 or lower.','It catches you. Dead.',[['death']],{lv:2,nop:2,vs:[{cls:'cleric',b:5}]});
m('hexbig','p-pinata','Chest Full of Candy',3,0,'Beat it and every hero draws 1 treasure, face up, in the fight or not.','The next hero in turn picks one of your items in play. It is gone.',[['nextpick']],{sp:'candy'});
m('hexgust','p-lust','Whirlwind Romance',13,3,'Only a helper of the other sex can save you. Without one you have to run.','Lose a level. In your next fight the things in your hands do nothing.',[['lvl',1],['weakhands']],{sp:'chap'});
m('lizards','p-skunk','The Stink Bench',9,3,'Nobody comes near. No help, no backstabs, and no cards from anyone else in this fight.','You smell. Nobody helps you until the clothes and armor you have now are gone. They are worth half.',[['stink']],{sp:'stench'});
m('toads','p-germ','A Mighty Small Germ',3,1,'A Halfling just steps on it: beaten at once.','You sneeze. Discard 2 cards of your choice from your hand.',[['handpick',2]],{sp:'squash',fear:'halfling'});
m('l2','p-turtle','The Slowest Boot',3,1,'+2 to run away.','Beaten by a boot: lose your race. With two races, lose one. A Human loses nothing.',[['race1']],{runm:2});
m('sniffer','p-shade','Shadow of the Sniffer',11,3,'Undead. What works on the Sniffer works on it, but it takes no bribes.','You can’t escape it, nothing helps: lose 3 levels.',[['lvl',3]],{undead:true,sp:'shade'});
m('pyramid','p-snot','Something from a Nose',13,3,'+4 against Elves. Together with the Sniffer or its Shadow, both get +10.','Lose every item that is better for your race or only for your race.',[['fitgone','race']],{sp:'snot',vs:[{race:'elf',b:4}]});
m('plusone','p-santa','The Shaggy Gift Brothers',9,3,'-5 against Elves. They trust Elves.','You are on the naughty list: no treasure cards for you, from anyone, until you kill a monster alone.',[['naughty']],{vs:[{race:'elf',b:-5}]});
m('hexrace','p-homebrew','Oak the Host Made Up',7,2,'+4 against Dwarves, +2 against women, -3 against Wizards, -2 on Saturdays.','Halflings lose 1 level, Elves 2. Men lose 1 more and discard a card. Everyone else discards 2 cards.',[['homebrew']],{vs:[{race:'dwarf',b:4},{sex:'f',b:2},{cls:'wizard',b:-3},{day:6,b:-2}]});
m('pergola','p-long','The Gate Whose Name Goes On and On and Does Not Fit Here',13,3,'+5 against Warriors.','Lose every item that is better for your class or only for your class.',[['fitgone','cls']],{vs:[{cls:'warrior',b:5}]});
m('slurper','p-hydra','The Pipe with Many Heads',15,4,'+5 if nobody helps you. Won’t chase anyone of level 2 or lower.','Roll a die: lose that many levels.',[['lvlroll']],{lv:2,nop:2,vs:[{alone:1,b:5}]});
// ---- monster boosts and what else can happen to a monster ----
bo('lizards','p-family','With the Whole Family',10,2,'+10 to a monster. If it is beaten, 2 more treasures.');
bo('snooze','p-asleep','In a Deep Sleep',-5,-1,'-5 to a monster. If it is beaten, 1 less treasure (never below 1). Not with Furious or In a Good Mood.',{mood:1});
bo('hexmirror','p-risen','Back from the Grave',5,2,'+5 to a monster that is not undead yet. Now it is. If it is beaten, 2 more treasures.',{und:1,live:1});
sx('door','sandwich','p-friendly','friendly','In a Good Mood','Play in a fight. The monsters give their treasure without a fight. Or fight anyway: roll 2 dice after you decide, and each monster gets that much stronger. Not with Furious or In a Deep Sleep.',{mood:1});
sx('door','snooze','p-dead','dead','Already Dead','Play on one monster in a fight. Its treasure is yours without a fight. No level.');
sx('door','slurper','p-broke','broke','Flat Broke','Play on one monster in a fight. It has no treasure at all.');
sx('door','plusone','p-mommy','mommy','Here Comes Mother','Play on a monster of level 5 or lower, or a Tiny one. Its mother comes too: the same monster, 10 levels higher, with 1 more level and 1 more treasure to win.');
// ---- curses: 11 ----
cu('stompy','p-feet','Feet Like Boats','You can’t wear footgear. What you wear on your feet now is gone. It lasts until you shake it off.',[['item','footW'],['pers']],{pers:{noslot:'foot'}});
cu('garlic','p-smell','A Smell of Your Own','Nobody helps you in your next fight. Someone is helping now? They leave. The Sniffer and its Shadow flee and leave their treasure.',[['smell'],['pers']],{pers:{nohelp:1,once:1}});
cu('pharaoh','p-spooked','Scared of the Dead','No help with undead, given or taken. Against undead you have to run, even when you would win. It lasts until you shake it off.',[['spook'],['pers']],{pers:{spook:1}});
cu('double','p-thingy','Cursed Whatsit','One item that helps you gives nothing any more, and you can’t get rid of it. It lasts until the item is gone.',[['pers']],{pers:{fake:1}});CARDS[CARDS.length-1].cp=2;
cu('pile','p-tin','It Was Only Tin','You get no treasure from your next fight. In a fight now? Then from this one.',[['pers']],{pers:{tr:-99,win:1}});
cu('hexbig','p-giving','Season of Giving','Give each rival one of your items in play, one after the other. Nothing left? They draw 2 cards from your hand.',[['giveall']]);
cu('hexbig','p-big','Too Heavy After All','Lose a Big item of your choice.',[['pick','big']]);
cu('hexsock','p-small','Hole in the Backpack','Lose a small item of your choice.',[['pick','small']]);
cu('loophole','p-newrules','The New Rulebook','Everyone loses a level. A Ring of Undoing saves its owner, or everyone.',[['alllvl']]);
cu('tiny','p-hands','Tiny, Tiny Hands','You can’t use anything that needs two hands. It lasts until you shake it off.',[['pers']],{pers:{no2h:1}});
// ---- other doors ----
sx('door','mixed','p-swapdeck','redraw','A Whole New Hand','On your turn: discard as many cards from your hand as you like. Draw the same number, from either deck.');
sx('door','porter','p-map','map','The Folded Map','On your turn: look at the next 3 door cards and put them back in any order. Tell nobody.');
d('hexgrab','p-erase','Never Existed','Play any time on a card in play: a rival’s item or hireling, a monster in the fight, a curse on you. It leaves the game for good.',[['zap']],{any:1,need:'zap'});
// ---- items: 24 ----
i('stubby','p-arms','Coat with Two Extra Arms','-',0,500,'Two extra hands.',{xh:2});
i('grater','p-fork','Fork for Very Big Sausages','1h',3,400,'Halflings only.',{req:'halfling'});
i('mace','p-mallet','Hammer of Blessed Bonking','2h',4,1200,'Turn undead like a Cleric: discard up to 3 cards in a fight with undead, +3 each.',{big:true,saint:1});
i('shiv','p-return','Dagger That Comes Home','-',1,100,'Thieves only. Stolen, cursed away or sold? It is back at the start of your next turn.',{req:'thief',sp:'boom'});
i('l2','p-dragon','Very Small Dragon','-',2,600,'+4 instead for women.',{tb:{k:'f',b:4}});
i('dwarf','p-beard','Beard on a String','-',0,100,'You may use what only Dwarves may use. Monsters take you for a Dwarf.',{big:true,dw:1});
i('boulder','p-pet','Pebble with a Doctorate','-',3,400,'Wizards only.',{req:'wizard'});
i('swash','p-orcsword','A Sword, Technically','1h',4,600,'Orcs only.',{req:'orc'});
i('bucket','p-mirrors','Helmet with Eyes in the Back','head',2,600,'No Thief can backstab you or steal from you.',{helm:1,wear:1});
i('lantern','p-lamp','Hat Lamp','head',2,400,'May be worn over other headgear. Lose the headgear and the lamp goes too.',{over2:1,wear:1});
i('boulderitem','p-roller','Garden Roller of War','1h',4,400,'Dwarves only.',{req:'dwarf',big:true});
i('jerkin','p-rain','Yellow Raincoat','armor',0,100,'Potions of heroes outside the fight do nothing to you. May be worn over armor; it goes when the armor goes.',{over2:1,rain:1,wear:1});
i('kneecaps','p-teeth','Teeth for Special Days','-',1,200,'');
i('stepstool','p-siege','Tower on Wheels','2h',4,700,'Doesn’t count as one of your Big items. You choose before each fight whether you sit in it. In it: -1 to run away.',{big:true,nobig:1,sp:'tower'});
i('headband','p-skull','Hat with a Skull on It','head',2,400,'+4 instead for Orcs.',{tb:{k:'orc',b:4},wear:1});
i('longbow','p-slug','Slug Launcher','2h',5,800,'Orcs only.',{req:'orc'});
i('leggings','p-pants','Iron Pants','-',2,600,'+4 instead for men.',{tb:{k:'m',b:4},wear:1,pants:1});
i('rapier','p-almost','Sword That Beats Almost Everything','1h',4,800,'Nothing against the Tentacled Terror. If you meet it with this in play, you have to run.',{sp:'almost'});
i('antler','p-foil','Hat of Folded Foil','head',0,800,'Curses that rivals play don’t affect you.',{sp:'tinfoil',wear:1});
i('rascal','p-tweezers','Tweezers of Dread','1h',3,400,'Elves only.',{req:'elf'});
i('halberd','p-axe','A Perfectly Normal Axe','1h',5,800,'Warriors only.',{req:'warrior',big:true});
i('favor','p-book','Book of Extra Holiness','-',3,400,'Clerics only.',{req:'cleric',big:true});
i('furious','p-doom','… of Certain Doom','-',2,null,'Fix it to an item with a bonus, for good: +2 more. It goes where the item goes.',{att:'any'});
i('dart','p-caltrops','Bag of Pointy Bits','-',0,200,'You drop some behind you: +1 to run away.',{run:1});
// ---- one-shots ----
o('notmine','p-panic','Bottled Panic',0,300,'The fighters must run away at once, even when they are winning.',{sp:'coward',po:1});
o('cizzy','p-doubt','Bottled Doubt',0,1000,'One monster is gone, no level for it. Its treasure is yours only if you beat the others.',{sp:'p1o',p1:'doubt',po:1});
o('sour','p-up','Bottled Updraft',3,300,'+3 to either side in any fight.',{po:1});
o('water','p-druid','Forest Juice',3,100,'+3 to either side in any fight.',{po:1});
o('snackstick','p-lemming','Lemming Lemonade',3,100,'+3 to either side in any fight.',{po:1});
o('l3','p-lace','Look, Your Shoelace!',3,0,'+3 to either side in any fight.');
o('frosty','p-oil','Slippery Baby Oil',0,300,'You, or you and your helper, get away from this fight. It works even where nothing else does.',{sp:'p1o',p1:'oil'});
o('hexgust','p-itch','Itchy Powder',0,200,'In a fight: one fighter loses a piece of clothing or armor that you name. Not a weapon or shield.',{sp:'p1o',p1:'itch'});
sx('tr','stepstool','p-horse','trojan','Present on Wheels','Play when a rival has won a fight, before they draw treasure. They get none. Add a monster from your hand and they must fight it at once.',{});
sx('tr','pile','p-garage','garage','Everything Must Go','On your turn: discard one of your items. Take 2 items from the discards, each worth no more than it.',{});
// ---- level cards: 7 ----
l('l1','p-l1','Pay for the Snacks');l('l4','p-l2','Bend, Fold and Tear');l('l5','p-l3','Wash the Host’s Car');l('l6','p-l4','Stop Talking about Your Hero');l('l7','p-l5','Hit a Bit Too Hard');
l('l8','p-l6','Swap the Score Sheets','Go up a level. Not if you have the highest level, alone or with others.',{sp:'whine'});
l('l9','p-l7','Think Very Deeply','Go up a level. Discard your whole hand, 3 cards or more, and go up 2.',{sp:'deep'});
pub()})();
