// ---------- the printed content of the expansions: kind, level, treasures, bonus, price, copies and effect of every card are the published ones; names, words and pictures are ours.
// Facts and sources per card: content/x1.json. The cards of our own design left the box (own:1); DEFEX.own brings them back for tests and old saves only. ----------
// New fields: vs {or, human, day}; po = a potion; wear = clothing or armor; dw = counts as a Dwarf for items and monsters; helm = a Thief can do nothing to you;
// over2 = may be worn over another piece of the same slot; rain = rivals' potions do nothing in your fight; saint = turn undead like a Cleric; what else a card does: P1 below.
// bo = a monster boost, sx = a card with its own effect
const PSET=k=>{const S=SET(k),reg=S.reg;return Object.assign(S,{bo:(pic,ref,n,b,trb,x,z)=>reg(Object.assign({ref,pic,d:'door',t:'enh',n,b,trb,x},z||{})),
  sx:(deck,pic,ref,p1,n,x,z)=>reg(Object.assign({ref,pic,d:deck,t:'special',sp:'p1',p1,n,x},z||{}))})};
(function(){const {m,i,o,cu,l,dt,d,reg,bo,sx}=PSET('a');
for(const c of CARDS)if(c.x3==='a'&&c.k!=='xa-orc')c.own=1;
const pub=()=>{for(const c of CARDS)if(c.x3==='a'&&!c.own)c.pub=2};
// ---- monsters: 27 ----
m('hexlvl','p-hats','Cat That Eats Hats',7,2,'+5 against Elves or Humans.','It eats what is on your head. Lose your headgear.',[['item','head','all']],{vs:[{or:[{race:'elf'},{human:1}],b:5}]});
m('horde','p-parade','Goblin Marching Band',7,2,'+5 against Humans.','Lose 3 levels. Throw away potions at once: one level back for each.',[['lvlpot',3]],{vs:[{human:1,b:5}]});
m('hexmirror','p-palm','Helping Hand',5,2,'Undead. Give it a Ring of Undoing and it stays with you: a small item, +3.','It pulls your pants up very high. Lose 2 levels.',[['lvl',2]],{undead:true,sp:'ringpal'});
m('sirens','p-trio','The Moonlit Trio',7,2,'Weapons do nothing here. No bonus from things in your hands.','They giggle at your cards: everyone else takes one card of their choice from your hand.',[['eachtake']],{sp:'noweap'});
m('ficus','p-spore','Potted Mushroom',5,2,'Made Gargantuan, it gets +25 instead of +10.','Lose a level, Elves lose 2. Twice as much if it was Gargantuan.',[['spore']],{sp:'spore'});
m('l3','p-judge','Jumped-Up Goblin Judge',17,4,'+5 against Thieves.','Resisting arrest. Dead, and all your cards are evidence: nobody loots you.',[['deathnl']],{lv:2,vs:[{cls:'thief',b:5}]});
m('parrot','p-ptero','Parrot of Unusual Size',11,3,'+5 against Halflings.','It drops you from very high up. Discard your whole hand or all your small items.',[['handsmall']],{vs:[{race:'halfling',b:5}]});
m('hellmouse','p-rats','Rats with a Cough',5,2,'-1 to run away. They flee from an Orc and leave their treasure.','Lose 2 levels.',[['lvl',2]],{runm:-1,sp:'fear',fear:'orc'});
m('twin','p-clowns','The Two Unfunny Fencers',9,3,'Undead. +5 against Halflings.','You laugh until it hurts. Lose 3 levels.',[['lvl',3]],{undead:true,vs:[{race:'halfling',b:5}]});
m('barfabunny','p-cute','Bunny with Huge Eyes',9,3,'+5 against Orcs.','Scratches and sneezes. Roll a die: discard that many cards from your hand.',[['handroll']],{vs:[{race:'orc',b:5}]});
m('balloons','p-nuts','Balloon with a Grudge',3,1,'Won’t fight a woman, or anyone in Iron Pants.','Your voice goes up. Your level goes down: lose 1.',[['lvl',1]],{sp:'wont'});
m('boulder','p-jabber','Jitterclaw from the Poem',17,4,'+3 against Dwarves, +3 against Wizards. Won’t chase anyone of level 4 or lower.','Choose: down to level 1, or lose all your items.',[['oneorall']],{lv:2,nop:4,vs:[{race:'dwarf',b:3},{cls:'wizard',b:3}]});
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
i('boulderitem','p-roller','Lawn Roller of War','1h',4,400,'Dwarves only.',{req:'dwarf',big:true});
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
// ---------- expansion 2, printed content. Facts and sources per card: content/x2.json ----------
// New fields: plant; hell; soft = worn as socks; knee = worn on the knees; elfy = ears that pass for an Elf's; both = counts as man and woman; couch = lie on it and be a Wizard;
// vj = more against monsters whose name starts with J; vnose = more against the Sniffer and its Shadow; unbig = the host is no Big item any more; rat = more on the Snack on a Stick; hb = strength when it helps a Halfling; toss = needs a Dwarf outside the fight
(function(){const {m,i,o,cu,l,bo,sx}=PSET('b');
for(const c of CARDS)if(c.x3==='b'&&c.k!=='xb-gnome'&&c.k!=='xb-bard')c.own=1;
const os=(pic,ref,p1,n,g,x,z)=>o(pic,ref,n,0,g,x,Object.assign({sp:'p1o',p1},z||{}));
const V=(k,b)=>({[/^(warrior|wizard|thief|cleric|bard)$/.test(k)?'cls':'race']:k,b});
// ---- monsters: 27 ----
m('leech','p-fish','Lovesick Worm',1,1,'It won’t chase you. You always get away.','Nothing happens. The others laugh at you.',[],{sp:'still'});
m('imp','p-stick','Badly Drawn Man',1,1,'+4 against Halflings.','You are neither man nor woman now. When somebody else changes sex, you become the same and it hits you too.',[['nosex']],{vs:[V('halfling',4)]});
m('parrot','p-worm','The Karaoke Bird',1,1,'+5 against Bards.','You ate the worm. Discard 2 cards of your choice from your hand.',[['handpick',2]],{vs:[V('bard',5)]});
m('pharaoh','p-nod','The Nodding Mummy',2,1,'Elves find it cute: they won’t fight it (discard it) and won’t help against it.','Every Orc in play draws a card from your hand.',[['orcdraw']],{sp:'noelf'});
m('barfabunny','p-hare','Only a Rabbit, Honest',2,1,'Say you are ready, then roll a die. On a 6 it is level 15, and your helper can’t leave.','Dead. Even if it was just a rabbit.',[['death']],{sp:'hare'});
m('mites','p-beetle','Lodger with Six Legs',2,1,'+3 against anyone without a class.','Give up one card of your choice, from your hand or the table.',[['handtable',1]],{vs:[{nocls:1,b:3}]});
m('tentacles','p-arms','Lady of Many Arms',20,5,'From hell. +5 against Clerics. +5 more unless you hold two weapons of your own.','Dead, very dead. You also miss your next turn.',[['death'],['skipturn']],{lv:2,hell:1,sp:'arms',vs:[V('cleric',5)]});
m('hellmouse','p-hoard','The Swap Rat',3,1,'You have no items in play? It may give you one: see 2 treasures, keep 1. Or fight it.','A forced swap: discard your most expensive item and draw a treasure, face up.',[['ratswap']],{sp:'swaprat'});
m('poser','p-fop','The Autograph Fencer',3,1,'Every monster boost on him counts double.','He signs your chest. Lose your armor.',[['item','armor','all']],{sp:'dblenh'});
m('dread','p-guilt','The Guilt Trippers',4,2,'+5 against a Double Major, +5 against Mixed Heritage. +10 against both.','Everyone of a lower level than you goes up a level. You lose that many levels.',[['guilt']],{vs:[{dual:'sup',b:5},{dual:'half',b:5}]});
m('slobber','p-gummy','The Chewy Golem',4,2,'It sticks to everything. Only your level counts, no bonuses.','Sugar rush! You must offer to help in every fight, for no treasure, until you lose one.',[['eager']],{sp:'lvlonly'});
m('troll','p-boots','The Big Bad Clerk',5,2,'+5 against Orcs.','Show everyone your hand. Discard all monsters and monster boosts in it.',[['showhand']],{vs:[V('orc',5)]});
m('nerd','p-lord','Lord of the Forum',5,2,'+5 against Elves, Bards and Halflings.','He tells you about his hero. Lose your headgear, so you can cover your ears.',[['item','head','all']],{vs:[{or:[{race:'elf'},{cls:'bard'},{race:'halfling'}],b:5}]});
m('gnawers','p-monkeys','A Crate of Monkeys',6,2,'+2 against Halflings.','They pull your hair. Lose a level and a small item.',[['lvl',1],['pick','small']],{vs:[V('halfling',2)]});
m('horde','p-fuses','Lizards with Short Fuses',7,2,'+3 against Wizards.','Boom. You lose 2 items of your choice. Everyone else loses 1 of theirs.',[['blast']],{vs:[V('wizard',3)]});
m('hatmuncher','p-pig','The Loud Hairball',8,2,'+5 against women. 1 more treasure for each woman who helps to beat it.','Women lose their armor. Men have to drink with it: lose a level.',[['pigbad']],{sp:'pig',vs:[{sex:'f',b:5}]});
m('hexmirror','p-dryad','The Lady in the Mirror',9,3,'A Wizard who faces her loses that class at once.','Discard every item that gives you more than +2.',[['over2b']],{sp:'dryad'});
m('twins','p-gangsters','The Lookalike Mob',10,3,'+3 against Bards.','Lose 2 small items of your choice.',[['pick','small'],['pick','small']],{vs:[V('bard',3)]});
m('inferno','p-dancers','Devil with Two Left Feet',11,3,'-3 against Bards. No sense of rhythm.','They step on your feet. Lose your footgear.',[['item','foot','all']],{vs:[V('bard',-3)]});
m('toads','p-seatrolls','Trolls from the Salt Lake',12,3,'+5 against Elves. +1 to run away for everyone.','Roll a die and lose that many levels.',[['lvlroll']],{runm:1,vs:[V('elf',5)]});
m('pergola','p-tree','The Backwoods Arbor',13,3,'A plant. +5 against Orcs, +5 against Warriors.','Lose your armor and 2 levels. From now on you have -10 against every plant.',[['item','armor','all'],['lvl',2],['plantfear']],{plant:1,vs:[V('orc',5),V('warrior',5)]});
m('duckbill','p-bear','The Bear on Top',14,4,'+5 against Halflings and Dwarves.','It sits on you. Lose a level, unless you wear armor.',[['lvlNoArmor',1]],{vs:[{or:[{race:'halfling'},{race:'dwarf'}],b:5}]});
m('ficus','p-ivy','Three Weeds in One Pot',15,4,'A plant. -4 against Elves.','You can’t stop scratching. Lose your armor and your headgear.',[['item','armor','all'],['item','head','all']],{lv:2,plant:1,vs:[V('elf',-4)]});
m('rooster','p-fowl','The Hen from Hell',16,4,'From hell. +5 against Clerics, +3 against Wizards. A hen on your head? It takes her and leaves 2 treasures.','It takes your headgear. No headgear? Lose 2 levels.',[['itemOr','head',2]],{lv:2,hell:1,sp:'fowl',vs:[V('cleric',5),V('wizard',3)]});
m('rattle','p-lich','The Overdue Dead King',17,4,'+5 against Warriors. Won’t chase anyone of level 2 or lower.','You die and lose a level as well.',[['lvl',1],['death']],{lv:2,nop:2,vs:[V('warrior',5)]});
m('amazon','p-aunt','Aunt Full Plate',18,4,'From hell. +5 against Clerics, +5 against men.','You have been bad. Lose your armor and 3 levels.',[['item','armor','all'],['lvl',3]],{lv:2,hell:1,vs:[V('cleric',5),{sex:'m',b:5}]});
m('hexhen','p-snakes','Bad Hair Day',19,5,'+4 against Elves.','Turned to stone. Dead, and so are all your things: nobody loots you.',[['deathnl']],{lv:2,vs:[V('elf',4)]});
// ---- monster boosts: 5 ----
bo('mace','p-sword','With an Absurdly Large Sword',10,2,'+10 to a monster. If it is beaten, 2 more treasures. You don’t get the sword.');
bo('wildfire','p-hell','…from Down Below',5,1,'+5 to a monster, and 5 more against Clerics. If it is beaten, 1 more treasure.',{hell:1,vs:[V('cleric',5)]});
bo('hexmirror','p-risen','Dead but Not Done',5,2,'+5 to a monster that is not undead yet. Now it is. If it is beaten, 2 more treasures.',{und:1,live:1});
bo('sirens','p-bare','Dressed for the Beach',5,1,'+5 to a monster. If it is beaten, 1 more treasure.');
bo('snooze','p-sad','Deeply Sad',-5,-1,'-5 to a monster. If it is beaten, 1 less treasure (never below 1). Not with Furious.',{mood:2});
// ---- what else can happen to a monster: 3 ----
sx('door','pile','p-filthy','filthy','Stinking Rich','Play on one monster in a fight. Whoever gets its treasure may look at each card and swap it for a new one, once.');
sx('door','title','p-busy','busy','Out for Lunch','Any fight: it is over, no treasure. But whoever gives the monsters a Go Up a Level card draws 2 treasures for each.');
sx('door','loophole','p-typo','typo','A Slip of the Pen','Play on one monster in a fight. It is level 1. Its powers and its treasure stay the same.');
// ---- curses: 8 ----
cu('l8','p-wake','Not Dead Enough','The top monster of the discards gets up as an undead and attacks you. Is there a fight? It joins the monsters.',[['raise']]);
cu('hexrotten','p-ale','Dwarven Home Brew','-4 in your fight, now or the next one. A Dwarf gets +4 instead.',[['pers']],{pers:{ale:1,once:1}});
cu('hexgrab','p-dying','A Dead Hand’s Greeting','The Mishap of the top monster of the discards happens to you. You can’t run from it.',[['topbad']]);
cu('kneecaps','p-knees','Knees Go Pop','Lose a level. Do you wear something on your knees? Lose that and 2 levels.',[['knees']]);
cu('porter','p-pack','The Backpack Is Hungry','At the end of each of your turns, roll: it eats that many random cards from your hand. On a 6 it eats itself instead and the curse is over.',[['pers']],{pers:{pack:1}});
cu('hexid','p-amnesia','Bump on the Head','You forget your race and class. You are a Human without a class until you beat a monster or help to beat one.',[['pers']],{pers:{amn:1}});
cu('hextax','p-tourist','Guided Tours Only','You can’t look for trouble. It lasts until you help somebody win a fight.',[['pers']],{pers:{notrouble:1}});
cu('hexbig','p-chest','You Trip over Your Own Chest','Everyone but you draws a treasure, starting on your right.',[['tripped']]);
// ---- items: 18 ----
i('sousaphone','p-bells','Bells of Doom','1h',3,400,'Bards only.',{req:'bard'});
i('swash','p-snicker','Snicker-Snack Sword','1h',3,400,'+10 more against any monster whose name starts with a J. Don’t ask why.',{vj:10});
i('buzzsaw','p-lash','Ghostly Whip','1h',3,500,'+3 more against undead. Not for Bards.',{req:'!bard',vu:3});
i('gooey','p-mailkini','Chain Mail for Warm Days','armor',3,600,'',{wear:1});
i('hexsock','p-socks','The Terrible Socks','foot',4,200,'Not for Gnomes. +5 more against the Sniffer or its Shadow. Nobody lets you help. May be worn under other footgear; it all goes together.',{req:'!gnome',vnose:5,over2:1,socks:1,wear:1});
i('stompy','p-kick','Mace for the Foot','-',4,400,'-2 to run away.',{run:-2});
i('longbow','p-lyre','The Fat Lyre','1h',4,500,'Bards only.',{req:'bard',big:true});
i('jerkin','p-gnomesuit','Gnome-Proof Suit','armor',4,600,'Gnomes only. May be worn over other armor; it all goes together.',{req:'gnome',over2:1,wear:1});
i('favor','p-buzzer','Handshake Buzzer','1h',5,400,'Gnomes only.',{req:'gnome'});
i('zaphat','p-shiny','The Very Shiny Hat','head',2,900,'It throws curses back. Each other player rolls a die: the lowest gets the curse.',{sp:'mirrorhat',wear:1});
i('undoring','p-ring','Ring of the Easy Way Out','-',2,1000,'Run away from any fight, whatever anyone plays: it costs a level. Or use it like a Ring of Undoing, then it is gone.',{sp:'ring2'});
i('halberd','p-hands','Sword with Two Hands','1h',2,800,'It has two hands of its own: you gain a hand when you hold it.',{xh:2});
i('shiv','p-stab','The Backstab Machine','1h',0,400,'You may backstab like a Thief. A Thief backstabs for 1 more.',{sp:'stab'});
i('flipflops','p-slippers','Slippers of Mixed Feelings','foot',0,600,'You are both man and woman, without the bad sides. Lose them: choose a sex. A new one? -5 in your next fight.',{both:1,wear:1});
i('lantern','p-amulet','Amulet That Mostly Works','-',0,600,'A curse hits you? Roll. 1-3: it works and the amulet is gone. 4-6: blocked. On a 6 go up a level too.',{sp:'amulet'});
i('stepstool','p-couch','The Thinking Couch','-',0,800,'On it you are also a Wizard. Choose before each fight if you use it. If you do: -1 to run away.',{big:true,couch:1});
i('rascal','p-ears','Ears on a Band','-',0,100,'You may use what only Elves may use. Monsters take you for an Elf.',{elfy:1});
i('pole','p-grips','… with Handy Grips','-',0,100,'Fix it to a Big item, for good: it is not Big any more. It goes where the item goes.',{att:'big',unbig:1});
i('fizz','p-holy','…, Blessed','-',2,null,'Fix it to an item with a bonus, for good: +2 more. It goes where the item goes.',{att:'any'});
i('cizzy','p-venom','…, Poisoned','-',2,null,'Fix it to an item with a bonus, for good: +2 more. On a Snack on a Stick it makes +4 in all.',{att:'any',rat:1});
// ---- one-shots ----
os('garlic','p-gods','gods','The Gods Have Had Enough',0,'Any fight: all monsters are dead. No treasure, no level, and you can’t loot the room.');
o('dwarf','p-toss','Throw a Dwarf',6,0,'+6 to either side in any fight. Needs a Dwarf who is not in it. You can’t throw yourself.',{toss:1});
os('vanish','p-takeme','takeme','Pick Me! Pick Me!',0,'A rival may ask for help? You are the helper, for no treasure. A helper before you takes back the cards they played.');
o('sandwich','p-last','The Second to Last Swing',0,0,'In your fight one item you use counts three times. Afterwards roll: only a 6 saves the item.',{sp:'triple',pick:1});
os('hugjuice','p-order','order','Keep Your Distance',100,'Pick a rival: no cards against you for the rest of this turn. What they played against you goes back to their hand.');
o('water','p-royal','Royal Ointment',3,100,'+3 to either side in any fight.');
os('snackstick','p-pie','pie','A Good Pie',100,'+2 to either side in any fight, +4 if an Orc throws it. A Halfling may eat it at any time: go up a level.');
o('hotsauce','p-boil','Oil, Boiling',3,200,'+3 to either side in any fight. Fire.',{tags:['fire']});
o('sour','p-pepper','Sauce of Regret',3,300,'+3 to either side in any fight, or +6 when it helps a Halfling.',{hb:6,po:1});
o('hound','p-chow','Monster Kibble',5,300,'+5 to either side in any fight.');
o('courage','p-barmaid','Beer with a Smile',3,400,'+3 to either side in any fight.');
o('snooze','p-apathy','Bottled Who Cares',0,0,'The helper wanders off and takes back the cards they played. Someone else may be asked.',{sp:'apathy',po:1});
sx('tr','hexmirror','p-cat','cat','The Cat Jumps on the Die','Play after anyone rolls a die. That roll is gone. They roll again.');
sx('tr','rooster','p-duck','duck','The Duck of Too Many Things','Take a random card from the next player. Give one to the player before you. Take the top card of either discard pile. Go up a level. Discard 2 cards.');
sx('tr','antler','p-fits','fits','Fits Like a Glove','Outside a fight: swap it for the first item you can wear in the treasure discards. It fits you, whatever it says.');
sx('tr','weighted','p-casino','casino','The Basement Casino','Outside a fight: discard items worth 500 gold and roll. 1: lose a level. 2: discard a card. 3-4: 1 treasure. 5: 2. 6: 3.');
// ---- level cards: 7 ----
l('l1','p-l1','Doodle in the Margins');l('l2','p-l2','Bring the Host a Cake');l('l5','p-l3','Copy It Out Neatly');l('l4','p-l5','Stare at the Spinning Dice');l('l6','p-l7','Say You Will Play Something Else');
l('l3','p-l4','A Kindness That Hurts','Go up a level. Or play it on a rival: they give you their item with the biggest bonus and go up a level.',{sp:'kind'});
l('l9','p-l6','I Did That Too','Play when a rival wins a fight and goes up a level. So do you.',{sp:'credit'});
for(const c of CARDS)if(c.x3==='b'&&!c.own)c.pub=2;
})();
// ---------- Stacked Decks (f), printed content. Facts and sources per card: content/x6.json; effects: decks.js ----------
// New fields: dk = what the card does (decks.js); min2 = needs two races or classes; human3 = two races count as Human too; all = every player may add a monster;
// two = a cheat for one or two items; neg = a boost of a boost that also takes treasures away; notr = boosts change no treasure; anyjoin = may join any fight; auto = goes on the table as soon as you get it.
(function(){const {m,cu,l,o,i,c,bo,reg}=PSET('f');
for(const q of CARDS)if(q.x3==='f'&&q.k!=='xf-jobs')q.own=1;
DEF['xf-jobs'].n='Triple-Threat Resume';
const S=short=>{const q=CARDS[CARDS.length-1];if(short)SHORTY[q.k]=short;return q};
const dk=(deck,pic,ref,t,n,x,short,z)=>{reg(Object.assign({ref,pic,d:deck,t,sp:'dk',dk:ref.slice(2),n,x},z||{}));S(short)};
const it=(pic,ref,n,slot,b,g,x,short,z)=>{i(pic,ref,n,slot,b,g,x,z);S(short)};
// ---- treasures: one-shots and tricks ----
dk('tr','undoring','p-pass','oneshot','Pass-The-Hex Pendant','When a curse hits you, move it to the player on your left or right. They may dodge it too. Use once.','Move a curse to a neighbour.',{g:300,cp:4,dk:'pass',when:'When a curse hits you: you are asked.'});
dk('tr','penny','p-coin','oneshot','Finders Keepers Coin','When a curse makes a rival lose items, throw this away and take one of them. Use once.','Take an item a rival’s curse cost them.',{g:200,when:'When a rival loses an item to a curse: you are asked.'});
dk('tr','loophole','p-fib','special','Double-Fisted Fibbing','Cheat: wear one or two items the rules forbid. Add the second later with Wear it. This card goes when both items are gone.','Cheat for one or two items.',{sp:'cheat',dk:'fib',two:1,cp:3});
it('flipflops','p-shoes','Spare Shoe Trick','-',0,null,'Humans only. You may wear two pairs of footgear at once.','Humans: two pairs of footgear.',{req:'human',shoes:1});
dk('tr','hextax','p-louder','special','One Louder','Play any time. Winning now needs level 11 (22 in the long game). The new level comes only from killing a monster.','Winning now needs one more level.',{dk:'louder',when:'Any time.'});
dk('tr','fizz','p-gene','oneshot','Sanctified Gene Juice','Any time, also in a fight: take any Race card from the discards and play it at once. Use once.','Take a race from the discards and play it.',{g:900,dk:'gene',when:'Any time, when a race is in the discards.'});
dk('tr','title','p-book','oneshot','Fat Book Of Jobs','Any time, also in a fight: take any Class card from the discards and play it at once. Use once.','Take a class from the discards and play it.',{g:900,dk:'book',when:'Any time, when a class is in the discards.'});
dk('tr','gargantuan','p-brew','oneshot','Embiggening Brew','One hero in a fight gets +10. But if they lose they cannot run away: the Mishap happens. Use once.','+10 to a hero, who then cannot run.',{g:400,b:10,dk:'brew',when:'During any fight.'});
dk('tr','loophole','p-stripper','oneshot','Buff Stripper Scroll','In a fight, take one or all boosts that make one monster stronger off it. The weakening ones stay. Use once.','Take a monster’s stronger boosts off.',{g:900,dk:'stripper',when:'During any fight with a boosted monster.'});
it('porter','p-pocket','Bottomless Pants Pocket','-',0,1000,'You may hold 1 more card at the end of your turn.','Hold 1 more card.',{hl:1});
it('l2','p-grandma','Auction Off Grandma','-',0,500,'No help in a fight. Sell it: 500 gold, half a level.','Worth 500 gold. No bonus.');
dk('tr','l7','p-voucher','oneshot','Freebie Voucher','Outside a fight: swap it for any items in the discards worth 1,000 gold or less together. No gold value itself.','Take items worth 1,000 gold from discards.',{g:null,dk:'voucher',when:'Outside a fight.'});
it('paste','p-glue','Superglued Belongings','-',0,null,'On the table at once. Items only some heroes may use are never lost to a curse or a Mishap.','Your limited items cannot be lost.',{auto:1,sticky:1,cp:3});
it('jerkin','p-getup','Scandalously Skimpy Getup','-',3,600,'+3. Each time you change sex it rips, and its bonus goes up by 1.','+3. +1 more each sex change.',{rag:1});
it('sousaphone','p-track','Personal Soundtrack','-',2,null,'Your own music follows you: +2, or +5 for a Bard. No gold value.','+2, or +5 for a Bard.',{tb:{k:'bard',b:5}});
dk('tr','loophole','p-flam','special','All-Out Flimflam','In your fight, use all your items in play, whatever the rules say. After it, throw away each one you could not use without this.','All your items count, for one fight.',{dk:'flam',when:'In a fight you are in.'});
o('lantern','p-double','Blow-Up Body Double',0,300,'You and your helper run away from all monsters, no dice. Use once.',{sp:'wall'});S('Get away from all monsters, no dice.');
o('hugjuice','p-critters','Hungry Closet Critters',0,100,'Stops an effect from a shirt, a bookmark or another thing that is not a card. This game has none: sell it for 100 gold.',{sp:'nocard',when:'Never in this game: it can be sold or traded.'});S('Nothing to stop here. Sell it: 100 gold.');
const bst=(pic,ref,n,att,b)=>{const w={headgear:'headgear',weapon:'weapon',footgear:'footgear',armor:'armor'}[att];it(pic,ref,'…'+n,'-',b,null,`Fix it to ${att==='armor'?'armor':w==='weapon'?'a weapon':w} with a bonus, for good: +${b} more. It goes where the item goes.`,`+${b} more for one ${w}.`,{att})};
bst('water','p-breezy','Breezy','headgear',2);bst('shiv','p-tank','Tank-Poking','weapon',3);bst('sousaphone','p-ear','Eardrum-Bursting','weapon',3);bst('pile','p-bling','Blinged-Out','weapon',2);
bst('moonsilver','p-stuffed','Extra Stuffed','armor',2);bst('paste','p-lemon','Lemon-Fresh','weapon',2);bst('flipflops','p-stiletto','Stiletto-Fitted','footgear',2);bst('toads','p-boingy','Boingy','headgear',3);
bst('kneecaps','p-anvil','Anvil-Nosed','footgear',3);bst('gooey','p-nonstick','Nonstick','armor',3);bst('halberd','p-porcupine','Porcupine-Style','weapon',4);
// ---- level cards ----
const dig=(pic,ref,n)=>{l(pic,ref,n,'Go up a level. Or, outside a fight, throw it away instead and take any Race or Class card from the discards.',{dk:'dig'});S('A level, or a race or class from discards.')};
dig('nerd','p-bribe','Bribe: Shiny Polyhedron');dig('l4','p-plothole','Plot Hole Ambush');dig('loophole','p-spoiler','Sneaky Spoiler Peek');dig('favor','p-career','Career Change, Alive');
// ---- monsters ----
m('horde','p-platoon','Plastic Platoon',1,1,'Footgear gives twice its bonus against them.','You step on them. Lose a level.',[['lvl',1]],{sp:'dkfoot'});S('Footgear counts twice.');
m('balloons','p-menace','Grinning Yellow Menace',1,1,'+2 against men.','Smile and give each other player one card, from your hand or table, going right.',[['dksmile',1]],{vs:[{sex:'m',b:2}]});S('+2 against men.');
m('hexsock','p-handdemon','Darned Hand Demon',1,1,'Nobody may play cards from their hand for or against it.','It punches you: discard 2 cards of your choice from your hand.',[['handpick',2]],{sp:'dknohand'});S('No cards from any hand.');
m('hexmirror','p-flat','Flat Fake Fiend',1,1,'From your hand into any fight: turns one monster into this cutout. Boosts stay.','In your next fight you count as level 1.',[['dkflat']],{dk:'flat'});S('Turns another monster into level 1.');
m('inferno','p-tube','Boob Tube Brute',10,3,'Each card you throw away from hand or table is +1 against it.','No race or class powers until your next turn ends.',[['dkdumb']],{sp:'dktube'});S('Throw cards away: +1 each.');
m('horde','p-stink','Mystery Stink',1,1,'They blame you: nobody helps in this fight.','You hold your nose. Lose your headgear.',[['item','headW']],{sp:'nohelp'});S('Nobody helps.');
m('hexsock','p-sock','Sentient Sock Mountain',1,1,'Undead. +2 against women.','Your socks join the heap. Lose your footgear.',[['item','footW']],{undead:true,vs:[{sex:'f',b:2}]});S('Undead. +2 against women.');
m('stompy','p-stompers','Muddy Mystery Stompers',1,1,'Boosts on it count twice. They change no treasure.','A level 1 monster tramples you. You are dead.',[['death']],{sp:'dblenh',notr:1});S('Boosts count twice.');
m('snackstick','p-side','Side Order Horror',10,3,'May join any fight from your hand. Would they like a side of it?','It leaps into your mouth. Lose your armor.',[['item','armorW']],{anyjoin:1});S('Joins any fight from a hand.');
m('pitchman','p-shopkeeper','Pushy Shopkeeper',10,3,'Kill it and roll a die: that many treasures.','Lose items from hand or table worth 1,000 gold or more.',[['dkgold',1000]],{sp:'dicetr'});S('Treasures: roll a die.');
m('ficus','p-scrawl','Rude Wall Scrawl',1,1,'No item in your hands works against it.','Your sex changes, with -5 in your next fight.',[['sex']],{sp:'noweap'});S('Hand items do nothing.');
// ---- monster boosts ----
const boost=(pic,ref,n,b,trb,z)=>{const d=Math.abs(trb),t=`${d} ${trb>0?'more':'less'} treasure${d>1?'s':''}${trb<0?' (never below 1)':''}`;bo(pic,'p-'+ref,n,b,trb,`${b>0?'+':''}${b} to a monster. If it is beaten, ${t}.`,z);S(`${b>0?'+':''}${b} to a monster, ${d} ${trb>0?'more':'less'} treasure.`)};
boost('sandwich','fondue','Smothered In Fondue',5,1);boost('hexrust','tin','Tin-Plated',10,2);boost('fizz','tipsy','Tipsy',-5,-1);boost('blazing','ticking','Ticking',10,2);boost('slurper','shaggy','Shaggy',5,1);
boost('sandwich','jumbo','Jumbo Family Pack',5,1);boost('garlic','flu','Flu-Ridden',-5,-1);boost('courage','gym','Gym-Pumped',5,1);boost('dread','grumpy','Extra Grumpy',5,1);boost('vanish','tiptoe','Tiptoeing',10,2);boost('mites','gummy','Gummy',-5,-1);boost('pile','limited','Limited Edition',10,2);
const again=(pic,ref,n,b,trb)=>{bo(pic,'p-'+ref,n,b,trb,`On a boost on a monster: ${b} more the same way, and ${trb} treasure${trb>1?'s':''} more (stronger) or less (weaker, never below 1).`,{up:1,neg:1});S(`Adds ${b} to a boost, ${trb} treasure its way.`)};
again('primordial','jaw','Jaw-Droppingly',5,1);again('gargantuan','outrage','Outrageously',5,1);again('furious','flabber','Flabbergastingly',10,2);again('pile','stomach','Stomach-Turningly',5,1);again('l4','brain','Brain-Meltingly',10,2);again('troll','prepost','Preposterously',10,2);
bo('gnawers','p-beyond','Back From Beyond',5,2,'+5 to a monster that is not undead yet. Now it is. If it is beaten, 2 more treasures.',{und:1,live:1,cp:3});S('+5, undead now. 2 more treasures.');
// ---- curses ----
cu('hexmirror','p-surprise','Mirror Surprise','Your sex changes. You get -5 in your next fight. After that there is no penalty, but the change stays.',[['sex']]);S('Sex changes. -5 next fight.');
cu('loophole','p-lawyer','Rules Lawyer','All your cheat cards go. The items stay with you, unused if not allowed. Extra Big items must go.',[['dknocheat']]);S('Your cheat cards go.');
// ---- other doors ----
dk('door','hexmirror','p-kitten','special','Smitten Kitten Syndrome','Fight with exactly one monster: it ends. One-shots go back. Its treasures are dealt face up, from the player whose turn it is.','One monster: fight over, treasure shared.',{dk:'kitten',when:'During a fight with exactly one monster.'});
dk('door','hexrace','p-rerun','special','Straight To Rerun','Right after a fight: the monsters come back, with their boosts. The heroes who survived must fight again.','A fight starts all over again.',{dk:'rerun',when:'Right after any fight: you are asked.'});
c('door','horde','p-pileon','wander','Everybody Pile On','Send a monster from your hand into a fight. Then every player may add one too.',{all:1,cp:2});S('A monster joins, then everyone may add one.');
c('door','uninvited','p-party','wander','Monster Party Crash','Send any number of monsters from your hand into a fight.',{many:99,cp:2});S('Send any monsters into a fight.');
c('door','hexrace','p-grab','half','Grab Bag Ancestry','Any number of races, while you have two or more. Play it with a second race in hand. Fewer than two races: it goes.',{cap:99,min2:1});S('Any number of races, two or more.');
c('door','mixed','p-mutt','half','Triple Mutt','Three races at once. With two you also count as Human. With one: all its perks, none of its drawbacks.',{cap:3,human3:1,cp:3});S('Three races. With one: only its perks.');
c('door','title','p-everyjob','super','Every Job At Once','Any number of classes, while you have two or more. Play it with a second class in hand. Fewer than two classes: it goes.',{cap:99,min2:1});S('Any number of classes, two or more.');
dk('door','nerd','p-diaper','special','Legend in Diapers','On a race or class of yours: its epic powers at any level, gone with it. Or, with no race, on you: the epic Human powers.','Epic powers of one race or class, at any level.',{dk:'diaper',cp:3,when:'On your own turn, outside a fight.'});
dk('door','loophole','p-retro','special','Retro Rulebook','On your turn, play a race from your hand as a class, or a class as a race. It counts as that kind. This goes when it goes.','A race as a class, or the other way.',{dk:'retro',cp:3,when:'On your own turn, outside a fight, with a race or class in hand.'});
for(const q of CARDS)if(q.x3==='f'&&!q.own)q.pub=2;
})();
// ---------- only printed cards in the game (owner, 26 Dec: nothing made up, else the balance is ruined) ----------
// Of these expansions hardly any printed card is public: ours were made up. They are no longer offered; the cards stay in the code so that an old saved game still opens.
const XOUT=EXPS.filter(e=>!'abf'.includes(e.k));for(const e of XOUT)EXPS.splice(EXPS.indexOf(e),1);
// a choice of expansions from outside (saved on this device, the host of an online game): only what is still offered
const exClean=o=>{for(const k in o)if(k!=='ep'&&!EXPS.some(e=>e.k===k))delete o[k];return o};
