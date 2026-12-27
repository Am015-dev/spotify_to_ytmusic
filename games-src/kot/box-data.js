/* ---------- data of the later boxes. Names, words and pictures are ours. Function and numbers follow the published cards where a public source shows them;
   cards marked own:1 are retired designs of ours: no new game deals them, they stay only so an old save opens. ---------- */
/* monsters 9 to 19; box = the switch (exp.js) that puts them on the table */
MONS.push(
 {n:'Pangolash',c:'#c98a4b',d:'Rolling monk in a coat of armour plates',box:'m2'},
 {n:'Tidemaw',c:'#2f7fb8',d:'Lantern fish that brings its own flood',box:'m2'},
 {n:'Gizmole',c:'#f29ac0',d:'Tinkering mole with a drill for every day',box:'m2'},
 {n:'Wickerwraith',c:'#ff8a1f',d:'Scarecrow with a fire where its face should be',box:'m3'},
 {n:'Nightnip',c:'#7a6ce0',d:'The thing under every bed in Crown City',box:'m3'},
 {n:'Dreadmurk',c:'#5f9e5a',d:'Old dreamer from below the harbor',box:'m4'},
 {n:'Cragback',c:'#8b8f9c',d:'Stone ape who climbs whatever is tallest',box:'m5'},
 {n:'Sandhowl',c:'#d9b23c',d:'Desert hound that counts every grain',box:'m6'},
 {n:'Sabervolt',c:'#ff5d3a',d:'Machine cat: two legs to shop, four to hunt',box:'m7'},
 {n:'Emberling',c:'#ff9d6b',d:'Freshly hatched lava crab, far too cute',box:'m8'},
 {n:'Suplexor',c:'#a24be0',d:'Four-armed beetle and star of the ring',box:'m10'});
