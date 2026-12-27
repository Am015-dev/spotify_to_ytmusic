// Cauldron Fair static data. Internal `id` strings are for code only; players see `name` and `text`.
// Every number here is from the research (see rules-notes.md, "Confirmed vs. guessed"). Real-game names are NOT in this file.
(function (g) {
var CF = g.CF = g.CF || {};

// ---- the cauldron track: 54 spaces, index 0 = where the droplet starts, 53 = the spoon (last scoring space).
// Chips can sit on indexes 1..52 (LAST_CHIP); a chip that would go further stays on 52. The scoring space is the one after the last chip.
var COINS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 15, 16, 16, 17, 17, 18, 18, 19, 19, 20, 20, 21, 21, 22, 22, 23, 23, 24, 24, 25, 25, 26, 26, 27, 27, 28, 28, 29, 29, 30, 30, 31, 31, 32, 32, 33, 33, 35];
var VP = [0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 6, 6, 6, 7, 7, 7, 8, 8, 8, 9, 9, 9, 10, 10, 10, 11, 11, 11, 12, 12, 12, 12, 13, 13, 13, 14, 14, 15];
var RUBY_AT = [5, 9, 13, 16, 20, 24, 28, 30, 34, 36, 40, 42, 46, 50, 52];
var RUBY = COINS.map(function (_, i) { return RUBY_AT.indexOf(i) >= 0 ? 1 : 0; });

// ---- chips. Colour letters: W white, O orange, G green, B blue, R red, Y yellow, P purple, K black.
// supply = how many chips of that (colour,value) exist in the box.
var COLORS = {
  W: { id: 'W', name: 'Fizzpod', plural: 'Fizzpods', css: '#f4efe2', ink: '#5b3a24', vals: [1, 2, 3], blurb: 'Explosive. Too many and the pot explodes.' },
  O: { id: 'O', name: 'Marrow', plural: 'Marrows', css: '#f08a22', ink: '#fff', vals: [1] },
  G: { id: 'G', name: 'Mossback', plural: 'Mossbacks', css: '#3fa04a', ink: '#fff', vals: [1, 2, 4] },
  B: { id: 'B', name: 'Wren Feather', plural: 'Wren Feathers', css: '#3b82d6', ink: '#fff', vals: [1, 2, 4] },
  R: { id: 'R', name: 'Scarlet Cap', plural: 'Scarlet Caps', css: '#d6392f', ink: '#fff', vals: [1, 2, 4] },
  Y: { id: 'Y', name: 'Sunroot', plural: 'Sunroots', css: '#f2c230', ink: '#4a3410', vals: [1, 2, 4] },
  P: { id: 'P', name: 'Dusk Sigh', plural: 'Dusk Sighs', css: '#8a55c4', ink: '#fff', vals: [1] },
  K: { id: 'K', name: 'Cinder Moth', plural: 'Cinder Moths', css: '#3a3238', ink: '#f4efe2', vals: [1] },
  T: { id: 'T', name: 'Moonbell', plural: 'Moonbells', css: '#2fb3a6', ink: '#fff', vals: [1] }   // box x2: no number of its own, its book says how far it moves
};
var SUPPLY = { W1: 20, W2: 8, W3: 4, O1: 20, G1: 15, G2: 10, G4: 13, B1: 14, B2: 10, B4: 10, R1: 12, R2: 8, R4: 10, Y1: 13, Y2: 6, Y4: 10, P1: 15, K1: 18 };
var START_BAG = { W1: 4, W2: 2, W3: 1, O1: 1, G1: 1 };
var SHOP_COLORS = ['O', 'G', 'B', 'R', 'Y', 'P', 'K'];       // buyable colours (white never is)
var BOOK_ROUND = { O: 1, K: 1, G: 1, B: 1, R: 1, Y: 2, P: 3, T: 1 };   // the first round whose buying phase may use the book

// ---- ingredient books. price = cost of the 1-chip, 2-chip, 4-chip (a single number: only a 1-chip exists).
// eff = engine handler key. title/text are our own wording.
var BOOKS = {
  O: { 0: { price: [3], eff: 'none', title: 'Plain filler', text: 'No power. It fills one space. The cheapest chip.' } },
  K: {
    0: { price: [10], eff: 'black', title: 'Moth count', text: 'When everyone has stopped, compare black chips. You need at least one. Two players: tie your rival, droplet one space. Beat your rival: droplet and a ruby. Three or four: beat one neighbour, droplet one space. Beat both neighbours: droplet and a ruby.' }
  },
  G: {
    1: { price: [4, 8, 14], eff: 'g1', title: 'Ruby moss', text: 'After the brew, check your last two chips. Take 1 ruby per green chip there. Its number does not matter.' },
    2: { price: [6, 11, 18], eff: 'g2', title: 'Gift moss', text: 'After the brew, check your last two chips. Each green chip there gives a free chip. Green 1: an orange 1. Green 2: a blue 1 or a red 1. Green 4: a yellow 1 or a purple 1. That book must be out already.' },
    3: { price: [6, 11, 21], eff: 'g3', title: 'Lucky-seven moss', text: 'After the brew, are your white chips exactly 7? Add up your green chips. Slide your last chip forward that many spaces.' },
    4: { price: [4, 8, 14], eff: 'g4', title: 'Drip moss', text: 'After the brew, check your last two chips. Per green chip there, pay 1 ruby to move your droplet.' }
  },
  B: {
    1: { price: [5, 10, 19], eff: 'b1', title: 'Peek and pick', text: 'When it lands, draw that many extra chips: 1, 2 or 4. Place one as your next chip, or none. The rest go back into the bag.' },
    2: { price: [5, 10, 19], eff: 'b2', title: 'Safe harbour', text: 'It covers your next 1, 2 or 4 chips. Explode while covered? Keep points and coins. You still skip the bonus die. Covers do not add up. The longest one counts.' },
    3: { price: [4, 8, 14], eff: 'b3', title: 'Ruby catcher', text: 'If it lands on a ruby space, take 1 ruby. Its number does not matter.' },
    4: { price: [5, 10, 20], eff: 'b4', title: 'Ruby hoard', text: 'If it lands on a ruby space, score its number in points.' }
  },
  R: {
    1: { price: [6, 10, 16], eff: 'r1', title: 'Marrow booster', text: 'It moves extra for orange chips already in your pot. One or two oranges: +1. Three or more: +2.' },
    2: { price: [4, 8, 14], eff: 'r2', title: 'Side pocket', text: 'Set it beside your pot. After you stop, you may add it last. That works even if you exploded. Or keep it for a later round. You may put it back in the bag any time.' },
    3: { price: [5, 9, 15], eff: 'r3', title: 'Pod pusher', text: 'Right after a white chip? It also moves that white chip\'s number.' },
    4: { price: [7, 11, 17], eff: 'r4', title: 'Pod skipper', text: 'Once it is in your pot, later white 1s move 2 spaces. They still count 1 towards exploding.' }
  },
  Y: {
    1: { price: [8, 12, 18], eff: 'y1', title: 'Send a white back', text: 'Drawn right after a white chip? You may put that white back. Its space stays empty. The yellow chip stays put.' },
    2: { price: [9, 13, 19], eff: 'y2', title: 'Double step', text: 'The next chip you place moves twice as far as its number.' },
    3: { price: [8, 12, 18], eff: 'y3', title: 'Roomier pot', text: 'One yellow chip in your pot: you explode past 8. Three or more: past 9.' },
    4: { price: [8, 12, 18], eff: 'y4', title: 'Sunroot stretch', text: 'Your 1st yellow moves 1 extra space. Your 2nd moves 2 extra. Your 3rd moves 3 extra. Later ones get nothing.' }
  },
  P: {
    1: { price: [9], eff: 'p1', title: 'Gentle sigh', text: 'After the brew, count purple chips. One: 1 VP. Two: 1 VP and a ruby. Three or more: 2 VP and a droplet step. You may take less.' },
    2: { price: [12], eff: 'p2', title: 'Trade wind', text: 'After the brew, you may hand in purple chips. One: a black 1, 1 VP and a ruby. Two: a green 1, a blue 2, 3 VP, a droplet step. Three: a yellow 4, 6 VP, a ruby, two droplet steps. You may hand in fewer. The two-chip reward works once.' },
    3: { price: [10], eff: 'p3', title: 'Deep sigh', text: 'After the brew, each purple scores by the number printed on its space. 0-9: 0 VP. 10-19: 1. 20-29: 2. 30 and up: 3.' },
    4: { price: [11], eff: 'p4', title: 'Upgrade sigh', text: 'After the brew, upgrade one chip of the same colour. One purple: a 1-chip becomes a 2-chip. Two: a 2-chip becomes a 4-chip. Three or more: a 1-chip becomes a 4-chip. The new chip goes into your bag.' }
  }
};
var SET_NAMES = { 1: 'Beginner set', 2: 'Set 2', 3: 'Set 3', 4: 'Set 4' };

// ---- fortune cards: kind 'blue' lasts the round, 'purple' happens at once. eff = engine key.
var FORTUNE = [
  { id: 'lucky7', kind: 'blue', name: 'Lucky Seven', text: 'Stop with white chips at exactly 7? Move your droplet one space.' },
  { id: 'spilled', kind: 'blue', name: 'Spilled Brew', text: 'If your pot explodes, the player on your left takes any 2-chip.' },
  { id: 'doover', kind: 'blue', name: 'Do-Over', text: 'Right after your 5th chip, you may tip them all back and start the day again. Once. An explosion before that counts too.' },
  { id: 'twice', kind: 'blue', name: 'Twice Rolled', text: 'Roll the bonus die today? Roll it twice and take both.' },
  { id: 'thick', kind: 'blue', name: 'Thick Skin', text: 'The limit is 9 today instead of 7.' },
  { id: 'marrowfair', kind: 'blue', name: 'Marrow Fair', text: 'Today every orange chip moves 1 extra space.' },
  { id: 'peek', kind: 'blue', name: 'Peek and Pick', text: 'Stop safely? Draw up to 5 chips and place one of them.' },
  { id: 'glint', kind: 'blue', name: 'Ruby Glint', text: 'Scoring space shows a ruby? Score 2 VP, even after exploding.' },
  { id: 'spring', kind: 'blue', name: 'Spring Water', text: 'At the end of the day every flask refills free.' },
  { id: 'froth', kind: 'blue', name: 'Frothing Pot', text: 'Today you may put your first white chip back in the bag.' },
  { id: 'spark', kind: 'blue', name: 'Red Spark', text: 'If your scoring space shows a ruby, take 1 extra ruby.' },
  { id: 'pick', kind: 'purple', name: 'Pedlar\'s Pick', text: 'Take a black chip, any 2-chip, or 3 rubies.' },
  { id: 'slide', kind: 'purple', name: 'A Little Slide', text: 'Move your droplet forward one space.' },
  { id: 'swap', kind: 'purple', name: 'Swap Stall', text: 'You may trade 1 ruby for any 1-chip except purple and black.' },
  { id: 'alms', kind: 'purple', name: 'Kind Alms', text: 'Each player with the fewest rubies takes 1 ruby.' },
  { id: 'underdog', kind: 'purple', name: 'Underdog Gift', text: 'Whoever has the fewest points takes a green 1.' },
  { id: 'clear', kind: 'purple', name: 'Clear the Pods', text: 'Score 4 points, or take a white 1 out of your bag.' },
  { id: 'swarm', kind: 'purple', name: 'Rat Swarm', text: 'Count your rat tails again. Move your rat stone that much further.' },
  { id: 'dip', kind: 'purple', name: 'Lucky Dip', text: 'Everyone draws 5 chips. The lowest total takes a blue 2. The rest take a ruby. Chips go back.' },
  { id: 'bribe', kind: 'purple', name: 'Rat Bribe', text: 'Move your rat stone back 1 to 3 spaces. Take that many rubies.' },
  { id: 'bounty', kind: 'purple', name: 'Rat Bounty', text: 'Take any 4-chip. Or score 1 VP per rat tail behind the leader.' },
  { id: 'fork', kind: 'purple', name: 'Fork in the Road', text: 'Move your droplet 2 spaces, or take a purple chip.' },
  { id: 'dice', kind: 'purple', name: 'Fairground Dice', text: 'Everyone rolls the bonus die once and takes the result.' },
  { id: 'haggle', kind: 'purple', name: 'Haggler\'s Hour', text: 'Draw 4 chips. You may upgrade one to the next size. If none can, take a green 1. Chips go back.' }
];

// ---- bonus die: six faces (one repeated; which one is repeated is a guess, see rules-notes)
// the test-tube side of the pots (an option): a second droplet starts on glass 0; every step gives what the next glass shows, at once
var TUBES = ['', 'ruby', 'vp1', 'B1', 'vp2', 'K1', 'vp2', 'R2', 'vp3', 'P1', 'vp3', 'Y4', 'vp4'];
// box x1, the Exchange Rack (switch opts.rack; never with the tubes, both use the second droplet): at the end all own chip numbers are divided by the number of the glass
var RACK = [15, 13, 11, 9, 7, 6, 5, 5, 4, 4, 3, 3, 2];
// the second side: no end scoring by chips; instead every shopping visit sells points, one for the number at your glass
var RACK2 = [12, 10, 9, 8, 7, 6, 5, 5, 4, 4, 3, 3, 2];
var DIE = ['vp1', 'vp1', 'vp2', 'ruby', 'drop', 'orange'];   // guessed: the rules list five outcomes for six faces; the fan tool repeats 1 VP
var DIE_TEXT = { vp1: '1 victory point', vp2: '2 victory points', ruby: '1 ruby', drop: 'droplet one space', orange: 'a Marrow chip in your bag' };

// ---- the fair-goers. Colours are the player colours of the box (green, yellow, blue, red).
var CHARS = [
  { id: 'wynne', name: 'Wynne', color: 'green', css: '#3fa04a', title: 'The Moss Herbalist', story: 'Wynne grows every herb on her window sill. She names each plant.', like: 'Choose Wynne if you like steady, patient play.' },
  { id: 'odo', name: 'Odo', color: 'yellow', css: '#e8b425', title: 'The Root Dealer', story: 'Odo digs sunroots at dawn. By noon he swears they are rare.', like: 'Choose Odo if you like a quick sale and a big pot.' },
  { id: 'tamsin', name: 'Tamsin', color: 'blue', css: '#3b82d6', title: 'The Feather Seer', story: 'Tamsin reads the fair in drifting wren feathers. She is often right.', like: 'Choose Tamsin if you like clever tricks.' },
  { id: 'mirabel', name: 'Mirabel', color: 'red', css: '#d6392f', title: 'The Fire Brewer', story: 'Mirabel says a pot that never bubbles over never tried.', like: 'Choose Mirabel if you like living dangerously.' },
  { id: 'vesper', name: 'Vesper', color: 'black', css: '#5b4a78', title: 'The Veiled Distiller', story: 'Vesper sells one bottle a day. It is always the last one.', like: 'Choose Vesper if you like to wait for the right moment.' }   // the fifth maker, only with box x2
];

// ---- box x2, the Hedge Aunts (switch opts.aunts): more chips, book sets 5 and 6, orange 6, the Moonbell, twelve aunts, bowls, a fifth maker
var X2 = {
  supply: { W1: 5, W2: 2, W3: 1, R1: 6, R2: 5, R4: 5, Y1: 6, Y2: 5, Y4: 5, G1: 10, G2: 5, G4: 5, B1: 8, B2: 5, B4: 5, P1: 8, K1: 8, O1: 12, O6: 20, T1: 25 },
  colorPts: [0, 3, 3, 3, 3, 4, 7, 10, 14], penny: 2,
  aunts: {
    s: { 1: { name: 'Aunt Mend', text: 'Your pot exploded and your flask is full? Put that white chip back and go on. The flask is empty then.' },
         2: { name: 'Aunt Rummage', text: 'While you brew: draw 6 chips. Place the ones you like, in any order. The rest go back.' },
         3: { name: 'Aunt Pluck', text: 'Before your pot explodes: put one or both of your last 2 white chips back.' },
         4: { name: 'Aunt Hush', text: 'Your pot exploded? You still get points, shopping and the bonus die.' } },
    b: { 1: { name: 'Aunt Polish', text: 'At the shop: swap your last 2 chips, or any one chip, for the next bigger one. Not orange.' },
         2: { name: 'Aunt Twofold', text: 'At the shop: your coins count double.' },
         3: { name: 'Aunt Again', text: 'After shopping: take one of the chips you bought once more, free.' },
         4: { name: 'Aunt Glitter', text: 'At the shop: 2 more coins for every ruby you own. You keep the rubies.' } },
    g: { 1: { name: 'Aunt Motley', text: 'Points for colours in your pot, white not counted. Up to 4 colours: 3. Then 4, 7, 10, 14.' },
         2: { name: 'Aunt Pocket', text: 'Look into your bag: 2 points for each coloured chip of 2 or more, each purple and each Moonbell left.' },
         3: { name: 'Aunt Garnet', text: 'On a ruby space: take as many rubies as the space gives points.' },
         4: { name: 'Aunt Thrift', text: 'This evening a droplet step or a full flask costs only 1 ruby.' } }
  }
};
BOOKS.O[1] = { price: [3, 22], eff: 'none', title: 'Plain filler', text: 'No power. A 1 fills one space, a 6 fills six. An orange chip is never swapped for a bigger one.' };
BOOKS.G[5] = { price: [5, 9, 16], eff: 'g5', title: 'Early start', text: 'Is a green chip among your last two? Pick one chip of your pot, not bigger than that green. It starts tomorrow in your pot.' };
BOOKS.G[6] = { price: [4, 8, 14], eff: 'g6', title: 'Dice moss', text: 'After the brew, check your last two chips. Roll the bonus die once per green chip there.' };
BOOKS.B[5] = { price: [8, 15, 19], eff: 'b5', title: 'Marrow perch', text: 'Are there at least as many orange chips in your pot as its number? Score its number in points at once.' };
BOOKS.B[6] = { price: [5, 10, 18], eff: 'b6', title: 'Pod finder', text: 'Look at the 1, 2 or 4 chips placed just before it. Take a ruby for every white 1 among them.' };
BOOKS.R[5] = { price: [6, 11, 18], eff: 'r5', title: 'Follow the biggest', text: 'It moves as far as the biggest red chip already in your pot, if that is more than its own number.' };
BOOKS.R[6] = { price: [7, 11, 17], eff: 'r6', title: 'One aside', text: 'Draw one more chip and lay it aside. You must place it today: when you like, or after you stop.' };
BOOKS.Y[5] = { price: [10, 14, 20], eff: 'y5', title: 'Borrowed legs', text: 'Draw one more chip. The yellow chip also moves that chip\'s number. The other chip goes back.' };
BOOKS.Y[6] = { price: [8, 12, 18], eff: 'y6', title: 'Ruby leap', text: 'You may pay 1 ruby. Then this chip moves 3 more spaces.' };
BOOKS.P[5] = { price: [9], eff: 'p5', title: 'Second stall', text: 'After the brew, add up the points printed under your purple chips. Shop for that many coins, apart from your normal shopping.' };
BOOKS.P[6] = { price: [16], eff: 'p6', title: 'Next in line', text: 'After the brew, each purple chip scores the number on the chip right after it.' };
BOOKS.K[5] = { price: [10], eff: 'k5', title: 'Moth for the neighbour', text: 'A black chip you get goes into the bag on your left, and your droplet moves one space. Later: a ruby for each black chip that neighbour draws. A black chip among your own last two gives you a ruby too.' };
BOOKS.K[6] = { price: [9], eff: 'k6', title: 'Moth race', text: 'After the brew, compare all pots. The black chip furthest along: droplet one space. The second furthest: a ruby. Ties all count.' };
BOOKS.T = {
  1: { price: [8], eff: 't1', title: 'Rat bell', text: 'It moves 1 space plus the spaces your rat stone gave you today. At most 4.' },
  2: { price: [10], eff: 't2', title: 'Copy bell', text: 'It copies the last coloured chip in your pot: same number, same power. No coloured chip yet? It moves 1.' }
};
// ---- box x3, the Night Distillers (switch opts.still): an essence phase after the brew, eight patients, four more Moonbell pages, 30 Moonbells
// glass[n] = what the distilling board pays at space n: rat = rat stone 1 further tomorrow, vpN = points, nN = the number the patient's rule works with
var X3 = {
  supply: { T1: 30 }, top: 10,
  patients: [
    { id: 'jitters', name: 'The Jitters', text: 'Tomorrow, first draw that many chips. White goes back. The others lie open: place one whenever you like instead of drawing.', glass: ['', 'rat', 'n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'n7', 'n8', 'n10'] },
    { id: 'tune', name: 'Stuck Tune', text: 'Right after the brew, draw that many more chips into your pot. They cannot explode it.', glass: ['', 'n1', 'n1 rat', 'n2', 'n2 rat', 'n3', 'n3 rat', 'n4', 'n4 rat', 'n5', 'n6'] },
    { id: 'root', name: 'Root Nose', text: 'You start with one more orange 1. Tomorrow, 2 essence put an orange chip you draw on the next ruby space.', start: ['O1'], glass: ['', 'rat', '', 'rat', '', 'rat', '', 'vp1', 'vp1', 'vp2', 'vp2'] },
    { id: 'kite', name: 'Kite Ears', text: 'Tomorrow, a white chip you draw may move double for 2 essence, or go back for 3. Not one that explodes your pot.', glass: ['', 'rat', '', '', '', '', '', 'vp1', 'vp1', 'vp2', 'vp2'] },
    { id: 'goose', name: 'Goose Stare', text: 'Take the prize of your glass at once. Each glass has its own.', glass: ['', 'ruby', 'O1', 'up2', 'flask', 'R1', 'ruby3', 'die2', 'drop2', 'up4', 'die4'] },
    { id: 'camel', name: 'Camel Back', text: 'Tomorrow, a chip that lands on a ruby space may pay you for 2 essence. A 1: a ruby. A 2 or black: the bonus die. A 3 or purple: a yellow 1. A 4 or Moonbell: 3 points.', glass: ['', 'rat', '', 'rat', '', 'rat', '', 'vp1', 'vp1', 'vp2', 'vp2'] },
    { id: 'thread', name: 'Lost Thread', text: 'You start with one more blue 1 and red 1. Tomorrow, put coloured chips of your pot back in the bag for their number in essence.', start: ['B1', 'R1'], glass: ['', '', '', '', '', '', '', 'vp1', 'vp1', 'vp2', 'vp2'] },
    { id: 'tooth', name: 'Long Tooth', text: 'Right after the brew, buy one more chip for the coins in your glass.', glass: ['', 'rat', 'n3', 'n4', 'n5', 'n6', 'n7', 'n8', 'n10', 'n12', 'n14'] }
  ],
  fortune: [
    { id: 'auntguest', kind: 'blue', both: 1, name: 'A Visiting Aunt', text: 'Turn up one aunt who is not in this game. Everyone may use her once today, free.' },
    { id: 'twofold', kind: 'blue', name: 'Two for One', text: 'Buy 2 chips today and you get a second copy of the cheaper one free.' },
    { id: 'redoffer', kind: 'purple', name: 'Red Offer', text: 'Either take 1 ruby, roll the bonus die once and move your rat stone 3 further, or take a red 2.' },
    { id: 'nosy', kind: 'purple', name: 'Nosy Neighbour', text: 'Choose: your left neighbour removes a white 1 from their bag for good, or takes any chip they like from the supply.' },
    { id: 'rattrade', kind: 'purple', name: 'Rat Trade', text: 'You may move your rat stone back 2, 4 or 6 to take any 1, 2 or 4 chip, not purple.' },
    { id: 'rubydraw', kind: 'purple', name: 'Ruby Draw', text: 'Everyone draws 1 chip, takes as many rubies as its number and puts it back.' },
    { id: 'rathire', kind: 'purple', name: 'Rats for Hire', text: 'You may pay 1 ruby to move your rat stone 1 further, up to 3 times.' },
    { id: 'kindreturn', kind: 'blue', name: 'Kind Return', text: 'While your pot has not exploded you may, once, put your white 3 back in the bag at any time. Your left neighbour then gets 2 rubies.' },
    { id: 'ratcoin', kind: 'blue', name: 'Rat Coppers', text: 'When shopping, you have 1 coin more for each rat tail between you and the leader.' },
    { id: 'lastdrop', kind: 'blue', name: 'The Last Drop', text: 'Today your essence rises by the number of the last chip in your pot.' },
    { id: 'bestnose', kind: 'blue', name: 'The Best Nose', text: 'Most essence tonight? Roll the bonus die, or fill your flask. Ties all may.' },
    { id: 'pennyworth', kind: 'purple', both: 1, name: 'A Penny\'s Worth', text: 'You may hand in one aunt\'s penny for any chip you like.' },
    { id: 'whiteluck', kind: 'blue', name: 'White Luck', text: 'Is the last chip white when you stop? Score its number in points.' },
    { id: 'softland', kind: 'blue', name: 'Soft Landing', text: 'If your pot explodes today, your essence rises 2 more.' },
    { id: 'bettertrade', kind: 'blue', name: 'Better Trade', text: 'After you stop, you may swap one coloured 2 or 4 in your pot for another chip of the same number.' },
    { id: 'pennyback', kind: 'blue', both: 1, name: 'Penny Back', text: 'At the end of the day you get back one penny you paid to an aunt.' },
    { id: 'givetake', kind: 'purple', name: 'Give and Get', text: 'Pay 1, 2 or 4 rubies for a chip of that number, not purple. Or take 2 rubies.' },
    { id: 'fullbasket', kind: 'purple', name: 'Full Basket', text: 'Choose: 8 more rat tails, 4 rolls of the bonus die, or 3 droplet steps.' },
    { id: 'smallgift', kind: 'purple', name: 'Small Gift', text: 'Do you have 2 or more rat tails this morning? Roll the bonus die once.' },
    { id: 'strongdrop', kind: 'purple', name: 'Strong Drop', text: 'You may move your droplet back 1 space for any 2-chip, or 2 spaces for any 4-chip.' }
  ]
};
BOOKS.T[3] = { price: [11], eff: 't3', title: 'Distiller\'s bell', text: 'It moves 1. After the brew it brings 1 more essence, on top of its colour.' };
BOOKS.T[4] = { price: [16], eff: 't4', title: 'Bouquet bell', text: 'It moves as many spaces as there are colours in your pot, itself counted, white not.' };
BOOKS.T[5] = { price: [10], eff: 't5', title: 'Take-back bell', text: 'It moves 1. Then you may put one coloured chip of your pot back in the bag. The others stay where they are.' };
BOOKS.T[6] = { price: [12], eff: 't6', title: 'Bold bell', text: 'It moves as many spaces as your white chips add up to, at least 1.' };
SET_NAMES[5] = 'Set 5'; SET_NAMES[6] = 'Set 6';

CF.DATA = {
  game: 'Cauldron Fair', rounds: 9, limit: 7, maxPlayers: 4, LAST_CHIP: 52, SPOON: 53, TRACK_LEN: 54,
  COINS: COINS, VP: VP, RUBY: RUBY, RUBY_AT: RUBY_AT,
  COLORS: COLORS, SUPPLY: SUPPLY, START_BAG: START_BAG, SHOP_COLORS: SHOP_COLORS, BOOK_ROUND: BOOK_ROUND,
  BOOKS: BOOKS, SET_NAMES: SET_NAMES, FORTUNE: FORTUNE, DIE: DIE, DIE_TEXT: DIE_TEXT, TUBES: TUBES, RACK: RACK, RACK2: RACK2, CHARS: CHARS, X2: X2, X3: X3,
  startRubies: 1, dropletCost: 2, flaskCost: 2, endCoinsPerVp: 5, endRubiesPerVp: 2, extraWhiteRound: 6,
  rubySpend: 2,
  // rat tails on the printed 50-space loop: between n and n+1 for n = 1, 4, 7 and every even n from 10 to 48
  ratTails: function (mine, leader) { var n = 0; for (var k = mine; k < leader; k++) { var m = k % 50; if (m === 1 || m === 4 || m === 7 || (m >= 10 && m % 2 === 0)) n++; } return n; }
};
if (typeof module === 'object' && module.exports) module.exports = CF.DATA;
})(typeof globalThis !== 'undefined' ? globalThis : this);
