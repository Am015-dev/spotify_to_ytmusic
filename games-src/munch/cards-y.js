// ---------- the rest of the five expansions: fills them up to the number of cards of the published sets, set by set. ----------
// Same form as cards-x.js. pub:2 = effect and numbers published; pub:1 = the effect (or what the card is for) is public, the numbers are ours; no pub = our own design.
// New fields: att = item booster, tb = better bonus for one race or class, vu / vh = extra bonus against undead / level 10 and up, xh = extra hands,
// hl = hold more cards, bigx = one more Big item, trw = extra treasure for a win, und = makes undead, do = what a special card does (engine.js applyOp).
// These sets hold a card of the other sets' races and classes, whichever switches are on.
for(const e in XCOPY)XCOPY[e]=XCOPY[e].map(x=>Array.isArray(x)?x[0]:x);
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
e('hugjuice','cuddly','Far Too Cuddly',-5,0,'-5 to a monster, and +1 to run away from it.',{runm:1});
e('l8','broke','Flat Broke',3,-1,'+3 to a monster. If it is beaten, 1 less treasure (never below 1).');
e('mixed','cousins','And All the Cousins',10,2,'+10 to a monster. If it is beaten, 2 more treasures.');
d('loophole','strike','Struck Off the List','Any time: pick a monster in the fight, a rival’s item or hireling, or a curse on you. It is gone. No treasure.',[['zap']],{any:1,need:'zap',pub:1});
d('weighted','gamble','Roll for Trouble','On your turn, roll. 1-2: lose a level. 3-4: draw a treasure. 5-6: draw 2.',[['gamble']]);
d('hexcrisis','map','Map on a Napkin','On your turn, draw 2 door cards.',[['drawd',2]]);
cu('hexgrab','giving','Season of Giving','Give a small item of your choice to the lowest-level rival.',[['gift']]);
cu('hextax','fake','Honest Appraisal','Lose the item you have that is worth the most gold. With no item, lose a level.',[['rich',1]]);
cu('hexsmall','pocket','Fast-Handed Friend','Lose a small item of your choice.',[['pick','small']],{pub:1});
cu('porter','fee','Heavy Luggage Fee','Lose a Big item of your choice.',[['pick','big']],{pub:1});
cu('twins','ghosts','Afraid of the Dark','-3 in your next fight.',[['pers']],{pers:{str:-3,once:1}});
cu('borrow','fingers','Tiny Fingers','Lose every item that needs two hands.',[['twohand']]);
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
i('buzzsaw','spikes2','…with Extra Spikes','-',3,400,'A booster: counts only while you wear a weapon.',{att:'weapon',pub:1});
i('kneepads','quilt','Quilted Lining','-',2,300,'A booster: counts only while you wear armor.',{att:'armor'});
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
})();
