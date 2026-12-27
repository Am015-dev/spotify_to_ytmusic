// ---------- the Whispering Dark (box x2): its cards. Numbers and effects as printed (content/whispering-dark.json), names and words ours. What they do: dark.js ----------
// ops as in cards-ev.js; the box's own ops are listed in dark.js (DOP). 'again' on a card: it goes back into its own pile. pre: it works before the job counts as done
XPARTS.dark={b:'dark',n:'The Whispering Dark',x:'Horror mode for the six islands of the base box: nine other castaways who can lose their mind, cultists among the animals, new cards for everything.'};
const MKINDS=['treasure','trap','creature','curse','mbeast','spell'];
const MYS=(o,n)=>['mystery',Object.assign({draw:n||1,all:1},o)],MANY=n=>MYS({any:n||1},n||1);
// ----- the nine castaways: two skills each; the other side of the card is a helper with one -----
const DCREW={d_mind:{n:'Mind Doctor'},d_medic:{n:'Physician'},d_heir:{n:'Heiress'},d_press:{n:'Reporter'},d_pen:{n:'Novelist'},d_major:{n:'Major'},d_fist:{n:'Brawler'},d_chap:{n:'Chaplain'},d_relic:{n:'Antiquary'},
 n_priest:{n:'Painted Priest',nat:1},n_spear:{n:'Young Spearman',nat:1}};
const dch=(k,...sk)=>{CHARS[k]={n:DCREW[k].n,x3:'dark',die:8,arrows:[3,6],inv:null,skills:sk.map(([k2,n,c,x,when])=>({k:k2,n,c,x,when}))}};
dch('d_mind',['d_calmeye','Look at Me',2,'Take the delusion mark off one of us. Costs 1 stone too.'],['d_cure','The Talking Cure',3,'One of us loses a condition.']);
dch('d_medic',['d_patch','Clean Bandage',2,'Heal 1 wound of one of us.'],['d_drops','Calming Drops',3,'One of us gets 1 mind back.']);
dch('d_heir',['d_kind','A Kind Word',2,'One helper gets 1 mind back.'],['d_trunk','One More Trunk',3,'Draw 1 starting item.']);
dch('d_press',['d_nose','A Nose for News',2,'Draw 1 find.'],['d_sky','Read the Sky',3,'In the evening: throw one weather die again.','offered in the weather phase']);
dch('d_pen',['d_tale','A Good Story',2,'Morale +1.'],['d_birds','Birds and Words',2,'After gathering on land with birds: 1 more food.','offered after gathering']);
dch('d_major',['d_drill','Clean the Weapons',2,'Weapon +1.'],['d_beat','Drive Them Out',2,'An extra pawn for one hunt.']);
dch('d_fist',['d_punch','Hit Hard',2,'Weapon +3 in one fight of this castaway.','offered when you fight'],['d_smell','Something Is Out There',3,'Look at the next card of the hunt. We may throw it away.']);
dch('d_chap',['d_bless','A Blessing',1,'Before exploring: if it works and the land has a totem, 1 life or 1 mind back.'],['d_holy','Blessed Steel',2,'Today our weapon also counts as magic weapon.']);
dch('d_relic',['d_carve','Old Timber',2,'After gathering wood on land with a totem: 1 more wood.','offered after gathering'],['d_scroll','Read the Scrolls',3,'Draw mystery cards until a spell, and take it.']);
const DHELP={d_mind:'One of us gets 1 mind back.',d_medic:'Heal 1 wound of one of us.',d_heir:'One piece of equipment gets 1 use back.',d_press:'Throw any die of a job again.',d_pen:'The top card of the animal pile goes into the hunting grounds, unseen.',d_major:'An extra pawn for one exploring job.',d_fist:'Weapon +3 in one fight of anybody.',d_chap:'Turn any number of food into dry food.',d_relic:'Draw 2 ideas: one goes into the workshop, the other back.',
 n_priest:'Turn 1 stone into 1 amulet or 1 paint. Or: a used spell does not come back as a morning card.',n_spear:'Ignore the land one idea needs. Or: a magic beast cannot throw one side of the die we name.'};
