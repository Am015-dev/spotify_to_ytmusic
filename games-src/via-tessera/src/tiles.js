// Via Tessera: the forum tiles (27 of the salt and forum box, 8 of the small box) and salt. Function and numbers are the published ones; names and texts are ours.
// blue = stays with you all game; else used once. role = the card it goes with (none: any time in your turn). k = short label on the tile.
(function (root) {
var VTD = root.VTD;
VTD.GOOD_NAME.salt = 'salt'; VTD.PRICE.salt = 7;   // salt has no price of its own: it may become cloth at any time, so it is worth 7 at the end
VTD.CITY_COIN.salt = 5;
VTD.SALT_SWAP = { A: 'food', B: 'tool', C: 'wine', D: 'brick' };   // the token of each letter that the salt token stands for: in play without salt, out with it
VTD.FORUM_NEED = [4, 6, 8, 10];   // cards a Herald takes back for place 1, 2, 3, 4
var T = {}, add = function (id, blue, role, n, k, what, box) { T[id] = { id: id, blue: !!blue, role: role, n: n, k: k, what: what, box: box || 1 }; };
add('store', 1, '', 'Storekeeper', '+4 spaces', '4 more storehouse spaces, and 1 brick now');
add('guest', 1, 'arch', 'Good Neighbour', 'Rival’s piece', 'Build 1 house a turn next to a rival’s piece beside yours');
add('path', 1, 'arch', 'Pathfinder', '+1 step', '1 more step for your Builder');
add('guild', 1, 'arch', 'Master Mason', 'House −1 coin', 'Every house costs 1 coin less');
add('crier', 1, 'dipl', 'Market Crier', 'Copy market', 'Your Envoy may copy a card in the market');
add('kiln', 1, 'merc', 'Kiln Owner', '1st brick free', 'When you buy bricks, the first is free');
add('haggle', 1, 'merc', 'Haggler', 'Sell +1', '1 more coin for every good you sell');
add('whole', 1, 'merc', 'Wholesaler', '3 kinds', 'Trade 3 kinds of goods, not 2');
add('clerk', 1, 'pref', 'Harbour Clerk', 'Sell bonus', 'Sell 1 bonus good at once');
add('tax', 1, 'pref', 'Tax Farmer', 'Bonus + coins', 'Making goods also pays the coins of that marker');
add('spy', 1, 'pref', 'Informer', 'Also Envoy', 'A Governor may act as an Envoy');
add('broker', 1, 'sen', 'Cloth Broker', 'Cloth = any', 'Pay extra cloth in the market with any good');
add('taster', 1, 'trib', 'Food Taster', '1 good → salt', 'With a Herald, swap 1 good for 1 salt');
add('caravan', 0, '', 'Caravan', '2 goods → 2 salt', 'Swap 2 goods for 2 salt');
add('smiths', 0, '', 'Tool Tithe', '1 tool per 3 regions', '1 tool for every 3 regions with your house');
add('guide', 0, '', 'Guide', 'Move', 'Move your carts and ships as with a Builder');
add('farm', 0, '', 'Farmhand', 'Brick + grain', 'Take 1 brick and 1 grain');
add('loan', 0, 'arch', 'Moneylender', 'House: no coins', 'Build 1 house without paying coins');
add('gift', 0, 'arch', 'Brick Gift', 'Houses: no brick', 'Build houses this turn without bricks');
add('miner', 0, 'arch', 'Old Miner', 'Salt city: 1 tool', 'Build 1 house in a salt city for 1 tool');
add('found', 0, '', 'Founder', 'Free brick house', 'A free house in any brick city, no piece needed');
add('toll', 0, '', 'Toll Collector', '2 coins a region', '2 coins for every region with your house');
add('recruit', 0, '', 'Recruiter', 'Piece: 5 coins', 'Place 1 cart or ship for 5 coins');
add('grain', 0, '', 'Grain Fleet', '5 grain at 2', 'Buy up to 5 grain for 2 coins each');
add('sack', 0, '', 'Sack', '1 salt', 'Take 1 salt');
add('quarter', 0, '', 'Quartermaster', '1 bonus good', 'Take the bonus good of a region that still shows it');
add('triumph', 0, 'end', 'Triumph', '5 points', '5 points at the end of the game');
add('errand', 1, 'arch', 'Errand Boy', 'Buy 1 good', 'Buy 1 good during your Builder turn', 2);
add('short', 1, 'arch', 'Shortcut', 'Busy lines free', 'Passing a busy line costs no step', 2);
add('taste', 1, 'pref', 'Connoisseur', 'Pick the bonus', 'Take any good of that region as your bonus', 2);
add('wine', 1, 'merc', 'Wine Trader', 'Wine sells for 8', 'Sell wine for 8 coins each', 2);
add('pawn', 1, '', 'Pawnbroker', 'Sell 1 at −2', 'Sell 1 good a turn for 2 coins less', 2);
add('veteran', 1, 'sen', 'Old Patron', 'Also Censor', 'A Patron may act as a Censor', 2);
add('bazaar', 0, 'merc', 'Bazaar', '6 single goods', 'Trade 6 single goods of any kind', 2);
add('recall', 0, '', 'Recall', '1 card back', 'Take 1 played card back into your hand', 2);
VTD.TILES = T;
// a game without salt: the same tiles, "salt" reads "any good" and "salt city" reads "any city"
// with the fish market a region has fish and no marker: these three say what they do there
var FISH = { clerk: ['Sell fish', 'Sell the fish of the region at once'], tax: ['Fish + coins', 'Producing also pays 1 coin per fish of the region'], quarter: ['Region fish', 'Take the fish of a region that has some'] };
VTD.tileText = function (id, salt, mk) { if (mk && FISH[id]) return FISH[id][1]; var t = T[id].what; return salt ? t : t.replace('2 salt', '2 other goods').replace('1 salt', '1 good of your choice').replace('a salt city', 'any city'); };
VTD.tileK = function (id, salt, mk) { if (mk && FISH[id]) return FISH[id][0]; var t = T[id].k; return salt ? t : t.replace('2 salt', '2 any').replace('→ salt', '→ any').replace('1 salt', '1 any good').replace('Salt city', 'Any city'); };
})(typeof window !== 'undefined' ? window : global);
