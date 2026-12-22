// ---------- the rest of the five expansions: with this file every set has the number of cards of the published set (rules-notes.md, "Complete sets"). ----------
// Same form as cards-x.js. pub:2 = effect and numbers published; pub:1 = the effect (or what the card is for) is public, the numbers are ours; no pub = our own design.
// New fields: att = item booster, tb = better bonus for one race or class, vu / vh = extra bonus against undead / level 10 and up, xh = extra hands,
// hl = hold more cards, bigx = one more Big item, trw = extra treasure for a win, und = makes undead, do = what a special card does (engine.js applyOp).
// These sets hold a card of the other sets' races and classes, whichever switches are on.
for(const e in XCOPY)XCOPY[e]=XCOPY[e].map(x=>Array.isArray(x)?x[0]:x);
XCOPY.b.push('porter');
(function(){
let X='';const reg=c=>{c.k='x'+X+'-'+c.ref;c.ref='dk-'+c.k;c.x3=X;c.y=1;c.cp=1;if(c.t==='monster'&&c.lv==null)c.lv=1;if(c.t==='oneshot'&&c.b&&!c.sp)c.cb=1;if(DEF[c.k])throw new Error('duplicate key '+c.k);CARDS.push(c);DEF[c.k]=c};
const by=f=>(pic,...a)=>{const c=f(...a);c.pic=pic;reg(c)},m=by(M),i=by(I),o=by(O),cu=by(C),l=by(L);
const hireling=(pic,ref,n,x,z)=>reg(Object.assign({ref,pic,d:'door',t:'special',sp:'hire',n,x},z||{}));
const e=(pic,ref,n,b,trb,x,z)=>reg(Object.assign({ref,pic,d:'door',t:'enh',n,b,trb,x},z||{}));
const sp=d=>(pic,ref,n,x,ops,z)=>reg(Object.assign({ref,pic,d,t:'special',sp:'do',n,x,do:ops},z||{})),d=sp('door'),dt=sp('tr');

X='a';// ---- Orcs at the Door: to the published 66 door and 46 treasure cards ----
m('pony','grudge','Pony with a Grudge',2,1,'+3 against Halflings. It remembers the carrots.','It bites: lose the footgear you wear, or a level with none.',[['itemOr','footW',1]],{vs:[{race:'halfling',b:3}]});
m('toads','scream','Screaming Toads',3,1,'-1 to run away.','Your ears ring: discard a random card from your hand.',[['hand',1]],{runm:-1});
m('hellmouse','union','Rat with a Union Card',1,1,'+3 against anyone with a hireling.','It takes a day off, and a level.',[['lvl',1]],{vs:[{hire:1,b:3}]});
m('slurper','drawer','Sock Drawer Dweller',4,2,'','It eats your boots: lose the footgear you wear and a random card.',[['item','footW'],['hand',1]]);
m('pergola','gate','The Gate with Teeth',10,3,'+4 against anyone wearing a Big item. You don’t fit.','It snaps shut: lose a Big item of your choice and a level.',[['pick','big'],['lvl',1]],{vs:[{big:1,b:4}]});
m('pharaoh','prince','Prince Overwrap',12,3,'Undead. Won’t chase anyone of level 3 or lower.','He wraps you up: lose your armor and 2 levels.',[['item','armorW'],['lvl',2]],{undead:true,nop:3});
m('tentacles','hugger','The Hugger from Below',14,4,'+4 if you have no helper. It thinks you look lonely.','A hug from every arm: lose 3 levels.',[['lvl',3]],{vs:[{alone:1,b:4}]});
m('wyrm','glow','Glow-in-the-Dark Dragon',18,5,'Won’t chase anyone of level 4 or lower.','You glow too now. Dead, but visible.',[['death']],{lv:2,nop:4});
m('inferno','heat','Chilly Fire Demon',16,4,'-4 if you bring fire or flame. He likes it warm.','He turns it up: lose 2 levels and discard your hand.',[['lvl',2],['hand','all']],{lv:2,vs:[{tag:'fire',b:-4}]});
m('sirens','moon','Moonlight Trio',8,2,'Weapons give you no bonus in this fight.','You drop everything and listen: lose 2 levels.',[['lvl',2]],{sp:'noweap',pub:1});
m('rattle','rhythm','Clumsy Bones',4,2,'Undead. +4 against Bards and Thieves.','You join the dance: lose a level.',[['lvl',1]],{undead:true,vs:[{any:['bard','thief'],b:4}]});
m('poser','count','Count Overdressed',12,3,'Undead. Weak against style: -3 if a Wizard fights.','He bills you for the cape: lose 800 gold worth of items, or all of them.',[['gold',800]],{undead:true,vs:[{cls:'wizard',b:-3}]});
m('sniffer','sneeze','The Flying Sneeze',6,2,'','Bless you. Lose your headgear and a level.',[['item','headW'],['lvl',1]]);
m('barfabunny','buffet','Bunny after the Buffet',1,1,'Beat it with no help and no bonuses: an extra level.','Not on the shoes! Lose the footgear you wear.',[['item','footW']],{sp:'pure'});
m('gnawers','diners','Grave Diners',10,3,'Undead. +3 against Dwarves.','You are the starter: lose 2 levels.',[['lvl',2]],{undead:true,vs:[{race:'dwarf',b:3}]});
m('slobber','stinker','The Swamp Stinker',14,4,'Nobody will help you against it. Nobody.','The smell stays: lose 2 levels and your armor.',[['lvl',2],['item','armorW']],{sp:'nohelp',pub:1});
e('hexrotten','dug','Freshly Dug Up',5,1,'+5 to a monster, and it is undead now. 1 more treasure.',{und:1});
e('hugjuice','cuddly','Far Too Cuddly',-5,0,'-5 to a monster, and +1 to run away from it.',{runm:1,mood:1});
DEF['xa-sleepy'].mood=DEF.furious.mood=1;   // one mood in a fight: sleepy, furious and friendly shut each other out
e('l8','broke','Flat Broke',3,-1,'+3 to a monster. If it is beaten, 1 less treasure (never below 1).');
e('mixed','cousins','And All the Cousins',10,2,'+10 to a monster. If it is beaten, 2 more treasures.');
d('loophole','strike','Struck Off the List','Any time: pick a monster in the fight, a rival’s item or hireling, or a curse on you. It leaves the game for good. No treasure.',[['zap']],{any:1,need:'zap',pub:1});
d('weighted','gamble','Roll for Trouble','On your turn, roll. 1-2: lose a level. 3-4: draw a treasure. 5-6: draw 2.',[['gamble']]);
d('hexcrisis','map','Map on a Napkin','On your turn, draw 2 door cards.',[['drawd',2]]);
cu('hexgrab','giving','Season of Giving','The next fight you win gives you no treasure. It lasts until then.',[['pers']],{pers:{tr:-99,win:1}});
cu('hextax','fake','Honest Appraisal','Your best item is a fake. It does nothing for you, as long as you keep it.',[['pers']],{pers:{fake:1}});
cu('hexsmall','pocket','Fast-Handed Friend','Lose a small item of your choice.',[['pick','small']],{pub:1});
cu('porter','fee','Heavy Luggage Fee','Lose a Big item of your choice.',[['pick','big']],{pub:1});
cu('twins','ghosts','Afraid of the Dark','-3 in every fight with undead. It lasts until you shake it off.',[['pers']],{pers:{und:-3}});
cu('borrow','fingers','Tiny Fingers','Things that need two hands do nothing for you. It lasts until you shake it off.',[['pers']],{pers:{no2h:1}});
cu('hexid','bed','Wrong Side of the Bed','-2 the next time you run away.',[['pers']],{pers:{run:-2,once:1}});
cu('hexcls','laundry','Laundry Day','Lose the armor you wear. With none, lose a level.',[['itemOr','armorW',1]]);
i('shinhammer','hammer','Hammer of Overtime','1h',4,600,'Warriors only.',{big:true,req:'warrior',pub:1});
i('stubby','arms','Coat with Spare Arms','-',0,500,'Two extra hands while you wear it.',{xh:2,pub:2});
i('rapier','toast','Toasting Fork','1h',2,300,'Fire and flame.',{tags:['fire']});
i('mace','mallet','Consecrated Meat Mallet','1h',4,600,'Clerics only.',{req:'cleric'});
i('dame','giant','Giant Hater','2h',3,600,'+6 instead in a fight with a monster of level 10 or more.',{vh:3});
i('shiv','tweezers','Tweezers of Mild Terror','1h',3,400,'Thieves only.',{req:'thief'});
i('lantern','night','Night-Light','-',1,300,'+3 instead in a fight with undead.',{vu:2});
i('bucket','side','Helmet with Side Mirrors','head',2,400,'Curses behind doors don’t affect you.',{sp:'sandals'});
i('dwarf','beard','Stick-On Beard','-',1,200,'+3 instead for Dwarves.',{tb:{k:'dwarf',b:3}});
i('kneecaps','warmers','Spiky Knee Warmers','-',2,300,'',{tags:['below']});
i('blazing','onfire','Fireproof Vest, on Fire','armor',3,500,'Not for Wizards. Fire and flame.',{req:'!wizard',tags:['fire']});
i('stepstool','horse','Borrowed Horse','-',3,500,'',{big:true});
i('swash','lid','Barrel Lid of Bravado','1h',2,400,'+4 instead for Warriors.',{tb:{k:'warrior',b:4}});
i('tapsword','back','Dagger That Comes Back','1h',2,400,'+3 instead for Elves.',{elfb:3});
i('buzzsaw','spikes2','…with Extra Spikes','-',3,400,'A booster: fix it to one weapon you have. It stays there for good.',{att:'weapon',pub:1});
i('kneepads','quilt','Quilted Lining','-',2,300,'A booster: fix it to one armor you have. It stays there for good.',{att:'armor'});
dt('heist','yard','Yard Sale','On your turn: throw away one of your items, draw 2 treasures.',[['payitem'],['drawt',2]],{need:'item'});
o('paste','soap','Dungeon Soap',0,200,'When you are losing: +3 to run away in this fight.',{sp:'legs'});
o('hotsauce','itch','Itching Pepper',3,200,'+3 to either side in any fight.');
o('water','updraft','Bottled Updraft',0,300,'Caught while running? You get away from that monster after all.',{sp:'invis'});
o('vanish','doubt','Bottle of Doubt',0,300,'Every monster boost in this fight comes off.',{sp:'strip'});
o('fizz','punch','Smoke Punch',5,500,'+5 to either side in any fight.');
o('snackstick','snack','Victory Snack',0,300,'In your fight: win it and draw 2 extra treasures.',{sp:'loot2'});
o('dart','zip','Zip Arrow',2,100,'+2 to either side in any fight.');
l('favor','tip','Tip the Monk');
l('l9','blame','Blame the Goblin');
l('nerd','expert','Let Him Finish');
l('parrot','name','Teach a Parrot');
l('troll','form','File a Formal Complaint','Go up a level, unless you are already the highest.',{sp:'whine'});

X='b';// ---- Songs and Small Folk: to the published 66 door and 46 treasure cards ----
m('amazon','aunt','Aunt in Full Armor',14,4,'+4 against Thieves. She counts the spoons.','She sends you to your room: lose 2 levels and a random card.',[['lvl',2],['hand',1]],{vs:[{cls:'thief',b:4}]});
m('plusone','mob','The Fluffy Mob',10,3,'+4 if you have a helper. They like a crowd.','They borrow things: lose 600 gold worth of items, or all of them.',[['gold',600]],{vs:[{help:1,b:4}]});
m('hatmuncher','unbrushed','Unbrushed Thing',6,2,'-3 if a Gnome fights. Gnomes carry combs.','Tangled: lose the headgear you wear, or a level with none.',[['itemOr','headW',1]],{vs:[{race:'gnome',b:-3}]});
m('hexgoose','cloud','Weather Goose',4,2,'+1 to run away.','Rained on: lose a level.',[['lvl',1]],{runm:1});
m('rooster','early','Four A.M. Rooster',2,1,'Beat it with fire: an extra level.','No sleep: lose a level.',[['lvl',1]],{sp:'fire'});
m('slugs','speed','Slugs in a Hurry',3,1,'-2 to run away. They really are fast.','Slimed: lose the footgear you wear.',[['item','footW']],{runm:-2});
m('primordial','head','Head of the Household',16,4,'Won’t chase anyone of level 3 or lower.','House rules apply. Dead.',[['death']],{lv:2,nop:3});
m('leech','clingy','Clingy Worm',1,1,'You can’t run away from it.','It will never leave you. Lose a level.',[['lvl',1]],{sp:'noescape'});
m('skygrif','overdue','The Overdue Griffin',12,3,'+3 against Elves.','It takes the item with your biggest bonus.',[['item','best']],{vs:[{race:'elf',b:3}]});
m('tentacles','drummer','Eight-Arm Drummer',18,5,'Won’t chase anyone of level 4 or lower. -4 if a Bard fights.','Drum solo. Nobody survives a drum solo.',[['death']],{lv:2,nop:4,vs:[{cls:'bard',b:-4}]});
m('twins','copy','The Copycats',5,2,'They also get the bonus of your best item.','They keep the original: lose a small item of your choice.',[['pick','small']],{copy:1});
m('furious','temper','Somebody’s Lost Temper',10,3,'+3 if you have no helper.','You lose yours too: lose 2 levels.',[['lvl',2]],{vs:[{alone:1,b:3}]});
m('toads','quartet','The Croak Quartet',8,2,'+4 against Bards. Professional envy.','Discard 2 cards of your choice as a tip.',[['handpick',2]],{vs:[{cls:'bard',b:4}]});
e('hexrust','plate2','In Rusty Full Plate',5,1,'+5 to a monster. If it is beaten, 1 more treasure.');
e('wyrm','dragon','With Its Own Dragon',10,2,'+10 to a monster. If it is beaten, 2 more treasures.');
e('cloak','sad','Terribly Sad',-5,0,'-5 to a monster (never below level 1). Same treasure.');
e('gnawers','back','Back from the Grave',5,1,'+5 to a monster, and it is undead now. 1 more treasure.',{und:1});
e('poser','snob','Class Snob',2,1,'+2 to a monster, or +6 if a Wizard or Bard fights. 1 more treasure.',{vs:[{any:['wizard','bard'],b:4}]});
cu('hexgrab','mixup','Somebody Else’s Cards','Swap hands with the player on your left.',[['swapleft']]);
cu('hexhen','brew','Dwarven Breakfast','-3 in your next fight.',[['pers']],{pers:{str:-3,once:1}});
cu('hexrotten','through','Rusted Through','Lose a weapon you hold. With none, lose a level.',[['weapOr',1]]);
cu('hextax','shop','The Souvenir Shop','Lose 500 gold worth of items, or all of them.',[['gold',500]]);
d('l3','hours','Goblin Office Hours','On your turn, draw 3 door cards.',[['drawd',3]]);
d('loophole','typo','Slip of the Quill','On your turn, pick a rival to lose a level.',[['rival','down']]);
i('mace','bless','…Properly Blessed','-',3,400,'A booster: fix it to one weapon you have. It stays there for good.',{att:'weapon',pub:1});
i('pole','handle','…with Soft Grip','-',2,300,'A booster: fix it to one weapon you have. It stays there for good.',{att:'weapon'});
i('jerkin','waist','…Let Out at the Waist','-',2,300,'A booster: fix it to one armor you have. It stays there for good.',{att:'armor'});
i('fizz','dipped','…Dipped in Something','-',3,400,'A booster: fix it to one weapon you have. It stays there for good.',{att:'weapon',pub:1});
i('stompy','flail','Foot Flail','-',3,500,'Goes over the footgear you have, and is lost with it. Not for Halflings.',{req:'!halfling',att:'footgear',over:1});
i('wallshield','portable','Portable Front Door','1h',4,600,'',{big:true});
i('stubby','pyjamas','Full-Plate Pyjamas','armor',3,500,'Not for Bards.',{req:'!bard'});
i('shinhammer','both','Hammer for Both Hands','2h',4,600,'');
i('bucket','ears','Bucket with Pointed Ears','head',1,300,'+3 instead for Elves.',{elfb:3});
i('wildfire','ideas','Torch of Bright Ideas','1h',3,500,'Wizards only. Fire and flame.',{req:'wizard',tags:['fire']});
i('undoring','spare','The Spare Ring','-',1,500,'You may hold 1 more card at the end of your turn.',{hl:1});
i('antler','grand','Very Large Hat','-',3,600,'Goes over the headgear you have, and is lost with it. Not for Gnomes.',{req:'!gnome',att:'headgear',over:1});
o('hotsauce','regret','Sauce of Regret',3,200,'+3 to either side in any fight.');
o('sandwich','takeaway','Monster Takeaway',0,300,'One monster leaves with it. Take its treasure, no level.',{sp:'poly'});
o('courage','royal','Royal Bubbles',2,300,'+2 to either side, or +5 for the heroes against undead.',{vu:3});
o('dart','feather','Feather Dart',4,300,'+4 to either side in any fight.');
o('hound','fetch','Fetch!',0,200,'When you are losing: +3 to run away in this fight.',{sp:'legs'});
o('gargantuan','last','One Last Swing',0,500,'In your fight your best item counts three times. Then roll: only a 6 saves it.',{sp:'triple',risk:1,pub:2});
dt('weighted','casino','The Goblin Casino','On your turn, roll. 1-2: lose a level. 3-4: draw a treasure. 5-6: draw 2.',[['gamble']]);
dt('thief','give','Finders, Keepers','On your turn, pick a rival and take a random card from their hand.',[['rival','card']]);
dt('hexsex','fresh','A Fresh Start','On your turn: discard your hand, draw 3 treasures.',[['hand','all'],['drawt',3]]);
dt('l7','lost','Lost and Found','On your turn, draw a door card and a treasure.',[['drawd',1],['drawt',1]]);
l('title','title','Print a Diploma');
l('nerd','quote','Quote the Rulebook');
l('l6','toast','Toast to Yourself');
l('pitchman','sign','Sign Before Reading');
l('l5','note','Find a Footnote','Go up a level. Only right after you win a fight.',{sp:'after'});

X='c';// ---- Saddle Up: to the published 78 door and 34 treasure cards ----
hireling('elf','guide','Elven Tour Guide','A hireling. +1, or +3 from monster level 10. Holds one item an Elf may use.',{b:1,vh:2,carry:'elf',hr:'elf'});
hireling('halfling','cook','Halfling Cook','A hireling. +2 to run away. He knows every back door.',{b:0,run:2,hr:'halfling'});
hireling('cleric','priest','Priest on Overtime','A hireling. Curses that rivals play don’t affect you. Holds one item a Cleric may use.',{b:0,tin:1,carry:'cleric',hc:'cleric'});
hireling('warrior','rent','Sword for Rent','A hireling. +2, but -1 to run away. Holds one item a Warrior may use.',{b:2,run:-1,carry:'warrior',hc:'warrior'});
hireling('thief','retired','Retired Pickpocket','A hireling. You may hold 1 more card at the end of your turn.',{b:0,hl:1,hc:'thief'});
m('barfabunny','easter','The Holiday Disaster',4,2,'+3 against Halflings. They ate the eggs.','Discard 2 cards of your choice.',[['handpick',2]],{vs:[{race:'halfling',b:3}]});
m('balloons','alarm','The Floating Alarm',1,1,'You can’t run away from it. It is very loud.','Everybody heard that. Lose a level.',[['lvl',1]],{sp:'noescape'});
m('dread','stare','Evil Eyes, Plural',16,4,'+4 against anyone of level 7 or more. Won’t chase level 3 or lower.','They all blink at once. Dead.',[['death']],{lv:2,nop:3,vs:[{lvl:7,b:4}]});
m('duckbill','confused','Confused Bear',10,3,'+3 against Rangers and Gnomes.','It sits on your steed. With none, lose 2 levels.',[['steedOr',2]],{vs:[{any:['ranger'],b:3},{race:'gnome',b:3}]});
m('ficus','hedge','Hedge with Opinions',2,1,'-2 if you bring fire or flame.','It talks for hours: discard a random card.',[['hand',1]],{vs:[{tag:'fire',b:-2}]});
m('furious','jam','Boiling Jam',4,2,'','Sticky: lose the footgear you wear and a level.',[['item','footW'],['lvl',1]]);
m('genius','clever2','The Know-It-All Imp',6,2,'+4 against Wizards. He was top of the class.','He corrects you: lose your class, or 2 levels with none.',[['clsOr',2]],{vs:[{cls:'wizard',b:4}]});
m('hatmuncher','hair','A Very Bad Hair Day',8,2,'+4 against anyone who fights without a helper.','Lose your headgear and a level.',[['item','headW'],['lvl',1]],{vs:[{alone:1,b:4}]});
m('horde','jam2','Goblin Traffic Jam',14,4,'-4 against anyone on a steed. You just go around.','Stuck for hours: lose 2 levels and a random card.',[['lvl',2],['hand',1]],{vs:[{steed:1,b:-4}]});
m('inferno','grill','The Grill Master',18,5,'Won’t chase anyone of level 4 or lower.','Well done. You, that is. Dead.',[['death']],{lv:2,nop:4});
m('lizards','quiz','Quiz Lizards',12,3,'+4 against Warriors.','Wrong answer: lose the item with your biggest bonus.',[['item','best']],{vs:[{cls:'warrior',b:4}]});
m('mites','rush','Crab Rush Hour',3,1,'-1 to run away.','Pinched below the waist: lose footgear and knee gear, or a level.',[['belowOr',1]],{runm:-1});
m('pharaoh','deadline','Mummy on a Deadline',10,3,'Undead. Fleeing costs you a level, even if you get away.','He puts you in the book: lose 2 levels.',[['lvl',2]],{undead:true,sp:'escape1'});
m('plusone','hugs','Two Very Large Hugs',12,3,'-3 if you have a hireling. They hug him first.','Squeezed: lose your armor and 2 levels.',[['item','armorW'],['lvl',2]],{vs:[{hire:1,b:-3}]});
m('primordial','hill','The Hill That Woke Up',20,5,'Won’t chase anyone of level 5 or lower.','It lies down again. On you. Dead.',[['death']],{lv:2,nop:5});
m('pyramid','licence','Licensed Slime',6,2,'+3 against Thieves.','It confiscates a weapon you hold. With none, lose a level.',[['weapOr',1]],{vs:[{cls:'thief',b:3}]});
m('rattle','crew','Skeleton Crew of One',2,1,'Undead.','He makes you work a shift: lose a level.',[['lvl',1]],{undead:true});
m('poser','bat','Bat with a Day Job',8,2,'Undead. +3 against Elves.','He is late because of you: lose a level and a small item.',[['lvl',1],['pick','small']],{undead:true,vs:[{race:'elf',b:3}]});
e('cloak','unseen','Hard to See',5,1,'+5 to a monster, and -1 to run away from it. 1 more treasure.',{runm:-1});
e('wall','proof','Magic-Proof',2,1,'+2 to a monster, or +8 if a Wizard fights. 1 more treasure.',{vs:[{cls:'wizard',b:6}]});
e('tiny','half','Half Size',-5,-1,'-5 to a monster (never below level 1). 1 less treasure (never below 1).');
e('sousaphone','band','With Its Own Band',5,1,'+5 to a monster. If it is beaten, 1 more treasure.');
e('slurper','hungry','Skipped Breakfast',10,2,'+10 to a monster. If it is beaten, 2 more treasures.');
e('hexgust','dizzy','Dizzy',-3,0,'-3 to a monster, and +2 to run away from it.',{runm:2});
cu('hexrace','cousin','Everybody Is Your Cousin','Your race changes to the last race thrown away. If there is none, you lose yours.',[['swap','race']]);
cu('sandwich','rations','Last Month’s Rations','-3 in your next fight.',[['pers']],{pers:{str:-3,once:1}});
i('rod','motor','…with a Little Motor','-',3,400,'A booster: fix it to one weapon you have. It stays there for good.',{att:'weapon',pub:1});
i('lantern','light','…with a Light on Top','-',2,300,'A booster: fix it to one headgear you have. It stays there for good.',{att:'headgear'});
i('undoring','polish','…Polished to a Shine','-',2,300,'A booster: fix it to one armor you have. It stays there for good.',{att:'armor',pub:1});
i('antler','handlebar','Helmet with Handlebars','head',2,400,'+4 instead for Orcs.',{tb:{k:'orc',b:4}});
i('halberd','garden','The Whole Shed','2h',4,600,'Not for Wizards. A pole.',{req:'!wizard',tags:['pole']});
i('longbow','angry','Angry Bow','2h',4,600,'Elves only.',{req:'elf'});
i('headband','crown','Budget Crown','head',1,100,'Win a fight on your turn: 1 extra treasure.',{trw:1});
i('jerkin','spud','Potato Sack Armor','armor',1,200,'+1 to run away.',{run:1});
i('buzzsaw','saw','Kitchen Saw','2h',5,800,'-1 to run away. Fire and flame.',{big:true,run:-1,tags:['fire']});
i('flipflops','luck','Lucky Sandals','foot',1,400,'Curses behind doors don’t affect you.',{sp:'sandals'});
o('cizzy','brain','Brain Fizz',3,200,'+3 to either side in any fight.');
o('hexsex','mirrorp','Mirror Mix-Up',0,300,'In any fight: the fighter changes sex and has -5 in this fight.',{sp:'sexpot'});
o('frosty','shower','Cold Shower',0,400,'Halve the level of one monster in the fight, rounded up.',{sp:'shrink'});
o('garlic','hay','Energy Hay',0,200,'When you are losing: +3 to run away in this fight.',{sp:'legs'});
o('water','grumpy','Grumpy Water',2,100,'+2 to either side in any fight.');
dt('l8','box','The Offering Box','On your turn: a Cleric goes up a level. Anyone else draws a treasure.',[['clsup','cleric']]);
dt('hexcrisis','hunter','The Headhunter','On your turn, pick a rival and take a random card from their hand.',[['rival','card']]);
l('l4','round','Round Up Generously');
l('loophole','lawyer','Read It Your Way');

X='d';// ---- Wild Things: to the published 60 door and 52 treasure cards ----
m('boulder','cliff','The Napping Cliff',14,4,'Walk past it without a fight, unless you are a Halfling.','It rolls over: lose 3 levels.',[['lvl',3]],{sp:'golem'});
m('dread','panel','The Panel of Judges',12,3,'+3 against Clerics. They like to argue.','Three out of ten: lose 2 levels.',[['lvl',2]],{vs:[{cls:'cleric',b:3}]});
m('ficus','shrub','Offended Shrub',3,1,'-2 if a Ranger fights. +2 against Orcs.','Scratched: lose the armor you wear.',[['item','armorW']],{vs:[{cls:'ranger',b:-2},{race:'orc',b:2}]});
m('gnawers','comic','Grave Comedians',8,2,'Undead. +4 against Bards.','You die laughing, a bit: lose 2 levels.',[['lvl',2]],{undead:true,vs:[{cls:'bard',b:4}]});
m('hellmouse','mouse','Mouse of the Night',1,1,'-1 to run away.','It steals your cheese and a random card.',[['hand',1]],{runm:-1});
m('pergola','porch','Thing under the Porch',10,3,'+4 against anyone of level 5 or more.','It keeps a weapon you hold. With none, lose a level. And lose a level.',[['weapOr',1],['lvl',1]],{vs:[{lvl:5,b:4}]});
m('pitchman','cold','The Cold Caller',6,2,'Undead. Nobody will help you against him.','You sign something: lose 400 gold worth of items, or all of them.',[['gold',400]],{undead:true,sp:'nohelp'});
m('toads','itch2','The Leaping Itch',2,1,'+3 against Dwarves. So much beard.','Lose a level.',[['lvl',1]],{vs:[{race:'dwarf',b:3}]});
m('skygrif','commission','Griffin on Commission',16,4,'Won’t chase anyone of level 3 or lower.','It takes its share: each rival takes an item or treasure from you.',[['hippo']],{lv:2,nop:3});
m('slobber','mud','The Mud Champion',8,2,'Weapons give you no bonus in this fight.','Pinned: lose 2 levels.',[['lvl',2]],{sp:'noweap'});
m('wyrm','allergy','Dragon with Allergies',20,5,'Won’t chase anyone of level 5 or lower. +3 against anyone on a steed.','A-CHOO. Dead.',[['death']],{lv:2,nop:5,vs:[{steed:1,b:3}]});
e('twin','two','There Are Two of It',10,2,'+10 to a monster. If it is beaten, 2 more treasures.');
e('kneepads','soft','Soft Spot',-5,0,'-5 to a monster (never below level 1). Same treasure.');
e('hexgoose','rained','Rained On',5,1,'+5 to a monster, or +8 if a Ranger fights. 1 more treasure.',{vs:[{cls:'ranger',b:3}]});
cu('hexhen','broody','The Broody Hat','Lose the headgear you wear. With none, lose a level.',[['itemOr','headW',1]]);
cu('boulderitem','thrown','Flying Rock','It hits your hand: you have one hand less. It lasts until you shake it off.',[['pers']],{pers:{hand:-1}});
cu('hexlvl','unlucky','Black Cat, White Lies','The next fight you win gives 1 treasure less.',[['pers']],{pers:{tr:-1,win:1}});
cu('hexid','feet','Cold Feet','-2 the next time you run away.',[['pers']],{pers:{run:-2,once:1}});
cu('hexsmall','hole','Bag with a Hole','Lose a small item of your choice.',[['pick','small']]);
cu('l4','correct','A Small Correction','Lose the item you have that is worth the most gold. With no item, lose a level.',[['rich',1]]);
i('stompy','bear','Bear-Proof Boots','foot',3,600,'Not for Elves.',{req:'!elf'});
i('halberd','law','Long Fork of the Law','2h',3,500,'A pole.',{tags:['pole']});
i('zaphat','cunning','Pointy Hat of Cunning','head',3,600,'Thieves only.',{req:'thief'});
i('wildfire','lit','Walking Staff, Lit','2h',4,600,'Wizards only. Fire and flame.',{req:'wizard',tags:['fire']});
i('buzzsaw','wheel','Wheel of Blades','2h',7,900,'Needs three hands.',{big:true,hands:3});
i('shinhammer','sorry','Sorry Hammer','2h',3,500,'+5 instead for Clerics.',{tb:{k:'cleric',b:5}});
i('rapier','short','Suspiciously Short Sword','1h',1,300,'+4 instead for Halflings.',{tb:{k:'halfling',b:4}});
i('mace','kind','Mace of Kind Words','1h',2,400,'+4 instead in a fight with undead.',{vu:2});
i('snackstick','sausage','Sausage of Authority','1h',2,300,'+4 instead for Orcs.',{tb:{k:'orc',b:4}});
i('antler','hunt','Antlers of the Hunt','head',3,500,'Rangers only.',{req:'ranger'});
i('headband','barely','Barely Visible Hat','head',1,500,'+1 to run away.',{run:1});
i('wallshield','squire2','Squire Shield','1h',3,500,'Not for Halflings.',{req:'!halfling'});
i('jerkin','paper','Paper Armor','armor',1,100,'Good against paper.');
i('gooey','stretch','Stretchy Chainmail','armor',3,600,'Not for Orcs.',{req:'!orc'});
i('stubby','spiky','Spikes on Everything','armor',4,800,'Dwarves only.',{big:true,req:'dwarf'});
i('kneecaps','rockets','Knee Rockets','-',1,400,'+1 to run away.',{run:1,tags:['below']});
i('porter','bag2','Bag of Far Too Much','-',0,500,'You may carry 1 extra Big item.',{bigx:1});
i('pole','third','The Third Hand','-',1,600,'One extra hand while you wear it.',{xh:1});
i('grater','plenty','Grater of Plenty','1h',1,500,'Win a fight on your turn: 1 extra treasure.',{trw:1});
i('hotsauce','burning','…Currently Burning','-',3,400,'A booster: fix it to one weapon you have. It stays there for good. Fire and flame.',{att:'weapon',tags:['fire'],pub:1});
i('cudgel','face','…with a Face Carved In','-',2,300,'A booster: fix it to one weapon you have. It stays there for good.',{att:'weapon',pub:1});
i('title','plate3','Steed Licence','-',2,300,'For the steed you ride. It stays on that steed for good.',{req:'steed',gear:1,pub:1});
o('courage','holy','Fizzy Holy Water',2,300,'+2 to either side, or +6 for the heroes against undead.',{vu:4});
o('dart','shot','Lucky Shot',5,500,'+5 to either side in any fight.');
o('sour','sour2','Sour Surprise',0,300,'Every monster boost in this fight comes off.',{sp:'strip'});
o('snooze','snore','Snore in a Bottle',0,400,'Halve the level of one monster in the fight, rounded up.',{sp:'shrink'});
o('cizzy','canteen','Canteen of Nonsense',3,200,'+3 to either side in any fight.');
o('paste','oily','Slippery Paste',0,200,'When you are losing: +3 to run away in this fight.',{sp:'legs'});
dt('pile','tale','A Very Tall Tale','On your turn: if nobody has a lower level, go up a level. If not, draw a treasure.',[['upLow',1]]);
dt('favor','small','A Small Blessing','On your turn: throw off every curse that sits on you, then draw a treasure.',[['cure'],['drawt',1]]);
dt('hexsex','places','Trade Places','On your turn, pick a rival and swap hands with them.',[['rival','swap']]);
l('l5','last','Read the End First');
l('nerd','flatter','Flatter the Referee');
l('l9','joke','Laugh at Yourself');
l('lantern','wish','Make a Quiet Wish');
l('hexmirror','mirror2','Wink at a Mirror');
})();
// ---- two more dungeons: the published deck has 20 ----
DUNS.push(
 {k:'stairs',n:'The Crowded Stairs',pic:'horde',mon:3,tr:1,tag:'monsters +3, +1 treasure',x:'Every monster is 3 stronger. Every won fight gives 1 extra treasure.'},
 {k:'luggage',n:'The Luggage Room',pic:'porter',hand:2,win:1,tag:'one more level to win',x:'One more level to win, as long as this is open. Everyone may hold 2 more cards.'});
