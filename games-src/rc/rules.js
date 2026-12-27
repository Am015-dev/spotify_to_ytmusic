// ===== The rules book (shell/gx-rules.js): the rules as this game applies them, at most 90 words a page. Pictures are the game's own. =====
(function(){
const M=k=>'media/'+k+'.webp',res=k=>M('icon-res-'+k),act=k=>M('icon-act-'+k),A=k=>'art/'+k+'.webp',die=s=>()=>DFACE(s),pawn=()=>pawnSvg({});
const goal=k=>()=>GOALP[k],S=k=>sheetOf(k);
const exNight=()=>`<div style="display:flex;justify-content:space-around;align-items:flex-start;padding:14px 8px;font-weight:700">${[['cloud','2 rain'],['snow','1 snow'],['paw','palisade −1']].map(([f,t])=>`<span style="display:grid;justify-items:center;gap:6px;width:112px;text-align:center"><span style="display:block;width:72px;height:72px">${DFACE(f).replace('<svg ','<svg style="width:72px;height:72px" ')}</span>${t}</span>`).join('')}<span style="display:grid;justify-items:center;gap:6px;width:112px;text-align:center"><img alt="" src="${res('roof')}" style="width:72px;height:72px;object-fit:contain">roof 1</span></div>`;
const scen=(k,title,blocks,id)=>({id:id||k,title,blocks});
// a page or a row of an added box is there only while that part is on (mixOn: ui.js).
// The horror mode is on in its own game when G.dark is set (its parts are not in G.x).
const x=(k,b)=>Object.assign(b,{x:k}),nx=(k,b)=>Object.assign(b,{nx:k});
const darkNow=()=>typeof G!=='undefined'&&G&&UI.modal!=='start'?!!G.dark:!!(UI.setup.x&&UI.setup.x.dark);
const boxOn=k=>k==='dark'?darkNow():mixOn(k),any=l=>()=>l.split(' ').some(boxOn),showB=b=>(!b.x||boxOn(b.x))&&(!b.nx||!boxOn(b.nx));
const PAGES=[
 {id:'win',title:'How you win',blocks:[
  ['line','You are castaways on a wild island. Everyone wins or loses together.'],
  ['example',goal('marooned'),'Finish the goal of the scenario before the last day ends.'],
  nx('dark',['line','Keep every castaway alive. If anyone dies, you all lose. Friday is the exception.']),
  x('dark',['line','Keep every castaway alive and sound of mind. When one of us dies or goes mad, a helper goes on in that place. Without a helper all is lost.']),
  ['line','Each scenario has its own goal. See [[marooned|Marooned]], the first one.']]},
 {id:'day',title:'Your day',blocks:[
  ['step','<b>Morning.</b> A new [[cards|event card]] comes, [[morale|morale]] counts and the camp gives food and wood.'],
  ['step','<b>You plan.</b> Put each pawn on a [[actions|job]]. Take it back as often as you like.'],
  ['step','<b>Start the day.</b> The jobs are done one after the other.'],
  ['step','<b>Evening.</b> [[weather|Rain or snow]] comes.'],
  ['step','<b>Night.</b> [[night|Everyone eats]] and sleeps.']]},
 {id:'cards',title:'The morning card',blocks:[
  ['line','From day 2, an event card comes each morning.'],
  ['row',M('camp-log'),'Now, then later','It does something at once. Then it waits on the right as a threat.'],
  ['row',act('threat'),'If ignored','The older threat moves left. Pushed off the left, it strikes.'],
  ['line','A card with a book does the scenario’s own harm. The others put a <b>?</b> on building, gathering or exploring.']]},
 {id:'morale',title:'Morale and camp food',blocks:[
  ['line','The first castaway gains or loses determination to match morale, from −3 to +3. At +3 choose 2 determination or heal 1 life. Alone, morale first rises by 1.'],
  ['row',M('camp-log'),'Determination','It pays for skills. Losing what you do not have costs 1 life each.'],
  ['row',res('food'),'Camp food and wood','Each unused source on the camp’s place gives 1. Fish and birds give food.']]},
 {id:'pawns',title:'Pawns and dice',blocks:[
  ['line','Each castaway has 2 pawns.'],
  ['row',pawn,'One pawn throws dice','It can fail, get hurt or meet a surprise.'],
  ['row',pawn,'Two pawns are sure','No dice. Building, gathering and exploring work like this.'],
  ['line','Each place you cross on the way takes 1 more pawn. So do slow-work markers and fog.'],
  ['line','Friday and some [[helpers|helpers]] add pawns.']]},
 {id:'dice',title:'The three dice',blocks:[
  ['row',die('drop'),'Hurt','The one who works loses life.'],
  ['row',die('tick'),'Success','The job is done.'],
  ['row',die('cross'),'Failure','Not done. You gain 2 determination.'],
  ['row',die('ask'),'Surprise','Draw an adventure card for that job. Some come back later.'],
  ['table',[['A die shows','Build','Gather','Explore'],['Hurt, of 6','4','1','3'],['Success, of 6','4','5','5'],['Surprise, of 6','3','3','5']]]]},
 {id:'actions',title:'The jobs',blocks:[
  ['line','They are done in this order:'],
  ['row',act('threat'),'Threat','Bring what the card asks. Take the reward.'],
  ['row',act('hunt'),'[[hunt|Hunt]]','2 pawns.'],
  ['row',act('build'),'[[build|Build]]','1 rolls, 2 are sure.'],
  ['row',act('gather'),'[[gather|Gather]] and explore','1 rolls, 2 are sure.'],
  ['row',act('camp'),'Tidy the camp','1 pawn. +2 determination and morale +1. With 4 castaways, one or the other.'],
  ['row',act('rest'),'Rest','1 pawn. Get 1 life back.']]},
 {id:'build',title:'Build',blocks:[
  ['table',[['Castaways','Shelter, roof or palisade'],['1 or 2','2 wood or 1 fur'],['3','3 wood or 2 fur'],['4','4 wood or 3 fur']]],
  ['row',res('shelter'),'Shelter','Roof and palisade need it.'],
  ['row',res('roof'),'Roof','Each level keeps 1 cloud off your stores.'],
  ['row',res('palisade'),'Palisade','Takes a hit of a storm or an animal.'],
  ['row',res('weapon'),'Weapon','+1 for 1 wood.']]},
 {id:'tools',size:[88,88],title:'Inventions',blocks:[
  ['line','Build also makes inventions, in the Workshop.'],
  ['row',A('inv-rope'),'Rope','Needs a plain. Other inventions need it.'],
  ['row',A('inv-fire'),'Fire','Needs mountains. Palisade +1.'],
  ['line','Each needs a kind of land you have found, or another invention, and sometimes wood or fur. Once made, it stays. Tap Goal, then All cards, to see every one.']]},
 {id:'gather',title:'Gather and explore',blocks:[
  ['row',res('wood'),'Gather','Take 1 from one source on a place outside the camp.'],
  ['row',act('explore'),'Explore','Turn up a new place next to land you know.'],
  ['row',M('hex-beach'),'New land','It can allow new inventions, and bring beasts, finds or totems.'],
  ['line','What you gain arrives only after all the jobs.'],
  ['line','Animal tracks cost 1 life if you work there without a weapon.']]},
 {id:'hunt',size:[88,88],title:'Hunting',blocks:[
  ['line','2 pawns fight the top beast of the hunting deck.'],
  ['step','Compare its <b>strength</b> with your <b>weapon</b>.'],
  ['step','Lose 1 life for each point the beast is stronger.'],
  ['step','Your weapon drops by the number on the beast.'],
  ['step','Take its food and fur.'],
  ['row',A('beast-boa'),'Where beasts come from','Exploring and some cards put them in the deck.']]},
 {id:'life',size:[88,88],title:'Life and skills',blocks:[
  ['row',M('camp-carpenter'),'Life','Each castaway has their own. Some marks lower morale when life is lost there.'],
  ['row',M('camp-cook'),'Skills','Tap a castaway. Determination pays for a skill, once a day each.'],
  ['line','Anything you must pay but cannot costs 1 life for each one missing.'],
  ['line','Resting, the Pot, the Fireplace and a few cards heal.']]},
 {id:'weather',title:'Weather',blocks:[
  ['line','The dice of the day are rolled, plus any clouds from cards. Tap Goal to see which days have dice.'],
  ['row',die('snow'),'Snow cloud','Burns 1 wood to keep warm.'],
  ['row',die('cloud'),'Rain or snow above your roof','Each one ruins 1 food and 1 wood.'],
  ['row',die('paw'),'Animals die','Takes food, knocks down the palisade or attacks with strength 3.'],
  ['row',res('palisade'),'Storm','Palisade −1.']]},
 {id:'night',title:'Night',blocks:[
  ['row',res('food'),'Eat 1 food each','Whoever cannot eat loses 2 life. You choose who.'],
  ['row',res('shelter'),'No shelter','Everyone loses 1 life.'],
  ['row',A('inv-cellar'),'Food spoils','Dry food keeps. So does food with a Cellar.'],
  ['line','You may move the camp to a place next door. Roof and palisade are halved, rounded up. Without a built shelter they are lost.'],
  ['line','Then the first castaway changes.']]},
 {id:'example',title:'One evening',blocks:[
  ['example',exNight,'Day 8. Two castaways and Friday have 4 food, 5 wood, roof 1, palisade 1.'],
  ['step','The snow cloud burns 1 wood: 4 wood left.'],
  ['step','2 rain and 1 snow are 3 clouds. The roof stops 1, so 2 get past: −2 food, −2 wood.'],
  ['step','The palisade drops to 0.'],
  ['step','At night the two castaways eat 2 food. Friday eats nothing. <b>0 food and 2 wood</b> are left.']]},
 {id:'helpers',size:[88,88],title:'Friday and helpers',blocks:[
  ['row',M('camp-friday'),'Friday','Joins 1 or 2 castaways. Needs no food or shelter. Alone on a job, the surprise die can only wound him.'],
  ['row',A('item-hammer'),'Starting items','Shared, 2 uses each.'],
  ['row',A('inv-map'),'Map, Belts, Raft, Lantern, Shield','Each adds a pawn for one kind of job.'],
  ['line','The dog comes only when you are alone. It helps hunt and explore. Finds and skills can help too. Only a castaway or Friday can lead.']]},
 {id:'setup',title:'Setting up',blocks:[
  ['line','<b>Play</b> starts Marooned by the book: all piles shuffled and 2 starting items.'],
  ['table',[['Days','Weather dice'],['1 to 3','none'],['4 to 6','rain'],['7 to 12','all three']]],
  ['line','Friday comes with 1 or 2 castaways, the dog only when you are alone.'],
  ['line','<b>First game</b> gives tips for three days.']]},
 {id:'modes',title:'Easier and harder',blocks:[
  ['line','Tap <b>Change</b> under Play.'],
  ['heading','From the rule book'],['line','<b>With help</b>, <b>Hard</b>, and a wreck drawn at random on day 1.'],
  ['note','It is a hard game. Most games by the book are lost.'],
  ['line','<b>Journey</b> tells one story in 15 stops, from the first night to the way home.']]},
 {id:'driftwood',title:'The Driftwood Box',on:any('beasts hadv events mys finds'),blocks:[
  ['line','More cards for any island. You switch each part on or off with <b>Change</b> under Play. The rules of the island stay.'],
  x('beasts',['row',act('hunt'),'New animals','Seven more lie among the beasts. Some bring a surprise.']),
  x('hadv',['row',act('hunt'),'Stories on the hunt','They lie among the beasts: do what the story says. A card that asks for a beast skips them, then the pile is shuffled.']),
  x('events',['row',M('icon-act-threat'),'New mornings','Seven more event cards. Some switch off Rest, tidying or skills for a day.']),
  x('mys',['row',M('back-default'),'New mystery cards','The chart marks the next new land: one exploring job there digs for 3 treasures.']),
  x('finds',['row',act('explore'),'New finds','Bandage and grog help after a throw, the pistol in a fight.'])]},
 {id:'driftwood2',title:'Driftwood: camp and tools',on:any('homes glass beach garden trail spy'),blocks:[
  x('homes',['row',res('shelter'),'Better shelters','With a shelter, the workshop offers one more job for the land under our camp. It stays behind when we move to other land.']),
  x('glass',['row',A('inv-pot'),'Glass','Make Glass first. Eight new tools need it.']),
  x('beach',['row',act('gather'),'Beach','Search the beach once a day.']),
  x('garden',['row',act('gather'),'Garden and pen','Plains bring herbs that heal. Birds can go into the pen: two give 1 food a day.']),
  x('trail',['line','On The Smoking Mountain we can climb the volcano on days 1 to 3.']),
  x('spy',['line','Three spyglasses: break one for 5 determination.'])]},
 {id:'driftwood3',title:'Driftwood: people',on:any('folk crew hdog traits secrets'),blocks:[
  x('folk',['row',()=>XFACE('gamer'),'Gamer and Sailor','Two more castaways, with their own skills and life.']),
  x('crew',['row',()=>XFACE('artist'),'The crew','One came along. It makes the game easier and does not count as a castaway.']),
  x('hdog',['line','The hunting dog is one more pawn for the hunt: weapon +1 there and 1 wound less.']),
  x('traits',['row',M('camp-log'),'Traits','Each castaway gets one: something harder, something easier. Tap a castaway to read it.']),
  x('secrets',['row',M('camp-whisper'),'Secrets','A trouble or a hope until it is settled. At one table, read only your own.'])]},
 {id:'dark',title:'The Whispering Dark',on:any('dark'),blocks:[
  ['line','A horror mode. It takes the place of the other extras, and has its own castaways, morning cards and surprise cards.'],
  ['row',()=>XFACE('d_mind'),'Mind','Each castaway has 5. At 1 a <b>breakdown</b> comes that night: we lose 2 things from our stores before supper. At 0 the castaway goes mad.'],
  ['row',()=>XFACE('d_medic'),'Helpers','When one of us dies or goes mad, a helper goes on in that place. Without a helper we lose. A death costs 2 morale.'],
  ['line','Three cards of whoever went mad join the surprise piles.']]},
 {id:'dark2',title:'Dark: helpers and guide',on:any('dark'),blocks:[
  ['line','Two helpers stand by (four with help, none in the hard game). Each helps once a day under <b>Our things</b>, for 1 of its 3 mind. After that it goes mad.'],
  ['row',()=>XFACE('d_guide'),'The guide','Takes the place of Friday: 2 pawns with one or two castaways, else 1. With one castaway, when he would die, a breakdown comes and for two days he can do less. With two or more, he is dead for good.']]},
 {id:'dark3',title:'Dark: magic and cultists',on:any('dark'),blocks:[
  ['line','<b>Cultists</b> hide among the animals. Most have magic strength: only our <b>magic weapon</b> counts, and what is missing costs mind, not life.'],
  ['line','The <b>Spiral Spear</b> (1 stone, mountains) gives magic weapon +1. The <b>Stone Amulet</b> costs 1 stone, <b>White Paint</b> needs a plain. We can make them again and again.'],
  ['line','<b>Scout and hunt</b>: 3 pawns see two cards and fight one.'],
  ['line','<b>Magic beasts</b>: throw the animal die until the palisade side comes.']]},
 {id:'dark4',title:'Dark: marks',on:any('dark'),blocks:[
  ['line','One side of each hurt die costs 1 mind. 1 <b>white paint</b> stops it.'],
  ['line','<b>Madness mark</b> on a job: whoever leads it next loses 1 mind.'],
  ['line','<b>Delusion</b>, the red eye: some cards hurt that castaway more.'],
  ['line','<b>Condition</b>: at most one each, with a lasting harm. Tap the portrait.'],
  ['line','<b>Magic danger</b>: on land it costs 1 mind while our magic weapon is 0. On the hunt it makes the next cultist 1 stronger.'],
  ['line','<b>Stone</b> comes from mountains.']]},
 {id:'ship',title:'The Survey Ship',on:any('sevents sfolk'),blocks:[
  ['line','Pieces for every island. You switch each part on or off with <b>Change</b> under Play.'],
  x('sevents',['row',M('icon-act-threat'),'14 more mornings','Some leave a mystery mark on a job or a land. After the next job there, good or bad, a mystery card of that kind comes. Often nobody knows which kind.']),
  x('sfolk',['row',()=>XFACE('missionary'),'The Missionary','One more castaway. His first morale mark lifts morale. He keeps food fresh, stops surprise cards and throws a waiting card away.'])]},
 {id:'ship2',title:'The crew of the ship',on:any('boy horse surgeon parrot lookout'),blocks:[
  ['line','They make the game easier: two for an easy game, one for a normal one, none for a hard one. They are not castaways and do not eat.'],
  x('boy',['row',()=>XFACE('boy'),'Boy','One more pawn that helps on any job. The weather hurts him. He has 5 life.']),
  x('horse',['row',()=>XFACE('horse'),'Horse','One more pawn that helps on any job. With the horse no land is far away.']),
  x('surgeon',['row',()=>XFACE('surgeon'),'Surgeon','He picks a herb one day and heals 1 life the next.']),
  x('parrot',['line','The parrot gives the first castaway 2 determination each morning.']),
  x('lookout',['line','The lookout sees the next land.'])]},
 scen('marooned','Marooned',[
  ['example',goal('marooned'),'1. Marooned, 12 days.'],
  ['line','Make <b>Fire</b>, and build a <b>signal pile</b> of 15 wood.'],
  ['line','The pile takes five stages: 1, 2, 3, 4 and 5 wood. One stage a day, added before the jobs. The Mast and Lamp Oil fill the stage too: what does not fit is lost.'],
  ['line','Have both on day 10, 11 or 12, and a ship sees you.']]),
 scen('hexed','The Hexed Isle',[
  ['example',goal('hexed'),'2. The Hexed Isle, 10 days.'],
  ['line','Raise a <b>Cross</b> on five different places and live to the morning. Each costs 2 wood.'],
  ['line','Book cards bring fog: 1 more pawn there, and the land is hidden.'],
  ['line','The first totem is a temple to search. The second hurts. Later ones bring fog.']]),
 scen('stranded','Stranded Friend',[
  ['example',goal('stranded'),'3. Stranded Friend, 8 days.'],
  ['line','Build the <b>Rescue Raft</b> and row out to Ada before her wounds kill her.'],
  ['line','Then build the <b>Lifeboat</b>.'],
  ['line','Ada loses 2 life a night until rescued. Then she joins the camp and can only rest.']]),
 scen('volcano','The Smoking Mountain',[
  ['example',goal('volcano'),'4. The Smoking Mountain, 8 days.'],
  ['line','Explore lands and search shrines, then build the <b>Skiff</b>.'],
  ['table',[['Castaways','New lands','Shrines'],['1 or 2','6','3'],['3','7','4'],['4','8','4']]],
  ['line','You start on a river with Knife and Shovel made. Rain comes from day 4.']]),
 scen('volcano2','Lava and ash',[
  ['line','Every explore takes 1 more pawn.'],
  ['line','Shrines hold 3, 4, 4 and 5 mystery cards. The last two take 1 pawn more.'],
  ['line','From day 4 lava takes the places marked with that day. If it reaches the camp, you lose, so move in time.'],
  ['line','Book cards bring ash: 1 more pawn on two places.'],
  ['line','Fur counts as wood for shelter, roof and palisade.']]),
 scen('raiders','The Raiders’ Island',[
  ['example',goal('raiders'),'5. The Raiders’ Island, 9 days, no weather dice.'],
  ['line','<b>Burn the fort</b> and live to the end of that day.'],
  ['line','You start with the Flask of Rum and the Pipe.'],
  ['line','The first four totems are villages. Finding one costs 1 life, the fourth 3 without Medicine. From the second, also 1 wood or food.']]),
 scen('raiders2','Fighting the raiders',[
  ['line','The fort shows itself on day 4.'],
  ['line','2 pawns attack over explored land. A castaway must lead, and loses 1 life for each point the strength beats your weapon.'],
  ['table',[['Target','Strength'],['Village','4, plus 1 per totem seen'],['Fort','21, minus 3 per burnt village']]],
  ['line','Work near raiders takes 1 more pawn. No camp there.'],
  ['line','Book cards are raids: each loses 3 life minus burnt villages, and the camp moves. If it cannot, you lose shelter, roof and palisade, or 2 life each without a shelter.']]),
 scen('settlers','Settlers',[
  ['example',goal('settlers'),'6. Settlers, 12 days.'],
  ['line','Have a shelter, with roof, palisade and weapon at 1 or more, and all 9 dealt inventions, when a day ends.'],
  ['line','Children arrive on days 7, 9 and 11. They must be fed.'],
  ['line','Book cards spoil crops. Totems are wasteland. Restore land removes a black marker.']]),
 scen('doctor','The Missing Surgeon',[
  ['example',goal('doctor'),'Driftwood Box, sheet 8. 10 days of rain.'],
  ['line','Lands with a totem are his old camps. Finding one costs 1 morale.'],
  ['line','<b>Search</b> one a day: 1 or 2 pawns, only the good-or-bad die. Each camp tells a part of the story, sets a rule and gives a new idea. There are 30 pages and 16 endings.'],
  ['line','The fifth camp says how we win.']]),
 scen('doctor2','The surgeon: rain and ideas',[
  ['line','Rain hurts people, not stores: each rain cloud over the roof costs the first castaway 1 life, each snow cloud everybody.'],
  ['line','Few tools are known: Fire, Knife and Rope are made, Basket, Lantern and Sack can be made.'],
  ['line','<b>Think up a tool:</b> 1 pawn and 3 determination bring any idea for tomorrow. Everybody can make every tool here.'],
  ['line','Book cards are fog: 1 more pawn for the next exploring job. Several add up.']]),
 scen('captain','The Old Captain’s Chart',[
  ['example',goal('captain'),'Driftwood Box, sheet 9. 6 days.'],
  ['line','<b>Dig</b> on four lands with a totem: a gather job, only the good-or-bad die, and 1 determination or more. One card for each.'],
  ['line','The fourth hole costs exactly 1 and holds a letter.'],
  ['line','With the letter and 20 gold we leave when night falls.'],
  ['table',[['Gold','Worth'],['Diamonds','as printed'],['Other cards we keep','1'],['Doubloon','2'],['Chest of Gold','5']]]]),
 scen('captain2','The chart: animals and letters',[
  ['line','Nobody hunts. An animal of new land comes the next morning. Everybody fights it alone. Then our weapon drops by its strength, and we get its food and fur.'],
  ['line','Book cards are pirates: palisade −1.'],
  ['line','There are 8 letters. After each one the next trip starts with 5 determination and costs 5 more gold. One letter leads to the great treasure.']]),
 scen('cages','The Cage Thieves',[
  ['example',goal('cages'),'Driftwood Box, sheet 10. 10 days.'],
  ['line','Save 3 hurt animals and have the camp on the first beach when a day ends.'],
  ['line','Make a <b>Cage</b> (rope, 2 wood) for each. Then send 2 pawns, once a day: a fight of strength 4 without food or fur.'],
  ['line','Each saved animal eats 1 food a night. If one starves, you lose.'],
  ['line','Two places are wild rivers. Gathering takes 1 more pawn. New land gives 1 of each thing seen there. Book cards: morale −1.']]),
 scen('clocks','Yesterday and Today',[
  ['example',goal('clocks'),'Driftwood Box, sheet 11. 10 days.'],
  ['line','Odd days are the past: animals come. Even days are the present: it rains, and at the end everyone loses 1 life.'],
  ['line','Totem lands hold the plants: 1 and 3 if found in the past, 2 and 4 in the present. Gather each in its own time.'],
  ['line','With all 4, mix the cure on an even day and live to its end.'],
  ['line','Book cards: a trap in the past, 1 life each in the present. Finds differ too.']]),
 scen('cove','The Clock and the Crocodile',[
  ['example',goal('cove'),'Driftwood Box, extra sheet. 6 days.'],
  ['line','When day 6 ends: a way from camp to the bay, the crocodile in the bay, a spear for each (Friday too), 2 determination each.'],
  ['line','Lure it: 1 food and a gather job on a land next to it. Nobody gathers where it is.'],
  ['line','Everyone starts with 5 life lost. No skills, no own inventions. A gather job gives 2. Tidying only lifts morale. Threats do nothing.'],
  ['line','A secret spell throws any die again, twice.']]),
 scen('survey1','Ten Days of Collecting',[
  ['example',goal('survey1'),'Survey Ship, first island. 10 days.'],
  ['line','On the evening of day 10 we need 16 points and 3 of the 4 kinds: a plant 5, a rare animal 5, a chest set 4, a fossil 1.'],
  ['line','<b>Plants</b> grow on totem lands. An explore job, and we need the Pot. Each plant brings a trouble, then waits like a morning card.'],
  ['line','<b>Rare animals</b> live on land with animal signs. 2 pawns, an empty cage and a fight with an unknown animal. No food, no fur.'],
  ['line','<b>Fossils</b>: a gather job on hills or mountains, also under our camp.']]),
 scen('survey1b','The Naturalist and the chests',[
  ['row',()=>XFACE('naturalist'),'The Naturalist','Comes along with 1 pawn. Eats and sleeps like us, but costs do not rise. If the Naturalist dies, we lose.'],
  ['line','<b>Chests</b> (3 wood): 1 pawn puts up to 2 of 3 on wood, fishing and bird spots. Those spots give nothing any more. With all three kinds, each book card fills a set.'],
  ['line','<b>Cages</b> (rope, 2 wood): two each time, never more than 4 empty ones.'],
  ['line','Rain from day 5, animals from day 8, a storm on day 10.']]),
 scen('survey2','The Broken Ship',[
  ['example',goal('survey2'),'Survey Ship, second island. 8 days.'],
  ['line','Repair all <b>6 parts of the ship</b>, small or best. Then we may sail in the evening. A full barrel keeps 2 plants or animals; the rest die.'],
  ['table',[['Part','Small','Best, and what it gives'],['Mast','1 big tree, 1 fur','2 big trees, 1 fur: 2 finds'],['Cabin','1 wood','2 wood, 1 fur: Naturalist 2 life'],['Cannons','1 wood','2 wood, Fire: weapon +2'],['Rudder','1 wood','2 wood, Rope: morale +2'],['Main hold','1 wood','2 wood, 2 fur, Medicine: all 1 life'],['Fore hold','2 wood, 1 fur','2 wood, 2 fur, Rope: food keeps']]]]),
 scen('survey2b','Trees, water and storms',[
  ['line','<b>Big trees</b> stand on land with a totem and wood. Felling one is a gather job.'],
  ['line','A <b>barrel</b> costs 1 wood. 1 pawn fills one at a river, no dice, once a day at each river. A camp on a river fills one every morning.'],
  ['line','<b>Search for animals</b> on land with animal signs: one more card for the hunt, once on each land.'],
  ['line','Rain every day, animals from day 3, a storm every night from day 6. Book cards: everybody loses 1 determination. There is a morning card on day 1 too.'],
  ['line','After a won first island you can go on with the same castaways. The storm takes half of your tools, and more points give a better start.']]),
 scen('voyage3','The Open Sea',[
  ['example',goal('voyage3'),'Survey Ship, third island. 12 days.'],
  ['line','The Naturalist sounds shoals: 1 with one or two castaways, 2 with three, 3 with four. Then we sail out of the harbour.'],
  ['line','Every night the ship sails one place on, the way it looks, if nothing lies on our place. <b>Turn</b> and <b>Clear</b> are exploring jobs.'],
  ['line','Every morning one hidden token on our place works once. Then it blocks us until we clear it.']]),
 scen('voyage3b','The ship and the storm',[
  ['line','Every evening two dice damage two of the six parts. Damage beyond V: all is lost.'],
  ['line','A damaged part also hurts us every morning, until 1 pawn deals with its card.'],
  ['line','A repair or such a job leaves the part <b>safe once</b>: the next damage there does nothing.'],
  ['line','<b>Hunt</b>: 2 pawns, as much food as our weapon, but a fight costs 1 weapon. Nets give 2 back.'],
  ['line','A “?” is a die on the risk card. Nothing spoils at sea.']]),
 scen('voyage4','The Neighbours',[
  ['example',goal('voyage4'),'Survey Ship, fourth island. 10 days.'],
  ['line','Fetch the secrets of the tribes: 2 with one or two castaways, 3 with three, 4 with four. The tribes live on land with a totem.'],
  ['line','Every night the camp moves towards a tribe. On the same land we <b>trade</b>: a find lies on each of three things, we keep one find and lose what is under it.'],
  ['line','Then each <b>gift</b> of what they want lifts the mood by 1. In the best mood they tell where the secret lies.']]),
 scen('voyage4b','Moods and secrets',[
  ['line','A secret lies one land away from the tribe: an exploring job fetches it.'],
  ['line','Each night every tribe reacts. Friendly: 1 culture point. Angry: everybody loses 1 determination. Furious: also palisade -1.'],
  ['line','The red die and every book card lower moods. Fewer than three things to trade: mood -1.'],
  ['line','<b>Lure</b>: 1 pawn and the wanted good bring a tribe next to our camp. The good comes back.']]),
 scen('survey5','The Fever',[
  ['example',goal('survey5'),'Survey Ship, fifth island. 8 days.'],
  ['line','Stay alive to the evening of day 8. Plants and animals count 2 once cared for, 5 twice; fossils 1, then 2; a whole set 4; a beach pair 2.'],
  ['line','Only the Naturalist heals (1 herb) and feeds (1 food). From day 4 a plant dies each evening, from day 5 an animal, until cared for.']]),
 scen('survey5b','Herbs, sets and sickness',[
  ['line','Fossils need explored mountains, then hills.'],
  ['line','To mend a set, keep a wood or food that a totem land gave.'],
  ['line','Each day a die brings trouble. 1 herb, picked on plains, stops it or a sickness.'],
  ['line','Each book card costs everybody one skill.']]),
 {id:'mystery',title:'Mystery cards',blocks:[
  ['line','A search says what counts: treasures, traps or creatures. Other cards are put aside and do not count.'],
  ['step','Turn cards until one counts. A trap or creature strikes at once.'],
  ['step','While something bad can still come, you may stop.'],
  ['line','Treasures reach the camp after the jobs.']]},
 {id:'wild',title:'A night in the wild',blocks:[
  ['line','Some cards keep a castaway out for the night.'],
  ['line','What that job gave stays with them. They eat from it, or lose 2 life.'],
  ['line','Without a cave there they lose 1 more. Rain and animals do not touch them. In the morning they come back.']]},
 {id:'points',title:'Points',blocks:[
  ['line','When you win, points say how well: 1 for each life left, more for weapon, roof, palisade and the aims of the scenario.']]},
 {id:'sets',title:'What is in the box',blocks:[
  ['table',[['Cards and pieces','Number'],['Event cards','73, and 3 wrecks'],['Adventure cards','90'],['Mystery cards','52'],['Beasts','16'],['Inventions','30, and 8 for scenarios'],['Island places','11'],['Discovery tokens','22']]],
  ['line','Four castaways: Carpenter, Cook, Explorer and Soldier. Tap Goal, then <b>All cards</b>, to see everything, with search.']]},
 {id:'about',title:'About this version',blocks:[
  ['line','Names, card text and art are ours. Rules and numbers follow a published co-operative survival board game.'],
  ['line','Six scenarios, and more in the Driftwood Box, the Survey Ship, the Whispering Dark and the Thick Logbook. Sheet 7 is a licensed bonus and is not offered.'],
  ['line','You pick who plays under <b>Change</b>. The Soldier is of less use with one or two castaways.'],
  ['line','Healing and moving camp at night are offered to you then.']]}];
// the islands of the Whispering Dark: their own words, while the box is on
{const out=[];for(const k of SCEN_ORDER){const s=S(k);if(s.box!=='dark')continue;const cut=t=>t.match(/[^.!?]+[.!?]+/g).map(x=>x.trim());const l=cut(s.x),m=cut(s.more||'');out.push({id:k,title:s.n,on:any('dark'),blocks:[['example',goal(k),`The Whispering Dark, ${s.rounds} days.`],['line',l.join(' ')]]});if(m.length)out.push({id:k+'b',title:s.n+', more',on:any('dark'),blocks:[['line',m.join(' ')]]})}
 PAGES.splice(PAGES.findIndex(p=>p.id==='mystery'),0,...out)}
// the Thick Logbook: a page or more for every story of the list, from its own sheet (logbook*.js), at most about 75 words each
{const out=[];for(const k of SCEN_ORDER){const s=S(k);if(s.box!=='log')continue;const t=taleOf(k),parts=[[]];let n=0;for(const x of `${s.x} ${s.more||''}`.match(/[^.!?]+[.!?]+(?:[”’)]+)?/g)){const w=x.trim().split(/\s+/).length;if(n+w>70){parts.push([]);n=0}parts[parts.length-1].push(x.trim());n+=w}
  parts.forEach((p,i)=>out.push({id:k+(i||''),title:s.n+(i?', more':''),blocks:(i?[]:[['example',goal(k),`Thick Logbook, ${s.rounds} days. ${t[1]}.`]]).concat(p.length>2?[['line',p.slice(0,Math.ceil(p.length/2)).join(' ')],['line',p.slice(Math.ceil(p.length/2)).join(' ')]]:[['line',p.join(' ')]])}))}
 PAGES.splice(PAGES.findIndex(p=>p.id==='mystery'),0,...out)}
GXR.init({key:'shipwreck-isle',title:'Rules',pages:()=>{const l=PAGES.map(p=>Object.assign({},p,{blocks:p.blocks.filter(showB)})),own=p=>darkNow()&&/^dark\d*$/.test(p.id);return l.filter(own).concat(l.filter(p=>!own(p)))},opens:'[data-open="rules"]',onClose:()=>{if(typeof G!=='undefined'&&G)schedule()},
  colors:{paper:'#fffaf0',ink:'#43342a',soft:'#6a5748',line:'#d9c6a5',head:'#43342a',headInk:'#fffaf0',go:'#a83c28',goInk:'#ffffff'}});
})();
