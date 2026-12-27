// ---------- expansion d, "Wild Things": the printed box (facts: content/x4.json; tests: wilds-test.js). Names and wording are ours. ----------
// Loaded after songs.js. The older cards of this letter left the box (own:1). Rules that engine.js has no hook for wrap its functions here.
// Hero marks: tall = grown to human size, xlegs = two footgear, xthumb = extra hands for good, xcoot = the next run-away roll fails, yank = things just discarded.
(function(){const {m,i,o,cu,l,reg,bo,sx}=PSET('d');
for(const c of CARDS)if(c.x3==='d')c.own=1;
const first=CARDS.length;
// ---- door: race/class, hirelings, steeds ----
reg({ref:'p-badge',pic:'elf',d:'door',t:'class',cls:'ranger',n:'Trail Scout Badge',cp:6,x:'Tame a monster: drop your steed, discard cards equal to its treasures. That is its bonus as your steed. +2 when you help in a fight.'});
reg({ref:'p-mule',pic:'porter',d:'door',t:'special',sp:'hire',n:'Backpack Mule Impostor',b:0,g:500,item:1,mule:1,x:'A hireling, not a steed. It believes it is one: steed gear works on it. You may still ride a real steed.'});
reg({ref:'p-intern',pic:'p-stick',d:'door',t:'special',sp:'hire',n:'Flaming Stick Intern',b:3,fire:1,x:'A hireling: +3. While it serves you, your attacks count as fire.'});
const steed=(pic,ref,n,b,g,x,z)=>reg(Object.assign({ref,pic,d:'door',t:'item',steed:1,slot:'steed',hands:0,big:true,n,b,g,x},z));
steed('p-ptero','p-doormat','Airborne Doormat',2,700,'A steed: +2, +1 to run away. Somebody fighting beside you also gets +1 to run away.',{run:1,carpet:1});
steed('p-arms','p-legs8','Eight-Legged Chauffeur',2,500,'A steed: +2 and +1 to run away.',{run:1});
// ---- door: monsters ----
m('p-lemming','p-drumstick','Haunted Drumstick',1,1,'Undead. +3 against Trail Scouts.','You are scared chicken. Lose 1 level.',[['lvl',1]],{undead:true,vs:[{cls:'ranger',b:3}]});
m('p-clowns','p-troupe','Graveyard Giggle Troupe',16,4,'Undead. -2 against Wizards and Bards. -5 if you attack with fire.','Lose your headgear. If you have none, you die laughing.',[['headOrDie']],{lv:2,undead:true,vs:[{any:['wizard','bard'],b:-2},{tag:'fire',b:-5}]});
m('p-monkeys','p-blue','Tiny Blue Menaces',12,3,'Demons. +2 against Clerics, -3 against Trail Scouts.','Lose your footgear.',[['item','footW']],{vs:[{cls:'cleric',b:2},{cls:'ranger',b:-3}]});
m('rooster','p-lizrooster','Shrieking Lizard Rooster',10,3,'+2 against Bards.','You are petrified: lose 1 level or skip your next turn, your choice.',[['wildStone']],{vs:[{cls:'bard',b:2}]});
m('p-lich','p-yurt','Angry Yurt Spectre',10,3,'Undead. +2 against Trail Scouts, +3 against Warriors.','Give one card to each Cleric in play.',[['wildTithe',0]],{undead:true,vs:[{cls:'ranger',b:2},{cls:'warrior',b:3}]});
m('p-judge','p-owl','Sir Hoots-a-Lot',6,2,'+3 against Trail Scouts, +2 against Warriors.','It flies off with your helmet. Lose your headgear.',[['item','headW']],{vs:[{cls:'ranger',b:3},{cls:'warrior',b:2}]});
m('p-pig','p-beef','Confused Beefhead',15,4,'+1 to run away. -2 against Warriors and Trail Scouts.','Lose 1 level, 1 item of your choice and 1 card from your hand.',[['lvl',1],['loseany',1],['handpick',1]],{lv:2,runm:1,vs:[{cls:'warrior',b:-2},{cls:'ranger',b:-2}]});
m('p-suit','p-cyclops','One-Eyed Accountant',19,5,'-2 against Thieves. Does not chase anyone of level 5 or lower.','You are flattened: death.',[['death']],{lv:2,nop:5,vs:[{cls:'thief',b:-2}]});
m('p-shade','p-jackal','Jackal-Faced Undertaker',20,5,'Undead demon. +3 against Clerics. Won’t chase level 4 or lower, except Clerics.','Lose 2 levels and die.',[['lvl',2],['death']],{lv:2,undead:true,nop:4,nopc:1,vs:[{cls:'cleric',b:3}]});
m('p-turtle','p-shell','Haunted Half-Shell',5,2,'Undead. +2 against Wizards and Trail Scouts.','You jump out of your armor in fright. Lose your armor.',[['item','armorW']],{undead:true,vs:[{any:['wizard','ranger'],b:2}]});
m('p-germ','p-gnat','Short-Circuit Gnat',17,4,'+3 against Elves. Armor gives no protection here. Won’t chase level 3 or lower.','Your cards are on fire: discard your whole hand.',[['hand','all']],{lv:2,nop:3,sp:'wildbare',vs:[{race:'elf',b:3}]});
m('p-teeth','p-dentures','Chompy Dentures',7,2,'+3 against Wizards. Anyone holding a rock may throw it away to kill this monster.','Discard one item worth at least 600 gold, or lose 1 level.',[['wildRich']],{sp:'wildchew',vs:[{cls:'wizard',b:3}]});
m('p-snakes','p-mud','Sludge Slam Champion',3,1,'+4 against female characters, +2 against Elves.','The mud never washes out. Lose your armor.',[['item','armorW']],{vs:[{sex:'f',b:4},{race:'elf',b:2}]});
m('p-typo','p-caller','Dinnertime Cold Caller',3,1,'+3 against Bards.','Maddening calls: lose 1 level.',[['lvl',1]],{vs:[{cls:'bard',b:3}]});
m('p-orcsword','p-grunt','Tablet-Toting Grunt',9,3,'+3 against Orcs, -2 against Dwarves.','Discard the item that gives you the biggest bonus (a sacrifice to chaos).',[['item','best']],{vs:[{race:'orc',b:3},{race:'dwarf',b:-2}]});
m('p-druid','p-mystic','Mulch Mystic',14,4,'+3 against Elves and Trail Scouts. Elf potions count triple in this fight.','His strong brew costs you your class.',[['cls']],{sp:'wildmulch',vs:[{race:'elf',b:3},{cls:'ranger',b:3}]});
m('pergola','p-pillar','Pillar Turtle Deity',1,1,'Clerics’ items count double against it.','Show your hand. The lowest-level player takes one card; a tie is rolled for.',[['wildShow']],{sp:'wildholy'});
m('p-trio','p-pests','Trio of Pointy Pests',13,3,'+2 against Trail Scouts and Bards, -2 against Orcs.','Discard three items of your choice worth at least 300 gold in total.',[['wildThree',0,0]],{vs:[{any:['ranger','bard'],b:2},{race:'orc',b:-2}]});
m('p-slug','p-gremlin','Gloopy Gremlin',1,1,'+2 to run away (it is slow).','It sits on you. The players on your right and left each draw a card from your hand.',[['grab']],{runm:2});
m('p-demon','p-thumb','Cosmic Thumbs-Down',18,4,'Win and you get 1 extra hand for good. Won’t chase anyone of level 4 or lower.','It grabs your steed: discard it. With no steed, lose 2 levels.',[['steedOr',2]],{lv:2,nop:4});
m('p-fowl','p-bunny','Dust Bunny Tyrant',2,1,'+2 against Halflings and Dwarves.','Discard one small item.',[['pick','small']],{vs:[{race:'halfling',b:2},{race:'dwarf',b:2}]});
m('p-aunt','p-flame','Referee’s Old Flame',4,2,'+4 against male characters.','Women lose 1 level. Men change sex and have -5 in their next fight.',[['wildFlame']],{vs:[{sex:'m',b:4}]});
m('p-pie','p-sidedish','Angry Side Dish',8,2,'-2 against Elves and Halflings.','Lose your race.',[['race','all']],{vs:[{race:'elf',b:-2},{race:'halfling',b:-2}]});
m('p-book','p-siblings','Storytime Siblings',2,1,'Each rival may play a monster from hand: +5 each. +2 against Bards.','They publish a tale about your cowardice. Lose 1 level.',[['lvl',1]],{sp:'wildstory',vs:[{cls:'bard',b:2}]});
m('p-tourist','p-harold','Honest Hoof Harold',4,2,'+3 against Thieves. Or don’t fight: take the top steed in the discards and pay 3 cards for it.','Your steed is repossessed. Discard it.',[['steedOr',0]],{sp:'wildsell',vs:[{cls:'thief',b:3}]});
m('p-nod','p-cooties','Cube Cooties',2,1,'+3 against Dwarves and Halflings.','Your next run-away roll fails, unless a curse-cancelling ring removes this.',[['wildCoot']],{vs:[{race:'dwarf',b:3},{race:'halfling',b:3}]});
m('p-beard','p-molar','Molar Collector',5,2,'+2 against Orcs, -2 against Thieves.','Nothing happens if you have headgear. Otherwise lose 2 levels.',[['wildMolar']],{vs:[{race:'orc',b:2},{cls:'thief',b:-2}]});
// ---- door: monster boosts, curses, the rest ----
bo('p-asleep','p-puffed','Puffed-Up',-5,-1,'-5 to a monster. If it is beaten, 1 treasure less (never below 1).');
bo('p-snicker','p-grin','Smug Grin',5,1,'+5 to a monster. Beaten: 1 more treasure. Not beaten: -1 to run away from it.',{runm:-1});
bo('p-hydra','p-noggin','Double-Noggin',0,0,'The monster’s level is doubled, and so are the boosts on it. Beaten, it gives twice the treasure.',{twin2:1});
cu('p-lace','p-role','Stuck in Your Role','You can’t play new races or classes, or discard yours, until you shake this off.',[['pers']],{pers:{stuck:1}});
cu('p-pack','p-bag','Handbag With Appetite','You have one hand fewer until you get rid of this curse.',[['pers']],{pers:{hand:-1}});
cu('p-rain','p-pebble','Pebble for Your Trouble','Every rival draws a treasure. You get a rock: a small single-use item, +1 to either side in any fight.',[['wildPebble']]);
cu('p-knees','p-toe','Stubbed Genie Toe','Lose the footgear you are wearing.',[['item','footW']]);
cu('p-panic','p-ferret','Ferret Forecast','Lose your class.',[['cls']]);
cu('p-hats','p-hattrick','Genie’s Hat Trick','Lose the headgear you are wearing.',[['item','headW']]);
cu('p-stab','p-pins','Pincushion Pal','Lose 1 level.',[['lvl',1]]);
cu('p-newrules','p-patch','Totally Fair Patch Notes','The lowest-level players gain 1 level. Then those with no bonus items gain 1. You gain nothing.',[['wildPatch']]);
cu('p-casino','p-dice','Favorite Die Goes Missing','Lose 1 level. (Your real lucky die, if you have one, stays put away until the game ends.)',[['lvl',1]]);
sx('door','p-pet','p-ribbon','wild-ribbon','Everyone Gets a Ribbon','In any fight: race and sex items give nothing, and monsters lose their race and sex modifiers.');
// ---- treasure: items ----
const wilIt=(pic,ref,n,slot,b,g,x,z)=>i(pic,ref,n,slot,b,g,x,z);
wilIt('p-feet','p-skates','Sanctified Skates','-',2,500,'+2. In a fight with undead, discard up to 3 cards, +3 each.',{slot:'foot',saint:1});
wilIt('p-fuses','p-cable','Zappy Jumper Cable','1h',3,300,'+3. Men only.',{req:'male'});
wilIt('p-palm','p-palms','Toasty Palms','-',0,0,'+3 for every hand you are not using for anything else. No gold value.',{freeh:1});
wilIt('p-hare','p-halo','Hamster-Powered Halo','-',1,300,'+1. Draw 1 extra treasure for each undead you beat with it.',{slot:'head',halo:1});
wilIt('p-bells','p-maraca','Last-Gasp Maraca','2h',3,600,'+3. Not for Trail Scouts.',{req:'!ranger'});
wilIt('p-lyre','p-doorbell','Crypt Doorbell','1h',2,500,'+2. In a fight with undead, discard up to 3 cards: each gives the monsters +2.',{bell:1});
wilIt('p-mallet','p-flail','Grumpy Gourd Flail','1h',4,600,'+4. Trail Scouts only.',{req:'ranger'});
wilIt('p-buzzer','p-longshot','Overachieving Longshot','2h',3,600,'+3. Trail Scouts only. You run away without rolling.',{req:'ranger',farshot:1});
wilIt('p-boots','p-paws','Grizzly Slippers','-',2,500,'+2. Clumsy feet, not shoes: nothing that affects footgear can take them.',{slot:'foot',paws:1});
wilIt('p-ring','p-brooch','Octo-Arm Brooch','-',0,700,'You have 1 extra hand.',{xh:1});
wilIt('p-stick','p-poker','Stubby Poker','1h',1,300,'+1.');
wilIt('p-lamp','p-gourd','Jack-o-Lid','-',2,400,'+2.',{slot:'head'});
wilIt('p-fork','p-kebab','Kebab of Negotiation','1h',2,300,'+2. Failed to run away? Feed it to the monster and roll again.',{kebab:1});
wilIt('p-tree','p-trunk','Whole Entire Tree','2h',5,600,'+5. Big. Trail Scouts only.',{req:'ranger',big:true});
wilIt('p-axe','p-chopper','Sweeping Goodwill Chopper','1h',2,500,'+2. Or discard it: +3 for heroes in a fight you are not in. If they still lose, -1 to run.',{chop:1});
wilIt('p-sword','p-slicer','Triple-Grip Slicer','2h',10,900,'+10. Big. Takes three hands.',{hands:3,big:true});
wilIt('p-bare','p-cactus','Cactus Couture','-',3,300,'+3. Women only.',{req:'female'});
wilIt('p-mailkini','p-ringmail','Stretchy Ringmail','armor',3,500,'+3.');
wilIt('p-oil','p-persuader','Big Flat Persuader','2h',5,600,'+5. Big.',{big:true});
wilIt('p-fish','p-lance','Fishstick Lance','2h',4,500,'+4, or +6 if you have a steed.',{lance:1});
wilIt('p-ale','p-plate','Birthday Bash Breastplate','armor',1,300,'+1.');
wilIt('p-garage','p-dumpster','Dumpster Couture','armor',2,400,'+2. When it is discarded, each player in turn may discard a card to take it.',{dumpster:1});
wilIt('p-ears','p-cap','Now-You-See-It Cap','-',2,500,'+2.',{slot:'head'});
wilIt('p-frost','p-buckler','Frozen Buddy Buckler','1h',2,500,'+2.');
wilIt('p-horse','p-sneakers','Pony Sneakers','-',1,600,'+1. Footgear or a steed: switch on your own turn. As a steed it is not Big.',{slot:'foot',pony:1});
// ---- treasure: boosters and steed gear ----
wilIt('p-grips','p-versatile','Weirdly Versatile','-',0,null,'Fix it to footgear or headgear: that item counts as either one. Switch on your own turn.',{att:'headgear or footgear',versa:1});
wilIt('p-boil','p-crispy','Extra Crispy','-',2,null,'Fix it to an item with a bonus that does not burn: +2 more, and it is fire.',{att:'item that does not burn yet',tags:['fire']});
wilIt('p-shiny','p-tags','Show-Off Tags','-',1,100,'For a steed with a combat bonus: 1 more. It goes where the steed goes.',{req:'steed',gear:1,needb:1});
wilIt('p-pepper','p-paint','Go-Faster Paint','-',0,0,'For a steed: +1 to run away. It goes where the steed goes.',{req:'steed',gear:1,run:1});
wilIt('p-dancers','p-sister','Dashboard Sister','-',0,0,'For a steed: curses do not work on it. It goes where the steed goes.',{req:'steed',gear:1,shield:1});
// ---- treasure: one-shots ----
o('p-kick','p-bullseye','Bullseye Moment',0,null,'Any fight: all items with a combat bonus count double in it. Single-use items do not.',{sp:'p1o',p1:'wild-double'});
sx('tr','p-holy','p-hug','wild-hug','Group Hug From Above','Play at any time: all curses leave all players.');
o('p-nod','p-crone','Cackling Crone',3,null,'+3 to either side in any fight.');
o('p-caltrops','p-shovel','Stake and Shovel',0,null,'Any fight: get rid of one undead at once. Nobody gets anything for it.',{sp:'p1o',p1:'wild-stake'});
o('p-royal','p-seltzer','Fizzy Blessed Seltzer',2,100,'+2 to either side, +4 against undead. Never for undead. A potion.',{vu:2,po:1,holy:1});
sx('tr','p-return','p-retriever','wild-back','Boingy Retriever','Just discarded an item, even a single-use one? Discard this instead to yank it back.',{g:500});
o('p-fop','p-noble','Tall-Tale Nobleman',10,null,'+10, only for the heroes. If they win, 1 treasure fewer.',{sp:'p1o',p1:'wild-noble'});
o('p-chow','p-dumpling','Thinker’s Dumpling',5,400,'+5 to either side in any fight.');
o('p-barmaid','p-smoothie','Bullfighter Smoothie',3,300,'+3 to either side in any fight. A potion.',{po:1});
o('p-tin','p-biscuit','Chewy Iron Biscuit',3,200,'+3 to either side in any fight.');
// ---- treasure: go up a level, and the rest ----
l('l1','p-backstory','Ten-Volume Backstory');
l('l2','p-fizznose','Fizz Out the Nostrils','Go up a level. Or, at any time, make any player lose 1 level, even one about to win.',{snort:1});
l('l3','p-giggle','Referee Giggle Fit');l('l4','p-deadbird','Dead Bird Comedy Applause');l('l5','p-shush','Shush the Table');l('l6','p-fresh','Fresh Meat Referee');l('l7','p-flushed','Flushed Out Shortcut');
sx('tr','p-ears','p-member','wild-member','Exclusive Membership','On your turn, if only you have some race or class: nobody else can become it. Lost with that race or class.');
sx('tr','p-up','p-legday','wild-legs','Leg Day Miracle','Halfling or Gnome: grow tall, monsters get nothing against your race. Anyone else: a second pair of legs, so two footgear.');
for(const c of CARDS.slice(first))c.pub=2;
})();
XCOPY.d=['elf','dwarf','halfling','mixed','double','loophole','uninvited','uninvited','weighted','undoring','undoring','xa-orc','xb-gnome'];
{const j=XOUT.findIndex(e=>e.k==='d');if(j>=0){const e=XOUT.splice(j,1)[0],k=EXPS.findIndex(x=>x.k>'d');EXPS.splice(k<0?EXPS.length:k,0,e)}}
// ---- cards with two faces: the key with a '~' is the same card counted the other way; G.C[id] says which face is up ----
const wildFace=(k,z)=>Object.defineProperty(DEF,k+'~',{value:Object.assign({},DEF[k],{k:k+'~'},z),enumerable:false,configurable:true});
// boxes loaded after this file bring headgear and footgear too: cellars.js, the last box, calls this again
function wildFaces(){for(const k of Object.keys(DEF)){const c=DEF[k];if(!DEF[k+'~']&&c.t==='item'&&!c.steed&&!c.att&&!c.gear&&!c.pony&&(c.slot==='head'||c.slot==='foot'))wildFace(k,{slot:c.slot==='head'?'foot':'head'})}}
{const face=wildFace;wildFaces();
  face('xd-p-sneakers',{steed:1,slot:'steed',big:false});
  face('xd-p-pebble',{t:'oneshot',n:'Your Pebble',b:1,g:null,cb:1,rock:1,x:'A rock. Single use: +1 to either side in any fight.',ops:undefined})}
