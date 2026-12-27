// ===== The rules book (shell/gx-rules.js). Content follows ../rules-notes.md and engine.js; at most 90 words a page. =====
// `sec` groups the pages by subject: WHW.page(name) opens a subject, tests/rules-text.js checks its statements against the engine.
var WH_RULEBOOK = (function () {
  'use strict';
  var N = window.WH_NAMES || {};
  var bName = function (k, fb) { return (N.buildings && N.buildings[k]) || fb; };
  var ic = function (k) { return function () { return WHR.IC[k]; }; };
  var act = function (k) { return function () { return WHART.url('ui-act-' + k) || WHR.IC.card; }; };
  var bld = function (k) { return function () { return WHART.bld(k) || WHR.IC.pen; }; };
  var animal = function () { return WHART.card('a401') || WHR.IC.card; };
  var map = function (id) { return function () { return WHR.mapPreview(id); }; };
  // the bonus space exactly as it is drawn on a zoo map
  var bonus = function (k) { return function () {
    var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 34 35'); s.appendChild(WHR.bonusG(k, 17, 17)); return s; }; };
  var legend = function (keys) { return keys.map(function (k) { return ['row', bonus(k), WHR.BONUS[k][1], WHR.BONUS[k][2]]; }); };
  // the two tracks of a finished zoo, with the game's own icons
  var meet = function () {
    var box = function (icon, big, small) { return '<span style="display:flex;flex-direction:column;align-items:center;gap:2px"><span style="display:block;width:44px;height:44px">' + icon + '</span><b style="font-size:26px">' + big + '</b><span style="font-size:15px">' + small + '</span></span>'; };
    var sign = function (t) { return '<b style="font-size:26px">' + t + '</b>'; };
    return '<div style="display:flex;justify-content:center;align-items:center;gap:14px;padding:14px 6px">' + box(WHR.IC.appeal, '80', 'appeal') + sign('+') + box(WHR.IC.cons, '38', 'conservation') + sign('−') + box(WHR.IC.zoo, '114', 'finish') + sign('=') + sign('4') + '</div>';
  };
  // the book follows the boxes of the game on the table, on the title the switches (WHP.mix): no page and no word of a box that is off
  return function () {
  var x = window.WHP && WHP.mix ? WHP.mix() : {}, plus = function (n, sea, guests, wing) { return n + (x.wing ? wing || 0 : 0) + (x.sea ? sea : 0) + (x.guests ? guests : 0) + (x.own ? guests : 0); };
  var PAGES = [
    { id: 'win', sec: 'How to win', title: 'How you win', blocks: [
      ['line', 'Build a zoo that draws crowds. The <b>highest score</b> wins.'],
      ['row', ic('appeal'), 'Appeal', 'Animals, buildings and sponsors raise it.'],
      ['row', ic('cons'), 'Conservation', 'Projects raise it.'],
      ['row', ic('zoo'), 'The finish line', 'Both count towards one score. Reach the line first and the game ends soon after.'],
      ['line', 'See [[end|Game end and score]].']] },
    { id: 'turn', sec: 'Your turn', title: 'Your turn in steps', blocks: [
      ['step', 'Pick one of your five action cards. Its slot number (the big badge) is its strength, so slot 3 means strength 3.'],
      ['step', 'Do its action.'],
      ['step', 'The card then moves to slot 1, and the others slide up and get stronger.'],
      ['step', 'The rival takes a turn. A [[break|break]] may follow.'],
      ['note', 'Stronger card = bigger slot. An upgraded card works on its side II from your next use.']] },
    { id: 'xtok', sec: 'Your turn', title: 'X-tokens', blocks: [
      ['row', ic('x'), 'Add strength', 'Each X-token you spend adds +1 strength to the card you play. Hold at most 5 X-tokens.'],
      ['row', ic('x'), 'Or take one', 'Instead of an action you may take 1 X-token (only while you hold fewer than 5): the card you picked moves to slot 1 and your turn ends. You may not pass.'],
      ['line', 'X-tokens never raise Animals or Cards above strength 5.']] },
    { id: 'strength', sec: 'Your turn', title: 'Strength table', blocks: [
      ['table', [['Strength', 'Draw I', 'Draw II', 'Animals I', 'Animals II'],
        ['1', '1 / 1', '1 / 0', '0', '1'], ['2', '1 / 0', '2 / 1', '1', '1'], ['3', '2 / 1', '2 / 0', '1', '2'], ['4', '2 / 0', '3 / 1', '1', '2'], ['5', '3 / 1', '4 / 1', '2', '2']]],
      ['line', 'Draw: cards drawn / dropped. Animals: how many you play.'],
      ['line', 'The turn mat shows where you are in the turn.'],
      ['line', 'A gold ring marks what just changed. Hold <b>Undo</b> to replay the last move.']] },
    { id: 'actions', sec: 'The 5 actions', title: 'The 5 actions', size: [64, 64], blocks: [
      ['row', act('animals'), 'Animals', 'Pay for an animal and place it in an empty enclosure big enough. [[animals|More]]'],
      ['row', act('build'), 'Build', 'Put enclosures, kiosks and pavilions on your map. [[build|More]]'],
      ['row', act('cards'), 'Cards', 'Draw cards, or snap one from the display. [[cards|More]]'],
      ['row', act('association'), 'Association', 'Send a helper to a partner zoo, university or project. [[assoc|More]]'],
      ['row', act('sponsors'), 'Sponsors', 'Play a sponsor card for lasting icons and effects. [[sponsors|More]]']] },
    { id: 'animals', sec: 'Animals card', title: 'Animals: side I', blocks: [
      ['row', animal, 'Pay its cost', 'Each matching continent icon of a partner zoo you have makes it 3 money cheaper.'],
      ['row', bld('enc3'), 'Home it', 'Meet its conditions, then place it in an empty standard enclosure at least its size.'],
      ['row', ic('water'), 'Rock and water', 'The enclosure must touch enough of them.'],
      ['note', 'Card prices and needs are on every card. The (i) button reads it big.']] },
    { id: 'animals2', sec: 'Animals card', title: 'Animals: side II', blocks: [
      ['row', act('animals'), 'Upgraded', 'You may also take display cards in reach for money. At strength 5 you may first gain 1 reputation. Some extra conditions open up.'],
      ['row', bld('petting'), bName('petting', 'Petting yard'), '3 tokens.'],
      ['row', bld('reptile'), bName('reptile', 'Reptile enclosure'), '5 tokens.'],
      ['row', bld('aviary'), bName('aviary', 'Aviary'), '5 tokens.'],
      ['line', 'These special enclosures take animals with the matching icon.']] },
    { id: 'build', sec: 'Build card', title: 'Build', blocks: [
      ['row', act('build'), 'Cost', 'Building costs 2 money per space covered.'],
      ['row', bld('enc2'), 'Side I', 'Build one building no bigger than your strength.'],
      ['row', bld('aviary'), 'Side II', 'Several different buildings, total size up to your strength, also the special enclosures and their extra spaces.'],
      ['line', 'Each special enclosure can be built once.']] },
    { id: 'place', sec: 'Build card', title: 'Where buildings go', blocks: [
      ['row', bld('kiosk'), 'Touch your zoo', 'A new building must touch one of yours. The first may sit on a border space. Kiosks must be 3 spaces apart.'],
      ['row', ic('rock'), 'Not on rock or water', 'No building covers them.'],
      ['row', bld('pavilion'), 'Pavilions', 'Give +1 appeal.'],
      ['row', bonus('card'), 'Bonus spaces', 'Covering one pays its reward.'],
      ['line', 'Filling the whole map gives +7 appeal.']] },
    { id: 'cards', sec: 'Cards card', title: 'Cards', blocks: [
      ['row', act('cards'), 'First', 'The break marker moves +2.'],
      ['row', ic('folder'), 'Snap', 'Then you may snap 1 display card: on side I at strength 5, on side II from strength 3.'],
      ['row', ic('card'), 'Or draw', 'Side I draws the number in the [[strength|strength table]], then drops the number shown.'],
      ['line', 'Side II draws from the deck or the display within your reputation range.']] },
    { id: 'assoc', sec: 'Association card', title: 'Association', blocks: [
      ['row', act('association'), 'Task costs', 'Strength: reputation 2 (gain 2 reputation), partner zoo 3, university 4, conservation project 5.'],
      ['row', ic('worker'), 'Helpers', 'A second worker on the same task costs 2 workers.'],
      ['line', 'Side I: one task. Side II: several different tasks within your strength, and one donation after a task.'],
      ['line', 'Donation cost goes up: 2, 5, 5, 7, 7, 10, 10, then 12 (2 players: 2, 5, 7, 10, 12).']] },
    { id: 'partners', sec: 'Association card', title: 'Zoos and universities', blocks: [
      ['row', ic('partner'), 'Partner zoo', 'The 3rd and 4th need side II. The 2nd upgrades an action card. The 3rd wakes a helper.'],
      ['line', 'An animal that asks for a partner zoo wants one of its own continent. A sponsor takes any.'],
      ['row', ic('uni'), 'University', 'The 2nd upgrades an action card.'],
      ['row', ic('cons'), 'Map pay', 'The 4th partner zoo, the 3rd university and the last helper pay conservation on some maps.']] },
    { id: 'projects', sec: 'Association card', title: 'Projects', blocks: [
      ['row', ic('cons'), 'Support', 'Once per project. You may take a free level if you meet its condition. Move a left-edge token to gain its bonus: some pay once, others again at every break.'],
      ['line', 'Played projects above the board are capped at the player count (at least 2). The oldest is discarded.'],
      ['row', bld('enc2'), 'Return projects', 'Need an enclosure of size 4+, 3 or 2- for their level. Lose the animal\'s appeal, then gain conservation. The enclosure flips to empty. Putting out a new one gives 1 reputation.'],
      ['row', ic('partner'), 'Breeding projects', 'One animal of the kind and a partner zoo of its continent open every free level.']] },
    { id: 'sponsors', sec: 'Sponsors card', title: 'Sponsors', blocks: [
      ['row', act('sponsors'), 'Side I', 'Play one sponsor whose level is at most your strength.'],
      ['row', ic('spon'), 'Side II', 'Play several sponsors with total level at most your strength + 1. Sponsors from the display in reach cost their place number in money.'],
      ['row', ic('money'), 'Break option', 'Take money instead. Move the break marker +X and gain X money (2X money on side II).']] },
    { id: 'tokens', sec: 'Sting and Squeeze tokens', title: 'Sting and Squeeze', blocks: [
      ['line', 'They hit zoos with 5 appeal or more. A card never holds two of the same kind. Using the card removes them, and so does the break.'],
      ['row', ic('money'), 'Sting', 'Lies on the cards in the lowest slots. If your turn removes none while one still lies there, you pay 2 money.'],
      ['row', ic('card'), 'Squeeze', 'Lies on the cards in the highest slots. That card has 2 strength less next time.'],
      ['line', 'Friendly game: choose it when you start. Attack cards then have their solo effect.']] },
    { id: 'appeal', sec: 'Appeal track', title: 'Appeal track', blocks: [
      ['row', ic('appeal'), 'Appeal', 'Runs from 0 to 113. It is your main score and pays income at each break.'],
      ['table', [['Appeal', 'Money', 'Appeal', 'Money'], ['0', '5', '12-14', '14'], ['1', '6', '15-17', '15'], ['2', '7', '18-20', '16'], ['3', '8', '21-23', '17'], ['4', '9', '24-26', '18'], ['5', '10', '27-29', '19'], ['6-7', '11', '30-33', '20'], ['8-9', '12', '34-37', '21'], ['10-11', '13', '38-41', '22']]],
      ['line', 'Higher appeal: [[income|the next page]].']] },
    { id: 'income', sec: 'Appeal track', title: 'Appeal income', blocks: [
      ['table', [['Appeal', 'Money', 'Appeal', 'Money'], ['42-45', '23', '80-84', '31'], ['46-49', '24', '85-89', '32'], ['50-54', '25', '90-94', '33'], ['55-59', '26', '95-99', '34'], ['60-64', '27', '100-104', '35'], ['65-69', '28', '105-109', '36'], ['70-74', '29', '110-113', '37'], ['75-79', '30', '', '']]]] },
    { id: 'cons', sec: 'Conservation track', title: 'Conservation track', blocks: [
      ['row', ic('cons'), 'Conservation', 'Runs from 0 to 41. Each point is worth 2 appeal at the end (3 each above 10).'],
      ['row', ic('up'), 'At 2', 'You gain an upgrade or a helper.'],
      ['row', ic('money'), 'At 5 and 8', 'You gain a bonus tile or 5 money.'],
      ['row', ic('card'), 'At 10', 'The first player to reach 10 makes everyone discard one final scoring card.']] },
    { id: 'rep', sec: 'Reputation track', title: 'Reputation track', blocks: [
      ['row', ic('rep'), 'Reputation', 'Runs from 1 to 9, or to 15 with Cards side II. Above 15, each step gives 1 appeal.'],
      ['line', 'Bonuses: 5 = upgrade, 8 = helper, 11 = +1 conservation, 12 = X-token, 13 = card, 14 = +1 conservation, 15 = X-token.'],
      ['table', [['Reputation', 'Display folders'], ['1', '1'], ['2-3', '1-2'], ['4-6', '1-3'], ['7-9', '1-4'], ['10-12', '1-5'], ['13-15', '1-6']]],
      ['note', 'Folder 1 is the cheapest.']] },
    { id: 'break', sec: 'Break', title: 'The break', blocks: [
      ['line', 'The break marker moves on the break track: 9, 12 or 15 spaces for 2, 3 or 4 players. The player who moves it there gains 1 X-token.'],
      ['step', 'The hand limit is 3 cards (5 with the university).'],
      ['step', 'Double, Sting and Squeeze tokens are removed. Helpers return and the board refills.'],
      ['step', 'Display folders 1 and 2 are discarded.'],
      ['step', 'Income is paid: appeal, kiosks, sponsors, uncovered left-edge income spaces. The marker resets.']] },
    { id: 'kiosk', sec: 'Break', title: 'Kiosk income', blocks: [
      ['row', bld('kiosk'), 'Kiosk', 'Earns 1 money for each neighbouring building.'],
      ['row', bld('enc3'), 'These count', 'Occupied enclosures, special houses (even empty), pavilions and unique buildings.'],
      ['row', bld('enc1'), 'These do not', 'Empty standard enclosures and other kiosks.']] },
    { id: 'end', sec: 'Game end and score', title: 'Game end and score', blocks: [
      ['line', 'Your score = appeal + 2 per conservation up to 10 + 3 per conservation above 10, minus the finish line (114; on the printed tracks it is the lowest appeal space beside your conservation marker).'],
      ['line', 'Think of two tracks meeting: appeal and conservation points count up, and the finish line is the meeting point.'],
      ['row', ic('zoo'), 'The end', 'The first player whose score reaches 0 at the end of their turn ends the game. Every other player takes one more turn.']] },
    { id: 'end2', sec: 'Game end and score', title: 'Breaks and ties', blocks: [
      ['row', ic('again'), 'In a break', 'If the line is reached in a break, everyone takes one more turn.'],
      ['row', ic('cons'), 'Ties', 'Broken by the most project supports. If still tied, the win is shared.']] },
    { id: 'example', sec: 'Example', title: 'Counting a score', blocks: [
      ['example', meet, 'A zoo ends with 80 appeal and 16 conservation.'],
      ['step', 'The first 10 conservation: 20 points.'],
      ['step', 'The other 6, at 3 each: 18. Together 38.'],
      ['step', '80 + 38 = 118. Minus 114: a score of <b>4</b>.']] },
    { id: 'finals', sec: 'Final scoring cards', title: 'Final scoring cards', blocks: [
      ['row', ic('card'), 'Two cards', 'You start with 2 final scoring cards. The first time any player reaches 10 conservation, everyone discards one of theirs.'],
      ['line', 'If nobody reached 10, at the end everyone keeps the better one.'],
      ['row', ic('cons'), 'Score it', 'The card you kept scores up to 4 conservation. Then sponsors with end-of-game effects score.']] },
    { id: 'setup', sec: 'Setup', title: 'Setting up', blocks: [
      ['row', ic('money'), 'Money', 'Everyone starts with 25 money, 0 conservation and reputation 1.'],
      ['row', ic('appeal'), 'Appeal', 'Appeal starts at 0, 1, 2 or 3 by seat.'],
      ['row', ic('worker'), 'Helpers', '1 active (4 at most).'],
      ['row', act('animals'), 'Action row', 'The Animals card goes in slot 1. The others are shuffled into the rest.'],
      ['row', ic('card'), 'Cards', 'Draw 8 cards and keep 4. Take 2 final scoring cards.']], size: [56, 56] },
    { id: 'setup2', sec: 'Setup', title: 'The table and maps', blocks: [
      ['line', 'The display has 6 cards. Put 3 base projects out (4 with 4 players). With 2 players, three base project levels and the left donation column are not used.'],
      ['row', map('A'), 'First-game map', 'It starts with a kiosk and an empty size-3 enclosure.'],
      ['row', map('C'), 'Zoo maps', 'You are dealt two of the ' + (8 + (x.maps ? 2 : 0) + (x.redrawn ? 8 : 0) + (x.pack ? 5 : 0) + (x.own ? 7 : 0)) + ' special maps and keep one, before you see your cards. Or lay out one map more than there are players: whoever plays last picks first.']], size: [120, 120] },
    { id: 'solo', sec: 'Solo mode', title: 'Solo mode', blocks: [
      ['row', ic('again'), 'Against the clock', 'Six rounds of 7, 6, 5, 4, 3 and 2 turns (27 turns in all). A break follows each of the first five.'],
      ['row', ic('appeal'), 'Start appeal', 'It depends on difficulty: easy and normal 20, hard 10, expert 0.'],
      ['line', 'You win if your final score is 0 or more.'],
      ['line', 'Attack cards do what their solo line says. The final card that compares you with a neighbour stays in the box.'],
      ['row', ic('twice'), '3 in a row', 'Used cards, projects, offered maps and bonus tiles stay out of the next game. The three scores together must be 0 or more.']] },
    { id: 'bonus1', sec: 'Map bonus spaces', title: 'Map bonus spaces', size: [48, 48], blocks: [['line', 'A bonus space pays once, when you build over it.']].concat(legend(['x', 'm2', 'm5', 'm10', 'card'])) },
    { id: 'bonus2', sec: 'Map bonus spaces', title: 'More bonus spaces', size: [48, 48], blocks: legend(['rep', 'worker', 'clever', 'spon', 'mult']) },
    { id: 'bonus3', sec: 'Map bonus spaces', title: 'Zoos and patrons', size: [48, 48], blocks: legend(['zoo', 'uni', 'kiosk', 'patron']) },
    x.guests && { id: 'guests', sec: 'Guests', title: 'Guests', blocks: [
      ['line', 'Three more cards join the zoo deck. The New game window switches them off.'],
      ['line', 'Marsh Capybara (a farm friend), Penny Parlour (a sponsor with its own 1-space building) and Publicity Crew (a person sponsor). No other rule changes.'],
      ['line', 'A person is a sponsor card with one person on it: 25 of the base cards, and Publicity Crew.']] },
    x.maps && { id: 'newmaps', sec: 'New maps', title: 'New maps', size: [96, 96], blocks: [
      ['line', 'Two more zoo maps join the maps to be dealt. The New game window switches them off.'],
      ['row', map('R'), 'Compass Park', 'Five continent areas, one marker each. Play an animal whose pen touches the area of its continent: clear that marker and pick 1 of: 1 reputation, 4 money, a card to slot 1, 2 appeal, a free kiosk or pavilion. All five cleared: 1 conservation.'],
      ['row', map('S'), 'Mercy Station', 'A rescue space: throw away a display card, or a hand card and draw 1. A thrown animal, no farm friend, may slide under the map, 3 at most. It is in your zoo for its icons only and cannot be released.']] },
    x.redrawn && { id: 'redrawn', sec: 'Redrawn maps', title: 'Redrawn maps', size: [96, 96], blocks: [
      ['line', 'Eight of the special maps come a second time with other spaces. Their names end in II. The New game window switches them off.'],
      ['row', map('C2'), 'What stays', 'The special place, the left edge and the bonuses for partner zoos, universities and helpers are those of the first map.']] },
    x.pack && { id: 'pack', sec: 'Five plots', title: 'Five plots', size: [96, 96], blocks: [
      ['line', 'Five more zoo maps join the maps to be dealt. The New game window switches them off.'],
      ['row', map('T'), 'Notebook Caves', 'A store space puts 1 hand card in the notebook, 3 at most. It stays playable, is outside your hand limit, safe from thieves and pays 2 money at each break.'],
      ['row', map('U'), 'Thinking Machine', 'Dark marks cover the slot numbers 1, 2, 4 and 5 in this order; 3 stays open. A covered slot counts as the next open number, 6 at most.']] },
    x.pack && { id: 'pack2', sec: 'Five plots', title: 'Corners and people', size: [96, 96], blocks: [
      ['row', map('V'), 'Four Corners', 'You start with a size-2 pen. A full corner pays now and at every break: 3 money, 2 appeal, 1 reputation, or 1 animal out of 4 deck cards. A full map brings no appeal.'],
      ['row', map('W'), 'Palm Bay', 'Find a person sponsor at the start (keep 5 of 9 cards) and with every new helper. A wave space throws the oldest display card away.']] },
    x.pack && { id: 'pack3', sec: 'Five plots', title: 'The trick, and pairs', size: [96, 96], blocks: [
      ['row', map('X'), 'Champions Field', 'Once its first left-edge bonus is free: put away 1 hand card before one action of your turn. That action is 1 stronger.'],
      ['line', 'Notebook Caves, Thinking Machine and Champions Field pay upgrades for pairs: one as soon as you have 1 partner zoo and 1 university, the next with 2 of each. Notebook Caves gives a helper back for 2 of each and 1 conservation for 3.']] },
    x.own && { id: 'own', sec: 'Our own extras', title: 'Our own extras', size: [96, 96], blocks: [
      ['line', 'Our own design, kept only for this older saved game. Three cards: the Speckled Hen, the School Trip and the Merry-Go-Round. Seven maps.'],
      ['row', map('K'), 'Ferry Steps', 'Five landings. The first animal of a continent whose home touches its landing wins the reward there; all five: 1 conservation. A home on two landings counts for both. A building beside water brings 1 money.'],
      ['row', map('L'), 'Old Quarry', 'The shelter space: take in an animal from your hand or the display, no farm friend. Only its icons count and it cannot be released. A building beside 2 rock spaces brings 1 appeal.']] },
    x.own && { id: 'plots', sec: 'Our own extras', title: 'Five Plots', size: [96, 96], blocks: [
      ['line', 'Zoo maps of our own design, kept only for this older saved game.'],
      ['row', map('M'), 'Hollow Caves', 'Each cave with a building beside it opens a shelf, up to 3. Store a hand card then or at any break: it stays playable, is outside your hand limit, safe from thieves and pays 1 money each break.'],
      ['row', map('N'), 'Wind-up Works', 'Cover a gear: slot 1 is 1 stronger. The second gear lifts slot 2, the third slot 3.'],
      ['row', map('O'), 'Drawing Table', 'Your first building covers the star. A full garden brings 4 appeal, and 2 money now and at every break.']] },
    x.own && { id: 'plots2', sec: 'Our own extras', title: 'Two more plots', size: [96, 96], blocks: [
      ['row', map('P'), 'Lantern Green', 'A lantern finds the next sponsor in the deck. Play it at once for free, if you meet its conditions, or keep it in your hand.'],
      ['row', map('Q'), 'Show Ring', 'From your first supported project on you may put away 1 hand card before the action of your turn. The action is 1 stronger.']] },
    x.wing && { id: 'wing', sec: 'Sea Wing', title: 'The Sea Wing', size: [64, 64], blocks: [
      ['line', 'Sea animals, sponsors, projects, final cards and other action cards join the game. The New game window switches it off.'],
      ['row', bld('tank2'), 'Two tanks', 'Size 2 with room for 2, size 5 with room for 5. One of each, always beside water. Each counts as 1 water icon.'],
      ['row', animal, 'Sea animals', 'They live in a tank; the card says how much room they take. One animal may share both tanks.'],
      ['row', ic('again'), 'Reef', 'Play an animal with a Reef line and every Reef line in your zoo works, its own too.']] },
    x.wing && { id: 'wing2', sec: 'Sea Wing', title: 'Schools and action cards', size: [64, 64], blocks: [
      ['row', act('build'), 'Action cards', 'Before the first cards: take 3, keep 1 and pass on, twice. Play with 2 of your 3, for two different actions.'],
      ['row', ic('uni'), 'Schools', 'An animal school gives 1 research, 1 icon of its animal and the next card of that kind. One for each zoo, one taken between two breaks.'],
      ['row', ic('water'), 'Wave', 'When a card with a wave comes to the display, the oldest card there leaves.']] },
    x.wing && { id: 'wing3', sec: 'Sea Wing', title: 'New tiles and new numbers', size: [48, 48], blocks: [
      ['row', ic('worker'), 'Kept tiles', 'Helper back, Free pass and Sponsor for money: use them before the action of a turn. Any icon works when you support a base project.'],
      ['row', ic('rep'), 'Reputation 15', 'One more tile lies there. Reach 15, or gain more there: take it or 1 appeal.'],
      ['line', 'The box replaces 18 base cards. Some final cards, Giants Study and Turtle Lagoon have other numbers; the rest count sea as one more animal kind.']] },
    x.sea && { id: 'sea1', sec: 'Our own extras', title: 'Our sea cards', size: [64, 64], blocks: [
      ['line', 'Sea cards of our own design, kept only for this older saved game.'],
      ['row', bld('tank2'), 'Two tanks', 'Small Tank: size 2, room for 2. Big Tank: size 5, room for 6. One of each, always beside water. Each counts as 1 water icon.'],
      ['row', animal, 'Sea animals', 'They live in a tank. The seal and the penguin may also live in a pen beside water, the turtle in the reptile house.'],
      ['row', bld('tank5'), 'Moving in', 'Your first tank may take in fitting animals from your pens, once. The second tank takes none.'],
      ['row', ic('again'), 'Reef', 'Play an animal with a Reef line and every Reef line in your zoo works again, the newest first.']] },
    x.sea && { id: 'sea2', sec: 'Our own extras', title: 'Twists and schools', blocks: [
      ['row', act('build'), 'Twists', 'Before the first cards you see 4 twists and keep 2, for two different action cards. They work all game.'],
      ['row', ic('uni'), 'Schools', 'One animal school lies beside the universities. It gives 1 research, 1 icon of its animal and the next card of that kind from the deck. One school for each zoo.'],
      ['line', 'At every break the next school comes out.'],
      ['line', 'New in the decks: 16 sea animals, 6 shore animals, 5 sponsors, 2 projects and 2 final cards. Turns, breaks, the end and the score stay the same.']] },
    x.sea && { id: 'sea3', sec: 'Our own extras', title: 'Tide and new tiles', size: [48, 48], blocks: [
      ['row', ic('water'), 'Tide', 'When a card with a Tide line comes to the display, the oldest card there leaves and a new one is drawn.'],
      ['row', ic('worker'), 'Kept tiles', 'Helper back, Free pass, Card to slot 1 and Sponsor for money: keep them and use them before the action of a turn. Any icon works when you support a base project.'],
      ['row', ic('folder'), 'At once', 'Big pocket: 1 display card and hand limit +1. New goal: 2 final cards, keep 1.'],
      ['row', ic('rep'), 'Reputation 15', 'One more tile lies there. Reach 15, or gain more there: take it or 1 appeal.'],
      ['row', ic('appeal'), 'Solo', 'A sponsor for "at most 25 appeal" goes up to 45, on Hard up to 35.']] },
    { id: 'box', sec: 'Components', title: 'What is in the box', blocks: [
      ['row', animal, 'Cards', plus(128, 22, 1, 32) + ' animal cards, ' + plus(64, 5, 2, 16) + ' sponsor cards, ' + plus(32, 2, 0, 7) + ' conservation project cards, ' + plus(11, 2, 0, 6) + ' final scoring cards.'],
      ['row', ic('uni'), 'Pieces', '3 university kinds, ' + (x.sea || x.wing ? '6 animal schools, ' : '') + '5 partner zoos, ' + (x.sea || x.wing ? 15 : 9) + ' bonus tiles and ' + (10 + (x.maps ? 2 : 0) + (x.redrawn ? 8 : 0) + (x.pack ? 5 : 0) + (x.own ? 7 : 0)) + ' zoo maps.'],
      ['line', 'The zoo deck is the animal, sponsor and non-starting project cards together (' + plus(212, 28, 3, 54) + ' cards).']] },
    { id: 'about', sec: 'About', title: 'About this version', blocks: [
      ['line', 'Names, words and drawings are ours. Numbers, costs and card effects follow the published game.'],
      ['line', x.own ? 'The base maps' + (x.maps ? ' and the New maps' : '') + ' have the published spaces; the seven maps of Our own extras are ours.' : 'All zoo maps have the published spaces.']].concat(x.sea || x.own ? [['line', 'Our own extras are our own design.']] : []) }].filter(Boolean);
  // every page ends with a picture of the book; it is drawn when its page is opened (String() of the line asks for it)
  var PIC = { win: 'f-007', turn: 's-262', xtok: 's-209', strength: 's-230', actions: 's-254', animals: 'ui-act-animals', animals2: 'a-426', build: 'ui-act-build', place: 's-217', cards: 'ui-act-cards', assoc: 'ui-act-association', partners: 'z-PZ-Africa', projects: 'p-113', sponsors: 'ui-act-sponsors', tokens: 'a-475', appeal: 's-261', income: 's-220', cons: 'f-005', rep: 's-215', break: 's-256', kiosk: 's-246', end: 'f-009', end2: 's-264', example: 's-207', finals: 'f-001', setup: 's-208', setup2: 's-219', solo: 'a-410', bonus1: 's-262', bonus2: 'f-004', bonus3: 's-257', box: 's-229', about: 's-222' };
  PAGES.forEach(function (p) { if (PIC[p.id]) p.blocks.push(['line', { toString: function () { return '<img class="wh-rulepic" alt="" src="' + WHART.url(PIC[p.id]) + '">'; } }]); });
  return PAGES;
  };
})();
GXR.init({ key: 'wildhaven', title: 'Rules', pages: WH_RULEBOOK, drawer: 'rulesd',
  font: 'var(--head)', colors: { paper: '#fffaf0', ink: '#4a3540', soft: '#7a5f6c', line: '#f0dcb8', head: '#fde3ad', headInk: '#4a3540', go: '#f7c23c', goInk: '#4a3540', tile: '#fdf0dc' } });
