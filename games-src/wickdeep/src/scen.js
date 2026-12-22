// Wickdeep scenarios: 22 maps of our own design. Story, cast, choices and the campaign map live in story.js.
// Map key (one character per hex, odd rows sit half a hex to the right): ' ' or '#' wall, '.' floor, 'S' hero start, 'D' door, 'L' barred door, 'P' floor plate (end a walk on it: every barred door opens),
// 'o' pillar/crate (blocks), '^' trap, '~' brine (hurts a little), ':' rubble (2 moves), '$' coin, 'T' treasure, 'X' exit,
// letters = monsters from the legend: n:[2 heroes, 3 heroes, 4 heroes] with 'n' normal, 'e' elite, '-' none.
// Uppercase legend letters: B boss, A objective to smash, W/H/N a story ally (escort / protect).
// Scenario fields: goal {t: kill|reach|loot|escape|survive|objs|boss|escort|protect}, intro [lines], outro, lines {door: [..], boss: '..'},
// start [{dmg|crs|bless|cond}] what every hero starts with, treasure [{gold|item|xp|heal|rand:1 = a random item}],
// unlock [ids], unlockIf {flag: [ids]} (opened once the flag is set), needs 'flag' (locked without it), side: 1 (optional side quest).
(function (g) {
  'use strict';
  var D = g.WDD;
  function M(m, a, b, c) { return { m: m, n: [a, b, c] }; }
  var S = [];
  function add(o) { o.id = S.length + 1; S.push(o); }

  // ===== ACT I · Wickdeep: the candles fail =====
  add({ n: 'The Candle Cellar', act: 1, goal: { t: 'kill', text: 'Defeat every monster' },
    intro: ['Wren: Every candle in Wickdeep died at once.', 'Wren: Something is down in the wax cellar. Please look.'],
    outro: 'Wren: Rats in the wax, and a drain that hums like a bell. It goes deeper.',
    lines: { door: ['Wren: Mind the old wight. It used to sweep here.'] },
    map: ['.......', '..S.S..', '.S.$.S.', '...o.e.', '###D###', '.......', '..a.b..', '.o...^.', '..a.c..', '...$..d'],
    legend: { e: M('rat', 'n', 'n', 'n'), d: M('wight', 'e', 'e', 'e'), a: M('rat', 'e', 'n', 'e'), b: M('wight', 'n', 'n', 'e'), c: M('bat', '-', 'n', 'n') },
    unlock: [2], reward: { gold: 5 } });

  add({ n: 'Rat Run', act: 1, goal: { t: 'reach', text: 'Reach the drain mouth (X)' },
    intro: ['Wren: The humming comes from the old drain.', 'Wren: Follow it out. Do not stop for the rats.'],
    outro: 'At the drain mouth: salt crates, and smugglers loading them by lantern.',
    lines: { door: ['A bell rings somewhere below. Far too slow.'] },
    map: ['SS.$..#.........', '.S..S.D..a....a.', '..o...#.:..o....', '......#..b....XX', '##D####......a.X', '......  ', '.c..^.', '..d...', '.c..$.'],
    legend: { a: M('rat', 'n', 'n', 'n'), b: M('mother', 'n', 'e', 'e'), c: M('spider', 'e', 'e', 'e'), d: M('spider', '-', 'n', 'n') },
    unlock: [3, 5], reward: { gold: 5, items: ['i02', 'i11'] } });

  add({ n: 'The Salt Stair', act: 1, goal: { t: 'loot', n: 2, text: 'Seize both salt chests (T)' },
    intro: ['Hobb: Aye, it is my salt. Keep your mitts off it.', 'Wren: The Abbey bought that salt to seal the tide. Take it back.'],
    outro: 'Hobb: Fine, fine. You caught me. But the Abbey pays me in drowned coin. Ask yourself why.',
    lines: { door: ['Hobb: Lads! Guests on the stair!'] },
    treasure: [{ gold: 10 }, { item: 'i09' }],
    map: ['   ......   ', '  .S.S.S.   ', '  .S.$...   ', '  ##D###    ', '.~~.....a.  ', '.~T...o..a. ', '.~~.b......', '....o..~~.  ', '#####D######', '  ..a....   ', '  .o..T.c.  ', '  ...^..... '],
    legend: { a: M('bandit', 'n', 'n', 'e'), b: M('crab', 'n', 'e', 'e'), c: M('lancer', '-', 'n', 'n') },
    unlock: [4], reward: { gold: 10 } });

  add({ n: 'Mother Tallow', act: 1, boss: 'matron', goal: { t: 'boss', text: 'Defeat the Wax Matron' },
    intro: ['Wren: The dead are walking out of the candle vats.', 'Matron: Hush, little lights. Mother will make you new.'],
    outro: 'Matron: The Abbot will light me again... he promised... The Abbot sent her. Wickdeep is safe. The Abbey is not.',
    lines: { door: ['Matron: More wicks for my children.'], boss: 'Matron: Come closer. Mother is warm.' },
    map: ['  ..S.S..  ', ' ...S.S... ', ' ..o...o.. ', ' ......... ', '#####D#####', '..v.....v..', '.o...B...o.', '...^...^...', '.v.......w.', '..$.....$..'],
    legend: { B: { boss: 'matron', hpx: 1.35 }, w: M('wight', 'n', 'n', 'e'), v: M('mole', '-', 'n', 'n') },
    unlock: [6], reward: { gold: 15, items: ['i03', 'i06', 'i22'] } });

  add({ n: 'The Bellfoundry', act: 1, side: 1, goal: { t: 'survive', n: 7, text: 'Hold the foundry for 7 rounds' },
    intro: ['Wren: My father cast the town bells here.', 'Wren: Bats nest in them now. Hold them off while I save his moulds.'],
    outro: 'Wren: His moulds. Thank you. I will cast you something lucky.',
    lines: { door: ['Wren: Not the big bell! It still rings!'] },
    map: ['..b..a..b..', '.o...:g..o.', '..a.....a..', '#####D#####', '...o...o...', '.S.S...S.S.', '...........', '...$...$...'],
    legend: { a: M('bat', 'e', 'n', 'e'), b: M('archer', 'e', 'n', 'e'), g: M('ogre', '-', 'n', 'e') },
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
    map: ['  .S.S.S.  ', ' ...S..... ', ' ..o...o.. ', '####D######', '.s.:::.s...', '..o.....o..', '.:.z.^.u.:.', '..:.....:..', '#####D#####', ' ..u.T.s.. ', ' ...s.u... '],
    treasure: [{ rand: 1 }],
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
    legend: { B: { boss: 'engine', hpx: 0.75 }, a: M('archer', 'n', 'n', 'e'), b: M('archer', '-', 'n', 'e'), c: M('crab', '-', 'n', 'n') },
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
    lines: { door: ['Hush... hush... (the books whisper your names)'] }, note: 'One door is barred. End a walk on the floor plate to open it.',
    treasure: [{ gold: 20 }, { item: 'i22' }, { rand: 1 }],
    map: ['S.S.S.#.T..m..', '.S....D..o..o.', '..$...#.m.P..j', '......#..h..T.', '##L###########', '.....o.o.  ', '.k....T..  ', '...h.....  '],
    legend: { m: M('monk', 'n', 'n', 'e'), h: M('hush', '-', 'n', 'n'), j: M('bat', 'n', 'n', 'n'), k: M('monk', '-', 'n', 'e') },
    unlock: [16], reward: { gold: 15 } });

  add({ n: 'The Ink Wells', act: 3, needs: 'smash', start: [{ cond: 'mud' }], goal: { t: 'kill', text: 'Clear the ink wells' },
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
    legend: { B: { boss: 'abbot', hpx: 0.75 }, m: M('monk', 'n', 'n', 'e'), k: M('nun', '-', 'n', 'n') },
    unlock: [18], unlockIf: { hobb: [17] }, reward: { gold: 25, items: ['i23'] } });

  add({ n: 'The Bilge Kennels', act: 3, side: 1, needs: 'hobb', goal: { t: 'kill', text: 'Free the kennels' },
    intro: ['Hobb: My old kennels. The Abbey turned my dogs into monsters.', 'Hobb: Put them down gentle. Then take my stash.'],
    outro: 'Hobb: Good dogs, once. Take the stash. You earned it twice over.',
    lines: { door: ['Hobb: Easy, girl. Easy... no. She bites.'] },
    map: ['  .S.S.S.  ', ' ...S..... ', '####D######', '.h..~~..q..', '..o....o...', '.q..b...h..', '...~~..r...', '#####D#####', ' .q.....m. ', ' ...T..... '],
    treasure: [{ rand: 1 }],
    legend: { h: M('hound', 'n', 'n', 'e'), q: M('hound', '-', 'n', 'e'), b: M('bandit', 'n', 'n', 'n'), r: M('bandit', '-', 'n', 'n'), m: M('mimic', 'n', 'n', 'e') },
    unlock: [], reward: { gold: 30, items: ['i30'] } });

  // ===== ACT IV · The Last Candle: the Unlit =====
  add({ n: 'The Tide Steps', act: 4, start: [{ dmg: 2 }], goal: { t: 'survive', n: 7, text: 'Hold the steps for 7 rounds' },
    intro: ['The sea climbs the abbey steps, black and cold.', 'Wren: Hold here while Wickdeep lights every lamp it has.'],
    outro: 'Lamps burn all along the shore. The tide stalls. Behind it, the catacombs.',
    lines: { door: ['The water hisses where your lamps shine.'] },
    map: ['.t..u..t..', '..~~.c~~..', '.u..t...u.', '####D#####', '..o....o..', '.S.S..S.S.', '..........'],
    legend: { t: M('thrall', 'n', 'n', 'e'), u: M('ooze', 'e', 'n', 'n'), c: M('crab', '-', 'n', 'e') },
    unlock: [19], unlockIf: { free: [22] }, reward: { gold: 20 } });

  add({ n: 'The Wax Catacombs', act: 4, note: 'One door is barred. End a walk on the floor plate to open it.', goal: { t: 'objs', n: 2, text: 'Smash both wax idols (A)' },
    intro: ['Wren: Mother Tallow made idols of the drowned.', 'Wren: They feed the Unlit. Smash them.'],
    outro: 'The idols melt. Up above, the last belfry stands dark.',
    lines: { door: ['Something laughs like Mother Tallow. It cannot be.'] },
    map: ['S.S.S.S#.....', '.......D.w.A.', '..$....#.P.w.', '#######L#####', ' .x..g..w.. ', ' ...o..A... ', ' .g...r..w. '],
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
    legend: { B: { boss: 'unlit', hpx: 0.5 }, h: M('hush', '-', 'n', 'e'), k: M('bat', 'n', 'n', 'e') },
    unlock: [], reward: { gold: 50 } });

  add({ n: 'The Hush Market', act: 4, side: 1, needs: 'free', start: [{ crs: 1 }], goal: { t: 'kill', text: 'Clear the silent market' },
    intro: ['Ansel: The freed monks say the Hush stole their voices.', 'Ansel: They are sold in a market under the abbey.'],
    outro: 'Ansel: Listen. They sing again. Take these lamps for the last fight.',
    lines: { door: ['Not a sound. Not even your boots.'] },
    map: ['S.S.S#.........', '.S...D.h..o..w.', '..$..#.....b...', '.....#.o..h..o.', '#####D#########', ' .b...h...c. ', ' ...o...o... '],
    legend: { h: M('hush', 'n', 'n', 'e'), w: M('bat', 'n', 'n', 'e'), b: M('bandit', '-', 'n', 'e'), c: M('bandit', '-', 'n', 'e') },
    unlock: [], reward: { gold: 20, items: ['i28'] } });

  D.SCEN = {}; S.forEach(function (s) { D.SCEN[s.id] = s; });
  D.SCEN_LIST = S;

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
