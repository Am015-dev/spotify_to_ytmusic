# Do the cards in my hand lie still while I choose and lay cards? (22 Dec 2026, playbook 1.6)

Rule: in my turn a card that stays keeps its place on the screen; the gap closes only when the turn is over or new cards come. Limit 6 px.
Check: `node scripts/hand-still.js http://localhost:8780 [slug...]` on fresh local builds, real taps, phone 402x724 and laptop 2048x1085.
"Before" = build of a2d499f1. Px = the largest move of a card that stayed. "Not concerned" = laying a card ends the turn at once; picking a card was still measured.

| Game | Before, phone | Before, laptop | Now, phone | Now, laptop | Verdict |
|---|---|---|---|---|---|
| redline-rally | 83 | 140 | 0 | 0 | fixed, also when a card is taken back |
| emberclimb | 95 | 226 | 0 | 0 | fixed |
| doorkick-dungeon | 116 | 326 | 0 | 4 | fixed |
| via-tessera | 65 | 99 | 0 | 0 | fixed |
| ochre-horizon | 113 | 121 | 0 | 0 | fixed; the whole hand still sinks while a tile is being placed, as designed |
| wildhaven | 300 (1) | 49 (1) | 0 (1) | 0 (1) | fixed: several cards in one action |
| hollowbough | 132 (1) | 81 | 0 (1) | 0 (2) | fixed: a played card that asks a question first |
| perch-and-plume | 61 | not measured | 2 | 0 | fixed: the chosen bird grew and pushed the others |
| vinegrave | - | - | 0 | 0 | ok, nothing changed today |
| thornbound | - | - | 0 | 0 | fixed today by its own worker (bbe19cff): the hand lies still for the whole round |
| wickdeep | - | - | 3 | 6 | not concerned: two cards are picked, none leaves the hand; 6 px is just inside the limit |
| hoardbreakers | - | - | 0 | 0 | not concerned: a used card turns over in its place |
| kaiten-kitchen | - | - | 0 | 0 | not concerned |
| lantern-dive | - | - | 0 | 0 | not concerned |
| short-fuse | - | - | 0 | 0 | not concerned: wires stand in a rack |
| eternal-decks | - | - | 0 | 0 | not concerned |
| tidewake | - | - | 0 | 0 | not concerned |
| twin-thrones | - | - | - | - | no hand |

(1) Measured by taking a card out of the hand in the middle of my turn and drawing again, old build against new. hand-still.js seldom reaches this moment by taps.
(2) A playable card stands 12 px higher as its mark and comes down when the mark goes out; the check allows exactly that, up and down only.
Thornbound: the bid was laid and measured; placing cards in the regions was not.

Not measured: every hand size from 1 to 12 (seen: 3 to 12), online play, two players on one device.
Not touched: meadowfold and sunglaze (approved), gloamwar (has its own worker).