const DOWN=Object.keys(CHARS).filter(k=>CHARS[k].x3==='dark');   // those who can be played
// ----- three ideas; each can be made again and again -----
Object.assign(INVENTIONS,{charm:{n:'Stone Amulet',kind:'dark',r:{stone:1},multi:1,many:1,x:'1 amulet. We can make it again.'},mspear:{n:'Spiral Spear',kind:'dark',t:'mountains',r:{stone:1},multi:1,many:1,x:'Magic weapon +1. We can make it again.'},wpaint:{n:'White Paint',kind:'dark',t:'plains',multi:1,many:1,x:'1 white paint. We can make it again.'}});
// ----- 60 surprise cards -----
const DROLL=(w,f)=>['roll3',w,f];   // the three hurt dice; f: 'mind', 'hurt' or both
const evs=(n,...ops)=>({n,ops});
const DADV=[
{k:'de_road',n:'The Road Without End',deck:'explore',ops:[['landTok','stone'],['actTok','explore','reroll']]},
{k:'de_scent',n:'Sweet Smell',deck:'explore',ops:[['give','amulet',1,[['brk']],[['actTok','explore','reroll']]]]},
{k:'de_monkeys',n:'Quick Little Hands',deck:'explore',ops:[['give','amulet',1,[['lose','stone',2],['ldetAll','actor']]]]},
{k:'de_awful',n:'A Dreadful Place',deck:'explore',decide:[[['findsBack']],[]],ev:evs('Barren Ground',['roll1','all','explore'])},
{k:'de_storms',n:'Season of Storms',deck:'explore',ops:[['wx','rain']],shuffle:1,ev:evs('The End of the World',['ifDel','first',[['wx','storm'],['wx','snow']],[['wx','rain']]])},
{k:'de_valley',n:'White Valley',deck:'explore',ops:[['ifStone',[['landTok','stone'],['weapon',-1]],[['mw',-1]]]]},
{k:'de_ruin',n:'A Burnt Temple',deck:'explore',decide:[[],[['mystery',{one:['treasure','spell'],draw:1}]]],ev:evs('Fire in the Stores',['itemGone'],['hsan',1],['anyWound',1])},
{k:'de_wind',n:'A Howling Wind',deck:'explore',ops:[['wildWind']]},
{k:'de_oldman',n:'The Old Man in the Stream',deck:'explore',ops:[MYS({spell:1})],shuffle:1,ev:evs('His Face Again',['state','first'])},
{k:'de_wrong',n:'The Wrong Path',deck:'explore',ops:[['nightOut',[]],DROLL('actor','mind')]},
{k:'de_glade',n:'The Bloody Glade',deck:'explore',ops:[['glade']]},
{k:'de_fog',n:'Hours in the Fog',deck:'explore',ops:[['nightOut',[]],DROLL('all','det')]},
{k:'de_stair',n:'A Stair into the Ground',deck:'explore',ops:[['pick',[[['nightOut',[]]],[['mystery',{one:['spell','treasure'],draw:1}],['mystery',{one:['trap','curse'],draw:1}]]],['Spend the night in the wild','Go down: 1 spell or treasure, then 1 trap or curse']]]},
{k:'de_altar',n:'A Simple Altar',deck:'explore',decide:[[],[MYS({spell:1})]],ev:evs('Something Wakes',['del','first'])},
{k:'de_bag',n:'The Dead Man’s Bag',deck:'explore',decide:[[],[MYS({spell:1})]],ev:evs('The Ring Is Back',['ifFace','explore','mind',[['as','first',[MYS({curse:1})]]],[]])},
{k:'de_birds',n:'Black Birds',deck:'explore',ops:[['ifDel','actor',[['wound','actor',1],['san','actor',1]],[['ldetAll','actor']]]]},
{k:'de_hidden',n:'The Path Is Gone',deck:'explore',ops:[['pick',[[['actTok','explore','time']],[['landTok','time']]],['The next exploring job takes 1 more pawn','Work on that land takes 1 more pawn']]]},
{k:'de_perfume',n:'A Woman of Stone',deck:'explore',ops:[['mark']],shuffle:1,ev:evs('Drawn Back to Her',['marked',[['pickGive','amulet',[['noPawns','actor']],'does no work today']]])},
{k:'de_eyes',n:'Its Eyes on My Back',deck:'explore',ops:[['ifDel','actor',[['evSelf']],[['ldet','actor',1]]]],ev:evs('It Is Time',['as','first',[MYS({mbeast:1})]])},
{k:'de_huts',n:'People Out of the Dark',deck:'explore',ops:[['ifDel','actor',[['cultFight']],[['wound','actor',1]]]]},
{k:'db_rage',n:'A Fit of Rage',deck:'build',ops:[['brk']]},
{k:'db_screams',n:'Screams All Day',deck:'build',ops:[['campTok','beast'],['campTok','mdang']],shuffle:1,ev:evs('Panic',['pickGive','stone',[['outTonight','first']],'sleeps in the wild tonight'])},
{k:'db_shade',n:'The Silent Visitor',deck:'build',ops:[['cultIn',1]],shuffle:1,ev:evs('Tracks by the Camp',['wx','animals'])},
{k:'db_dream',n:'Nothing Is Done',deck:'build',pre:1,ops:[['jobFails']],shuffle:1,ev:evs('Not Again',['actTok','build','reroll'])},
{k:'db_doll',n:'An Angry Stone Doll',deck:'build',decide:[[],[['disc',2]]],ev:evs('The Doll Is Gone',['as','first',[MYS({mbeast:1})]])},
{k:'db_root',n:'Tripped by a Root',deck:'build',ops:[['ifFace','build','hurt',[['wound','actor',1]],[],[['evSelf']]]],ev:evs('The Arm Turns Black',['state','first'])},
{k:'db_flies',n:'Fat Black Flies',deck:'build',ops:[['give','amulet',1,[['woundPerMind','actor']]]]},
{k:'db_guest',n:'A Pale Guest',deck:'build',ops:[['itemGone',[['ldetAll','actor']]]]},
{k:'db_rot',n:'Spots in the Wood',deck:'build',ops:[['give','amulet',1,[MYS({curse:1})]]]},
{k:'db_held',n:'Held by the Ankle',deck:'build',ops:[['actTok','build','stone']]},
{k:'db_look',n:'Watched from the Bushes',deck:'build',ops:[['ifDel','actor',[['state','actor']],[['ldet','actor',1]]]]},
{k:'db_bird',n:'The Bird That Stares',deck:'build',ops:[['ifDel','actor',[['evSelf']],[['ldet','actor',1]]]],ev:evs('They Come at Night',['pickGive','amulet',[['wound','all',1]],'each of us loses 1 life'])},
{k:'db_coma',n:'He Stopped Talking',deck:'build',ops:[['hsan',2]]},
{k:'db_hole',n:'A Hole That Was Not There',deck:'build',ops:[['ifDel','actor',[['san','actor',1]],[['ldetAll','actor']]]]},
{k:'db_bite',n:'Bitten',deck:'build',ops:[],shuffle:1,ev:evs('The Bite Festers',['ifItem','medicine',[],[['state','first']]])},
{k:'db_knot',n:'The Tree Opens an Eye',deck:'build',ops:[['del','actor']]},
{k:'db_bugs',n:'Bugs Under the Skin',deck:'build',ops:[['ifDel','actor',[DROLL('actor','hurt')],[['del','actor']]]]},
{k:'db_well',n:'Red Dots in the Well',deck:'build',ops:[['ifDel','actor',[['actTok','build','stone']],[['san','actor',1]]]]},
{k:'db_gust',n:'Short, Hard Gusts',deck:'build',ops:[['cover',1,'camp']],shuffle:1,ev:evs('I Saw It Coming',['ifCampCover',[['as','first',[MYS({curse:1})]]]])},
{k:'db_faith',n:'The Stones Will Save Us',deck:'build',ops:[['mark']],shuffle:1,ev:evs('Not Quite Sane',['give','stone',1,[['marked',[['wound','actor',1],['san','actor',1]]]]])},
{k:'dg_pull',n:'The Pull of the Water',deck:'gather',ops:[['pickGive','stone',[['brk']],'a breakdown comes tonight']]},
{k:'dg_door',n:'A Door of Light',deck:'gather',ops:[['mystery',{one:['curse','trap'],draw:1}]]},
{k:'dg_glitter',n:'White Stones Under Water',deck:'gather',decide:[[],[['landTok','stone']]],ev:evs('I Must Go Back',['brk'])},
{k:'dg_snake',n:'The Snake Knew Me',deck:'gather',ops:[],shuffle:1,ev:evs('Cold Sweat',['ifHave','amulet',[['wound','first',1]],[['san','first',2]]])},
{k:'dg_chapel',n:'The Small Chapel',deck:'gather',pre:1,ops:[['pick',[[['jobFails']],[['del','actor']]],['The job fails','Take a delusion mark']]]},
{k:'dg_parrots',n:'Birds with Black Beaks',deck:'gather',ops:[['ifDel','actor',[['cover','all','here','food']],[]]]},
{k:'dg_traces',n:'Huge Tracks',deck:'gather',ops:[['cover','all','here']]},
{k:'dg_gift',n:'Something Shiny',deck:'gather',decide:[[],[['mystery',{one:['treasure','spell'],draw:1}]]],ev:evs('A Bad Bargain',['ifMind3','first',[['state','first']]])},
{k:'dg_wood',n:'The Dark Wood',deck:'gather',ops:[['gres',2]],shuffle:1,ev:evs('Back in the Dark Wood',['brk'])},
{k:'dg_ring',n:'A Ring of White Men',deck:'gather',ops:[['ifDel','actor',[['wound','actor',2]],[['ldetAll','actor']]]]},
{k:'dg_mist',n:'Mist That Clings',deck:'gather',ops:[],shuffle:1,ev:evs('A Freezing Night',['wx','snow'])},
{k:'dg_carrion',n:'The Smell',deck:'gather',ops:[['exhaustHere']]},
{k:'dg_guard',n:'Somebody Guards This',deck:'gather',decide:[[],[['gres',1]]],ev:evs('The Price',['mw',-1])},
{k:'dg_haunt',n:'No Birds Sing Here',deck:'gather',ops:[['landTok','mdang'],['landTok','stone']]},
{k:'dg_tunnel',n:'The Tunnel',deck:'gather',ops:[['ifDel','actor',[['wound','actor',1],['san','actor',1],['ldet','actor',1],['evSelf']],[]]],ev:evs('Dark Dreams',['perDel',[['ldetAll','actor']]])},
{k:'dg_steps',n:'Behind the Tree',deck:'gather',ops:[['ifDel','actor',[['cultFight']],[['wound','actor',1]]]]},
{k:'dg_fruit',n:'Sweet Red Fruit',deck:'gather',ops:[['mark']],shuffle:1,ev:evs('Sticky Hands',['marked',[DROLL('actor','mind')]])},
{k:'dg_forgot',n:'What Did We Want Here?',deck:'gather',ops:[['swapRes']]},
{k:'dg_weak',n:'Every Step Is Heavy',deck:'gather',ops:[['pick',[[['ldetAll','actor']],[['san','actor',1]]],['Lose all determination','Lose 1 mind']]]},
{k:'dg_dead',n:'It Lifted Its Head',deck:'gather',ops:[['mTok','gather']]}];
// ----- madness cards: they join the piles when their owner loses the mind -----
const mad=(k,n,deck,own,...ops)=>({k:'y_'+k,n,deck,own,ops,again:1,madc:1});
const DMAD=[
 mad('drill','Orders Without Sense','build','d_major',['skillLock','actor']),mad('greed','Hands in the Food','build','d_heir',['maybe','food',1]),mad('black','The Black Stone','build','d_relic',['give','amulet',1,[['wound','actor',1],['mw',-1]]]),mad('brawl','A Fist in the Face','build','d_fist',['wound','actor',1]),
 mad('needle','The Wrong Needle','build','d_medic',['wound','actor',2]),mad('pages','Pages He Should Have Burnt','build','d_pen',['ldetAll','actor']),mad('couch','Lie Down, Please','build','d_mind',['ifFace','build','mind',[['state','actor']],[['ldet','actor',1]]]),mad('cross','A Cross in Blood','build','d_chap',['ldet','all',1]),mad('whisper','What Did He Tell Them?','build','d_press',['hsanSplit',3]),
 mad('trance','Listen to My Voice','gather','d_mind',['ifFace','gather','mind',[['state','actor']],[['ldet','actor',1]]]),mad('blade','A Blade at the Throat','gather','d_major',['skillLock','actor']),mad('confess','The Confession','gather','d_pen',['ldetAll','actor']),mad('friends','Her New Friends','gather','d_heir',['exhaustHere']),mad('marks','Signs in the Bark','gather','d_chap',['morale',-1]),
 mad('syringe','Out of the Tree','gather','d_medic',['woundPerMind','actor']),mad('rumour','A Quiet Word','gather','d_press',['hsanHurt']),mad('ambush','Hit from Behind','gather','d_fist',['nightOut',[]]),mad('thief','A Thief at Night','gather','d_relic',['maybeOne',['stone','amulet']]),
 mad('coward','“You Are a Coward!”','explore','d_major',['skillLock','actor']),mad('silence','She Will Not Answer','explore','d_mind',['ifFace','explore','mind',[['state','actor']],[['ldet','actor',1]]]),mad('field','A Field of Crosses','explore','d_chap',['ldetAll','actor']),mad('queen','She Gives the Order','explore','d_heir',['findDet']),mad('knife','The Scalpel','explore','d_medic',['wound','actor',1],['san','actor',1]),
 mad('mask','Her Other Face','explore','d_relic',['maybe','amulet',1]),mad('log','Trapped','explore','d_fist',['nightOut',[]]),mad('cult','A Meeting in the Wood','explore','d_press',['hsan',1])];
