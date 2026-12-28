// The rules book (shell/gx-rules.js). Follows rules-notes.md and engine.js. Pictures are the game's own cards, goods and workers.
(function () {
const cid = k => { for (let i = 0; i < HB.NALL; i++) if (HB.cardKey(i) === k) return i; return 0; };
const artPic = k => () => h('img', { src: HBKit.paintedHref(k) || '', alt: '', style: 'width:72px;height:72px;border-radius:12px;object-fit:cover' });
const cardPic = (k, w) => () => cardEl(cid(k), w || 72), I = (k, px) => () => ic(k, px || 52), Wk = () => pawn(0, 56), Se = i => () => seasonIcon(i, 60);
// the worked example: a city the game scores at 27
const EX = () => '<div style="display:flex;flex-wrap:wrap;gap:4px;justify-content:center;padding:8px">' + ['bramble_allotment', 'kindling_raft', 'reedpunt_toad', 'goodman_vole', 'goodwife_vole', 'tallyshop_mouse', 'chronicle_owl', 'glowworm_playhouse'].map(k => cardPic(k, 68)().outerHTML).join('') + '</div>';
const CARD = [76, 108];
const PAGES = () => [
  { id: 'win', title: 'How you win', blocks: [
    ['line', 'Build the best city. When everyone has passed, add up your points. <b>The highest total wins.</b>'],
    ['row', cardPic('glowworm_playhouse', 56), 'City cards', 'Printed points, plus purple bonuses. A city holds up to 15 cards.'],
    ['row', I('point'), 'Point tokens', 'Collected during the game.'],
    ['row', I('flag'), 'Events', 'Claimed by your worker.'],
    ['row', I('road'), 'Long Road', 'Workers sent there in Autumn.'],
    ['note', 'Ties go to more events, then more leftover resources.']], size: [62, 86] },
  { id: 'turn', title: 'Your turn in steps', blocks: [
    ['line', 'The banner shows whose turn it is. The top line says what to do. Do <b>one</b> of these:'],
    ['step', '[[worker|Place a worker]]: tap a glowing place.'],
    ['step', '[[cards|Play a card]]: tap a glowing card.'],
    ['step', '[[seasons|Prepare]], only when all your workers are out.'],
    ['line', 'The move plays out, then your points or goods show. Rivals play the same way.'],
    ['note', 'Nothing left to do? [[pass|Pass]].']] },
  { id: 'worker', title: 'Place a worker', blocks: [
    ['row', Wk, 'Your worker', 'Put it on an open place and use it at once. It stays until you Prepare.'],
    ['row', I('twig'), 'Brown places', 'Give resources, cards or a point token. Some are Shared. Others take one worker.'],
    ['row', I('tree'), 'Forest places', 'Green. One worker each; with four players, two can share.'],
    ['row', I('haven'), 'Barter Burrow', 'Discard 2 cards, get 1 resource. Any number of workers.'],
    ['note', '[[places2|Destinations, the Long Road]] and [[events|events]] also take workers.']] },
  { id: 'places2', title: 'More places', blocks: [
    ['row', cardPic('lantern_rest'), 'Destinations', 'Red cards in your city. A worker there uses the card. Rivals may visit open ones, and the owner gets a point token.'],
    ['row', I('road'), 'The Long Road', 'Opens in Autumn. Discard 5, 4, 3 or 2 cards. The worker stays and scores that many points. The 2 spot is shared.'],
    ['note', 'Mossgrave Glade and Quietstone Cloister take a second worker once you own their critter: the Hollow Sexton or Brother Moss.']], size: CARD },
  { id: 'events', title: 'Events', blocks: [
    ['row', I('flag'), 'Basic events', 'Four flags, 3 points each. One needs 4 green cards. The others need 3 red, 3 blue or 3 tan.'],
    ['row', I('star'), 'Special events', 'Four per game. Each names the cards your city needs.'],
    ['line', 'Put a worker on an event you can meet right now. <b>Each can be claimed once</b>, by one player.'],
    ['line', 'You keep it even if you later lose the cards.'],
    ['note', 'The worker comes home when you Prepare. <b>Cards &amp; places</b> in the Menu lists them all.']] },
  { id: 'cards', title: 'Play a card', blocks: [
    ['row', cardPic('bramble_allotment'), 'From your hand or the meadow', 'Pay the price. Eight cards lie in the meadow; a taken card is replaced.'],
    ['row', I('berry'), 'Prices', 'Paid in twigs, resin, pebbles and berries.'],
    ['line', 'Your hand holds ' + (G && G.np > 4 ? 7 : 8) + ' cards. A <b>unique</b> card can be in your city once. A common card as often as you like.'],
    ['note', 'No room in your city, no card. Some [[cheaper|cheaper ways]] exist.']], size: CARD },
  { id: 'goods', title: 'The four resources', blocks: [
    ['row', I('twig'), 'Twigs', 'Mostly for buildings.'],
    ['row', I('resin'), 'Resin', 'Mostly for buildings.'],
    ['row', I('pebble'), 'Pebbles', 'Mostly for buildings.'],
    ['row', I('berry'), 'Berries', 'Pay for critters.'],
    ['row', I('point'), 'Point tokens', 'Score 1 point each.'],
    ['note', 'The row under your city shows what you hold.']] },
  { id: 'free', title: 'Playing free', blocks: [
    ['line', 'Each critter has one matching building. If you own it and it has no token, play the critter free.'],
    ['row', cardPic('pulley_lift'), 'Pulley Lift', 'Its critter is the Master Lathwright.'],
    ['row', cardPic('master_lathwright'), 'Master Lathwright', 'Comes in free, and a token goes on the lift.'],
    ['row', I('occ'), 'Occupied token', 'Each building does this only once.'],
    ['note', 'The Elderheart Oak can house any one critter.']], size: CARD },
  { id: 'cheaper', title: 'Cheaper plays', blocks: [
    ['line', 'These show as extra buttons when you play a card. Only one per card.'],
    ['row', cardPic('lantern_rest'), 'Lantern Rest', 'A meadow card for 3 fewer.'],
    ['row', cardPic('pulley_lift'), 'Pulley Lift', 'Remove it: 3 off a building.'],
    ['row', cardPic('hostler_hedgehog'), 'Hostler Hedgehog', 'Send away: 3 berries off a critter.'],
    ['row', cardPic('thornhold_cells'), 'Thornhold Cells', 'Lock a critter under it: 3 off.'],
    ['row', cardPic('gavel_marten'), 'Gavel Marten', 'Swap one resource you must pay.']], size: CARD },
  { id: 'colours', title: 'Card colours', blocks: [
    ['row', cardPic('footsore_drifter'), 'Tan, Traveler', 'Works once when played.'],
    ['row', cardPic('bramble_allotment'), 'Green, Production', 'Works when played, then every Spring and Autumn.'],
    ['row', cardPic('lantern_rest'), 'Red, Destination', 'A place for workers.'],
    ['row', cardPic('chronicle_owl'), 'Blue, Governance', 'A lasting bonus or discount.'],
    ['row', cardPic('glowworm_playhouse'), 'Purple, Prosperity', 'Bonus points at the end.']], size: CARD },
  { id: 'seasons', title: 'Seasons', blocks: [
    ['line', 'Everyone starts in Winter with 2 workers. When all are out, <b>Prepare</b>: they come home.'],
    ['row', Se(1), 'Spring', (G && G.x && G.x.jubilee ? 'No new worker with powers.' : '+1 worker.') + ' Green cards produce.'],
    ['row', Se(2), 'Summer', '+1 worker. Take up to 2 meadow cards. No production.'],
    ['row', Se(3), 'Autumn', '+2 workers. Green cards produce again.'],
    ['note', 'Each player moves through seasons alone. Workers on the Long Road, the Glade and the Cloister stay.']] },
  { id: 'pass', title: 'Passing and the end', blocks: [
    ['row', Wk, 'Pass', 'You may pass in any season when you cannot or do not wish to act. Usually do it in Autumn.'],
    ['line', 'You take no more turns, but your city still scores.'],
    ['line', 'Before Autumn the button is quiet and asks: stop for the whole game?'],
    ['line', 'The game ends when everyone has passed.'],
    ['note', 'A player who passed cannot be given cards. Open places in their city can still be visited.']] },
  { id: 'score', title: 'Scoring', blocks: [
    ['row', cardPic('glowworm_playhouse', 56), 'Cards', 'Printed points, then purple bonuses.'],
    ['row', I('point'), 'Tokens', 'Yours and those on your cards.'],
    ['row', I('flag'), 'Events', 'Each as its card says.'],
    ['row', I('road'), 'Long Road', 'The value of each worker there.'],
    ['line', 'Ties go to more events, then more leftover resources.']], size: [62, 86] },
  { id: 'example', title: 'One city, counted', blocks: [
    ['example', EX, 'Allotment, Raft, Toad, two Voles, Mouse, Owl and Playhouse.'],
    ['table', [['What', 'Points'], ['Printed on the cards', '12'], ['Playhouse: 2 unique critters', '2'], ['Goodwife paired with Goodman', '3'], ['Point tokens', '4'], ['Harvest Gathering: 4 green cards', '3'], ['One worker on Long Road 3', '3'], ['<b>Total</b>', '<b>27</b>']]]] },
  { id: 'setup', title: 'Setting up', blocks: [
    ['row', I('deck'), 'Meadow', '8 cards from the deck of 128 lie face up.'],
    ['row', I('tree'), 'Forest', '3 places for 2 players, 4 for 3 or 4.'],
    ['row', I('flag'), 'Events', 'The 4 basic ones and 4 special ones.'],
    ['row', Wk, 'Workers', '2 each to start.'],
    ['line', 'First player draws 5 cards, the next 6, then 7 and 8. Nobody starts with resources.']] },
  { id: 'solo', title: 'Solo play', blocks: [
    ['line', 'You play Old Grimbeard, the bear. You win with more points than he has. A tie is a loss.'],
    ['line', 'He picks places and cards by dice: after each card you play, he takes one from the meadow. His workers block places and cards.'],
    ['table', [['His points', ''], ['Each card (purple)', '2 (3)'], ['Each basic event', '3'], ['Each special event you miss', '3 or 6'], ['His Long Road worker', '3 to 5']]],
    ['line', 'Pick <b>Grumpy</b>, <b>Gruff</b> or <b>Ghastly</b>. On Ghastly you lose one worker in Autumn.'],
    ['heading', 'And harder'], ['line', 'Under More you can also turn on any of these:']].concat(Object.values(HB.HARDER).map(v => ['line', '<b>' + v[0] + '</b>: ' + v[1]])) },
  { id: 'tips', title: 'Tips', blocks: [
    ['row', cardPic('bramble_allotment'), 'Build production early', 'It pays every Spring and Autumn.'],
    ['row', I('card'), 'Keep cheap cards in hand', 'Watch the meadow too.'],
    ['row', I('star'), 'Ask for help', 'Tap the lightbulb for a good move and why.'],
    ['note', 'Press and hold a card or place to read it big.']], size: CARD },
  { id: 'water', title: 'Extra box: High Water', on: () => boxShown('water'), blocks: [
    ['line', 'A stream with five landings runs past the city, and 14 more cards join the deck.'],
    ['step', '<b>Sail</b>, instead of a worker or a card: move your skiff 1 to 3 landings on and use the one you reach. Twice a season, never back.'],
    ['line', 'Cannot pay there? You may still moor. Next to a rival skiff, both of you get 1 berry.'],
    ['step', '<b>Build a float part</b>, as a turn: pay lanterns and goods. Hull 2 points, Figure 4, Lights 8. Anyone may build the next part.'],
    ['line', 'Before the first turn, pick 1 of 2 <b>secret promises</b>. It scores at the end if you kept it.'],
    ['note', 'Prepare takes your skiff back to the spring. Two unused lanterns score 1 point.']] },
  { id: 'water2', title: 'High Water: its cards, and solo', on: () => boxShown('water'), blocks: HB.WATER.cards.map(c => ['row', cardPic(c.key), c.name, c.text]).concat([
    ['line', 'Solo: at each of his Prepares the bear builds the next part of the first unfinished float.']]), size: CARD },
  { id: 'waterx', title: 'Further Upstream', on: () => boxShown('waterx'), blocks: [
    ['line', 'Four more secret promises for High Water, four more forest places and six more special events.'],
    ['line', 'They join their piles before the game. At least 1 of the 4 open special events is one of these:']].concat(D.specialEvents.filter(e => e.x === 'waterx').map(e => ['row', artPic(e.key), e.name, e.text])), size: CARD },
  { id: 'ridge', title: 'Extra box: The Bell Ridge', on: () => boxShown('ridge'), blocks: [
    ['line', 'A ridge of four steps rises behind the city, and 14 more cards join the deck.'],
    ['step', '<b>Climb</b>, instead of a worker or a card: go up 1 step, pick 1 of its 2 ledges, pay any goods and take what it gives. Twice a season.'],
    ['line', 'The first on a ledge stacks a <b>cairn</b> for 1 or 2 points. After that the ledge costs 1 good less for everybody.'],
    ['step', 'On the top step you <b>ring the bell</b>: 4 points for the first ring, then 3, 2 and 1. Keep 1 song, slide home, climb again if you like.'],
    ['line', 'Songs score at the end. When the last song is gone, nobody climbs any more.'],
    ['note', 'All four skies lie open from the start. The sky of your own season changes your climbs.']] },
  { id: 'ridge2', title: 'The Bell Ridge: its cards, and solo', on: () => boxShown('ridge'), blocks: HB.RIDGE.cards.map(c => ['row', cardPic(c.key), c.name, c.text]).concat([
    ['line', 'Solo: at each of his Prepares the bear stacks a cairn on the lowest free ledge and sings: 5 more points.']]), size: CARD },
  { id: 'ridgex', title: 'Ridge Companions', on: () => boxShown('ridgex'), blocks: [
    ['line', 'Four more ledges and five more songs join The Bell Ridge.'],
    ['step', 'The first time you stack a cairn, a <b>great beast</b> follows you. Pick one of those still free. There are three.'],
    ].concat(HB.RIDGEX.beasts.map(b => ['row', artPic('beast_' + b.key), b.name, b.text]), [
    ['note', 'With four players, one may stay without a beast. The bear never takes one.']]), size: CARD },
  { id: 'fair', title: 'Extra box: The Harvest Fair', on: () => boxShown('fair'), blocks: [
    ['line', 'Four contests stand at the fair, and 10 more cards join the deck.'],
    ['step', '<b>Enter a card</b>, instead of a worker or a card: give 1 hand card to a contest and take its gift. Twice a season, at most 3 cards at one contest.'],
    ['line', 'Each contest counts something else: berries in the price, points on a critter, and so on.'],
    ['step', 'At the end the best total wins 7 points, the second 3. Level totals both take the higher prize.'],
    ['line', 'Before the first turn everybody keeps 1 of 2 <b>talents</b>. It helps all game long.'],
    ['note', 'A card that is worth little in your city can still win at the fair.']] },
  { id: 'fair2', title: 'The Harvest Fair: its cards, and solo', on: () => boxShown('fair'), blocks: HB.FAIR.cards.map(c => ['row', cardPic(c.key), c.name, c.text]).concat([
    ['line', 'Solo: at each of his Prepares the bear adds 1 to 3 at every contest. He takes prizes like a player.']]), size: CARD },
  { id: 'rails', title: 'Extra box: The Acorn Line', on: () => boxShown('rails'), blocks: [
    ['line', 'One train runs round six stations, and 13 more cards join the deck.'],
    ['step', '<b>Drive the train</b>, instead of a worker or a card: 1 station is free, 2 cost any 1 good, 3 cost any 2. Twice a season. Take what the station gives.'],
    ['step', 'Then you may put your <b>lamp post</b> there for any 2 goods: 2 points at the end, and 1 berry each time a rival stops there. At most 3 posts.'],
    ['step', 'Then you may take <b>1 parcel</b> along. You carry at most 2.'],
    ['line', 'When the train stops at the right station, the parcel is delivered, no matter who drives. The points are yours.'],
    ['note', 'Look where the rivals must go. A clever stop pays you and not them.']] },
  { id: 'rails2', title: 'The Acorn Line: its cards, and solo', on: () => boxShown('rails'), blocks: HB.RAILS.cards.map(c => ['row', cardPic(c.key), c.name, c.text]).concat([
    ['line', 'Solo: at each of his Prepares the bear drives 1 station on and delivers the dearest open parcel.']]), size: CARD },
  { id: 'fog', title: 'Extra box: The Quiet Fog', on: () => boxShown('fog'), blocks: [
    ['line', 'Fog lies on 2 places of the map, and 13 more cards join the deck.'],
    ['step', 'Send a worker into the fog. The place works as always. Then you may <b>light a candle</b> for any 1 good: gain 2 wisps, and the fog goes.'],
    ['line', 'Whenever somebody prepares, fog settles on one more place. There is never fog on more than 5.'],
    ['step', '<b>Take a wonder</b>, instead of a worker or a card: pay its price in wisps. Four lie open, and there is only one of each.'],
    ['note', 'Two unused wisps score 1 point.']] },
  { id: 'fog2', title: 'The Quiet Fog: its cards, and solo', on: () => boxShown('fog'), blocks: HB.FOG.cards.map(c => ['row', cardPic(c.key), c.name, c.text]).concat([
    ['line', 'Solo: at each of his Prepares the bear takes the cheapest open wonder. He scores its price and 2 more.']]), size: CARD },
  { id: 'packs', title: 'Small packs', on: () => boxShown('lodgers') || boxShown('players') || boxShown('promos'), blocks: [
    ['line', 'Each has its own switch at the title and goes with every box.']].concat(boxShown('lodgers') ? [
    ['heading', 'Three Odd Lodgers'], ['line', 'Three single cards join the deck.']].concat(HB.LODGERS.cards.map(c => ['row', cardPic(c.key), c.name, c.text])) : [],
    boxShown('players') ? [['heading', 'The Travelling Players'], ['line', 'Fifteen cards join the deck, 3 of each kind.']].concat(HB.PLAYERS.cards.map(c => ['row', cardPic(c.key), c.name, c.text])) : [],
    boxShown('promos') ? [['heading', 'Six Stray Cards'], ['line', 'Six single cards join the deck.']].concat(HB.PROMOS.cards.map(c => ['row', cardPic(c.key), c.name, c.text])) : []), size: CARD },
  { id: 'plans', title: 'Small pack: Master Plans', on: () => boxShown('plans'), blocks: [
    ['line', 'Everybody gets 2 secret plans at the start.'],
    ['step', '<b>Finish a plan</b>, instead of a worker or a card, while what it asks for is true. You pay nothing and keep everything.'],
    ['line', 'Its points are yours, and you get its gift at once.'],
    ['note', 'A plan you never finish scores nothing. Solo: the bear gets 3 points for each one you leave.']] },
  { id: 'legends', title: 'Legends', on: () => boxShown('renown') || boxShown('renownx'), blocks: [
    ['line', 'Everybody gets 1 legend building and 1 legend critter. They lie beside your hand and do not count as hand cards.'],
    ['step', '<b>Play a legend</b> as your turn. Do you have the card it grows from in your city? Give that card up and pay nothing. If not, pay the price.'],
    ['line', 'A worker or an occupied token on that card moves to the legend. You may not play that card again in this game.'],
    ['line', 'A legend counts as the card it grows from. It brings its own space, so it fits into a full city. It never leaves, and nothing copies it.'],
    ['note', 'Solo: for each legend you play the bear gets 3 points and plays 2 cards.']].concat(['renown', 'renownx'].filter(boxShown).flatMap(b => HB[b.toUpperCase()].cards.map(c => ['row', cardPic(c.key), c.name, c.text]))), size: CARD },
  { id: 'parts', title: 'Allotments, founder cards, powers and finds', on: () => ['allots', 'founder', 'morepow', 'trailx'].some(boxShown), blocks: [].concat(
    boxShown('allots') ? [['heading', HB.ALLOTS.name], ['line', 'The 8 new allotments take the place of the 8 plain ones. When one works you pick 1 of its 2 gifts.']].concat(HB.ALLOTS.cards.map(c => ['row', cardPic(c.key), c.name, c.text])) : [],
    boxShown('founder') ? [['heading', HB.FOUNDER.name], ['line', 'Five strong single cards join the deck.']].concat(HB.FOUNDER.cards.map(c => ['row', cardPic(c.key), c.name, c.text])) : [],
    boxShown('morepow') ? [['heading', HB.MOREPOW.name], ['line', 'They are dealt with the powers of The Jubilee: you see 2 and keep 1.']].concat(HB.MOREPOW.powers.map(p => ['line', '<b>' + p.name + '</b>: ' + p.text])) : [],
    boxShown('trailx') ? [['heading', HB.TRAILX.name], ['line', 'They join the finds of The Mountain Trail.']].concat(HB.TRAILX.finds.map(f => ['line', '<b>' + f.name + '</b> (' + HB.TRAIL.areas[f.area] + '): ' + f.text])) : []), size: CARD },
  { id: 'spider', title: 'Against the spider', blocks: [
    ['line', 'Dame Gossamer goes first, then you take turns. You must have more points than she has. A tie is a loss.'],
    ['line', 'Each turn she turns over a card. She does its first choice for her season. If that cannot be done, the second. Else the line below.'],
    ['line', 'She pays nothing and ignores what cards say. Her workers go only to places for one worker. Is one taken, she goes round the board to the next.'],
    ['line', 'She sits down in the meadow once a season. That space stays empty until she prepares. A die of 8 picks her meadow cards.'],
    ['line', 'With no worker at home and herself in the meadow, the next worker card makes her prepare. She gets 1, 2, then 3 more workers.'],
    ['line', 'Give her a card: she takes it and 1 token. Give her goods: she draws as many cards.'],
    ['line', 'Your year may end before hers. She then plays on alone.'],
    ['table', [['Her points', ''], ['Cards, tokens, road, basic events', 'as printed'], ['Special event, by level', '3, 4, 5, 6, 6'], ['Card worth 0, by level', '+0, 1, 1, 1, 2'], ['Purple card, legend, station card, by level', '+0, 0, 1, 2, 3'], ['Keepsake, by level', '3, 4, 5, 6, 7']]],
    ['heading', 'Two players against her'],
    ['line', 'Two people, or you and a computer player. Each plays alone. The most points win, but only with more than she has. Else she wins.'],
    ['line', 'Four forest places. Each of you starts with 5 cards, she with 2. She goes first, then the first player, then the second.'],
    ['line', 'Does a card of hers need a person? With the clockwise arrow it is the first player, with the other arrow the second. If that one has nothing for her, it is the other one.'],
    ['line', 'A mood is allowed. Plans and plots are for one person only.'],
    ['heading', 'To make her harder'], ['line', 'A <b>mood</b> changes the meadow cards around her while she sits there. A <b>long plan</b> holds the whole game. A new <b>plot</b> comes at each of her Prepares. Some can be stopped for a price, before anything else happens.'],
    ['line', 'Plans and plots do not go together. With a mood, a plan or plots no other box may be in the game. No Grand Hollow Games event.'],
    ['heading', 'With other boxes'],
    ['line', '<b>The River Deep</b>: a frog takes the place of her spring worker. It takes 2 pearls from a hidden river card, 1 from an open one. In place of a basic event she builds a great work for its pearls and plays a keepsake for 1 pearl. One last work when her year ends.'],
    ['line', '<b>The Mountain Trail</b>: before she prepares she takes a map and the first find with a place or points. They all count. No weather for her. No Storm Tower.'],
    ['line', '<b>The Jubilee</b>: she goes to the market, never to the haven, and moves a stall. The ribbon: a tie gives nobody the 6, and 3 need half of the winner\'s cards. For her an event takes 2 of its cards. No Web Weaver.'],
    ['line', '<b>The Station Yard</b>: a die of 12 picks from the meadow and the station. She stays off the basic places and collects guests; as many as her level count.'],
    ['line', '<b>Legends</b>: one joins her hand in summer and one in autumn. <b>Tansy</b>: her cards wait in the den until her year ends. <b>The Old Schemer</b>: the Rowdy takes your best green card, the Robber swaps hands.']] },
  { id: 'about', title: 'About this version', blocks: [
    ['line', 'This is the base game with solo play. The extra boxes hold the printed cards and tiles in our own words. The title says which ones are on.'],
    ['line', 'Names, pictures, texts and the story are ours.'],
    ['heading', 'Changes in this version'],
    ['line', 'Resources never run out. Mossgrave Glade and Quietstone Cloister take a second worker with their critter.'],
    ['line', 'Solo: a tie with the bear is a loss. A worker on a claimed event comes home like the others. An empty deck is refilled from the discards.']] }];
GXR.init({ key: 'hollowbough', title: 'How to play', pages: PAGES, drawer: 'rulesd', opens: '[data-a="rules"]', onClose: () => schedule(),
  colors: { paper: '#f8efda', ink: '#3b2f2a', soft: '#5c4a3c', line: '#d9c49a', head: '#3b2a1a', headInk: '#fffaf0', go: '#3c6a2a', goInk: '#fffaf0', tile: '#ecdcba' } });
})();
