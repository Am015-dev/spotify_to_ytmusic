# Critic 2: sands-of-qamar (G3 vision, second pass, 20 Dec 2026)

Method: staging build of 7de824cb (build-all --no-check; needed `npm install three --no-save` in games-src first, else the build fails on a missing three.min.js), Chromium, title + Classic vs computer after 24 played moves (round 2, Move phase), 2048x1146 DPR1 and 390x763 touch. Deployed media linked into staging (staging has no media/). Shots viewed, not committed.

## Scores (1-10), first pass in brackets
| row | score |
|---|--:|
| layout | 6 (6) |
| legibility | 7 (6) |
| clarity of state | 7 (5) |
| feel | 7 (7) |
| phone | 7 (5) |

## First critique: status
1. Last moves card flush right, floating over art, left dock half empty: NOT FIXED. Card still sits at the bottom right corner with ~8px inset and text near the edge; left dock still ~600px of bare table art under the phase strip.
2. Phone result bubble covers the opponent panel: FIXED. Both score panels stay visible (the claim note is off them); no bubble seen over Teal.
3. Phone tile meeples unreadable: FIXED (largely). Tiles now show class badges (crown, moon, drop, square, diamond) at ~22px, one per class instead of meeple piles; non-legal tiles are faded, so the legal tile pops. Remaining: x2/x3/+3 chips still crowd the corners of faded tiles.
4. Phone stacked info rows repeat: PARTLY FIXED. The "Tap a glowing tile" line is gone, but "Last one: land on its colour" plus the log pill "You lift 4 people off Bazaar Stall C4" plus the phase strip still make three rows before the board (board starts ~y 215).
5. Phone phase strip cue: FIXED. Current phase is a filled red pill, "Your turn" a gold outlined pill, ~28px high. Text still ~13px.
6. Desktop pre-turn hint far from the board / Undo flush to the bottom edge: NOT FIXED on desktop (hint is a small pill under the board, 16px, i chip). Phone Undo button now has a margin above the dock: OK.
7. Desktop sub-16px text and dead left column: NOT FIXED. "People 12 · Goods 0 · Djinns 9", "11 coins / 11 camels left", Market and Djinns labels, "Round 2" look ~13-14px at 2048 wide.
8. Legal-tile highlight ambiguity: FIXED on phone (single gold ring on the legal tile). On desktop every tile has a gold border, because most are legal, so the cue says nothing; blue-bordered tiles are no longer seen.
9. Desktop title card left aligned, dead parchment: NOT FIXED. Title and tagline hug the left, ~420px empty on their right, ~250px empty above the title. Secondary buttons still use the blue-silver edge style. Title wraps to 2 lines.
10. Phone title equal secondary buttons: NOT FIXED (low). Card still mid screen with sky above.
11. Phone bottom tabs unexplained / Djinns far from Hints: NOT FIXED (low). Bid/Market/Djinns/Players are still 4 equal tabs, no badge.
12. Start-playing tap-to-advance: not re-tested (coach intro dismissed by script).

## New defects
A. high / desktop classic setup: the setup card is taller than the viewport at 2048x1146. Its top and bottom ornament are cut by the screen edge (rule 9), "More ways to play" sits flush to the bottom. Primary "Play vs computer" is a small button centred below a full-width secondary "Back to the journey" and "New here?" bars: the secondary actions are bigger than the primary (rule 3).
B. med / desktop mid: right Market column is a 430px dark panel whose "My djinns · 1" box is ~90px of empty brown space above a single "Burhan ready" line, and a large dead gap sits between Djinns and Supply (rule 6).
C. med / desktop mid: 5 of 6 board rows show about 17 of 24 tiles glowing, so "Tap a glowing tile to lift people" cannot tell the player what is best. Needs a hover or best-move cue, not more rings.
D. low / desktop: the Last moves card text is 14px and 6 lines, rule 5 says last 3 events.
E. low / phone mid: board tiles are pale and faded (grey wash) for non-legal tiles, which also lowers the contrast of their name labels (~3:1 by eye).
F. low / phone mid: top bar buttons ~44x40 are inset only 4px from the screen edge.

## First-time-player read
Phone is now clearly playable: one ring says where to tap, phase and turn are visible. Desktop remains the weak surface: lots of dead table, a tiny Last moves card jammed at the corner, and a title/setup screen that is not laid out for wide screens.

## Deploy verdict
Not all rows >= 7 on all surfaces (layout 6). Phone passes; desktop layout, defects 1, 7, 9 and A need one more fix round before a visual deploy.
