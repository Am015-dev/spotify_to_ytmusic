// The rules book (shell/gx-rules.js). Follows rules-notes.md, data.js and engine.js. Pictures are the game's own cards, cars, gear stick and gauge.
(function () {
  var wrap = function (w, h) { return '<span class="rbk" style="--cw:' + w + 'px;--ch:calc(' + w + 'px * 1.36);display:flex;gap:6px;justify-content:center">' + h + '</span>'; };
  var rbCard = function (x) { return function () { return wrap(52, card(x)); }; };
  var rbCar = function (i) { return function () { return carPic(COLS[i].id ? i : 0, .32); }; };
  var rbGate = function (g) { return function () { return '<span style="display:block;--cw:56px;transform:scale(.72)">' + gate(g) + '</span>'; }; };
  var rbFace = function () { return face('juno', COLS[1].hex); };
  var rbSign = function (n, col) { return function () { return '<svg viewBox="-42 -100 84 105"><path d="M0 2V-40" stroke="#8a6a4a" stroke-width="7"/><circle cy="-62" r="33" fill="#fffaf0" stroke="' + (col || '#dd3f28') + '" stroke-width="10"/><text y="-46" text-anchor="middle" font-size="46" font-weight="700" fill="#2a2140">' + n + '</text></svg>'; }; };
  var rbEx = function () {
    return '<span class="rbk" style="--cw:42px;--ch:58px;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:5px;padding:14px 6px">' + card('4') + card('3') + card('2') + '<b style="font-size:26px">= 9</b><span style="width:40px">' + rbSign(7)() + '</span>' + card('H') + card('H') + '</span>';
  };
  var rows = function (list, f) { return list.map(function (k) { return f(k); }); };
  /* the boxes the reader has: those of the running race, on the title those switched on. A page, a word or a card of another box is not in the book */
  var has = function (b) { var t = document.querySelector('#title'); return ((t && t.hidden && G ? G.exp : UI.set.exp) || []).indexOf(b) >= 0; }, any = function () { return has(1) || has(2) || has(3); }, some = function () { return any() || has(4); }, on = function (b) { return function () { return has(b); }; };
  var symRows = function (from, to) { return SYMBOLS.filter(function (y) { return !y[5] || has(y[5]); }).slice(from, to).map(function (y) { return [y[1], y[2].replace(/#/g, 'n').replace('(s)', 's') + (y[3] ? ' <b>Must.</b>' : '')]; }); };

  /* the added boxes: cards and season straight from the data */
  var boxCards = function (b) { return [['table', [['Card', 'What it does']].concat(GARAGE.filter(function (g) { return g[3] === b; }).map(function (g) { var u = UPG['g' + g[0]]; return [u.sn + ' ' + (valOf('u:' + u.id)), u.txt]; }), SPONSOR.filter(function (q) { return q[4] === b; }).map(function (q) { return [q[1], UPG[q[0]].txt]; }))], ['note', 'Two of each garage card, seven of the sponsor card.']]; };
  var boxSeason = function (b) { return [['table', [['Circuit', 'Event']].concat(EVENTS.filter(function (e) { return e.exp === b; }).map(function (e) { return [TRACKDEFS[e.track].name, '<b>' + e.name + '.</b> ' + e.txt]; }))]]; };

  var PAGES = function () { return [
    { id: 'win', title: 'How you win', blocks: [
      ['line', '<b>First over the line after all laps wins.</b>'],
      ['row', rbCar(0), 'Your car', 'You drive the red one.'],
      ['row', rbFace, 'The rivals', 'Up to 5 of them, one more with each added box: easy, normal or hard.'],
      ['line', 'After the line corner limits no longer count. Everybody ends the round, and the one furthest past the line is ahead.'],
      ['line', 'The others drive on until all are in.'],
      ['note', 'A [[season|season]] is won on points.']], size: [96, 66] },
    { id: 'turn', title: 'Your turn in steps', blocks: [
      ['step', '[[gear|Gear and cards]]: everybody chooses at once, face down.'],
      ['step', '[[drive|Reveal and drive]]: your cards are your speed.'],
      ['step', '[[react|React]]: cool down, boost.'],
      ['step', '[[slip|Slipstream]] past a car.'],
      ['step', '[[corner|Corners]]: pay heat if too fast.'],
      ['step', '[[draw|Throw away and draw]].']] },
    { id: 'gear', title: 'Gear and cards', blocks: [
      ['row', rbGate(3), 'Gear 3', 'You play as many cards as your gear: here 3. Any card but Heat.'],
      ['row', rbGate(2), 'One gear up or down', 'Free.'],
      ['row', rbCard('H'), 'Two gears', 'Cost 1 heat. Never three.'],
      ['line', 'You start in gear 1 with 7 cards in hand.']], size: [88, 100] },
    { id: 'drive', title: 'Reveal and drive', blocks: [
      ['line', 'Cars drive one after another, the front car first. The sum of your cards is your <b>speed</b>: your car drives that many spaces at once.'],
      ['row', rbCar(1), 'Two cars fit on a space', 'Side by side, the car on the inside is ahead.'],
      ['row', rbCar(2), 'A full space', 'Stop on the first free one behind it. Cars never stop you from passing.'],
      ['note', 'Stress flips the deck until a speed card 1 to 4 shows.']], size: [96, 66] },
    { id: 'react', title: 'React', blocks: [
      ['line', 'Do what you like, in any order.'],
      ['row', rbGate(1), 'Cool', 'Gear 1: up to 3 Heat cards from your hand back in the engine. Gear 2: 1.'],
      ['row', rbCard('H'), 'Boost', 'Once a turn: pay 1 heat, turn over cards until a speed card shows, drive that far. It counts as speed.'],
      ['row', rbCar(3), 'Last car', 'Drive 1 further (counts as speed) and cool 1 more. With 5 or more cars: the last two.']], size: [72, 90] },
    { id: 'slip', title: 'Slipstream', blocks: [
      ['row', rbCar(0), 'Beside a car, or right behind it?', 'Drive 2 further if you like.'],
      ['line', 'Once a turn, after your move.'],
      ['line', 'It does <b>not</b> raise your speed, so corners ignore it.'],
      ['line', 'It never carries you over the finish line, and there is none after it.'],
      ['note', 'If that space is full, you stop on the first free one behind.']], size: [96, 66] },
    { id: 'corner', title: 'Corners', blocks: [
      ['row', rbSign(7), 'The corner limit', 'The number on the sign.'],
      ['row', rbCard('H'), 'Too fast', 'Pay 1 heat for each point of speed over the limit, for every corner line you crossed.'],
      ['line', 'Paid heat goes to your discard, so it comes back to your hand.'],
      ['note', 'Not enough heat? You [[special|spin]].']], size: [64, 80] },
    { id: 'example', title: 'One corner, counted', blocks: [
      ['example', rbEx, 'Gear 3: you play 4, 3 and 2. A corner with limit 7 lies ahead.'],
      ['step', 'Your speed is 4 + 3 + 2 = <b>9</b>.'],
      ['step', 'You cross the corner line.'],
      ['step', '9 is 2 over the limit of 7.'],
      ['step', 'You pay <b>2 heat</b> from the engine to your discard.'],
      ['note', 'With only 1 heat left you would spin.']] },
    { id: 'draw', title: 'Throw away and draw', blocks: [
      ['row', rbCard('2'), 'Throw away', 'Cards you do not want, but never Heat or Stress.'],
      ['row', rbCard('back'), 'Draw', 'Your played cards go to the discard. Draw back to 7.'],
      ['line', 'Draw pile empty? Your discard is shuffled at once.']], size: [64, 80] },
    { id: 'cards', title: 'Speed cards', blocks: [
      ['example', function () { return wrap(64, card('1') + card('2') + card('3') + card('4')); }, 'Three of each: 1, 2, 3 and 4.'],
      ['row', rbCard('u:zero'), 'Brake, 0', 'One in your deck. A safe card for corners.'],
      ['row', rbCard('u:five'), 'Burst, 5', 'One in your deck. A big burst.'],
      ['note', 'Cards 0 and 5 can be switched off in <b>Change race</b>.']], size: [64, 80] },
    { id: 'heat', title: 'Heat and Stress', blocks: [
      ['row', rbCard('H'), 'Heat', 'Six in the engine, one in your deck. It cannot be played. Cool it in gear 1 or 2.'],
      ['row', rbCard('X'), 'Stress', 'Three in your deck. When you play it, turn over cards until a speed card 1 to 4 shows. That one counts.'],
      ['note', 'There are 37 Stress cards in all. When they are out, a spin gives none.']], size: [64, 80] },
    { id: 'special', title: 'Special cases', blocks: [
      ['heading', 'Spin'],
      ['line', 'Not enough heat for a corner: pay all you have, stop before the corner, go to gear 1. Take 1 Stress card, or 2 in gear 3 or 4.'],
      ['heading', 'Too few cards'],
      ['line', 'Not enough cards for your gear: you do not move, and go to gear 1.'],
      ['heading', 'Same round finish'],
      ['line', 'The car furthest past the line wins, then the one on the inside.']] },
    { id: 'setup', title: 'Setting up', blocks: [
      ['row', rbCard('back'), 'Your deck', 'Twelve speed cards, a 0, a 5, one Heat and three Stress.'],
      ['row', rbCard('H'), 'Your engine', 'Six Heat cards.'],
      ['row', rbCar(4), 'The grid', 'Behind the line, places by lot, filled from the front.'],
      ['line', 'Gear 1, 7 cards. Choose circuit, laps and rivals under <b>Change race</b>.']], size: [72, 80] },
    { id: 'circuits', title: 'Circuits', blocks: [
      ['table', [['Circuit', 'Spaces', 'Laps']].concat(['canyon', 'moor', 'riviera', 'lagoon'].map(function (k) { var d = TRACKDEFS[k]; return [d.name, '' + d.N, '' + d.laps]; }))],
      ['line', '<b>Short practice</b> (ours, not the real length), one lap each:'],
      ['table', [['Circuit', 'Spaces']].concat(['sunline', 'hairpin', 'harbour'].map(function (k) { var d = TRACKDEFS[k]; return [d.name, '' + d.N]; }))]] },
    { id: 'full', title: 'The full race', blocks: [
      ['line', 'Everything before this page, and:'],
      ['row', rbCard('u:g1'), '[[garage|Garage]]', 'Better cards for your deck.'],
      ['row', rbCard('u:g11'), '[[words|Card words]]', 'What their symbols do.'],
      ['row', rbSign(5), '[[weather|Weather]] and [[signs|road signs]]', 'Change the track.'],
      ['row', rbFace, '[[auto|Automated rivals]] and [[season|seasons]]', 'More to race against.']], size: [64, 80] },
    { id: 'garage', title: 'Garage', blocks: [
      ['line', 'Three rounds before the race. Each time one card per driver and 3 more lie open.'],
      ['line', 'The back of the grid picks first, then the front, then the back.'],
      ['example', function () { return wrap(64, card('u:g1') + card('u:g8') + card('u:g11') + card('u:g34')); }, 'Your 3 cards go into your deck.'],
      ['line', 'The 0, 5 and Heat start cards stay out. There are 34 regular and 62 advanced cards' + (any() ? ', and 12 more in each [[boxes|added box]].' : '.')],
      ['note', 'A card you cannot pay for is thrown away. You flip one from the deck instead.']] },
    { id: 'words', title: 'Card words: must', blocks: [
      ['table', [['Word', 'What it does']].concat(symRows(0, 5))],
      ['note', 'These must be done.']] },
    { id: 'words2', title: 'Card words: may', blocks: [
      ['table', [['Word', 'What it does']].concat(symRows(5, 9))]] },
    { id: 'words3', title: 'Card words: more', blocks: [
      ['table', [['Word', 'What it does']].concat(symRows(9, 15))]] },
    { id: 'weather', title: 'Weather', blocks: [
      ['line', 'One for the whole race.'],
      ['table', [['Weather', 'At the start']].concat(Object.keys(WEATHERS).map(function (k) { return [WEATHERS[k].name, WEATHERS[k].txt]; }))],
      ['note', 'It also counts in [[zones|Weather Zones]].']] },
    { id: 'zones', title: 'Weather Zones', blocks: [
      ['table', [['Weather', 'In a Weather Zone']].concat(Object.keys(WEATHERS).map(function (k) { return [WEATHERS[k].name, Object.keys(WEATHERS[k].zone).map(function (z) { return ZONETXT[z]; }).join(' ')]; }))]] },
    { id: 'signs', title: 'Road signs', blocks: [
      ['line', 'One for every corner.'],
      ['table', [['Sign', 'What it does']].concat(Object.keys(ROADS).map(function (k) { return [ROADS[k].name, ROADS[k].txt]; }))],
      ['note', 'Tap a sign on the track to read it.']] },
    { id: 'auto', title: 'Automated rivals', blocks: [
      ['row', rbCar(5), 'One card a round', 'It moves them all. Each colour has a corner number (0 to 3) and a top speed.'],
      ['line', 'Past the yellow line: the corner limit plus the number.'],
      ['line', 'Before the line: top speed, or up to the numbered space before the corner.'],
      ['line', 'They never cross two corners at once, never pay heat and never slipstream' + (has(4) ? '. With the box [[rivals|Rivals]] some of that changes.' : '.')]], size: [96, 66] },
    { id: 'season', title: 'Season', blocks: [
      ['line', '3 or 4 races, each with an event.'],
      ['line', 'One new garage card before each race; the last on the grid may swap one.'],
      ['line', 'The grid follows the points.'],
      ['table', [['Place', '1st', '2nd', '3rd', '4th', '5th', '6th'], ['Points'].concat(CHAMP_PTS.map(String))]],
      ['line', 'Level on points: the better place in the last race.'],
      ['note', 'See [[sponsor|sponsor cards]].']] },
    { id: 'sponsor', title: 'Sponsor cards', blocks: [
      ['row', rbCard('u:s1'), 'Sponsor card', 'It works once.'],
      ['line', 'You get some at the start of a race.'],
      ['line', 'You get one at the press corner: cross it by slipstream, or 2 or more above its limit, without a spin.'],
      ['line', 'Unused ones stay for the next race.']], size: [64, 80] },
    { id: 'expert', title: 'For experts', blocks: [
      ['heading', 'Tournament'],
      ['line', 'Nobody sees a gear before its car turns the cards over. Two gears are paid then.'],
      ['heading', 'Less heat'],
      ['line', 'Start with 1 or 2 heat less than the others.'],
      ['note', 'Both are in <b>Change race</b>.']] },
    { id: 'boxes', on: some, title: 'The added boxes', blocks: [
      ['line', 'Switch each on or off in <b>Change race</b>. They all work together.'],
      ['line', (any() ? 'A box with circuits brings 2 of them, a car, 12 garage cards, 7 sponsor cards and a season. ' : '') + (has(4) ? 'Rivals brings 36 rival cards, 36 trick cards and 21 sponsor cards.' : '')],
      ['row', rbSign(4, '#2f7be0'), 'Blue signs', 'Two corner lines close together. Pay for each. They share one road sign; the press stands at the second.'],
      ['row', rbCar(5), 'Arrows by the road', 'An automated rival that starts there may cross one more corner for each arrow.'],
      ['note', [[1, 'rain|Rain'], [2, 'tunnels|Tunnels'], [3, 'gravel|Gravel'], [4, 'rivals|Rivals']].filter(function (q) { return has(q[0]); }).map(function (q) { return '[[' + q[1] + ']]'; }).join(', ') + '.']], size: [72, 80] },
    { id: 'rain', on: on(1), title: 'Box: Rain', blocks: [
      ['row', rbGate(2), 'Water', 'Your turn starts on it: one gear down costs 1 heat, two cost 2. Driving through is free.'],
      ['row', rbCard('u:s6'), 'Deep cool', 'Heat goes from your discard straight into the engine. It works where cooling does not.'],
      ['line', 'Storm Bridge gives 7 heat, Cactus Bend 2 stress.'],
      ['note', '[[rainc|Its cards]], [[rains|its season]].']], size: [88, 100] },
    { id: 'rainc', on: on(1), title: 'Rain: the cards', blocks: boxCards(1) },
    { id: 'rains', on: on(1), title: 'Rain: season 4', blocks: boxSeason(1) },
    { id: 'tunnels', on: on(2), title: 'Box: Tunnels', blocks: [
      ['row', rbCard('2'), 'Tunnel', 'Inside, no card goes from your hand to the discard. Cooling and scrap still work.'],
      ['row', rbCard('u:s7'), 'Draft', 'Drive on over empty spaces to right behind a car. It is no speed and no slipstream.'],
      ['line', 'A draft may cross the finish line. Two draft cards: one by one, or added up.'],
      ['note', '[[tunnelsc|Its cards]], [[tunnelss|its season]].']], size: [64, 80] },
    { id: 'tunnelsc', on: on(2), title: 'Tunnels: the cards', blocks: boxCards(2) },
    { id: 'tunnelss', on: on(2), title: 'Tunnels: season 5', blocks: boxSeason(2) },
    { id: 'gravel', on: on(3), title: 'Box: Gravel', blocks: [
      ['row', rbCar(0), 'Gravel', 'Your turn ends on it: pay 1 heat. No heat, no harm. Often only the outside lane has it.'],
      ['row', rbCard('u:s8'), 'Slipstream again', 'Your slipstream ended beside or right behind a car: do it once more.'],
      ['line', 'Every slipstream bonus counts again.'],
      ['line', 'Ochre Valley gives 7 heat, Ironwood Ring 5.'],
      ['note', '[[gravelc|Its cards]], [[gravels|its season]].']], size: [72, 80] },
    { id: 'gravelc', on: on(3), title: 'Gravel: the cards', blocks: boxCards(3) },
    { id: 'gravels', on: on(3), title: 'Gravel: season 6', blocks: boxSeason(3) },
    { id: 'rivals', on: on(4), title: 'Box: Rivals', blocks: [
      ['row', rbCar(9), 'Up to 12 cars', 'Choose <b>Automated</b> rivals under Full race or Season. The cards of this box take the place of the old ones.'],
      ['line', 'An automated rival at the back drives 1 further. With 5 or more cars: the last two.'],
      ['table', [['Level', 'Cards', 'Stars'], ['1', 'one pack', 'do nothing'], ['2', 'green', '2 of 12 colours'], ['3', 'green and yellow', '2 or 4'], ['4', 'yellow', '4'], ['5', 'yellow and red', '4 or 6'], ['6', 'red', '6']]],
      ['line', '<b>Rivals drive:</b> Hard is the card as printed. Normal and Easy are ours: top speed 4 or 6 lower, corner number 1 lower.'],
      ['note', '[[tricks|Tricks]], [[arch|arch-rivals]], [[rivalss|its sponsor cards]].']], size: [96, 66] },
    { id: 'tricks', on: on(4), title: 'Rivals: tricks', blocks: [
      ['line', 'From level 2 a trick card lies open each round. Every rival with a star on its colour uses the trick on the left.'],
      ['line', 'It cannot use it? Then it drives 1 further.'],
      ['table', [['Trick', 'What it does']].concat(Object.keys(ABILITIES).map(function (k) { return ABILITIES[k]; }))],
      ['line', 'Several at once: in the order that brings it furthest, the slipstream last.']] },
    { id: 'arch', on: on(4), title: 'Rivals: arch-rivals', blocks: [
      ['line', 'Two automated rivals who use the trick on the right side of the card every round, star or not. The same trick twice counts once.'],
      ['row', rbCar(1), 'One race', 'The two in front on the grid.'],
      ['row', rbCar(4), 'Season', 'None in the first race. Then the two with the most points.'],
      ['note', 'Switch them on where you choose the level.']], size: [96, 66] },
    { id: 'rivalss', on: on(4), title: 'Rivals: sponsor cards', blocks: [
      ['table', [['Card', 'What it does']].concat(SPONSOR.filter(function (q) { return q[4] === 4; }).map(function (q) { return [q[1], UPG[q[0]].txt]; }))],
      ['line', 'Seven of each. They join the sponsor cards of every season driven with this box.'],
      ['note', 'The numbers of the rival cards and all rules are the published ones. Half of the rows and most pairs on the trick cards are ours: their list is not public.']] },
    { id: 'about', title: 'About this version', blocks: [
      ['line', 'All names, drawings and words are ours. So are the three short circuits.'],
      ['line', 'The four full circuits, garage cards, weather, road signs, rival cards and events follow the published numbers.'],
      ['line', 'Left out: a new hand for 1 heat before the race.'],
      ['note', 'New to racing? <b>First game</b> on the title teaches it as you drive. <b>Practise one rule</b> is in the Menu.']] }]; };

  GXR.init({ key: 'redline-rally', title: 'Rules', pages: PAGES,
    colors: { paper: '#fff6e2', ink: '#2a2140', soft: '#5a4a66', line: '#e3cda2', head: '#2a2140', headInk: '#fff6e2', go: '#b8260f', goInk: '#fffaf0', tile: '#f3e3bd' } });
})();
