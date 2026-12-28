# short-fuse: what is in, what is missing (made by scripts/coverage.py)

### The base game (2024, always): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Blue wires (values 1-12, four each) | 48 | 48 | in: test logic-test.js R1 | BOOK |
| Red wires (1.5 to 11.5) | 11 | 11 | in: test logic-test.js R1 R2 | BOOK |
| Yellow wires (1.1 to 11.1) | 11 | 11 | in: test logic-test.js R1 R2 | BOOK |
| Board | 1 | 1 | in: test logic-test.js R23 (dial on it) | BOOK |
| Detonator dial | 1 | 1 | in: test logic-test.js R23 R66 | BOOK |
| Wire stands | 5 | 5 | in: test logic-test.js R11 | BOOK |
| Info tokens (2 per value 1-12, 2 yellow) | 26 | 26 | in: test logic-test.js R4 | BOOK |
| Validation tokens | 12 | 12 | in: test logic-test.js R59 R61 | BOOK |
| Markers (4 yellow, 3 red, blank side and question side) | 7 | 7 | in: test logic-test.js R15 R16 | BOOK |
| Equal tag | 1 | 1 | in: test logic-test.js R75 R76 | BOOK |
| Not-equal tag | 1 | 1 | in: test logic-test.js R73 R76 | BOOK |
| Equipment cards, base values 1-12 | 12 | 12 | in: test logic-test.js R5 R73-R98 | BOOK |
| Equipment: extra card opened by a yellow pair | 1 | 1 | in: test logic-test.js R99 R100 | PHOTO |
| Equipment: double-number cards (2, 3, 9, 10, 11) | 5 | 5 | in: test logic-test.js R101-R107 | PHOTO |
| Character cards in the open box (captain + 4) | 5 | 5 | in: test logic-test.js R6 | BOOK |
| Character cards from a sealed box (other personal tools) | 4 | 4 | in: test logic-test.js R124-R128 | PHOTO |
| Constraint cards A-L | 12 | 12 | in: test logic-test.js R129-R140 | PHOTO |
| Challenge cards 1-10 | 10 | 10 | in: test logic-test.js R142-R157 | PHOTO |
| Number cards 1-12 | 12 | 12 | in: test game/rules-test.js 9, 15, 26, 47 | PHOTO |
| Order card (two sides: need 2 / need 4) | 1 | 1 | in: test game/rules-test.js 9 and 16 | PHOTO |
| Robot standee | 1 | 1 | in: test game/rules-test.js 43, 53, 59 | PHOTO |
| Hero standee (last job) | 1 | 1 | in: test game/rules-test.js 66 | BOOK |
| Two-floor bunker card | 1 | 1 | in: test game/rules-test.js 66 | PHOTO |
| Unsorted-wire X tokens | 5 | 5 | in: 5 in the workshop mod (the rule book prints no number); the page never runs out of them. Behaviour built (test game/rules-test.js 20, 35) | PHOTO |
| Even/odd tokens | 22 | 22 | in: 11 even and 11 odd in the workshop mods (the rule book prints no number); the page never runs out of them. Behaviour built (test game/rules-test.js 21) | PHOTO |
| x1/x2/x3 count tokens | 21 | 21 | in: 8, 8 and 5 in the workshop mods (the rule book prints no number); the page never runs out of them. Behaviour built (test game/rules-test.js 24) | PHOTO |
| Oxygen tokens | 32 | 32 | in: 32 in the workshop mods (the rule book prints no number); the page never runs out of them. Behaviour built (test game/rules-test.js 44, 49, 63) | PHOTO |
| Mission cards in the open box (1-8) | 8 | 8 | in: test logic-test.js R7; per job rows below | BOOK |
| Mission cards in sealed boxes (9-66) | 58 | 58 | in: test game/rules-test.js job scenarios (all but 25); per job rows below | PHOTO |
| Sealed surprise boxes | 5 | 0 | ours: no boxes to open: cards and tools arrive by job number (9, 31, 55) | BOOK |
| Rule stickers (spots A, B, C in the rule book) | 3 | 3 | in: test logic-test.js R100 R124 R164 | PHOTO |
| Resealable bags | 8 | 0 | ours: storage only, nothing to simulate | BOOK |
| Rule book | 1 | 1 | ours: our own rules pages (game/rules.js), own words | BOOK |
| Audio tracks of the sound jobs (19, 30, 42, 54, 66) | 5 | 5 | ours: five told jobs in our own words: device voice, a sound for each event, a card with the text; the printed recordings are not ours to use | PHOTO |
| Job 1: Boot Camp I | 1 | 1 | in: test logic-test.js R12 | PHOTO |
| Job 2: Boot Camp II | 1 | 1 | in: test logic-test.js R13 | PHOTO |
| Job 3: Boot Camp III | 1 | 1 | in: test logic-test.js R14 | PHOTO |
| Job 4: Field Day One | 1 | 1 | in: test logic-test.js R15 | PHOTO |
| Job 5: Field Day Two | 1 | 1 | in: test logic-test.js R158 | PHOTO |
| Job 6: Field Day Three | 1 | 1 | in: test logic-test.js R159 | PHOTO |
| Job 7: Last Lesson | 1 | 1 | in: test logic-test.js R160 | PHOTO |
| Job 8: Graduation | 1 | 1 | in: test logic-test.js R16 | PHOTO |
| Job 9: Pecking Order | 1 | 1 | in: test game/rules-test.js job 9 | PHOTO |
| Job 10: No Coffee Today | 1 | 1 | in: test game/rules-test.js job 10; holds our reading of a point the card leaves open (missions.json gaps) | PHOTO |
| Job 11: Colourblind | 1 | 1 | in: test game/rules-test.js job 11 | PHOTO |
| Job 12: Paperwork | 1 | 1 | in: test game/rules-test.js job 12 | PHOTO |
| Job 13: Triple Trouble | 1 | 1 | in: test game/rules-test.js job 13; holds our reading of a point the card leaves open (missions.json gaps) | PHOTO |
| Job 14: The Rookie | 1 | 1 | in: test game/rules-test.js job 14; holds our reading of a point the card leaves open (missions.json gaps) | PHOTO |
| Job 15: Garbled Orders | 1 | 1 | in: test game/rules-test.js job 15; holds our reading of a point the card leaves open (missions.json gaps) | PHOTO |
| Job 16: Same Again | 1 | 1 | in: test game/rules-test.js job 16 | PHOTO |
| Job 17: Fibber | 1 | 1 | in: test game/rules-test.js job 17 | PHOTO |
| Job 18: Searchlight | 1 | 1 | in: test game/rules-test.js job 18; holds our reading of a point the card leaves open (missions.json gaps) | PHOTO |
| Job 19: Cave Lair | 1 | 1 | in: told aloud over its own sounds, clock and crew wait; timings from a machine transcription; test logic-test.js R168 | PHOTO |
| Job 20: Odd One Out | 1 | 1 | in: test game/rules-test.js job 20 | PHOTO |
| Job 21: Even Stevens | 1 | 1 | in: test game/rules-test.js job 21; holds our reading of a point the card leaves open (missions.json gaps) | PHOTO |
| Job 22: Ruled Out | 1 | 1 | in: test game/rules-test.js job 22 | PHOTO |
| Job 23: Small Town | 1 | 1 | in: test game/rules-test.js job 23; holds our reading of a point the card leaves open (missions.json gaps) | PHOTO |
| Job 24: Head Count | 1 | 1 | in: test game/rules-test.js job 24; holds our reading of a point the card leaves open (missions.json gaps) | PHOTO |
| Job 25: Big Ears | 1 | 1 | in: the crew signs its numbers, no caption says one; test logic-test.js R161 | PHOTO |
| Job 26: Dwindling Options | 1 | 1 | in: test game/rules-test.js job 26; holds our reading of a point the card leaves open (missions.json gaps) | PHOTO |
| Job 27: Putty | 1 | 1 | in: test game/rules-test.js job 27 | PHOTO |
| Job 28: Butterfingers | 1 | 1 | in: test game/rules-test.js job 28 | PHOTO |
| Job 29: Read My Mind | 1 | 1 | in: test game/rules-test.js job 29 | PHOTO |
| Job 30: No Brakes | 1 | 1 | in: told aloud over its own sounds, clock and crew wait; timings from a machine transcription; test logic-test.js R168 | PHOTO |
| Job 31: Handicap | 1 | 1 | in: test game/rules-test.js job 31 | PHOTO |
| Job 32: Clown Tricks | 1 | 1 | in: test game/rules-test.js job 32 | PHOTO |
| Job 33: High Roller | 1 | 1 | in: test game/rules-test.js job 33 | PHOTO |
| Job 34: Mole Hunt | 1 | 1 | in: test game/rules-test.js job 34 | PHOTO |
| Job 35: Hard-Wired | 1 | 1 | in: test game/rules-test.js job 35 | PHOTO |
| Job 36: Beach Panic | 1 | 1 | in: test game/rules-test.js job 36 | PHOTO |
| Job 37: Moving Goalposts | 1 | 1 | in: test game/rules-test.js job 37 | PHOTO |
| Job 38: Blind Spot | 1 | 1 | in: test game/rules-test.js job 38; holds our reading of a point the card leaves open (missions.json gaps) | PHOTO |
| Job 39: The Noble Four | 1 | 1 | in: test game/rules-test.js job 39; holds our reading of a point the card leaves open (missions.json gaps) | PHOTO |
| Job 40: Tower Block | 1 | 1 | in: test game/rules-test.js job 40 | PHOTO |
| Job 41: Snare Tango | 1 | 1 | in: test game/rules-test.js job 41; 41 also fuse start; holds our reading of a point the card leaves open (missions.json gaps) | PHOTO |
| Job 42: Big Top | 1 | 1 | in: told aloud over its own sounds, clock and crew wait; timings from a machine transcription; test logic-test.js R168 | PHOTO |
| Job 43: Robo-Pal | 1 | 1 | in: test game/rules-test.js job 43; holds our reading of a point the card leaves open (missions.json gaps) | PHOTO |
| Job 44: Deep Dive | 1 | 1 | in: test game/rules-test.js job 44; holds our reading of a point the card leaves open (missions.json gaps) | PHOTO |
| Job 45: Volunteers | 1 | 1 | in: test game/rules-test.js job 45; holds our reading of a point the card leaves open (missions.json gaps) | PHOTO |
| Job 46: Lucky Sevens | 1 | 1 | in: test game/rules-test.js job 46; holds our reading of a point the card leaves open (missions.json gaps) | PHOTO |
| Job 47: Mental Math | 1 | 1 | in: test game/rules-test.js job 47; holds our reading of a point the card leaves open (missions.json gaps) | PHOTO |
| Job 48: Yellow Trio | 1 | 1 | in: test game/rules-test.js job 48; holds our reading of a point the card leaves open (missions.json gaps) | PHOTO |
| Job 49: Bottle Post | 1 | 1 | in: test game/rules-test.js job 49; holds our reading of a point the card leaves open (missions.json gaps) | PHOTO |
| Job 50: Lights Out | 1 | 1 | in: test game/rules-test.js job 50 | PHOTO |
| Job 51: Yes, Boss! | 1 | 1 | in: test game/rules-test.js job 51 | PHOTO |
| Job 52: Two-Faced | 1 | 1 | in: test game/rules-test.js job 52; holds our reading of a point the card leaves open (missions.json gaps) | PHOTO |
| Job 53: Robo-Rogue | 1 | 1 | in: test game/rules-test.js job 53; holds our reading of a point the card leaves open (missions.json gaps) | PHOTO |
| Job 54: Red Tide | 1 | 1 | in: told aloud over its own sounds, clock and crew wait; timings from a machine transcription; seven leaks heard, so four reds stay in the pile; test logic-test.js R168 | PHOTO |
| Job 55: Dare Board | 1 | 1 | in: test game/rules-test.js job 55 | PHOTO |
| Job 56: Haywire | 1 | 1 | in: test game/rules-test.js job 56; holds our reading of a point the card leaves open (missions.json gaps) | PHOTO |
| Job 57: Self-Destruct | 1 | 1 | in: test game/rules-test.js job 57; holds our reading of a point the card leaves open (missions.json gaps) | PHOTO |
| Job 58: Probe Party | 1 | 1 | in: test game/rules-test.js job 58 | PHOTO |
| Job 59: Robot Guide | 1 | 1 | in: test game/rules-test.js job 59; holds our reading of a point the card leaves open (missions.json gaps) | PHOTO |
| Job 60: Dare Board Again | 1 | 1 | in: test game/rules-test.js job 60 | PHOTO |
| Job 61: Pass It On | 1 | 1 | in: test game/rules-test.js job 61; holds our reading of a point the card leaves open (missions.json gaps) | PHOTO |
| Job 62: Meteor Run | 1 | 1 | in: test game/rules-test.js job 62 | PHOTO |
| Job 63: Unsinkable | 1 | 1 | in: test game/rules-test.js job 63 | PHOTO |
| Job 64: Double Haywire | 1 | 1 | in: test game/rules-test.js job 64; holds our reading of a point the card leaves open (missions.json gaps) | PHOTO |
| Job 65: Hot Potato | 1 | 1 | in: test game/rules-test.js job 65; holds our reading of a point the card leaves open (missions.json gaps) | PHOTO |
| Job 66: Bunker Showdown | 1 | 1 | in: told aloud over its own sounds, clock and crew wait; timings from a machine transcription; test logic-test.js R168 | PHOTO |
| Per-job two-player wire mixes and removed equipment | 33 | 33 | in: every job whose card gives a two-player line; test logic-test.js R162 R163 | PHOTO |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Players 2 to 5 |  | in | logic-test.js R7 |
| Stands: 2 players take two each; 3 players: captain two, others one; 4-5 one each |  | in | logic-test.js R8 R9 R10 |
| Two stands count as one hand (cuts, opening token) |  | in | logic-test.js R20 R55 |
| Training jobs 1-3 use only low blue values and limited red/yellow ranges |  | in | logic-test.js R12 R13 R14 |
| Red/yellow "exactly N": values shown with markers |  | in | logic-test.js R15 |
| Red/yellow "N of M": candidates marked with ?, rest set aside unseen |  | in | logic-test.js R16 |
| Deal as evenly as possible, each stand sorted ascending; decimals only sort |  | in | logic-test.js R17 R19 |
| Who gets the extra wires of an uneven deal |  | ours: book does not say; ours: turn order from the captain | logic-test.js R18 |
| One equipment card per player (none in jobs 1-2) |  | in | logic-test.js R21 R22 |
| Dial starts according to the player count |  | in | logic-test.js R23 |
| Captain takes the captain card, the others choose a character |  | in | logic-test.js R24 |
| Opening info: captain first, clockwise, one token on an own blue wire, never yellow |  | in | logic-test.js R25 R26 |
| Captain role passes left before each new job or retry |  | in | logic-test.js R27 |
| One action per turn, clockwise |  | in | logic-test.js R28 R29 |
| A player with no wires is skipped |  | in | logic-test.js R30 |
| Dual cut: name a value you hold, point at one teammate wire |  | in | logic-test.js R35 R37 R38 |
| Dual cut success: both wires cut, stay in place; actor picks which own wire |  | in | logic-test.js R39 R40 R41 |
| Dual cut miss: dial advances, true token placed; own wire stays secret |  | in | logic-test.js R42 R45 |
| Pointing at a red wire in a dual cut: bomb explodes |  | in | logic-test.js R36 R44 |
| A wrong guess on purpose is allowed |  | in | logic-test.js R46 |
| Naming a value you do not hold (official answer: house penalty) |  | ours: we forbid the call | logic-test.js R35 |
| Info tokens run short (official answer) |  | in: engine takes tokens from a supply; no test of the empty-supply case | logic-test.js R165 |
| Solo cut only if you hold all remaining copies: 4, or the last 2; never 3 |  | in | logic-test.js R51 R52 R53 R54 |
| Reveal own red wires when nothing else is left |  | in: made automatic at turn start | logic-test.js R31 R32 R33 |
| Yellow: cut like blue under one shared value; miss shows yellow token |  | in | logic-test.js R43 R47 R48 R56 |
| Validation token when all four of a value are cut |  | in | logic-test.js R59 R60 R61 |
| Win: all stands empty |  | in | logic-test.js R62 R34 |
| Lose: red cut or dial reaches the end; N-1 misses survived |  | in | logic-test.js R49 R63 R64 R65 |
| Equipment unlocks on the first two cut wires of its value; once per job |  | in | logic-test.js R67 R68 R69 |
| Equipment usable by anyone at any time unless the card says otherwise; several in a row |  | in | logic-test.js R70 R71 R72 |
| Value-probe card (two values) combines with two-, three-wire or whole-stand probe |  | in: two-wire pairing tested; no test with the three-wire or whole-stand probe | logic-test.js R108 R166 |
| Character tool once per job; recharge card can restore |  | in | logic-test.js R122 R88 R114 |
| Two-wire probe: either wire may match; holder picks if both do |  | in | logic-test.js R115 R116 |
| Two-wire probe miss: one token on one of the two |  | in | logic-test.js R117 |
| Two-wire probe with one red is safe; two reds explode; never yellow |  | in | logic-test.js R118 R119 R120 R121 |
| Red handling and miss token for three-wire and whole-stand probes |  | ours: our extension of the two-wire ruling | logic-test.js R111 R112 |
| No talking about hands, memory or guesses; tactics and reminders allowed |  | ours: the page has no chat; computer players use only public facts (game/hidden-test.js) |  |
| Jobs may be played in any order (recommended in order); retry after failure with a new deal |  | in: no test of free job choice | logic-test.js R27 R167 |
| Open the next sealed box after clearing the last job of the one before |  | ours: no sealed boxes on screen; unlocks follow job numbers |  |
| Sound jobs can be played with the recording (web code on the card) |  | ours: told by the page itself, no phone or code needed; our own words and sounds | logic-test.js R168 |
| Solo play (not in the rule book) |  | ours: computer teammates fill empty seats; a one-person variant is mentioned by listings only |  |