DUNS.slice(-2).forEach(d=>{d.slot='xe-dun-'+d.k;DUN[d.k]=d});
// the hand card's rule in at most 50 characters, for the cards above whose text is longer (short.js adds them to SHORT)
const SHORTY={'xa-gate':'+4 against anyone wearing a Big item.','xa-hugger':'+4 if you have no helper.','xa-buffet':'Beat it alone, no bonuses: one extra level.','xa-dug':'+5 to a monster, undead now. 1 more treasure.','xb-back':'+5 to a monster, undead now. 1 more treasure.','xa-broke':'+3 to a monster, and 1 less treasure.',
'xa-cousins':'+10 to a monster, and 2 more treasures.','xb-dragon':'+10 to a monster, and 2 more treasures.','xc-hungry':'+10 to a monster, and 2 more treasures.','xd-two':'+10 to a monster, and 2 more treasures.','xa-strike':'A card in play leaves the game.',
'xa-gamble':'Roll: 1-2 lose a level, 3+ treasure, 5+ two.','xb-casino':'Roll: 1-2 lose a level, 3+ treasure, 5+ two.','xa-giving':'Your next win: no treasure.','xa-fake':'Your best item does nothing now.','xd-correct':'Lose your dearest item. With none, a level.',
'xa-giant':'+6 instead against level 10 and up.','xa-yard':'Throw away an item, draw 2 treasures.','xa-updraft':'Caught? You get away from that monster.','xb-drummer':'Leaves level 4 or lower alone. -4 for a Bard.','xb-sad':'-5 to a monster. Same treasure.','xd-soft':'-5 to a monster. Same treasure.',
'xb-snob':'+2 to a monster. +6 against a Wizard or Bard.','xb-takeaway':'One monster leaves, its treasure stays.','xb-royal':'+2 to either side. Heroes +5 against undead.','xb-last':'Your best item counts 3 times. Only a 6 saves it.','xb-give':'Take a random card from a rival’s hand.','xc-hunter':'Take a random card from a rival’s hand.',
'xc-guide':'+1, or +3 from monster level 10.','xc-cook':'A hireling. +2 to run away.','xc-priest':'Stops rivals’ curses. Holds a Cleric item.','xc-retired':'A hireling. You may hold 1 more card.','xc-stare':'+4 against level 7 and up. Spares levels 1-3.','xc-deadline':'Undead. Flee and you lose a level.',
'xc-unseen':'+5 to a monster, and -1 to run from it.','xc-proof':'+2 to a monster, or +8 against a Wizard.','xc-half':'-5 to a monster, and 1 less treasure.','xc-cousin':'Lose your race. Take a discarded one, if any.','xc-mirrorp':'The fighter changes sex: -5 in this fight.','xc-shower':'Halve the level of one monster.','xd-snore':'Halve the level of one monster.',
'xc-box':'A Cleric: +1 level. Others: a treasure.','xd-cliff':'You may walk past. Halflings must fight.','xd-allergy':'Leaves level 5 or lower alone. +3 against riders.','xd-rained':'+5 to a monster, or +8 against a Ranger.','xd-broody':'Lose your headgear. With none, lose a level.','xd-burning':'For one weapon. Fire and flame.',
'xd-holy':'+2 to either side. Heroes +6 against undead.','xd-tale':'Lowest level? +1 level. If not, a treasure.','xd-small':'Throw off all your curses, draw a treasure.','xd-places':'Swap hands with a rival.'};
