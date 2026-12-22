// Wickdeep scenarios: maps of our own design. Story, cast, choices and the campaign map live in story.js.
// Map key (one character per hex, odd rows sit half a hex to the right): ' ' or '#' wall, '.' floor, 'S' hero start, 'D' door, 'L' barred door, 'P' floor plate (end a walk on it: every barred door opens),
// start [{dmg|crs|bless|cond}] what every hero starts with, treasure [{gold|item|xp|heal|rand:1 = a random item}],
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

  add({ n: 'Rat Run', act: 1, reg: 'locks', place: 'The town drain', kind: 'Get out the far end', mins: 20, goal: { t: 'escape', text: 'All heroes to the drain mouth (EXIT)' },
    intro: ['Wren: The hum goes down the old drain and out to the marsh.', 'Wren: Follow it. The water is quick, so let it carry you when you like where it is going.'],
    outro: ['At the drain mouth: a boat with no name, and men loading crates of Abbey salt by one covered lantern.'],
    lines: { start: ['Ratter: Rats run from fire, cats and tax. These ran from a sound.', 'Lamp: The left tunnel is quick and wet. The right one is dry and has teeth in it.'],
      door: [['Ringer: Hear that? A bell, a long way down. Mine answers it.', 'Warden: Boots together. The floor moves.'], ['Ratter: A nest that size pays my rent until spring.', 'Lamp: Something large is asleep. Something small is not.'], ['Wren: Salt on the wind. That is the marsh.']] },
    ev: [{ on: 'round', n: 4, say: 'Warden: The water has turned. Somebody opened a sluice!', do: [['flip'], ['spawn', 'spider', 'n', 'z']] }],
    map: ['  .S.S.   ', ' .Sw.S..  ', ' ..v.o..  ', ' o.w....  ', '##D###D## ', ' .w.#...a ', ' .v.#.b..o', ' ow.#..o. ', ' .v.#.l$. ', ' .wz#.... ', '##D###D## ', ' ..w..d.  ', '...v.o... ', ' c.w...XX ', '  .v..XX  '],
    legend: { w: { cur: 4 }, v: { cur: 5 }, l: { ob: 'lever', flip: 1 }, z: { mark: 'z' }, a: M('rat', 'n', 'n', 'n'), b: M('mother', 'n', 'n', 'e'), c: M('spider', 'n', 'n', 'e'), d: M('spider', '-', 'n', 'n') },
    unlock: [3, 5], reward: { gold: 5, items: ['i02', 'i11'] } });

  add({ n: 'The Salt Stair', act: 1, reg: 'salt', place: 'The smugglers\' stair', kind: 'Take both chests', mins: 25, goal: { t: 'loot', n: 2, text: 'Take both salt chests' },
    intro: ['Hobb: That is my salt. I stole it honestly.', 'Wren: The Abbey ordered forty crates of it last week. Nobody salts that much fish.'],
    outro: ['Hobb: All right. All right! You have me, you have the salt, and I have a bad knee.', 'Hobb: The Abbey pays me in coins that have been under water. Ask yourself how long.'],
    lines: { start: ['Ratter: Barrels, a steep stair, and men standing at the bottom. I love this job.', 'Warden: One push goes further here. For them, and for us.'],
      door: [['Hobb: Lads! Company on the stair! Look poor!'], ['Hobb: Not that door. That is the, ah, the other salt.']] },
    treasure: [{ gold: 10 }, { item: 'i09' }],
    ev: [{ on: 'chest', n: 1, say: 'Hobb: She has the box! Cut the ropes, cut the ropes!', do: [['rubble', 'r'], ['spawn', 'bandit', 'n', 'z'], ['spawn', 'crab', 'n', 'y']] }],
    map: ['   .S.S.  ', '  .S..S.  ', '  .k..k.  ', '  ##D##   ', '  .r....  ', ' ..k.a..  ', '.r...ok.. ', '..b..a..T ', '.o..y%.r. ', '##D####D# ', '...o.k..  ', ' .c...z.. ', ' .T.o.d.. ', '  .....   '],
    legend: { '%': { ob: 'note', id: 'n03' }, k: { ob: 'barrel' }, r: { mark: 'r' }, z: { mark: 'z' }, y: { mark: 'y' }, a: M('bandit', 'n', 'n', 'e'), b: M('crab', 'n', 'e', 'e'), c: M('lancer', '-', 'n', 'n'), d: M('bandit', 'n', 'n', 'n') },
    unlock: [4], reward: { gold: 10 } });

  add({ n: 'Mother Tallow', act: 1, boss: 'matron', reg: 'wax', place: 'The candle vats', kind: 'Boss', mins: 30, goal: { t: 'boss', text: 'Defeat Mother Tallow' },
    intro: ['Wren: The vats were shut the year I was born. There is a light under the door.', 'Matron: Come in, come in. Wipe your feet. The little ones have just been poured.'],
    outro: ['Matron: Foolish lights. Who did you think was keeping them lit?', 'Wren: I counted what is left on the shelves. Eleven days.'],
    lines: { start: ['Lamp: These moulds are the size of people. They are people.', 'Warden: Light the stands before you go near her. We need to see.'],
      door: [['Matron: Hush now. Mother has guests.'], ['Lamp: Her ledger. A hundred years of wax, and every page signed for.']], boss: 'Matron: So thin, all of you. I could make such good candles.', half: 'Matron: I kept you warm! Every winter! Every one of you!' },
    ev: [{ on: 'bosshp', n: 50, say: 'Matron: Children! Put out the lights and come to Mother!', do: [['snuff'], ['spawn', 'wight', 'n', 'z']] }],
    map: ['  ..S.S..  ', '  .S...S.  ', '   ..C..   ', '#####D#####', ' ..v...v.. ', '.c.o...o.c ', ' ...o.o... ', '.x...B...z.', ' ..o...o.. ', '.c...w...c ', '####D#D####', '    ...    ', '   .Kq.    '],
    legend: { K: { tr: 1, if: 'rest' }, B: { boss: 'matron' }, C: { ob: 'candle', lit: 4 }, c: { ob: 'candle' }, z: { mark: 'z' }, x: Object.assign({ if: 'broom' }, { ally: 'sweeper' }), q: { ob: 'note', id: 'n02' }, w: M('wight', 'n', 'n', 'e'), v: M('mole', '-', 'n', 'n') },
    unlock: [6], reward: { gold: 15, items: ['i03', 'i06', 'i22'] } });

  add({ n: 'The Bell Foundry', act: 1, side: 1, reg: 'foundry', place: 'The bell yard', kind: 'Hold out', mins: 20, goal: { t: 'survive', n: 6, reinf: 1, text: 'Hold the foundry for 6 rounds' },
    intro: ['Wren: My father cast every bell in the county in this yard. Then one night he stopped, and would not say why.', 'Wren: His moulds are in the back. Keep whatever is nesting here off me while I dig.'],
    outro: ['Wren: Two moulds. One for the Abbey bell, and one exactly like it that nobody ever ordered.'],
    lines: { start: ['Ringer: May I? Please? The big one.', 'Warden: Ring it and they drop. Ring it and more of them come. Choose your moment.'] },
    ev: [{ on: 'round', n: 3, say: 'Wren: The roof! Mind the roof!', do: [['rubble', 'r'], ['spawn', 'ogre', 'n', 'z']] }],
    map: ['...b.J.  ', '.g...o.  ', '..rr.a.. ', '.~~.~~.z ', '.a....b. ', '#D####D# ', '..S.S..  ', '.o..%.g  ', ' .S.S..  ', '  .$..   '],
    legend: { J: M('ogre', '-', 'n', 'n'), '%': { ob: 'note', id: 'n04' }, g: { ob: 'bell' }, r: { mark: 'r' }, z: { mark: 'z' }, a: M('bat', 'n', 'n', 'e'), b: M('archer', 'n', 'n', 'e') },
    unlock: [], reward: { gold: 15, items: ['i05', 'i14'] } });

  // ===== ACT II · The Abbot's Bell: the chapel, the locks, the looms, the choir, the engine =====
  add({ n: 'The Drowned Chapel', act: 2, reg: 'chapel', water: 0, rise: 2, place: 'The chapel under the locks', kind: 'Escort', mins: 30, goal: { t: 'escort', text: 'Get Sister Wren to the far stair (EXIT)' },
    intro: ['Wren: The Abbot wrote back. Lovely handwriting. He says the chapel is quite safe at this hour.', 'Wren: Walk me through it. And walk quickly, the floor is lower than the sea.'],
    outro: ['Wren: They were singing under the water. In parts. Somebody has been rehearsing them.', 'On the lectern lies the choir list for next winter.'],
    lines: { start: ['Warden: Water comes up every second round. Keep to the steps.', 'Lamp: The wheel on the wall lets it out again. Mostly.'],
      door: [['Wren: I know that man. He bought two candles from me. In my grandmother\'s time, I would have said.'], ['Ringer: The low bell again. The water jumps when it rings.', 'Wren: There is the stair. Do not stop to pray.']] },
    ev: [{ on: 'round', n: 5, say: 'Wren: The big window! It is all coming in!', do: [['water', 1], ['spawn', 'monk', 'n', 'z']] }],
    map: ['  .S.S. ', ' .S.S.. ', ' .u.W.. ', ' ..o.o. ', '##D##D##', 'l.v.u.v.', '.vov.ov.', '.a..u.b.', '.vov.ov.', '..v.%zv.', '#D####D#', '.u.  .v.', 'uuh  .c.', '.u....u.', ' ..XX.. '],
    legend: { '%': { ob: 'note', id: 'n05' }, W: { ally: 'wren' }, l: { ob: 'lever', water: -1 }, u: { lo: 1 }, v: { lo: 2 }, z: { mark: 'z' }, a: M('monk', 'n', 'n', 'e'), b: M('nun', '-', 'n', 'e'), h: M('hush', 'n', 'n', 'n'), c: M('monk', 'n', 'n', 'e') },
    unlock: [9, 26, 27], unlockIf: { hobb: [7], abbey: [8] }, reward: { gold: 10, items: ['i15', 'i24'] } });

  add({ n: "Hobb's Barge", act: 2, needs: 'hobb', reg: 'locks', place: 'The upper lock', kind: 'Guard Hobb', mins: 20, goal: { t: 'protect', n: 5, reinf: 1, text: 'Keep Old Hobb alive for 5 rounds' },
    intro: ['Hobb: The lads have been paid to drown me. Not even well paid. That hurts.', 'Hobb: Hold the lock until the tide turns and I will take you anywhere you like. Except back.'],
    outro: ['Hobb: You want to know who rowed the Abbot out, the night it sank?', 'Hobb: He gave me a penny. I was nine. I thought it was a lot.'],
    lines: { start: ['Hobb: Stay out of the race, unless you want to be somewhere else in a hurry.', 'Ratter: So this is what a friend of yours looks like. Interesting. More knives than I expected.'] },
    ev: [{ on: 'round', n: 3, say: 'Hobb: They have the gate! Watch your feet, she is running the other way!', do: [['flip'], ['spawn', 'hound', 'n', 'z']] }],
    map: ['.a...h.. ', ' .>>>>.z ', '.>.o.>.. ', '..b...>. ', '#D##D##D ', ' .o...o. ', '.S.H.S.. ', ' ..S.S.k ', ' k..$..  '],
    legend: { H: { ally: 'hobb' }, '>': { cur: 0 }, k: { ob: 'barrel' }, z: { mark: 'z' }, a: M('bandit', 'n', 'n', 'e'), h: M('hound', 'n', 'n', 'n'), b: M('lancer', '-', 'n', 'n') },
    unlock: [10, 28], reward: { gold: 15, items: ['i26'] } });

  add({ n: 'Raid on the Locks', act: 2, needs: 'abbey', reg: 'locks', place: 'The upper lock', kind: 'Clear them out', mins: 30, goal: { t: 'kill', text: 'Beat the smuggler crew' },
    intro: ['They hanged Hobb on Thursday. On Friday his crew took the canal and shut both gates.', 'Wren: I am not going to say it. I am going to stand here and not say it.'],
    outro: ['In the crew\'s chest: wet coins, stamped with the Abbot\'s seal. He was paying them as well.'],
    lines: { start: ['Warden: Two levers. One gate each. Decide who we meet first.', 'Lamp: They have every reason to be angry with us. Do keep that in mind.'], door: [['Saltknife: That is them! That is the ones that sold him!'], ['Saltknife: For the old man! Into the water with them!']] },
    ev: [{ on: 'kills', n: 3, say: 'Saltknife: Open the race! If we drown, they drown!', do: [['flip'], ['spawn', 'bandit', 'n', 'z'], ['spawn', 'hound', 'n', 'y']] }],
    map: ['.S.S.S.  ', ' S.o...  ', '..l..l.  ', '##g##G## ', ' .v...w. ', '.aw..ov. ', ' .v.y.w. ', '..w.b.v. ', ' .v.o.wm ', '#D####D# ', ' .h..$.. ', '...oz.b. ', ' .c....  '],
    legend: { g: { ob: 'gate', id: 'g1' }, G: { ob: 'gate', id: 'g2' }, l: { ob: 'lever', link: 'g1' }, v: { cur: 5 }, w: { cur: 1 }, z: { mark: 'z' }, y: { mark: 'y' }, a: M('bandit', 'n', 'n', 'e'), b: M('bandit', 'n', 'n', 'n'), h: M('hound', '-', 'n', 'e'), m: M('mimic', '-', 'n', 'n'), c: M('lancer', 'n', 'n', 'n') },
    unlock: [10, 28], reward: { gold: 20, items: ['i26'] } });

  add({ n: 'Loom Hollow', act: 2, side: 1, reg: 'loom', place: 'The weavers\' hall', kind: 'Light the candles', mins: 25, goal: { t: 'light', n: 4, by: [4, 5, 5], text: 'Have 4 candles burning at once' },
    intro: ['Wren: Eleven weavers went to work on Monday and have not come home. Their looms are still running.', 'Wren: Webs burn. So does everything else in there, so mind your sleeves.'],
    outro: ['Under the webs: eleven weavers, asleep, tucked in like children.', 'One of them says something had been humming to them. In a very low voice.'],
    treasure: [{ rand: 1 }],
    lines: { start: ['Ratter: Do not stop in the white stuff. I have lost good boots that way.', 'Lamp: Four at once. They burn for four rounds. I have done the sum and I do not like it.'], door: [['Ringer: The looms are weaving something. It has sleeves.']] },
    ev: [{ on: 'round', n: 4, say: 'Ratter: Up! Look up! It was on the ceiling!', do: [['spawn', 'spider', 'e', 'z'], ['snuff']] }],
    map: ['  .S.S.  ', ' ..S.S.  ', '  .C...  ', '##D##D## ', '.f.o.f.. ', 'c.f.o.fc ', '.s..f..o ', 'ff.z%ff. ', '.o.f..u. ', 'c.f.o.f.c', '..f.s.J  ', ' ..T..   '],
    legend: { J: M('mole', '-', 'n', 'n'), '%': { ob: 'note', id: 'n06' }, C: { ob: 'candle', lit: 4 }, c: { ob: 'candle' }, f: { web: 1 }, z: { mark: 'z' }, s: M('spider', 'n', 'n', 'e'), u: M('ooze', 'n', 'n', 'e') },
    unlock: [], reward: { gold: 10, items: ['i27'] } });

  add({ n: 'The Ash Choir', act: 2, reg: 'belfry', place: 'The choir loft', kind: 'Smash three altars', mins: 30, goal: { t: 'objs', n: 3, text: 'Smash the three ash altars' },
    intro: ['Corvane: I would ask you to go home. I know you will not. I ask everyone, it is only polite.', 'Wren: The loft hangs over the nave. No rail. They never did put up a rail.'],
    outro: ['Corvane: Forty years to train a choir. Well. Come up, then. Mind the last step.'],
    lines: { start: ['Warden: Backs to the wall, faces to the drop.', 'Digger: Long way down. Saves me carrying them.'], door: [['Acolyte: He knows your names. He has written them down so he will not forget.']] },
    ev: [{ on: 'obj', n: 2, say: 'Corvane: No? Then without the floor.', do: [['pit', 'p'], ['spawn', 'acolyte', 'n', 'z']] }],
    map: ['  S.S.S  ', '  .o..   ', '   .S.   ', '###D#### ', ' .a...A. ', '.vvpvv.. ', '.hvpv.h. ', '..vpvv.. ', 'A.vpvv.b ', '.vvpvv.. ', '.hz..chJ ', ' ..A...  '],
    legend: { J: M('wight', '-', 'n', 'n'), v: { t: 'pit' }, p: { mark: 'p' }, h: { hi: 1 }, z: { mark: 'z' }, A: { obj: { n: 'Ash Altar', hp: 4, per: 2 } }, a: M('acolyte', 'n', 'n', 'e'), b: M('acolyte', '-', 'n', 'e'), c: M('nun', 'n', 'n', 'e') },
    unlock: [11], reward: { gold: 15, items: ['i29'] } });

  add({ n: 'The Knell Engine', act: 2, boss: 'engine', reg: 'foundry', place: 'The bell engine', kind: 'Boss', mins: 30, goal: { t: 'boss', text: 'Silence the Knell Engine' },
    intro: ['Wren: That is his bell. My family made it. I should like to unmake it.', 'Corvane: Please do not. I mean that kindly. You have no idea what it is for.'],
    outro: ['The Engine shudders, coughs, and stops. The bell hangs by one chain, turning.', 'It is the first silence in a hundred years. It is not a comfortable one.'],
    lines: { start: ['Ringer: There are four small bells round the big one. If I ring those, it loses count.', 'Warden: Then ring them. We will hold the rest off you.'], door: [['Ringer: It is not ringing to wake something. Listen. That is a lullaby.']], boss: 'Corvane: It has not missed a stroke since my hair was black.', half: 'Corvane: Stop! You will let it hear itself think!' },
    ev: [{ on: 'bosshp', n: 50, say: 'Corvane: Brothers. To the ropes. Pull!', do: [['spawn', 'archer', 'n', 'z'], ['rubble', 'r']] }],
    map: ['  .S.S.  ', ' ..S.S.. ', '#D#####D#', '.g.r.r.g.', '...~.~...', '.a.....b.', 'r.~.B%~.r', '.........', '..o~.~o..', '.g..z..g.', ' ..c.$.. '],
    legend: { '%': { ob: 'note', id: 'n07' }, B: { boss: 'engine', hpx: 0.5 }, g: { ob: 'bell' }, r: { mark: 'r' }, z: { mark: 'z' }, a: M('archer', 'n', 'n', 'e'), b: M('archer', '-', 'n', 'e'), c: Object.assign({ if: 'abbey' }, M('bandit', 'n', 'n', 'e')) },
    unlock: [], unlockIf: { free: [12], smash: [14] }, reward: { gold: 20 } });

  // ===== ACT III · The Drowned Abbot: the road, the books, the cloister, the crypt =====
  add({ n: 'The Choir Road', act: 3, needs: 'free', reg: 'belfry', place: 'The cliff road', kind: 'Escort', mins: 30, goal: { t: 'escort', text: 'Lead Brother Ansel to the gate (EXIT)' },
    intro: ['Ansel: The bell rang the wrong way round, and I remembered I was a person. It was very sudden.', 'Ansel: There is a door in the hill that he does not know I know. Walk with me. I have not walked in some time.'],
    outro: ['Ansel: The library. He writes everything down, he always did. If there is an answer, it has a page number.'],
    lines: { start: ['Ansel: The road is narrower than I remember. Or there is less of it.', 'Warden: Stay on the inside, Brother. We take the edge.'], door: [['Ansel: Tomas? Tomas, it is me. No. He does not know it is me.'], ['Ansel: The gate. I carved my name here once. Somebody has polished it off.']] },
    ev: [{ on: 'round', n: 4, say: 'Ansel: The cliff! Come away from the edge, all of you!', do: [['pit', 'p'], ['spawn', 'bat', 'n', 'z']] }],
    map: ['.S.S.  ', 'S.N.S  ', ' ..o.. ', '##D### ', ' ..o.vv', '..a..vv', ' ...p.v', ' o..p.v', '..b..vv', ' ..z.vv', '#D##D##', '.o.vv..', ' ..vv.a', '..ov...', ' .y..o.', '..XXX. '],
    legend: { N: { ally: 'ansel' }, v: { t: 'pit' }, p: { mark: 'p' }, z: { mark: 'z' }, y: M('nun', '-', 'n', 'n'), b: M('bat', 'n', 'n', 'e'), a: M('monk', 'n', 'n', 'e') },
    unlock: [13, 30, 31], reward: { gold: 15 } });

  add({ n: "The Abbot's Library", act: 3, needs: 'free', note: 'Three doors are barred. End a walk on the floor plate to open it.', reg: 'ink', place: 'The abbey library', kind: 'Find three books', mins: 30, goal: { t: 'loot', n: 3, text: 'Find the three volumes of the journal' },
    intro: ['Ansel: Three volumes. He split them up so that he would not read them again by accident.', 'Wren: The shelves are damp. The books have started to bleed.'],
    outro: ['Corvane\'s hand, very neat: "Agreed this night, for one hundred years." Two names below it.', 'Wren: That is my grandfather\'s writing. He made his W like a boat.'],
    lines: { start: ['Ansel: No talking, please. Sorry. Habit.', 'Lamp: I can see three steps. After that it is all just an opinion.'], door: [['Ringer: The books are whispering. It is only names. It is all names.'], ['Ansel: This was my desk. I left a letter here. Do not read it. ... Did you read it?']] },
    treasure: [{ xp: 8 }, { item: 'i22' }, { rand: 1 }],
    ev: [{ on: 'chest', n: 2, say: 'Corvane: That one is private. Shelves, if you please.', do: [['rubble', 'r'], ['spawn', 'hush', 'n', 'z']] }],
    map: ['.S.S.   ', '..S.S.  ', ' h..h.  ', '#L###D# ', '.h.a.hT ', '...hh...', '.hr..b. ', '..rh.h..', '.h.o%P..', '#L####L#', '.h.z... ', 'T.h.&h. ', '.c.h..hT', ' ..j..  '],
    legend: { '%': { ob: 'note', id: 'n08' }, '&': { ob: 'note', id: 'n09' }, h: { ob: 'shelf' }, r: { mark: 'r' }, z: { mark: 'z' }, a: M('hush', 'n', 'n', 'n'), b: M('monk', 'n', 'n', 'e'), j: M('bat', '-', 'n', 'n'), c: M('monk', 'n', 'n', 'e') },
    unlock: [16, 29], reward: { gold: 15 } });

  add({ n: 'The Ink Wells', act: 3, needs: 'smash', start: [{ cond: 'mud' }], reg: 'ink', place: 'Below the library', kind: 'Clear the wells', mins: 30, goal: { t: 'kill', text: 'Beat everything that climbs out of the ink' },
    intro: ['The pieces of the bell went into the ink wells. They are still ringing. Something is collecting them.', 'Wren: If that thing puts my grandfather\'s bell back together I shall be extremely cross.'],
    outro: ['The last one coughs up a key and goes flat. A key to the cloister.', 'Wren: Thank you. That is disgusting. Thank you.'],
    lines: { start: ['Lamp: The ink is moving against the slope.', 'Ratter: I counted four wells. Now it is five.'], door: [['Ringer: It has a bit of the bell inside it. I can hear it. It is a flat B.'], ['Warden: Shelves on both sides. Put one on top of something.']] },
    ev: [{ on: 'kills', n: 4, say: 'Ringer: They are all ringing the same note. Oh. It is one thing. It was always one thing.', do: [['spawn', 'ooze', 'e', 'z'], ['spawn', 'ooze', 'n', 'y']] }],
    map: ['  .S.S. ', ' S...S  ', '  .h... ', '##D##D##', '.~h.h~. ', '.u....u.', ' .h~~h. ', '..o~~o..', ' ..y.b. ', '.h~..~h ', '#D####D#', '.....~. ', '.a.z..~.', ' ~~.$.. '],
    legend: { h: { ob: 'shelf' }, z: { mark: 'z' }, y: { mark: 'y' }, u: M('ooze', 'n', 'n', 'e'), b: M('hush', 'n', 'n', 'e'), a: M('mole', '-', 'n', 'e') },
    unlock: [15, 29], reward: { gold: 15 } });

  add({ n: 'The Ghoul Cloister', act: 3, needs: 'smash', reg: 'chapel', water: 0, rise: 2, place: 'The sunken cloister', kind: 'Hold out', mins: 25, goal: { t: 'survive', n: 7, reinf: 2, text: 'Hold the cloister for 7 rounds' },
    intro: ['Corvane: You broke the bell. These are the ones it was for. I cannot call them back. I did try.', 'Wren: The well house has the bargain in it, under glass. Give me seven rounds and a brick.'],
    outro: ['The ghouls stop where they stand, listening to something further down.', 'Under the glass: one page, two names. Corvane\'s, and Wren\'s own grandfather\'s.'],
    lines: { start: ['Warden: The garden floods first. Let them stand in it.', 'Digger: I buried this one. And that one. Their boxes were empty then as well.'] },
    ev: [{ on: 'round', n: 4, say: 'Corvane: The wall is going. I would move, if I were you. I was you, once.', do: [['rubble', 'r'], ['spawn', 'ghoul', 'n', 'z']] }],
    map: ['.a..z..b.', ' .o...o. ', '.uuvvvuu.', ' uvvoovu ', '.uvoJovu.', ' uvvoovu ', '.uuv.vuu.', ' .or%ro. ', '#D##D##D#', ' .S.l.S. ', '..S...S..', '   .$.   '],
    legend: { J: M('hush', '-', 'n', 'n'), '%': { ob: 'note', id: 'n10' }, u: { lo: 2 }, v: { lo: 1 }, l: { ob: 'lever', water: -1 }, r: { mark: 'r' }, z: { mark: 'z' }, a: M('ghoul', 'n', 'n', 'e'), b: M('monk', 'n', 'n', 'n') },
    unlock: [16, 30, 31], reward: { gold: 15 } });

  add({ n: 'The Drowned Abbot', act: 3, boss: 'abbot', reg: 'chapel', water: 0, rise: 3, place: 'The abbey crypt', kind: 'Boss', mins: 35, goal: { t: 'boss', text: 'Defeat Abbot Corvane' },
    intro: ['Corvane: You came. They always do, in the end, and they always bring lamps.', 'Corvane: I will ask one thing. If you win, do not stand between me and the door.'],
    outro: ['Corvane: A hundred years at one door. Do you know what I missed most? Being told to go to bed.', 'Below the font, something stops counting.'],
    lines: { start: ['Warden: There is a chair in front of that door. Facing the door.', 'Lamp: He is not guarding himself. Look which way it faces.'], door: [['Corvane: Brothers. Gently, if you can. They are only frightened.']], boss: 'Corvane: I do this very badly now. Forgive me.', half: 'Corvane: You think I am keeping you out. Look behind me. Look behind me!' },
    ev: [{ on: 'bosshp', n: 50, say: 'Corvane: The sea, then. It has always come when I called.', do: [['water', 1], ['spawn', 'monk', 'n', 'z']] }, { on: 'round', n: 4, say: '', do: [['ally', 'hobb', 'y']] }],
    map: ['  .S.S.  ', ' .S...S. ', '  y.l..  ', '##D###D##', ' .uvvu.. ', '.uvoovu.a', ' uvv.vvu ', '.uo.B.ou.', ' uvv.vvu ', '.uvoovu..', ' .uvvu.b ', '..z.$....'],
    legend: { B: { boss: 'abbot', hpx: 0.6 }, u: { lo: 2 }, v: { lo: 1 }, l: { ob: 'lever', water: -1 }, z: { mark: 'z' }, y: { mark: 'y', if: 'hobb' }, a: M('monk', 'n', 'n', 'e'), b: M('nun', '-', 'n', 'n') },
    unlock: [18], unlockIf: { hobb: [17] }, reward: { gold: 25, items: ['i23'] } });

  add({ n: 'The Bilge Kennels', act: 3, side: 1, needs: 'hobb', reg: 'kennel', place: 'Under Hobb\'s old barge', kind: 'Free or fight', mins: 25, goal: { t: 'kill', text: 'Clear the kennels' },
    intro: ['Hobb: I bred these. Good dogs, all of them, with very bad manners.', 'Hobb: The Abbey feeds them now. Get a cage open before it gets itself open, and they might remember who they were.'],
    outro: ['Hobb: That one is called Biscuit. She bit a bishop once. Take my stash. She likes you.'],
    treasure: [{ rand: 1 }],
    lines: { start: ['Hobb: Speak to them low. Do not smile. They think it is teeth.', 'Ratter: I am good with animals. Mostly I catch them.'], door: [['Hobb: Easy, girl. Easy. No? No. Right, run.'], ['Ratter: That chest is breathing.']] },
    ev: [{ on: 'round', n: 3, say: 'Hobb: That is the feeding bell! They will all be coming!', do: [['spawn', 'hound', 'n', 'z'], ['spawn', 'bandit', 'n', 'y']] }],
    map: ['   .S.S.  ', '  .S..S.  ', '###D##D## ', ' .c.. .c. ', '..a.o.b.. ', ' .o.z.o.. ', ' c..o..c. ', ' ..h%..a. ', '..o.y.o.. ', '###D##D###', '  ..q...m ', '  .T..o.  '],
    legend: { '%': { ob: 'note', id: 'n11' }, c: { ob: 'cage', at: 4, m: 'hound' }, z: { mark: 'z' }, y: { mark: 'y' }, a: M('hound', 'n', 'n', 'e'), h: M('hound', '-', 'n', 'n'), b: M('bandit', 'n', 'n', 'n'), q: M('bandit', '-', 'n', 'n'), m: M('mimic', 'n', 'n', 'e') },
    unlock: [], reward: { gold: 30, items: ['i30'] } });

  // ===== ACT IV · The Last Candle: it comes to be paid =====
  add({ n: 'The Tide Steps', act: 4, start: [{ dmg: 2 }], reg: 'locks', place: 'The harbour steps', kind: 'Hold out', mins: 30, goal: { t: 'survive', n: 10, reinf: 3, text: 'Hold the steps for 10 rounds' },
    intro: ['The sea has come up eleven steps since noon. It is black, and it is not in a hurry.', 'Wren: Hold it here. I need the evening.'],
    outro: ['On the twelfth step the water stops, as if it had remembered something.', 'Wren: It is not beaten. It is going round.'],
    lines: { start: ['Warden: The current drags down. Let it take them, not you.', 'Hobb: I have seen tides. That is not a tide. Tides have somewhere to be.'] },
    ev: [{ on: 'round', n: 4, say: 'Unlit: You are standing on what I am owed.', do: [['flip'], ['spawn', 'thrall', 'n', 'z']] }],
    map: ['.t..z..u.', ' .~..~.J ', '.v.vv.v..', ' w.ww.w. ', '.v.ov.vk.', '#D##D##D#', ' .o...o. ', '..S.S.S..', ' ..S.k.. ', ' CI...IC '],
    legend: { J: M('crab', '-', 'n', 'n'), v: { cur: 1 }, w: { cur: 2 }, k: { ob: 'barrel' }, z: { mark: 'z' }, I: { ob: 'candle', lit: 99, if: 'read' }, C: { ob: 'altar', if: 'read' }, t: M('thrall', 'n', 'n', 'e'), u: M('ooze', 'n', 'n', 'n') },
    unlock: [19, 32], unlockIf: { free: [22] }, reward: { gold: 20 } });

  add({ n: 'The Wax Catacombs', act: 4, start: [{ crs: 2 }], note: 'One door is barred. End a walk on the floor plate to open it.', reg: 'wax', place: 'Below the vats', kind: 'Smash the idols', mins: 30, goal: { t: 'objs', n: 2, text: 'Smash the two wax idols' }, gf: { snuffed: { n: 1, text: 'Smash the wax idol' } },
    intro: ['Wren: Under the vats there is another cellar. She poured the big ones down there.', 'Wren: They are of us. The whole town, life size. It has been wearing them in.'],
    outro: ['The idols run down into the drain. One of them had Wren\'s face, and had been given kind eyes.'],
    lines: { start: ['Lamp: That is the baker. That is the baker\'s mother. That is... I would like to go on, please.', 'Ringer: They are breathing in. They have not breathed out yet.'], door: [['Matron: Is that my candle I can smell, little lights?'], ['Warden: That one is me. It is standing its watch. It is awake.']] },
    ev: [{ on: 'obj', n: 1, say: 'Matron: Not him! Not my tall one! Children, out with the lights!', do: [['snuff'], ['spawn', 'wight', 'n', 'z']] }],
    map: ['  .S.S.  ', ' .S.C.S. ', '##D###D##', '.a.#.b.. ', ' ..#.o.c.', '.oc#...o.', ' .A#.b.P ', '..o#o.E. ', ' ...#... ', '#L###D###', ' ..y.o.. ', '.o..z..d.', ' .x.$..  '],
    legend: { E: { ifnot: 'snuffed', obj: { n: 'Wax Idol', hp: 5, per: 2 } }, C: { ob: 'candle', lit: 4 }, c: { ob: 'candle' }, z: { mark: 'z' }, y: { ob: 'candle', lit: 99, if: 'tallow' }, x: { ally: 'sweeper', if: 'broom' }, A: { obj: { n: 'Wax Idol', hp: 5, per: 2 } }, a: M('wight', 'n', 'n', 'e'), b: M('ghoul', 'n', 'n', 'n'), d: M('mother', '-', 'n', 'n') },
    unlock: [20, 33], reward: { gold: 20 } });

  add({ n: 'The Last Belfry', act: 4, reg: 'belfry', place: 'The bell rock', kind: 'Guard Sister Wren', mins: 25, goal: { t: 'protect', n: 6, reinf: 1, text: 'Keep Sister Wren alive for 6 rounds' }, gf: { hid: { n: 7, text: 'Keep Sister Wren alive for 7 rounds' } },
    intro: ['Wren: My father cast two bells. This is the one nobody ordered. He hung it himself, at night, and told no one but me.', 'Wren: It takes six rounds to ring it properly. Do not let me stop.'],
    outro: ['It is not a loud bell. All over town people put down what they are holding.', 'Under the hill, something answers it. In words.'],
    lines: { start: ['Wren: He said it was for the day the other one stopped. I thought he meant for spare.', 'Warden: Round her. Backs in, blades out.'] },
    ev: [{ on: 'round', n: 3, say: 'Wren: The floor is rotten! Keep to the beams!', do: [['pit', 'p'], ['spawn', 'bat', 'n', 'z']] }],
    map: ['  .a.b.  ', ' vv.zJvv ', ' v..o..v ', '#D##D##D#', '..p...p..', ' .S.S.S. ', 'v..hWh..v', ' .p.S.p. ', '..o...o..', '  v.$.v  '],
    legend: { J: M('lancer', '-', 'n', 'n'), W: { ally: 'wren' }, v: { t: 'pit' }, p: { mark: 'p' }, h: { hi: 1 }, z: { mark: 'z' }, a: M('archer', 'n', 'n', 'e'), b: M('bat', 'n', 'n', 'e') },
    unlock: [21, 34], reward: { gold: 20 } });

  add({ n: 'The Unlit', act: 4, boss: 'unlit', reg: 'void', crumble: 2, place: 'The bottom of the stair', kind: 'Last boss', mins: 40, goal: { t: 'boss', text: 'Destroy the Unlit' },
    intro: ['Unlit: I kept my side. A hundred years, not one night missed. You may check.', 'Wren: I believe it. That is what makes me so angry.'],
    outro: ['Unlit: Ah. So that is what it is like to go out.'],
    lines: { start: ['Lamp: Light the stands. The floor stays where there is light.', 'Warden: I am awake. For the record. I am wide awake.'], door: [['Unlit: You brought your own lamps. How thoughtful.']], boss: 'Unlit: You came down to me. Nobody does that. They send someone.', half: 'Unlit: I have no quarrel with you. I only want what I was promised.' },
    ev: [{ on: 'bosshp', n: 50, say: 'Unlit: Then I will take it in floor.', do: [['snuff'], ['spawn', 'hush', 'n', 'z']] }],
    map: ['   .S%S.   ', '  .S...S.  ', '   .C.C.   ', '###D###D###', '..h.....k..', ' .c..o..c. ', '..o.e.u.o..', ' ....B.... ', '..o.....o..', ' .c..o..c. ', '..x..z..y..', '  ...$...  '],
    legend: { '%': { ob: 'note', id: 'n13' }, B: { boss: 'unlit', hpx: 0.35 }, C: { ob: 'candle', lit: 4 }, c: { ob: 'candle' }, z: { mark: 'z' }, e: Object.assign({ if: 'ended' }, M('hush', 'n', 'n', 'n')), u: { ally: 'choirman', if: 'home' }, x: { ob: 'candle', lit: 99, if: 'tallow' }, y: { ob: 'altar', if: 'chair' }, h: M('hush', '-', 'n', 'e'), k: M('bat', 'n', 'n', 'e') },
    unlock: [], reward: { gold: 50 } });

  add({ n: 'The Hush Market', act: 4, side: 1, needs: 'free', start: [{ crs: 2 }], reg: 'market', place: 'The market with no noise', kind: 'Hunt the voice seller', mins: 25, goal: { t: 'hunt', s: 'Beat the seller', text: 'Beat the Voice Seller' },
    intro: ['Ansel: We woke up without our voices. Somebody had already sold them.', 'Ansel: There is a market. You can walk through it, if you walk softly. The seller sits at the back.'],
    outro: ['The jars break one after another. From the hill, three hundred men clear their throats.'],
    lines: { start: ['Ansel: They are not asleep out of tiredness. They are asleep so as not to hear.', 'Ratter: Loveliest market I was ever in. Nobody shouting prices.'], door: [['Veil: That jar is mine. Leave it.', 'Lamp: Every jar has a name on it. Some of them are children\'s names.']] },
    ev: [{ on: 'round', n: 5, say: 'Ringer: My bell. I am so sorry. It rings by itself.', do: [['wake'], ['spawn', 'hush', 'n', 'z']] }],
    map: ['.S.S.    ', ' S.S.    ', '...o.... ', '##D###D##', ' .a.o... ', '.o...b.o ', ' ..o.... ', '.b...o.a.', ' ..o%... ', '.o.z..o..', ' ...a... ', '##D###D##', '  ..q..  ', '  .$.$.  '],
    legend: { '%': { ob: 'note', id: 'n12' }, z: { mark: 'z' }, a: M('hush', 'n', 'n', 'e'), b: M('bandit', 'n', 'n', 'e'), q: { m: 'mimic', n: ['e', 'e', 'e'], prey: 1 } },
    unlock: [], reward: { gold: 20, items: ['i28'] } });

  // ===== Side adventures (ids 23 and up: ids are the save, they never change) =====
  add({ n: 'The Night Watch', act: 1, side: 1, reg: 'belfry', place: 'The harbour wall', kind: 'Hunt one foe', mins: 20, goal: { t: 'hunt', s: 'Beat the thief', text: 'Beat the Lantern Thief on the wall' },
    intro: ['Lamp: Someone is climbing the harbour wall and taking the lanterns down. Not breaking them. Taking them.', 'Warden: The wall is narrow, the drop is not. Whoever goes over stays over.'],
    outro: ['Forty lanterns in a sack, all wrapped in cloth so they would not chip.', 'Lamp: They were not stealing them. They were hiding them from something.'],
    lines: { start: ['Warden: I had this watch on Tuesday. Nothing happened. Nothing I saw.', 'Ratter: I will push. You catch. No, wait. Do not catch.'], door: [['Saltknife: Wrong night for heroes. Off the wall with them!'], ['Lamp: There. With the sack. They are being careful with it.']] },
    ev: [{ on: 'round', n: 3, say: 'Warden: The walkway is going! Pick a side!', do: [['pit', 'p'], ['spawn', 'archer', 'n', 'z']] }],
    map: [' .S.S.  ', '.S..S.  ', ' ..h..  ', '#D##D#  ', ' ..v..  ', '..vv.a. ', ' p.v.p. ', '.bvv.o. ', ' ..v.J. ', '..vv..  ', '#D##D## ', ' ..h..z ', ' o..q.. ', ' ..$... '],
    legend: { J: M('bat', '-', 'n', 'n'), v: { t: 'pit' }, p: { mark: 'p' }, h: { hi: 1 }, z: { mark: 'z' }, a: M('bandit', 'n', 'n', 'e'), b: M('archer', 'n', 'n', 'n'), q: { m: 'bandit', n: ['e', 'e', 'e'], prey: 1 } },
    unlock: [], reward: { gold: 15, items: ['i24'] } });

  add({ n: 'Barrel Night', act: 1, side: 1, reg: 'salt', place: 'The harbour stores', kind: 'Break three stills', mins: 20, goal: { t: 'objs', n: 3, text: 'Smash the three salt stills' },
    intro: ['Hobb: I will tell you something for nothing. The good barrels are on the left.', 'Ratter: He says that as if we came to shop.'],
    outro: ['Hobb: My stills! My livelihood! Well. It was a bad year for it anyway.'],
    lines: { start: ['Ratter: If it is round, roll it. If it shouts, roll it harder.', 'Lamp: Those pans are boiling sea water dry. For whom?'], door: [['Hobb: Who left that door on the latch?']] },
    ev: [{ on: 'obj', n: 1, say: 'Saltknife: The still is going up! Out the back, all of you!', do: [['spawn', 'bandit', 'n', 'z']] }],
    map: ['.S.S.#.....', '..k..#.kA..', '.S.S.D...a.', '..k..#.k...', '.....#..k.A', '##D######D#', '.....k..z..', '.a.o...b...', '..k..o..A..', '...k.J..$..'],
    legend: { J: M('lancer', '-', 'n', 'n'), k: { ob: 'barrel' }, z: { mark: 'z' }, A: { obj: { n: 'Salt Still', hp: 3, per: 2 } }, a: M('bandit', 'n', 'n', 'e'), b: M('crab', 'n', 'n', 'e') },
    unlock: [], reward: { gold: 15, items: ['i25'] } });

  add({ n: 'The Ledger Room', act: 1, side: 1, reg: 'ink', place: 'Above the oil store', kind: 'Find two books', mins: 20, goal: { t: 'loot', n: 2, text: 'Find both ledgers' },
    intro: ['Lamp: A hundred years of oil and wax, all written down. I have never been let into the back room.', 'Lamp: Two books. Red spine, and a black one nobody admits to.'],
    outro: ['Lamp: Wax received, ten crates. Paid: one. One what? It never says one what.'],
    lines: { start: ['Lamp: Please do not push the shelves over. Unless you must. Then please push hard.', 'Ringer: I cannot see the far wall. Can you see the far wall?'], door: [['Lamp: Somebody has been reading in the dark. Look at the pages. They are wet.'], ['Warden: That noise was a book closing.']] },
    treasure: [{ xp: 6 }, { item: 'i21' }],
    ev: [{ on: 'chest', n: 1, say: 'Lamp: The ink is coming off the pages. It is coming off all of the pages!', do: [['spawn', 'ooze', 'n', 'z'], ['spawn', 'bat', 'n', 'y']] }],
    map: ['.S.S.   ', '..S.S   ', '.h.h.   ', '##D##   ', '.h...h. ', '...a.h.T', '.h.h... ', '..y..b. ', '.hhh.h. ', '#D###D##', '...h.z..', '.T.h..c.', '.....h. '],
    legend: { h: { ob: 'shelf' }, z: { mark: 'z' }, y: { mark: 'y' }, a: M('hush', 'n', 'n', 'n'), b: M('ooze', 'n', 'n', 'e'), c: M('bat', '-', 'n', 'n') },
    unlock: [], reward: { gold: 10, items: ['i29'] } });

  add({ n: 'The Toll Ferry', act: 2, side: 1, reg: 'locks', place: 'The marsh ferry', kind: 'Everyone out', mins: 20, goal: { t: 'escape', text: 'All heroes to the far bank (EXIT)' },
    intro: ['A ferry, a rope, and a board with prices. One soul, one penny. Somebody has crossed out "penny".', 'Ratter: I am not paying that.'],
    outro: ['The ferryman waves from the other bank. It takes a moment to see that nobody is holding the rope.'],
    lines: { start: ['Lamp: The race pulls left. Start further right than you think.', 'Warden: Nobody crosses alone. I count heads at the far side.'], door: [['Ringer: The ferryman says we may pay on the way back.']] },
    ev: [{ on: 'round', n: 3, say: 'Warden: The rope has gone! Swim or jump!', do: [['pit', 'p'], ['spawn', 'crab', 'n', 'z']] }],
    map: ['.S.S.. ', ' S.S.. ', '..o..k ', '##D### ', ' ..a.. ', '<<<<<<<', 'o<<p<<<', '<<<p<o<', '.z.b.. ', ' .o..k ', '###D## ', ' .c.a. ', ' o.... ', ' XX.$. '],
    legend: { '<': { cur: 3 }, p: { mark: 'p' }, k: { ob: 'barrel' }, z: { mark: 'z' }, a: M('crab', 'n', 'n', 'e'), b: M('thrall', 'n', 'n', 'n'), c: M('hush', '-', 'n', 'n') },
    unlock: [], reward: { gold: 15, items: ['i28'] } });

  add({ n: 'The Choir School', act: 2, side: 1, reg: 'market', place: 'The boys\' dormitory', kind: 'Steal three hymn books', mins: 25, goal: { t: 'loot', n: 3, text: 'Take the three hymn books' },
    intro: ['Wren: This is where he teaches them to sing. They sleep in rows. They sleep very lightly.', 'Wren: Take the books and nobody learns anything new. Quietly. Quietly, Ratter.'],
    outro: ['The hymns have no words for God in them. They are lists of names, set to music.'],
    lines: { start: ['Ratter: Three blows and one wakes up. So make it two, and walk.', 'Veil: Follow me. Step where I step.'], door: [['Ringer: They breathe in time. All of them. Slower than people do.'], ['Lamp: One bed is empty. It has been made very neatly.']] },
    treasure: [{ gold: 10 }, { item: 'i16' }, { gold: 15 }],
    ev: [{ on: 'chest', n: 2, say: 'Acolyte: Somebody is out of bed. Boys? Boys! Up!', do: [['spawn', 'acolyte', 'n', 'z'], ['wake']] }],
    map: ['.S.S.#.....', '..S..D.a.T.', '.S...#.....', '#D####.o.o.', '..... #.b..', '.o.o. ##D##', '.a.aJ .....', '..T.. .o.o.', '.o.o.D.a.b.', '..z.. ..T..'],
    legend: { J: M('hush', '-', 'n', 'n'), z: { mark: 'z' }, a: M('monk', 'n', 'n', 'n'), b: M('nun', 'n', 'n', 'e') },
    unlock: [], reward: { gold: 15, items: ['i35'] } });

  add({ n: 'Dog Fight', act: 2, side: 1, reg: 'kennel', place: 'The barge pits', kind: 'Free three dogs', mins: 20, goal: { t: 'free', n: 3, text: 'Open 3 cages before they break' },
    intro: ['Under the barges somebody runs dog fights, for people who like that sort of thing.', 'Warden: We open the cages. If we are quick, the dogs will be on our side about it.'],
    outro: ['Three dogs follow you as far as the bridge. One of them follows you a bit further.'],
    lines: { start: ['Ratter: A dog that gets itself out is nobody\'s friend.', 'Warden: Nearest cage first. Do not get clever.'], door: [['Saltknife: Oi! Paying customers use the front!']] },
    ev: [{ on: 'use', n: 1, say: 'Saltknife: They are letting them out! Stop them, that is my living!', do: [['spawn', 'bandit', 'n', 'z']] }],
    map: ['   .S.S.   ', '   S...S   ', '####D######', '.c.o...o.c.', '...a...b...', '.o..z....o.', '..c..o..c..', '.....b.....', '.o...$.J.o.'],
    legend: { J: M('mimic', '-', 'n', 'n'), c: { ob: 'cage', at: 5, m: 'hound' }, z: { mark: 'z' }, a: M('bandit', 'n', 'n', 'e'), b: M('lancer', 'n', 'n', 'n') },
    unlock: [], reward: { gold: 20, items: ['i33'] } });

  add({ n: 'The Empty Coffins', act: 3, side: 1, reg: 'wax', place: 'The abbey graveyard', kind: 'Hold a light', mins: 20, goal: { t: 'light', n: 3, by: [3, 4, 4], text: 'Have 3 candles burning at once' },
    intro: ['Forty graves, forty names, forty empty boxes. The Abbey paid for the digging in advance.', 'Digger: I did wonder why they were so light. I thought: monks. Thin fellows.'],
    outro: ['With the lamps lit you can read the stones. The dates of death are all next winter.'],
    lines: { start: ['Digger: Mind the holes. I dug those well.', 'Lamp: Three lights, a long way apart. Somebody will have to run.'], door: [['Digger: That one should not be open. I nailed that one.']] },
    ev: [{ on: 'round', n: 3, say: 'Digger: Hands! Hands coming up! Stand on something!', do: [['snuff'], ['spawn', 'ghoul', 'n', 'z']] }],
    map: ['  .S.S ', ' S..S. ', '  .c...', '##D##D#', '.a..o..', ' .o.z. ', 'c..o..c', ' o...b ', '..o.o..', ' .a..J ', '  .c.  ', '  .$.  '],
    legend: { J: M('mole', '-', 'n', 'n'), c: { ob: 'candle' }, z: { mark: 'z' }, a: M('ghoul', 'n', 'n', 'n'), b: M('wight', 'n', 'n', 'e') },
    unlock: [], reward: { gold: 20, items: ['i39'] } });

  add({ n: 'The Whispering Stair', act: 3, side: 1, reg: 'market', place: 'The back stair', kind: 'Sneak to the top', mins: 20, goal: { t: 'reach', text: 'Get one hero to the top (EXIT)' },
    intro: ['A back stair, used by kitchen boys, thieves, and once a bishop.', 'Veil: Everyone on it is asleep. I have been up before. I did not get to the top.'],
    outro: ['At the top is a small room with a small bed, neatly made. The Abbot\'s. Nobody has slept in it for a hundred years.'],
    lines: { start: ['Veil: No blows. Walk.', 'Ratter: I could rob every one of them. I am only saying it so somebody knows I did not.'], door: [['Ringer: Hold my bell. Hold the clapper. Tighter.'], ['Warden: Last flight. Nobody sneeze.']] },
    ev: [{ on: 'door', n: 2, say: 'Ringer: It rang. I was holding it and it rang!', do: [['wake'], ['spawn', 'acolyte', 'n', 'z']] }],
    map: ['.S.S.  ', '..S.S  ', '#D###  ', '.a..o. ', '..o..b.', 'o..Jo..', '.b.o.a.', '..o....', '###D###', '.a.....', '.oo.oo.', '..b..a.', '##D##D#', '.....z.', '.XX.o..'],
    legend: { J: M('hush', '-', 'n', 'n'), z: { mark: 'z' }, a: M('thrall', 'n', 'n', 'e'), b: M('acolyte', 'n', 'n', 'e') },
    unlock: [], reward: { gold: 20, items: ['i40'] } });

  add({ n: 'The Broken Span', act: 3, side: 1, reg: 'belfry', place: 'The old aqueduct', kind: 'Everyone across', mins: 20, goal: { t: 'escape', text: 'All heroes across (EXIT)' },
    intro: ['The aqueduct carried water to the abbey until the abbey had enough.', 'Warden: There are planks across the gaps. Planks can be cut. Bear that in mind, and so will they.'],
    outro: ['From the far side you can see the whole of Wickdeep. It is smaller than it feels from inside, and there is one window lit.'],
    lines: { start: ['Ratter: After you. No, really, after you.', 'Lamp: Last one over cuts the plank.'], door: [['Acolyte: Cut it! Cut it while they are on it!']] },
    ev: [{ on: 'round', n: 4, say: 'Warden: It is coming down behind us. Move!', do: [['pit', 'p'], ['spawn', 'bat', 'n', 'z']] }],
    map: [' S.S.  ', '.pS.S. ', ' ..p.  ', 'vkvvk  ', ' kvvk  ', '..v.a. ', ' .o..  ', 'b..z.  ', '#D##D# ', ' .vv.  ', ' kvvk  ', 'vkvkv  ', ' ..... ', ' .c..  ', '.XXX.  '],
    legend: { v: { t: 'pit' }, k: { ob: 'plank' }, p: { mark: 'p' }, z: { mark: 'z' }, a: M('acolyte', 'n', 'n', 'e'), b: M('archer', 'n', 'n', 'e'), c: M('lancer', 'n', 'n', 'e') },
    unlock: [], reward: { gold: 20, items: ['i37'] } });

  add({ n: 'The Lamp Shore', act: 4, side: 1, reg: 'void', crumble: 2, place: 'The shingle bank', kind: 'Light the shore', mins: 25, goal: { t: 'light', n: 5, by: [5, 6, 7], text: 'Have 5 lamps burning at once' },
    intro: ['The shore is going, a yard at a time, wherever nobody is looking.', 'Wren: So look at it. Light every lamp we have, and look at it.'],
    outro: ['Five lamps in a row. The shingle stops moving. Out on the black water, something writes that down.'],
    lines: { start: ['Lamp: Four rounds a lamp. Five lamps. Two of us at least must run ahead.', 'Digger: Ground will not hold where it is dark. I have never said that about ground before.'] },
    ev: [{ on: 'use', n: 3, say: 'Unlit: You will run out of oil. I will not run out of night.', do: [['spawn', 'thrall', 'n', 'z'], ['spawn', 'hush', 'n', 'y']] }],
    map: ['  c.....c  ', ' ....a.... ', '..o.....o..', ' ..y...... ', ' c..S.S..c ', ' ..S...S.. ', '..o..c..o..', ' ......z.. ', '..b.....o..', '  c..J..c  '],
    legend: { J: M('crab', '-', 'n', 'n'), c: { ob: 'candle' }, z: { mark: 'z' }, y: { mark: 'y' }, a: M('thrall', 'n', 'n', 'e'), b: M('hush', 'n', 'n', 'n') },
    unlock: [], reward: { gold: 20, items: ['i38'] } });

  add({ n: 'Her Children', act: 4, side: 1, reg: 'kennel', place: 'The pouring room', kind: 'Free three children', mins: 20, goal: { t: 'free', n: 3, text: 'Open 3 cages before they break' },
    intro: ['Mother Tallow kept the smallest ones apart, in cages, so that they would not melt.', 'Wren: They are wax. They are also about four years old. I do not care what it says in the book.'],
    outro: ['They follow Wren home and stand in the shop window. In the morning the window is warm.'],
    lines: { start: ['Lamp: Slowly. They have never seen a face that moves.', 'Warden: We open the doors. Nobody raises a hand first.'], door: [['Matron: Who is that at my children? Who is that?']] },
    ev: [{ on: 'use', n: 2, say: 'Unlit: Those are not hers. I lent her the wax.', do: [['spawn', 'ghoul', 'n', 'z']] }],
    map: [' .S.S. ', '..S.S..', ' ..o.. ', '#D###D#', ' .c#c. ', '..o#o..', ' a.#.b ', '..o#o..', '#D###D#', ' ..z.. ', ' c.o.c ', ' ..$.J '],
    legend: { J: M('wight', '-', 'n', 'n'), c: { ob: 'cage', at: 5, m: 'ghoul' }, z: { mark: 'z' }, a: M('ghoul', 'n', 'n', 'e'), b: M('acolyte', 'n', 'n', 'e') },
    unlock: [], reward: { gold: 25, items: ['i27'] } });

  add({ n: 'The Last Watch', act: 4, side: 1, reg: 'wax', place: 'Wren\'s shop', kind: 'Hold out', mins: 25, goal: { t: 'survive', n: 8, reinf: 2, text: 'Keep the shop until morning: 8 rounds' },
    intro: ['Wren: One night. Mine is the only shop with stock left, and it knows that.', 'Warden: I will take the watch. The whole of it. I would like to.'],
    outro: ['Warden: Morning. All quiet. Nothing to report.', 'Wren: You are bleeding on my counter. Thank you.'],
    lines: { start: ['Warden: Four lights. Keep two of them going and keep between them.', 'Wren: Not the good candles! ... Fine. The good candles.'] },
    ev: [{ on: 'round', n: 4, say: 'Unlit: It is only a shop. I will wait outside. All of the outside.', do: [['snuff'], ['spawn', 'ghoul', 'n', 'z']] }],
    map: ['.a.....b.', ' ..o.o.. ', '#D##D##D#', ' .c...c. ', '..o.S.o..', ' .S.k.S. ', '..o.S.o..', ' .c...c. ', '#D##D##D#', ' ..o.o.. ', '.z..$J.a.'],
    legend: { J: M('bat', '-', 'n', 'n'), c: { ob: 'candle' }, k: { ob: 'altar' }, z: { mark: 'z' }, a: M('ghoul', 'n', 'n', 'n'), b: M('wight', 'n', 'n', 'e') },
    unlock: [], reward: { gold: 30, items: ['i39'] } });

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
