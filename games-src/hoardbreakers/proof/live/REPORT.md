# HOARD live (29 Dec): test page renewed. NOT PASSED: three fresh judges give 2, 3, 3 on the scale for looks and 3, 3, 3 of 10 for "table edge and cave from one maker"
1. **Look, all three rounds used.** Named each time: portrait, shield and bag still read as smooth toys beside a rough cave; faces like clay; figures on the board without shadow or torch side; the cave is blurred mush with square lumps. The way changed twice (one large form for a whole body, then one layer of cave light over the edge), the mark did not. More tuning of the edge will not lift it: figures and cave are the next job.
2. **Dearer start.** Cutting the pictures costs about 3.0 s in all on the laptop size against about 0.5 s for fewer pictures of the paper look (software machine), in small slices. In the test, pictures on cards and piles were still blank when the die lay ready (`play-laptop.jpg`, second picture). A real phone or laptop was not tried.
3. **Freeze: a real fault found and repaired, but not proven to be the one that was seen.** `tick` threw away change messages it had not read (`mo.takeRecords()`). A move in the same breath as a picture was never drawn. Forced with `freeze.js`: old code FROZEN, new code ok, fake and real clock. It never came by itself in about 2,700 pictures of the old code.
4. **Reachable spaces: one colour, one meaning (I can walk there).** The price: an open edge no longer has its own colour. All three judges say "where should I go?": every space looks alike. That is a question of rules help, not touched.
5. **Torches at rest on the laptop:** 11 pictures a second, 23 drawings each (0 before; 62 a second before 28 Dec); phone 0. A machine that cannot follow rests as before; that switch was not seen working on a real slow machine. Walking costs the same as before.

Page: `games/test/hoardbreakers-new/`, the short link now shows the cave look; `?real=0` shows paper. The live game is not touched. Renew it with `proof/live/page.py`. New files: `src/worn.js`, `src/worn.css`; hooks in `paper.js`, `table.js`, `dungeon3d.js`, `body.html`, `build.py`. guard.py fails on a file of another game (`overdrive-film/last-live/index.html`), nothing of this one.

| judge | know what to do | tell apart | world makes sense | play on | scale | edge and cave |
|---|---|---|---|---|---|---|
| round 1 | 5 | 6 | 3 | 4 | 2 | 3 |
| round 2 | 5 | 6 | 3 | 4 | 3 | 3 |
| round 3 | 5 | 6 | 3 | 4 | 3 | 3 |

Also open: order hides the top of a raised card on the laptop; unusable cards on the phone have a contrast of 3.7 to 4.4 (usable 6); the "Bug" tab covers potions and a card; empty dark above the board on the phone.
Tests: rules 36 of 36, cards 18 of 18, first game won 59 %, look 13, act 10 (rules files unchanged since); every picture of the game drawn in both looks; 60 seconds with real taps on both sizes: no page error, no text cut by its box. The software machine is so slow that this was only 4 taps each, up to the first treasure.

## PICTURES
- before-after.jpg | first turn, phone and laptop, before and after | portrait and bag at the lower left are still smoother than the rock above them
- play-phone.jpg | title, lesson, throw, treasure on the phone | title looks quilted; Anselm's portrait is missing behind the lesson; the treasure's sign touches the right edge
- play-laptop.jpg | title, throw, miss or hit, treasure on the laptop | picture 2: viper card and both piles blank, the order lies on the raised card, "Throw" half behind the die; picture 4: the die hides the hero's face

## The 15 rules
| rule | yes / no | proof |
|---|---|---|
| 1 | yes | karpathy-guidelines, ponytail, i-have-adhd, fun-game-design, boardgame-builder and impeccable: first part of each read, not the reference files |
| 2 | yes | first named fault of the last report (paper edge before a lit cave) taken first, same turn, `before-after.jpg` |
| 3 | no | "always clear what next" gets 5 of 10; rules untouched |
| 4 | yes | `count.js` before and after; `freeze.js` old and new code; contrast measured on the picture |
| 5 | yes | freeze repaired where the message was lost; nothing hidden |
| 6 | no | phone 402x874, touch, iPhone name; play and freeze runs take 60 to 80 s, over the minute |
| 7 | yes | after the same difference was named twice the way changed; stopped after round 3 |
| 8 | yes | first line |
| 9 | no | 18-code-only.md read in part; the example's source was not opened |
| 10 | no | the edge is drawn, not a camera view: light and outline first, then surfaces; example picture not beside ours, only one big game's picture |
| 11 | no | `?pass=N` works on the board as before; the edge has no switch for each pass, only `?real=0` |
| 12 | no | the title still has large plain sheets; no real sizes in metres at the edge |
| 13 | yes | one reference looked at by the judges outside the repo, nothing taken from it |
| 14 | does not apply | no movement changed |
| 15 | does not apply | no button or pick-up changed |

## The twelve passes at the table edge (looked at in before-after.jpg; not switched one by one)
| pass | seen / not seen | where |
|---|---|---|
| 1 film curve and light | seen | warm left, cold dark right |
| 2 noise | seen | leather, stone, parchment |
| 3 bumps | seen | hide of the bag, rim of the shield |
| 4 rough and shiny apart | seen | axe against wood and cloth |
| 5 dark gaps | seen | between the parts of the hero |
| 6 shadows | seen | cards and signs on the ledge |
| 7 light through thin things | not seen | only a soft edge on skin and cloth |
| 8 mirror | not seen | no wet thing at the edge |
| 9 light in the water | not seen | no water at the edge |
| 10 cold edge | seen | right side of bag and bowl, weak |
| 11 mist | not seen | none over the edge |
| 12 glow of fire | seen | the warm pool flickers with the torches, laptop only |