ATT['headgear or footgear']=c=>(c.slot==='head'||c.slot==='foot')&&!c.steed&&!c.pony;
ATT['item that does not burn yet']=c=>!(c.tags&&c.tags.includes('fire'));
const wildBase=id=>G.C[id].replace(/~$/,'');
const wildWears=(p,f)=>eqItems(p).find(id=>cd(id)[f]);
const wildRace=c=>[].concat(c.req||[],c.req1||[]).some(k=>k==='male'||k==='female'||k==='human'||RACES.includes(k));
let wildCursing=false;
// ---- rules that sit on top of the engine ----
{const bonus=itemBonus;itemBonus=(p,cb)=>{const full=bonus(p,cb);if(!cb)return full;const n=(cb.wildDouble?1:0)+(special(cb,'wildholy')&&isCls(p,'cleric')?1:0);if(!n)return full;const eq=p.eq;p.eq=[];const none=bonus(p,cb);p.eq=eq;return full+(full-none)*n}}
{const x=P1.itemX;P1.itemX=(p,e,c,cb)=>{let b=x.call(P1,p,e,c,cb);if(c.lance&&steedId(p)!=null)b+=2;
  if(c.freeh){const used=p.eq.filter(q=>q.on&&own(q)&&q.to==null).reduce((a,q)=>a+handsOf(p,cd(q.id)),0);b+=3*Math.max(0,handCap(p)-used)}return b}}
{const no=P1.noItem;P1.noItem=(p,c,cb)=>no.call(P1,p,c,cb)||!!cb&&(c.slot==='armor'&&special(cb,'wildbare')||!!cb.ribbon&&wildRace(c))}
{const side=P1.side;P1.side=(f,cb)=>side.call(P1,f,cb)+(cb.help===f.i&&isCls(f,'ranger')?2:0)}
{const hit=vsHit;vsHit=(p,v,h)=>{if(G.cb&&G.cb.ribbon&&(v.race||v.sex||v.human))return false;if(p.tall&&v.b>0&&(v.race==='halfling'||v.race==='gnome'))return false;
  if(v.tag==='fire'&&hires(p).some(c=>c.fire))return true;return hit(p,v,h)}}
{const pm=persMod;persMod=(p,k)=>pm(p,k)+(k==='hand'?p.xthumb||0:0)}
{const off=curseOff;curseOff=(p,e)=>cd(e.id).paws&&!p.curse.some(id=>{const q=cd(id).pers;return q&&q.fake&&e.fk===id})?false:off(p,e)}
{const pool=itemPool;itemPool=(p,what)=>pool(p,what).filter(id=>!(/^(foot|footW|below)$/.test(what)&&cd(id).paws)&&!(wildCursing&&cd(id).steed&&wildShield(p)))}
const wildShield=p=>p.eq.some(e=>cd(e.id).shield);
{const ap=applyOp;applyOp=(p,op,src)=>{const was=wildCursing;wildCursing=src!=null&&!!cd(src)&&cd(src).t==='curse';try{return ap(p,op,src)}finally{wildCursing=was}}}
{const ds=dropSteed;dropSteed=(p,why,main)=>wildCursing&&wildShield(p)?(lg(p.i,`${p.nm}’s steed shrugs off the curse.`),true):ds(p,why,main)}
{const eq=equipWhy;equipWhy=(p,id,ignore)=>{const w=eq(p,id,ignore);if(w!=='you already wear footgear'||!p.xlegs)return w;const worn=p.eq.filter(x=>x.on&&x.id!==id&&x.id!==ignore&&own(x)&&x.to==null&&cd(x.id).slot==='foot');return worn.length<2?eq(p,id,worn[0].id):w}}
// the mule that thinks it is a steed: gear may be fixed to it
{const host=hostsFor;hostsFor=(p,c)=>{let h=host(p,c);if(c.gear&&p.hire!=null&&cd(p.hire).mule)h=h.concat(p.hire);return c.needb?h.filter(id=>(cd(id).b||0)>0||cd(id).t==='monster'):h}}
{const sync=syncKids;syncKids=p=>{const mule=p.hire!=null&&cd(p.hire).mule?{id:p.hire,on:true}:null;if(mule)p.eq.push(mule);try{sync(p)}finally{if(mule)p.eq.splice(p.eq.indexOf(mule),1)}}}
{const leave=leaveHire;leaveHire=(p,keep)=>{if(p.hire!=null&&cd(p.hire).mule)kidsGo(p,p.hire);leave(p,keep)}}
{const inv=checkInvariants;checkInvariants=()=>inv().filter(v=>!G.pl.some(p=>p.xlegs&&v===`${p.nm} wears two foot`||p.hire!=null&&cd(p.hire).mule&&p.eq.some(e=>e.to===p.hire&&v===`${p.nm}: ${cname(e.id)} is fixed to nothing`)))}
{const run=P1.run;P1.run=(p,cb)=>run.call(P1,p,cb)+(cb&&fighters(cb).some(f=>f!==p&&steedIds(f).some(id=>cd(id).carpet))&&fighters(cb).includes(p)?1:0)}
{const fall=askFall;askFall=()=>{for(const r of G.cb.runs)if(wildWears(P(r.w),'farshot'))r.auto=true;fall()}}
{const md=mdef;mdef=m=>{const c=md(m);if(!c.nopc||!G.cb||!G.cb.runs)return c;const r=G.cb.runs.find(x=>!x.done);return r&&isCls(P(r.w),'cleric')?Object.assign({},c,{nop:0}):c}}
{const got=caught;caught=r=>{const p=P(r.w),id=!r.kebab&&wildWears(p,'kebab');if(id!=null&&id!==false){r.kebab=1;choose(p.i,'p1',['Feed it the kebab, roll again','Keep it'],{k:'p1',f:'wildKebab',run:G.cb.runs.indexOf(r),id},'Caught! Offer your kebab?');return}got(r)}}
{const rl=roll;roll=r=>{const p=P(r.w);if(!p.xcoot)return rl(r);p.xcoot=0;r.r=0;r.mod=0;r.ok=false;lg(p.i,`${p.nm} has the cooties: the run-away fails.`);caught(r)}}
{const tr=monTr;monTr=(m,cb)=>tr(m,cb)*(m.enh.some(id=>cd(id).twin2)?2:1)}
{const mon=P1.mon;P1.mon=(m,cb,c,enh)=>mon.call(P1,m,cb,c,enh)+(enh.some(id=>cd(id).twin2)?(m.half?Math.ceil(c.lvl/2):c.lvl)+enhSum(enh).b:0)}
{const won=P1.won;P1.won=cb=>{won.call(P1,cb);const dead=cb.mons.map(m=>[mdef(m),undeadM(m)]).concat(cb.killed.filter(k=>k.kill).map(k=>[k.def,k.def.undead]));
  for(const f of fighters(cb))if(wildWears(f,'halo')){const n=dead.filter(x=>x[1]).length;if(n){lg(f.i,`The halo pays: ${n} extra treasure.`);drawTo(f,'treasure',n)}}
  if(dead.some(x=>x[0].k==='xd-p-thumb')){const f=P(cb.who);f.xthumb=(f.xthumb||0)+1;lg(f.i,`${f.nm} grows an extra hand, for good.`)}}}
{const gain2=gainLv;gainLv=(p,n,why,canWin)=>{if(canWin&&!p.dead&&p.lvl+n>=R.WIN&&p.lvl+n-1<R.WIN&&p.lvl>1)for(const o of alive()){if(o===p)continue;const id=o.hand.find(x=>cd(x).snort);if(id==null)continue;spend(o,id);loseLv(p,1);lg(o.i,`${o.nm} snorts fizz all over ${p.nm}: a level lost!`);break}return gain2(p,n,why,canWin)}}
{const one=playOneShot;playOneShot=(p,id,c,tgt)=>{const cb=G.cb,s=p.i;
  if(c.p1==='wild-double'){cb.wildDouble=1;cb.os.push({id,side:'p'});lg(s,`${p.nm} takes aim: items count double.`);after(s);return}
  if(c.p1==='wild-noble'){cb.pb+=c.b;cb.tr=(cb.tr||0)-1;cb.os.push({id,side:'p',by:s,v:c.b});lg(s,`${p.nm} brings in the nobleman: +${c.b} for the heroes, 1 treasure less.`);after(s);return}
  if(c.p1==='wild-stake'){const mm=cb.mons.splice(tgt,1)[0];discard(id);lg(s,`${p.nm} stakes ${mdef(mm).n}. Gone, with nothing to show for it.`);discard(mm.id);mm.enh.forEach(discard);if(!checkEmpty())reopen();return}
  const elf=c.sp==='elfwater'&&special(cb,'wildmulch');one(p,id,c,tgt);if(elf&&G.cb){G.cb.water+=2}}}
{const cbp=cbPlays;cbPlays=(s,id,c)=>{const l=cbp(s,id,c);return c.holy&&G.cb.mons.some(undeadM)?l.filter(m=>m.tgt!=='m'):l}}
// who may not become what: the club card
const wildClub=(k,me)=>G.pl.find(o=>o.i!==me&&(o.rank||[]).some(r=>cd(r.id).p1==='wild-member'&&cd(r.to).k===k));
const wildStuck=p=>persMod(p,'stuck')>0;
const wildTrait=id=>{const c=cd(id);return c.t==='race'||c.t==='class'};
{const pf=playsFor;playsFor=s=>pf(s).filter(m=>{if(m.act!=='play')return true;const c=cd(m.card);if(wildTrait(m.card))return !wildStuck(P(s))&&!wildClub(c.k,s);return !((c.sp==='half'||c.sp==='super')&&wildStuck(P(s)))})}
{const free=freeMoves;freeMoves=s=>{const l=free(s);return l.length&&wildStuck(P(s))?l.filter(m=>!(m.act==='drop'&&wildTrait(m.card))):l}}
// ---- what the cards with a text of their own do when played from the hand ----
{const plays=P1.plays,play=P1.play;
  P1.plays=(p,id,c,x)=>{const yes=a=>a?[{act:'play',card:id}]:[],cb=G.cb;switch(c.p1){
    case 'wild-double':return yes(x.inCb&&!cb.wildDouble);
    case 'wild-noble':return x.inCb?[{act:'play',card:id,tgt:'p'}]:[];
    case 'wild-stake':return x.inCb?cb.mons.map((m,j)=>({act:'play',card:id,tgt:j})).filter(q=>undeadM(cb.mons[q.tgt])):[];
    case 'wild-ribbon':return yes(x.inCb&&!cb.ribbon);
    case 'wild-hug':return yes((x.inCb||x.my&&calmPh())&&alive().some(o=>o.curse.length));
    case 'wild-legs':return yes((x.inCb||x.my&&calmPh()||G.phase==='setup')&&!p.tall&&!p.xlegs);
    case 'wild-member':case 'wild-back':return []}
    return plays.call(P1,p,id,c,x)};
  P1.play=(p,id,c)=>{const s=p.i;switch(c.p1){
    case 'wild-ribbon':discard(id);lg(s,`${p.nm}: everyone gets a ribbon. Race and sex count for nothing in this fight.`);G.cb.ribbon=true;reopen();return;
    case 'wild-hug':discard(id);lg(s,`${p.nm} hugs everyone: all curses are gone.`);for(const o of alive()){while(o.curse.length)discard(o.curse.pop());o.sexPen=false;o.xcoot=0}if(G.cb)reopen();return;
    case 'wild-legs':discard(id);if(isRace(p,'halfling')||isRace(p,'gnome')){p.tall=true;lg(s,`${p.nm} shoots up to human size.`)}else{p.xlegs=true;lg(s,`${p.nm} sprouts a second pair of legs.`)}if(G.cb)reopen();return}
    play.call(P1,p,id,c)}}
