// ---------- the Driftwood Box (box x3): new cards, animals and finds. Functions as published, names and words ours. Rules: EXPANSION-RULES.md; behaviour: driftwood.js ----------
// every card here carries x = the part of the box it belongs to (XPARTS); newGame deals it only when that part is on
const XPARTS={beasts:{n:'New animals',x:'7 more animals to hunt. Some bring a surprise.'},hadv:{n:'Stories on the hunt',x:'14 cards between the animals. A hunt can end in a lake, a hut or a trap.'},
 events:{n:'New mornings',x:'7 more morning cards.'},mys:{n:'New mystery cards',x:'12 more: 4 treasures, 4 traps, 4 creatures.'},finds:{n:'New finds',x:'13 more useful things to find on new land.'},
 glass:{n:'Glass',x:'9 new tools. Make glass at the beach first, the others need it.'},homes:{n:'Better shelters',x:'After the shelter: one more build job, a different one for each kind of land.'},garden:{n:'Garden and pen',x:'Herbs from the plains heal us, caught birds give food.'},
 beach:{n:'Beach search',x:'Once a day we can search the beach for things from the wreck.'},trail:{n:'Volcano trail',x:'On The Smoking Mountain, days 1 to 3: climb the volcano for a reward.'},spy:{n:'Spyglasses',x:'3 spyglasses. Break one for 5 determination.'},
 folk:{n:'Two more castaways',x:'The Gamer and the Sailor can be washed ashore too.'},traits:{n:'Traits',x:'Each castaway gets one: something harder, something easier.'},secrets:{n:'Secrets',x:'Each castaway carries one trouble or hope until it is settled.'}};
// one member of the crew may come along, and the hunting dog
const XCREW={artist:{n:'Artist',die:5,pawn:1,x:'1 pawn, 4 life. Each morning the first castaway gets 1 determination. Needs a shelter.'},oldcook:{n:'Old Cook',die:6,pawn:1,wx:1,x:'1 pawn, 5 life. Each hunted animal gives 1 more food and 1 more fur. Needs a shelter, and the weather hurts him.'},
 pilgrim:{n:'Pilgrim',x:'Once a day one die of a job may be thrown again.'},quarter:{n:'Quartermaster',x:'Each starting item has 4 uses, not 2.'},sawbones:{n:'Sawbones',die:4,wx:1,x:'3 life. When healing passes a morale mark, morale goes up by 1. The weather hurts him.'},tribesman:{n:'Island Guide',x:'We see which animal comes next in the hunting grounds.'}};