// ----- morning cards of the horror mode -----
const dev=(k,n,icon,ev,th,pw,req,rw,te,o)=>Object.assign({k:'h_'+k,n,icon:icon.replace('mad ',''),mad:/^mad /.test(icon)?1:undefined,ev,th:{n:th,pw,req,rw},te},o);
const DMORN=[
 dev('bats','A Cloud of Bats','mad explore',[['mwHalf']],'Nets Around the Camp',2,{},[['pal',1]],[['del','first']]),
 dev('sorcerer','The Man by the Fire','mad explore',[['oneThreat']],'A Ring of Stones',1,{res:{stone:1}},[['det','actor',5]],[['state','first']]),
 dev('film','A Black Film','explore',[['film',3]],'Old Protection',1,{},[['res','wood',1]],[['loseItem',1,1]]),
 dev('dawn','A Grey Dawn','explore',[['del','pick'],['as','first',[MYS({curse:1})]]],'White Stones',1,{res:{stone:1}},[['calm','all',1]],[['state','first']]),
 dev('land','Damned Ground','explore',[['del','pick'],['as','first',[MYS({curse:1,treasure:2},3)]]],'Read the Old Scrolls',1,{},[MYS({spell:1})],[['san','first',1]]),
 dev('mark','A Mark on the Tent','explore',[['huntTok','mdang'],['cultIn',1]],'We Are in Danger',1,{res:{wood:1}},[['mw',1]],[['wx','animals']]),
 dev('fight','Blood by the Spring','explore',[['cultIn',1],['huntAdd',1,'any']],'Follow the Tracks',1,{},[['peekUnder']],[['huntFightTop']]),
 dev('watch','Someone in the Bushes','explore',[['del','first'],['cultIn',1]],'Take Up Arms',1,{res:{wood:1}},[['weapon',1],['mw',1]],[['huntTok','mdang']]),
 dev('feet','Bare Feet in the Mud','mad gather',[['cultIn',1]],'Make Ready',1,{},[['peekUnder']],[['huntTok','mdang']]),
 dev('fear','Creeping Fear','gather',[['state','first']],'Stronger Together',2,{},[['det','all',1]],[['san','all',1]]),
 dev('past','The Past Comes Back','gather',[['each',[['ifDet',[['ldet','actor',1]],[['state','actor']]]]]],'Talk It Over',2,{},[['unstate']],[['brk']]),
 dev('known','I Have Been Here','mad gather',[['state','first'],['huntTok','mdang']],'Old Knowledge',1,{},[['calm','actor',1]],[['hsan',2]]),
 dev('tide','The Black Tide','gather',[['roll1','all','build']],'Hold Together',2,{},[['roll1','all','build','calm']],[['san','first',1]]),
 dev('hope','A Short Letter','gather',[['hsan',2]],'A Speech',2,{},[['undel','actor']],[['hsan',1]]),
 dev('traitor','He Smiled and Ran','gather',[['hmad']],'Close Ranks',2,{},[['undel','actor']],[['san','first',1]]),
 dev('shades','Somebody Watches','book',[['del','weak']],'Night Watch',1,{},[['det','actor',1]],[['wx','animals']]),
 dev('leader','Hard to Lead','mad build',[['morale',-1],['ifLow',[['del','first']]]],'New Hope',1,{},[['det','actor',1]],[['perDel',[['wound','actor',1]]]]),
 dev('scream','Screams in Our Sleep','gather',[['san','first',2]],'A Soft Song',1,{},[['det','actor',2]],[['san','first',2]]),
 dev('vision','We All Dreamt the Same','book',[['mTok','explore'],['brk']],'Think It Through',2,{},[['drawInv',1]],[['mTok','build'],['mTok','gather'],['mTok','explore']],{diff:1}),
 dev('clouds','No Sun Today','book',[['snowMorale']],'A Quick Roof',1,{pal:1},[['roof',1]],[['wx','snow']]),
 dev('quarrel','A Quarrel','book',[['quarrel']],'Make Peace Again',2,{},[['det','all',1]],[['quarrel']]),
 dev('howl','The Howling','book',[['as','first',[MYS({mbeast:1})]]],'Guards for the Night',2,{},[['mw',1]],[['as','first',[MANY()]]]),
 dev('water','The Water Moves','book',[['mTokPick',2]],'Paint the Barrels',1,{res:{paint:1}},[['det','actor',3]],[['mTok','build'],['mTok','gather'],['mTok','explore']]),
 dev('rain','Ruins After the Rain','book',[['adjTok','myst',3]],'Cover the Stores',1,{pal:1},[['morale',1]],[['as','first',[MANY()]]]),
 dev('gift','A Box Behind the Tent','book',[['gift',4]],'Courage',1,{},[['det','actor',1],['res','paint',1]],[['as','first',[MANY()]]]),
 dev('portal','The Room Has Changed','book',[['del','weak'],['campTo','mountains']],'Look Around',1,{},[['twoLands']],[['coverTerr','mountains']]),
 dev('moon','The Eye of the Moon','book',[['del','first'],['cover','del','any']],'Wash Off the Signs',1,{res:{paint:1}},[['uncover']],[['del','first']]),
 dev('cold','Bitter Cold','book',[['wxDie','snow']],'Warm Herbs',2,{res:{paint:1}},[['calm','helpAll',1]],[['palHalf']]),
 dev('pour','It Never Stops','book',[['adjTok','sky',3]],'Simple Cover',1,{pal:1,res:{wood:1}},[['roof',1]],[['wxDie','rain']]),
 dev('light','A Little Sun','book',[['morale',-1],['del','first']],'A Good Day',1,{},[['calm','actor',1]],[['ldet','first',1]]),
 dev('grey','Tired to Death','book',[['groupOr',3,[['helpOff','card']],'No helper uses a skill while this card lies here']],'A Feast',2,{res:{food:1}},[['morale',1],['morale',1]],[['helpOff']]),
 dev('red','A Red Veil','book',[['del','first'],['perDel',[['wound','actor',1]]]],'Clear Eyes',1,{},[['det','actor',1]],[['san','all',1]]),
 dev('ill','Nobody Knows This Illness','book',[['state','first']],'A Day of Rest',1,{},[['pick',[[['heal','actor',1]],[['calm','actor',1]]],['1 life back','1 mind back']]],[['morale',-1]]),
 dev('sky','The Sky Stays Black','book',[['del','first'],['perDel',[['ldet','actor',1]]]],'A Big Fire',1,{res:{wood:1}},[['det','all',1]],[['wx','animals']]),
 dev('mass','The Sermon','book',[['brk']],'Take His Book',2,{},[['pick',[[['takeItem','bible']],[['det','actor',2]]],['Take the Prayer Book','Take 2 determination']]],[['brk']]),
 dev('devout','He Talks to the Statue','book',[['madByMind','first']],'Break the Spell',1,{},[['det','actor',1]],[['san','lowMind',1]]),
 dev('claws','Claw Marks on the Tree','book',[['huntTok','beast'],['huntTok','mdang']],'A Guarded Fire',1,{res:{wood:1}},[['det','actor',2]],[['cultIn',1]]),
 dev('pocket','The Stone in My Pocket','book',[['lose','stone',1]],'Holy Water',1,{},[['dTokOff']],[['lose','amulet',1]]),
 dev('nerves','Every Shadow Moves','book',[['dayOff','rest']],'A Friendly Talk',1,{},[['det','actor',1]],[['dayOff','rest']]),
 dev('ward','The White Stones Are Gone','build',[['cover','stone','any']],'Help from Outside',1,{weapon:3},[['uncover']],[['cover',1,'any']]),
 dev('visit','Everything Has Moved','book',[['actTok','build','time'],['pick',[[['lose','wood',1]],[['lose','stone',1]]],['Lose 1 wood','Lose 1 stone']]],'Clean the Camp',1,{},[['det','actor',1]],[['actTok','build','wood'],['actTok','build','reroll']]),
 dev('moonlit','Full Moon','build',[DROLL('first','hurt')],'Build a Barrier',2,{res:{wood:1}},[['pal',1]],[DROLL('all','hurt')]),
 dev('fury','The Knife in My Hand','build',[['firstStrikes']],'Herbs in Hot Water',2,{},[['calm','actor',1]],[['brk']]),
 dev('roots','Black Roots Everywhere','build',[['mTok','build'],['mTok','gather'],['mTok','explore']],'Burn Them',1,{},[['jobClear']],[['actTok','explore','time']]),
 dev('slide','The Hill Is Moving','build',[['coverNear','mountains']],'A New Path',1,{},[['det','actor',1],['keepPawn','explore',1]],[['coverNear','hills']]),
 dev('growl','The Forest Growls','build',[['adjTok','mdang',2]],'A Strong Drink',1,{terr:'hills'},[['calm','actor',1]],[['huntTok','beast']]),
 dev('blank','What Was I Making?','mad build',[['del','first'],['invGone','del']],'Tidy the Workshop',1,{res:{wood:1}},[['det','actor',1],['ifFace','gather','blank',[['undel','actor']],[]]],[['del','first']])];
