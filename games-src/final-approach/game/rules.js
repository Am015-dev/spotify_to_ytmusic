// ===== The rules book (shell/gx-rules.js). Content follows ../rules-notes.md and the engine; at most 90 words a page. =====
(function () {
  const FD = FA.DATA;
  // ---- pictures: the game's own help-card drawings (HP, ui10.js) ----
  const hp = (k, a, b) => () => HP[k](a, b);
  const strip = (w, inner) => `<svg viewBox="0 0 ${w} 64">${inner}</svg>`;
  const put = (svg, x) => svg.replace('<svg ', `<svg x="${x}" y="0" width="64" height="64" `);
  const line = list => () => strip(list.length * 68 - 4, list.map((s, i) => put(HP[s[0]](s[1], s[2]), i * 68)).join(''));
  // a worked example's dice, not blown up to the full page
  const small = list => () => strip(330, list.map((x, i) => put(HP[x[0]](x[1], x[2]), i * 72)).join(''));
  const rowOf = s => {
    const t = FD.tracks[s.trk], x = [t.size + ' spaces', t.sp.reduce((a, v) => a + v[0], 0) + ' planes'].concat(flightMods(s).map(m => FD.mods[m].name), t.sp.some(v => v[1]) ? [FD.mods.traffic.name] : [], t.sp.some(v => v[2]) ? [FD.mods.turns.name] : [], s.ab ? [s.ab + (s.ab > 1 ? ' cards' : ' card')] : [], s.start ? ['starts at ' + s.start + ' feet'] : [], s.add ? ['one more plane on ' + s.add.join(' and ')] : []);
    return [FD.airports[s.ap].name + ': ' + s.title, x.join(', ')];
  };
  const rowsOf = (from, to) => FD.scenarios.filter(s => !s.lad && s.col === from).slice(to[0], to[1]).map(rowOf);
  const boxRows = (id, from, to) => FA.BOXES.find(b => b.id === id).scenarios.slice(from, to).map(rowOf);
  // a page of a box is there while its switch is on, and while a flight of it is in the air
  const box = id => () => boxOn(id) || !!(G && (FA.scen(G.sid) || {}).box === id);
  const boxFlights = (id, n, title, from, to) => ({ id: id + 'f' + n, title, on: box(id), blocks: [['table', [['Flight', 'What it has']].concat(boxRows(id, from, to))]] });
  const flights = (id, title, col, from, to) => ({ id, title, blocks: [['table', [['Flight', 'What it has']].concat(rowsOf(col, [from, to]))]] });
  const WIDE = [132, 64];
  const glideHead = [
    ['row', hp('stop'), FD.mods.glide.name, 'Nobody uses the engines. Each of you rolls 4 dice and places 3. After every round the plane glides 1 space: tabs and planes count as always.'],
    ['line', 'You land without a speed, but all four icy columns must be done.'],
    ['row', hp('gauge'), FD.mods.head.name, 'The wind dial starts at −3 and lowers your speed. The tilt turns it as usual.']];
  const PAGES = () => [
    { id: 'win', title: 'How you win', blocks: [
      ['line', 'You and your crewmate land a plane <b>together</b>. You win or lose as one crew.'],
      ['row', hp('alt'), 'Seven rounds', 'One altitude row each round, from 6000 feet down to 0.'],
      ['row', hp('air'), 'The airport', 'Be on the airport when the last round starts.'],
      ['row', hp('plane'), 'Clear sky', 'No plane left on the approach.'],
      ['row', hp('gear'), 'Gear and flaps', 'All their lights green, and the wings level.'],
      ['row', hp('brake', 4), 'Brakes', 'Your [[last|landing speed]] is no more than them.']] },
    { id: 'round', title: 'A round in steps', blocks: [
      ['step', 'The new altitude row may bring a reroll token. Planes may [[traffic|appear]].'],
      ['step', '<b>Talk</b> about plans, never dice numbers. Then roll your 4 dice.'],
      ['step', '<b>Silence.</b> Take turns, one die each. The row says who starts.'],
      ['step', 'Both axis and both engine spaces need a die, or you lose.'],
      ['step', 'The plane sinks one row and the dice come back.'],
      ['row', hp('mute'), 'Silence', 'Lasts until the round ends.']] },
    { id: 'turn', title: 'Your turn', blocks: [
      ['step', 'A banner says whose turn it is.'],
      ['step', 'Tap one of your dice. Legal spaces glow.'],
      ['step', 'Tap a glowing space. A chip says what changed.'],
      ['row', line([['die', 3], ['die', 5, 'o']]), 'Your colour', 'Pilot dice are blue, co-pilot dice orange. Some spaces take either.'],
      ['line', 'If your partner has no dice left, you go on alone. A die that fits nowhere is thrown away as your turn.'],
      ['note', 'Tap the die again to put it back.']] },
    { id: 'axis', title: 'Axis: keep it level', size: WIDE, blocks: [
      ['row', line([['die', 4], ['die', 4, 'o']]), 'Equal', 'Nothing moves.'],
      ['row', hp('axis', -20), 'Different', 'The plane tips toward the higher die, by the difference.'],
      ['line', 'Both of you, every round. The tilt adds up and never resets by itself.'],
      ['row', hp('stop'), 'Spin', 'A tilt of 3 either way: you lose at once.'],
      ['line', 'To land, the axis must be level.']] },
    { id: 'engines', title: 'Engines: your speed', size: WIDE, blocks: [
      ['row', line([['die', 3], ['die', 4, 'o']]), 'Add them', 'Both of you, every round.'],
      ['row', hp('gauge'), 'Markers', 'Blue starts at 4, orange at 8.'],
      ['table', [['Speed', 'You move'], ['Up to blue', '0 spaces'], ['Up to orange', '1 space'], ['Above orange', '2 spaces']]],
      ['line', 'Each gear lifts blue by 1. Each flap lifts orange by 1.']] },
    { id: 'move', title: 'Flying forward', blocks: [
      ['row', hp('strip'), 'One space at a time', 'Each space you leave is checked.'],
      ['row', hp('plane'), 'Crash', 'Leaving a space that holds a plane: you lose.'],
      ['row', hp('air'), 'Too far', 'Flying past the airport: you lose.'],
      ['line', 'Arrive early and you circle: every later speed must move 0 spaces.'],
      ['line', 'Start the last round away from the airport and you crash short.'],
      ['note', 'Moving 0 spaces is never checked.']] },
    { id: 'radio', title: 'Radio: clear the way', blocks: [
      ['row', hp('radio'), 'Who', 'Pilot has 1 radio space, co-pilot 2. Any value.'],
      ['row', line([['die', 1, 'o'], ['plane']]), 'Count', 'Count your own space as 1. A 1 clears your space, a 3 clears two spaces ahead.'],
      ['line', 'It removes one plane there. With no plane there, nothing happens.'],
      ['note', 'The radio is a choice, not a must.']] },
    { id: 'gear', title: 'Gear and flaps', blocks: [
      ['row', hp('gear'), 'Landing gear (pilot)', '1-2, 3-4 and 5-6, in any order. Each new green light lifts blue.'],
      ['row', hp('flap'), 'Flaps (co-pilot)', '1-2, 2-3, 4-5, 5-6, in that order. Each new light lifts orange.'],
      ['line', 'Using a green one again does nothing.'],
      ['line', 'All of them must be green to land.']] },
    { id: 'brakes', title: 'Brakes', size: WIDE, blocks: [
      ['row', line([['brake', 2], ['brake', 4], ['brake', 6]]), 'Pilot only', 'Exactly 2, then 4, then 6, in order.'],
      ['line', 'The brakes then stand at 2, 4 or 6. They only count in the [[last|last round]].']] },
    { id: 'coffee', title: 'Coffee and rerolls', blocks: [
      ['row', hp('cup'), 'Coffee', 'Put any die on a coffee space: take a token. Hold up to 3.'],
      ['row', hp('plus'), 'Use a token', 'Add or take 1 from a die you place. Never below 1 or above 6.'],
      ['row', hp('reroll'), 'Reroll', 'Either of you may spend it at any time while dice are unplaced.'],
      ['line', 'Then both may reroll any unplaced dice, once. Not during the talk.']] },
    { id: 'last', title: 'The last round', blocks: [
      ['line', 'The plane does not move. Instead, your two engine dice are compared with the <b>brakes</b>.'],
      ['step', 'It is checked <b>when the second engine die goes down</b>.'],
      ['step', 'Speed must be no more than the brakes. Equal is fine.'],
      ['step', 'The brakes must be at least 2.'],
      ['row', hp('brake', 4), 'Set them first', 'A brake placed later does not help.']] },
    { id: 'example', title: 'A round, worked out', blocks: [
      ['example', small([['die', 3], ['die', 5, 'o'], ['axis', 16]]), 'Axis: you put a blue 3, Ravi an orange 5.'],
      ['line', 'The difference is 2, so the level plane tips 2 toward the co-pilot.'],
      ['example', small([['die', 4], ['die', 3, 'o'], ['gauge']]), 'Engines: a 4 and a 3 make 7. Blue is at 5 (one gear), orange at 8.'],
      ['line', '7 is above 5 and up to 8: the plane moves <b>1 space</b>.'],
      ['line', 'The space you leave has no plane, so you are safe.']] },
    { id: 'lose', title: 'You lose at once if', blocks: [
      ['row', hp('stop'), 'Spin', 'The tilt reaches 3.'],
      ['row', hp('dice2'), 'Missing die', 'An axis or engine space is empty at round end.'],
      ['row', hp('plane'), 'Crash', 'You leave a space with a plane, or fly past the airport.'],
      ['row', hp('air'), 'Short', 'The last round starts away from the airport.'],
      ['line', 'Also: fuel below 0, the wrong tilt in a corridor, or too fast for the brakes.']] },
    { id: 'setup', title: 'Setting up', blocks: [
      ['row', hp('seatP'), 'Pilot', 'Blue. Axis, engines, gear and brakes.'],
      ['row', hp('seatC'), 'Co-pilot', 'Orange. Axis, engines, flaps and radios.'],
      ['line', 'Exactly two crew. Play with a computer crewmate, on one screen, or online.'],
      ['line', 'The plane starts on space 1, level, with its speed markers at 4 and 8. Planes wait on the approach.']] },
    { id: 'phone', title: 'Playing on a phone', blocks: [
      ['line', 'Tap a die, then a glowing space. Tap the die again to put it back.'],
      ['line', 'Coffee buttons show when you hold tokens.'],
      ['line', '<b>Hot-seat:</b> the screen hides everything between turns.'],
      ['line', '<b>Online:</b> you only see your own dice.'],
      ['line', 'The bulb turns hints on and off.'],
      ['line', 'Before the roll, talk with set phrases.']] },
    { id: 'traffic', title: 'Traffic and tight corridor', blocks: [
      ['row', hp('token'), FD.mods.traffic.name, 'Some spaces show dice icons. If a round starts with the plane on one, roll the traffic die once per icon. Each roll adds a plane that many spaces ahead.'],
      ['line', 'Your own space counts as 1. No plane goes past the airport. No plane left in the box: none is added. The die shows 2, 3, 3, 4, 4, 5.'],
      ['row', hp('axis', 20), FD.mods.turns.name, 'You may leave a space only if the axis matches its tab. C is level, L tilts left, R right.']] },
    { id: 'fuel', title: 'Fuel', blocks: [
      ['row', hp('die', 4), FD.mods.kero.name, 'Fuel starts at 20. A die on the fuel space burns its value. No die there burns 6 at round end.'],
      ['row', hp('dice2'), FD.mods.leak.name, 'No fuel space. When both engine dice are down, burn their difference plus 1.'],
      ['row', hp('stop'), 'Empty', 'Below 0 you lose. 0 is still flying.']] },
    { id: 'wind', title: FD.mods.wind.name, blocks: [
      ['line', 'A dial with 20 places adds to your engine total, in every round, the last one too. It starts at +3.'],
      ['line', 'After the axis, the dial turns by the current tilt, forwards or backwards.'],
      ['table', [['Dial place', 'Speed'], ['9 to 11', '+3'], ['7, 8, 12, 13', '+2'], ['6, 14', '+1'], ['5, 15', '0'], ['4, 16', '−1'], ['2, 3, 17, 18', '−2'], ['0, 1, 19', '−3']]],
      ['note', 'It starts at place 10.']] },
    { id: 'trainee', title: FD.mods.intern.name, blocks: [
      ['row', hp('token'), 'Six tokens', 'Values 1 to 6, in a random row.'],
      ['step', 'Put a die on your trainee space. It must differ from your next token.'],
      ['step', 'Take the token and place it at once, on any space but coffee or trainee.'],
      ['line', 'Coffee cannot change it. A token with no space goes back and does not count. Train all six before you land.']] },
    { id: 'ice', title: FD.mods.ice.name, blocks: [
      ['row', hp('brake', 2), 'Four columns', 'They replace the brakes: 2, 3, 4, 5, in order.'],
      ['line', 'Each column has a pilot space on top and a space for anyone below. Both need exactly its number.'],
      ['line', 'Both filled in one round: the brakes become that number. A lone die is wasted at round end.'],
      ['line', 'All four must be done, and your last speed no more than them.']] },
    { id: 'clock', title: FD.mods.real.name, blocks: [
      ['row', hp('stop'), '60 seconds', 'Each round, after the roll. The timer runs only while someone is deciding.'],
      ['line', 'When it ends, unplaced dice are lost.'],
      ['line', 'A missing axis or engine die then loses the flight.'],
      ['note', 'It pauses on pass screens, while the computer plays and while this book is open.']] },
    { id: 'cards', title: 'Ability cards', blocks: [
      ['line', 'A flight says how many you may take: 0 to 2.'],
      ['row', hp('reroll'), FD.abilities.antic.name, 'Each round the first player may reroll one die, before placing it.'],
      ['row', hp('swap'), FD.abilities.adapt.name, 'Once a game each, turn one unplaced die to 7 minus it, at any time.'],
      ['row', hp('reroll'), FD.abilities.mastery.name, 'Equal engine dice earn a reroll token, if one is left.'],
      ['row', hp('cup'), FD.abilities.control.name, 'Equal axis dice earn a coffee token, if one is left.']] },
    { id: 'cards2', title: 'More ability cards', blocks: [
      ['row', hp('token'), FD.abilities.sync.name, 'Once a round, when a gear die and a flap die are down, roll the traffic die. The co-pilot places it as an extra die on any empty space.'],
      ['row', hp('swap'), FD.abilities.together.name, 'Once a round, at any time, put an unplaced die here. Your partner must too. Swap the values and take them back.'],
      ['note', 'Coffee may change the extra die.']] },
    { id: 'box', title: 'What is in the box', blocks: [
      ['line', '4 blue and 4 orange dice, and a traffic die.'],
      ['line', '12 plane tokens, 3 coffee tokens, 3 reroll tokens.'],
      ['line', 'Blue and orange speed markers and a red brake marker.'],
      ['line', '21 approach strips and two altitude tracks. Green and yellow flights give a reroll at 6000 and 2000 feet. Red and black flights only at 6000.'],
      ['line', 'Fuel track, wind dial, trainee tokens, ice brakes, a timer, 6 ability cards.']] },
    { id: 'panel', title: 'Spaces on the panel', blocks: [
      ['table', [['Spaces', 'Who and what'], ['Axis 1 + 1', 'Both, every round'], ['Engines 1 + 1', 'Both, every round'], ['Radio 1 + 2', 'Pilot, co-pilot'], ['Gear 3', 'Pilot'], ['Flaps 4', 'Co-pilot'], ['Brakes 3', 'Pilot'], ['Coffee 3', 'Either'], ['Fuel 1', 'Either'], ['Trainee 1 + 1', 'Each'], ['Ice brakes 4 × 2', 'See Icy Runway']]]] },
    flights('green', 'Routine landings 1', 'green', 0, 3), flights('green2', 'Routine landings 2', 'green', 3, 6),
    flights('yellow', 'Exceptional conditions 1', 'yellow', 0, 4), flights('yellow2', 'Exceptional conditions 2', 'yellow', 4, 7),
    flights('red', 'Elite pilots only 1', 'red', 0, 3), flights('red2', 'Elite pilots only 2', 'red', 3, 5), flights('black', 'Heroic landings', 'black', 0, 3),
    { id: 'x1', on: box('x1'), title: 'Box: Postcard Airports', blocks: [
      ['line', 'Its flights are in the list. Switch it off under <b>More boxes</b>.'],
      ...glideHead,
      ['line', 'A flight that starts at 5000 feet has one round less and no reroll token at the start.']] },
    boxFlights('x1', 1, 'Postcard flights 1', 0, 5), boxFlights('x1', 2, 'Postcard flights 2', 5, 10), boxFlights('x1', 3, 'Postcard flights 3', 10, 14),
    { id: 'x2', on: box('x2'), title: 'Box: Return Visits', blocks: [
      ['line', 'Four harder flights to airports of the base game. The strip is the one you know, the extras are new.'],
      ['line', 'All four use the altitude side of the red and black flights: one reroll token at 6000 feet, none at 2000.'],
      ['row', hp('plane'), 'More planes', 'Some flights add a plane to the first spaces before you start.'],
      ['row', hp('alt'), 'Late start', 'One flight starts at 5000 feet: one round less, no reroll token at the start.']] },
    boxFlights('x2', 1, 'Return visits', 0, 4),
    { id: 'x3a', on: box('x3'), title: 'Box: Rough Air, alarms', blocks: [
      ['line', 'The alarm board holds 6 closed tokens. If a round starts with a bell on your space, one opens.'],
      ['line', 'That system stops: a die there does nothing. The die shown on the token resets it at once, and the system works again in the same round.'],
      ['table', [['Alarm', 'Reset with'], ['Coffee', '1, either of you'], ['Brakes', 'orange 2'], ['Gear', 'orange 3'], ['Flaps', 'blue 4'], ['Pilot radio', 'orange 5'], ['Co-pilot radio', 'blue 6']]],
      ['line', 'You may land with open alarms. Without the coffee system you earn none, but you may spend yours.']] },
    { id: 'x3b', on: box('x3'), title: 'Box: Rough Air, weather', blocks: [
      ['line', 'Some altitude rows carry a sign. It counts for that round.'],
      ['row', hp('dice2'), FD.mods.turb.name, 'After each die you place, roll all your other dice again.'],
      ['row', hp('die', 2), FD.mods.vis.name, 'Roll 2 dice, 2 wait. After each of your next two dice, roll one waiting die into your hand. The other keeps its number.'],
      ['row', hp('reroll'), 'Both signs', 'Also 2 and 2, but when a waiting die comes in, roll both dice in your hand.']] },
    { id: 'x3c', on: box('x3'), title: 'Box: Rough Air, the rest', blocks: [
      ['row', hp('mute'), FD.mods.trust.name, 'A crossed speaker under your plane when a round ends: no talk before the next one.'],
      ['row', hp('gear'), FD.mods.belly.name, 'Gear spaces are closed and you need no gear to land. With alarms, only the flaps, co-pilot radio and coffee tokens are used.'],
      ['line', 'On the ice, penguins stand in for planes: 6 tokens, same rules.'],
      ['note', 'Several strips and rows of this box are our own: no public picture shows them.']] },
    { id: 'x3d', on: () => box('x3')() && !box('x1')(), title: 'Box: Rough Air, two more', blocks: glideHead },
    boxFlights('x3', 1, 'Rough air: green and yellow', 0, 5), boxFlights('x3', 2, 'Rough air: yellow and red', 5, 10), boxFlights('x3', 3, 'Rough air: red', 10, 15), boxFlights('x3', 4, 'Rough air: black', 15, 20),
    { id: 'journey', title: 'First flight and Journey', blocks: [
      ['line', '<b>First flight</b> teaches as you play, in four rounds.'],
      ['line', '<b>Journey</b> is our story of the 21 flights in order, one stop each.'],
      ['line', 'A stop may have its own rule, for both seats. The card says it before you fly.'],
      ['line', 'Help from the ground may be on offer. The normal game never changes.']] },
    { id: 'about', title: 'About this version', blocks: [
      ['line', 'All 11 airports and 21 flights are in. More boxes bring more flights.'],
      ['line', 'On a real table you may talk freely before the dice. Here you pick set phrases.'],
      ['line', 'Two strips are checked space by space against the real ones, four in part. The others we could not check.'],
      ['line', 'Trainee tokens are placed at once: our reading.'],
      ['line', 'Names, pictures and story are ours.']] }
  ];
  GXR.init({ key: 'final-approach', title: 'Rules', pages: PAGES, drawer: 'rulesd', onClose: () => schedule(),
    colors: { paper: '#fff8e8', ink: '#14202c', soft: '#42505e', line: '#dccfae', head: '#1c2c38', headInk: '#fff4dc', go: '#f2b92c', goInk: '#14202c', tile: '#2c3e4c' } });
})();
