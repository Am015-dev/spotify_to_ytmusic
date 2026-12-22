// ===================== The Thornbound Throne: solo data (the Bramble) =====================
// Plain data only; the rules live in solo.js, the spec in ../../SOLO-RULES.md. Numbers and functions as published, names and words are ours.
// Card k of the Bramble = seat*100+k: 0..11 basic, 12..19 advanced. tier 3 Bloom, 2 Leaf, 1 Twig. A bid seed is seat*100+50+value.
(function(g){const TB=g.TB=g.TB||{};
const C=(nm,kind,tier,s,ar,tr,cm,fx,txt)=>({id:'br_'+nm.toLowerCase().replace(/\W+/g,'_')+tier,nm,kind,tier,s,ar,tr,cm,v:0,l:0,lc:kind==='advanced'?3:0,fx,txt});
const RUSTLE='Day: the Bramble draws two cards and adds the one with the better Tier here, face-down. The other is discarded.';
const RAM='Autumn: if this is its only Active card in the Region, it moves to the Region of the top wish and gets 1 Influence token.';
const NETTLE='Deadly (Night). An Active rival Follower Eliminates this card.';
const stick=C('Stick Folk','basic',1,3,'follower',['inv'],[],[],''),ram=t=>C('Root Ram','basic',t,5,'war_machine',['inv'],[],['brRam'],RAM),
  rustle=(t,s)=>C('Leaf Rustle','basic',t,s,'ruse',['inv'],[],['brRustle'],RUSTLE),hedge=C('Hedge Captain','basic',2,8,'captain',[],[],[],''),nettle=t=>C('Nettle Child','basic',t,5,'agent',[],[{n:'deadly'}],['agentDrawback'],NETTLE);
const stump=C('Crowned Stump','advanced',3,11,'heir',['inv'],[],[],''),oak=C('Old Oak','advanced',3,13,'champion',['res'],[],[],''),vine=C('Strangling Vine','advanced',3,6,'agent',['res'],[{n:'deadly'}],[],'Deadly (Night).'),
  log=C('Hollow Log','advanced',3,6,'ruse',['inv'],[],['brLog'],'Day, before anything else of the Bramble: it reveals one more Thorn. If no Briar lies here, it places one.');
const T=(n,nm,briars,step,txt)=>({n,nm,briars,step,txt});
const G2=(n,a,b)=>({n,a:{nm:a[0],bite:a[1],txt:a[2]},b:{nm:b[0],bite:b[1],txt:b[2]}});
TB.SOLO={
NAME:'The Bramble',SHORT:'Bramble',COLOR:'#6b7f3a',SITE:'The Root Cellar',
CARDS:[stick,stick,stick,ram(1),rustle(1,1),hedge,hedge,ram(2),nettle(2),C('Rose Heir','basic',3,10,'heir',['res'],[],[],''),rustle(3,3),nettle(3),stump,stump,oak,oak,vine,vine,log,log],
SEEDS:[2,5,6,7,8,9,10,12],
SUIT_OF_REGION:['secrets','oaths','relics'],
// Will cards: r = the Regions in order (suit follows the Region), a = arrow ('L' or 'R'), st = tries to steal
WILL:[{r:[1,2,0],a:'R',st:1},{r:[2,0,1],a:'R',st:1},{r:[0,2,1],a:'R',st:1},{r:[0,1,2],a:'R',st:0},{r:[1,0,2],a:'R',st:0},{r:[2,1,0],a:'R',st:0},
 {r:[1,2,0],a:'L',st:0},{r:[2,0,1],a:'L',st:0},{r:[0,2,1],a:'L',st:0},{r:[0,1,2],a:'L',st:1},{r:[1,0,2],a:'L',st:1},{r:[2,1,0],a:'L',st:1}],
// Root cards: r = the Regions in order, all = 1: all Supporters to the first Region, 0: spread; back = the Region named on the back
ROOT:[{r:[0,1,2],all:1,back:0},{r:[0,2,1],all:1,back:0},{r:[1,0,2],all:1,back:1},{r:[1,2,0],all:1,back:1},{r:[2,0,1],all:1,back:2},{r:[2,1,0],all:1,back:2},
 {r:[0,1,2],all:0,back:0},{r:[0,2,1],all:0,back:1},{r:[1,0,2],all:0,back:2},{r:[1,2,0],all:0,back:1},{r:[2,0,1],all:0,back:2},{r:[2,1,0],all:0,back:0}],
LOC:[[1,'Clears your strongest Council and puts 2 tokens there.'],[1,'2 Lore.'],[1,'The Favour. Has it already: 1 more Influence.'],[2,''],[1,'You discard two cards from your hand or Deck top.'],[1,'All its Blooms go back on top of its Deck.']],
FAVOUR:{nm:'More Thorns',txt:'Start of the Year: the Bramble reveals one more Thorn.'},
THORNS:[
T(1,'Bare Spikes',2,'','Its cards next to a Briar gain Deadly.'),
T(2,'Thick Bark',2,'','Its cards next to a Briar gain Invulnerable.'),
T(3,'Deep Roots',2,'autumn','Autumn: its strongest card next to each Briar gets 1 Influence token and stays Active.'),
T(4,'Sweet Scent',3,'','Briar Regions, after a Clash: if it lost, 1 token on the Council of its top wish. If it won, 1 Influence for each token there.'),
T(5,'Tall Growth',3,'','It has +3 Strength next to each Briar.'),
T(6,'Fresh Shoots',3,'day','Day, next to a Briar: if it has no Bloom here, it adds its top Deck card.'),
T(7,'Tangled Feet',2,'','You may not use Rally or Retreat next to a Briar.'),
T(8,'Creeping Gain',3,'','It gains 1 Influence for each Clash it wins next to a Briar.'),
T(9,'Torn Coats',2,'day','Day, next to a Briar: for each of your Active cards here discard a hand card. Too few? Discard cards from here.'),
T(10,'Wall of Green',2,'','It has +5 Strength next to each Briar.'),
T(11,'Whispering Leaves',2,'autumn','Autumn, for each Briar: send one of your Active cards there to the Lost Pile, or discard one of your Council cards. Neither? It gains 2 Influence.'),
T(12,'Heavy Hearts',3,'','Next to a Briar its Herald Reward is doubled.'),
T(13,'Burning Hedge',2,'','You beat it next to a Briar? Burn a random card of your Site of Power. None left? Lose all your Lore.'),
T(14,'Morning Dew',1,'autumn','Autumn: with an Active card next to a Briar it gains 3 Lore.'),
T(15,'Black Night',1,'autumn','Autumn: send one of your Active cards next to each Briar to the Lost Pile.'),
T(16,'Rust and Rot',2,'','Your cards next to a Briar lose printed Invulnerable and Resilient.'),
T(17,'The Great Tree',1,'','Each Clash it wins next to a Briar gives it 3 Influence and 3 Lore.'),
T(18,'Slow Hours',2,'','Win the first Clash next to a Briar and it counts as a tie. A new Clash begins.'),
T(19,'No Way Through',2,'','You may not use Ambush or Flank next to a Briar.'),
T(20,'Swallowed',2,'day','Day, next to a Briar: your Active cards with Strength 4 or less go to the Lost Pile.'),
T(21,'Overgrown Paths',3,'','Next to a Briar you get no Location Reward on the side of its arrow.'),
T(22,'Double Growth',3,'','When this is revealed, it reveals one more Thorn.'),
T(23,'Looking Down',2,'','After the Night, next to a Briar: it steals 1 Influence for each of its cards stronger than your strongest card there.'),
T(24,'All of Them',2,'','Its cards next to a Briar also count as Followers. It gains 1 Influence for each Clash it wins there.')],
GRAFTS:[
G2(1,['Thin Growth',-4,'It starts with 1 Supporter. Only 1 comes back each Winter.'],['Never Gone',2,'It starts with 5 Supporters. Up to 5 come back each Winter.']),
G2(2,['Clear Paths',-4,'It places one Briar less, at least one.'],['Wild Paths',4,'It places one Briar more, at most three.']),
G2(3,['Good Harvest',-2,'You start with Hand Size 7.'],['Poor Harvest',3,'You start with Hand Size 5.']),
G2(4,['Head Start',-1,'You start with Influence. Each 1 lowers the Bite by 1.'],['Its Head Start',1,'It starts with Influence. Each 2 raise the Bite by 1.']),
G2(5,['Open Road',-3,'Your Site of Power cards cost 1 Lore less, at least 1.'],['Watched Road',3,'Your Site of Power cards cost 1 Lore more.']),
G2(6,['Slow Seeds',-2,'It needs 4 Lore for a Site card.'],['Quick Seeds',2,'It needs only 2 Lore for a Site card.']),
G2(7,['Loyal Kingdom',-4,'Its Kingdom Cards pay nothing.'],['Failing Kingdom',4,'Its Kingdom Cards pay twice.']),
G2(8,['No Favour',-2,'It never takes the Favour. It gains 1 Influence instead.'],['Two Thorns',4,'It reveals two Thorns each year.']),
G2(9,['Restless',-3,'It is always first on the Order Track.'],['Patient',3,'It is always last on the Order Track.']),
G2(10,['Cut Back',-3,'At the start its top Deck card goes to its Site.'],['Well Fed',3,'At the start its top Site card goes to its Deck.']),
G2(11,['Wilting Blooms',-2,'Each time it reshuffles, a random Bloom goes to the Lost Pile.'],['Falling Twigs',1,'Each time it reshuffles, a random Twig goes to the Lost Pile. No Twig? A Leaf.']),
G2(12,['Your Gates',-3,'Gates on 3 Locations. Its first Location Reward there only opens the gate.'],['Strange Gates',3,'Gates on 3 Locations. Your first Location Reward there only opens the gate.']),
G2(13,['Open Will',-1,'You see its Will card before the bids.'],['Hidden Will',1,'It draws Will cards from the bottom. You never see the next one.']),
G2(14,['Open Roots',-3,'You see its Root card together with its Will card.'],['Hidden Roots',2,'It draws Root cards from the bottom. You never see the next one.']),
G2(15,['High Spirits',-1,'A tie is a win for you, in a Clash and in the end.'],['Low Spirits',1,'A tie is a win for the Bramble, in a Clash and in the end.']),
G2(16,['Secret Stores',0,'Spring: ready one used Tactic. Each time lowers the Bite by 2.'],['Sabotage',0,'Some of your Tactics start used up. Each one raises the Bite by 2.']),
G2(17,['Veterans',-3,'Your Supporters give 2 Strength each.'],['Thick Stems',3,'Its Supporters give 2 Strength each.']),
G2(18,['Your Luck',-2,'Your Heirs gain Invulnerable.'],['Its Luck',2,'Its Heirs gain Invulnerable and Rally.']),
G2(19,['Hedge Knife',-3,'Your Heirs gain Deadly.'],['Long Spikes',2,'Its Heirs gain Deadly and Rally.']),
G2(20,['Silent',-3,'It does not Govern.'],['Many Voices',2,'It Governs twice each Autumn.']),
G2(21,['Fair Wind',-2,'You may choose where its Herald goes.'],['Dark Wood',1,'Its Herald moves to the first Region of its Root card.']),
G2(22,['Dry Wood',-2,'Its cards lose Resilient.'],['Green Wood',3,'Its Deadly cards gain Invulnerable.']),
G2(23,['Shy',-3,'It gets no Herald Rewards.'],['Looming',2,'Its Herald Rewards are doubled.']),
G2(24,['Dry Cellar',-1,'With an empty Site it needs 3 Lore for 1 Influence.'],['Full Cellar',2,'With an empty Site each Lore is 1 Influence.']),
G2(25,['Keeps Away',-3,'It never steals Kingdom Cards.'],['Grabbing',2,'It always tries to steal a Kingdom Card.']),
G2(26,['Lost',-3,'It does not Journey.'],['Always Growing',2,'It Journeys twice each Autumn.']),
G2(27,['Found Coins',-1,'You resolve your bid first? Gain 1 Influence.'],['Broken Vaults',1,'It resolves its bid first? It gains 1 Influence.']),
G2(28,['Honour the Fallen',-2,'Cards were Eliminated? You gain 1 Influence, 1 Lore or 1 Supporter.'],['Feeds on Loss',2,'Cards were Eliminated? It gains Influence, Lore or both, by its top wish.']),
G2(29,['Bare Cellar',-4,'It starts with 1 card on its Site.'],['Deep Cellar',2,'It starts with 5 cards on its Site.']),
G2(30,['Tired',-1,'Its bid seeds have 3 Strength less, at least 1.'],['Pushing On',1,'Its bid seeds have 3 Strength more.'])],
// ready-made opponents: grafts, Thorns, advanced cards by k (12,13 Stump; 14,15 Oak; 16,17 Vine; 18,19 Log), printed Bite, extra aim
PRESETS:[
{id:'plain',nm:'The Bramble',bite:0,txt:'The standard opponent.',aim:''},
{id:'hedge',nm:'The Practice Hedge',bite:-13,txt:'Mild. Good for a first try.',grafts:['2a','7a','8a','15a'],thorns:[2,5,19,21],adv:[14,15,12],aim:'Win by 20 or more Influence.'},
{id:'weed',nm:'The Wandering Weed',bite:1,txt:'It gathers without a fight. Limit its Lore.',grafts:['6b','12a','16a','24b','27b'],thorns:[9,14,17,20,21],adv:[12,16,14],aim:'Win without using Secret Stores.'},
{id:'oak',nm:'The Giant Oak',bite:3,txt:'Big, strong and slow. Outsmart it.',grafts:['1b','9a','17b','29b'],thorns:[3,8,10,13,23],adv:[12,13,18,14,15],aim:'Win with a card left on your Site of Power.'},
{id:'shade',nm:'The Nightshade',bite:9,txt:'Daggers and whispers in the Councils.',grafts:['11b','14b','19b','20b','28b'],thorns:[1,4,7,11,15,16],adv:[18,16,17],aim:'Win with more Votes than it has tokens in the Councils.'},
{id:'seed',nm:'The First Seed',bite:15,txt:'Not for the faint of heart.',grafts:['1b','2b','7b','8b','20b','25a','26b'],thorns:[3,6,12,13,14,17],adv:[12,18,16],aim:'Win by 10 or more Influence.'}],
TROPHIES:[[15,'Crown of Thorns'],[10,'Rose'],[6,'Thistle'],[1,'Holly'],[0,'Clover'],[-5,'Daisy'],[-9,'Mushroom'],[-99,'Acorn']],
METALS:[[20,'gold'],[15,'silver'],[10,'bronze'],[1,'wooden']],
SCORES:[[300,'a feat'],[200,'exemplary'],[150,'amazing'],[100,'excellent'],[50,'very good'],[25,'good']]
};
if(typeof module!=="undefined")module.exports=TB;
})(typeof globalThis!=="undefined"?globalThis:this);
