// ===== The rules book (shell/gx-rules.js). Content follows ../../rules-notes.md; at most 90 words a page. Pictures are the game's own. =====
(function () {
  var rbWrap = function (rbHtml) { return '<span style="display:grid;place-items:center;font-size:34px;line-height:1">' + rbHtml + '</span>'; };
  var rbCube = function (r, n) { return function () { return rbWrap(A.cube(r, n)); }; };
  var rbTag = function (t) { return function () { return rbWrap(A.tag(t)); }; };
  var rbHex = function (t) { return function () { return rbWrap(A.hx(t)); }; };
  var rbSign = function (k, c) { return function () { return rbWrap('<i class="gb ' + (c || 'cd') + '">' + A.gl(k) + '</i>'); }; };
  var rbTile = function (t) { return function () { return '<svg viewBox="-11 -12 22 24">' + A.tile(t) + '</svg>'; }; };
  var rbBoard = function () { return '<svg viewBox="-14 -14 48 46" style="max-height:200px;margin:0 auto">' + [['city', 0, 0], ['greenery', 19.05, 0], ['greenery', 9.53, 16.5]].map(function (x) { return '<g transform="translate(' + x[1] + ' ' + x[2] + ')">' + A.tile(x[0]) + '<circle cy="-5" r="2.6" fill="#e2562f" stroke="#fff" stroke-width=".7"/></g>'; }).join('') + '</svg>'; };
  var rbCard = function () { return '<div style="display:flex;justify-content:center;padding:10px;--cw:190px;font-size:13px">' + A.face(OH.CARDS.p002, { flat: 1 }) + '</div>'; };
  var rbBox = function () { return rbWrap('<span class="pb">' + A.cube('mc', 2) + '</span>'); };
  var rbRed = function () { return rbWrap('<span class="pb red" style="font-size:24px">-' + A.cube('steel') + '</span>'); };
  var rbPages = [
    { id: 'win', title: 'How you win', blocks: [
      ['line', 'Give the planet warmth, air and seas. Most points wins.'],
      ['row', rbSign('temp', 'temp'), '8° warm', 'Temperature starts at -30°.'],
      ['row', rbSign('oxy', 'oxy'), '14 % oxygen', 'It starts at 0.'],
      ['row', rbHex('ocean'), '9 oceans', 'It starts with none.'],
      ['line', 'The generation in which all three are reached is the last. Then the [[points|points]] count.']] },
    { id: 'gen', title: 'A generation in steps', blocks: [
      ['step', '<b>New cards.</b> Look at four, buy any for 3 credits each.'],
      ['step', '<b>[[actions|Actions]].</b> In turn everybody takes 1 or 2 actions. If you pass, you are out until the harvest.'],
      ['step', '<b>[[harvest|Harvest]].</b> Production pays out.'],
      ['note', 'With drafting you take one of four and pass the rest on, one way round, next time the other. The first player moves on each generation.']] },
    { id: 'actions', title: 'Your actions', blocks: [
      ['row', rbSign('card'), 'Play a card', 'Pay for it. See [[pay|paying]].'],
      ['row', rbSign('cycle'), 'Use a card action', 'Each once a generation.'],
      ['row', rbCube('mc'), 'Buy a [[projects|project]]', 'Always for sale.'],
      ['row', rbHex('greenery'), 'Greenery', '8 plants become a greenery.'],
      ['row', rbCube('heat'), 'Heat', '8 heat raise the temperature a step.'],
      ['row', rbSign('claim'), '[[goals|Goal]] or [[prizes|prize]]', 'Claim or fund one.'],
      ['note', 'Two companies have a first action: it comes before anything else.']] },
    { id: 'harvest', title: 'The harvest', blocks: [
      ['row', rbCube('energy'), 'Energy', 'What you did not use turns into heat.'],
      ['row', rbCube('mc'), 'Credits', 'You get your rating plus your credit production.'],
      ['row', rbCube('plant'), 'Everything else', 'You get as many cubes as your production of each kind.'],
      ['row', rbBox, 'A brown box', 'It means production: it pays at every harvest. A cube outside a box is once, now.']] },
    { id: 'pay', title: 'Paying for cards', blocks: [
      ['example', rbCard, 'The number at the top left is the price. The small round pictures at the top right are its [[tags|tags]].'],
      ['row', rbCube('steel'), 'Steel', 'Worth 2 credits for building cards.'],
      ['row', rbCube('ti'), 'Titanium', 'Worth 3 credits for space cards.'],
      ['line', 'You choose the mix with - and +. No change is given. Heat pays only if a card says so.']] },
    { id: 'projects', title: 'Projects', blocks: [
      ['table', [['Project', 'Price', 'You get'], ['Power', '11', '1 energy production'], ['Comet', '14', '1 temperature step'], ['Ocean', '18', 'an ocean'], ['Greenery', '23', 'a greenery'], ['City', '25', 'a city and 1 credit production'], ['Sell cards', 'free', '1 credit per card']]],
      ['note', 'Comet and ocean are not offered when their track is full.']] },
    { id: 'planet', title: 'Raising the planet', blocks: [
      ['row', rbSign('tr', 'tr'), 'Rating', 'Each temperature step, oxygen step and ocean gives you 1 rating. Rating is points and income.'],
      ['row', rbSign('temp', 'temp'), 'At -24° and -20°', '1 heat production.'],
      ['row', rbSign('temp', 'temp'), 'At 0°', 'An ocean.'],
      ['row', rbSign('oxy', 'oxy'), 'At 8 % oxygen', 'A temperature step.']] },
    { id: 'tiles', title: 'Tiles on the map', blocks: [
      ['row', rbTile('greenery'), 'Greenery', 'Goes next to a tile of yours if it can. It raises oxygen.'],
      ['row', rbTile('city'), 'City', 'Never touches another city.'],
      ['row', rbTile('ocean'), 'Ocean', 'Only on sea spaces, unless a card says otherwise. A tile placed beside oceans gives 2 credits per ocean.'],
      ['row', rbHex('special'), 'Special tile', 'A card says where it goes.'],
      ['note', 'A space may show steel, titanium, plants or cards. You take them.']] },
    { id: 'goals', title: 'Goals', blocks: [
      ['line', 'The first to pay 8 credits takes a goal: 5 points. Only three of the five can be taken.'],
      ['row', rbSign('tr', 'tr'), 'High Standing', 'A rating of 35.'],
      ['row', rbHex('city'), 'City Founder', '3 cities of yours.'],
      ['row', rbHex('greenery'), 'Green Hand', '3 greeneries of yours.'],
      ['row', rbTag('building'), 'Mason', '8 building tags in play.'],
      ['row', rbSign('card'), 'Forward Thinker', '16 cards in your hand.']] },
    { id: 'prizes', title: 'Prizes', blocks: [
      ['line', 'Three of five can be funded, for 8, 14, then 20 credits. They are judged at the end.'],
      ['row', rbHex('special'), 'Landholder', 'Most tiles.'],
      ['row', rbCube('mc'), 'Treasurer', 'Highest credit production.'],
      ['row', rbTag('science'), 'Scholar', 'Most science tags.'],
      ['row', rbCube('heat'), 'Stoker', 'Most heat.'],
      ['row', rbCube('steel'), 'Quarry Master', 'Most steel and titanium.'],
      ['note', 'Leader 5 points; with three or more players, second 2. Ties count in full; a shared first leaves no second.']] },
    { id: 'points', title: 'How points are made', blocks: [
      ['table', [['From', 'Points'], ['Rating', '1 per step'], ['Goals', '5 each'], ['Prizes', '5 to the leader, 2 to second'], ['Greenery', '1 each'], ['Cities', '1 per greenery beside a city'], ['Cards', 'as printed']]],
      ['line', 'A city counts every greenery beside it, whoever owns it. Equal points: most credits wins. Equal in both: a shared win.']] },
    { id: 'example', title: 'Counting a corner', blocks: [
      ['example', rbBoard, 'Your city touches two of your greeneries.'],
      ['step', 'The two greeneries: 1 + 1 = <b>2 points</b>.'],
      ['step', 'The city, beside two greeneries: <b>2 points</b>.'],
      ['step', 'This corner is worth <b>4 points</b>.'],
      ['line', 'Each greenery also raised the oxygen, so you gained 1 rating for each.']] },
    { id: 'setup', title: 'Setting up', blocks: [
      ['line', '1 to 5 players. You choose 1 of 2 companies and get 10 cards to buy at 3 each.'],
      ['row', rbCube('mc'), 'Your company', 'It gives your first credits and one power. Only company cards may give production.'],
      ['row', rbSign('card'), 'Beginner company', '42 credits and 10 free cards.'],
      ['row', rbSign('card'), 'Simple start', 'Chosen before the game: 137 cards and 10 companies, and everybody begins with 1 production of each kind.'],
      ['note', 'First game is staged in 4 stages. Play is the full game.']] },
    { id: 'alone', title: 'Playing alone', blocks: [
      ['row', rbSign('tr', 'tr'), 'Rating 14', 'You start lower.'],
      ['row', rbHex('city'), 'Two neutral towns', 'Each with a greenery beside it. The prices of four cards pick their places.'],
      ['row', rbSign('temp', 'temp'), '14 generations', 'Finish the planet in time, or lose.'],
      ['note', 'No goals and no prizes. Losses may hit a neutral company. A greenery after the last harvest does not raise oxygen.']] },
    { id: 'special', title: 'Special cases', blocks: [
      ['heading', 'Lose production'], ['line', 'Whoever plays the card chooses who loses it, maybe themself. If nobody can lose it, the card cannot be played.'],
      ['heading', 'Take cubes'], ['line', 'Up to the number on the card, from one player. You may also leave it.'],
      ['heading', 'No room'], ['line', 'A card that cannot place its tile cannot be played.'],
      ['heading', 'Last greenery'], ['line', 'After the last harvest everybody may turn plants into greenery once more.']] },
    { id: 'symbols', title: 'Symbols', blocks: [
      ['row', rbRed, 'Red frame', 'One player you choose loses it, you too if you like.'],
      ['row', function () { return rbWrap('<b class="ar">➜</b>'); }, 'Arrow', 'An action: pay the left side, get the right side. A cube in brackets may help to pay.'],
      ['row', function () { return rbWrap('<b class="q" style="color:#2a1a22">*</b>'); }, 'Star', 'Read the sentence: it goes on another card, or the tile has its own place.'],
      ['row', function () { return rbWrap('<span class="anyt">' + A.hx('city') + '</span>'); }, 'Blue ring', 'It counts whoever does it, or has it.']] },
    { id: 'symbols2', title: 'More symbols', blocks: [
      ['row', rbSign('card'), 'Card', 'Draw or keep cards.'],
      ['row', rbSign('look'), 'Look', 'Look at new cards.'],
      ['row', rbSign('cycle'), 'Cycle', 'Drop one to draw one.'],
      ['row', rbSign('claim'), 'Claim', 'Mark a land space; only you may build there.'],
      ['row', rbSign('protect'), 'Protect', 'Safe from others.']] },
    { id: 'tags', title: 'Tags', size: [48, 48], blocks: [
      ['line', 'Tags are the small round pictures on a card. Some cards, goals and prizes count them.']].concat(Object.keys(OHART.TAG).map(function (t) { return ['row', rbTag(t), OHART.TAG[t][1], '']; })) },
    { id: 'about', title: 'About this version', blocks: [
      ['line', 'The rules, prices and card functions follow the published base game. Names, words and pictures of cards, companies and places are our own.'],
      ['line', 'Every extra box has its own switch in a new game. A change counts from the next game.'],
      ['note', 'Letters: Righteous (Astigmatic) and Space Grotesk (Florian Karsten), SIL Open Font License.']] }];
  rbPages.splice(rbPages.length - 1, 0, ...boxPages());   // a page for each extra box, before the last one
  // what a box changes on a base page: one line there, with a link. A box that is not in play has no page and no line
  var rbMore = {
    win: [['x3', '[[box-x3|Zohra]], the sister planet, does not end the game.'], ['c', 'On the Wide Plain the planet needs 14 degrees, 18 % oxygen and 11 oceans.']],
    gen: [['x3', 'After the harvest the government raises one track: [[box-x3|the sister planet]].'], ['x5', 'After the harvest the ships come home: [[box-x5|moon outposts]].'], ['x6', 'Last comes [[box-x6|the council]]: rating, news and a new ruling party.']],
    actions: [['x5', 'Trade with an [[box-x5|outpost]]: 9 credits, 3 energy or 3 titanium.'], ['x6', 'Send a delegate to [[box-x6|the council]].']],
    projects: [['x3', '[[box-x3|Zohra]]: 15 credits for a step.'], ['x5', 'Settle an [[box-x5|outpost]]: 17 credits.']],
    goals: [['x10', 'Those are the goals of the first map. With [[box-x10|the goals box]] five others are drawn.'], ['map', 'Another map brings its own five goals.'], ['x6', 'With [[box-x6|the council]] High Standing needs 26.']],
    prizes: [['x10', 'With [[box-x10|the prizes box]] five others are drawn.'], ['map', 'Another map brings its own five prizes.']],
    points: [['x6', 'Each party you lead and the chairman: 1 point ([[box-x6|the council]]).']],
    setup: [['x4', 'You also choose two of four [[box-x4|head starts]].']],
    alone: [['x4', 'With [[box-x4|head starts]]: 12 generations.'], ['x3', 'Zohra must be full too.'], ['x5', 'With [[box-x5|outposts]] you start with 2 credit production less.'], ['x11', 'Or play against [[box-x11|the lone rival]].']] };
  var rbBook = function () {
    var m = boxMix(); if (m.x2 || m.x8 || m.x9) m.map = 1; if (m.x8 === 'c') m.c = 1;
    var none = { Zohra: !m.x3, 'Wild (any)': !(m.x4 || m.x6 || m.x7) };   // tags that no card in play has
    if (m.x7) m.x4 = m.x4 || true;
    // {x5|words} are there only with that box ({!x5|..}: only without it; x3+x5: both); a line that is empty then is left out
    var on = function (k) { return k.split('+').every(function (y) { return m[y] && !(y === 'x4' && m[y] === 'cards'); }); }, fit = function (t) { for (var i = 0; i < 2; i++) t = t.replace(/\{(!?)([\w+]+)\|([^{}]*)\}/g, function (a, no, k, w) { return on(k) !== !!no ? w : ''; }); return t.trim(); };
    return rbPages.filter(function (p) { return !p.box || m[p.box]; }).map(function (p) { return p.box ? Object.assign({}, p, { blocks: p.blocks.map(function (b) { return b[0] === 'line' ? ['line', fit(b[1])] : b; }).filter(function (b) { return b[1]; }) }) : p; }).filter(function (p) { return p.blocks.length; }).map(function (p) { if (p.id === 'tags') return Object.assign({}, p, { blocks: p.blocks.filter(function (b) { return !none[b[2]]; }) }); var l = (rbMore[p.id] || []).filter(function (x) { return m[x[0]]; }); return l.length ? Object.assign({}, p, { blocks: p.blocks.concat(l.map(function (x) { return ['line', x[1]]; })) }) : p; });
  };
  GXR.init({ key: 'ochre-horizon', title: 'Rules and symbols', pages: rbBook, opens: '[data-do="rules"]',
    colors: { paper: '#fbf1d8', ink: '#2a1a22', soft: '#5a3f45', line: '#d8bd8a', head: '#5a3324', headInk: '#fbe9c4', go: '#a8431f', goInk: '#fff', tile: '#e8cf9c' } });
})();