// ---- moves that are not a card from the hand. The act is the button text; the part before ':' says which. ----
function wildMoves(s){const p=P(s),cb=G.cb,out=[];if(!p||p.dead||!G.ex||!G.ex.d&&!p.eq.some(e=>cd(e.id).x3==='d'))return out;
  const fight=G.phase==='combat'&&cb&&(cb.stage==='act'||cb.stage==='others'),mine=fight&&(s===cb.who||s===cb.help),calm=calmPh()&&s===G.active,add=(act,card,tgt)=>out.push(tgt===undefined?{act,card}:{act,card,tgt});
  const pay=p.hand.concat(itemPool(p,'any'));
  if(fight){const bell=wildWears(p,'bell');if(bell!=null&&cb.mons.some(undeadM)&&(cb.used['xdb'+s]||0)<3)for(const id of pay)if(id!==bell)add('Ring the bell: monsters +2',id);
    const chop=wildWears(p,'chop');if(chop!=null&&!mine)add('Swing it for them: +3',chop);
    const rock=p.hand.find(id=>cd(id).rock);if(rock!=null)cb.mons.forEach((m,j)=>{if(mdef(m).sp==='wildchew')add('Throw the rock: it dies',rock,j)});
    if(s===cb.who&&cb.stage==='act'){const j=cb.mons.findIndex(m=>mdef(m).sp==='wildsell'),st=wildTopSteed();if(j>=0&&st!=null&&pay.length>=3)add(`Pay 3 cards for ${cname(st)}`,cb.mons[j].id,j)}}
  if(fight||calm||G.phase==='window'){const id=p.hand.find(x=>cd(x).snort);if(id!=null)for(const o of alive())if(!o.dead&&o.lvl>1)add(`Snort fizz: ${o.i===s?'you lose':o.nm+' loses'} a level`,id,o.i)}
  const ret=p.hand.find(id=>cd(id).p1==='wild-back');if(ret!=null&&(fight||calm))for(const id of p.yank||[])if(G.td.includes(id)||G.dd.includes(id))add(`Yank back ${cname(id)}`,ret,id);
  const ring=P1.ringOf(p);if(p.xcoot&&ring!==undefined&&(fight||calm))add('Use the ring on the cooties',ring);
  if(calm){const club=p.hand.find(id=>cd(id).p1==='wild-member');if(club!=null)for(const t of p.race.concat(p.cls))if(!alive().some(o=>o!==p&&o.race.concat(o.cls).some(x=>cd(x).k===cd(t).k)))add(`Claim it: only you are ${cname(t)}`,club,t);
    for(const e of p.eq){const c=cd(e.id);if(c.pony||p.eq.some(x=>x.to===e.id&&cd(x.id).versa))add(c.steed?'Count it as footgear':c.pony?'Count it as a steed':c.slot==='head'?'Count it as footgear':'Count it as headgear',e.id)}}
  return out}