for(const c of DMORN)if(c.diff){c.th.diff=1;delete c.diff}
// two wreck cards of the horror mode (the easier rules), one of the campaign
const dw=(k,n,th,rw1,rw2)=>({k:'w_'+k,n,icon:'book',ev:[],th:{n:th,pw:'1-2',rw1,rw2},te:[],wreck:1});
const DWRECK=[dw('circles','Circles in the Sand','Look for Stones',[['res','stone',1]],[['res','amulet',1]]),dw('trees','Painted Trees','Look for Paint',[['res','paint',1]],[['mw',1]]),dw('land','The Landing','Scout Around',[['disc',1]],[['invKeep',3,2]])];
// ----- mystery cards: 6 spells, 6 magic beasts, 6 curses -----
const spl=(k,n,x,ev)=>({k:'s_'+k,n,type:'spell',keep:1,x,ev});
const DMYS=[
 spl('clear','Clear as Glass','Any time: 5 mind back, shared among the helpers.',evs('A Dark Snare',['hsanLow',2])),
 spl('wonder','A Small Wonder','Any time: one of us loses a condition.',evs('The Wonder Is Over',['state','first'])),
 spl('map','The Map That Draws Itself','Any time: a land next to our camp gives 1 more food and 1 more wood.',evs('The Wrong Treasure',['cover','all','camp'])),
 spl('finds','The Singing Chest','Any time: turn 1, 2 or 3 finds into one more than that.',evs('The Chest Is Cursed',['lose2'])),
 spl('gold','Stone to Wood','Any time: 1, 2 or 3 stone into twice as much wood, or up to 3 wood into as much stone.',evs('The Balance',['actTok','build','time'],['actTok','gather','time'],['actTok','explore','time'])),
 spl('twice','Once More with Feeling','When a castaway uses a skill, it works twice.',evs('Turned to Stone',['onlyActs','first',['build','rest','camp']])),
 {k:'b_wolf',n:'The Man Who Changed',type:'mbeast',ops:[['wolf']]},{k:'b_night',n:'The Pale Count',type:'mbeast',ops:[['bloodless']]},
 {k:'b_horn',n:'The Horned One with the Sack',type:'mbeast',ops:[['redBeast',[['startItem']],[['lose2',1]]]]},{k:'b_ghost',n:'The Shining Ghost',type:'mbeast',ops:[['redBeast',[],[['san','actor',1]]]]},
 {k:'b_mud',n:'The Man of Mud',type:'mbeast',ops:[['redBeast',[MYS({spell:1})],[['weapon',-1]]]]},{k:'b_dead',n:'The Walking Dead Man',type:'mbeast',ops:[['redBeast',[],[['wound','actor',1]]]]},
 {k:'c_mist',n:'Red Mist',type:'curse',ops:[['cover',2,'adj']]},{k:'c_sleep',n:'A Heavy Sleep',type:'curse',ops:[DROLL('all','mind')]},{k:'c_voices',n:'Voices Under the Ground',type:'curse',ops:[['adjTok','time',9]]},
 {k:'c_hunt',n:'The Hunt Is On',type:'curse',ops:[['huntTok','beast'],['huntTok','mdang']]},{k:'c_howl',n:'A Cry Like Nothing Alive',type:'curse',ops:[['anySplit',4]]},{k:'c_fluid',n:'Black Water from the Ground',type:'curse',ops:[['pickGive','amulet',[['wound','all',1]],'each of us loses 1 life']]}];