const XEVENTS=[
{k:'x_birds',x:'events',n:'Noisy Birds',icon:'book',ev:[['dayOff','camp']],th:{n:'Chase Them Off',pw:2,rw:[['det','all',1]]},te:[['dayOff','camp']]},
{k:'x_weak',x:'events',n:'Weak Legs',icon:'book',ev:[['skillsOff',2]],th:{n:'A Real Rest',pw:1,rw:[['det','actor',1]]},te:[['skillsOff',3]]},
{k:'x_chests',x:'events',n:'Empty Chests',icon:'book',ev:[['mysRemove',10]],th:{n:'Search What Is Left',pw:1,rw:[['mystery',{one:['creature','treasure'],draw:1}]]},te:[]},
{k:'x_deluge',x:'events',n:'Washed Away',icon:'book',ev:[['discLose']],th:{n:'Quick Crates',pw:1,req:{res:{wood:1}},rw:[['det','actor',1]]},te:[['discLose'],['weapon',-1,1]]},
{k:'x_torrent',x:'events',n:'Soaked Wood',icon:'build',ev:[['prod','woodLate']],th:{n:'Look for Dry Wood',pw:1,rw:[['res','wood',1]]},te:[['prod','nowood']]},
{k:'x_quiet',x:'events',n:'A Silent Night',icon:'gather',ev:[['huntDiscard',1]],th:{n:'Comb the Woods',pw:1,req:{weapon:2},rw:[['res','food',2]]},te:[]},
{k:'x_howl',x:'events',n:'A Cave in the Bushes',icon:'explore',ev:[['mystery',{treasure:1,trap:1,creature:1,draw:1}]],th:{n:'Look into the Cave',pw:1,rw:[['mystery',{treasure:1,trap:1,creature:1,draw:1}]]},te:[['huntOnTop']]}];
const XMYST=[
{k:'x_pistol',x:'mys',n:'Pocket Pistol',type:'treasure',keep:1,uses:2},
{k:'x_lamp',x:'mys',n:'Oil Lamp',type:'treasure',keep:1,uses:2},
{k:'x_chart',x:'mys',n:'Chart with a Red Dot',type:'treasure',keep:1,uses:1},
{k:'x_machete',x:'mys',n:'Notched Machete',type:'treasure',ops:[['pick',[[['weapon',2]],[['res','wood',2]]],['Weapon +2','2 wood']]]},
{k:'x_dust',x:'mys',n:'A Cloud of Dust',type:'trap',ops:[['mystery',{trap:1,draw:1}]]},
{k:'x_slime',x:'mys',n:'Black Slime',type:'trap',ops:[['ifSp',[['wound','actor',3]]]]},
{k:'x_hole',x:'mys',n:'The Ground Gives Way',type:'trap',ops:[['nightOut',[]]]},
{k:'x_noose',x:'mys',n:'Hidden Noose',type:'trap',ops:[['weapon',-1,1]]},
{k:'x_wilddog',x:'mys',n:'Black Wild Dog',type:'creature',ops:[['ifWeapon',4,[],[['wound','actor',2]]]]},
{k:'x_thief',x:'mys',n:'Thieving Monkey',type:'creature',ops:[['weapon',-1,1]]},
{k:'x_maggots',x:'mys',n:'Maggots',type:'creature',ops:[['restBan',3]]},
{k:'x_rats',x:'mys',n:'Rats’ Nest',type:'creature',ops:[['loseAny','food',2]]}];
// str, wl (weapon lost), food, fur; the line under the numbers is in BEAST_SP
const XBEASTS=[['llama','Wild Llama',3,0,3,2],['tortoise','Giant Tortoise',2,0,3,0],['sealion','Sea Lion',7,3,5,2],['finches','Finches',1,0,2,0],['dodo','Dodo',3,1,3,0],['condor','Condor',3,1,3,0],['howler','Howler Monkey',5,2,4,2]]
 .map(([k,n,str,wl,food,fur])=>({k,n,str,wl,food,fur,pal:0,x:'beasts'}));