const wildTopSteed=()=>{for(const z of [G.dd,G.td])for(let i=z.length-1;i>=0;i--)if(cd(z[i]).steed)return z[i];return null};
function wildFlip(p,id){const e=p.eq.find(e=>e.id===id);if(cd(id).pony&&!cd(id).steed)roomSteed(p,'only one steed each');
  G.C[id]=/~$/.test(G.C[id])?wildBase(id):G.C[id]+'~';const c=cd(id);e.on=!!c.steed;if(!c.steed&&!equipWhy(p,id))e.on=true;fixBig(p);syncKids(p);lg(p.i,`${p.nm} now counts ${c.n} as ${c.steed?'a steed':c.slot==='head'?'headgear':'footgear'}.`)}
function wildAct(m,s){const p=P(s),cb=G.cb,k=m.act.split(':')[0],id=m.card;
  if(k==='Ring the bell'){spend(p,id);cb.used['xdb'+s]=(cb.used['xdb'+s]||0)+1;cb.mb+=2;if(s!==cb.who&&s!==cb.help)note(cb.who,s,'boost');lg(s,`${p.nm} rings the doorbell: monsters +2.`);after(s)}
  else if(k==='Swing it for them'){loseCard(p,id,'swung for the heroes');cb.pb+=3;cb.runb=(cb.runb||0)-1;lg(s,`${p.nm} swings: +3 for the heroes.`);after(s)}
  else if(k==='Throw the rock'){spend(p,id);const mm=cb.mons.splice(m.tgt,1)[0];cb.killed.push({id:mm.id,def:mdef(mm),tr:monTr(mm,cb),enh:mm.enh,kill:true});lg(s,`${p.nm} throws a rock: ${mdef(mm).n} is done for.`);if(!checkEmpty())reopen()}
  else if(k.startsWith('Pay 3 cards for'))queue(p,[['wildBuy',3,m.tgt]],null),runOps();
  else if(k==='Snort fizz'){spend(p,id);const t=P(m.tgt);loseLv(t,1);lg(s,`${p.nm} snorts fizz: ${t.nm} loses a level.`);if(cb)reopen()}
  else if(k.startsWith('Yank back')){const t=m.tgt;spend(p,id);for(const z of [G.td,G.dd]){const j=z.indexOf(t);if(j>=0)z.splice(j,1)}p.yank=p.yank.filter(x=>x!==t);
    if(cd(t).t==='item'&&!equipWhy(p,t)&&!bigWhy(p,t)){if(cd(t).steed)roomSteed(p,'only one steed each');p.eq.push({id:t,on:true})}else p.hand.push(t);lg(s,`${p.nm} yanks ${cname(t)} back.`)}
  else if(k==='Use the ring on the cooties'){spend(p,id);p.xcoot=0;lg(s,`${p.nm} rubs the ring: no more cooties.`)}
  else if(k==='Claim it'){p.hand.splice(p.hand.indexOf(id),1);(p.rank=p.rank||[]).push({id,to:m.tgt});lg(s,`${p.nm} starts an exclusive club: nobody else can become ${cname(m.tgt)}.`)}
  else wildFlip(p,id);
  checkEnd()}