MEVO.push(7,8,9,10,11,12,13,14,15,16,17);
/* fx: what a play-now card does at once. h hearts, e energy, v stars for me; oh, oe, ov the change for every other monster */
Object.assign(EVO,{
 /* Pangolash */
 71:{n:'Shell Rattle',t:'T',w:'now',fx:{e:6,oe:3},x:'Gain 6 energy. Every other monster gains 3 energy.'},
 72:{n:'Roll, Bash and Run',t:'T',w:'react',x:'Play when you move into the city: every other monster outside it loses 2 hearts. Gain 1 energy, then leave the city. Nobody takes your place.'},
 73:{n:'Sales Pitch',t:'T',w:'react',x:'Play when another monster buys a power card: it keeps its energy and cannot buy that card this turn. You pick another card for sale that it can afford, and it must buy that one.'},
 74:{n:'Simple Life',t:'T',w:'now',fx:{v:-1,e:2,h:2},x:'Lose 1 star. Gain 2 energy and 2 hearts.'},
 75:{n:'Perfect Balance',t:'P',w:'perm',x:'If your dice show 1, 2, 3, heart, claw and energy, gain 2 stars and take another turn.'},
 76:{n:'Ant Larder',t:'P',w:'perm',x:'At the start of your turn, put 1 energy from the bank on this card, or take all the energy off it.'},
 77:{n:'Belly Rub',t:'P',w:'perm',x:'If you roll three or more hearts, gain 1 star, and 1 more for each heart after the third.'},
 78:{n:'Upside Down',t:'P',w:'perm',x:'Before resolving you may flip all your dice: 1 and 3 swap, 2 and heart swap, claw and energy swap.'},
 /* Tidemaw */
 81:{n:'Spring Tide',t:'T',w:'roll',x:'Play before resolving: each heart you rolled counts twice.'},
 82:{n:'Breaker Wave',t:'T',w:'react',x:'Play when you move into the city: every other monster loses 2 hearts.'},
 83:{n:'Warm Rain',t:'T',w:'now',fx:{h:2},x:'Gain 2 hearts.'},
 84:{n:'Lure Light',t:'P',w:'perm',x:'Gain 1 heart each time you move into the city. Your maximum is 12 hearts.'},
 85:{n:'Needle Teeth',t:'P',w:'perm',x:'Monsters you wound lose 1 star.'},
 86:{n:'Slippery Scales',t:'P',w:'perm',x:'When you lose hearts, roll a die for each one. Every heart rolled saves 1 of them.'},
 87:{n:'Choir of the Deep',t:'T',w:'now',x:'Gain 1 star for each heart you gained this turn.'},
 88:{n:'Drowned Bell',t:'P',w:'perm',x:'Before rolling, if you are outside the city, you may skip your turn to gain 3 hearts and 3 energy.'},
 /* Gizmole */
 91:{n:'Loose Screw',t:'T',w:'react',x:'Play when another monster has finished rolling: reroll one of its dice. This card comes back to your hand when you move into the city.'},
 92:{n:'Hidden Workshop',t:'P',w:'perm',x:'Power cards cost you 1 energy less.'},
 93:{n:'Shock Drill',t:'P',w:'perm',x:'While you are in the city, each monster you wound loses 1 extra heart, unless it gives you 1 energy.'},
 94:{n:'Bright Idea',t:'T',w:'now',x:'Gain 1 energy for each energy you already gained this turn.'},
 95:{n:'Trapdoor',t:'T',w:'react',x:'Play when you would lose hearts: you lose no hearts this turn.'},
 96:{n:'Patent Office',t:'P',w:'perm',x:'Gain 1 star each time you buy a power card.'},
 97:{n:'Power Claw',t:'P',w:'perm',x:'Before rolling you may pay 2 energy. If you then roll at least one claw, add a claw, and gain 1 energy for each claw you rolled.'},
 98:{n:'Spare Battery',t:'T',w:'now',fx:{e:3},x:'Gain 3 energy.'},
 /* Wickerwraith: 101 and 102 published */
 101:{n:'Loose Lantern',t:'G',w:'gift',x:'GIFT. Whoever has this card loses 1 extra heart each time Wickerwraith makes it lose hearts.'},
 102:{n:'False Light',t:'G',w:'gift',x:'GIFT. Whoever has this card gets 1 reroll fewer.'},
 103:{n:'Lantern Fright',t:'T',w:'now',own:1,fx:{v:1,ov:-1},x:'Gain 1 star. Every other monster loses 1 star.'},
 104:{n:'Harvest Swing',t:'P',w:'perm',own:1,x:'On your turn, if you wound two or more monsters, gain 1 star.'},
 105:{n:'Straw Fire',t:'T',w:'roll',own:1,plus:1,x:'Play before resolving: each monster you wound this turn loses 1 extra heart.'},
 106:{n:'Slow Burn',t:'P',w:'perm',own:1,x:'If you start your turn with 4 hearts or fewer, gain 1 heart.'},
 107:{n:'Candle Stub',t:'T',w:'now',own:1,fx:{h:1,e:2},x:'Gain 1 heart and 2 energy.'},
 108:{n:'Generous Spirit',t:'P',w:'perm',own:1,x:'When you hand over a gift card, gain 2 energy.'},
 183:{n:'Gourd Smash',t:'T',w:'now',x:'Every other monster with 12 or more stars loses 2 hearts.'},
 184:{n:'Treat or Else',t:'P',w:'perm',x:'If you roll three or more 1s, each other monster gives you 1 energy or loses 2 hearts.'},
 185:{n:'Barrel Dunk',t:'P',w:'perm',x:'Once per turn, buy a power card for 2 energy less. If the card that takes its place has an odd cost, the bought card is discarded and you get your energy back.'},
 186:{n:'Black Wings Banquet',t:'T',w:'now',x:'Each other monster gives you 1 heart, 1 star or 1 energy, its choice.'},
 187:{n:'Harvest Blade',t:'P',w:'perm',x:'Put 1 energy on this card when you play it and each time you knock out a monster. Each energy on it adds 1 claw to your roll.'},
 188:{n:'Sugar Bribe',t:'T',w:'now',fx:{h:1},x:'Gain 1 heart. Or keep it until a monster wounds you: lose no hearts from that hit and that monster takes this card.'},
 /* Nightnip: 111 published */
 111:{n:'Under the Bed',t:'G',w:'gift',x:'GIFT. Whoever has this card rolls 1 die fewer.'},
 112:{n:'Pocket Moth',t:'G',w:'gift',own:1,x:'GIFT. Whoever has this card gives Nightnip 1 energy at the start of its turn, if it has any.'},
 113:{n:'Deep Sleep',t:'T',w:'now',own:1,fx:{h:3},x:'Gain 3 hearts.'},
 114:{n:'Bad Dreams',t:'T',w:'now',own:1,x:'Gain 1 energy for each monster still in the game, you included.'},
 115:{n:'Night Shift',t:'P',w:'perm',own:1,x:'If you start your turn outside the city, gain 1 energy.'},
 116:{n:'Warm Blanket',t:'P',w:'perm',own:1,x:'At the end of your turn, if you are outside the city, gain 1 heart.'},
 117:{n:'Creaking Door',t:'T',w:'now',own:1,x:'Pick the monster with the most hearts: it loses 3 hearts.'},
 118:{n:'Lullaby Trap',t:'P',w:'perm',own:1,x:'If you roll three or more hearts, each other monster in the city loses 1 heart.'},
 191:{n:'Jump Scare',t:'T',w:'react',x:'Play when a wounded monster stays in the city: it must leave. In your buy step you may pay 1 energy to take this card back.'},
 192:{n:'Night Terror',t:'G',w:'gift',x:'GIFT. At the start of its turn, whoever has this card gives Nightnip 1 energy or loses 1 heart.'},
 194:{n:'Monster Shuffle',t:'P',w:'perm',x:'If you roll four of the same face, gain 1 energy or 1 heart.'},
 195:{n:'Dark Hollow',t:'T',w:'now',fx:{h:2},x:'Gain 2 hearts.'},
 196:{n:'Creepy Crawlers',t:'T',w:'now',x:'Each other monster loses 2 hearts.'},
 197:{n:'Night Owl',t:'P',w:'perm',x:'Gain 1 heart each time you move into the city.'},
 198:{n:'Midnight Rite',t:'T',w:'now',x:'Play right after you buy a Keep card: gain 2 hearts and 2 energy.'},
 /* Dreadmurk: all 8 published */
 121:{n:'Harbor Whispers',t:'P',w:'perm',x:'If you roll three or more 1s, give a madness token to every other monster.'},
 122:{n:'Sunken Throne',t:'P',w:'perm',x:'If you start your turn outside the city, gain 1 star.'},
 123:{n:'Faithful Crowd',t:'P',w:'perm',x:'Gain 2 cultists when you play this. Each time another monster discards a cultist, take it.'},
 124:{n:'Grasping Arms',t:'P',w:'perm',x:'Give a madness token to each monster you wound.'},
 125:{n:'Cracked Mirror',t:'P',w:'perm',x:'When another monster rolls four of the same face, it loses 1 heart.'},
 126:{n:'Not Dead, Dreaming',t:'T',w:'react',x:'Play when you drop to 0 hearts: gain 2 hearts and play on with all you have. Steal every cultist from the other monsters.'},
 127:{n:'Rude Awakening',t:'T',w:'react',x:'Play in the city when you would drop to 1 or 2 hearts: you lose none, and every other monster loses 2 hearts.'},
 128:{n:'Deep Sea Bulk',t:'T',w:'react',x:'Play when you would lose hearts. For the rest of this turn you may pay 1 energy for each heart you would lose: you gain 1 heart instead, up to 12.'},
 /* Cragback: 131 and 132 published */
 131:{n:'City Darling',t:'P',w:'perm',x:'Take the Darling card: 1 extra die while you have it. A monster that wounds its holder takes it. If you start a turn without it, you cannot reroll claws and your claws hit only its holder.'},
 132:{n:'Top of the World',t:'P',w:'perm',x:'In the city, gain 1 star for each 1 you roll. Roll six 1s there and you win at once.'},
 133:{n:'Cliff Perch',t:'P',w:'perm',own:1,x:'If you start your turn in the city, gain 1 heart.'},
 134:{n:'Drum Roll',t:'T',w:'roll',own:1,x:'Play before resolving: add a die showing 1 to your roll.'},
 135:{n:'Thick Plaster',t:'P',w:'perm',own:1,x:'When a monster wounds you in the city, gain 1 energy.'},
 136:{n:'Rock Garden',t:'T',w:'now',own:1,fx:{h:2,v:1},x:'Gain 2 hearts and 1 star.'},
 137:{n:'Landslide',t:'T',w:'roll',own:1,plus:1,x:'Play before resolving: each monster you wound this turn loses 1 extra heart.'},
 138:{n:'Falling Stones',t:'P',w:'perm',own:1,x:'If you roll three or more 1s, every other monster loses 1 heart.'},
 211:{n:'Chased Out',t:'T',w:'react',x:'Play before a monster in the city resolves its dice: it leaves the city and its claws do nothing this turn.'},
 212:{n:'Scales of Truth',t:'T',w:'react',x:'Play on another monster’s turn: its claws wound itself instead of the others.'},
 213:{n:'Pyramid Glory',t:'P',w:'perm',x:'Gain 2 energy when you roll an ankh on the Omen Die. Without curses you still roll that die for this.'},
 214:{n:'Soul Ferry',t:'T',w:'react',x:'Play when a monster reaches 0 hearts: it loses 4 stars and gets 4 hearts. You gain 4 stars.'},
 215:{n:'Wrapped Helper',t:'P',w:'perm',x:'Roll an extra die before your first roll. It cannot be rerolled.'},
 216:{n:'Lord of the Fallen',t:'T',w:'react',x:'Play when another monster is knocked out: gain half its stars, rounded down.'},
 217:{n:'Tomb Warden',t:'P',w:'perm',x:'Once per turn, a monster that rolls a snake on the Omen Die gives you 1 energy. Without curses the others roll that die with their first roll.'},
 218:{n:'Wild Circuit',t:'P',w:'perm',x:'When you roll two or more claws, you may start a rampage.'},
 201:{n:'Little Ape to the Rescue',t:'T',w:'react',x:'Play when you drop to 0 hearts: go to 4 hearts, leave the city and play on.'},
 202:{n:'Home Jungle',t:'T',w:'react',x:'Play when you leave the city after a hit: heal to your maximum and skip your next turn.'},
 203:{n:'Village Offering',t:'T',w:'now',x:'Roll 6 dice. Gain 1 energy for each energy and 1 heart for each heart, also in the city. With fewer than 2 such faces, take this card back.'},
 204:{n:'Great Bound',t:'T',w:'react',x:'Play in the move step of another monster, when the city is empty: you move in instead.'},
 205:{n:'Sky Swatter',t:'P',w:'perm',x:'While you are in the city, add a claw to your roll.'},
 206:{n:'Wonder of the World',t:'P',w:'perm',x:'If you roll four of the same face, gain 1 star.'},
 /* Sandhowl: 141 published */
 141:{n:'One Clean Bite',t:'P',w:'perm',x:'If you roll exactly one claw, every other monster loses 1 heart.'},
 142:{n:'Royal Tomb',t:'P',w:'perm',own:1,x:'If you start your turn with more energy than any other monster, gain 1 star.'},
 143:{n:'Grave Tax',t:'T',w:'now',own:1,x:'Take 1 energy from every other monster that has any.'},
 144:{n:'Moon Curse',t:'T',w:'now',own:1,x:'Pick another monster: it loses 2 hearts.'},
 145:{n:'Keeper of Souls',t:'P',w:'perm',own:1,x:'Gain 3 hearts each time another monster drops to 0 hearts.'},
 146:{n:'Last Prayer',t:'T',w:'now',own:1,x:'Gain 1 star, or 3 stars if you have 3 hearts or fewer.'},
 147:{n:'One Bright Spark',t:'P',w:'perm',own:1,x:'If you roll exactly one energy, gain 2 more energy.'},
 148:{n:'One Good Bone',t:'P',w:'perm',own:1,x:'If you roll exactly one heart, every monster you like less than you: the one with the most stars loses 1 star.'},
 /* Sabervolt: 151 to 157 published */
 151:{n:'Self-Welding',t:'P',w:'perm',x:'If you start your turn upright, gain 1 heart.'},
 152:{n:'Cable Tail',t:'P',w:'perm',x:'If you start your turn upright, monsters in the city lose 1 heart unless they leave at once. If they leave, you take the city.'},
 153:{n:'Alpha Signal',t:'T',w:'now',x:'Play while upright. Steal 2 stars from each monster on a rampage and end its rampage. Then go on a rampage and drop to all fours.'},
 154:{n:'Folding Plates',t:'T',w:'now',x:'Play while upright. Lose 1 heart. You lose no more hearts this turn. Go on a rampage and drop to all fours.'},
 155:{n:'Docking Station',t:'T',w:'start',x:'Play at the start of your turn while upright: gain 3 hearts and 3 energy, then skip your turn.'},
 156:{n:'Long Fangs',t:'P',w:'perm',x:'If you lose 3 or more hearts in one turn, gain 1 star. When you drop to all fours, gain 1 star.'},
 157:{n:'Fury Cells',t:'T',w:'now',x:'Play while on all fours. Gain 2 energy for each heart you lost this turn.'},
 158:{n:'Pounce',t:'P',w:'perm',own:1,x:'While on all fours, if you roll at least one claw, add a claw to your roll.'},
 /* Emberling: all 8 published */
 161:{n:'Wobbly Steps',t:'P',w:'perm',x:'Once per turn you may turn two of your dice into 1s.'},
 162:{n:'Hard to Spot',t:'P',w:'perm',x:'When a monster wounds you, roll a die for each claw. If any shows a heart, you lose no hearts.'},
 163:{n:'Mine!',t:'P',w:'perm',x:'Put one of the three cards for sale under this card: only you can buy it. Once you bought it, pick another.'},
 164:{n:'Growth Phase',t:'P',w:'perm',x:'If you roll no hearts, gain 1 heart.'},
 165:{n:'Big Wet Eyes',t:'P',w:'perm',x:'Monsters that wound you lose 1 star.'},
 166:{n:'Pocket Money',t:'T',w:'now',x:'Each monster with more stars than you gives you 1 star.'},
 167:{n:'Snack Time',t:'T',w:'now',fx:{h:2,e:1},x:'Gain 2 hearts and 1 energy.'},
 168:{n:'Tantrum',t:'T',w:'roll',x:'Play before resolving: add 2 claws to your roll.'},
 /* Suplexor: 171-178; printed are 171 and 221-227, 172-178 are our retired ones */
 171:{n:'Friend of the Crowd',t:'P',w:'perm',x:'If you roll three or more 1s, also gain 1 star, 1 heart and 1 energy.'},
 172:{n:'Ring Entrance',t:'T',w:'now',own:1,fx:{e:2,v:1},x:'Gain 2 energy and 1 star.'},
 173:{n:'Off the Ropes',t:'P',w:'perm',own:1,x:'When you choose to stay in the city after a hit, gain 1 energy.'},
 174:{n:'Tag Out',t:'T',w:'react',own:1,x:'Play when you would lose hearts: you lose no hearts this turn.'},
 175:{n:'Corner Throw',t:'P',w:'perm',own:1,x:'When a monster leaves the city because of your claws, it loses 1 star.'},
 176:{n:'Double Slam',t:'T',w:'roll',own:1,plus:1,x:'Play before resolving: each monster you wound this turn loses 1 extra heart.'},
 177:{n:'Crowd Goes Wild',t:'P',w:'perm',own:1,x:'If you roll four or more claws, gain 1 star.'},
 178:{n:'Second Wind',t:'T',w:'now',own:1,fx:{h:2},x:'Gain 2 hearts.'}});
