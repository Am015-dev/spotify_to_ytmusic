# Critic 4: crown-city-smash - staging build after 54189872 + 1494f297, Playwright chromium over http, real clicks

Shots (in scratchpad, not committed): desk 2048x1146 title, intro, mid-roll, reroll, buy, Stay-or-Yield prompt; phone 390x763 title, roll, mid-roll, buy, bot turn with locked dice.
Flow: title -> Play now -> Let's smash -> roll/reroll/SMASH/buy/End turn x4. Headless software rendering is slow, so click waits of 9 s were needed; that is the test rig, not a game fault.

## Scores (1-10)
| layout | legibility | state clarity | feel | phone |
|---|---|---|---|---|
| 8 | 7 | 8 | 8 | 7 |

PASS: every row >= 7, no HIGH defect.

## Defects
1. MED - phone buy cards: unaffordable cards are dimmed to pale grey, so their effect text reads as low contrast; effect lines are clipped with an ellipsis ("Your claws hit every other...", "three or more 1s,..."), so a tap is still needed for the full text.
2. MED - phone top chips: stat numbers still look about 12px on screen (names about 13px) and opponent names are cut ("Shroomh"). The active chip is only a yellow edge plus a small crown.
3. LOW - phone buy: the "new . 2 bolt" re-deal button has tiny text and no word saying what it does.
4. LOW - desk: board nameplates (3D labels over each monster) are about 13-14px, and the dice captions (STAR, HEAL) are about 13px; both are under the 16px desktop bar. Side tiles, pills and cards are fine.
5. LOW - desk Stay-or-Yield card: option sub-text is about 15px, and the card covers the Shroomhulk nameplate. The choice is clear.
6. LOW - desk title: the primary button label "Play now (recommended)" is about 16px inside a wide button, and the card sits low in the frame. Readable, a bit timid for the one primary action.
7. LOW - phone mid-roll: the two stacked pills (action line plus last-event line) sit tight over the board's top edge. Readable.

## Previous critic's open items
- Phone buy cards had no effect line (MED): MOSTLY FIXED. Each card now shows a two-line effect at about 13px; clipped text and grey dimming remain (defect 1).
- Phone top chips small, names cut (LOW): NOT FIXED (defect 2). Numbers are a little larger than before.
- Phone "New cards" button tiny (LOW): NOT FIXED (defect 3).
- Desk buy card 3 truncated ("...before anyone..."): FIXED. All three desk cards read in full ("Gain 5 stars and lose 4 hearts").
- Desk sub-label chips under 16px (LOW): FIXED. "save your bolt" and "you need 2 bolt" sit at 15-16px on the buttons.
- Phone intro "Learn in 5 minutes" competing with the primary (LOW): FIXED on the title (it is a full secondary row above Play now) and on desk intro (secondary button under "Let's smash").
- Mid-roll frame (not captured last time): NOW SEEN. Desk shows dice mid-roll with "Roll 2/3 - Keep dice, then Reroll", a "If you resolve now: ..." preview and "Reroll 6 dice - 1 left" next to SMASH!. Phone shows "Rolling the dice..." with one pill and the dice board. Locked dice turn yellow with a lock icon, so bot turns are easy to follow.

## Verdict
A first-time player can follow a full turn on both sizes: roll, keep, reroll, resolve, buy with effects visible, end turn, watch the bots. Desktop is at the bar apart from small 3D labels. Phone clears 7 on the strength of the effect lines and the single clean pill. To reach 8 on phone: raise chip numbers and names to 13px+ with a clear "your turn" word, show un-dimmed full-contrast card text (or allow three lines), and label the re-deal button.