### Extra job A: marked reds (job 67) (2024, on by default): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Job card 67 | 1 | 1 | in: compared with the free card, both sides; test game/x-test.js x1-1 | BOOK |
| New pieces needed (base pieces only) | 0 | 0 | in: no new pieces; nothing to build. test logic-test.js R1 | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up: wires of one job are dealt from one shuffled pool | replaces: All 48 blue, no yellow, and 2 red per stand (8 or 10) dealt face down, exactly two to each stand, before sorting | in | game/x-test.js x1-1 |
| Board markers show which reds are in play | removes: No red markers go on the board | in | game/x-test.js x1-2 |
| Info tokens start in the supply | adds: Each owner lays beside each stand the number tokens matching the whole-number part of the two reds on it (red 2.5 gives a 2) | in | game/x-test.js x1-3 x1-7 |
| Opening info token per player | exception: Still placed, chosen from the tokens left in the supply | in | game/x-test.js x1-4 |
| A miss or the note card places a token | exception: If no token of that value is left, the value is said aloud and no token is placed | in | game/x-test.js x1-5 x1-6 |

### Three pencil jobs (68-70) (2024, on by default): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Job cards 68, 69, 70 | 3 | 3 | in: test game/x-test.js x2-1 x2-8 x2-14 | BOOK |
| Tracking sheet for job 68 (13 two-box rows) | 1 | 1 | in: the printed numbers, row by row: content/x2.json, publisher's free sheet, compared with the same sheet in the workshop mods; test game/x-test.js x2-1 | PHOTO |
| Tracking sheet for job 69 (5 rows of 5 boxes, 6 break cups) | 1 | 1 | in: the printed numbers, row by row: content/x2.json, publisher's free sheet, compared with the same sheet in the workshop mods; test game/x-test.js x2-1 | PHOTO |
| Tracking sheet for job 70 (13 two-box nodes, 4 break cups, 3 bonus links) | 1 | 1 | in: the printed numbers, row by row: content/x2.json, publisher's free sheet, compared with the same sheet in the workshop mods; test game/x-test.js x2-1. One cup hangs on no pair; the sheet does not say how it opens. Ours: an earned link may go to it (x2-19) | PHOTO |
| Pencil (players supply) | 1 | 1 | in: the page ticks the boxes you choose; test game/x-test.js x2-3 | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| 68 set-up: wire mix | adds: 1 red, 4 yellow; a shared grid of 13 rows of two boxes (each blue value twice, two boxes for yellow pairs) | in | game/x-test.js x2-1 |
| 68: a cut has no side effect | adds: After each cut pair, one box of that value must be ticked (cutter chooses which); a four-wire solo ticks both | in | game/x-test.js x2-3 x2-4 |
| 68: the dial moves only on misses | adds: A completed row forces its printed effect: 6 rows push the dial on one step, 6 pull it back one, 1 row does nothing | in | game/x-test.js x2-2 x2-5 x2-6 |
| 68: the dial may not be turned past its start by the rewind card | replaces: Being pushed back past the starting space also loses (as does reaching the end) | in | game/x-test.js x2-7 |
| 69 set-up: wire mix | adds: 1 red, 2 yellow; five rows of five boxes holding each blue pair once or twice and the yellow pair | in | game/x-test.js x2-8 |
| Any value you hold may be cut | exception: 69: only a value that is the left-most unticked box of some row may be cut | in | game/x-test.js x2-9 |
| 69: solo cut | exception: A four-wire solo ticks both boxes even if only one is open; at least one must be open | in | game/x-test.js x2-10 |
| 69: finishing a row | adds: Makes one break cup usable; one cup is usable from the start | in | game/x-test.js x2-11 |
| 69/70: you must act | adds: At the start of your turn you may spend a usable cup to pass and name the next player; with no legal cut and no cup the dial advances 1 | in | game/x-test.js x2-12 x2-13 |
| 70 set-up | adds: 1 red, 4 yellow; a map of 13 two-box nodes around a start square. After the opening tokens, the first player and the next two each draw one link from the start to a node | in | game/x-test.js x2-14 x2-15 |
| Any value you hold may be cut | exception: 70: only values written in a node linked to the start (directly or through finished nodes); order inside a node is free | in | game/x-test.js x2-16 |
| 70: finishing a node | adds: The player draws one more link from the start without consulting; cups and bonus spots become usable when joined to a finished node; a bonus spot gives one extra link | in | game/x-test.js x2-17 |
| 70: solo cut of four | exception: Both boxes of that value must be reachable | in | game/x-test.js x2-18 |