/* the deck of a monster by evolution group, where it differs from 1..8: printed cards only. EVOOLD: our retired ones */
Object.assign(EVO,{
 221:{n:'Fresh Hand',t:'T',w:'now',fx:{e:3},x:'Gain 3 energy now. OR play it after challenge cards are shown: your card and your helper\'s are replaced by new ones.'},
 222:{n:'Face Collector',t:'P',w:'perm',x:'If you roll at least two hearts, pick a monster: take your own mask back from it, or it loses 1 star.'},
 223:{n:'Ankle Throw',t:'P',w:'perm',x:'When a monster wounds you, roll a die for each claw. Each energy stops 1 claw and costs that monster 1 heart.'},
 224:{n:'Double or Nothing',t:'P',w:'perm',x:'Before your dice count, pay 3 energy to double your claws. Then no other monster can lose its last heart this turn.'},
 225:{n:'Pincer Hold',t:'P',w:'perm',x:'If you roll at least three claws, every monster you wound has 1 reroll less on its next turn.'},
 226:{n:'Soft Landing',t:'T',w:'react',x:'Play when a monster wounds you: lose no hearts and gain 1 heart instead.'},
 227:{n:'Kind Heart',t:'T',w:'roll',fx:{h:2,v:2},x:'Play when your roll has no claw: gain 2 stars and 2 hearts.'}});