const wildIs=a=>/^(Ring the bell|Swing it for them|Throw the rock|Pay 3 cards for|Snort fizz|Yank back|Use the ring on the cooties|Claim it|Count it as)/.test(a);
{const vm=validMoves;validMoves=s=>{if(s===undefined)s=sideToAct();let l=vm(s);if(!G||G.winner||G.q||s!==sideToAct()||!l.length)return l;
  if(G.cb&&G.cb.used.xdtame)l=l.filter(m=>m.act!=='tame');if(wildStuck(P(s)))l=l.filter(m=>!(m.act==='drop'&&wildTrait(m.card)));return wildMoves(s).concat(l)}}
{const ap=apply;apply=(m,s)=>{if(wildIs(m.act))return wildAct(m,s);if(m.act==='tame')G.cb.used.xdtame=1;ap(m,s)}}
// after every move: things that just went to the discards (retriever, dumpster), cards that changed face go back, the club is enforced
function wildTick(){if(!G.ex||!G.ex.d)return;const at=G.xdAt=G.xdAt||{};
  for(const p of G.pl){p.yank=(p.yank||[]).filter(id=>G.td.includes(id)||G.dd.includes(id));for(const id of p.hand.concat(p.eq.map(e=>e.id))){const t=cd(id).t;if(t==='item'||t==='oneshot')at[id]=p.i}}
  for(const id of G.td.concat(G.dd))if(at[id]!=null){const p=P(at[id]);delete at[id];p.yank=[id].concat(p.yank).slice(0,3);if(cd(id).dumpster)queue(p,[['wildBin',id,1]],null)}
  for(const id in G.C)if(/~$/.test(G.C[id])&&!G.pl.some(p=>p.eq.some(e=>e.id===+id)||cd(+id).rock&&p.hand.includes(+id)))G.C[id]=wildBase(id);
  for(const p of G.pl)for(const t of p.race.concat(p.cls)){const o=wildClub(cd(t).k,p.i);if(o){lg(p.i,`${p.nm} is not let into ${o.nm}’s club.`);dropTrait(p,t)}}
  if(G.ops.length&&!G.q)runOps()}
{const slips=P1.slips;P1.slips=()=>{wildTick();slips.call(P1)}}
// ---- the Siblings ask for friends when they enter ----
{const enter=P1.enter;P1.enter=(id,first)=>{const gone=enter.call(P1,id,first),cb=G.cb;if(!gone&&cb&&mdef({id}).sp==='wildstory')for(let j=G.pl.length-1;j>0;j--){const o=P((cb.who+j)%G.pl.length);if(!o.gone&&!o.dead&&o.i!==cb.help)queue(o,[['wildTale',id]],null)}return gone}}
// ---- mishaps, curses and choices ----
const wildSeat=(p,d)=>{const n=G.pl.length;return P((p.i+d+n)%n)};
const wildHandOver=(p,o,id)=>{if(p.hand.includes(id)){p.hand.splice(p.hand.indexOf(id),1);o.hand.push(id)}else{const l=lift(p,id);if(!l.length)return;if(l[0].cheat!=null)discard(l[0].cheat);o.hand.push(...l.map(e=>e.id))}lg(p.i,`${p.nm} gives ${cname(id)} to ${o.nm}.`)};
Object.assign(OPS2,{
  wildStone(p){choose(p.i,'p1',['Lose 1 level','Miss my next turn'],{k:'p1',f:'wildStone',p:p.i},'Petrified. Which do you pick?')},
  wildTithe(p,op){const n=G.pl.length;for(let j=op[1]+1;j<n;j++){const o=wildSeat(p,j);if(o.gone||o.dead||!isCls(o,'cleric'))continue;const pool=p.hand.concat(itemPool(p,'any'));if(!pool.length)return;G.ops.unshift({p:p.i,op:['wildTithe',j],src:null});choose(p.i,'pay',pool,{k:'p1',f:'wildTithe',p:p.i,o:o.i},`Which card does ${o.nm} the Cleric get?`);return}},
  wildRich(p){const pool=itemPool(p,'any').filter(id=>goldOf(p,id)>=600);if(!pool.length)return applyOp(p,['lvl',1],null);choose(p.i,'p1',pool.concat('Lose a level'),{k:'p1',f:'wildRich',p:p.i},'Discard an item worth 600 or more, or lose a level.')},
  wildShow(p){lg(p.i,`${p.nm} shows the hand: ${p.hand.map(cname).join(', ')||'nothing'}.`);if(!p.hand.length)return;const os=alive().filter(o=>o!==p&&!o.dead);if(!os.length)return;let low=os.filter(o=>o.lvl===Math.min(...os.map(x=>x.lvl)));while(low.length>1){const r=low.map(()=>d6()),hi=Math.max(...r);low=low.filter((o,i)=>r[i]===hi)}choose(low[0].i,'dowse',p.hand.slice(),{k:'p1',f:'take1',v:p.i,o:low[0].i},`${p.nm} shows the hand. Take one card.`)},
  wildThree(p,op){const n=op[1],gold=op[2],pool=itemPool(p,'any');if(!pool.length||n>=3&&gold>=300)return;choose(p.i,'lose',pool,{k:'p1',f:'wildThree',p:p.i,n,gold},'Choose an item to discard (3 items, 300 gold or more).')},
  wildFlame(p){if(P1.both(p)||p.nosex)return;applyOp(p,p.sex==='f'?['lvl',1]:['sex'],null)},
  wildMolar(p){if(!itemPool(p,'headW').length)applyOp(p,['lvl',2],null)},
  wildCoot(p){const ring=P1.ringOf(p);if(ring!==undefined){choose(p.i,'p1',['Use the ring','Keep the cooties'],{k:'p1',f:'wildCoot',p:p.i,ring},'Cube cooties! Use your ring?');return}p.xcoot=1;lg(p.i,`${p.nm} has the cooties: the next run-away will fail.`)},
  wildPatch(p){const up=o=>{if(gainLv(o,1,'patch notes',false))lg(o.i,`${o.nm} goes up a level.`)},all=alive().filter(o=>!o.dead),low=Math.min(...all.map(o=>o.lvl));for(const o of all.filter(o=>o.lvl===low))if(o!==p)up(o);for(const o of all)if(o!==p&&!o.eq.some(e=>e.on&&(cd(e.id).b||0)>0))up(o)},
  wildPebble(p,op,src){const n=G.pl.length;for(let j=1;j<n;j++){const o=wildSeat(p,j);if(o.gone||o.dead)continue;const h=o.hand.length;drawTo(o,'treasure',1);if(o.hand.length>h)lg(o.i,`${o.nm} gets ${cname(o.hand[h])}, face up.`)}const i=G.dd.indexOf(src);if(i<0)return;G.dd.splice(i,1);G.C[src]='xd-p-pebble~';p.hand.push(src);lg(p.i,`${p.nm} keeps the pebble.`)},
  wildBuy(p,op){const cb=G.cb;if(!cb)return;if(op[1]>0){const pool=p.hand.concat(itemPool(p,'any'));if(pool.length){G.ops.unshift({p:p.i,op:['wildBuy',op[1]-1,op[2]],src:null});choose(p.i,'pay',pool,{k:'toss1',p:p.i},`Pay ${op[1]} more card${op[1]>1?'s':''}.`);return}}
    const st=wildTopSteed(),mm=cb.mons[op[2]];if(st==null||!mm)return;for(const z of [G.dd,G.td]){const i=z.indexOf(st);if(i>=0)z.splice(i,1)}roomSteed(p,'only one steed each');p.eq.push({id:st,on:true});lg(p.i,`${p.nm} buys ${cname(st)}. Harold trots off.`);cb.mons.splice(op[2],1);discard(mm.id);mm.enh.forEach(discard);if(!checkEmpty())reopen()},
  wildTale(p,op){const cb=G.cb,ms=p.hand.filter(id=>cd(id).t==='monster');if(!cb||!ms.length||!cb.mons.some(m=>m.id===op[1]))return;choose(p.i,'p1',ms.concat('No'),{k:'p1',f:'wildTale',p:p.i,m:op[1]},`Play a monster to give ${cname(op[1])} +5?`)},
  wildBin(p,op){const id=op[1],n=G.pl.length;for(let j=op[2];j<n;j++){const o=wildSeat(p,-j);if(o.gone||o.dead||!G.td.includes(id))continue;const pool=o.hand.slice();if(!pool.length)continue;G.ops.unshift({p:p.i,op:['wildBin',id,j+1],src:null});choose(o.i,'p1',pool.concat('No'),{k:'p1',f:'wildBin',o:o.i,id},`${cname(id)} is in the discards. Discard a card to take it?`);return}}
});
Object.assign(P1.cont,{
  wildKebab(c,v){const r=G.cb.runs[c.run],p=P(r.w);if(!/^Feed/.test(v))return caught(r);loseCard(p,c.id,'the monster eats it');roll(r)},
  wildStone(c,v){const p=P(c.p);if(/^Miss/.test(v)){p.skip=true;lg(p.i,`${p.nm} misses the next turn.`)}else applyOp(p,['lvl',1],null)},
  wildTithe(c,v){wildHandOver(P(c.p),P(c.o),v)},
  wildRich(c,v){const p=P(c.p);if(typeof v==='number')loseCard(p,v);else applyOp(p,['lvl',1],null)},
  wildThree(c,v){const p=P(c.p);if(v==null)return;const g=goldOf(p,v);loseCard(p,v);queue(p,[['wildThree',c.n+1,c.gold+g]],null,true)},
  wildCoot(c,v){const p=P(c.p);if(/^Use/.test(v)){spend(p,c.ring);lg(p.i,`${p.nm} rubs the ring: no cooties.`)}else p.xcoot=1},
  wildTale(c,v){const cb=G.cb;if(!cb||typeof v!=='number')return;const m=cb.mons.find(m=>m.id===c.m),p=P(c.p);if(!m)return;spend(p,v);m.add=(m.add||0)+5;if(p.i!==cb.who)note(cb.who,p.i,'boost');lg(p.i,`${p.nm} adds a story: the Siblings get +5.`)},
  wildBin(c,v){if(typeof v!=='number')return;const o=P(c.o),i=G.td.indexOf(c.id);if(i<0)return;spend(o,v);G.td.splice(G.td.indexOf(c.id),1);o.hand.push(c.id);lg(o.i,`${o.nm} fishes ${cname(c.id)} out.`)}
});
// ---- the computer ----
{const ai=P1.ai,aiMove=P1.aiMove;
  P1.ai=(p,opts,c)=>{const low=()=>opts.filter(x=>typeof x==='number').sort((a,b)=>cardValue(p,a)-cardValue(p,b));switch(c&&c.f){
    case 'wildKebab':return opts[aiRisk(p)?0:1];
    case 'wildStone':return opts[p.lvl>1?0:1];
    case 'wildRich':{const l=low();return p.lvl===1||itemWorth(p,l[0])<5?l[0]:opts[opts.length-1]}
    case 'wildCoot':return opts[0];
    case 'wildTale':{const cb=G.cb,f=P(cb.who),gap=sideStr(cb)-monStr(cb);return f!==p&&winning(cb)&&gap<=5&&f.lvl>=p.lvl&&!aiHold(p,f)&&!aiIdle(p)?low()[0]:'No'}
    case 'wildBin':{const l=low();return reqOK(p,cd(c.id))&&!equipWhy(p,c.id)&&cardValue(p,l[0])<cardValue(p,c.id)?l[0]:'No'}}
    return ai.call(P1,p,opts,c)};
  P1.aiMove=(p,vm)=>{const cb=G.cb,a=re=>vm.find(m=>re.test(m.act)),f=k=>vm.find(m=>m.act==='play'&&cd(m.card).p1===k),hurt=p.curse.length;let m;
    if(m=a(/^Use the ring on the cooties/))return m;
    if((m=vm.find(x=>x.act.startsWith('Snort')&&x.tgt!==p.i&&P(x.tgt).lvl>=R.WIN-1)))return m;
    if(hurt>=1&&(m=f('wild-hug'))&&alive().reduce((n,o)=>n+(o===p?0:o.curse.length),0)<=hurt)return m;
    if((m=f('wild-legs')))return m;
    if((m=a(/^Claim it/)))return m;
    if((m=vm.find(x=>x.act.startsWith('Yank back')&&cardValue(p,x.tgt)>=6)))return m;
    if((m=vm.find(x=>x.act==='Count it as a steed'&&steedId(p)==null&&!p.eq.find(e=>e.id===x.card).on)))return m;
    if((m=vm.find(x=>/^Count it as (head|foot)/.test(x.act)&&!cd(x.card).pony&&!p.eq.find(e=>e.id===x.card).on&&(cd(x.card).slot==='head'?!p.eq.some(e=>e.on&&cd(e.id).slot==='foot'):!p.eq.some(e=>e.on&&cd(e.id).slot==='head')))))return m;
    if(!cb||cb.stage==='run')return aiMove.call(P1,p,vm);
    const mine=p.i===cb.who||p.i===cb.help,win=winning(cb),gap=monStr(cb)-sideStr(cb);
    if(mine&&!win){if((m=a(/^Throw the rock/)))return m;
      if((m=a(/^Pay 3 cards/))&&steedId(p)==null&&p.hand.length>=3)return m;
      if((m=f('wild-double'))&&fighters(cb).reduce((n,q)=>n+itemBonus(q,cb),0)>gap)return m;
      if((m=f('wild-stake'))){const x=vm.filter(q=>q.act==='play'&&cd(q.card).p1==='wild-stake').sort((u,v)=>mStr(cb.mons[v.tgt],cb)-mStr(cb.mons[u.tgt],cb))[0];if(cb.mons.length===1&&gap>3||mStr(cb.mons[x.tgt],cb)>gap)return x}
      if((m=f('wild-ribbon'))){cb.ribbon=true;const w=winning(cb);delete cb.ribbon;if(w)return m}}
    if(!mine&&!aiHold(p,P(cb.who))&&!aiIdle(p)){
      if(win&&(m=a(/^Ring the bell/))&&-gap<=1&&p.hand.includes(m.card))return m;
      if(!win&&gap<=2&&P(cb.who).lvl<p.lvl&&(m=a(/^Swing it/)))return m}
    return aiMove.call(P1,p,vm)}}
