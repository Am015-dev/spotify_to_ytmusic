# Clockwork Cadets, fourth round (29 Dec, 06:16 to 07:26): NOT PASSED
1. **Still wrong:** no mark of the four about play reaches 7 except "tell apart" once. Look 7 and 7 (two judges), last round 5; the judges saw our picture alone, without a real game beside it, so by the scale of JUDGE.md that 7 is not proven.
2. **Marks were spoiled by a freeze of the test phone, not of the game.** Five of seven strangers sat before a picture that stood still. Cause: `look.step()`, called only by our picture tools, swallowed the end of a move. `tools/hang-test.js`: with pictures in between 24.1 s of standstill before, 1.65 s after; plain play 1.6 s before and after. Three of these five played the first build, two a later one.
3. **Nobody has judged:** the lesson with its whole yard, names on the glass hearts, the tick at a reached goal, the hint about the turning card. **Stages 2 and 3 were never finished by a stranger**, stage 4 was not finished either. One normal game was played to its end: lost.
4. **Look file 2.38 MB** (3.68 before): shapes deflated, within 1/8 mm; maps 1280 x 640 instead of 1536 x 768. Loading on a real phone: not measured.

| Stranger | Build | Know what to do | Tell apart | What happened | Play on | Look |
|---|---|---|---|---|---|---|
| 1 lesson, only stage 1 (froze) | old | 6 | 4 | 5 | 5 | - |
| 2 stage 4, not finished (froze) | old | 5 | 6 | 3 | 3 | - |
| 3 normal game (froze) | old | 5 | 6 | 3 | 4 | - |
| 4 normal game, 5 rounds | second | 4 | 7 | 4 | 5 | suits 6 |
| 5 normal game to the end, lost | third | 5 | 7 | 4 | 5 | 7, suits 7 |
| 6 normal game (froze) | fourth | 5 | 6 | 4 | 4 | 7 |
| 7 lesson, stages 1 and 2 (froze) | fourth | 5 | 3 | 3 | 3 | - |

| Point of the list | Now | Proof |
|---|---|---|
| 3 target behind my suit | done | a suit before a drawn space goes thin, names step aside; r4-reach.jpg |
| 4 way of the card in my hand | half | the words say "your line without this card"; the way with it is drawn only after slotting |
| 5 pile-up at the goal | better | heart number stands beside the cage; r4-goal.jpg; still named by two strangers |
| 7 words over the card pictures | done | r4-slot.jpg |
| 8 what I hit, how many | better | fire a third as bright, "2 of 5 for a gear" in the sentence; r4-hit.jpg |
| 9 names of the signs | done in part | "Gears", "2 cards", "1 bite"; the key only on touch |
| 11 number on the step bar | done | place for the chalk number counted in |
| 13 robot | done | seeds 2000 and 6000 green; the "1" outside was a yard zoomed by the robot itself, check corrected |
| 1 own body and stance | done in part | limbs of their own width, four stances; r4-suits-before-after.jpg; hulls unchanged, no new Blender run |

Also new, from the strangers: skipped turns say what happened; taken cards are named; last card named; damage and towing say what they cost; the yard is straight whenever I choose; stars only where my line has one sure way.
Tests on the last code: rules 160 of 160, words 0 bad, first game won by taps on three sizes, screens, shapes, robot seed 2000 green. Plan test last run before the last wording changes, seed 6000 one build earlier. Standing foot slides 25.6 cm over a walk in all (23.1 before), worst single stand 8.3 (8.3).
Test page only: `games/test/clockwork-night`. Nothing published into `games/clockwork-cadets`.

## PICTURES
r4-lesson.jpg | lesson, first pick | a wide empty strip of street under the yard
r4-reach.jpg | first pick, card touched | the near target still lies over my thin suit
r4-slot.jpg | round 6, slotting | dotted way runs over beetles and goal
r4-goal.jpg | heart before the goal | "goal", heart number and Fenja crowd one corner
r4-hit.jpg | my fire strikes | fire still covers the place of the beetle
r4-tow.jpg | walk alone or tow | the lit space lies over Dorrit
r4-damage.jpg | bitten, stop it? | the box covers the partners' slots
r4-suits-before-after.jpg | four suits, old above, new below | Okko and Wexley cut at the edge, hulls the same as before

## The 15 rules
| Rule | Answer | Proof |
|---|---|---|
| 1 | no | the three skills read, fun-game-design only its first two thirds |
| 2 | does not apply | no owner picture for this job; list first |
| 3 | no | four laws not measured; the camera still turns between choices |
| 4 | yes | freeze switched on and off by one cause; feet measured on old and new build |
| 5 | yes | freeze, slot words and marks repaired at the cause |
| 6 | no | some tests ran again after each step; first strangers played over 30 minutes because of the freeze |
| 7 | yes | thin suit instead of moving the name again |
| 8 | yes | NOT PASSED in the title |
| 9 | no | the examples' sources were not opened |
| 10 | no | no example picture beside ours |
| 11 | yes | table below |
| 12 | no | beetles and cart still on the shared tin |
| 13 | yes | nothing taken from a game |
| 14 | no | strips of 8 looked at by me only, no judge |
| 15 | no | sound not checked |

## The twelve passes
Number = how far the picture of a bite moves (0 to 255) without that pass; measured at 07:03.
| Pass | Seen? | Proof |
|---|---|---|
| 1 film curve and light | seen | moved 25.7 |
| 2 noise | seen | moved 18.6 |
| 3 bumps | seen | moved 6.6 |
| 4 rough and shiny | seen | moved 7.1 |
| 5 dark corners | seen | moved 8.2 |
| 6 soft shadow | seen | moved 17.6 |
| 7 light through thin things | not seen | moved 0.4 |
| 8 mirror | seen | moved 6.6 |
| 9 water light | does not fit | no water |
| 10 rim light | not seen | moved 1.3 |
| 11 haze | seen | moved 18.4 |
| 12 glow | seen | moved 7.7 |