const EVODECK={17:[171,221,222,223,224,225,226,227],10:[101,102,183,184,185,186,187,188],11:[111,191,192,194,195,196,197,198],13:[131,132,201,202,203,204,205,206],14:[141,211,212,213,214,215,216,217],15:[151,152,153,154,155,156,157,218]};
const EVOOLD={17:[172,173,174,175,176,177,178],10:[103,104,105,106,107,108],11:[112,113,114,115,116,117,118],13:[133,134,135,136,137,138],14:[142,143,144,145,146,147,148],15:[158]};
Object.assign(EVOG,{183:'Rivals on 12+ stars lose 2 ♥',184:'Three 1s: pay me or bleed',185:'2 ⚡ off, unless the next card is odd',186:'Everyone gives you something',187:'+1 claw for each energy on it',188:'+1 ♥, or shrug off a hit and pass it on',191:'Throw a stubborn monster out',192:'Your victim pays 1 ⚡ or 1 ♥ each turn',194:'Four of a kind pays 1 ⚡ or 1 ♥',195:'Gain 2 hearts right now',196:'Everyone else loses 2 ♥',197:'+1 ♥ when you move in',198:'+2 ♥ and +2 ⚡ after buying a Keep card',201:'Survive one K.O. with 4 ♥',202:'Leave, heal fully, skip a turn',203:'Six dice for ⚡ and ♥',204:'Take the city before someone else',205:'+1 claw in the city',206:'Four of a kind: +1 star',211:'Throw them out before their dice count',212:'Their claws turn on them',213:'Ankh: +2 ⚡',214:'Save a fallen monster and take 4 star',215:'A free die, kept as it falls',216:'Half the stars of the fallen are yours',217:'Snakes pay you 1 ⚡',218:'Two claws: you may rampage'});
EVO[148].x='If you roll exactly one heart, the other monster with the most stars loses 1 star.';
Object.assign(EVOG,{71:'+6 ⚡ for you, +3 for everyone else',72:'Hit everyone outside, then slip out again',73:'Make a rival buy another card',74:'Trade 1 star for 2 ⚡ and 2 ♥',75:'One of each face: 2 star and another turn',76:'Save up free ⚡, take it when you need it',77:'Three hearts also score stars',78:'Flip all your dice before resolving',81:'Your hearts count twice',82:'Moving in hits everyone for 2',83:'Gain 2 hearts right now',84:'Up to 12 ♥, +1 when you move in',85:'Whoever you wound loses 1 star',86:'Some hits slide off',87:'1 star for each heart gained this turn',88:'Skip a turn: +3 ♥ and +3 ⚡',91:"Reroll one of a rival's dice, again and again",92:'Every card is 1 ⚡ cheaper',93:'Hits from the city cost 1 ♥ or 1 ⚡ more',94:'Double the ⚡ you gained this turn',95:'Lose no hearts this turn',96:'+1 star for every card you buy',97:'Pay 2 ⚡: claws hit harder and pay ⚡',98:'Gain 3 ⚡ right now',101:'Your victim takes +1 from you, always',102:'Your victim rerolls once less',103:'+1 star for you, −1 for the others',104:'Wound two at once: +1 star',105:'Your claws hit 1 harder this turn',106:'Low on hearts? +1 each turn',107:'+1 ♥ and +2 ⚡ right now',108:'Each gift pays you 2 ⚡',111:'Your victim rolls 1 die fewer',112:'Your victim pays you 1 ⚡ a turn',113:'Gain 3 hearts right now',114:'1 ⚡ for each monster in the game',115:'+1 ⚡ each turn outside the city',116:'+1 ♥ each turn outside the city',117:'The healthiest monster loses 3 ♥',118:'Three hearts also hurt the city',121:'Three 1s drive everyone mad',122:'+1 star each turn outside the city',123:'2 cultists now, and all the ones others use',124:'Your claws leave madness behind',125:'Four of a kind hurts your rivals',126:'Survive one K.O. and take all cultists',127:'Shrug off a big hit and strike back',128:'This turn ⚡ turns hits into ♥',131:'An extra die while the Darling is yours',132:'Six 1s in the city win the game',133:'+1 ♥ when you start in the city',134:'Add a 1 to your roll',135:'Hits in the city pay you ⚡',136:'+2 ♥ and +1 star right now',137:'Your claws hit 1 harder this turn',138:'Three 1s also hit everyone for 1',141:'Exactly one claw hits everybody',142:'Richest in ⚡: +1 star a turn',143:'Everyone pays you 1 ⚡',144:'One rival loses 2 ♥',145:'+3 ♥ whenever a monster falls',146:'+1 star, or +3 when nearly out',147:'A single ⚡ die pays 3',148:'A single heart costs the leader 1 star',151:'+1 ♥ each turn upright',152:'Scare the city empty and walk in',153:'Rob everyone on a rampage, then join in',154:'Take 1, block the rest, go wild',155:'Skip a turn: +3 ♥ and +3 ⚡',156:'Big hits and changing form score stars',157:'2 ⚡ for each heart lost this turn',158:'On all fours: +1 claw',161:'Turn two dice into 1s, every turn',162:'Big hits often miss you',163:'Keep a card for yourself',164:'No hearts rolled? +1 ♥',165:'Whoever hurts you loses 1 star',166:'Everyone ahead of you pays 1 star',167:'+2 ♥ and +1 ⚡ right now',168:'Add 2 claws to your roll',171:'Three 1s also pay 1 ♥ and 1 ⚡',221:'+3 ⚡, or new challenge cards',222:'Two hearts: a mask back or a star gone',223:'Energy dice stop claws and bite back',224:'Pay 3 ⚡: claws count twice',225:'Three claws: a reroll fewer for them',226:'Dodge a wound and heal 1',227:'No claws? +2 star and +2 ♥',172:'+2 ⚡ and +1 star right now',173:'Staying in the city pays 1 ⚡',174:'Lose no hearts this turn',175:'Throw them out: they lose 1 star',176:'Your claws hit 1 harder this turn',177:'Four claws score 1 star',178:'Gain 2 hearts right now'});
/* ---- Gift cards: 11 power cards of the first year, and one later one (only with secret powers) ---- */
Object.assign(CARDS,{
 gf_walk:{n:'Moonlight Stroll',c:3,t:'K',v:3,x:'Pay 3 energy to gain 1 star, as often as you like.'},
 gf_pal:{n:'Loyal Sidekick',c:4,t:'K',v:4,x:'If a monster knocks you out: back to 10 hearts, lose all your stars, and you become its sidekick. If either of you wins, or you two are the last, both win. If it falls, you fall too. Works once.'},
 gf_mirror:{n:'Mirror Plates',c:6,t:'K',v:5,x:'When a monster makes you lose hearts, it loses 1 heart as well.'},
 gf_leap:{n:'Sky Leap',c:4,t:'K',v:4,x:'Once each turn you may pay 1 energy to lose 1 heart less.'},
 gf_swap:{n:'Wandering Genes',c:3,t:'K',v:2,x:'If you yield the city, you may take any power card from the monster that moves in and give it this card.'},
 gf_bite:{n:'Hungry Fangs',c:5,t:'K',v:5,x:'When you make other monsters lose hearts, gain 1 heart.'},
 gf_truck:{n:'Truck Toss',c:4,t:'K',v:4,x:'On a turn you make one monster lose 3 or more hearts, gain 2 stars.'},
 gf_roar:{n:'Terrible Roar',c:3,t:'K',v:3,x:'Monsters in the city must yield when your claws hurt them.'},
 gf_stomp:{n:'Quake Stomp',c:3,t:'K',v:3,x:'If you gain 4 or more stars in a turn, everyone rolls 1 die fewer until your next turn.'},
 gf_park:{n:'Fun Fair',c:6,t:'D',x:'Gain 4 stars.'},
 gf_army:{n:'Private Army',c:2,t:'D',x:'Gain 1 star and lose 1 heart for each Keep card you have.'},
 gf_draw:{n:'Wild Mutation',c:5,t:'K',v:3,x:'When you roll three or more claws, look at 2 secret powers and keep 1.'},
 /* seven single gift cards of later years (switch gift3) */
 gf_horde:{n:'Wild Fans',c:4,t:'K',v:3.6,x:'At the end of your turn every monster loses 1 heart, you too, unless you pay 1 energy.'},
 gf_blood:{n:'Blood Money',c:3,t:'K',v:3,x:'When you buy power cards, you may pay with hearts instead of energy, 1 for 1. Never your last heart.'},
 gf_undead:{n:'Not Dead Yet',c:4,t:'K',v:4.5,x:'The first time you reach 0 hearts: lose all your stars, leave the city and go to 12 hearts. From then on 12 is your limit and heart dice do nothing for you.'},
 gf_team:{n:'Helping Claw',c:4,t:'K',v:3.8,x:'After the last roll of another monster you may offer it one more roll. If it takes it, it gives you 1 star.'},
 gf_share:{n:'Best Friends',c:1,t:'K',v:2,x:'Once each turn: gain 1 star, and another monster you choose gains 1 star.'},
 gf_coach:{n:'Kind Trainer',c:2,t:'K',v:3,x:'When another monster gains hearts, you may let it gain 1 more. If you do, gain 1 star or 1 heart.'},
 gf_secret:{n:'Secret Fan',c:4,t:'K',v:3.6,x:'Secretly choose another player when you get this card. If that player wins, you win too.'}});