Object.assign(BEAST_SP,{tortoise:'shellroof',sealion:'candles2',finches:'lasting1',dodo:'alldet1',condor:'nomedall1',howler:'treasure1'});
// stories on the hunt: they lie among the animals; ops run for whoever hunts
const HADV=[
{k:'h_lake',n:'The Watering Hole',ops:[['pick',[[['res','food',3]],[['res','food',2],['huntAdd',3]]],['Take 3 food','Take 2 food and follow 3 animals to the hunting grounds']]]},
{k:'h_viper',n:'A Viper in the Bag',ops:[['res','food',1],['huntAdd',1,'any'],['keep','h_viper']]},
{k:'h_trace',n:'Hoof Prints',ops:[['advNow','explore'],['hfight',{from:'hunt',n:2}]]},
{k:'h_round',n:'Two at Once',ops:[['pick',[[['hfight',{from:'hunt',n:2,strong:1}]],[['nightOut',[]]]],['Fight the stronger of 2 animals','Run, and spend the night in the wild']]]},
{k:'h_ram',n:'An Angry Ram',ops:[['pick',[[['res','food',3],['halfWeapon']],[['hfight',{from:'hunt',n:1}]]],['Spear it: 3 food, and half our weapon breaks','Jump aside and fight the next animal']]]},
{k:'h_prints',n:'Three Tracks in the Mud',ops:[['hfight',{from:'beast',n:3}]]},
{k:'h_hut',n:'An Old Hut',ops:[['pick',[[['mystery',{creature:1,draw:1}],['res','food',3]],[['mystery',{trap:1,draw:1}],['res','food',1],['mystery',{treasure:1,draw:1}]]],['A creature waits inside, and 3 food','A trap waits inside, 1 food and a treasure']]]},
{k:'h_lost',n:'Lost the Trail',ops:[['wound','actor',1],['pick',[[['hfight',{from:'hunt',n:2}],['nightOut',[]]],[['res','food',2],['ldetIf','actor',2]]],['Go on: fight one of 2 animals and sleep in the wild','Pick berries: 2 food, and lose up to 2 determination']]]},
{k:'h_starved',n:'A Starving Beast',ops:[['pick',[[['res','food',1]],[['hfight',{from:'hunt',n:1,str:2,fur:1}]]],['Grab 1 food and run','Fight the next animal: 2 stronger, 1 more fur']]]},
{k:'h_deadpig',n:'A Torn Wild Pig',ops:[['res','food',3],['huntStrongest3']]},
{k:'h_dam',n:'The Beaver Dam',ops:[['pick',[[['fish']],[['fight',{str:4,food:3,fur:1,n:'the beavers'}],['morale',-1]]],['Go fishing: 1 or 2 food','Hunt the beavers: strength 4, morale -1, 3 food and 1 fur']]]},
{k:'h_dance',n:'The Dancing Beast',ops:[['pick',[[['hfight',{from:'beast',n:1}],['huntCurse']],[['res','food',1]]],['Fight it: from now on every hunted animal is 1 stronger','Run home with 1 food']]]},
{k:'h_calf',n:'A Calf Beside the Antelope',ops:[['pick',[[['res','food',2]],[['res','food',3],['morale',-1]]],['Spare the calf: 2 food','Take both: 3 food, morale -1']]]},
{k:'h_alpha',n:'The Biggest of the Herd',ops:[['pick',[[],[['hfight',{from:'beast',n:1,dbl:1}]]],['Run: nothing happens','Fight an animal: food and wounds count double']]]}].map(c=>Object.assign(c,{hadv:1,x:'hadv'}));
// ---------- glass, better shelters, own raft ----------
Object.assign(INVENTIONS,{
 glass:{n:'Glass',kind:'glass',t:'beach',x:'Gain 1 find. The other glass tools need it.'},
 magnifier:{n:'Magnifier',kind:'glass',it:['glass','fire'],x:'Throw one die of each exploring job again, for free.'},
 mirror:{n:'Mirror',kind:'glass',it:['glass'],t:'mountains',x:'Each time we find something, we find 1 thing more.'},
 hourglass:{n:'Hourglass',kind:'glass',it:['glass'],t:'hills',x:'Morale +2.'},
 thermometer:{n:'Thermometer',kind:'glass',it:['glass','pot'],x:'One weather die is thrown before we plan. It still counts in the evening.'},
 oillamp:{n:'Glass Lamp',kind:'glass',it:['glass'],r:{fur:1},x:'Every night: heal 1 wound of one person.'},
 telescope:{n:'Telescope',kind:'glass',it:['glass'],r:{wood:1},x:'An extra pawn for explore actions, every round.'},
 glassspear:{n:'Glass Spear',kind:'glass',it:['glass','rope'],x:'Weapon +3. The first loss of exactly 1 weapon breaks it: weapon -3.'},
 jam:{n:'Jar of Jam',kind:'glass',it:['glass'],r:{food:1},x:'Gain 3 non-perishable food.'},
 home_mountains:{n:'Cave Pantry',kind:'home',t:'mountains',x:'Food no longer spoils at night. Lost when the camp moves to other land.'},
 home_plains:{n:'Lookout Hut',kind:'home',t:'plains',x:'The rain die is thrown in the morning. It still counts in the evening. Lost when the camp moves to other land.'},
 home_river:{n:'River Hut',kind:'home',t:'river',x:'1 more food every morning. Lost when the camp moves to other land.'},
 home_hills:{n:'Hill Fort',kind:'home',t:'hills',x:'Each time the palisade grows, it grows by 1 more. Lost when the camp moves to other land.'},
 sraft:{n:'Sailor’s Raft',kind:'personal',owner:'sailor',it:['rope'],r:{wood:2},x:'An extra pawn for gather or explore actions, every round.'}});