### Pair job for two (71) (2025, on by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Job card 71 | 1 | 1 | in: compared with the free card; test game/x-test.js x3-1 | BOOK |
| Heart-shaped position tokens | 2 | 2 | in: test game/x-test.js x3-3 | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| 2 to 5 players | replaces: Exactly 2 players (two stands each) | in | game/x-test.js x3-1 |
| Wire mix and deal | replaces: All blue, 1 red, 4 yellow; the yellows are dealt first, one face down to each stand | in | game/x-test.js x3-2 |
| Set-up | adds: Each player puts their token beside one of their own stands | in | game/x-test.js x3-3 |
| Equipment count equals player count | replaces: A real couple takes 1 or 2 cards picked by the digits of their years together (0 or a repeated digit: free choice of the second); others take 1 at random | in: the second card is picked from the numbered base cards | game/x-test.js x3-4 x3-5 |
| Dual cut may target any teammate wire | exception: Only a wire on the partner stand that carries the partner token; your own matching wire may come from either stand | in | game/x-test.js x3-6 x3-7 |
| End of turn | adds: You may move your own token to your other stand, without any communication | in | game/x-test.js x3-8 |
| Misses | adds: If you notice you cut on a stand without the token, the dial advances 1 | ours: the page does not let you point at a stand without the heart, so the slip and its fuse step cannot happen | game/x-test.js x3-6 |

