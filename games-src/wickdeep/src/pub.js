// The road: 25 adventures in the published order (ids 301 to 325). Foes per party size, things to break, rules, goals, losses, rewards and links are the published ones
// (sources and what we had to deduce: coverage.json). Names, story and pictures are ours; the maps drawn here are replaced by the printed ones of src/maps-a.js, -b and -c. Read by src/pubrules.js. No DOM. Loads after foes.js + gear.js, before regions.js.
// map: ' ' '#' wall, '.' floor, S start, D door, L barred door (a rule opens it), X exit, o block, ^ trap, : rubble, ~ brine, $ coin.
//   a b c d e = foe places of room 1 2 3 4 5, filled in reading order from `foes`; 1 to 5 = names a room without foes; A B C E = marks the rules point at.
// foes: 'kind 2n+1e / 3n / 4e; kind ...' for 2 / 3 / 4 heroes. Rules get Q, the helpers of pubrules.js.
(function (g) {
  'use strict';
  var D = g.WDD, S = [];
  function add(n, o) { o.id = 300 + n; o.pub = n; S.push(o); }
  function thing(n, tag, hp, more) { return { obj: Object.assign({ n: n, tag: tag, hp: hp }, more || {}) }; }
  var P = { t: 'trap', tc: 'poi', td: 0 }, W = { t: 'trap', tc: 'wnd', td: 0 }, I = { t: 'trap', tc: 'imm', td: 0 };

  // ----- the first five also teach -----
  add(1, { n: 'The Causeway', act: 1, look: 'salt', place: 'The road into town', kind: 'Beat them all', mins: 20, goal: { t: 'kill', text: 'Defeat every foe' },
    intro: ['Seven people have gone missing from Wickdeep since spring. You were paid to find the smith. You did not.', 'The causeway home is blocked with carts. The carts are breathing.'],
    outro: ['Saltknives, this close to the wall. They were not after your purses. They brought sacks, long ones.'],
    lines: { start: ['Warden: Carts across the road. Behind me, all of you.', 'Ratter: Six of them, and none can hide a foot.'] },
    deck: { bandit: 'bandit0' }, foes: { a: 'bandit 3n+1e / 5n+1e / 2n+4e' },
    map: ['   .SS.   ', '  .S.SS.  ', ' ..o..... ', '..oo..... ', '.......o..', '.a..a.oo..', '...o....a.', '..a.o..a..', ' ...a.... '],
    unlock: [302], reward: { noGold: 1, noXp: 1 } });

  add(2, { n: 'Under the Wall', act: 1, look: 'kennel', place: 'A hole in the town wall', kind: 'Beat them all', mins: 25, goal: { t: 'kill', text: 'Defeat every foe' },
    intro: ['The tracks end at a hole in the wall. Fresh stones, badly stacked. Somebody comes and goes here.', 'Inside it smells of salt, wet rope and too many people.'],
    outro: ['A note in a boot: so much for each body, more if it is fresh. No name. Only a small drawing of a bell.'],
    lines: { start: ['Ratter: Wires on the floor. Lift your feet.', 'Lamp: Two rooms. The far one is louder.'], door: [['Ringer: Knock knock.', 'Warden: Do not say knock knock.']] },
    deck: { bandit: 'bandit1' }, foes: { a: 'bandit 3n / 3n+1e / 4n+1e', b: 'bandit 2n / 3n / 2n+1e' }, legend: { t: { tr: 14 } },
    map: ['  S.S.  ', ' .S.S.  ', ' ..o... ', '.a..^.a.', '..^.a...', '.a.o..a.', '###D####', ' ..^... ', '.b.o..b.', '...^.$..', ' t..b.. '],
    unlock: [303], reward: { gold: 25, shop: D.SHOP_START.slice(), noXp: 1 } });

  add(3, { n: 'The Leaking Ship', act: 1, look: 'locks', place: 'A wreck at the old quay', kind: 'Beat them all', mins: 30, goal: { t: 'kill', text: 'Defeat every foe' },
    intro: ['The Saltknives talk for a hot meal. They leave the bodies on a dead ship at the old quay.', 'Black wax runs out of her seams and will not mix with the water.'],
    outro: ['On the table lies the smith\'s ring. You will have to knock on that door yourselves.', 'Beside it, a street plan. One burnt chandlery is ringed in red.'],
    lines: { start: ['Lamp: Two in robes. They sing before they fight.', 'Ratter: And they keep pets. I can hear legs.'], door: [['Ratter: Spiders. Big ones. In a boat. Why.', 'Warden: The black stuff is slow going. Walk round it.'], ['Ringer: They are singing to the table. Do not look at the table.']] },
    deck: { acolyte: 'acolyte1', spider: 'spider1' }, foes: { a: 'acolyte 2n / 1n+1e / 1n+1e', b: 'spider 2n; acolyte 1n / 2n / 2n+1e', c: 'spider 1e; acolyte 1n / 2n / 1n+1e' }, legend: { t: { tr: 10 } },
    map: ['  .S.S.  ', ' .S..S.  ', ' a..o.a  ', '###D#####', ' ..:b... ', '.^..::..t', '.b.o.:b..', ' ..b.::. ', '#..b..:.#', '####D####', ' .c.o.c. ', '...^..$. ', '  .c..   '],
    unlock: [304], reward: { perk: 1, events: 1 } });

  add(4, { n: 'Four Stones', act: 1, look: 'wax', place: 'Under the burnt chandlery', kind: 'Break the stones', mins: 35, goal: { t: 'pub', text: 'Break all 4 stones and defeat every foe' }, note: 'Only blows from right beside a stone can break it.',
    intro: ['The chandlery burnt down last winter. Its cellar did not.', 'Four carved stones stand in the dark, humming. With every note the ceiling drops a little dust.'],
    outro: ['The last stone splits and the hum stops. Behind it a tunnel goes down. Warm air comes up, in breaths.'],
    lines: { start: ['Lamp: The stones call the others. Break one and somebody hears.', 'Ringer: Get close. Arrows only scratch them.'] },
    foes: { a: 'ogre 1n / 2n / 2n; acolyte 2n+1e / 1n+2e / 2n+3e' }, legend: { t: { tr: 16 }, g: thing('Standing stone', 'stone', function (L, C) { return C + 1; }, { melee: 1 }) },
    map: ['  .S..S.  ', ' .S.S..   ', ' ..o....  ', '.a..g..a. ', '...^..o...', '.o.a..a.^.', '..g....g..', '.a..a.^.. ', '^..o..a...', 'A....g...B', '..o.....t.', ' .C.o.... '],
    rules: [{ say: 'Two stones are down. Something answers.', if: function (Q) { return Q.gone('stone') >= 2; }, do: function (Q) { Q.place('acolyte 1n+1e', 'B'); Q.place('acolyte 0 / 2n / 1n+1e', 'C'); } },
      { say: 'The last stone breaks. They all come at once.', if: function (Q) { return Q.gone('stone') >= 4; }, do: function (Q) { Q.place('ogre 1n; acolyte 2n', 'A'); Q.place('ogre 0 / 1n / 1n', 'B'); Q.place('acolyte 0 / 0 / 1e', 'C'); } }],
    win: function (Q) { return Q.gone('stone') >= 4 && Q.clear(); }, unlock: [305], reward: { item: 'i14' } });

  var FEEDS = 'When anybody else is hurt, the Engine heals that much. If it is ever whole again, you lose.';
  add(5, { n: 'The First Engine', act: 1, boss: 'engine', drink: 1, look: 'foundry', place: 'The tunnel below', kind: 'Boss', mins: 40, goal: { t: 'pub', text: 'Destroy the Knell Engine' }, note: FEEDS,
    intro: ['At the end of the tunnel something is built of bells and bone, and it is not finished.', 'The singers need a little more time. You would rather they did not get it.'],
    outro: ['The Engine cracks from top to bottom. Its last note is a word, and the word is a street name.', 'You wrap a piece of it in a coat. It is still ticking.'],
    lines: { start: ['Warden: Save your best blow for what is at the end.', 'Ratter: Some traps stick, some sting. Read before you step.'], door: [['Lamp: They tore a hole and the tide looked through.'], ['Lamp: It drinks every wound in the room. Hit it, and only it.']], boss: 'Unlit: Not finished. Not finished. Feed me.' },
    foes: { a: 'thrall 2n / 3n / 2n+1e', b: 'thrall 1n / 2n / 1n+1e; acolyte 1e', c: 'acolyte 2n / 1n+1e / 2e' }, legend: { t: { tr: 9 }, q: I, W: { boss: 'engine' } },
    map: ['  S.S.   ', ' .S.S..  ', ' ..o...^ ', '.a..a.o. ', '..o..a.. ', '###D#####', ' ..q.... ', '.b.o..b.t', '..^..o...', ' ...b.q. ', '####D####', ' ...o... ', '.c..q..c.', '...o.....', ' ..W.... ', '  .....  '],
    rules: [{ if: function (Q) { return Q.foes('engine') > 0; }, do: function (Q) { Q.wound('engine', 4 * Q.C); } }],
    lose: function (Q) { return Q.fired(0) && Q.whole('engine') && 'The Engine is whole again.'; }, win: function (Q) { return Q.killed('engine') > 0; }, unlock: [306], reward: { xp: 25 } });

  // ----- the engines -----
  add(6, { n: 'The Apothecary', act: 2, look: 'ink', place: 'The apothecary\'s cellar', kind: 'Break the growths', mins: 30, goal: { t: 'pub', text: 'Destroy all 7 growths' },
    intro: ['Wren knows an apothecary who can tell you what the ticking is. He puts it in a jar.', 'You are on the stairs when the jar breaks.'],
    outro: ['He is alive, under the table, writing. The pieces lean toward each other, he says, like dogs to a whistle.', 'With one on a string you can find the rest. The string pulls two ways.'],
    lines: { start: ['Ringer: The lumps on the walls. Smash the lumps.', 'Lamp: Those were his rats, this morning.'], door: [['Ratter: More lumps. More rats. I am charging for this one twice.']] },
    foes: { a: 'mother 2n+1e / 2n+2e / 2n+3e; ooze 2n / 1n+1e / 2e', b: 'mother 1n+1e / 2n+1e / 2n+2e; ooze 2n / 1n+1e / 2e' }, legend: { g: thing('Growth', 'growth', function (L, C) { return (1 + L) * C; }) },
    map: [' .S.S.    ', '.S..S.o.  ', '..o....g. ', '.g..o.a.. ', '..a..a..o.', '.o..o.a...', '.a.o...g..', '..a...oa. ', ' .g.o.... ', '####D#####', ' ..b.o.g. ', '.o...b..b.', '.b.o..g.. ', '..b...b...', ' .g.o.... '],
    win: function (Q) { return Q.gone('growth') >= 7; }, unlock: [307, 308], reward: { check: 1 } });

  function engine2(o) { return Object.assign({ boss: 'engine', drink: 1, goal: { t: 'pub', text: 'Destroy the Knell Engine' }, note: FEEDS,
    rules: [{ if: function (Q) { return Q.foes('engine') > 0; }, do: function (Q) { Q.wound('engine', 2 * Q.C); } }],
    lose: function (Q) { return Q.fired(0) && Q.whole('engine') && 'The Engine is whole again.'; }, win: function (Q) { return Q.killed('engine') > 0; }, unlock: [309], reward: { xp: 20 } }, o); }
  add(7, engine2({ n: 'The Engine under the Market', act: 2, look: 'market', place: 'The fish market cellars', kind: 'Boss', mins: 35, closes: [308],
    intro: ['The string pulls you to the fish market, and then through its floor.', 'Water to the ankle. Something large hums under the stalls.'],
    outro: ['You burn what is left of it. Across the harbour, the other place on the string goes up in one white flash.'],
    lines: { start: ['Ratter: My cousins live down here. Those are not my cousins.', 'Warden: Dry ground first. Then fight.'], door: [['Ringer: Hear it? One room more.'], ['Lamp: Everything we hurt, it drinks. Go straight for it.']], boss: 'Unlit: You again. Good. I was thirsty.' },
    foes: { a: 'rat 1n+1e / 1n+2e / 3n+2e; acolyte 1e / 1n+1e / 2e', b: 'rat 2n+1e / 2n+2e / 2n+3e; acolyte 2n / 1n+1e / 2e', c: 'acolyte 2n / 1n+1e / 2e' }, legend: { t: { tr: 12 }, W: { boss: 'engine' } },
    map: ['  .S.S.  ', ' .S...S. ', ' ..:o... ', '.a..:.a. ', '..a.o..a.', '.o.a..a. ', '...:.a.. ', '####D####', ' .b..o.. ', '.:.b..b. ', '.b.o...b.', '..b.:.b^.', ' t.o.... ', '###D#####', ' ..c.... ', '.:..o..c.', '...^.....', ' .o.W.:. ', '  .....  '] }));
  add(8, engine2({ n: 'The Engine on the Quay', act: 2, look: 'foundry', place: 'A locked salt store', kind: 'Boss', mins: 30, closes: [307],
    intro: ['The string pulls you to a salt store on the quay. Nine new locks on an old door.', 'They heard you break the first eight.'],
    outro: ['You burn what is left of it. Over the town, the other place on the string goes up in one white flash.'],
    lines: { start: ['Warden: A full guard. Then this one matters more.', 'Ratter: Wires by the crates. And by the other crates.'], door: [['Lamp: Everything we hurt, it drinks. Go straight for it.']], boss: 'Unlit: You again. Good. I was thirsty.' },
    foes: { a: 'thrall 2n / 3n / 4n; acolyte 2n+1e / 2n+2e / 4e', b: 'acolyte 2n / 1n+1e / 2e' }, legend: { t: { tr: 4 }, W: { boss: 'engine' } },
    map: ['  .S..S.  ', ' .S..S.   ', ' ...o.... ', '.a..^..a. ', '..o.a.o..a', '.a...a..^.', '..^.o.a.. ', '.o.a....t ', '####D#####', ' ..b..... ', '.o..^..b. ', '...o..o...', ' .^..W... ', '  ......  '] }));

  add(9, { n: 'What Was Inside', act: 2, boss: 'abbot', ward: { abbot: 'acolyte' }, look: 'chapel', place: 'The smoking crater', kind: 'Boss', mins: 40, goal: { t: 'pub', text: 'Beat every acolyte, then the Drowned Abbot' }, note: 'While an acolyte lives, or a room is shut, nothing can hurt the Abbot. He calls his dead back up.',
    intro: ['The last Engine was not destroyed. It hatched.', 'An abbot who drowned a hundred years ago stands in the smoke and counts his choir.'],
    outro: ['He goes down like a wave going out. You go home, you sleep for a day, and you spend the money.', 'Then a letter comes. A gentleman up the coast pays ten gold to anyone who can cross his garden.'],
    lines: { start: ['Lamp: Blades go through him. He is held up by the singing.', 'Warden: Then we stop the singing. Room by room.'], door: [['Ringer: Two more voices gone.'], ['Ratter: The dead ones get up. Rude.'], ['Lamp: The last of the choir. After this he is only a man.']], boss: 'Corvane: You are late for the service.' },
    foes: { a: 'acolyte 2n / 1n+1e / 2e', b: 'acolyte 1n / 2n / 2n', c: 'acolyte 1e / 1n+1e / 2n+1e', d: 'acolyte 1n+1e / 2n+1e / 2n+2e' }, legend: { t: { tr: 1 }, W: { boss: 'abbot' } },
    map: [' .a..a.. ', '.o..#..o.', '....#....', 'o...#.o..', '..S.#....', '.S.S#..W.', '..S.#....', '##D######', ' .b.o... ', '..^..b.. ', '####D####', ' ..c.:.. ', '.c.o...  ', '....c.^. ', '###D#####', ' .d..o.. ', '..o.d..d.', ' t..d... '],
    win: function (Q) { return Q.clear(); }, unlock: [310], reward: { xp: 20, shop: D.SHOP_AT[9].slice() } });

  // ----- the drains -----
  var R1 = { t: 'trap', tc: 'poi', td: 0, mark: 'A' }, R2 = { t: 'trap', mark: 'B' };
  add(10, { n: 'The Clockwork Garden', act: 3, look: 'belfry', blast: 1, place: 'A rich man\'s garden', kind: 'Cross it alive', mins: 35, goal: { t: 'kill', text: 'Defeat every foe' }, note: 'Traps in the first room hurt everybody beside them too. The poison in the second walks down. The traps in the third follow you.',
    intro: ['Hedges, statues, a little orchestra. The host waves from a balcony, far away.', 'The paving stones click. Then they start to move.'],
    outro: ['The balcony is empty. A card on the chair: Well played. The town drowns all the same.', 'At home the watch is waiting. Robes have been seen in the drains.'],
    lines: { start: ['Ratter: Who builds this? I want to shake his hand. Then his neck.', 'Warden: Count the traps. Every round, count them again.'], door: [['Ratter: These walk in rows. Stand between.'], ['Lamp: These follow us.']] },
    foes: { a: 'ooze 3n+1e / 4n+2e / 2n+4e', b: 'ogre 1n+1e / 2n+1e / 2n+2e', c: 'ooze 1n+1e / 2e / 2e; thrall 1n / 2n / 3n' }, legend: { t: { tr: 8 }, r: R1, s: R2 },
    map: ['   .SS.   ', '  .S.S.   ', ' .a...a.  ', '..o.a.o.. ', '.a..^..a. ', ' ..o.a..  ', '####D#####', ' .r...r.. ', '..b.r..b. ', 'r....b..r ', '..r.b..r. ', ' ...r.... ', '###D######', ' .c..s... ', '..s...c.. ', '.c..o..s. ', '..s.c..   ', ' t..s.c.  '],
    rules: [{ on: 'start', every: 1, if: function (Q) { return Q.open(2); }, do: function (Q) { Q.trapsDown('A'); } }, { on: 'start', every: 1, if: function (Q) { return Q.open(3); }, do: function (Q) { Q.trapsSeek('B'); } }],
    unlock: [311, 312], reward: { xp: 15 } });

  add(11, { n: 'The Sluice', act: 3, look: 'locks', place: 'The deep drain', kind: 'Get everyone out', mins: 40, goal: { t: 'pub', text: 'Pull the lever, then every hero to the ledge (EXIT)' }, closes: [312], note: 'If any hero drops out, you lose. Once the lever is pulled, the water drags everybody one hex down each round.',
    intro: ['The drain ends at an iron gate, rusted shut. There is a lever. There is also a great deal of water behind it.', 'Nobody has a better idea.'],
    outro: ['You lie on the ledge and watch the flood carry everything that was chasing you out to sea.', 'When it falls, there is a door down there that no builder ever drew.'],
    lines: { start: ['Warden: Nobody is left behind. Nobody.', 'Ratter: Slime and spiders. This is the good part of the drain.'], door: [['Ratter: Rats too now. Hello, rats.'], ['Ringer: There is the gate. Clear a path to the ledge before I touch that lever.'], ['Lamp: Climb. Climb!']] },
    foes: { a: 'spider 2n+1e / 3n+2e / 2n+3e; ooze 1n / 1n / 1e', b: 'spider 2n / 2n+1e / 2n+2e; ooze 1e / 3n / 2n+1e; rat 1e', c: 'rat 2n+2e / 3n+3e / 2n+5e' }, legend: { l: { ob: 'lever', id: 'sluice' }, 4: { rm: 4 } },
    map: ['  .S.S.   ', ' .S..S.   ', ' .o.:..a. ', '.a..:.o.. ', '..a.:.a.. ', ' .a..a..  ', '###D######', ' .b.:..b. ', '.b.o:.b.. ', '..b.:.o.b ', ' .b..:b.. ', '####D#####', '.c..c.#XXX', '..c...#XX4', '.c..l.#.B.', '..c..c#..C', '.....cL...', ' .....#.. '],
    rules: [{ say: 'The gate screams open. The water comes.', if: function (Q) { return Q.pulled('sluice'); }, do: function (Q) { Q.openRoom(4); Q.place('spider 1n / 1n / 1e', 'B'); Q.place('spider 1n / 1n / 1e', 'B'); Q.place('spider 1n / 1e / 1e', 'C'); Q.place('spider 1n / 1e / 1e', 'C'); } },
      { on: 'end', every: 1, if: function (Q) { return Q.fired(0); }, do: function (Q) { Q.current(); } }],
    lose: function (Q) { return Q.out() && 'One of you did not make it.'; }, win: function (Q) { return Q.fired(0) && Q.allOut(); }, unlock: [313, 319], reward: { item: 'i28' } });

  add(12, { n: 'Six Pillars', act: 3, look: 'chapel', place: 'The dry drain', kind: 'Break the pillars', mins: 35, goal: { t: 'pub', text: 'Break all 6 pillars' }, note: 'The two great pillars hurt whoever strikes them, from near or far.', closes: [311], thorns: { c1: 1, c2: 1 },
    intro: ['The other branch is dry, and swept. Somebody keeps house down here.', 'The pillars are warm. There are faces in them, just under the wax.'],
    outro: ['The roof holds. The song does not. In the quiet you hear a cart, not far, and a lot of glass.'],
    lines: { start: ['Lamp: Someone stands inside each one.', 'Warden: Then we will meet them. Swing.'], door: [['Ringer: They rehearse in there. All of them.']] },
    foes: { b: 'wight 2n / 3n / 4n; monk 4n / 2n+2e / 4e' }, legend: { 1: { rm: 1 },
      g: thing('Pillar', 'a1', function (L, C) { return (1 + L) * C; }), h: thing('Pillar', 'a2', function (L, C) { return (1 + L) * C; }), i: thing('Pillar', 'b1', function (L, C) { return (1 + L) * C; }), j: thing('Pillar', 'b2', function (L, C) { return (1 + L) * C; }),
      k: thing('Great pillar', 'c1', function (L, C) { return (3 + L) * C; }), m: thing('Great pillar', 'c2', function (L, C) { return (3 + L) * C; }) },
    map: ['  .S..S.  ', ' .S..S.   ', ' ...1.... ', '..g.A..h. ', '....o.... ', ' .o....o. ', '..i.B..j. ', '......... ', ' ..o..o.. ', '####L#####', ' .b..b... ', '..o.b..b. ', '.k..o...m.', '..b.b..b. ', ' ..o.b... '],
    rules: ['a1', 'a2'].map(function (t) { return { if: function (Q) { return Q.gone(t); }, do: function (Q) { Q.place('wight 1n / 1e / 1e', 'A'); } }; }).concat(['b1', 'b2'].map(function (t) { return { if: function (Q) { return Q.gone(t); }, do: function (Q) { Q.place('wight 1n / 1n / 1e', 'B'); } }; }),
      [{ say: 'The fourth pillar falls, and a barred door with it.', if: function (Q) { return Q.gone('a1') && Q.gone('a2') && Q.gone('b1') && Q.gone('b2'); }, do: function (Q) { Q.openRoom(2); } }]),
    win: function (Q) { return Q.gone('c1') && Q.gone('c2'); }, unlock: [314, 318], reward: { item: 'i28' } });

  add(13, { n: 'The Red Vats', act: 3, look: 'loom', place: 'Behind the flood', kind: 'Beat them all', mins: 35, goal: { t: 'kill', text: 'Defeat every foe' }, note: 'If any hero drops out, you lose.',
    intro: ['Behind the unknown door stand rows of vats. What is in them is learning to fly.'],
    outro: ['They will not talk. They only smile, and look up, toward the town\'s wells.'],
    lines: { start: ['Lamp: Slime goes in. Bats come out. I would like to stop knowing that.', 'Warden: Stay on your feet, all of you.'], door: [['Ratter: So that is where the bats come from.'], ['Ringer: Two slimes at the back make more. Those first.']] },
    foes: { a: 'bat 2e / 3e / 4e; ooze 2n / 1n+1e / 2e', b: 'bat 2n+1e / 2n+2e / 4e; acolyte 1n+1e / 3n+1e / 2n+2e', c: 'acolyte 2n / 1n+1e / 2e; ooze 1n+1e / 2n+1e / 2n+2e' }, legend: { t: { tr: 5 }, A: { mark: 'A' } },
    map: ['  S..S.   ', ' .S.S..   ', ' .##.##.. ', '..:...... ', '.a..o..a. ', '..a..a... ', ' .a.:..a. ', '###D######', ' .b.:..b. ', '.o.b...b.t', '..b.o.b.. ', ' ..:b..b. ', '####D#####', ' c..:...c ', '..c..c... ', '.oc..c.o. ', '...:...A. '],
    rules: [{ on: 'start', every: 1, if: function (Q) { return Q.open(3) && Q.foesIn('ooze', 3); }, do: function (Q) { Q.place('bat 1n / 1e / 1e', 'A'); } }],
    lose: function (Q) { return Q.out() && 'One of you did not make it.'; }, unlock: [315], reward: { check: 1 } });

  add(14, { n: 'The Spider Farm', act: 3, look: 'loom', place: 'Old weaving sheds', kind: 'Beat them all', mins: 35, goal: { t: 'kill', text: 'Defeat every foe' }, note: 'From round 2, a spider beside an acolyte turns into elite bats. If the Bellringer is here and drops out, you lose.',
    intro: ['The cart stops at the weaving sheds. The looms are gone. What hangs there now, moves.', 'Something here knows the Bellringer by name.'],
    outro: ['The venom went into bottles, and the bottles went to the waterworks.'],
    lines: { start: ['Ringer: They asked for me? How nice. Everyone hit something.', 'Lamp: Keep the robes away from the spiders.'], door: [['Ratter: I stopped counting at ten.']] },
    foes: { a: 'acolyte 1e / 1n+1e / 2e; spider 2n+1e / 3e / 4e', b: 'spider 2n+2e / 1n+5e / 8e; acolyte 2n+1e / 1n+2e / 3e' }, legend: { t: { tr: 15 } },
    map: ['  S..S.   ', ' .S.S.    ', ' ..o..a.  ', '.a..a..o. ', '..o.a..a. ', ' .a..:..  ', '###D######', ' b..b.:b. ', '.o.b..b...', '..b.o.:b. ', '.b...b..b.', ' ..o.b.t  ', '  .....   '],
    rules: [{ on: 'start', every: 1, if: function (Q) { return Q.round > 1; }, do: function (Q) { Q.hatch('spider', 'acolyte', 'bat'); } }],
    lose: function (Q) { return Q.out('ringer') && 'The Bellringer is down.'; }, unlock: [315], reward: { check: 1 } });

  // ----- the waterworks -----
  var TBL = function (L, C) { return Math.ceil((2 + L) * C / 2); };
  add(15, { n: 'The Waterworks', act: 4, look: 'ink', place: 'The town waterworks', kind: 'Break the tables', mins: 40, goal: { t: 'pub', text: 'Break every table and defeat every foe' }, note: 'Every round a small silence crawls off the tables. Acolytes turn one near them into an elite bat when the round ends.',
    intro: ['Every well in Wickdeep fills from this room. Glass tables stand over the water, dripping black.', 'By morning the whole town will be singing.'],
    outro: ['The last table goes over. Upstairs a pump clears its throat and brings up clean water.', 'One robe did not run. He says the thing below no longer needs the wells.'],
    lines: { start: ['Warden: Break the tables first. Always the tables.', 'Ratter: Poison the wells? I drink from those!'], door: [['Lamp: Three tables hold four doors shut. Be ready when they open.'], ['Ringer: All four! Spread out!']] },
    foes: { a: 'acolyte 1n / 1e / 1e', b: 'acolyte 3n / 2n+1e / 3e', c: 'acolyte 2n / 1n+1e / 2e' }, legend: { w: thing('Glass table', 'A', TBL), v: thing('Glass table', 'B', TBL), f: thing('Glass table', 'C', TBL), 3: { rm: 3 } },
    map: ['   .S.S.   ', '  .S.S..   ', '   a.f.    ', '####D######', '.w#.w.w.#v.', '..L..o..L..', 'c.#.....#.c', '###o...o###', '..#..b..#3.', 'f.L.b.b.L.w', '3.#.v.o.#..'],
    rules: [{ on: 'start', every: 1, if: function () { return true; }, do: function (Q) { Q.besideThings('A', 'hush 1n'); Q.besideThings('B', 'hush 0 / 1n / 1n'); Q.besideThings('C', 'hush 0 / 0 / 1n'); } },
      { say: 'Three tables down. Four doors swing open.', if: function (Q) { return Q.open(2) && !Q.leftIn('A', 2) && !Q.leftIn('B', 2); }, do: function (Q) { Q.openRoom(3); } },
      { on: 'end', every: 1, if: function (Q) { return Q.foes('acolyte') > 0; }, do: function (Q) { Q.swallow('acolyte', 'hush', 3, 'bat'); } }],
    win: function (Q) { return Q.open(3) && !Q.left() && Q.clear(); }, unlock: [316], reward: { gold: 10, shop: D.SHOP_AT[15].slice() } });

  add(16, { n: 'Three Waves', act: 4, look: 'market', place: 'The old corn hall', kind: 'Beat three waves', mins: 35, goal: { t: 'pub', text: 'Beat all three waves' }, note: 'The next wave comes in the round after the last foe of a wave has fallen.',
    intro: ['The corn hall has one door, and you are on the wrong side of it.', 'It is quiet. Then the walls begin to scratch.'],
    outro: ['Morning comes in through the holes they made. One tunnel goes further down than the rest.'],
    lines: { start: ['Warden: Backs together. Eat something. They are coming.', 'Ratter: One round to choose your ground. Use it.'] },
    foes: {}, legend: { 1: { rm: 1 } },
    map: ['....AB....', '...BACB...', '...ACEB...', '..^.^^.^..', '####^^####', '..........', '...o1..o..', '..S.SS.S..', ' ...SS... '],
    rules: [{ on: 'start', say: 'The first wave.', if: function (Q) { return Q.round >= 2; }, do: function (Q) { Q.place('mother 0 / 3n / 3e', 'A'); Q.place('mother 4n / 4e / 4n', 'B'); Q.place('mother 2e / 0 / 2e', 'C'); Q.place('mother 0 / 1n / 1e', 'E'); } },
      { on: 'start', say: 'The second wave. Something flutters inside them.', if: function (Q) { return Q.fired(0) && Q.round > 2 && !Q.foes(); }, do: function (Q) { Q.place('motherC1 0 / 3e / 3n', 'A'); Q.place('motherC1 4n / 0 / 4e', 'B'); Q.place('motherC1 0 / 2n / 0', 'C'); Q.place('motherC1 1e / 1n / 1n', 'E'); } },
      { on: 'start', say: 'The last wave. Whoever dies of their burst leaves an elite hush.', if: function (Q) { return Q.fired(1) && !Q.foes() && !Q.now(1); }, do: function (Q) { Q.place('motherC2 0 / 3n / 3n', 'A'); Q.place('motherC2 4n / 4n / 4e', 'B'); Q.place('motherC2 2n / 2e / 2e', 'C'); Q.place('motherC2 1e / 1n / 1n', 'E'); } }],
    win: function (Q) { return Q.fired(2) && !Q.foes(); }, unlock: [317], reward: { xp: 15, item: 'i29' } });

  add(17, { n: 'The Unlit', act: 4, boss: 'unlit', look: 'void', place: 'The bottom of everything', kind: 'Boss', mins: 40, goal: { t: 'pub', text: 'Defeat the Unlit' }, note: 'The last door is a gap: it costs 4 moves to cross. Once it is open, a ghoul comes every round.', toll: 3,
    intro: ['The stair ends where the light does. Nobody built this part.', 'Seven missing people, a hundred lost monks, and one thing that ate them all.'],
    outro: ['It goes out the way a candle does. A thread of smoke, and then nothing at all.', 'You climb for an hour. At the top it is a perfectly ordinary Tuesday.'],
    lines: { start: ['Lamp: My flame bends that way. So we go that way.', 'Warden: Whatever it says, keep walking.'], door: [['Ringer: They wear chains. Somebody was afraid of them.'], ['Lamp: There. Do not look for its face. It has not got one.']], boss: 'Unlit: You carried your little fires so far. Put them down.' },
    foes: { a: 'ghoul 2n+1e / 2n+2e / 4e', b: 'bat 2n / 1n+1e / 2e; ghoul 1e / 1n+1e / 2n+1e' }, legend: { t: { tr: 3 }, W: { boss: 'unlit' }, 3: { rm: 3 } },
    map: ['  .S.S.   ', ' .S...S.  ', ' ..o...   ', '.a..o.a.  ', '..o..a..  ', ' .a..o.   ', '###D####  ', ' .b..:..  ', '..o.b..b. ', '.b.:..o.. ', ' ...b...  ', '####D#####', ' ....W... ', '...:...o. ', '..o...:.t ', ' ...3.... ', ' .C....C. '],
    rules: [{ on: 'start', every: 1, if: function (Q) { return Q.open(3) && Q.round % 2 === 1; }, do: function (Q) { Q.place('ghoul 1n / 1n / 1e', 'C'); } }, { on: 'start', every: 1, if: function (Q) { return Q.open(3) && Q.round % 2 === 0; }, do: function (Q) { Q.place('ghoul 1n / 1e / 1e', 'C'); } }],
    win: function (Q) { return Q.killed('unlit') > 0; }, unlock: [], reward: { gold: 30, xp: 25 } });

  // ----- off the road -----
  add(18, { n: 'The Strongrooms', act: 3, side: 1, look: 'salt', place: 'Under a rich man\'s house', kind: 'Rob it and run', mins: 25, goal: { t: 'pub', text: 'Open one chest for each hero, then all to the EXIT' }, note: 'Every chest wakes a stone guard. All must stand on the EXIT at the same time. If any hero drops out, you lose.',
    intro: ['The dry drain runs under the finest house on the hill. Four strongrooms, no watchmen.', 'No watchmen that you can see.'],
    outro: ['You count it twice on the way home. The statues at the gate have turned to look after you.'],
    lines: { start: ['Ratter: One each. Then we leave. I mean it. I never mean it, but I mean it.', 'Warden: This is stealing. From a thief. Fine.'], door: [['Ratter: Hello, beautiful.'], ['Ringer: Did that statue just sneeze?'], ['Warden: That is enough. Is that enough?'], ['Ratter: Last one. Probably.']] },
    foes: {}, legend: { 1: { rm: 1 }, 2: { rm: 2 }, t: { tr: 7 }, u: { tr: 6 }, v: { tr: 2 }, w: { tr: 13 } },
    map: ['  .XXXX.   ', ' ..SSSS..  ', '..1.B...o. ', '####.######', '.t#.....#u.', '..D..A..D..', '.^#.o.o.#..', '###.....###', '..#..^..#^.', 'v.D.....D..', '..#..o..#.w'],
    rules: [2, 6, 7, 13].map(function (n) { return { if: function (Q) { return Q.opened(n); }, do: function (Q) { Q.place('ogre 1e', 'A'); } }; }).concat([{ say: 'The gate guards wake as well. Run.', if: function (Q) { return Q.chests() >= Q.C; }, do: function (Q) { Q.place('ogre 1n / 1n / 1e', 'B'); Q.place('ogre 1n / 1e / 1e', 'B'); } }]),
    lose: function (Q) { return Q.out() && 'One of you did not make it.'; }, win: function (Q) { return Q.chests() >= Q.C && Q.allOut(); }, unlock: [], reward: { xp: 10 } });

  add(19, { n: 'Four Nests', act: 3, side: 1, look: 'kennel', place: 'The oldest drain', kind: 'Break the nests, take what is in them', mins: 40, goal: { t: 'pub', text: 'Break all 4 nests and take what they hide' },
    intro: ['Behind the lever an older drain runs on, narrow and lined with fur.', 'They have been stealing for years. They are proud of it.'],
    outro: ['Spoons, a child\'s boot, forty odd keys. And one ring that is not a rat\'s idea of treasure.'],
    lines: { start: ['Ratter: Let me do the talking. They will not listen, but let me.', 'Ringer: Nests. I hit nests now. Good.'], door: [['Ratter: Two nests. Somebody is doing well.'], ['Lamp: These have been changed. Look at their backs.'], ['Warden: The last one. The big ones live here.']] },
    foes: { a: 'bandit 1n; rat 1n+1e / 2n+1e / 2n+3e', b: 'mother 2n+1e / 1n+3e / 4e; bandit 1n; rat 0 / 1n / 2e', c: 'mother 2n+1e / 3n+1e / 4e; bandit 1n; rat 2n / 1n+2e / 3e', d: 'mother 2n+2e / 3n+3e / 6e' }, legend: { g: thing('Nest', 'nest', function (L, C) { return (1 + L) * C; }, { hides: 99 }) },
    map: ['  .S.S.   ', ' .S..S.a. ', ' a.o.a.a. ', ' .a.:..a. ', '###D######', ' .g..b.b. ', '.b.:o..b. ', '..bg..b.b ', '####D#####', ' .cg.c.c. ', '..c.o.:cc ', '.c...c... ', '###D######', ' ..g.d..  ', '.d.o.d.d. ', '..d.:.d.  '],
    win: function (Q) { return Q.found(99) >= 4; }, unlock: [], reward: { item: 'i31' } });

  var spot = function (t) { return { ob: 'crate', id: t }; };
  add(20, { n: 'Lost Cargo', act: 3, side: 1, look: 'market', place: 'A warehouse on the quay', kind: 'Find 5 lost crates', mins: 30, goal: { t: 'pub', text: 'Find the 5 lost crates among 12' },
    intro: ['A captain has lost five crates in a warehouse with twelve. The rest are not hers. Some of the rest are not crates.'],
    outro: ['She counts them, spits, shakes your hand and forgets to ask what was in the other seven.'],
    lines: { start: ['Ratter: Step on one and look inside. Then stand somewhere else.', 'Lamp: That one ticks. That one hums. That one is asleep.'] },
    foes: { a: 'thrall 2n / 1n+1e / 2n+1e' }, legend: { g: spot('A'), h: spot('B'), i: spot('C'), j: spot('D'), k: spot('E'), l: spot('F'), m: spot('G'), n: spot('H'), p: spot('J'), q: spot('K'), r: spot('L'), u: spot('M') },
    map: ['   .S.S.   ', '  .S..S.   ', ' .g..o..h. ', '....o......', '.i..a...j.o', '...o..k....', '.l.....a.m.', '..o.n..o...', '...a....p..', '.q..o.r....', '......o..u.', ' ......... '],
    rules: ['A', 'E', 'H', 'J', 'M'].map(function (t) { return { say: 'One of hers!', if: function (Q) { return Q.looked(t); }, do: function (Q) { Q.good(); } }; }).concat(
      [['B', 'mother 2n / 1n+1e / 2e'], ['C', 'ooze 2n / 1n+1e / 2e'], ['D', 'spider 3n / 1n+2e / 3e'], ['G', 'mother 2n / 1n+1e / 2e'], ['K', 'ooze 2n / 1n+1e / 2e'], ['L', 'thrall 1n / 1e / 1e']].map(function (x) { return { say: 'Not a crate!', if: function (Q) { return Q.looked(x[0]); }, do: function (Q) { Q.place(x[1], '#' + x[0]); } }; }),
      [{ say: 'Nobody will miss this one.', if: function (Q) { return Q.looked('F'); }, do: function (Q) { Q.item('i32'); } }]),
    win: function (Q) { return Q.goods() >= 5; }, unlock: [], reward: { gold: 10 } });

  add(21, { n: 'Four Bad Rooms', act: 3, side: 1, look: 'chapel', place: 'Empty storehouses', kind: 'Beat 4 tide thralls', mins: 35, goal: { t: 'pub', text: 'Defeat the 4 tide thralls' }, note: 'One hides until the tables are broken. One hardens its spiders. Near the last, every step hurts.',
    intro: ['A merchant pays well to have his storehouses emptied. He will not say of what.', 'Your teeth ache as soon as you touch the door.'],
    outro: ['Your head clears. The merchant pays through a crack in the door and does not come out.'],
    lines: { start: ['Lamp: Four of them. They are bending the rooms.', 'Warden: Three doors. One at a time.'], door: [['Ringer: One room of many. Next.'], ['Ratter: I do not like it here either.'], ['Lamp: Another. I feel it in my knees.'], ['Lamp: Every step hurts. Be quick or stand still.']] },
    foes: { c: 'thrall 1n / 1n / 1e', d: 'thrall 1n / 1n / 1e; spiderA 2e / 3e / 4e', e: 'thrall 1n / 1e / 1e' }, legend: { 1: { rm: 1 }, 2: { rm: 2 }, t: { tr: 11 }, p: P, q: W, g: thing('Table', 'table', function (L, C) { return 2 * C - 1; }) },
    map: ['   .S.S.    ', '  .S.1.S.   ', '#####..#####', 'g..#....#...', '.2gD....D.c.', 'g..#.o..#...', '..g#....##D#', 'g..#.p..#.e.', '####D####...', '.d..d.. #.^.', '..o...d.#..t', '.d..q.d.    ', ' ...d..     '],
    rules: [{ say: 'The last table breaks. It was hiding there.', if: function (Q) { return Q.open(2) && !Q.left('table'); }, do: function (Q) { Q.place('thrall 1n / 1e / 1e', '#last'); } },
      { say: 'The spiders lose their hard shells.', if: function (Q) { return Q.open(4) && !Q.foesIn('thrall', 4, 1); }, do: function (Q) { Q.become('spiderA', 'spider'); } }],
    steps: function (Q) { return Q.open(5) && Q.foesIn('thrall', 5, 1) ? { room: 5, dmg: Math.floor(Q.L / 2) } : null; },
    win: function (Q) { return Q.killed('thrall') >= 4; }, unlock: [], reward: { gold: 15 } });

  add(22, { n: 'A Letter from Home', act: 3, side: 1, hero: 'warden', boss: 'matron', look: 'loom', place: 'The moor road', kind: 'Beat them all', mins: 30, goal: { t: 'kill', text: 'Defeat every foe' }, note: 'The Matron sheds spiders every round and shrinks with each. If the Wickwarden drops out, you lose.',
    intro: ['The letter has no words. It is a drawing of a lamp, put out.', 'The Warden folds it very small. They have sent somebody, then.'],
    outro: ['Under the wax there is nobody at all. The Warden takes the seal from her neck and keeps it, or perhaps throws it away later.'],
    lines: { start: ['Warden: This one is mine. You may help.', 'Ratter: She is dropping spiders. She is made of spiders!'], boss: 'Matron: They miss you at home, little lamp.' },
    roomOf: { b: 1 }, foes: { a: 'spider 2e / 4n+1e / 2n+3e', b: 'banditB 2n / 1n+1e / 2e' }, legend: { W: { boss: 'matron' } },
    map: ['  .S..S.   ', ' .S....S.  ', ' ...o...   ', '.a..:..a.  ', '..o...o..  ', '.a..W..a.  ', '...a...:.  ', '.o...o..   ', ' b......b  '],
    rules: [{ on: 'start', every: 1, if: function (Q) { return Q.round > 1 && Q.foes('matron') > 0; }, do: function (Q) { Q.wound('matron', Math.floor(Q.C / 2)); Q.place('spider 2n / 1n+1e / 2e', '#matron'); } }],
    lose: function (Q) { return Q.out('warden') && 'The Wickwarden is down.'; }, unlock: [], reward: { item: 'i33' } });

  add(23, { n: 'The Ring', act: 3, side: 1, hero: 'ringer', arena: 7, look: 'belfry', place: 'The market square', kind: 'One fights, the others cheer', mins: 25, goal: { t: 'pub', text: 'Beat all three rounds of the contest' }, note: 'The side with more fans hits harder: half the difference. A foe that hurts the Bellringer turns a fan away. The others stand behind the fans: strike or heal a red fan to win him back. If they hurt a foe themselves, a fan turns away. Two blue fans at most stay for the second round, none for the third. If the Bellringer drops out, you lose.',
    intro: ['A contest in the square: one fighter, three rounds, one prize. The Bellringer\'s name is on the list already.', 'It is on the list four times.'],
    outro: ['The crowd carries the Bellringer twice round the fountain and drops them only once.'],
    lines: { start: ['Ringer: Hello, everyone! Hold my drink. No, you. No, you!', 'Ratter: We are up here with the pies. Hit him left!'] },
    foes: { a: 'mother 2n+2e' }, legend: { R: { rm: 1, me: 1 }, F: { fan: 1 } },
    map: [' .aBEa.. ', '..C.o.C..', '.a.....a.', '..o...o..', '.........', '...o.o...', '  ..R..  ', 'oFFFFFFFFo', '.S.S..S.S.', ' ........ '],
    rules: [{ on: 'start', say: 'Second round!', if: function (Q) { return !Q.foes(); }, do: function (Q) { Q.place('spider 2n', 'C'); Q.place('bandit 1e', 'B'); } }, { on: 'start', say: 'Last round. It is made of stone.', if: function (Q) { return Q.fired(0) && !Q.now(0) && !Q.foes(); }, do: function (Q) { Q.place('ogre 1e', 'E'); } }],
    lose: function (Q) { return Q.out('ringer') && 'The Bellringer is down.'; }, win: function (Q) { return Q.fired(1) && !Q.foes(); }, unlock: [], reward: { item: 'i34' } });

  add(24, { n: 'Three Wards', act: 3, side: 1, hero: 'lamp', look: 'void', place: 'Black sand by the sea', kind: 'Guard the wards', mins: 35, goal: { t: 'pub', text: 'Keep the 3 wards standing. Beat every wave' }, note: 'If one ward falls, or the Lamplighter drops out, you lose. Whoever stands on the black sand when a round ends is hurt. You may lose cards to save a ward.', sand: 4,
    intro: ['There is a beach where the sand is black and the wind has teeth. The Lamplighter plants three lamps in it.', 'Then the wind stands up.'],
    outro: ['The wind lies down. The Lamplighter stays behind a while, to be sure, or to say goodbye.'],
    lines: { start: ['Lamp: Three lamps. If one goes out, this all comes to town.', 'Warden: Then none goes out. Take a side.'] },
    foes: { a: 'hush 2n / 3n / 4n; thrall 2n / 3n / 2n+1e' }, legend: { g: thing('Ward lamp', 'ward', function (L) { return 2 * L + 4; }, { ours: 1 }) },
    map: ['A...a..C..B', '..a....a...', '..o.....o..', '.a..SS..a..', '...g..g....', '..S....S...', '....SgS....', 'E.o....o..E', '...a.a.....', 'A.........B'],
    rules: [{ on: 'start', say: 'The wind stands up again.', if: function (Q) { return Q.round > 1 && !Q.foes(); }, do: function (Q) { Q.place('hush 2n / 2n / 2e', 'A'); Q.place('hush 2n / 2e / 2e', 'B'); Q.place('thrall 1n / 1e / 1e', 'C'); } },
      { on: 'start', say: 'One last time.', if: function (Q) { return Q.fired(0) && !Q.now(0) && !Q.foes('thrall'); }, do: function (Q) { Q.place('thrall 1n / 1e / 1e', 'C'); Q.place('thrall 2n / 2n / 2e', 'E'); } },
      { on: 'end', every: 1, if: function () { return true; }, do: function (Q) { Q.sand(1 + Math.ceil(Q.L / 2)); } }],
    lose: function (Q) { return Q.gone('ward') ? 'A ward lamp went out.' : Q.out('lamp') && 'The Lamplighter is down.'; }, win: function (Q) { return Q.fired(1) && !Q.foes(); }, unlock: [], reward: { item: 'i35' } });

  add(25, { n: 'Bring the House Down', act: 3, side: 1, hero: 'ratter', hard: { monk: 1 }, look: 'foundry', place: 'A condemned house', kind: 'Wreck it and get out', mins: 40, goal: { t: 'pub', text: 'Break all 12 pillars, then every hero to the EXIT' }, note: 'When a room\'s pillars are gone, it falls at the end of the round, doors and all: 10 damage to every hero inside. Monks only die with their room. If any hero drops out, you lose.',
    intro: ['The Ratcatcher\'s old boss has a house that needs to stop being a house.', 'Three crews have tried. They all say the walls sang.'],
    outro: ['Dust, a long groan, and then a very nice view of the harbour.', 'The monks go up with the dust. One of them waves.'],
    lines: { start: ['Ratter: Twelve pillars. Start at the back, or you will be under it.', 'Warden: Nobody stands about when it cracks.'], door: [['Lamp: They cannot be hurt. They are part of the house.'], ['Ringer: How many more rooms? Lovely!'], ['Ratter: This is the back. We start here.']] },
    foes: { a: 'monk 1n / 2n / 2n', b: 'monk 1n / 1n / 2n; bandit 1n / 2n / 2n; rat 2n+1e / 5n / 2n+3e', c: 'monk 1e / 1n+1e / 2n+1e', d: 'monk 1n / 1n / 2n; rat 2n+1e / 1n+3e / 4e' }, legend: { g: thing('Pillar', 'pillar', function (L, C) { return L + C; }) },
    map: ['  XXXXX  ', ' .SSSSS. ', ' g.a.a.g ', '####D####', ' .g.g.bb ', 'b..g.g..b', ' bb.b.bb ', '####D####', ' .gc.cg. ', '....c....', '####D####', ' .gg.gg. ', 'd.d...d.d', ' .d...d. '],
    rules: [1, 2, 3, 4].map(function (n) { return { on: 'end', say: 'The room gives way!', if: function (Q) { return Q.open(n) && !Q.leftIn('pillar', n); }, do: function (Q) { Q.collapse(n, 10); } }; }),
    lose: function (Q) { return Q.out() && 'One of you did not make it.'; }, win: function (Q) { return Q.gone('pillar') >= 12 && Q.allOut(); }, unlock: [], reward: { item: 'i36' } });

  // what each of the first five adds, in the order of the published learning book; the engine leaves out what is not taught yet (pubcamp.js)
  D.PUB_TEACH = {
    1: ['Your turn', ['Pick <b>2 cards</b>. The first one you pick says when you act: low numbers go first.', 'On your turn play the <b>top</b> of one card and the <b>bottom</b> of the other. Any top can be Attack 2, any bottom Move 2.', 'Every attack turns a luck card. These foes all act on 50: walk 1, hit for 2.', 'Out of cards? A <b>short rest</b> brings the played ones back and loses one.']],
    2: ['Foes with cards, traps and coins', ['Foes now turn a card each round. It says when they act and what they do.', 'A <b>trap</b> hurts whoever steps in. Foes walk round it.', 'End your turn on a coin or a chest to take it.', 'When you are hurt you may <b>lose a card</b> instead of the hit points.']],
    3: ['Conditions, long rest, XP', ['Rubble costs 2 moves.', '<b>Poison</b>: every hit does 1 more. <b>Wound</b>: 1 damage each turn. Healing removes both.', 'A <b>long rest</b> takes your whole turn: choose the card you lose, heal 2, your things are ready again.', 'Some cards give <b>XP</b>. 45 XP is level 2.']],
    4: ['Elements, things to break, secret goals', ['You have your full hand now.', 'Some cards call an <b>element</b>. It is strong next round, then weak, then gone. Other cards use it up for a bonus.', 'Things with a hit point number can be broken. Conditions do nothing to them.', 'Each hero has a <b>secret goal</b>: win and meet it for 1 check. 3 checks are a perk.']],
    5: ['Your first boss', ['The boss turns cards of its own: most say Special 1 or 2.', 'Some conditions do nothing to a boss.', 'Beat the boss and you win, whoever else is standing.', 'The three new X cards are odd ones. Leave them behind if you are not sure.']]
  };

  // ----- chests by number, foe variants, starter decks -----
  D.CHEST = { 1: { xp: 10 }, 2: { item: 'i31' }, 3: { xp: 15 }, 4: { gold: 5 }, 5: { check: 1 }, 6: { gold: 10 }, 7: { gold: 5 }, 8: { dmg: 3, cond: 'poi' }, 9: { gold: 5 }, 10: { item: 'i27' }, 11: { item: 'i30' }, 12: { gold: 5 }, 13: { gold: 5 }, 14: { coins: 3 }, 15: { check: 1 }, 16: { item: 'i14' }, 99: {} };
  function c(i, a, sh) { var o = { i: i, a: a }; if (sh) o.sh = 1; return o; }
  D.MDECK.bandit0 = [c(50, 'm+0, a+0')];
  D.MDECK.bandit1 = [c(85, 'd0 push1 all, a+1 r2', 1), c(36, 'm+0, a-1 r2'), c(59, 'a+0 r2 t2'), c(50, 'm+0, a+0')];
  D.MDECK.acolyte1 = [c(46, 'a+1 r2 mud'), c(19, 'm+0, a-1 crs'), c(77, 'm-1, a-1 poi'), c(27, 'h1, m+1, a-1 r2', 1)];
  D.MDECK.spider1 = [c(33, 'j+1, a+0 t2'), c(18, 'j+1, a-1, rnd:dis:1'), c(58, 'm-1, a+1 imm'), c(43, 'j+1, a-1 all', 1)];
  D.MDECK.banditB = [c(85, 'd0 push1 all, a+1 r2', 1), c(36, 'a-1 r4'), c(59, 'a+0 r3 t2'), c(50, 'a+0 r3'), c(30, 'h3', 1), c(70, 'a-1 r3 dis'), c(77, 'a+0 r3 wnd'), c(20, 'a+0 r4, trap3')];
  function kin(id, of, n, tip, change) { D.MON[id] = Object.assign({}, D.MON[of], { n: n, tip: tip, of: of, deck: of }); D.STAT[id] = D.STAT[of].map(function (side, e) { return side.map(function (s, L) { return change(Object.assign({}, s), L, e); }); }); }
  var HP = [[1, 2, 3, 3, 4, 5, 6, 9], [2, 4, 6, 7, 10, 12, 13, 17]];
  kin('spiderA', 'spider', 'Hardened Spider', 'A shell like iron while its master lives. Hitting it hurts you.', function (s, L, e) { s.hp = HP[e][L]; s.shd = L + 2; s.ret = L; return s; });
  kin('banditB', 'bandit', 'Saltknife Archer', 'Stands still and shoots far.', function (s) { s.mv = 0; return s; }); D.MON.banditB.deck = 'banditB';
  kin('motherC1', 'mother', 'Rat Mother', 'Something flutters inside. When it dies it leaves a bat of its own rank.', function (s) { delete s.boom; return s; }); D.MON.motherC1.leaves = 'bat';
  kin('motherC2', 'mother', 'Rat Mother', 'Bursts when it falls. Whoever dies of the burst leaves an elite hush.', function (s) { return s; }); D.MON.motherC2.imps = 1;

  S.forEach(function (s) { s.legend = s.legend || {}; s.ev = []; D.SCEN[s.id] = s; });
  D.PUB_LIST = S;
})(typeof window !== 'undefined' ? window : globalThis);
