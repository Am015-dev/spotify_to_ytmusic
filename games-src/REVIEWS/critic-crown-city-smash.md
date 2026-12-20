# Critic: crown-city-smash (kot) - staging build, Playwright chromium, real clicks

Shots (in /tmp, not committed): desk title 2048x1146, desk intro, desk roll R3, desk buy R3; phone 390x763 title, intro, roll, buy.
Flow played: title -> Play now -> Let's smash -> 3 turns (reroll, SMASH, buy phase, End turn).

## Scores (1-10)
| layout | legibility | state clarity | feel | phone |
|---|---|---|---|---|
| 5 | 6 | 5 | 7 | 7 |

Desktop reroll question: Reroll (yellow, left) + SMASH (orange, right) sit in the bottom bar to the right of the dice, 60px from them.
Reroll on the left of SMASH is the usual order and is reachable; it is not on the wrong side any more. On phone, Roll/SMASH are bottom-right under the dice, thumb-reachable. No change needed there.

## Defects
1. HIGH - desk title: the card is pinned to the left 35% of a 2048px screen, the other 65% is empty dark; no art, no top bar icons visible. Reads as broken, not a designed wide layout (UI-BAR 8). Phone title is a different cream style from desktop dark style.
2. HIGH - desk + phone intro: the character portrait is a broken-image icon ("You are VOLTUSK"), white box with a broken glyph. Seen first by every player.
3. HIGH - desk side list (and buy cards): every player tile has an empty dark square where a portrait should be; buy-phase cards (Rampage Rush, Refinery Blast, Regrowth; phone: Flame Wave, Battery Belly) show a flat purple/grey placeholder with no art, and a card's effect text is not on it (phone needs tap to read). Cards look unfinished.
4. MED - desk turn state is unclear: two panels have a yellow frame at once (the leader "Glacyx" solid yellow and "You" outlined in R1), the top-right chip says "Voltusk is rolling" while the pill says "Your turn"; a first-time player cannot tell whose turn it is from the side list. Whose turn should be ONE highlight.
5. MED - desk buy phase: "New cards (2 ⚡)" has a second line "throw these 3 away, deal 3 fresh" and End turn has "save your ⚡" in near-invisible tiny text on the button (pale on pale / yellow on yellow, below 13px). Contrast fails.
6. MED - desk intro card sits over the top of the board and covers the Downtown sign and half the monsters' labels; Let's smash is at far right of a 1070px wide card, away from the thumb/cursor path to the dice.
7. MED - the hint line "Roll 1/3 - Keep dice, then Roll" is tiny (about 14px on 2048px screen) and says "Roll" while the button says "Reroll"; the "If you resolve now" bar wraps in two colours (white + orange on navy) and the orange part is low contrast.
8. LOW - desk dice row is left of centre, the button pair right of it; whole group is not centred under the board (dice at 475-1145, buttons 1210-1580, board centre 1024).
9. LOW - phone buy phase: the effect tooltip sits over the board and the active monster; sub-text on End turn button is clipped at the bottom ("save your ⚡" cut by button edge).
10. LOW - phone top chips: 4 stat chips use about 11px stat numbers; bar is dense, crown icon next to your name is the only turn marker.

## Verdict
Mechanics and the dice/Roll/SMASH controls are placed well and readable. Failing rows: layout 5 (wide title, covered board, empty portrait/card art), state clarity 5 (two yellow turn highlights). No visual deploy until defects 1-5 are fixed and re-scored >= 7.
