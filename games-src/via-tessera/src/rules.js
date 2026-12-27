// ===== The rules book (shell/gx-rules.js). Content follows ../rules-notes.md and data.js; at most 90 words a page. =====
(function () {
var rIcon = function (n) { return function () { return icon(n); }; }, act = function (k) { return rIcon(D.ACTS[k].icon); }, god = function (n) { return rIcon(n); };
var good = function (g) { return rIcon(g); };
// a card exactly as it lies in your hand (a span, so a tap on it does nothing)
var card = function (id) { return cardHTML(id, '', 'tabindex="-1" style="box-shadow:none"').replace('<button type="button"', '<span').replace('</button>', '</span>').replace(/ data-card="\d+"/, ''); };
var kind = function (a, deck) { return D.CARDS.filter(function (c) { return c.act === a && (deck == null || c.deck === deck); })[0].id; };
var face = function (a) { return function () { return card(kind(a)); }; };
// three Governors (all Sickle) and four regions with a house
var example = function () {
  var row = function (h) { return '<div style="display:flex;gap:8px;justify-content:center;align-items:center;margin:4px 0">' + h + '</div>'; };
  var house = '<span style="display:block;width:40px;height:40px;color:#a8451f">' + icon('house').replace('class="ic ', 'style="width:40px;height:40px" class="ic ') + '</span>';
  return '<div style="padding:10px 6px">' + row(card(D.START_HAND[2]) + card(D.START_HAND[D.START_HAND.length - 1]) + card(kind('pref', 1))) + row(house + house + house + house) + '</div>';
};
// pages follow the mix: in a game what lies on the table, on the title what is chosen. Maps are a choice, so the title shows them all
var inGame = function () { return !!G && $('#start').hidden; };
var plays = function (k) {
  if (inGame()) return !!{ salt: G.salt, forum: G.forum && !G.forum.closed, forum8: G.forum && G.forum.n !== 27, auction: G.auc || G.pl.some(function (p) { return p.bid != null; }), venus: G.venus, fish: G.mk && G.mk.b === 'coast', hill: G.mk && G.mk.b === 'hill', team: G.team && !G.lone, lone: G.lone, early: G.early, rich: G.rich, wine: G.wine }[k];
  return k === 'team' ? !!UI.opt.team : k === 'lone' ? !!(UI.opt.lone || UI.opt.third) : optsOn().some(function (o) { return o.k === k; });
};
var any = function () { var a = arguments; return function () { return [].some.call(a, plays); }; }, maps = function () { var a = [].slice.call(arguments); return function () { return !inGame() || a.indexOf(G.map) >= 0; }; }, when = function (k, b) { return plays(k) ? [b] : []; };
var PAGES = function () { return [
 { id: 'win', title: 'How you win', blocks: [
  ['line', 'Have the <b>most points</b> at the end.'],
  ['line', 'Every card you own, in your hand or played, scores for the <b>patron</b> printed on it. So buy cards that match how you play.'],
  ['row', god('sickle'), 'Patron', 'Each one pays for something you do: houses, goods, coins, carts and ships.'],
  ['row', rIcon('laurel'), 'Laurel', '7 points for whoever ends the game.'],
  ['line', 'See [[patrons|what each patron pays]].']] },
 { id: 'turn', title: 'Your turn in steps', blocks: [
  ['step', '<b>Play one card</b> from your hand.'],
  ['step', '<b>Do what it says.</b>'],
  ['step', 'Your played cards pile up face up. Play the <b>Herald</b> to take them all back.'],
  ['note', 'Everyone starts with the same 7 cards: Herald, Builder, two Governors, Trader, Envoy and Patron. All others, the Settler too, are bought.']] },
 { id: 'move', title: 'Builder: moving', blocks: [
  ['example', function () { return '<div style="display:flex;justify-content:center;padding:8px">' + face('arch')() + '</div>'; }, 'The Builder card moves your carts and ships, then builds.'],
  ['row', rIcon('cart'), 'Cart', 'Uses roads.'],
  ['row', rIcon('ship'), 'Ship', 'Uses sea lanes.'],
  ['line', 'You get one step for each cart or ship on the map. Split them as you like. The first step goes onto a line, each next one through a city. You may pass a busy line, but never end on one.']] },
 { id: 'build', title: 'Builder: houses', blocks: [
  ['row', rIcon('house'), 'Build', 'In any city at either end of a line where you stand.'],
  ['row', good('brick'), 'Goods', '1 brick and 1 of the city\'s good. A brick city takes just 1 grain.'],
  ['row', rIcon('coins'), 'Coins', 'Brick 1, grain 2, tools 3, wine 4, cloth 5, times the houses there after yours.'],
  ['line', 'One house per city each, any number in a turn. Never in the capital, <b>Caput</b>.']] },
 { id: 'gov', title: 'Governor and Trader', size: [84, 112], blocks: [
  ['row', face('pref'), 'Governor', 'Pick a region that shows its good. Every house there makes 1 for its owner, you get 1 extra, and the marker turns to coins. Or take the coins on all turned markers and turn them back.'],
  ['row', face('merc'), 'Trader', 'Take 3 coins, 5 on a bought Trader. Then buy or sell goods, 2 kinds at most.'],
  ['table', [['Brick', 'Grain', 'Tools', 'Wine', 'Cloth'], ['3', '4', '5', '6', '7']]]] },
 { id: 'market', title: 'Patron and Censor', size: [84, 112], blocks: [
  ['row', face('sen'), 'Patron', 'Buy up to 2 cards from the market.'],
  ['row', face('cons'), 'Censor', 'Bought card. Buy 1 card, paying only the goods printed on it.'],
  ['line', 'A card costs its printed goods plus an extra for its slot:'],
  ['table', [['Slot', 'Extra'], ['1', 'Nothing'], ['2, 3', '1 good you choose'], ['4, 5', '1 cloth'], ['6', '1 good you choose and 1 cloth'], ['7', '2 cloth']]]] },
 { id: 'copy', title: 'Envoy and Herald', size: [84, 112], blocks: [
  ['row', face('dipl'), 'Envoy', 'Do what the top card of a rival\'s pile does. Not if the pile is empty or shows an Envoy.'],
  ['row', face('trib'), 'Herald', 'Take your whole pile back, Herald too: 1 coin per card over 3. Then you may buy 1 cart or ship (1 grain and 1 tools) for Caput.'],
  ['line', 'Gaps in the market close, and it refills after your turn.']] },
 { id: 'bought', title: 'Settler and Makers', size: [84, 112], blocks: [
  ['row', face('colo'), 'Settler', 'New carts or ships, 1 grain and 1 tools each, in Caput or a city with your house. 6 in all. Or take 5 coins plus 1 per cart and ship on the map.'],
  ['row', face('spec'), 'Makers', 'Potter, Reaper, Tinker, Presser or Dyer: each of your houses in cities of that good makes 1. Only for you.'],
  ['note', 'Both are bought from the market.']] },
 { id: 'goods', title: 'Goods and storehouse', blocks: [
  ['row', good('brick'), 'Brick', 'Price 3.'], ['row', good('food'), 'Grain', 'Price 4.'], ['row', good('tool'), 'Tools', 'Price 5.'], ['row', good('wine'), 'Wine', 'Price 6.'], ['row', good('cloth'), 'Cloth', 'Price 7.'],
  ['line', '12 spaces, each for one good or one waiting cart or ship. If more arrives than fits, you choose what to keep.']], size: [52, 52] },
 { id: 'patrons', title: 'What the patrons pay', size: [52, 52], blocks: [
  ['row', god('hearth'), 'Hearth', '1 per 10 coins. Goods count at price.'],
  ['row', god('eagle'), 'Eagle', '1 per house outside brick cities, up to 15.'],
  ['row', god('sickle'), 'Sickle', '1 per region with your house.'],
  ['row', god('wing'), 'Wing', '2 per kind of good your houses make, up to 10.'],
  ['row', god('shield'), 'Shield', '2 per cart or ship on the map, up to 12.'],
  ['row', god('owl'), 'Owl', 'Maker cards only: per house in its good\'s cities, 3 for brick, grain or tools, 4 wine, 5 cloth.'],
  ['line', 'Value times your cards that show it.']] },
 { id: 'example', title: 'Counting one patron', blocks: [
  ['example', example, 'You own 3 Governors, all Sickle cards. Your houses stand in 4 regions.'],
  ['step', 'Value of Sickle: 4 regions, so 4.'],
  ['step', 'Times 3 cards: <b>12 points</b>.'],
  ['line', 'Hearth works the same: 23 coins and 14 in goods make 37, so value 3. With 2 Hearth cards, 6 points.']] },
 { id: 'end', title: 'The end', blocks: [
  ['step', 'The game ends when someone <b>buys the last market card</b> or <b>builds their 15th house</b>.'],
  ['step', 'That player takes the Laurel: <b>7 points</b>.'],
  ['step', 'Every other player gets one last turn. Then count points.'],
  ['row', rIcon('laurel'), 'Grand Governor', 'Starts with the last player. It settles a tie. If its holder is not tied, the player it would reach next wins.'],
  ['row', act('pref'), 'Using it', 'Make a region produce while holding it: 2 bonus goods. Then it passes to the player before you.']] },
 { id: 'setup', title: 'Setting up', blocks: [
  ['row', rIcon('house'), '15 houses', 'And 7 cards each.'],
  ['row', rIcon('cart'), 'Carts and ships', '1 cart and 1 ship in Caput, 2 of each in the storehouse.'],
  ['row', good('food'), 'Goods', '2 grain, 1 brick, 1 tools, 1 wine, 1 cloth.'],
  ['row', rIcon('coins'), 'Coins', 'The start player has 5, the next 6, and so on up to 9.'],
  ['line', 'Every region gets a marker showing its most valuable good. 7 market cards lie face up.']] },
 { id: 'maps', title: 'Players and maps', blocks: [
  ['table', [['Players', 'Map', 'Market cards'], ['2', 'Small', '15'], ['3', 'Large, or small', '21'], ['4', 'Large, or small', '26'], ['5', 'Large', '30']]],
  ['line', 'Small map: 11 regions, 25 cities. Large map: 12 regions, 30 cities.'],
  ['line', 'Each rival can be the computer, or share one device.']] },
 { id: 'salt', on: any('salt'), title: 'Box: Salt', blocks: [
  ['row', good('salt'), 'Salt', 'Stands for any other good, at any time in your turn. Never bought or sold.'],
  ['row', rIcon('house'), 'Salt cities', 'One for every city letter. A house costs 1 tools, 1 wine and 5 coins, times the houses there after yours.'],
  ['row', god('eagle'), 'Points', 'Salt cities count for Eagle and Sickle, not for Wing. Every Maker card counts them as its own good.'],
  ['line', 'At the end each salt counts 7 coins for Hearth, as it could become cloth.']] },
 { id: 'forum', on: any('forum'), title: 'Box: Forum tiles', blocks: [
  ['step', 'Everyone starts with one <b>blue</b> tile. Four tiles lie open.'],
  ['step', 'A <b>Herald</b> may take one open tile. The more cards he takes back, the wider the choice.'],
  ['table', [['Cards back', 'Choose from'], ['4 or 5', 'First tile'], ['6 or 7', 'First two'], ['8 or 9', 'First three'], ['10 or more', 'All four']]],
  ['line', '<b>Blue</b> stays with you all game. <b>Green</b> is used once. Many tiles need their own card.'],
  ['note', 'Use any number in a turn, but never between two houses.']] },
 { id: 'forum2', on: any('forum', 'forum8'), title: 'Forum: more', blocks: [
  ].concat(when('forum8', plays('forum') ? ['line', '<b>Eight more tiles</b> are mixed in. Then 4 random blue tiles leave the game.'] : ['line', '<b>Eight more tiles, alone:</b> everyone gets one blue tile, or both green ones. No tile lies open and no Herald brings one.']),
   when('auction', ['line', '<b>Tile auction:</b> one blue tile more than players lies open. Bid points for them, one at a time. Winners pay their bid at once. The last player picks one of two for nothing.']), plays('forum') ? [] : [['line', '<b>Blue</b> stays with you all game. <b>Green</b> is used once. Never use a tile between two houses.']], [
  ['line', 'Tap <b>Forum</b> in the game to read every tile and to use yours.']]) },
 { id: 'partners', on: any('venus'), title: 'Box: Partners, solo cards', size: [84, 112], blocks: [
  ['row', function () { return card(D.SCHOLAR); }, 'Scholar', 'An eighth starting card. Do your last played card again, but not a Patron.'],
  ['row', function () { return card(kind('dual')); }, 'Two in one', 'Magistrate, Contractor and Purveyor: choose one of the two roles.'],
  ['row', god('rose'), 'Rose', 'The seventh patron: 2 points per region with 2 or more of your houses, up to 14.'],
  ['line', 'The Potter lies in deck II. Four cards of decks I to IV give way to the new ones.']] },
 { id: 'winedisplay', on: any('wine'), title: 'Box: Partners, wine display', blocks: [
  ['line', 'The other side of the card display. Extra cost of slots 1 to 7:'],
  ['line', 'nothing, any good, any good, wine, cloth, any good and wine, wine and cloth.']] },
 { id: 'teams', on: any('team'), title: 'Box: Partners, teams', blocks: [
  ['step', '4 or 6 players in teams of two. Partners sit opposite and add up their points.'],
  ['step', 'One plays a card. Then the partner does the <b>same action</b>, without a card.'],
  ['step', 'Missing coins come from the partner. Goods and cards stay apart.'],
  ['line', 'The second partner starts in a town of his choice, not next to the capital. An Envoy never copies the partner, nor the same card twice.'],
  ['line', 'When a team ends the game, every other team has one more turn.']] },
 { id: 'teams2', on: any('team'), title: 'Teams: the cards', size: [84, 112], blocks: [
  ['row', function () { return card(D.DUO); }, 'Quaestor', 'You and your partner buy 1 card each. It takes the place of the Patron.'],
  ['row', function () { return card(kind('procon')); }, 'Warden', 'Buy 1 card at its printed price, never a Warden. Then your partner plays a card for himself.'],
  ['row', function () { return card(D.COURIER); }, 'Courier', 'Look at your partner\'s hand and name a card. He plays any card, for you both. It scores for Eagle, Sickle and Rose.'],
  ['line', 'Two-in-one cards: your partner uses the other role. Rose pays 1 point per region where you both have a house.']] },
 { id: 'fish', on: any('fish', 'hill'), title: 'Box: Fish market', blocks: [
  ['line', 'Each region holds 1 fish instead of a bonus marker. Rule a region: take its fish, and its houses make goods. 2 fish share one space in your storehouse.'],
  ['line', '<b>Taxes:</b> 1 coin for each region without fish, and 1 good of your choice. Then 1 fish becomes 2, and empty regions get 1.'],
  ['line', '<b>Fish Master:</b> it takes the place of the Grand Governor. Its holder takes 1 more fish when he rules a region, then passes it to the right.'],
  ].concat(plays('hill') ? [] : [['line', '<b>The market:</b> before you play your card, walk on and pay 1 or 2 fish at a stall. Your first place is free to choose.'],
  ['line', 'Each place you skip costs 1 coin. The coins lie there for whoever stops next. You may use several stalls, once round at most.']], when('hill', ['line', '<b>Hillside market:</b> one new step per turn. Use one or both of its stalls. After the top step you start again at the bottom.']), [
  ['line', 'At the end each fish counts as 3 coins for Hearth.']]) },
 { id: 'three', on: maps('three'), title: 'Map: Three Islands', blocks: [
  ['line', 'No capital. Everyone starts with two ships between the islands. Their first step goes to a lane beside them.'],
  ['line', 'New carts and ships start only in towns where you have a house, with a Herald too.'],
  ['line', '<b>Ferry:</b> a cart may cross a lane that holds your own ship. Each lane costs 1 step. It never stops there.']] },
 { id: 'nemo', on: any('lone'), title: 'Box: Nemo, the lone rival', blocks: [
  ['step', 'Play alone, or two as a team. Play a card and do its action. Then <b>Nemo answers</b>, as that card says.'],
  ['table', [['Your card', 'Nemo'], ['Governor', '1 point per house in that region, at least 1. Taxes: 2 points'], ['Regent, a Governor with 2 bonus goods', 'The same, at least 2'], ['Builder', 'Takes one of the first 5 market cards'], ['Trader', 'Builds a house, and that region makes goods for you'], ['Patron, Censor, Warden', 'Builds a house'], ['Herald', 'Builds a house, then a cart, a ship or a card'], ['Settler', 'A cart, a ship or a card. Coins: 2 points'], ['Makers', '3 points']]],
  ['line', '<b>Your Envoy</b> uses one of his open cards. Each one only once a game.'],
  ['line', 'He has no goods, no coins and no hand. His houses, pieces and cards score like yours.'],
  ['line', '<b>End:</b> if he ends the game, you play one last card without an answer. A tie goes to the laurel. A team counts the mean of both.']] },
 { id: 'nemo2', on: any('lone'), title: 'Nemo: where he builds', blocks: [
  ['step', 'A die gives the good. His best Maker card may decide it.'],
  ['step', 'He takes a city he can reach with his carts and ships.'],
  ['step', 'An empty city first, then a new region, then the first name in the alphabet.'],
  ['line', 'No such city? He tries the next cheaper good, after brick cloth. No city at all? A new cart or ship.'],
  ['line', '<b>Campaign:</b> win, and your start points shrink by a fifth of your lead. At 0 you have won it.'],
  ['line', '<b>Third player:</b> he answers only the second player. Each of you may veto one roll in the game.'],
  ].concat(when('salt', ['line', 'He builds in salt cities first.']), when('forum', ['line', 'He takes a forum tile after you: 3 points a blue, 2 a green.']), plays('forum') ? [] : when('forum8', ['line', 'He starts with one blue forum tile: 3 points.']), when('fish', ['line', 'He keeps the fish you pay: 1 point each.']), when('hill', ['line', 'He keeps the fish you pay: 1 point each.'])) },
 { id: 'mapsx', on: function () { return !inGame() || ['small', 'large'].indexOf(G.map) < 0; }, title: 'Maps of the boxes', blocks: [
  ['table', [['Map', 'Players', 'Regions', 'Cities'], ['Strait', '2 to 5', '10', '28'], ['Western Coast', '2 to 5', '9', '23'], ['Archipelago', '2 to 6', '10', '25'], ['Two Seas', '2 to 6', '12', '30'], ['Two Seas, east side', '2, 3', '9', '22'], ['Copper Island', '2 to 6', '12', '30'], ['Misty Isle', '2 to 4', '10', '23'], ['River Forts', '2 to 5', '12', '30'], ['Twin Coasts', '2 to 5', '10', '25'], ['Narrow Island', '2 to 5', '8', '20'], ['Great River', '2 to 5', '10', '22'], ['Bull Island', '2 to 5', '9', '20'], ['Three Islands', '2 to 5', '9', '22'], ['Seven Quarters', '2 to 5', '7', '25'], ['Volcano', '2 to 5', '9', '23']]],
  ['line', 'Pick a map under <b>Maps and options</b>. The start town of the map takes the place of Caput.'],
  ['line', '<b>Two Seas:</b> carts may cross the strait from Brundara to Apolona for 1 step, but never stop on it.'],
  ].concat(plays('salt') ? [] : [['line', 'On the Strait and Western Coast maps some cities always make the same good: grain (A), tools (B), wine (C) or brick (D).']]) },
 { id: 'north', on: maps('misty', 'rivers'), title: 'Maps: Misty Isle, River Forts', blocks: [
  ['line', '<b>Misty Isle:</b> your cart starts in Londana, your ship in Itiona. New carts and ships start there too.'],
  ['line', '<b>River Forts:</b> ships use the rivers. Any number of ships may share a river line.'],
  ['line', 'Each ship gives your Builder <b>2 steps</b>. Any piece may use them.'],
  ['line', 'Carts start in Basilara, ships in Kolonara. New pieces start in either town.'],
  ['line', '10 forts each hold 1 good. Play a Herald with a cart beside a fort: take its good. One fort per Herald, and you need room for it.'],
  ['line', 'The good may help pay for a new cart or ship. Nobody builds on a fort.']] },
 { id: 'west', on: maps('coasts', 'narrow'), title: 'Maps: Twin Coasts, Narrow Island', blocks: [
  ['line', '<b>Twin Coasts:</b> only your cart starts, in Lutera. Your ship waits at the edge of the map.'],
  ['line', 'Build in a harbour town: Bonoria, Juliona, Gesora, Namneta, Burdiga or Flavora. The ship sails there at once. While it waits it still gives the Builder 1 step.'],
  ['line', 'Carts may cross from Bonoria to Lundara for 1 step, but never stop on the dashed line.'],
  ['line', '<b>Narrow Island:</b> whoever collects taxes gets 2 coins more.']] },
 { id: 'south', on: maps('river', 'bull'), title: 'Maps: Great River, Bull Island', blocks: [
  ['line', '<b>Great River:</b> any number of ships may share a lane. River lines are lanes too.'],
  ['line', '<b>The flood:</b> rule the region with the flood mark for 1 more grain. Then the mark moves down the river: Kushara, Nubara, Tebaida, Arkadora, Deltara, and back.'],
  ['line', '<b>Incense and gold:</b> a ship beside one of these squares goes onto it when your Builder ends. It stays there and pays 7 points. One ship per player and square.'],
  ['line', 'On incense you get 5 coins each time anyone rules Sinara, Arabora or Litora.'],
  ['line', 'The eastern sea does not touch the river. Only a Settler brings ships there.'],
  ['line', '<b>Bull Island:</b> Gavdara gives a bonus good of your choice. Whoever collects taxes gets 2 coins more.']] },
 { id: 'quarters', on: maps('quarters'), title: 'Map: Seven Quarters', blocks: [
  ['line', 'The board is one city. Carts start in the camp. Their first step goes through a gate of your choice onto a line behind it.'],
  ['line', '<b>Ships</b> sail along the track below the city, only forward. One step takes a ship to any space ahead. Each ship moves once a turn. Many ships may share a space.'],
  ['line', 'The space gives its coins or 1 good at once. In <b>Kartara</b> and <b>Atenara</b> you may build 1 house per ship that came in this turn. Both count as regions for Sickle' + (plays('venus') || plays('team') ? ' and Rose' : '') + ', but no Governor rules them.'],
  ['line', '<b>Bizanta:</b> score one patron at once, as if you had one card more. For Owl take your best good. You mark it with a house. If somebody marked it before you, you get half, rounded up. One ship per turn.'],
  ['line', '<b>Taxes:</b> whoever collects them may also move 1 ship on.']] },
 { id: 'volcano', on: maps('volcano'), title: 'Map: Volcano', blocks: [
  ['line', 'The volcano troubles Kaleara, Tindara and Katanara. Each Herald draws a tile after taking the cards back, before a new cart or ship. You take its good or coins.'],
  ['table', [['Tiles of a region', 'What happens'], ['1', 'Nothing yet'], ['2', 'No bonus good there any more'], ['3', 'Nobody may build there any more'], ['4', 'It makes nothing any more, for Makers neither']]],
  ['line', 'The number on its sign shows the step. Carts and ships move as ever.'],
  ['line', 'Taxes pay 1 coin more for every marker: 3 coins, cloth 2.']] },
 { id: 'opensea', on: maps('oursea', 'narrowsea'), title: 'Maps: Open Sea', blocks: [
  ['line', 'There are no roads. Every city lies on one sea. Everybody starts with 7 coins, 1 of each good, 1 cart in the camp and 1 ship that waits there too.'],
  ['line', '<b>Ships:</b> 1 step takes a ship to the next sea. The first ship may enter any sea. Many ships may share a sea. Each ship may build <b>2 houses</b> a turn in the cities of its sea.'],
  ['line', '<b>Carts</b> move after the ships. 1 step takes a cart from the camp to any space of a prize box, or to another space of its box. You take the prize at once. Each cart moves once a turn, and you may have 1 cart in each box.'],
  ['table', [['Prize', 'What you get'], ['Brick', '1 brick'], ['12 and house', 'Build 1 house for 12 coins and no goods. It counts for the ship'], ['4', '4 coins'], ['Buy 1+1', 'Buy 1 good, take 1 more of it free'], ['Card', 'Buy 1 card from the market at its full price'], ['?, cloth', 'Swap any good for 1 cloth'], ['Sell +2', 'Sell 1 good for 2 coins more'], ['Grain, tool', 'Take one of the two'], ['Brick, ?', 'Swap 1 brick for any good'], ['+3, ship', '3 more steps for your ships. Only before other prizes']]],
  ['line', '<b>New pieces:</b> carts go to the camp. A ship goes to a sea where you have a house. Without a house: to any sea.'],
  ['line', 'The market has other extra costs on this board. They stand below each card.']] },
 { id: 'extra', on: any('early', 'rich'), title: 'Extra rules of this game', blocks: when('early', ['row', act('trib'), 'Early scoring', 'Your first Herald counts your points once. When everyone has done it, the best gets 2 coins, the second 1. The points then go back to zero.']).concat(
   when('rich', ['row', rIcon('coins'), 'Coins instead of goods', 'Nobody starts with goods. The start player has 25 coins, the next 26, and so on.'])) },
 { id: 'about', title: 'About this version', blocks: [
  ['line', 'Names, pictures and texts are ours.'],
  ['note', 'Icons by Delapouite, Lorc and Sbed from game-icons.net, CC BY 3.0. Fonts: Cinzel and Alegreya Sans, SIL Open Font License.']] }]; };
GXR.init({ key: 'via-tessera', title: 'How to play', pages: PAGES,
  colors: { paper: '#f7f0e1', ink: '#2a1c12', soft: '#594332', line: '#ddceae', head: '#4a3020', headInk: '#fff8ec', go: '#f0c04e', goInk: '#2a1c12', tile: '#ebdfc8' } });
})();
