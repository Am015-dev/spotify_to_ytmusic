# Review 13: ochre-horizon (22 Dec, phone 402x724 touch, laptop 2048x1085 mouse)
Pictures: /tmp/claude-0/s/675300966852/scratchpad/suite2/ochre-horizon/

## The real table
Middle: a big planet map of 61 hexes, with temperature and oxygen tracks along its edge and a stack of nine oceans. Five goals to claim and
five prizes to fund are printed on the same board. In front of each player: a company card; a mat with six resource rows, a production
marker on each and a pile of cubes; a fanned hand of 5 to 15 cards; a growing row of played cards, tags lined up so you can count them.
Hands: fan and compare the hand, pay with cubes, lay a card down, slide a production marker, put a tile on the map, push a track up and move
your own rating. Each generation: pick from 4 new cards, take 1 or 2 actions in turn, then everybody harvests cubes together.
The joy: my engine lies in front of me and grows; the red planet turns blue and green; I race the others for goals and spaces.

## Would an owner recognise it?
The map and tracks: yes, at once. My side of the table: no. Hand face down, played cards a number, no cubes, no harvest.
So feel and gameplay are at most 5.

## Scores
| | tutorial | gameplay | pacing | pieces | feel | layout |
|---|---|---|---|---|---|---|
| phone | 3 | 5 | 4 | 4 | 4 | 4 |
| laptop | 5 | 5 | 4 | 4 | 4 | 4 |

## Faults, worst first
1. My hand is face down (both). Laptop: a 926 px bar with small card backs and "7, 3 playable"; the 240 px left column is empty below the scores.
   Nothing on the first screen says what I could do. laptop-G2.png, phone-G2.png (3.0, 4.0, 4.1b)
2. My engine is not on the table (both). Played cards, tags, actions and effects are five number boxes that open lists; the rival's cards too.
   Production is a small "+1", no markers or cubes. laptop-X0.png, laptop-X-played.png, laptop-X-rival.png (4.0, 4.1)
3. Lesson card covers the thing to tap (phone). Tap blocked in 8 of 10 lessons (2, 3, 4, 6, 7, 8, 9, 10); in lesson 2 it lies on the very card it
   tells me to play. It moves away only after Hint. phone-L6.png. In lesson 1 "Place greenery here" covers its own instruction: phone-L3.png (2.5)
4. The rival hurt me and the game said the opposite (seen on laptop, same text on phone). "Rival plays Smoke Fuse Raid: Rival loses 1 steel production": it was MY
   steel. It was also under the dark new-cards window. laptop-P022-myturn-g4.png, laptop-play.txt at 45.1 s (4.4)
5. Rival's turn too fast (both). Moves 0.87 s apart, 420 ms delay set in game/src/ui9.js:211; the next window opens on top about 1 s later.
   Rule 4.5 wants 1.5 s of rest per move. phone-R00..R04.png, S-rp.png
6. Placing a tile on the phone: rival news and six map buttons lie over the glowing spaces. Tapping the double-titanium space opened the lesson
   list instead. phone-P007-after-green-g2.png, phone-P008-after-place-g2.png (2.5, 4.1)
7. Buying cards is done for me (both). Cards come pre-ticked, up to 9 of 10, leaving 14 credits; one tap on the big button is the whole choice.
   Laptop shows this in a 380 px phone column, cards 9 and 10 cut off. laptop-G1.png, phone-G1.png (3.12)
8. 208 cards, 8 silhouettes, 3 colours (art.js cardArt). Effects are sentences, no symbols; tags cover the picture, the points badge covers the
   text, "Keep" is orange on orange. laptop-X-cards.png, laptop-G1.png, laptop-P022-myturn-g4.png
9. No guided first game: ten puzzles, some with one right answer. Choosing a company, buying cards and prizes are never taught; the last lesson
   skips the buying step (0 cards bought every round, phone-grad.txt). Then the full game opens with exactly those two choices. phone-G0.png:
   third company is below the edge without a sign. (2.2, 2.9)
10. The harvest passes in a toast, behind the next window (both); no cubes arrive, energy to heat is not shown. The planet stays empty: in 12
    computer games 0 to 3 cities each (16 in all), so the fight for space hardly happens. laptop-P022-myturn-g4.png, laptop-P038-after-pass-g5.png

## What an owner of the real game misses
- Hand, played cards, mat with production markers and cubes, the shared harvest: see 1, 2, 10.
- Cards that read by symbols, and pictures one can tell apart.
- The known five goals and five prizes: ours are our own inventions (COMPONENTS.md), so a real player's plans do not carry over.
- More than one opponent, solo play, choosing the payment mix, aiming a production loss at oneself, other maps and expansion sets.
- Drafting is only a switch, off at the start.
Present by our own component list: 208 cards (118/48/42), 12 companies + 1 for beginners, 61 spaces, 9 oceans, the standard projects.

## Good, keep it
The planet and striped sun, readable tracks, glowing legal spaces, live standings in goals and prizes, a pass warning, no page errors.

## How it was played
All ten lessons and five generations per size with real taps, choices made by a simple script (my rule or the game's own computer), pictures read
by me. Where a tap was blocked the script then pressed the button by code. Lesson 8 was not finished in the script (my extra tap was missing).
Generation 10 views were reached by letting the computer play. No full game was played by hand.
zoom-stable.js: FAIL "no gx-wide on the page". The game did load, so size jumps are NOT measured.

## Verdict
Do not show the owner now. First: hand face up and played cards on the table (1, 2), then 3, 4, 5, 6.
