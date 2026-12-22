// ---------- Sands of Qamar: components (rulebook numbers, our own names) ----------
const MNAME={vizier:'Advisor',elder:'Sage',merchant:'Trader',builder:'Mason',assassin:'Shadow',artisan:'Crafter'};
const MPLUR={vizier:'Advisors',elder:'Sages',merchant:'Traders',builder:'Masons',assassin:'Shadows',artisan:'Crafters'};
const MHELP={vizier:'Keep them. 1 point each, plus 10 per rival you outnumber.',elder:'Keep them. 2 points each; spend them to summon djinns.',
  merchant:'Take that many goods cards from the front of the market row.',builder:'Earn coins: Masons × nearby blue tiles. Each Mystic adds a Mason.',
  assassin:'Remove a nearby person or rival Advisor or Sage. Mystics add range.',artisan:'Keep them and draw that many items: keep 1, discard the rest.'};
const MEEPLE_COUNT={vizier:16,elder:20,merchant:18,builder:18,assassin:18};
// tiles: k, name, colour (blue counts for Masons), value, count, set
const TILEDEF={
  village:{n:'Hamlet',blue:true,x:'Place a palace here (you must).'},
  sacred:{n:'Shrine',blue:true,x:'You may pay 2 Sages, or 1 Sage and 1 Mystic, to summon a face-up djinn.'},
  oasis:{n:'Oasis',blue:false,x:'Plant a palm tree here (you must).'},
  small:{n:'Bazaar Stall',blue:false,x:'You may pay 3 coins for 1 of the first 3 goods in the market row.'},
  large:{n:'Grand Bazaar',blue:false,x:'You may pay 6 coins for 2 of the first 6 goods in the market row.'},
  workshop:{n:'Workshop',blue:true,x:'You may pay 1 Crafter or 2 Mystics to take the top item.'},
  exchange:{n:'Spice Exchange',blue:false,x:'You may pay 4 coins for any 1 face-up goods card.'},
  ravine:{n:'Ravine',blue:false,x:'Impassable. Nothing may ever stand here.',block:1},
  lake:{n:'Great Lake',blue:true,x:'Impassable. Palms and palaces on tiles touching it score double.',block:1},
  city:{n:'Wonder City',blue:true,x:'All your cities together score 5, 20, 45, 80 or 125 for 1 to 5 held.'}};
const TILESET=[['village',5,5],['sacred',6,4],['sacred',10,1],['sacred',12,1],['sacred',15,1],['oasis',8,6],['small',6,8],['large',4,4]];
const TILESET_ART=[['workshop',5,3],['exchange',10,2],['ravine',0,1]];
const TILESET_WHIM=[['city',5,3,'blue'],['city',5,2,'red'],['lake',0,1]];
function mkTiles(set,ex){const o=[];for(const [k,v,n,col] of set)for(let i=0;i<n;i++)o.push({k,v,blue:col?col==='blue':TILEDEF[k].blue,ex});return o}
// goods (54 base): Mystics are the special cards
const RNAME={ivory:'Ivory',jewels:'Jewels',gold:'Gold',papyrus:'Papyrus',silk:'Silk',spice:'Spice',fish:'Fish',wheat:'Wheat',pottery:'Pottery',fakir:'Mystic'};
const RICON={ivory:'<img class="pic" src="media/good-ivory.webp" alt="">',jewels:'<img class="pic" src="media/good-jewels.webp" alt="">',gold:'<img class="pic" src="media/good-gold.webp" alt="">',papyrus:'<img class="pic" src="media/good-papyrus.webp" alt="">',silk:'<img class="pic" src="media/good-silk.webp" alt="">',spice:'<img class="pic" src="media/good-spice.webp" alt="">',fish:'<img class="pic" src="media/good-fish.webp" alt="">',wheat:'<img class="pic" src="media/good-wheat.webp" alt="">',pottery:'<img class="pic" src="media/good-pottery.webp" alt="">',fakir:'<img class="pic" src="media/good-fakir.webp" alt="">'};
const RESOURCE_COUNT={ivory:2,jewels:2,gold:2,papyrus:4,silk:4,spice:4,fish:6,wheat:6,pottery:6,fakir:18};
const SETVP=[0,1,3,7,13,21,30,40,50,60];
// turn-order track: cost per spot; several spots may share a cost ("stack" spots: a later bidder goes first)
const BIDTRACK_STD=[18,12,8,5,3,1,0,0,0];const BIDTRACK_5=[18,12,8,5,5,3,3,1,1,0,0,0];
const CAMELS={2:11,3:8,4:8,5:8};
// items (Artisans): 11 precious (6 of 5, 3 of 7, 2 of 9 points) + one of each of the 7 magic items, as published.
const ITEMS={
  gem5:{n:'Silver Bangle',kind:'precious',vp:5,cp:6,x:'Worth 5 points at the end.'},
  gem7:{n:'Jade Casket',kind:'precious',vp:7,cp:3,x:'Worth 7 points at the end.'},
  gem9:{n:'Sun Diadem',kind:'precious',vp:9,cp:2,x:'Worth 9 points at the end.'},
  carpet:{n:'Wind Rug',kind:'magic',cp:1,x:'Your last person may land on any tile where its colour stands.'},
  lamp:{n:'Brass Lamp',kind:'magic',cp:1,x:'Take a face-up djinn for free, or the top one of the deck.'},
  flute:{n:'Reed Pipe',kind:'magic',cp:1,x:'Before your move, bring up to 5 people from neighbouring tiles onto one tile.'},
  scimitar:{n:'Ember Blade',kind:'magic',cp:1,x:'Remove 2 people from one tile. You claim it if that empties it.'},
  talisman:{n:'Storm Charm',kind:'magic',cp:1,x:'Move one of your camels to any tile without a camel.'},
  horn:{n:'Plenty Horn',kind:'magic',cp:1,x:'Fill the market row to 9 goods, then put them in the order you like.'},
  ring:{n:'Dawn Ring',kind:'magic',cp:1,x:'Take any one item back from the used and thrown-away items.'}};
// thieves (one per colour)
const THIEVES={
  assassin:{n:'Red Cutpurse',x:'Each rival lifts one of their camels off a tile; you claim one of those tiles.'},
  builder:{n:'Blue Cutpurse',x:'Each rival gives up one palm tree or palace from their tiles; you place one of them on any tile.'},
  merchant:{n:'Green Cutpurse',x:'Each rival discards 2 goods; you take 2 of them.'},
  vizier:{n:'Gold Cutpurse',x:'Each rival gives up an Advisor; you keep one.'},
  elder:{n:'White Cutpurse',x:'Each rival gives up a djinn; you take one of them.'},
  artisan:{n:'Purple Cutpurse',x:'Each rival gives up an item; you take one of them.'}};

const CITYVP=c=>5*c*c;   // for ALL cities held; the 5 on the tile is already in it