Object.assign(CHARS,{
 gamer:{n:'Gamer',x3:'folk',die:13,arrows:[4,7,9],skills:[
  {k:'noob',n:'Beginner’s Luck',c:3,x:'An extra pawn for one build or gather action this round.'},
  {k:'armour',n:'Shield Up',c:2,x:'On the hunt, ignore 1 wound.'},
  {k:'cheat',n:'Try Again',c:3,x:'A surprise card that would come back later is thrown away for good.'},
  {k:'nerd',n:'One More Round',c:3,x:'Draw 2 mystery cards. Take the first treasure, throw the rest away.'}]},
 sailor:{n:'Sailor',x3:'folk',die:11,arrows:[2],inv:'sraft',skills:[
  {k:'currents',n:'Down the Rivers',c:2,x:'Rivers on the way cost no pawn for one gather or explore action this round.'},
  {k:'dig',n:'X Marks the Spot',c:3,x:'This round a job can dig on one land with a totem: 1 mystery card, only a trap or a treasure counts. Once for each land.'},
  {k:'salted',n:'Salt It',c:2,x:'Turn 1 food into 1 non-perishable food.'},
  {k:'tough',n:'Just a Scratch',c:1,x:'Throw the wound die of any job again.'}]}});
const XBEACH={nothing:{n:'Nothing',cp:4},item:{n:'A starting item',cp:1},rope:{n:'A rope',cp:1},knife:{n:'A knife',cp:1},biscuits:{n:'Biscuits',cp:1},beasts:{n:'Animals',cp:1}};
// traits: x = the hard part, y = the good part
const XTRAITS={child:{n:'Child',x:'Never hunts and never helps to hunt.',y:'When hungry animals break the palisade, the Child is not hurt.'},bull:{n:'Big Eater',x:'Eats 2 food at night if there is enough.',y:'We start with palisade 1, also without a shelter.'},
 elder:{n:'Old Bones',x:'Never explores and never helps to explore.',y:'Twice in a game: throw all weather dice before we plan.',sk:{k:'elder',n:'It Will Rain',c:0,x:'Throw all weather dice of today now. They still count in the evening.'}},
 moaner:{n:'Moaner',x:'We start with morale -2.',y:'Every morning another castaway gets 1 determination.'},pirate:{n:'Pirate',x:'Our camp can never move to the first land we find.',y:'If the Pirate explores first of all, that brings a treasure.'},
 lazy:{n:'Sleepyhead',x:'Only 1 pawn on each job.',y:'Rest with both pawns: 1 more life back.'},rough:{n:'Rough One',x:'Never gets determination in the morning.',y:'The morale marks on the life track do not count.'},leader:{n:'Leader',x:'If food is short, the Leader goes hungry first.',y:'Gets 1 determination every morning.'},
 drunk:{n:'Drinker',x:'Both pawns on one build, gather or explore job: a surprise card comes too.',y:'Every night: eat 1 more food to heal 1 wound.'},pessimist:{n:'Pessimist',x:'Cannot use skills that throw a die again.',y:'If the first job fails, it can be done again in place of the second.'}};
