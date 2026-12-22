// Wickdeep scenarios: maps of our own design. Story, cast, choices and the campaign map live in story.js.
// Map key (one character per hex, odd rows sit half a hex to the right): ' ' or '#' wall, '.' floor, 'S' hero start, 'D' door,
// 'o' pillar/crate (blocks), '^' trap, '~' brine (hurts a little), ':' rubble (2 moves), '$' coin, 'T' treasure, 'X' exit,
// letters = monsters from the legend: n:[2 heroes, 3 heroes, 4 heroes] with 'n' normal, 'e' elite, '-' none.
// Uppercase legend letters: B boss, A objective to smash, W/H/N a story ally (escort / protect).
// Objects, special floors, regions (reg) and surprises (ev): REGIONS.md. place / kind / mins: what the journey map says.
// Scenario fields: goal {t: kill|reach|loot|escape|survive|objs|boss|escort|protect|light|hunt|free}, intro [lines], outro, lines {door: [..], boss: '..'},
// unlock [ids], unlockIf {flag: [ids]} (opened once the flag is set), needs 'flag' (locked without it), side: 1 (optional side quest).
(function (g) {
  'use strict';
  var D = g.WDD;
  function M(m, a, b, c) { return { m: m, n: [a, b, c] }; }
  var S = [];
  function add(o) { o.id = S.length + 1; S.push(o); }

  // ===== ACT I · The Candles Fail: the cellars, the drain, the salt stair, the vats =====
  // place / kind / mins: what the journey map says about it before you go. ev = the surprise in the middle (REGIONS.md).
  // lines.door: one entry per door in the order they open; an entry may be a list, the first line whose hero is in the party is said.
  add({ n: 'The Candle Cellar', act: 1, reg: 'wax', place: 'Under the candle shop', kind: 'Clear the cellar', mins: 25, goal: { t: 'kill', text: 'Defeat every monster' },
    intro: ['Wren: Every candle in town went out at the same minute. Mine too, and I was holding it.', 'Wren: The wax cellar is under my shop. Something down there is still walking about.'],
    outro: ['Wren: Rats, a wight, and a drain that hums. That is three things more than I pay rent for.', 'Wren: Did it really still have its broom?'],
    lines: { start: ['Warden: Stay near a flame. You hit better when you can see your own hands.', 'Ringer: My bell rang just now. I did not touch it.'],
      door: [['Ratter: Nine tails in there. Ten, if you count what the wight is stepping on.', 'Warden: It is sweeping. Why is it sweeping?'], ['Lamp: The draught comes from here. It smells of low tide.', 'Wren: That drain was bricked up before I was born.']] },
    ev: [{ on: 'kills', n: 3, say: 'Wren: The flames! Something is breathing up through the drain!', do: [['snuff'], ['spawn', 'rat', 'n', 'z']] }],
    map: ['  ..SS.   ', ' .S..C..  ', ' ..o..S.  ', '####D#### ', ' .a.....  ', '..o.o.b.. ', '.c..o..c. ', '..o.n..o. ', '##D###D## ', '  .....   ', ' .e.z.$.  ', '  ..d..   '],
    legend: { C: { ob: 'candle', lit: 4 }, c: { ob: 'candle' }, n: { ob: 'note', id: 'n01' }, z: { mark: 'z' }, a: M('rat', 'n', 'n', 'e'), b: M('wight', 'n', 'n', 'e'), d: M('wight', 'e', 'e', 'e'), e: M('bat', '-', 'n', 'n')  },
    unlock: [2, 25], reward: { gold: 5 } });

  add({ n: 'Rat Run', act: 1, reg: 'locks', place: 'The town drain', kind: 'Get out the far end', mins: 20, goal: { t: 'reach', text: 'Reach the drain mouth (EXIT)' },
    intro: ['Wren: The hum goes down the old drain and out to the marsh.', 'Wren: Follow it. The water is quick, so let it carry you when you like where it is going.'],
    outro: ['At the drain mouth: a boat with no name, and men loading crates of Abbey salt by one covered lantern.'],
    lines: { start: ['Ratter: Rats run from fire, cats and tax. These ran from a sound.', 'Lamp: The left tunnel is quick and wet. The right one is dry and has teeth in it.'],
      door: [['Ringer: Hear that? A bell, a long way down. Mine answers it.', 'Warden: Boots together. The floor moves.'], ['Ratter: A nest that size pays my rent until spring.', 'Lamp: Something large is asleep. Something small is not.'], ['Wren: Salt on the wind. That is the marsh.']] },
    ev: [{ on: 'round', n: 4, say: 'Warden: The water has turned. Somebody opened a sluice!', do: [['flip'], ['spawn', 'spider', 'n', 'z']] }],
    map: ['  .S.S.   ', ' .Sw.S..  ', ' ..v.o..  ', ' o.w..a.  ', '##D###D## ', ' .w.#.... ', ' .v.#.b..o', ' ow.#..o. ', ' .v.#.l$. ', ' .wz#.... ', '##D###D## ', ' ..w..d.  ', '...v.o... ', ' c.w...XX ', '  .v..XX  '],
    legend: { w: { cur: 4 }, v: { cur: 5 }, l: { ob: 'lever', flip: 1 }, z: { mark: 'z' }, a: M('rat', 'n', 'n', 'n'), b: M('mother', 'n', 'n', 'e'), c: M('spider', 'n', 'n', 'e'), d: M('spider', '-', 'n', 'n') },
    unlock: [3, 5], reward: { gold: 5, items: ['i02', 'i11'] } });

  add({ n: 'The Salt Stair', act: 1, reg: 'salt', place: 'The smugglers\' stair', kind: 'Take both chests', mins: 25, goal: { t: 'loot', n: 2, text: 'Take both salt chests' },
    intro: ['Hobb: That is my salt. I stole it honestly.', 'Wren: The Abbey ordered forty crates of it last week. Nobody salts that much fish.'],
    outro: ['Hobb: All right. All right! You have me, you have the salt, and I have a bad knee.', 'Hobb: The Abbey pays me in coins that have been under water. Ask yourself how long.'],
    lines: { start: ['Ratter: Barrels, a steep stair, and men standing at the bottom. I love this job.', 'Warden: One push goes further here. For them, and for us.'],
      door: [['Hobb: Lads! Company on the stair! Look poor!'], ['Hobb: Not that door. That is the, ah, the other salt.']] },
    treasure: [{ gold: 10 }, { item: 'i09' }],
    ev: [{ on: 'chest', n: 1, say: 'Hobb: She has the box! Cut the ropes, cut the ropes!', do: [['rubble', 'r'], ['spawn', 'bandit', 'n', 'z'], ['spawn', 'crab', 'n', 'y']] }],
    map: ['   .S.S.  ', '  .S..S.  ', '  .k..k.  ', '  ##D##   ', '  .r....  ', ' ..k.a..  ', '.r...ok.. ', '..b..a..T ', '.o..y..r. ', '##D####D# ', '...o.k..  ', ' .c...z.. ', ' .T.o.d.. ', '  .....   '],
    legend: { k: { ob: 'barrel' }, r: { mark: 'r' }, z: { mark: 'z' }, y: { mark: 'y' }, a: M('bandit', 'n', 'n', 'e'), b: M('crab', 'n', 'e', 'e'), c: M('lancer', '-', 'n', 'n'), d: M('bandit', 'n', 'n', 'n') },
    unlock: [4], reward: { gold: 10 } });

  add({ n: 'Mother Tallow', act: 1, boss: 'matron', reg: 'wax', place: 'The candle vats', kind: 'Boss', mins: 30, goal: { t: 'boss', text: 'Defeat Mother Tallow' },
    intro: ['Wren: The vats were shut the year I was born. There is a light under the door.', 'Matron: Come in, come in. Wipe your feet. The little ones have just been poured.'],
    outro: ['Matron: Foolish lights. Who did you think was keeping them lit?', 'Wren: I counted what is left on the shelves. Eleven days.'],
    lines: { start: ['Lamp: These moulds are the size of people. They are people.', 'Warden: Light the stands before you go near her. We need to see.'],
      door: [['Matron: Hush now. Mother has guests.'], ['Lamp: Her ledger. A hundred years of wax, and every page signed for.']], boss: 'Matron: So thin, all of you. I could make such good candles.', half: 'Matron: I kept you warm! Every winter! Every one of you!' },
    ev: [{ on: 'bosshp', n: 50, say: 'Matron: Children! Put out the lights and come to Mother!', do: [['snuff'], ['spawn', 'wight', 'n', 'z']] }],
    map: ['  ..S.S..  ', '  .S...S.  ', '   ..C..   ', '#####D#####', ' ..v...v.. ', '.c.o...o.c.', ' ...o.o... ', '.x...B...z.', ' ..o...o.. ', '.c...w...c.', '####D#D####', '    ...    ', '   .Tq.    '],
    legend: { B: { boss: 'matron' }, C: { ob: 'candle', lit: 4 }, c: { ob: 'candle' }, z: { mark: 'z' }, x: Object.assign({ if: 'broom' }, { ally: 'sweeper' }), q: { ob: 'note', id: 'n02' }, w: M('wight', 'n', 'n', 'e'), v: M('mole', '-', 'n', 'n') },
    unlock: [6], reward: { gold: 15, items: ['i03', 'i06', 'i22'] } });

  add({ n: 'The Bell Foundry', act: 1, side: 1, reg: 'foundry', place: 'The bell yard', kind: 'Hold out', mins: 20, goal: { t: 'survive', n: 6, reinf: 1, text: 'Hold the foundry for 6 rounds' },
    intro: ['Wren: My father cast every bell in the county in this yard. Then one night he stopped, and would not say why.', 'Wren: His moulds are in the back. Keep whatever is nesting here off me while I dig.'],
    outro: ['Wren: Two moulds. One for the Abbey bell, and one exactly like it that nobody ever ordered.'],
    lines: { start: ['Ringer: May I? Please? The big one.', 'Warden: Ring it and they drop. Ring it and more of them come. Choose your moment.'] },
    ev: [{ on: 'round', n: 3, say: 'Wren: The roof! Mind the roof!', do: [['rubble', 'r'], ['spawn', 'ogre', 'n', 'z']] }],
    map: ['...b...  ', '.g...o.  ', '..rr.a.. ', '.~~.~~.z ', '.a....b. ', '#D####D# ', '..S.S..  ', '.o....g. ', ' .S.S..  ', '  .$..   '],
    legend: { g: { ob: 'bell' }, r: { mark: 'r' }, z: { mark: 'z' }, a: M('bat', 'n', 'n', 'e'), b: M('archer', 'n', 'n', 'e') },
    unlock: [], reward: { gold: 15, items: ['i05', 'i14'] } });

  // ===== ACT II · Saltmere Locks: the Abbot's bell =====
  add({ n: 'The Drowned Chapel', act: 2, goal: { t: 'escort', text: 'Get Sister Wren to the far stair (X)' },
    intro: ['Wren: The Abbot wrote to me. He says the chapel is safe.', 'Wren: Walk me to the far stair. I want to see him myself.'],
    outro: 'Wren: The monks were singing under the water. Corvane is not praying. He is calling.',
    lines: { door: ['Wren: Those are our monks. Their eyes are wrong.', 'Wren: I hear the bell again. Hurry.'] },
    map: ['...S.S...#..........', '..~.S.SW~D..a.h.....', '..~.....~#~........~', '...o.o...#~..k....XX', '##D#######.......XXX', '.......  ', '..h.m..  ', '.~...~.  ', '..m.$..  '],
    legend: { W: { ally: 'wren' }, a: M('monk', 'n', 'n', 'e'), h: M('hush', 'n', 'n', 'n'), m: M('nun', '-', 'n', 'e'), k: M('monk', 'e', 'e', 'e') },
    unlock: [9], unlockIf: { hobb: [7], abbey: [8] }, reward: { gold: 10, items: ['i15', 'i24'] } });

  add({ n: "Hobb's Barge", act: 2, needs: 'hobb', goal: { t: 'protect', n: 5, text: 'Keep Old Hobb alive for 5 rounds' },
    intro: ['Hobb: You spared me, so I owe you. The Abbey wants me dead now.', 'Hobb: Hold the lock till the tide turns. Then we sail.'],
    outro: 'Hobb: The tide turned, and so did I. Corvane drowned the old abbey on purpose. I rowed the boat.',
    lines: { door: ['Hobb: Saltknives! My old crew, bought by the Abbey.'] },
    map: ['..a..h..a..', '.~...~...~.', '..h..b..h..', '#####D#####', '...o...o...', '.S.S.H.S.S.', '...........', '...$...$...'],
    legend: { H: { ally: 'hobb' }, a: M('bandit', 'n', 'n', 'e'), h: M('hound', 'n', 'n', 'n'), b: M('lancer', 'n', 'n', 'n') },
    unlock: [10], reward: { gold: 15, items: ['i26'] } });

  add({ n: 'Raid on the Locks', act: 2, needs: 'abbey', goal: { t: 'kill', text: 'Break the smuggler crew' },
    intro: ['The Abbey hanged Hobb. His crew swore revenge on you.', 'They hold the canal locks. Clear them out.'],
    outro: 'In the crew chest: drowned coin, stamped with the Abbot\'s seal. He paid them all.',
    lines: { door: ['Saltknife: For Hobb! Cut the lamp-bearers!'] },
    map: ['S.S.S.S.....', '..$.......o.', '####D#######', '....a..~~.oq', '...o...~~...', '.m.....~~.p.', '######D#####', '  .h.....a.  ', '  ..b.o.....', '  ......h..  '],
    legend: { a: M('bandit', 'n', 'n', 'e'), h: M('hound', '-', 'n', 'e'), q: M('hound', 'e', 'n', 'e'), b: M('bandit', 'n', 'n', 'n'), p: M('bandit', '-', 'n', 'n'), m: M('mimic', '-', 'n', 'n') },
    unlock: [10], reward: { gold: 20, items: ['i26'] } });

  add({ n: 'Loom Hollow', act: 2, side: 1, goal: { t: 'kill', text: 'Burn out the spider nest' },
    intro: ['Wren: The weavers of Saltmere vanished.', 'Wren: Their looms are full of webs. Something big is weaving.'],
    outro: 'Under the webs: the missing weavers, alive. They give you their best cloth.',
    lines: { door: ['The webs twitch. Something heard you.'] },
    map: ['  .S.S.S.  ', ' ...S..... ', ' ..o...o.. ', '####D######', '.s.:::.s...', '..o.....o..', '.:.z.^.u.:.', '..:.....:..', '#####D#####', ' ..u...s.. ', ' ...s.u... '],
    legend: { s: M('spider', 'n', 'n', 'e'), z: M('mole', 'n', 'n', 'e'), u: M('ooze', '-', 'n', 'e') },
    unlock: [], reward: { gold: 10, items: ['i27'] } });

  add({ n: 'The Ash Choir', act: 2, goal: { t: 'objs', n: 3, text: 'Smash the three ash altars (A)' },
    intro: ['Corvane: Children of the lamp. Turn back. The tide forgives.', 'Wren: His altars burn the bell-hymns. Smash them.'],
    outro: 'Corvane: You break my choir, I raise another. Come to my bell, then.',
    lines: { door: ['Acolyte: The Abbot sees you, lamp-bearer.'] },
    map: ['..S.S.S..', '.S...$...', '###D#####', '.a...A..c', '..o...o..', 'A..d...b.', '..o...o..', '.b...A..c', '...^.^...'],
    legend: { A: { obj: { n: 'Ash Altar', hp: 5, per: 3 } }, a: M('acolyte', 'n', 'n', 'e'), b: M('acolyte', '-', 'n', 'e'), c: M('nun', '-', 'n', 'e'), d: M('wight', 'n', 'n', 'e') },
    unlock: [11], reward: { gold: 15, items: ['i29'] } });

  add({ n: 'The Knell Engine', act: 2, boss: 'engine', goal: { t: 'boss', text: 'Silence the Knell Engine' },
    intro: ['Wren: That is it. The bell that wakes the drowned.', 'Corvane: Every ring, another soul for the tide. Ring on!'],
    outro: 'The Engine shudders and stops. Its great bell hangs by one chain.',
    lines: { door: ['The bell swings toward you. The floor shakes.'], boss: 'Corvane: My Engine never stops. It rings for you now.' },
    map: ['   ..S.S..   ', '  ..S...S..  ', '  .........  ', '######D######', '.a.o.....o.b.', '...:..B..:...', '.^...o.o...^.', '..c.......c..', '...$.....$...'],
    legend: { B: { boss: 'engine', hpx: 0.5 }, a: M('archer', 'n', 'n', 'e'), b: M('archer', '-', 'n', 'e'), c: M('crab', '-', 'n', 'n') },
    unlock: [], unlockIf: { free: [12], smash: [14] }, reward: { gold: 20 } });

  // ===== ACT III · Lantern Hill: the Drowned Abbot =====
  add({ n: 'The Choir Road', act: 3, needs: 'free', goal: { t: 'escort', text: 'Lead Brother Ansel to the gate (X)' },
    intro: ['Ansel: The bell rang backwards. I woke up. I remember my name.', 'Ansel: I know the Abbot\'s secret door. Walk me there.'],
    outro: 'Ansel: Corvane keeps his journal in the library. It says where he hides his heart.',
    lines: { door: ['Ansel: Brothers, stop! It is me!', 'Ansel: The gate. Nearly there.'] },
    map: ['S.S..N#..........', '.S.S..D.o.....o..', '......#.:::....bXX', '..$...#..b...o..X', '......#o..^......', '......#...a..a.y.'],
    legend: { y: M('nun', '-', 'n', 'n'), N: { ally: 'ansel' }, b: M('bat', 'n', 'n', 'e'), a: M('monk', 'e', 'n', 'n') },
    unlock: [13], reward: { gold: 15 } });

  add({ n: "The Abbot's Library", act: 3, needs: 'free', goal: { t: 'loot', n: 3, text: 'Find the three journal chests (T)' },
    intro: ['Ansel: Three locked chests. The journal is split between them.', 'Wren: Quick. The books are bleeding sea water.'],
    outro: 'The journal: Corvane sold the abbey to the Unlit for one more life. His heart is in the crypt font.',
    lines: { door: ['Hush... hush... (the books whisper your names)'] },
    treasure: [{ gold: 20 }, { item: 'i22' }, { gold: 20 }],
    map: ['S.S.S.#.T..m..', '.S....D..o..o.', '..$...#.m....j', '......#..h..T.', '##D###########', '.....o.o.  ', '.k....T..  ', '...h.....  '],
    legend: { m: M('monk', 'n', 'n', 'e'), h: M('hush', '-', 'n', 'n'), j: M('bat', 'n', 'n', 'n'), k: M('monk', '-', 'n', 'e') },
    unlock: [16], reward: { gold: 15 } });

  add({ n: 'The Ink Wells', act: 3, needs: 'smash', goal: { t: 'kill', text: 'Clear the ink wells' },
    intro: ['The smashed bell sank into the ink wells.', 'Wren: The ink is moving. It wants the bell back.'],
    outro: 'Wren: The last ooze dragged a key out of the ink. The cloister key.',
    lines: { door: ['The ink rises in thick black ropes.'] },
    map: ['S.S.S.S#........', '.......D..u..u..', '.o.$.o.#.~~..~~.', '.......#..y..h..', '#######D########', ' .h..~~..u.. ', ' ..~~..u..~. ', ' ..z..$..... '],
    legend: { z: M('mole', '-', 'n', 'e'), u: M('ooze', '-', 'n', 'e'), y: M('ooze', 'n', 'n', 'e'), h: M('hush', 'n', 'n', 'e') },
    unlock: [15], reward: { gold: 15 } });

  add({ n: 'The Ghoul Cloister', act: 3, needs: 'smash', goal: { t: 'survive', n: 6, text: 'Hold the cloister for 6 rounds' },
    intro: ['Corvane: You broke my bell. Now my chained brothers will break you.', 'Wren: Hold the door until the bells of Wickdeep answer.'],
    outro: 'Wickdeep\'s bells ring across the marsh. The ghouls fall still. The crypt is open.',
    lines: { door: ['Chains drag on stone. Many chains.'] },
    map: ['..g..m..g..', '.~...o...~.', '..m..g..k..', '#####D#####', '...o...o...', '.S.S...S.S.', '...........', '...$...$...'],
    legend: { g: M('ghoul', 'n', 'n', 'e'), m: M('nun', '-', 'n', 'n'), k: M('monk', 'n', 'n', 'n') },
    unlock: [16], reward: { gold: 15 } });

  add({ n: 'The Drowned Abbot', act: 3, boss: 'abbot', goal: { t: 'boss', text: 'Defeat Abbot Corvane' },
    intro: ['Corvane: I gave the abbey to the tide so I would never die.', 'Corvane: Kneel, and you can live forever too.'],
    outro: 'Corvane: You fools... the Unlit was never mine to hold... It is coming up.',
    lines: { door: ['Corvane: Brothers! Drown the light!'], boss: 'Corvane: Let the sermon begin.' },
    map: ['  ..S.S.S..  ', '  ...S.....  ', '######D######', '.~~..k...~~..', '.~...o.o...~.', '..k...B...k..', '.~...^.^...~.', '.~~.......~~.', '...$.....$...'],
    legend: { B: { boss: 'abbot', hpx: 0.6 }, m: M('monk', 'n', 'n', 'e'), k: M('nun', '-', 'n', 'n') },
    unlock: [18], unlockIf: { hobb: [17] }, reward: { gold: 25, items: ['i23'] } });

  add({ n: 'The Bilge Kennels', act: 3, side: 1, needs: 'hobb', goal: { t: 'kill', text: 'Free the kennels' },
    intro: ['Hobb: My old kennels. The Abbey turned my dogs into monsters.', 'Hobb: Put them down gentle. Then take my stash.'],
    outro: 'Hobb: Good dogs, once. Take the stash. You earned it twice over.',
    lines: { door: ['Hobb: Easy, girl. Easy... no. She bites.'] },
    map: ['  .S.S.S.  ', ' ...S..... ', '####D######', '.h..~~..q..', '..o....o...', '.q..b...h..', '...~~..r...', '#####D#####', ' .q.....m. ', ' ...$..... '],
    legend: { h: M('hound', 'n', 'n', 'e'), q: M('hound', '-', 'n', 'e'), b: M('bandit', 'n', 'n', 'n'), r: M('bandit', '-', 'n', 'n'), m: M('mimic', 'n', 'n', 'e') },
    unlock: [], reward: { gold: 30, items: ['i30'] } });

  // ===== ACT IV · The Last Candle: the Unlit =====
  add({ n: 'The Tide Steps', act: 4, goal: { t: 'survive', n: 7, text: 'Hold the steps for 7 rounds' },
    intro: ['The sea climbs the abbey steps, black and cold.', 'Wren: Hold here while Wickdeep lights every lamp it has.'],
    outro: 'Lamps burn all along the shore. The tide stalls. Behind it, the catacombs.',
    lines: { door: ['The water hisses where your lamps shine.'] },
    map: ['.t..u..t..', '..~~.c~~..', '.u..t...u.', '####D#####', '..o....o..', '.S.S..S.S.', '..........'],
    legend: { t: M('thrall', 'n', 'n', 'e'), u: M('ooze', 'e', 'n', 'n'), c: M('crab', '-', 'n', 'e') },
    unlock: [19], unlockIf: { free: [22] }, reward: { gold: 20 } });

  add({ n: 'The Wax Catacombs', act: 4, goal: { t: 'objs', n: 2, text: 'Smash both wax idols (A)' },
    intro: ['Wren: Mother Tallow made idols of the drowned.', 'Wren: They feed the Unlit. Smash them.'],
    outro: 'The idols melt. Up above, the last belfry stands dark.',
    lines: { door: ['Something laughs like Mother Tallow. It cannot be.'] },
    map: ['S.S.S.S#.....', '.......D.w.A.', '..$....#...w.', '#######D#####', ' .x..g..w.. ', ' ...o..A... ', ' .g...r..w. '],
    legend: { A: { obj: { n: 'Wax Idol', hp: 4, per: 2 } }, w: M('wight', '-', 'n', 'e'), x: M('wight', 'n', 'n', 'e'), g: M('ghoul', 'n', 'n', 'n'), r: M('mother', '-', 'n', 'n') },
    unlock: [20], reward: { gold: 20 } });

  add({ n: 'The Last Belfry', act: 4, goal: { t: 'protect', n: 6, text: 'Guard Sister Wren for 6 rounds' },
    intro: ['Wren: One bell is left. My father\'s bell.', 'Wren: Keep them off me while I ring it. Six rounds.'],
    outro: 'The bell rings true. Light runs down the stairs. The Unlit screams below.',
    lines: { door: ['Wren: Do not let them reach the rope!'] },
    map: ['..a..b..a..', '.o...:l..o.', '..b..a..b..', '#####D#####', '...o...o...', '.S.S.W.S.S.', '...........', '...$...$...'],
    legend: { W: { ally: 'wren' }, a: M('archer', 'n', 'n', 'e'), b: M('bat', 'n', 'n', 'e'), l: M('lancer', '-', 'n', 'e') },
    unlock: [21], reward: { gold: 20 } });

  add({ n: 'The Unlit', act: 4, boss: 'unlit', goal: { t: 'boss', text: 'Destroy the Unlit' },
    intro: ['The dark that ate the abbey rises from the font.', 'Wren: Every candle you carry is a weapon. Go.'],
    outro: 'Light returns to the Wickdeep. Wren lights the first candle in the new abbey.',
    lines: { door: ['The candles in your packs flare white.'], boss: 'Unlit: Little flames. I have eaten thousands.' },
    map: ['   ..S.S..   ', '  ..S...S..  ', '  ...o.o...  ', '######D######', '.h.........k.', '..o..^.^..o..', '.....:B:.....', '..o.......o..', '.h....$....h.'],
    legend: { B: { boss: 'unlit', hpx: 0.35 }, h: M('hush', '-', 'n', 'e'), k: M('bat', 'n', 'n', 'e') },
    unlock: [], reward: { gold: 50 } });

  add({ n: 'The Hush Market', act: 4, side: 1, needs: 'free', goal: { t: 'kill', text: 'Clear the silent market' },
    intro: ['Ansel: The freed monks say the Hush stole their voices.', 'Ansel: They are sold in a market under the abbey.'],
    outro: 'Ansel: Listen. They sing again. Take these lamps for the last fight.',
    lines: { door: ['Not a sound. Not even your boots.'] },
    map: ['S.S.S#.........', '.S...D.h..o..w.', '..$..#.....b...', '.....#.o..h..o.', '#####D#########', ' .b...h...c. ', ' ...o...o... '],
    legend: { h: M('hush', 'n', 'n', 'e'), w: M('bat', 'n', 'n', 'e'), b: M('bandit', '-', 'n', 'e'), c: M('bandit', '-', 'n', 'e') },
    unlock: [], reward: { gold: 20, items: ['i28'] } });

  // ===== Side adventures (ids 23 and up: ids are the save, they never change) =====
  add({ n: 'The Night Watch', act: 1, side: 1, reg: 'belfry', place: 'The harbour wall', kind: 'Hunt one foe', mins: 20, goal: { t: 'hunt', text: 'Beat the Lantern Thief on the wall' },
    intro: ['Lamp: Someone is climbing the harbour wall and taking the lanterns down. Not breaking them. Taking them.', 'Warden: The wall is narrow, the drop is not. Whoever goes over stays over.'],
    outro: ['Forty lanterns in a sack, all wrapped in cloth so they would not chip.', 'Lamp: They were not stealing them. They were hiding them from something.'],
    lines: { start: ['Warden: I had this watch on Tuesday. Nothing happened. Nothing I saw.', 'Ratter: I will push. You catch. No, wait. Do not catch.'], door: [['Saltknife: Wrong night for heroes. Off the wall with them!'], ['Lamp: There. With the sack. They are being careful with it.']] },
    ev: [{ on: 'round', n: 3, say: 'Warden: The walkway is going! Pick a side!', do: [['pit', 'p'], ['spawn', 'archer', 'n', 'z']] }],
    map: [' .S.S.  ', '.S..S.  ', ' ..h..  ', '##D#D## ', ' .v v.. ', ' .vvv.a ', ' p.v.p. ', ' b.v.o. ', ' .vvv.. ', '..v v.. ', '##D#D## ', ' ..h.z. ', '.o..q.. ', ' .$.... '],
    legend: { v: { t: 'pit' }, p: { mark: 'p' }, h: { hi: 1 }, z: { mark: 'z' }, a: M('bandit', 'n', 'n', 'e'), b: M('bandit', 'n', 'n', 'n'), q: { m: 'bandit', n: ['e', 'e', 'e'], prey: 1 } },
    unlock: [], reward: { gold: 15, items: ['i24'] } });

  add({ n: 'Barrel Night', act: 1, side: 1, reg: 'salt', place: 'The harbour stores', kind: 'Break three stills', mins: 20, goal: { t: 'objs', n: 3, text: 'Smash the three salt stills' },
    intro: ['Hobb: I will tell you something for nothing. The good barrels are on the left.', 'Ratter: He says that as if we came to shop.'],
    outro: ['Hobb: My stills! My livelihood! Well. It was a bad year for it anyway.'],
    lines: { start: ['Ratter: If it is round, roll it. If it shouts, roll it harder.', 'Lamp: Those pans are boiling sea water dry. For whom?'], door: [['Hobb: Who left that door on the latch?']] },
    ev: [{ on: 'obj', n: 1, say: 'Saltknife: The still is going up! Out the back, all of you!', do: [['spawn', 'bandit', 'n', 'z'], ['gate', 'g1']] }],
    map: ['.S.S.#.....', '..k..#.kA..', '.S.S.D...a.', '..k..#.k...', '.....#..k.A', '##D######g#', '.....k..z..', '.a.o...b...', '..k..o..A..', '...k....$..'],
    legend: { k: { ob: 'barrel' }, g: { ob: 'gate', id: 'g1' }, z: { mark: 'z' }, A: { obj: { n: 'Salt Still', hp: 3, per: 2 } }, a: M('bandit', 'n', 'n', 'e'), b: M('crab', 'n', 'n', 'e') },
    unlock: [], reward: { gold: 15, items: ['i25'] } });

  add({ n: 'The Ledger Room', act: 1, side: 1, reg: 'ink', place: 'Above the oil store', kind: 'Find two books', mins: 20, goal: { t: 'loot', n: 2, text: 'Find both ledgers' },
    intro: ['Lamp: A hundred years of oil and wax, all written down. I have never been let into the back room.', 'Lamp: Two books. Red spine, and a black one nobody admits to.'],
    outro: ['Lamp: Wax received, ten crates. Paid: one. One what? It never says one what.'],
    lines: { start: ['Lamp: Please do not push the shelves over. Unless you must. Then please push hard.', 'Ringer: I cannot see the far wall. Can you see the far wall?'], door: [['Lamp: Somebody has been reading in the dark. Look at the pages. They are wet.'], ['Warden: That noise was a book closing.']] },
    treasure: [{ gold: 10 }, { item: 'i21' }],
    ev: [{ on: 'chest', n: 1, say: 'Lamp: The ink is coming off the pages. It is coming off all of the pages!', do: [['spawn', 'ooze', 'n', 'z'], ['spawn', 'bat', 'n', 'y']] }],
    map: ['.S.S.   ', '..S.S   ', '.h.h.   ', '..D##   ', '.h...h. ', '...a.h.T', '.h.h... ', '..y..b. ', '.hhh.h. ', '#D###D##', '...h.z..', '.T.h..c.', '.....h. '],
    legend: { h: { ob: 'shelf' }, z: { mark: 'z' }, y: { mark: 'y' }, a: M('hush', 'n', 'n', 'n'), b: M('ooze', 'n', 'n', 'e'), c: M('bat', '-', 'n', 'n') },
    unlock: [], reward: { gold: 10, items: ['i29'] } });

  D.SCEN = {}; S.forEach(function (s) { D.SCEN[s.id] = s; });
  D.SCEN_LIST = S;
  D.OPEN = [1, 23, 24];   // open from the start

  // ===== The first game: three small fights before scenario 1. Each adds ONE thing; the foes' card lies open; every legal move is allowed. =====
  // cards: hands per hero; deck: which of the foe's 8 ability cards are in (the last one is turned over first); say: first line; next: what the next room adds.
  var W1 = ['ww01', 'ww02', 'ww03', 'ww04', 'ww05', 'ww07'], W2 = W1.concat('ww09', 'ww13');
  function room(id, n, text, map, legend) { return { id: id, n: n, act: 0, goal: { t: 'kill', text: text }, intro: [], outro: '', unlock: [], reward: {}, map: map, legend: legend }; }
  D.ROOMS = {
    1: { sc: room(101, 'Two Rats', 'Beat both rats', ['.......', '.S...a.', '....a..'], { a: M('rat', 'n', 'n', 'n') }), cards: { warden: W1 }, deck: { rat: [0, 2, 1, 3] },
      say: 'Beat both rats to win. Pick 2 cards.', next: 'Next: a stronger foe. The lower number acts first.' },
    2: { sc: room(102, 'The Wight', 'Beat the wight', ['.......', '.S...b.', '...o...'], { b: M('wight', 'n', 'n', 'n') }), cards: { warden: W2 }, deck: { wight: [1, 5, 3] },
      say: 'Beat the wight to win. Lower numbers act first.', next: 'Next: a second hero fights beside you.' },
    3: { sc: room(103, 'Two Heroes', 'Beat all 3 rats', ['........', '.S.S..$.', '.....a.a', '..a.....'], { a: M('rat', 'n', 'n', 'n') }), cards: { warden: W2, ringer: ['br01', 'br02', 'br03', 'br04', 'br05', 'br07', 'br08', 'br09'] }, deck: { rat: [0, 2, 1, 3] },
      say: 'Beat all 3 rats. Each hero picks 2 cards.', next: 'Next: the full game, with all your cards.' }
  };
  D.newRoom = function (E, n, seed) {
    var R = D.ROOMS[n], G = E.newScenario(R.sc.id, Object.keys(R.cards).map(function (c) { return { cls: c, lvl: 1, cards: R.cards[c] }; }), { seed: seed, diff: -2 });
    Object.keys(R.deck).forEach(function (t) { if (G.md[t]) G.md[t].draw = R.deck[t].slice(); });
    return G;
  };
  [1, 2, 3].forEach(function (n) { D.SCEN[100 + n] = D.ROOMS[n].sc; });
})(typeof window !== 'undefined' ? window : globalThis);
