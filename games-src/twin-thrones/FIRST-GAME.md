# First game: four stages on one page (PLAYBOOK-MISTAKES chapter 2, on trial)

One real game against an easy rival. Stages 1 to 3 are Ages I, II and III of ONE engine game with small hand-picked pyramids, so cards,
coins and points carry over and the engine scores the end. The window before stage 3 says that stage 4 is a new full game; after stage 3 you play it or stop there. Stage 4 is the normal game from its normal start (empty cities, 7 coins,
wonder draft, three full ages): a city from stages 1 to 3 would hold cards that are dealt again, so carrying it would be a faked rule.

```
 TITLE                STAGE 1  points       STAGE 2  goods        STAGE 3  war, science   STAGE 4  full game
+------------------+ +------------------+ +------------------+ +------------------+ +------------------+
| picture          | |You 2 Rival 2 Undo| | same line        | | same line        | | same line        |
| Build the better | | one line of help | |                  | |                  | |                  |
| city. Most points| | RIVAL 7 (cards)  | | RIVAL    (cards) | | RIVAL    (cards) | | RIVAL cards wond.|
| wins.            | |     ?            | |   A  B  C        | | == war track ==  | | == war track ==  |
| [ FIRST GAME   ] | |    A  B          | |  ?  ?  ?  ?      | |     A  B         | |   draft 2 x 2,   |
| [ Quick game   ] | |   ?  ?  ?        | | A  B  C  D  E    | |    ?  ?  ?       | |   then the full  |
| Easy .. Hard     | |  A  B  C  D      | |                  | |   A  B  C  D     | |   20-card ages   |
| Story  2 players | | YOU 7   (cards)  | | YOU      (cards) | | A  ?  ?  ...     | | YOU cards wonders|
+------------------+ +------------------+ +------------------+ +------------------+ +------------------+
```

| Stage | On the table | New rules (max 3), told when they first matter | Not on the table yet |
|---|---|---|---|
| 1 | 10 cards: blue points, yellow coins | take an open card; pay coins or nothing; most points wins (3 coins = 1 point) | Sell (unless nothing can be paid), resources, track, science, wonders |
| 2 | 12 cards: brown, grey, blue, yellow | own it and never buy it; buy what is missing (2 coins, +1 per unit the rival makes); sell for 2 coins | track, science, wonders |
| 3 | 14 cards: red, green, one yellow | war pawn, 9 steps win; 6 different symbols win, a pair earns a bonus | wonders, links between cards |
| 4 | the normal game | wonders; a link makes a later card free; who starts an age | nothing |

Every stage: free choice among all legal cards; one ringed thing per new rule, only once, never forced; help after 8 idle seconds or after a
poor move; Undo takes back my last move and the rival's answer; "I know this" plays the rest of the stage out for both sides with the real
engine and goes on; closing saves the exact table. A stage ends with one sentence on who leads and why, and names what is new.
Rival: Easy. In stage 1 it sells only when it cannot pay. It took the last card, so it chooses who starts the next stage, and lets me start.

## The deals (rows from the back to the front; * = face down until free)
No card in stages 1 to 3 can be built free by a link: the parent card is never in the same three pyramids.
1. *council hall / throne palace, sky obelisk / *judges' hall, *bathhouse, *wayside shrine / roadside inn, brewhouse, open stage, podium (order picked by simulation: a player rarely runs out of coins before the last card)
2. terrace gardens, grand port, hall of many gods / *trade chamber, *kiln yard, *caravan post, *drying rack / timber stand, mud basin, rock face, glassblower, sawpit
3. stake fence, remedy shop / *herbarium, *city wall, *star gazers / horse yard, barrack yard, chart room, scribe room / parade ground, herb garden, lookout, glass kiln, weights hall
   Both cities get 7 coins when stage 3 begins (the purse of a new game), so a sensible player can pay for two or more cards on about 9 of 10 turns
   (choice-test.js; before: 6 of 10). The two last cards are cheap on purpose.

## The line, the comment, the rival (22 Dec)
- After the rule texts the line gives one true reason per turn (first.js reasons(): war danger, pair, missing good, points for you or the rival, coins ...), never the same twice in a row (reason-test.js).
- The comment after a weak move is about my own card only, is said before the rival moves, and never stands on my turn.
- The rival's turn needs no tap; what he changed stays ringed until my move; "Show again" replays it. Menu > Rival's speed: Calm, Fast, Wait for my tap (tap-test.js).
- One card, one face (face-test.js, needs the page of build-all.py). On a phone the city cards show picture and value; name and price are one tap away.
- Laptop: both cities beside the pyramid, bonus tokens out, nothing changes size (laptop-test.js).
