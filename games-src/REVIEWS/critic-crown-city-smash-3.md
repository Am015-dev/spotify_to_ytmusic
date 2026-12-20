# Critic 3: crown-city-smash (kot) - staging build after 9840ae24, Playwright chromium, real mouse clicks

Shots (in /tmp, not committed): desk 2048x1146 title, intro, buy; phone 390x763 title, intro, buy, buy + effect bubble.
Flow: title -> Play now -> Let's smash -> reroll/SMASH until the buy phase. Media copied next to the staging file.
Not captured: a desktop/phone mid-roll frame with dice in motion (the bot reached the buy phase in 1 to 3 turns); desktop mid-game is judged from the intro and buy frames.

## Scores (1-10)
| layout | legibility | state clarity | feel | phone |
|---|---|---|---|---|
| 7 | 7 | 7 | 7 | 6 |

Phone stays 6: the four top chips are still small (numbers about 11-12px, names cut to "Shroomh...") and the buy cards have no effect line.

## Critique 2 defects
1. Desk buy cards had no effect text (new 1): FIXED on desktop. Each card shows art, cost badge, name and a two-line effect at about 16px; cards are no longer greyed when unaffordable. One card ("Bargain Hunter") ends in "anyone..." (see new 2).
2. Phone effect bubble covers the board (new 2): MOSTLY FIXED. The bubble is docked directly above the card row with title, one-line effect, "Need 5 ⚡" and OK. It still hides Boltbox and part of Shroomhulk, but Voltusk (you) stays visible.
3. Phone title wraps to three lines, footnote clipped (new 3): FIXED. Title is two lines and the whole footnote is readable.
4. Phone roll: stacked pills (new 4): FIXED in what I saw. One pill at the top ("Buy · Need 5 ⚡"), no second stacked pill. Roll frame itself not captured.
5. Desk top-right chip duplicated the centre pill (new 5): FIXED. The chip is gone; the pill reads "R1 · Your turn · Buy · 20★ wins" at about 20px, with one short hint pill under it.
6. Desk side tiles (new 6): UNCHANGED, LOW. Tiles are legible and the current player is one solid yellow tile.
7. Phone chip numbers about 11px (defect 10): NOT FIXED. The numbers are larger than before but still about 11-12px next to 13px names, and the active chip shows a crown that has to be guessed.

## New defects
1. MED - phone buy cards: names are about 13px and show no effect line; the player must tap each card to learn what it does. Desktop has the line, so phone is out of step.
2. LOW - desk buy card 3: effect line truncated with an ellipsis ("...before anyone..."). Allow three lines or shorten the copy.
3. LOW - phone top chips: opponent names are cut ("Shroomh...") and stat numbers are small; the turn marker is only a yellow border plus a crown.
4. LOW - phone buy: the "New cards" button text is tiny ("new · 2⚡" about 11px) and the button has no label saying what it does.
5. LOW - desk buy: the sub-label chips "throw these 3 away, deal 3 fresh" and "save your ⚡" are about 14-15px, below the 16px desktop bar.
6. LOW - phone intro: 'New here? Learn in 5 minutes' is a small secondary button inside the header row, next to the name, and competes with the one primary "Let's smash".

## Verdict
No blocker or confusion for a first-time player on desktop; effect text is now readable without a tap and the layout is clean. Phone is playable and clear but the top chips and the card names remain below the 13px bar for numbers. To reach 7 on phone: enlarge top-chip numbers to at least 13px with a clear "your turn" label, and give the buy cards a one-line effect or 13px+ name.