/* ---- Origin cards (14) and four later single cards: printed cost, kind and effect, content/x12.json ---- */
Object.assign(CARDS,{
 or_orb:{n:'Doom Marble',c:9,t:'K',v:9.5,x:'Other monsters lose 1 heart each time they reroll.'},
 or_ice:{n:'Freezer Van',c:4,t:'D',x:'Gain 1 star and 2 hearts.'},
 or_drain:{n:'Thief Beam',c:5,t:'K',v:5.8,x:'When you roll four of a kind, steal 1 star from the monsters with the most stars.'},
 or_jag:{n:'Spiky Planner',c:3,t:'K',v:3.6,x:'When you yield the city, the monster taking your place loses 1 heart and you gain 1 energy.'},
 or_scav:{n:'Junk Raider',c:3,t:'K',v:3.6,x:'You may buy cards from the discard pile. One-shot cards bought there go to the bottom of the deck.'},
 or_two:{n:'Tiny Twos',c:4,t:'K',v:4.8,x:'You may use any of your 2s as a 1.'},
 or_super:{n:'Mega Tower',c:7,t:'D',x:'Gain 5 stars.'},
 or_aura:{n:'Ember Halo',c:5,t:'K',v:5.8,x:'When you roll four of a kind, every other monster loses 1 heart.'},
 or_bio:{n:'Snack Fuel',c:4,t:'K',v:4.6,x:'You may use any of your hearts as energy.'},
 or_gamma:{n:'Shock Arrival',c:4,t:'K',v:4.8,x:'When you take over the city, every other monster loses 1 heart.'},
 or_elec:{n:'Spark Plates',c:5,t:'K',v:5.8,x:'When you lose hearts, you may pay 1 energy to lose 1 less.'},
 or_hung:{n:'Greedy Arrival',c:4,t:'K',v:4.8,x:'Gain 1 star when you take over the city.'},
 or_barr:{n:'Road Blocks',c:5,t:'D',x:'Every other monster loses 3 stars.'},
 or_bull:{n:'Stubborn Horns',c:3,t:'K',v:3.6,x:'Gain 1 star when you could yield the city and choose to stay.'},
 lt_guide:{n:'City Tours',c:4,t:'K',v:4.6,x:'When you yield the city, you may pick another monster to take your place instead of the attacker.'},
 lt_souv:{n:'Trinket Hoard',c:4,t:'K',v:4.4,x:'Gain 1 star when you buy a one-shot card.'},
 lt_swap:{n:'Trading Blows',c:2,t:'K',v:3,x:'After a monster claws you, you may lose 1 more heart to make it lose 1 heart.'},
 lt_fish:{n:'Harbor Catch',c:3,t:'D',x:'Roll 6 dice. Each 1, 2, 3 or heart gives 1 heart, each claw takes 1 heart, each energy die gives 2 energy.'}});