### Big crowd job (12-30 players, print-and-play) (2025, off by default): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Instruction sheets (coordinator) | 1 | 0 | missing: read in full from the free print-and-play file (content/x4.json). Not built: at least three tables play at once round one shared dial with a coordinator; the engine holds one table of five (content/todo.md) | BOOK |
| Job card (printed once per table plus one) | 4 | 0 | missing: read in full from the free print-and-play file (content/x4.json). Not built: at least three tables play at once round one shared dial with a coordinator; the engine holds one table of five (content/todo.md) | BOOK |
| Value fuse cards, one per value 1-12 | 12 | 0 | missing: read in full from the free print-and-play file (content/x4.json). Not built: at least three tables play at once round one shared dial with a coordinator; the engine holds one table of five (content/todo.md) | BOOK |
| Two-value wire cards | 18 | 0 | missing: read in full from the free print-and-play file (content/x4.json). Not built: at least three tables play at once round one shared dial with a coordinator; the engine holds one table of five (content/todo.md) | BOOK |
| Shared dial with an end mark on both sides | 1 | 0 | missing: read in full from the free print-and-play file (content/x4.json). Not built: at least three tables play at once round one shared dial with a coordinator; the engine holds one table of five (content/todo.md) | BOOK |
| Small markers per table, one per value (players supply) | 12 | 0 | missing: read in full from the free print-and-play file (content/x4.json). Not built: at least three tables play at once round one shared dial with a coordinator; the engine holds one table of five (content/todo.md) | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| 2 to 5 players at one table | replaces: 12 to 30 players at several tables of 3-5, one base box per table, one coordinator, all tables start together | missing: read in full from the free print-and-play file (content/x4.json). Not built: at least three tables play at once round one shared dial with a coordinator; the engine holds one table of five (content/todo.md) |  |
| Each table has its own dial | replaces: One shared dial starting at a printed start space; every miss at any table advances it | missing: read in full from the free print-and-play file (content/x4.json). Not built: at least three tables play at once round one shared dial with a coordinator; the engine holds one table of five (content/todo.md) |  |
| Set-up per table | exception: Normal set-up plus 1 red; the rewind card (6) and damper card (9) are swapped for others if drawn | missing: read in full from the free print-and-play file (content/x4.json). Not built: at least three tables play at once round one shared dial with a coordinator; the engine holds one table of five (content/todo.md) |  |
| Equipment in play | adds: In addition, as many special cards as players at the table: the 12 fuse cards are dealt first, the rest filled with random two-value cards | missing: read in full from the free print-and-play file (content/x4.json). Not built: at least three tables play at once round one shared dial with a coordinator; the engine holds one table of five (content/todo.md) |  |
| Card unlock | adds: A special card unlocks like equipment: a cut pair of each value shown on it (fuse cards show one value twice) | missing: read in full from the free print-and-play file (content/x4.json). Not built: at least three tables play at once round one shared dial with a coordinator; the engine holds one table of five (content/todo.md) |  |
| Two-value card effect | adds: Any time: move the shared dial one step, either way | missing: read in full from the free print-and-play file (content/x4.json). Not built: at least three tables play at once round one shared dial with a coordinator; the engine holds one table of five (content/todo.md) |  |
| Fuse card effect | adds: When the holding table finishes all four of that value the fuse is secured: dial back 1, announced, all tables remove that value marker | missing: read in full from the free print-and-play file (content/x4.json). Not built: at least three tables play at once round one shared dial with a coordinator; the engine holds one table of five (content/todo.md) |  |
| Cutting the second pair of a value | adds: At tables without that fuse card, doing so while the fuse is not yet secured advances the shared dial 1 | missing: read in full from the free print-and-play file (content/x4.json). Not built: at least three tables play at once round one shared dial with a coordinator; the engine holds one table of five (content/todo.md) |  |
| Difficulty | adds: First time: special cards dealt before the opening tokens. Practised: after. Experts: after, plus 2 yellow wires per table | missing: read in full from the free print-and-play file (content/x4.json). Not built: at least three tables play at once round one shared dial with a coordinator; the engine holds one table of five (content/todo.md) |  |
| Lose on red or dial end | replaces: No instant loss: the coordinator counts 1 per red cut and 1 per time the dial reaches or would pass an end mark; play goes on | missing: read in full from the free print-and-play file (content/x4.json). Not built: at least three tables play at once round one shared dial with a coordinator; the engine holds one table of five (content/todo.md) |  |
| Win/lose | replaces: Scored by explosions: 0-4 best, 5-10 good, 11-15 fair, 16 or more poor | missing: read in full from the free print-and-play file (content/x4.json). Not built: at least three tables play at once round one shared dial with a coordinator; the engine holds one table of five (content/todo.md) |  |

