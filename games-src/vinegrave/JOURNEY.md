# Vinegrave journey: "Who Lights the Lamp?"

An expedition across an overgrown island, 15 stops in four regions. Every stop is the real game on the whole open table; nothing is locked or hidden (playbook 2.3).
Region 1 puts one part of the game in the light at each stop: one aim, and one rule that holds for everybody.
Files: `campaign.json` (stops), `journey-story.json` (all words), `src/place.js` (map), `src/cast.js` (people, things, backdrops), `src/journey.js` (hooks), rules of the stops `applyTwist` in `src/engine.js`.

## The question and the truth
**Every evening at seven a lamp burns in the temple that nobody has ever reached. Who lights it?** Okoro says swamp gas, Tamsin treasure, Pell "a very old lamp. Left, I think."
**The truth:** Juno, the cook of the first expedition. Forty years ago she stayed for a hungry kitten; Pell promised to be back before the soup was cold, was late, then ashamed, and has led
every expedition in circles since. The lamp is no warning and guards no treasure: it means supper is ready. The guardians are her cats and other guests. The "three thousand years old" finds are her supper set.

| Who | Wants | Flaw | Speaks |
|---|---|---|---|
| You | to knock at that door | cannot let go | short questions |
| Pell, the guide | never to arrive | ashamed | dry, "Left, I think"; in the end asks the way |
| Tamsin | her name on a label | grabs | in museum labels |
| Dr Okoro Bell (funny) | to be right | certain of everything | "Three thousand years old"; in the end "I am not certain" (he changes) |
| Captain Quell | a crew | boasts, there is no crew | orders to nobody |

Visitors: Mira (her map is right, the island is wrong), the Sallow Twins (halves of a sentence), Dr Vane and the clerk (light by the hour), the Old Warden, Biscuit the cat, the lost explorer, Juno.
Laid out early: turned signposts (2), a washed bowl (2), the sandwich and the napkin ring (3), helpers who eat well (5), one set of footprints (6). **Twist 1**, stop 8: a guardian wears a collar, and Pell knows it.
**Twist 2**, stop 12: Pell turned the signposts. What grows: the supper set on the cloth on the beach, one piece per stop, and Juno gets it back.

## The stops
| # | Stop | Rival | Rule for everybody | Aim |
|---|---|---|---|---|
| 1 | First Steps | Tamsin | 3 rounds | win; the climb |
| 2 | Low Tide | Mira | 4 rounds, 3 more compasses | win and discover a ruin |
| 3 | Something Woke Up | Tamsin | 4 rounds, 2 ruins open with a guardian | win and beat a guardian |
| 4 | Market Day | Okoro | 4 rounds, 3 more coins | win and buy 2 cards |
| 5 | Write It Down | Okoro | 5 rounds, a jewel each | win and hire a helper |
| 6 | The Captain's Cove, boss | Quell | a Plane costs 3 coins, her toll | win |
| 7 | Three Camps | Mira, Okoro | 3 players, second places | win |
| 8 | Storm Season | Tamsin | 4 rounds | win |
| 9 | The Sallow Twins, boss | both twins | 2 more Dread cards | win |
| 10 | The Far Shore | Quell | second side of the island, lost explorers | win |
| 11 | Night Shift | Vane's clerk | 6 rounds | win |
| 12 | The Guide, boss | Pell | coins hire no Planes | win |
| 13 | Everybody Uphill | Mira, Quell | 4 ruins open with guardians | win |
| 14 | The Old Warden | the Warden | an idol each | win |
| 15 | The Lamp, boss | Vane, the clerk | magnifiers start on step 2: a race to the temple | win |

Old saves: ids c1 to c10 are kept, so a player of the old 10 stages stands at the same number with the same flags. 11 to 15 are new.
No market: it would be a list of numbers, and coins are a good of the game itself. The published way to play alone stays in the quick game: even against the gentlest published crew our beginner lost most of a small sample (10 games).

## Difficulty, measured
`node campsim.js 100` (5 minutes), 22 Dec 2026: 100 games per stop and level. The player is a sensible beginner: the Easy player of the quick game, who sees one free action ahead and misjudges
by about 3 points. "Win" includes the stop's own aim. Error about 5 points either way. Points: beginner, best rival, on Medium.
Rivals differ only in how well they play (`setup.skills`, a scale j0 to j100 in `src/ai.js`; `node campsim.js 100 all ladder` measures nine steps of it). The easier game after two losses: 20 steps lower.

| Stop | easy | medium | hard | points, rival |
|---|---|---|---|---|
| 1 First Steps | 89 % | 82 % | 68 % | 28, 21 |
| 2 Low Tide | 95 % | 79 % | 61 % | 42, 37 |
| 3 Something Woke Up | 91 % | 73 % | 62 % | 38, 32 |
| 4 Market Day | 89 % | 77 % | 53 % | 42, 34 |
| 5 Write It Down | 91 % | 71 % | 56 % | 56, 47 |
| 6 The Captain's Cove (boss) | 79 % | 71 % | 57 % | 50, 44 |
| 7 Three Camps | 80 % | 72 % | 52 % | 47, 41 |
| 8 Storm Season | 75 % | 66 % | 48 % | 39, 34 |
| 9 The Sallow Twins (boss) | 76 % | 61 % | 44 % | 43, 39 |
| 10 The Far Shore | 71 % | 54 % | 41 % | 45, 44 |
| 11 Night Shift | 65 % | 47 % | 40 % | 63, 62 |
| 12 The Guide (boss) | 66 % | 50 % | 39 % | 48, 48 |
| 13 Everybody Uphill | 62 % | 48 % | 33 % | 50, 50 |
| 14 The Old Warden | 60 % | 44 % | 38 % | 51, 55 |
| 15 The Lamp (boss) | 59 % | 44 % | 23 % | 56, 58 |

A person who learns on the way does better than this fixed beginner; how much is not measured.

## Where the boxes could come in (a note only: nothing of the journey is changed)
- New finds and leaders (x4): the finds from stop 4 (Market Day), one's own leader from stop 7 (Three Camps), when the base turn is known. The Ape stairs would suit stop 11, the Fire mountain stop 13, the red moon stop 14.
- Crew goals and the fierce crew (x3): stop 9 or later, only if a stop is ever played against the crew (none is now); a goal card would give such a stop its second aim.
- The second set (x5): its finds from stop 8, its two leaders with the other leaders at stop 7, its two climbs at stops 12 and 13; its six-chapter story stays a story of its own, outside the journey.
- Night and day temples (x7): after stop 14, for a player who knows both sides of the base board; the night first, the day second.