const ORIGDECK=['or_orb','or_ice','or_drain','or_jag','or_scav','or_two','or_super','or_aura','or_bio','or_gamma','or_elec','or_hung','or_barr','or_bull'];
const TOURDECK=['lt_guide','lt_souv','lt_swap','lt_fish'];
const GIFTDECK3=['gf_horde','gf_blood','gf_undead','gf_team','gf_share','gf_coach','gf_secret'];
const GIFTDECK=['gf_walk','gf_pal','gf_mirror','gf_leap','gf_swap','gf_bite','gf_truck','gf_roar','gf_stomp','gf_park','gf_army'];
/* ---- Menace tiles, second sides: 4, 4, 2. Published text: spit, flux, defend, sonic, burst. The other five are ours. ---- */
const WTILES2={
 w_barb:{n:'Barbed Coat',lv:3,t:'W',v:5,x:'If you roll at least two claws, add a claw to your roll.'},
 w_spit:{n:'Venom Breath',lv:3,t:'W',v:4,x:'Give 1 poison token to each monster you wound. It loses 1 heart per token at the end of its turn.'},
 w_last:{n:'Final Curtain',lv:3,t:'W',v:2,x:'If you are knocked out with 16 stars or more, you win.'},
 w_under:{n:'Giant Slayer',lv:3,t:'W',v:3,x:'When your claws hurt a monster with more stars than you, steal 1 of its stars.'},
 w_flux:{n:'Shapeling',lv:6,t:'W',v:5,x:'Copies a Keep card any monster has. At the start of your turn you may pick another one.'},
 w_defend:{n:'City Guard',lv:6,t:'W',v:5,x:'When you move into the city or start your turn there, every other monster loses 1 star.'},
 w_sonic:{n:'Thunder Voice',lv:6,t:'W',v:6,x:'At the start of your turn, gain 1 star.'},
 w_all:{n:'Collector',lv:6,t:'W',v:4,x:'When you take this, gain 1 star for each Keep card you have. Then gain 1 star each time you buy a power card.'},
 w_burst:{n:'Star Fall',lv:10,t:'W',v:6,x:'Gain 12 energy. Then discard this tile.'},
 w_final:{n:'Last Surge',lv:10,t:'W',v:7,x:'Gain 2 hearts and 2 energy. Take another turn after this one. Then discard this tile.'}};
