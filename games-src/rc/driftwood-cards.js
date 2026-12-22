// ---------- the Driftwood Box (box x3): new cards, animals and finds. Functions as published, names and words ours. Rules: EXPANSION-RULES.md; behaviour: driftwood.js ----------
// every card here carries x = the part of the box it belongs to (XPARTS); newGame deals it only when that part is on
const XPARTS={beasts:{n:'New animals',x:'7 more animals to hunt. Some bring a surprise.'},hadv:{n:'Stories on the hunt',x:'14 cards between the animals. A hunt can end in a lake, a hut or a trap.'},
 events:{n:'New mornings',x:'7 more morning cards.'},mys:{n:'New mystery cards',x:'12 more: 4 treasures, 4 traps, 4 creatures.'},finds:{n:'New finds',x:'13 more useful things to find on new land.'}};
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
Object.assign(DISCS,{
 d_bandage:{n:'Clean Bandage',cp:1,x:'After a throw: the wound does not count.'},d_rum:{n:'Bottle of Rum',cp:1,x:'3 determination, shared out as you like.'},d_tracks:{n:'Animal Tracks',cp:1,x:'1 animal joins the hunting grounds.'},
 d_biscuits:{n:'Tin of Biscuits',cp:1,x:'Gain 1 non-perishable food.'},d_sail:{n:'Old Sail',cp:1,x:'Roof +2 until the end of the day (needs a shelter).'},d_rope:{n:'Ship’s Rope',cp:1,x:'Make the Rope for free.'},d_pistol:{n:'Loaded Pistol',cp:1,x:'Weapon +3 for one fight.'},
 d_coconuts:{n:'Coconuts',cp:1,x:'Weapon -1, and gain 2 food.'},d_salt:{n:'Salt',cp:1,x:'Turn 2 food into 1 non-perishable food.'},d_cross:{n:'Map with a Cross',cp:1,x:'With the Map: 5 determination, shared out as you like.'},d_totem:{n:'Tiny Totem',cp:1,x:'With the Shovel: counts as one more totem next to the camp.'},
 d_grog:{n:'Strong Grog',cp:1,x:'After a throw: the job succeeds.'},d_sling:{n:'Leather Sling',cp:1,x:'Spend 1 wood: weapon +2.'}});
for(const k in DISCS)if(/^d_/.test(k))DISCS[k].x3='finds';
// the words of the new effects (text.js asks here when it does not know one)
const XTEXT={
 dayOff:([,a])=>`nobody can ${a==='camp'?'tidy the camp':'rest'} today`,skillsOff:([,a])=>`each of us cannot use ${a} skills today (we choose which)`,mysRemove:([,a])=>`${a} treasures leave the mystery pile`,discLose:()=>'we lose one of our finds, if we have any',
 huntOnTop:()=>'one more animal comes, and it is the next one we meet',huntAdd:([,a])=>`${a} animal${a===1?' joins':'s join'} the hunting grounds`,ifSp:([,a])=>`whoever does it and has an old injury: ${a.map(opText).join(' and ')}`,restBan:([,a])=>`nobody can rest from tomorrow on, until ${a} nights have passed`,
 loseAny:([,a,b])=>`we lose ${b} ${a}, also from what is still on the way`,hfight:([,o])=>`${o.n>1?`we meet ${o.n} animals and fight ${o.strong?'the stronger one':'one of them'}`:'we fight the next animal'}${o.str?`, ${o.str} stronger`:''}${o.dbl?'; food and wounds count double':''}`,
 halfWeapon:()=>'half of our weapon breaks',ldetIf:([,a,b])=>`${whoN(a)} loses up to ${b} determination`,fish:()=>'we throw the gather die: 2 food for a good throw, 1 food for a bad one',huntCurse:()=>'from now on every hunted animal is 1 stronger',advNow:()=>'an exploring surprise card comes first'};