### Upright wires and end wires kit (2026, off by default: end wires for jobs 1-66 are in; the 11 kit jobs are not (their cards are not public)): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Replacement upright wire tiles, blue | 48 | 48 | in: the same 48 wires stand on the table when the kit is on; test game/x-test.js x5-1 x5-2 | BOOK |
| Replacement upright wire tiles, red | 11 | 11 | in: as above; test game/x-test.js x5-2 | BOOK |
| Replacement upright wire tiles, yellow | 11 | 11 | in: as above; test game/x-test.js x5-2 | BOOK |
| End wires (one sorts as 0, one as 13) | 2 | 2 | in: test game/x-test.js x5-1 | BOOK |
| Draw bags (red, yellow, black) | 3 | 0 | ours: the page mixes and deals; there is nothing to draw from by hand | BOOK |
| Rule and job booklet | 1 | 0 | part: the leaflet is on our own page (game/rules.js, page x5), compared line by line in two languages; the job cards are not public | BOOK |
| Score sheet | 1 | 0 | ours: the job list on the start page ticks what you have won | LIST |
| Kit job 1 of 11 (end wires may be swapped by the swap or hook cards) | 1 | 0 | part: set-up side read on a product photo: 1 red, 2 of 3 yellow, both end wires, 0 and 13. The rules side is not shown, so it is not built. Looked (27 Dec): the 10 workshop mods of the game, every object (none newer than the kit); the free leaflet in two languages; the official answers page of Oct 2026; the publisher's product photos; shops, reviews and forums in English, French and German | PHOTO |
| Kit job 2 of 11 (end wires must be a player's last cut) | 1 | 0 | not public: only hints on the official answers page. Looked (27 Dec): the 10 workshop mods of the game, every object (none newer than the kit); the free leaflet in two languages; the official answers page of Oct 2026; the publisher's product photos; shops, reviews and forums in English, French and German | BOOK |
| Kit job 3 of 11 (end wires may be swapped by the swap or hook cards) | 1 | 0 | not public: only hints on the official answers page. Looked (27 Dec): the 10 workshop mods of the game, every object (none newer than the kit); the free leaflet in two languages; the official answers page of Oct 2026; the publisher's product photos; shops, reviews and forums in English, French and German | BOOK |
| Kit job 4 of 11 (an orphan wire exists; dual or solo cuts allowed) | 1 | 0 | not public: only hints on the official answers page. Looked (27 Dec): the 10 workshop mods of the game, every object (none newer than the kit); the free leaflet in two languages; the official answers page of Oct 2026; the publisher's product photos; shops, reviews and forums in English, French and German | BOOK |
| Kit job 5 of 11 (some wires lie over others) | 1 | 0 | not public: only hints on the official answers page. Looked (27 Dec): the 10 workshop mods of the game, every object (none newer than the kit); the free leaflet in two languages; the official answers page of Oct 2026; the publisher's product photos; shops, reviews and forums in English, French and German | BOOK |
| Kit job 6 of 11 (holder of both end wires solo cuts them last) | 1 | 0 | not public: only hints on the official answers page. Looked (27 Dec): the 10 workshop mods of the game, every object (none newer than the kit); the free leaflet in two languages; the official answers page of Oct 2026; the publisher's product photos; shops, reviews and forums in English, French and German | BOOK |
| Kit job 7 of 11 (columns of wires; both end wires solo cut last) | 1 | 0 | not public: only hints on the official answers page. Looked (27 Dec): the 10 workshop mods of the game, every object (none newer than the kit); the free leaflet in two languages; the official answers page of Oct 2026; the publisher's product photos; shops, reviews and forums in English, French and German | BOOK |
| Kit job 8 of 11 (wires stacked: a wire under another is blocked) | 1 | 0 | not public: hints only: probes need free wires, tags go on one row, a sweep also counts blocked wires. Looked (27 Dec): the 10 workshop mods of the game, every object (none newer than the kit); the free leaflet in two languages; the official answers page of Oct 2026; the publisher's product photos; shops, reviews and forums in English, French and German | BOOK |
| Kit job 9 of 11 (an end wire copies a blue value) | 1 | 0 | not public: only hints on the official answers page. Looked (27 Dec): the 10 workshop mods of the game, every object (none newer than the kit); the free leaflet in two languages; the official answers page of Oct 2026; the publisher's product photos; shops, reviews and forums in English, French and German | BOOK |
| Kit job 10 of 11 (wires stand or lie down) | 1 | 0 | not public: only hints on the official answers page. Looked (27 Dec): the 10 workshop mods of the game, every object (none newer than the kit); the free leaflet in two languages; the official answers page of Oct 2026; the publisher's product photos; shops, reviews and forums in English, French and German | BOOK |
| Kit job 11 of 11 (two towers of wires) | 1 | 0 | not public: only hints on the official answers page. Looked (27 Dec): the 10 workshop mods of the game, every object (none newer than the kit); the free leaflet in two languages; the official answers page of Oct 2026; the publisher's product photos; shops, reviews and forums in English, French and German | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Wires sit in plastic stands | replaces: Tiles stand upright in a row on the table; "stand" means such a row (two rows for a two-stand player) | in: look of the table, class "up" | game/x-test.js x5-1 x5-2 |
| Mission reds/yellows are drawn from the face-down pile | adds: Bags hold the extra wires; they are mixed in the black bag before dealing | ours: the end wires go into the same shuffled pool as the reds and yellows; no bags to handle | game/x-test.js x5-1 |
| Sorting uses blue numbers and decimals | adds: End wires sort as 0 (far left) and 13 (far right) | in | game/x-test.js x5-1 |
| Wire values: 1-12, red, yellow | adds: Once play starts both end wires share one value of their own and must be cut together | in | game/x-test.js x5-3 |
| Jobs 1-66 (optional spice, level 1) | combination: End wires may be added; they act like blue, but a miss on one places no token: the holder just says it is an end wire | in | game/x-test.js x5-4 |
| Jobs 1-66 (optional spice, level 2) | combination: As level 1, and naming a wrong value on an end wire explodes, like red | in | game/x-test.js x5-5 |
| Some jobs | exception: Jobs with very special rules do not allow the added end wires (list not public) | ours: the leaflet says that some jobs do not allow them but names none; ours: jobs whose own rule picks the number, turns wires round or changes what a token means (32 of 66) | game/x-test.js x5-6 |
| Multi-wire probes | exception: May search for an end wire. Aimed with another value at only end and red wires: owner says end wire (level 1) or boom (level 2) | in | game/x-test.js x5-7 x5-8 |
| Note card (4) | exception: May not be used on an end wire | in | game/x-test.js x5-9 |
| Sweep card (8) | exception: Asks only blue 1-12, never end wires | in | game/x-test.js x5-10 |
| Damper card (9) | adds: Also prevents the explosion from a wrong call on an end wire (level 2 or jobs where that explodes) | in | game/x-test.js x5-11 |
| Swap card (2) and hook card (11-11) | combination: Official answers for kit jobs 1, 3 and 4: end wires may be moved by them | in: the official answer is for kit jobs; ours: the same in jobs 1 to 66 | game/x-test.js x5-12 |
| Upright/lying wires (kit job 10) | exception: Probes only point at standing wires; moved wires keep their posture; vaporiser (10-10) cuts lying ones too | not public: only a hint about kit job 10; its set-up is on a sealed card |  |
| Two towers (kit job 11) | exception: Equipment cannot be used on tower wires | not public: only a hint about kit job 11; its set-up is on a sealed card |  |
| Order of play | adds: No need to finish jobs 1-66 before the kit jobs | in | logic-test.js R167 |