/* retired tiles of ours: in no new game, kept so an old save opens */
const WTILESOLD={
 w_dog:{n:'Dark Horse',lv:3,t:'W',v:3,own:1,x:'At the end of your turn, if nobody has fewer stars than you, gain 1 star.'},
 w_hoard:{n:'All Mine',lv:6,t:'W',v:4,own:1,x:'Gain 1 star each time you buy a power card.'},
 w_dread:{n:'Open Maw',lv:10,t:'W',v:7,own:1,x:'You roll 1 extra die and get 1 extra reroll.'}};
Object.assign(CARDS,WTILES2,WTILESOLD);
/* ---- Challenge cards (18, as printed, content/x10.json). s strength, r reward of the winner, b bonus of an ally, a reward of the ally.
   e h v: energy, hearts, stars; foe: the rival loses hearts; hurt: pick a monster in the challenge; claim, steal, dbl, copy, free, mask: see chText. ---- */
const CHAL=[['Shield Wall','Classic Hold',4,{e:2},1,{e:2}],['Triple Punch','Big Throw',6,{},2,{v:1}],['Sonic Charge','Pile On',6,{},1,{hurt:1}],
 ['Mountain Grip','Rope Swing',6,{},0,{claim:1}],['Head Lock','Spotlight',5,{h:1},2,{e:1}],['Leg Sweep','Loud Boo',5,{e:1},1,{v:1}],
 ['Eye Poke','Shoulder Lift',5,{foe:1},0,{steal:1}],['Body Check','Tight Squeeze',4,{v:1},2,{e:1}],['Bear Hug','Second Kick',4,{h:2},0,{v:2}],
 ['Spin Kick','Look Away',3,{e:3},2,{v:1}],['Chair Shot','Count Along',3,{dbl:1},1,{v:1}],['Elbow Drop','Hold Him',3,{v:2},0,{e:3}],
 ['Back Breaker','Stomp Stomp',2,{h:4},2,{e:1}],['Power Slam','Boost Up',2,{e:4},1,{hurt:1}],['Flying Belly','Last Bell',2,{v:3},0,{hurt:2}],
 ['Iron Clinch','Tag In',1,{copy:1},2,{e:1}],['Belly Flop','Bounce Back',1,{free:1},1,{e:2}],['Double Knee','Pin Him',1,{mask:1},0,{hurt:2}]]
 .map(([n,m,s,r,b,a],k)=>({k,n,m,s,r,b,a}));
