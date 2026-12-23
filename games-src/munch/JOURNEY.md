# Doorkick Dungeon: the journey "Please Knock"

20 stops, 4 floors, 4 bosses, in one dungeon cut open like a doll's house. Every stop is a real game on the published rules, with 2 to 5 more treasures for everybody at the start and at most one rule card, which counts for everybody.
Files: `campaign.json` (stops), `journey-story.json` (all words), `place.js` (house, map, backdrops), `jcast.js` (people, things), `journey.js` (hooks), `campaign.js` (start and end of a stop),
`stopRules` in `engine.js` (rule card, level that wins, treasures, first dungeon, the rivals' skill). Colours: `journey.css`.

## The question and the truth
**Every door we kicked in yesterday is whole again today, painted, with a note: "Please knock. Thank you. D." Who mends the doors, and who is D.?** Hobb says damp.
**The truth:** there never was a first hero. Thirty years ago Hobb came home late, had lost his key and kicked in his own front door. His wife Dot, a carpenter, asked who would mend it. He said "I will get
somebody" and has sold tickets ever since, so that it was always somebody else who kicked. The dungeon is Dot's house, the monsters are her lodgers, the treasure is their bathroom.
Dot was never locked in: she is a little behind with the doors (1,011). And the key was always under the mat.

| Who | Wants | Flaw | Speaks |
|---|---|---|---|
| You, the Rookie (changes) | the Golden Boot | kicks first | short, dry questions; in the end knocks |
| Hobb, the Doorwarden | that nobody reaches the last door | ashamed, sells everything instead of saying it | prices and excuses; one boot, one slipper |
| Pip | to be your best friend | betrays only best friends | says sorry before he does it |
| Norbert, a monster (the funny one) | one bath with the door shut | too polite | like a letter from a neighbour |
| Dot | to finish the doors | no small talk | in notes, shorter and shorter |

Rivals and visitors: Bodkin (speaks of Bodkin), Grub (everything has a price), Morwen (numbered items), Wrenna (tells you her plan, darling), Tansy (finds everything except the thing).
Laid out early: Hobb's one boot (opening, 5), "nobody ever looks at a mat" (5), the waxed floor (4), the unpaid bill (8), the broom (9), names on the doors (10), "ask Hobb for his shoe size" (15).
**Twist 1**, stop 10: the monsters live here, and they have a card with your face on it. **Twist 2**, stop 16: the Golden Boot is Hobb's.
**What grows:** the loot in the yard, one thing for every stop. It is the lodgers' own bathroom. When the journey is done everybody has their things back and only the key is left.
No market: it would be a list of numbers. Nothing in the story says where cards come from.

## The stops
"Treasures" is how many more everybody starts with; without them one game in ten ran over 25 to 35 rounds. "Wins at" is the level that wins there; under 10 it stands on the rule card beside the door.

| # | Id | Stop | Rivals | Rule card for everybody | New cards in the decks | Treasures | Wins at | Win rate Easy / Medium / Hard | Rounds |
|---|---|---|---|---|---|---|---|---|---|
| | | **The Front Hall** | | | | | | | |
| 1 | c1 | The First Door | Pip, Tansy | none | none | 2 | 5 | 83 % / 74 % / 63 % | 5 |
| 2 | c2 | Occupied! | Tansy, Pip | none | none | 2 | 5 | 83 % / 81 % / 59 % | 6 |
| 3 | n1 | Sorry in Advance | Pip, Grub | Help win a fight and you go up a level too. | none | 2 | 6 | 87 % / 71 % / 62 % | 6 |
| 4 | n2 | Forwards, Backwards | Bodkin, Tansy | Everyone has +1 to run away. | none | 2 | 6 | 85 % / 72 % / 61 % | 6 |
| 5 | c3 | Grub's Toll, boss | Grub, Pip | 700 gold of items buys a level. | none | 2 | 7 | 87 % / 70 % / 54 % | 7 |
| | | **The Wet Floor** | | | | | | | |
| 6 | c4 | Four at the Table | Bodkin, Pip, Tansy | none | none | 3 | 8 | 91 % / 68 % / 53 % | 8 |
| 7 | n3 | Cousins to Tea | Grub, Tansy | none | Orcs | 3 | 9 | 76 % / 64 % / 53 % | 8 |
| 8 | c5 | The Unpaid Bill | Grub, Tansy, Pip | Everyone started with 5 more treasures. | none | 5 | 9 | 83 % / 60 % / 51 % | 7 |
| 9 | n4 | Bodkin Sings | Bodkin, Morwen, Tansy | none | Small Folk | 3 | 9 | 77 % / 60 % / 46 % | 7 |
| 10 | c6 | Morwen's List, boss | Morwen, Bodkin, Tansy | No charity: extra cards are thrown away. | Orcs | 3 | 10 | 77 % / 61 % / 52 % | 9 |
| | | **The Stables** | | | | | | | |
| 11 | c7 | Pony Rides | Pip, Grub, Bodkin | none | Saddle Up | 3 | 10 | 76 % / 62 % / 43 % | 6 |
| 12 | n5 | Help Wanted | Wrenna, Grub, Pip | Every won fight gives 1 extra treasure. | Saddle Up | 3 | 10 | 70 % / 58 % / 43 % | 6 |
| 13 | c8 | Mind the Elbows | Bodkin, Grub, Tansy, Pip | none | Small Folk | 3 | 10 | 70 % / 53 % / 42 % | 8 |
| 14 | n6 | He Has a Job at the Bank | Tansy, Morwen, Grub | none | Wild Things | 3 | 10 | 69 % / 55 % / 48 % | 8 |
| 15 | c9 | All According to Plan, boss | Wrenna, Morwen, Tansy | none | Saddle Up, Wild Things | 3 | 10 | 67 % / 52 % / 37 % | 6 |
| | | **The Bottom** | | | | | | | |
| 16 | n7 | The Floor That Walks | Grub, Wrenna, Pip | Starts in the Brass Corridor. | Cellars | 3 | 10 | 60 % / 50 % / 36 % | 8 |
| 17 | n8 | Nobody Is Quite Dead | Morwen, Bodkin, Grub | Starts in the Hall of Bones. | Small Folk, Cellars | 3 | 10 | 62 % / 53 % / 31 % | 8 |
| 18 | n9 | They Brought Chairs | Bodkin, Tansy, Grub, Pip | Starts on the Crowded Stairs. | Saddle Up, Cellars | 3 | 10 | 52 % / 44 % / 36 % | 7 |
| 19 | n10 | One Honest Game | Pip, Wrenna, Morwen | Starts in the Spring Wall Room. | Wild Things, Cellars | 3 | 10 | 55 % / 43 % / 33 % | 7 |
| 20 | c10 | The Last Door, boss | Hobb, Morwen, Wrenna | Starts on the Beetle Floor. | all five | 3 | 10 | 59 % / 42 % / 31 % | 6 |

Ids c1 to c10 are the old chapters: a player keeps the stars and prizes, and a new stop in front of a won old one counts as passed.

## Difficulty, measured
`node campsim.js 400` (about a minute), 22 Dec 2026: 400 games per stop and level, error about 5 points either way. The player is a stand-in for a sensible beginner (skill 52: one move in ten is a random
one, and a chance to stop a rival is often missed). No person was measured. Rivals differ only in how well they play (`setup.skills`, -20 to 100; -20 plays legal moves at random); nobody starts ahead, except that
the new card of a stop lies in your hand. The easier game after two losses: 30 steps lower. With equal players the chance would be 33 % at a table of three, 25 % at four, 20 % at five.
`node campsim.js 175 all ladder` measures nine steps of the rivals' skill at every stop.

Bosses play in their own way (`p.sty` in `ai.js`): Grub sells early and helps anyone who pays, Morwen curses the leader at once, Wrenna keeps every trick until somebody is two levels from the end,
Hobb stops anybody within three levels of the end and helps nobody there.

## Tests
`node journey-test.js` (cards, plates and all lines at four sizes, losing twice, old saves), `node journey-play.js 1,10,20` (whole games by taps), `?story=all` reads everything.

## Where the later sets could come in (not built, the journey is unchanged)
Stacked Decks from stop 13 (races and classes are known by then), Hooves and Scales from stop 12 (steeds and hirelings), Deeper Cellars from stop 17, Tooth and Fossil at stop 19. The Red Door (Cellars, stops 16 to 20) now takes only the hero who opens it; measured again on 23 Dec with 200 games a stop: all 20 stops within the error of the table above.
