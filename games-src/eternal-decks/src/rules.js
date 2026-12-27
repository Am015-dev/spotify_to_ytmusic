// ===== The rules book (shell/gx-rules.js). Truth: REAL-GAME-SPEC.md; at most 90 words a page. Cards, Sleepers, row marks and stars are the game's own drawings. =====
(function () {
  var rbH = window.EDUI.h;
  var rbNum = function (n, c, c2) { return { id: 'x' + n + c, k: 'n', n: n, c: c2 ? [c, c2] : [c] }; };
  var rbCard = function (c, w) { var h = Math.round(w * 1.4); return '<span style="position:relative;display:block;width:' + w + 'px;height:' + h + 'px;flex:none">' + rbH.cardHTML(c, 0, 0, w, h, { nocap: 1 }).replace('data-cid', 'data-z') + '</span>'; };
  var rbOne = function (c) { return function () { return rbCard(c, 46); }; };
  var rbSleeper = function (id) { return function () { return '<span style="position:relative;display:block;width:52px;height:70px">' + rbH.eternalHTML(id, 0, 0, 52, 70, {}).replace('data-eid', 'data-z').replace('data-fly', 'data-y') + '</span>'; }; };
  var rbMark = function (k) { return function () { return '<span class="plaque" style="width:52px;height:60px;display:flex">' + '<span class="pic">' + rbH.rulePic(k) + '</span></span>'; }; };
  var rbStar = function () { return rbH.starIcon(1); };
  var rbHand = function (list) { return function () { return '<span style="display:flex;gap:8px;justify-content:center;align-items:center;flex-wrap:wrap;padding:12px 8px">' + list.map(function (c) { return typeof c === 'string' ? '<b style="color:#f3ead7;font-size:28px">' + c + '</b>' : rbCard(c, list.length > 4 ? 46 : 56); }).join('') + '</span>'; }; };
  var rbSleep = function (id, title, ids) { return { id: id, title: title, size: [60, 74], blocks: ids.map(function (k) { var e = ED.ETERNALS[k]; return ['row', rbSleeper(k), e.name, rbH.curseText(k).replace(/ \(.*\)/, '') + ' ' + rbPower[e.ab || 'none']]; }) }; };
  var rbPower = { crown: 'Power: a crown.', lantern: 'Power: all hands shown.', bones: 'Power: one Favor back.', brew: 'Power: a free Gem, not 1·5·9.', mirror: 'Power: a used Prism returns.',
maze: 'Power: swap with a row card.', coil: 'Power: take 2 River cards.', dust: 'Power: draw 3 from any decks.', none: 'No power card: 2 Prisms instead.' };
  // the later chapters (stages.js holds the words): goal and set-up, then the rest, at most 90 words a page
  var rbChap = function (k) {
    var X = window.EDUI.stage, S = X.STAGES[k], B = X.BOOK[k], out = [], cur = [['heading', 'Goal'], ['line', S.win]], n = 20, no = 1;
    B.forEach(function (x) { var w = (x[0] + ' ' + x[1]).split(' ').length; if (n + w > 88) { out.push(cur); cur = []; n = 0; } cur.push(['line', '<b>' + x[0] + '.</b> ' + x[1]]); n += w; }); out.push(cur);
    return out.map(function (b) { return { id: 'ch' + k + (no > 1 ? no : ''), title: k + '. ' + S.name + (no++ > 1 ? ', more' : ''), blocks: b }; });
  };
  var rbGem = function (cards, rec, say) { return ['row', function () { return '<span style="display:flex;gap:2px;justify-content:center">' + cards.map(function (c) { return rbCard(c, 30); }).join('') + '</span>'; }, rbH.REC_LABEL[rec], say]; };
  var R = 'red', B = 'blue', G = 'green', Y = 'yellow', P = 'purple', rbPrism = { id: 'q', k: 'p' };
  var PAGES = [
{ id: 'win', title: 'How you win', blocks: [
  ['line', 'You all play together. <b>Light 4 Stars</b> before anyone is stuck without a move.'],
  ['row', rbStar, '4 of the 6 Stars', 'See [[stars|the six ways]] to light one.'],
  ['heading', 'You lose together'],
  ['line', 'A player has no card on their turn, or the [[river|River]] fills up when no Prism is left: that puts out the Last Light.'],
  ['line', 'If both happen on the same turn as the fourth Star, you win.']] },
{ id: 'turn', title: 'Your turn', blocks: [
  ['line', 'Do exactly <b>one</b> thing. You can never pass.'],
  ['step', 'Put a card on a [[rows|row]],'], ['step', 'or drop it in the [[river|River]],'], ['step', 'or use a [[powers|power card]],'], ['step', 'or make a [[gems|Gem]],'], ['step', 'or give a card to a [[favor|teammate]].'],
  ['line', 'Then draw from your own deck until you hold 3 cards. With 3 or more, draw none.']] },
{ id: 'rows', title: 'The rows', blocks: [
  ['line', 'A card goes into the leftmost free space. It never moves. Neighbours share no colour and no number.'],
  ['row', rbMark('up'), 'Up row', 'Each card higher than the one before.'],
  ['row', rbMark('down'), 'Down row', 'Each card lower.'],
  ['row', rbMark('free'), 'Any row', 'Any order.'],
  ['line', 'Only cards in the same row count as neighbours.']] },
{ id: 'two', size: [56, 72], title: 'Two colours and Prisms', blocks: [
  ['row', rbOne(rbNum(4, R, G)), 'Two-colour card', 'Tap it again to turn it. The touching edges must differ. Its way is then fixed.'],
  ['row', rbOne(rbPrism), 'Prism', 'Fits any open row, next to anything. The next card may touch any colour.'],
  ['line', 'A Prism stands for a number that fits. After 7 and a Prism, only a 9 can follow on the Up row.']] },
{ id: 'example', title: 'One card', blocks: [
  ['example', rbHand([rbNum(3, R), '→', rbNum(5, B), rbNum(6, R), rbNum(2, B)]), 'The Up row ends with a red 3. You hold a blue 5, a red 6 and a blue 2.'],
  ['step', 'Blue 5: higher than 3, other colour. <b>It fits.</b>'],
  ['step', 'Red 6: red touches red. No.'],
  ['step', 'Blue 2: lower than 3. No.']] },
{ id: 'wake', size: [56, 72], title: 'Waking a Sleeper', blocks: [
  ['line', 'Fill a row up to the Sleepers and pick one of them to wake.'],
  ['row', rbSleeper('salt'), 'Its 8 cards', 'They go under your deck.'],
  ['line', 'Its [[curse|curse]] now blocks some cards from the rows, until a Gem covers it.'],
  ['line', 'The row empties and grows one space longer: 4, 5, 6, then 7 spaces.'],
  ['note', 'Tap any Sleeper to read its curse, power and 8 cards before you wake it.']] },
{ id: 'curse', size: [56, 72], title: 'Curses', blocks: [
  ['row', rbSleeper('ash'), 'The no-entry sign', 'What is blocked from the rows.'],
  ['line', 'A blocked card can still go to the River or pay for a Gem.'],
  ['line', 'A colour curse also blocks two-colour cards with that colour.'],
  ['line', 'A Gem given to the Sleeper stops its curse.']] },
{ id: 'fourth', size: [56, 72], title: 'The fourth lap', blocks: [
  ['line', 'A row filled with no Sleepers left is closed. Its cards stay. It gives a bonus:'],
  ['row', rbOne({ id: 'any', k: 'camp' }), 'Top row: the Any card', 'Put it on another open row: any order there until that row is cleared. It counts as a Prism.'],
  ['row', rbMark('down'), 'Middle row', 'All Favors come back.'],
  ['row', rbStar, 'Bottom row (Any)', 'A Star.']] },
{ id: 'gems', title: 'Making a Gem', blocks: [
  ['line', 'Pick hand cards that fit an unused recipe, tap the recipe, then a woken Sleeper without a Gem. The cards go to the River. Each recipe works once.'],
  rbGem([rbNum(2, R), rbNum(6, B)], 'any2', 'Any two cards.'),
  rbGem([rbNum(2, R), rbNum(6, B), rbNum(4, R)], 'any3', 'Any three cards.'),
  rbGem([rbNum(2, G), rbNum(5, G), rbNum(8, G)], 'col3', 'Three cards of one colour.'),
  rbGem([rbNum(2, R), rbNum(5, B), rbNum(8, Y)], 'dif3', 'Three different colours.')], size: [100, 56] },
{ id: 'gems2', title: 'More Gem recipes', blocks: [
  rbGem([rbNum(9, P)], 'n19', 'One card showing 1 or 9.'),
  rbGem([rbNum(4, R), rbNum(4, B)], 'pair', 'Two with the same number.'),
  rbGem([rbNum(4, R), rbNum(4, B), rbNum(4, G)], 'trip', 'Three with the same number.'),
  rbGem([rbNum(1, R), rbNum(5, B), rbNum(9, Y)], 'r159', 'A 1, a 5 and a 9. Also lights a Star.'),
  ['line', 'A two-colour card counts as one colour of your choice. A Prism is anything. Power cards count only in Any recipes.'],
  ['line', 'With three players there are 6 Gems: no Any 2 and Any 3.']], size: [100, 56] },
{ id: 'river', size: [56, 72], title: 'The River', blocks: [
  ['row', rbOne(rbNum(7, Y)), 'Any card', 'No row rules apply here.'],
  ['row', rbOne(rbPrism), 'The 5th card', 'You take a Prism and the River is emptied. Gem cards count too.'],
  ['line', 'There are 3 Prisms on top of the Last Light. When none are left and the River fills again, the light goes out: you all lose.']] },
{ id: 'favor', title: 'Favors and stones', blocks: [
  ['heading', 'Favors'],
  ['line', 'Spend one of your 3 Favors to give any card to a teammate, face down. That is your turn. No Favor, no giving.'],
  ['heading', 'Signal stones'],
  ['line', 'You may never say a number or colour in your hand. Put a stone on a row or the River, at any time, to show where you want to play next. Each player has 2.']] },
{ id: 'powers', size: [56, 72], title: 'Power cards', blocks: [
  ['row', rbOne({ id: 'ab', k: 'ab', ab: 'coil', of: 'coil' }), 'Use it or drop it', 'Play it for its power, or put it in the River without the power.'],
  ['row', rbOne({ id: 'cr', k: 'ab', ab: 'crown', of: 'crown' }), 'Crowns', 'Top row power cards go on the Crown stand. The third one lights a Star.'],
  ['line', 'Mazehorn can swap with any row card, even in a closed row, but not the Any card. It stays there as a Prism.']] },
{ id: 'stars', title: 'The six Stars', blocks: [
  ['row', rbStar, ED.STARS.g13, ''], ['row', rbStar, ED.STARS.g46, ''], ['row', rbStar, ED.STARS.e9, ''], ['row', rbStar, ED.STARS.r159, ''], ['row', rbStar, ED.STARS.lap4, ''], ['row', rbStar, ED.STARS.crown3, ''],
  ['line', 'Sleepers are numbered in the order they wake. Any four Stars win.']], size: [40, 40] },
rbSleep('top', 'Sleepers: top row', ['ash', 'salt', 'crown', 'fox']),
rbSleep('mid', 'Sleepers: middle row', ['lantern', 'bones', 'brew', 'count']),
rbSleep('low', 'Sleepers: bottom row', ['mirror', 'maze', 'coil', 'dust']),
{ id: 'setup', title: 'Setting up', blocks: [
  ['example', rbHand([rbNum(1, R), rbNum(2, R), rbNum(3, R), rbNum(4, R), rbNum(5, R)]), 'Your deck is 1 to 5 in your colour. Draw 3.'],
  ['line', 'With two players, each also puts 2 cards of another colour under their deck.'],
  ['line', 'On the table: 3 Sleepers at the end of each row, 3 Favors, 8 Gems, and 3 Prisms on the Last Light.'],
  ['line', 'Teammates are played by the computer. You start.']] },
{ id: 'levels', title: 'Levels', blocks: [
  ['heading', 'Beginner'], ['line', 'Up, Down and Any row. Always the same nine Sleepers.'],
  ['heading', 'Standard'], ['line', 'The bottom row turns up a new rule each time a Sleeper wakes there. One Sleeper of each family of four stays away at random.'],
  ['heading', 'Expert'], ['line', 'The middle and bottom rows change their rules.'],
  ['heading', 'Gentle'], ['line', 'Our own help: rows are one space shorter. For chapters A, B and F.']] },
{ id: 'rules2', title: 'Changing row rules', blocks: [
  ['table', [['Row', 'Rule']].concat(['apart', 'ring', 'edges', 'odd'].map(function (k) { return [ED.RULES[k].name, ED.RULES[k].how]; }))],
  ['line', 'Neighbours still share no colour and no number. A Prism fits any of them.']] },
{ id: 'rules3', title: 'Expert row rules', blocks: [
  ['table', [['Row', 'Rule']].concat(['down', 'even', 'stairs', 'lowring'].map(function (k) { return [ED.RULES[k].name, ED.RULES[k].how]; }))],
  ['line', 'Expert also uses the four on the page before.']] },
{ id: 'chapters', title: 'The six chapters', blocks: [
  ['line', 'Everything so far is chapter A. The others keep these rules and change what their page says. From B on you win with 4 Keys.'],
  ['line', '[[chB|B. Ghost Quarter]]'], ['line', '[[chC|C. Mirror Maze]]'], ['line', '[[chD|D. The Doorkeeper]]'], ['line', '[[chE|E. The Hush]]'], ['line', '[[chF|F. The Old Egg]]'],
  ['line', 'Pick one under “Chapter and level” on the title screen. They get harder from A to F.']] }].concat(rbChap('B'), rbChap('C'), rbChap('D'), rbChap('E'), rbChap('F'), [
{ id: 'dusk', title: 'Dusk versions', blocks: [['line', 'Beginner rows, harder goals.']].concat(['A', 'B', 'C', 'D', 'E'].map(function (k) { return ['line', '<b>' + window.EDUI.stage.STAGES[k].name + '.</b> ' + window.EDUI.stage.DUSK[k]]; })) },
{ id: 'modes', title: 'Pro, Practice, Solo', blocks: [
  ['line', '<b>Pro.</b> Expert rows. Purple 1, 5 and 9 lie on the River pile in place of the Prisms. The Drift cards have no Prisms.'],
  ['line', '<b>Practice.</b> Wake all nine. No Stars, no power cards, no Gems to make. Giving is free. A Clay Sleeper brings a Gem. Rows close after three laps.'],
  ['line', '<b>Solo.</b> You play three open hands, six Gems. Seat 1 draws back to 3 cards, the others to 2. Each stone draws one card, at any time. Where hands would be shown, every seat draws one.']] },
{ id: 'story', title: 'Solo story', blocks: [
  ['line', 'Chapters A to E in a row with three Clay seats: red, green, yellow. All draw back to 3. No Brewmother.'],
  ['line', '<b>To win</b> a chapter you also make and give all six Gems. In The Hush all nine Sleepers need one.'],
  ['line', '<b>Stones.</b> Each seat uses its own, before it plays a card. At first red draws a card, green gives one, yellow plays past curses. More is bought.'],
  ['line', '<b>Grow.</b> Each Star is one point, four in a chapter at most. A card stored in chapter A or B opens a special gift, two at most.'],
  ['line', '<b>Store.</b> Once in a chapter a seat may put a number card or a Prism under itself, in place of playing. All its stored cards show the same number. They stay there. Stored in The Hush, it brings a Gem.'],
  ['line', '<b>The Cat</b> wakes last in the Ghost Quarter. Later it gives you one Gem, once.']] },
{ id: 'story2', title: 'Solo story: 100 points', blocks: [
  ['table', [['For', 'Points'], ['Each Star, 4 at most', '1'], ['Each Favor left, 2 at most', '1'], ['Each Prism left in the River or a hand, 2 at most', '1'], ['A lost try', '-1'], ['Each stored card', '2'], ['A Prism stored in chapter C', '5'], ['A Prism stored in chapter D', '4'], ['Each growth point left at the end', '1']]],
  ['line', 'Stored cards bring 15 at most for each seat, growth points 15. Lost twice, a chapter brings 0 and the story goes on. 60 is a success.']] },
{ id: 'titles', title: 'Titles and goals', blocks: [
  ['line', '<b>Titles</b> give you one gift or one limit. Choose one under “Chapter and level”.'],
  ['line', '<b>Goals</b> are special ways to win a chapter. Most tick themselves. Some change the game: choose them with the title.'],
  ['line', '“My record” on the title screen keeps every tick.']] },
{ id: 'about', title: 'About this version', blocks: [
  ['line', 'The rules follow a published cooperative card game. Names, words and pictures are ours.'],
  ['line', 'All six chapters of the box are here, with their levels, Dusk versions, Practice and Solo.'],
  ['line', 'Our choices where the book is silent are few, for example the order of the purple cards at Pro.'],
  ['line', 'Practise one rule is in the menu.']] }]);
  GXR.init({ key: 'eternal-decks', title: 'How to play', pages: PAGES, opens: '#b-rules',
colors: { paper: '#fdf5e4', ink: '#2a1d12', soft: '#5a4630', line: '#dcc096', head: '#5b4955', headInk: '#fdf6e6', go: '#56699a', goInk: '#ffffff', tile: '#96613d' } });
})();