// ----- cultists: they hide among the animals. mys: fought with the magic weapon, and it costs mind in place of life -----
const DCULT=[{k:'cu_witch',n:'The Witch',cp:1,str:2,mys:1,mwl:0,del:[['state','actor']],rw:[MYS({spell:1})]},{k:'cu_shaman',n:'The Shaman',cp:1,str:4,mys:1,mwl:0,del:[MYS({curse:1})],rw:[['res','amulet',1]]},{k:'cu_child',n:'The Child',cp:1,str:1,mys:1,mwl:0,del:[['san','actor',2]],rw:[['res','stone',1]]},
 {k:'cu_follower',n:'A Follower',cp:4,str:3,mys:1,mwl:1,del:[['brk']],rw:[['res','stone',1]]},{k:'cu_warrior',n:'A Painted Warrior',cp:4,str:5,wl:2,del:[['ldet','actor',1]],rw:[['res','stone',1]]}].map(c=>Object.assign({cult:1,food:0,fur:0,wl:0,pal:0},c));
// ----- conditions: at most one each -----
const DCOND={harm:{n:'Hurts Himself',x:'Whoever loses mind also loses 1 life.'},nerves:{n:'Nerves',x:'Whoever must give determination gives all of it.'},follow:{n:'They Follow Me',x:'Each book sign costs 1 life.'},doubt:{n:'Cannot Decide',x:'One skill cannot be used.'},awake:{n:'Afraid to Sleep',x:'Each skill costs 1 more determination.'},gone:{n:'A Lost Night',x:'All throw the hurt die of exploring. The card goes back into the pile.'},voices:{n:'Two Minds',x:'Each book sign costs 1 mind.'},blood:{n:'Cannot See Blood',x:'Whoever loses life also gives 1 determination.'}};
for(const c of [...DADV,...DMAD,...DMORN,...DWRECK,...DMYS])CARD[c.k]=c;
for(const c of DCULT)BEAST[c.k]=c;
