// The rules book (shell/gx-rules.js). Follows rules-notes.md and engine.js.
(function () {
var n = 0, R3q = Math.sqrt(3), svg = function (vb, f, x) { return '<svg viewBox="' + vb + '">' + ART.defs(f) + x + '</svg>'; };
var pile = function (st) { return function () { var f = 'rb' + (n++); return svg('-32 -40 64 68', f, '<polygon points="' + ART.hexPts(0, 0, 29) + '" fill="#e9efcf" stroke="#6f9143" stroke-width="1.5"/>' + ART.terrain(st, 0, 0, 29, f)); }; };
// land: [column, row, pile, animal]
function land(cells, ring) {
return function () {
var f = 'rb' + (n++), r = 30, a = [1e9, 1e9, -1e9, -1e9], h = '';
cells.map(function (c) { return { x: c[0] * 1.5 * r, y: r * R3q * (c[1] + (c[0] & 1 ? .5 : 0)), c: c }; }).sort(function (p, q) { return p.y - q.y; }).forEach(function (p) {
var st = p.c[2] || [];
a = [Math.min(a[0], p.x - r), Math.min(a[1], p.y - r - 8), Math.max(a[2], p.x + r), Math.max(a[3], p.y + r)];
h += '<polygon points="' + ART.hexPts(p.x, p.y, r - 1.5) + '" fill="' + (ring ? '#ffe27a' : p.c[4] ? '#cbb391' : '#e9efcf') + '" stroke="#6f9143"/>' + (p.c[4] ? ART.cracks(p.x, p.y, r).replace('class="crk"', 'fill="none" stroke="#7d6040" stroke-width="1.8"') : '') + ART.terrain(st, p.x, p.y, r, f);
if (p.c[3]) h += ART.cube(p.c[3], p.x, ART.topY(st, p.y, r), r * .95, p.c[3] === 'echo' ? '#a5e3dc' : '#ffe3b3', f);
});
return svg([a[0] - 4, a[1] - 4, a[2] - a[0] + 8, a[3] - a[1] + 8].join(' '), f, h);
};
}
var pocket = function () { return '<svg viewBox="0 0 76 78"><circle cx="38" cy="39" r="37" fill="#d3ad7c"/>' + ['water', 'leaf', 'mount'].map(function (c, j) { return ART.token(c, PXY[j][0], PXY[j][1], 18); }).join('') + '</svg>'; };
var beast = function (an, col) { return function () { var f = 'rb' + (n++); return svg('0 0 30 30', f, ART.animal(an, 15, 15, 27, col || '#4a3020', f)); }; };
var block = function (an, col) { return function () { var f = 'rb' + (n++); return svg('-12 -12 24 24', f, ART.cube(an, 0, 1, 19, col || '#ffe3b3', f)); }; };
var card = function (id) { return function () { return cardSVG(id, null, true).replace(/(id="|url\(#)k(\d+)/g, '$1rk$2'); }; };
// the worked example: a real position, side A (checked with E.score: 30 points)
var EX = land([[0, 0, ['water']], [0, 1, ['water'], 'heron'], [0, 2, ['water']], [1, 0, ['field']], [1, 1, ['field']], [2, 0, ['trunk', 'build']], [2, 1, ['trunk', 'trunk', 'leaf']], [3, 0, ['mount', 'mount']], [3, 1, ['mount']]]);
var side = function (s) { return function () { var c = []; E.cells(s).list.forEach(function (k) { c.push(E.cells(s).pos[k]); }); return land(c)(); }; };

var cardPages = function (list, per, id, title, say, line) {
var out = [];
for (var i = 0; i < list.length; i += per) out.push({ id: id + (i ? i / per + 1 : ''), title: title + ' ' + (i / per + 1) + ' of ' + Math.ceil(list.length / per), size: [124, 96],
blocks: [['line', say]].concat(list.slice(i, i + per).map(function (c) { return ['row', card(c.id), c.name.replace(/^Spirit of the /, ''), line(c)]; })) });
return out;
};

// pages follow the mix: in a game what lies on the table, on the title what is chosen (all four sides are a choice there)
var inGame = function () { return !!G && document.documentElement.classList.contains('mf-play'); };
var plays = function (k) { if (k === 'valleys') return !inGame() || G.side === 'C' || G.side === 'D'; if (inGame()) return k === 'spirits' ? !!G.spirits : E.on(k); return !!(UI.setup || boxesLoad())[k]; };
var PAGES = function () { return [
{ id: 'win', title: 'How you win', blocks: [
['line', 'Build the best valley. Shape the land, then invite animals to live in it. <b>Most points wins.</b>'],
['row', tokSVG.bind(0, 'leaf'), 'Landscapes', 'Trees, mountains, fields, buildings and water score.'],
['row', block('heron'), 'Animals', 'Each one that moves in raises its card\'s points.'],
].concat(plays('spirits') ? [['row', block('lion', '#e6d3fb'), 'Spirit', 'An extra bonus, once it has settled.']] : [], [
['line', 'Tied? Most animal blocks on the board wins. Still tied: you share the win.'],
['note', 'Alone? You earn [[solo|suns]] instead.']]) },
{ id: 'turn', title: 'Your turn in steps', blocks: [
['step', '<b>Take one pocket</b> and place all 3 tokens. You must do this.'],
['step', '<b>Invite one animal</b> if you like: take its card.'],
['step', '<b>Settle animals</b> whose homes are ready, as many as you can.'],
['step', '<b>Tap End turn.</b> The pocket and the animal cards refill.'],
['line', 'Steps 1 to 3 may be done in any order, even between two tokens.'],
['note', '<b>Undo</b> takes back an action during your own turn. <b>Hint</b> suggests one.']] },
{ id: 'tokens', title: 'Taking and placing tokens', blocks: [
['row', pocket, 'A pocket', 'Tap it to take all 3 tokens.'],
['row', land([[0, 0]], true), 'A yellow hex', 'Tap a token, then a yellow hex to put it there.'],
['row', land([[0, 0]]), 'An empty hex', 'Takes any token.'],
['row', pile(['mount', 'mount']), 'A pile', 'Only some tokens may go on top. See [[stack|Stacking]].'],
['note', 'Nothing more goes on a hex with an animal block.']] },
{ id: 'stack', title: 'Stacking', size: [84, 84], blocks: [
['row', pile(['mount', 'mount', 'mount']), 'Mountain', 'Grey on grey, up to 3 high.'],
['row', pile(['trunk', 'trunk', 'leaf']), 'Tree', 'Leaves alone, or on 1 or 2 brown trunks. Nothing goes on leaves.'],
['row', pile(['mount', 'build']), 'Building', 'Red on exactly one grey, trunk or red token. Nothing goes on a building.'],
['row', pile(['water']), 'Water', 'Never stacks.'],
['row', pile(['field']), 'Field', 'Never stacks.'],
['note', 'A red token alone on the ground is not yet a building.']] },
{ id: 'invite', title: 'Inviting an animal', size: [96, 96], blocks: [
['row', card(7), 'An animal card', 'Its picture shows the home the animal wants. The marked hex is where it lives.'],
['row', block('heron'), 'Blocks and points', 'The card holds a block for each number on it.'],
['line', 'Open <b>Animals</b> and tap a card to take it. One card a turn.'],
['line', 'You may hold at most <b>4 unfinished cards</b>.' + (plays('spirits') ? ' An unsettled spirit counts as one.' : '')],
['note', 'A finished card no longer counts.']] },
{ id: 'settle', title: 'Settling an animal', blocks: [
['example', land([[0, 1, ['water'], 'heron'], [1, 0, ['field']], [1, 1, ['field']]]), 'The Marsh Heron wants water beside two neighbouring fields. Its block sits on the water.'],
['line', 'When your board shows the pattern, tap the card marked <b>Ready</b>, then the glowing hex.'],
['line', 'Turn the pattern any way. Stack heights must match exactly.'],
['line', 'One block per hex. One token may serve several homes.']] },
{ id: 'score', title: 'Scoring the land', size: [84, 84], blocks: [
['row', pile(['trunk', 'trunk', 'leaf']), 'Trees', '1, 3 or 7 points for height 1, 2 or 3. Bare trunks score nothing.'],
['row', land([[0, 0, ['mount', 'mount']], [0, 1, ['mount']]]), 'Mountains', '1, 3 or 7 by height, only when touching another mountain.'],
['row', land([[0, 0, ['field']], [0, 1, ['field']]]), 'Fields', '5 for each group of 2 or more.'],
['row', land([[0, 0, ['water']], [0, 1, ['trunk', 'build']], [1, 0, ['field']], [1, 1, ['leaf']]]), 'Buildings', '5 if at least 3 different colours touch it on top.']] },
{ id: 'water', title: 'Scoring the water', blocks: [
['heading', 'Side A: the river'],
['line', 'Only your longest river counts. Its length is the shortest way between its two farthest water tokens.'],
['table', [['Length', '1', '2', '3', '4', '5', '6'], ['Points', '0', '2', '5', '8', '11', '15']]],
['line', 'Each token past 6 adds 4.'],
['heading', 'Side B: the islands'],
['line', 'Water splits your valley into pieces of land. Each piece is worth 5. Empty hexes count as land.'],
['note', 'An empty side B board is one island: 5 points.']] },
{ id: 'animals', title: plays('spirits') ? 'Scoring animals and spirit' : 'Scoring animals', size: [96, 96], blocks: [
['row', card(7), 'Animal cards', 'Each scores the highest number you have uncovered, not the sum.'],
].concat(plays('spirits') ? [['row', card(33), 'Spirit card', 'Its own bonus, only if you settled it.']] : [], [
['note', '<b>Scoring</b> and <b>Totals</b> show your points so far.']]) },
{ id: 'example', title: 'A valley, counted', blocks: [
['example', EX, 'Side A, with one Marsh Heron settled on the middle water.'],
['table', [['What', 'Points'], ['Tree, 3 high', '7'], ['Mountains: 2 high and 1 high, touching', '3 + 1'], ['One group of 2 fields', '5'], ['Building touching grey, leaf and field', '5'], ['River of 3', '5'], ['Heron, first block', '4'], ['<b>Total</b>', '<b>30</b>']]]] },
{ id: 'end', title: 'The end of the game', blocks: [
['line', 'The last round starts when either happens:'],
['row', pocket, 'The pouch runs out', 'It is empty when a pocket should refill.'],
['row', land([[0, 0], [0, 1]]), 'A board is nearly full', 'Someone ends a turn with 2 or fewer empty hexes.'],
['line', 'The round is finished, so everyone has had the same number of turns. Then points are counted.'],
['note', 'Seat 1 starts. A token with nowhere to go is put away.']] },
{ id: 'setup', title: 'Setting up', blocks: [
['line', 'The pouch holds 120 tokens.'],
['table', [['Token', 'Number'], ['Water (blue)', '23'], ['Mountain (grey)', '23'], ['Trunk (brown)', '21'], ['Leaves (green)', '19'], ['Field (yellow)', '19'], ['Building (red)', '15']]],
['line', 'Five pockets hold 3 random tokens each. Five animal cards lie face up.'],
['line', 'All players use the same side of the board. You choose it under <b>Game options</b>.']] },
{ id: 'sides', title: 'The two valleys', size: [150, 130], blocks: [
['row', side('A'), 'Side A: river', '23 hexes. Your longest river scores.'],
['row', side('B'), 'Side B: islands', '25 hexes. Each island scores 5.'],
['line', 'Everything else plays the same on both.']] },
{ id: 'spirit', on: function () { return plays('spirits'); }, title: 'Spirit cards', size: [96, 96], blocks: [
['row', card(35), 'Choose one', 'On your first turn you see 2. Keep 1. The other leaves the game.'],
['row', block('tiger', '#e6d3fb'), 'Settle it once', 'Build its home, then place its purple block. Its bonus counts at the end.'],
['line', 'Until then it fills one of your 4 card places.'],
['note', 'All ten are under [[spirits|Spirit homes]].']] },
{ id: 'solo', title: 'Playing alone', blocks: [
['line', '3 pockets and 3 animal cards. After each turn the other 2 pockets are thrown away and all 3 refill.'],
['line', 'Took no card? You may swap one face-up card for the next one. Then you take none this turn.'],
['table', [['Points', '40', '70', '90', '110'], ['Suns', '1', '2', '3', '4']]],
['table', [['Points', '130', '140', '150', '160'], ['Suns', '5', '6', '7', '8']]],
['line', (plays('spirits') ? 'Add 1 for side A. Add 1 if your spirit scores groups: fields, buildings or water.' : 'Add 2, and 1 more on side A.')]] },
{ id: 'modes', title: 'Players and Journey', blocks: [
['row', beast('rooster'), 'Vs computer', '1 to 3 rivals: Easy, Normal or Hard.'],
['row', beast('duck'), 'Solo', 'Just you. See [[solo|Playing alone]].'],
['row', beast('cat'), 'Pass and play', '2 to 4 players share one screen.'],
['row', beast('goat', '#4a3020'), 'Journey', 'Every stop is this full game, with goals on top.'],
['line', 'The stop\'s card names any house rule: 3 pockets (stop 9) or chosen animals (stops 2 and 12).']] },
{ id: 'about', title: 'About this version', blocks: [
['line', 'Meadowfold 1.0. 32 animal cards, four valley sides and five extras.'],
['line', 'Names, words and paper art are ours. Animal shapes are from game-icons.net (CC BY 3.0).'],
['line', 'Our own reading: the exact shape of each valley' + (plays('spirits') ? ', which spirits count as groups,' : '') + ' and the card patterns.'],
['line', 'Extra in this version: Undo, Hint, lessons and the Journey.'],
['line', 'Animal blocks never run out.']] }
].concat(window.MF_BOXPAGES ? MF_BOXPAGES({ land: land, side: side, pile: pile, card: card, block: block, beast: beast, cardPages: cardPages, plays: plays }).filter(function (p) { return p.id === 'boxes' ? ['three', 'refuge', 'echo', 'gift', 'valleys'].some(plays) : plays(p.id); }) : [],
cardPages(MF.CARDS, 8, 'cards', 'Animal homes', 'Numbers are the points for block 1, 2, 3 and so on.', function (c) { return c.pts.join(', ') + ' points'; }),
plays('spirits') ? cardPages(MF.SPIRITS, 5, 'spirits', 'Spirit homes', 'Each pattern is followed by its bonus.', function (c) { return spiritText(c.sc); }) : []); };

GXR.init({ key: 'meadowfold', title: 'How to play', pages: PAGES, drawer: 'rulesd',
colors: { paper: '#fffaf0', ink: '#33291c', soft: '#54452f', line: '#e2d1b6', head: '#5a3b1e', headInk: '#fffaf0', go: '#a83c28', goInk: '#fffaf0', tile: '#f3e9da' } });
})();
