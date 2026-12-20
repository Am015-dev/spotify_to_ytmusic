# Critic 2: crown-city-smash (kot) - staging build, Playwright chromium, real clicks

Shots (in /tmp, not committed): desk 2048x1146 title, intro, roll R2, buy R2; phone 390x763 title, intro, roll, buy.
Flow: title -> Play now -> Let's smash -> 2 full turns (reroll, SMASH, buy phase). Media copied next to the staging file, so images load.

## Scores (1-10)
| layout | legibility | state clarity | feel | phone |
|---|---|---|---|---|
| 7 | 7 | 7 | 7 | 6 |

Phone is a 6 because of the tiny top-chip numbers (new 2) and the effect tooltip over the board. Everything else reaches 7.

## Critique 1 defects
1. Desk title pinned left, 65% empty: FIXED. The card is centred over a full-width monster scene, one clear orange Play now.
2. Broken portrait on intro: FIXED. "You are VOLTUSK" shows the boar art on desktop and phone.
3. Empty portrait squares and flat card placeholders: FIXED. Side tiles show monster portraits; buy cards show art and cost. Still open: card effect text is only visible on tap (see new 1).
4. Two yellow turn highlights: FIXED. One solid yellow tile ("You") plus a pill that says "Your turn" and the top-right chip agrees.
5. Button sub-text unreadable: FIXED. "2 left" / "save your ⚡" / "you need 2 ⚡" are now dark chips with light text, legible at 2048 and 390.
6. Intro card covered the Downtown sign: FIXED. It now sits above the dice row; the sign and the four monsters are visible. Let's smash is still at the card's far right (about 300px from the dice), which is acceptable.
7. Hint line tiny / says Roll vs Reroll: MOSTLY FIXED. Hint reads "Roll 1/3 - Keep dice, then Reroll" in readable white on dark and matches the button. The "If you resolve now" bar is one colour but still wraps to two long lines at about 17px.
8. Dice and buttons off-centre: FIXED. The dice+button group spans 435-1615 (centre 1025) under a 1024 board centre.
9. Phone effect tooltip over the board, sub-text clipped: PARTLY. The End turn sub-text is no longer clipped. The tooltip still sits over the active monster (new 2).
10. Phone chips about 11px: NOT FIXED. Stat numbers in the four top chips are still about 11px, and the crown on your own chip is the only marker.

## New defects
1. MED - desk buy phase: the three cards have no effect text and sit dimmed (grey) when unaffordable. A first-time player cannot tell what Nova Roar does without a tap, and a greyed card reads as disabled art. Show a one-line effect under each name at >= 16px.
2. MED - phone buy phase: tapping a card opens its effect bubble on the board centre and covers Voltusk and the two nearest monsters. Dock it just above the card row instead (UI-BAR 10).
3. LOW - phone title: the title wraps to three lines and the footnote ("The rules follow the...") is clipped at the screen bottom.
4. LOW - phone roll: two stacked pills ("Rolling the dice..." and "Magmaw: nothing") on the board while the dice panel takes half the screen; the dice panel is large and green-framed, so the thumb row is far from the top info.
5. LOW - desk: the top-right chip "ROUND 2 - Your turn: rolling - 2 rerolls left" duplicates the centre pill and the hint line (UI-BAR 5, say it once); it is about 15px, below 16px.
6. LOW - desk side tiles are 15-16px with the numbers at about 15px; fine, but the stat numbers float on small icons and nothing on the tiles names who is rolling (only the yellow fill).

## Verdict
Critique 1's blockers are fixed. A first-time player is not blocked or confused on the desktop flow; Reroll and SMASH sit to the right of the dice, in the order the hand expects. Open before a visual deploy: new 1 and 2 (card effect readable without a tap, bubble position), and defect 10 (phone chip numbers). With those done, phone should reach 7.
