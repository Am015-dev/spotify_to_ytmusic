// ===================== The Thornbound Throne: first expansion data ("Strange Season") =====================
// Plain data only; the rules live in x1.js, the spec in ../../EXPANSION-RULES.md. Numbers and functions as published, names and words are ours.
// Ally = a card with another back that a player gained: id seat*100+k with k 21..49, its source in G.al[id]. A creature is seat*100+20. Strange Kingdom Cards are numbers 52..66.
(function(g){const TB=g.TB=g.TB||{};
const A=(id,nm,s,ar,tr,cm,v,l,fx,txt)=>({id,nm,kind:'ally',s,ar,tr,cm,v,l,lc:0,fx,txt});
const K=(n,nm,suit,place,txt)=>({n,id:'kc'+n,nm,suit,place,txt,x:1});
const H=(n,nm,when,txt)=>({n,nm,when,txt});
const BEASTTXT='When you win a Clash where this card and its piece are, before any rewards: gain 1 Influence and 1 Lore. Winter: unless it is in your hand or burned, it goes back to your Supply.';
const B=(id,nm)=>({id,nm,kind:'beast',s:13,ar:'creature',tr:[],cm:[],v:0,l:0,lc:0,fx:['beast'],txt:BEASTTXT});
TB.X1={
NAME:'Strange Season',
PARTS:[
{id:'night',nm:'The Night Map',lvl:1,txt:'The six Locations stand in new places, two in each Region.'},
{id:'strange',nm:'Strange Kingdom Cards',lvl:1,txt:'Up to 15 powerful Kingdom Cards join a deck of 30.'},
{id:'ferry',nm:'The Sky Ferry',lvl:2,txt:'Win its Location: take Influence or Lore, and one of its crew.'},
{id:'beasts',nm:'Great Creatures',lvl:2,txt:'Every player has a creature: a second Herald and a card of 13.'},
{id:'market',nm:'The Walking Market',lvl:2,txt:'Win its Location: take its Influence and one more Kingdom Card.'},
{id:'light',nm:'The Leaning Light',lvl:3,txt:'Win its Location: climb it for secret charms.'},
{id:'table',nm:'The Long Table',lvl:3,min:3,txt:'After the bids everybody trades and makes deals.'}],
CREW:[
A('crew0','Captain Ostra',11,'champion',['res'],[],2,0,['ostra'],'While this card is Active or in a Council: when your cards would be Eliminated, you may discard this card instead.'),
A('crew1','Longeye',5,'agent',[],[{n:'retreat'}],0,2,['longeye'],'Day, in this Clash, choose one: Deadly this Round, OR move an Active card in another Region to its owner\'s Discard. Then it may not Retreat this Round.'),
A('crew2','Sister Balm',1,'trader',['inv'],[{n:'rally',x:2}],2,0,['balm'],'Autumn: move up to three cards from your Discard to the bottom of your deck. Then you may not Rally this card this Round.'),
A('crew3','Rivet',5,'cavalry',['inv'],[{n:'flank'},{n:'deploy',x:1}],0,2,['rivet'],'When this card Flanks, any of your Supporters and Active cards in its Region may go with it.')],
BEASTS:{nobility:B('beast_nob','The White Stork'),clans:B('beast_cln','The Old Pike'),uprising:B('beast_upr','The Furnace Bull'),gathering:B('beast_gat','The Grey Owl')},
// when: 'win' and 'after' = Region decided, before rewards; 'boost' = works while the card is Active; 'day'/'autumn' = an action; 'reveal' = at once when turned up
CHARMS:[
H(1,'Lucky Penny','win','If you win: gain 1 Influence and 1 Lore.'),
H(2,'Iron Nail','boost','+5 Strength.'),
H(3,'Grave Lantern','day','Day: swap this card with one of your cards in the Lost Pile.'),
H(4,'Wax Seal','boost','No rival may use Commands in this Clash.'),
H(5,'Strong Wind','day','Day: discard all cards in this Clash with Strength 3 or less.'),
H(6,'Folded Letter','autumn','Autumn: Journey or Govern with this card.'),
H(7,'Giant\'s Tooth','boost','+10 Strength. After the Clash: burn this card.'),
H(8,'Swallow Feather','boost','This card gains Flank.'),
H(9,'Lamp Key','win','If you win: you may visit the Leaning Light.'),
H(10,'Whispered Names','win','If you win: use the Veil Council and the Bond Council.'),
H(11,'Black Thorn','boost','This card gains Deadly. After the Clash: burn this card.'),
H(12,'Hidden Door','boost','This card gains Ambush.'),
H(13,'Glass Bead','boost','This card gains Invulnerable.'),
H(14,'Golden Farewell','win','If you win: gain 2 Influence and 2 Lore, then burn this card.'),
H(15,'Small Bell','boost','This card gains Rally (any two).'),
H(16,'Second Key','win','If you win: claim one more Location Reward in this Region.'),
H(17,'Spare Glove','win','If you win: your Hand Size grows by 1.'),
H(18,'Honey Drop','autumn','Autumn: place 1 Influence on this card.'),
H(19,'Lost Whistle','reveal','When turned up: all Supporters in this Region go to the Lost Pile.'),
H(20,'Two-faced Coin','day','Day: swap this card with a card in your hand.')],
KC:[
K(52,'The Lost Crown','relics','board','At the end of the game, before the final count: gain 3 Influence. Tied for the most Influence? You win.'),
K(53,'Parting Gift','relics','none','When you take it: burn your bid. Your Hand Size grows by 2. Then discard this.'),
K(54,'Gold Caravan','relics','loc','When you take it: discard your bid; put this on a Location. Claim its Location Reward: gain 2 Influence, then it moves on. A rival who claims it gains 1.'),
K(55,'Dark Bargain','relics','board','Winter: burn all your cards in the Lost Pile and gain 2 Lore. No card burned? Discard this.'),
K(56,'Sun Cellar','relics','none','When you take it: burn your bid. Gain 7 Influence minus the Round number. Then discard this.'),
K(57,'Cloud Garden','secrets','supply','When you take it: discard your bid; put this in your Supply. It holds any number of Kingdom Cards, each occupied by Strength 10. A card that would occupy there is discarded.'),
K(58,'Too Much of Everything','secrets','board','Spring: this Round there are no Herald Rewards, and every other Influence gain is doubled. Then discard this.'),
K(59,'Upside-down Court','secrets','board','Spring: move any cards, markers and tokens from Councils to other Councils.'),
K(60,'Tether Stone','secrets','board','Your Lore may buy cards from rivals\' Sites of Power. They are your Allies for the rest of the game.'),
K(61,'The Still','secrets','board','Autumn: take any card of the Lost Pile into your hand. It is yours for the rest of the game.'),
K(62,'The Long Worm','oaths','board','Each Round your Herald gives +5 Strength in the first Clash of its Region. Winter: burn all your Supporters on the Map.'),
K(63,'Thirsty Box','oaths','board','When one or more cards are Eliminated in a Clash: gain 1 Influence and 1 Lore.'),
K(64,'True Arrows','oaths','board','Spring: this Round Invulnerable, printed or gained, counts for nobody.'),
K(65,'Black Noon','oaths','region','When you take it: discard your bid; put this on a Region. Its Location Rewards are blank until the end of Summer. Autumn: claim one of them. Winter: discard this.'),
K(66,'Velvet Room','oaths','board','Autumn: give a rival 1 Influence and 1 Lore. Take one of their used Tactics, ready, with its markers. It is yours.')],
DEALS:[-6,-3,0,3,6]   // Influence at the end for 0, 1, 2, 3, 4 or more deal cards
};
if(typeof module!=='undefined')module.exports=TB;
})(typeof globalThis!=="undefined"?globalThis:this);