const XSECRETS={totem:{n:'I know this island',p1:1,x:'Only 1 pawn until we find a land with a totem. That night: a treasure.'},friend:{n:'A lost friend',p1:1,x:'Only 1 pawn until the first card with a book comes. Then all determination is lost.'},tools:{n:'Something is hidden here',p1:1,x:'Only 1 pawn until we find mountains. That night: a starting item.'},
 unsure:{n:'Unsure hands',w:1,own:1,x:'Every throw is a wound, until the own tool is made.'},cold:{n:'Always cold',w:1,x:'Every throw is a wound, until we have built a shelter.'},dizzy:{n:'Dizzy',w:1,x:'Every throw is a wound, until one night 1 more food is eaten.'},
 plan:{n:'I have a plan',d:1,own:1,x:'1 determination every morning, until the own tool is made.'},strong:{n:'I feel strong',d:1,x:'1 determination every morning. The first morale mark passed costs 2 morale, and ends it.'},faith:{n:'Faith',d:1,x:'1 determination every morning, to the end.'}};
Object.assign(DISCS,{
 d_spy:{n:'Wooden Spyglass',cp:0,x:'Break it: 5 determination, shared out as you like.'},
 d_bandage:{n:'Clean Bandage',cp:1,x:'After a throw: the wound does not count.'},d_rum:{n:'Bottle of Rum',cp:1,x:'3 determination, shared out as you like.'},d_tracks:{n:'Animal Tracks',cp:1,x:'1 animal joins the hunting grounds.'},
 d_biscuits:{n:'Tin of Biscuits',cp:1,x:'Gain 1 non-perishable food.'},d_sail:{n:'Old Sail',cp:1,x:'Roof +2 until the end of the day (needs a shelter).'},d_rope:{n:'Ship’s Rope',cp:1,x:'Make the Rope for free.'},d_pistol:{n:'Loaded Pistol',cp:1,x:'Weapon +3 for one fight.'},
 d_coconuts:{n:'Coconuts',cp:1,x:'Weapon -1, and gain 2 food.'},d_salt:{n:'Salt',cp:1,x:'Turn 2 food into 1 non-perishable food.'},d_cross:{n:'Map with a Cross',cp:1,x:'With the Map: 5 determination, shared out as you like.'},d_totem:{n:'Tiny Totem',cp:1,x:'With the Shovel: counts as one more totem next to the camp.'},
 d_grog:{n:'Strong Grog',cp:1,x:'After a throw: the job succeeds.'},d_sling:{n:'Leather Sling',cp:1,x:'Spend 1 wood: weapon +2.'}});
for(const k in DISCS)if(/^d_/.test(k)&&k!=='d_spy')DISCS[k].x3='finds';DISCS.d_spy.x3='spy';
// the words of the new effects (text.js asks here when it does not know one)
const XTEXT={
 dayOff:([,a])=>`nobody can ${a==='camp'?'tidy the camp':'rest'} today`,skillsOff:([,a])=>`each of us cannot use ${a} skills today (we choose which)`,mysRemove:([,a])=>`${a} treasures leave the mystery pile`,discLose:()=>'we lose one of our finds, if we have any',
 huntOnTop:()=>'one more animal comes, and it is the next one we meet',huntAdd:([,a])=>`${a} animal${a===1?' joins':'s join'} the hunting grounds`,ifSp:([,a])=>`whoever does it and has an old injury: ${a.map(opText).join(' and ')}`,restBan:([,a])=>`nobody can rest from tomorrow on, until ${a} nights have passed`,
 loseAny:([,a,b])=>`we lose ${b} ${a}, also from what is still on the way`,hfight:([,o])=>`${o.n>1?`we meet ${o.n} animals and fight ${o.strong?'the stronger one':'one of them'}`:'we fight the next animal'}${o.str?`, ${o.str} stronger`:''}${o.dbl?'; food and wounds count double':''}`,
 halfWeapon:()=>'half of our weapon breaks',ldetIf:([,a,b])=>`${whoN(a)} loses up to ${b} determination`,fish:()=>'we throw the gather die: 2 food for a good throw, 1 food for a bad one',huntCurse:()=>'from now on every hunted animal is 1 stronger',advNow:()=>'an exploring surprise card comes first'};
