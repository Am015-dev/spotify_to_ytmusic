# Newcomer test, Nine Sleepers, 27 Dec 2026

**Fix 1 first: one CSS line. Then 2: the bulb's advice loses more games than it wins.**

Played by real taps on the built page. No console errors, no missing files.

| Game | Who chose the moves | Result |
|---|---|---|
| First game, phone 402x724 | me, then the bulb from 2 Stars on | lost at 3 of 4 Stars (plus one loss on purpose, see 3) |
| First game, laptop 2048x1085 | the bulb, every turn | won |
| Normal game 1, phone | the bulb, every turn | lost at 2 of 4 |
| Normal game 2, phone (extra) | the bulb, every turn | lost at 1 of 4 |
| Normal game, laptop | me for 7 turns, then the bulb | won |

## Faults, worst first

| # | What happens, and how to get there | What I expected | Smallest change |
|---|---|---|---|
| 1 | **The game ends and nothing appears.** A teammate's move ends the game, won or lost. The line goes blank and there is no button. After 15 s still nothing. A tap anywhere brings the end window, but a tap on something that opens a window can lose it: only a small Undo was left. Both sizes, 4 of 4 times, unless teammates "play on by themselves". Picture 1 (right: this is my win) | The last move in words, "Go on", then the end window | `style.css:215` hides the whole line when its text is empty, "Go on" included. Use `.line:not(.rest):has(span:empty)`. In `ui.js:425` return `U.cap` before the `G.over` check, so the last move is told |
| 2 | **The bulb gives losing advice.** With Wren on 2 cards it told me to fill rows for myself. At the end I had 18 cards and Wren 0. Measured on the engine (2 players, Beginner): bulb in my seat 44 wins of 94, the teammates' own choice in my seat 39 of 47. In 28 of the 50 bulb losses Wren ran dry while I held 5 cards or more. Picture 2, right: Wren's stone is on Up, green 5 fills Up, and the bulb said to play it myself | Help that a beginner can trust | `bot.js:192`: let `hint` use `teamMove`. It does not look at hidden cards |
| 3 | **No warning before the losing tap.** First game, Wren has 0 cards. The line says "Give one, or we both lose". I pick a card and it changes to "Pick another card for a Gem, or place this one". I place it: lost. Picture 3, first two | The warning stays, or asks once | `first.js`, stage 3 with a card picked: keep the warning while a teammate has 0 cards. Do the same in `clear.js:90` |
| 4 | **The "River" button throws a power card away.** Pick a power card: "Take up to two River cards. Tap a River card." Below it a big yellow button "River". It drops the card, one tap, no question. A normal game has no Undo. Picture 3, last two. The same button stands first beside "Crown" and "Use it" | The first button uses the power | For power cards put the use first and name the other "Drop in River" (`ui.js:194`, `near`) |
| 5 | **"Wren's plan" is not Wren's plan.** The window says "Wants to play on the Up row next". Wren then played Any, Any, Down. Measured: Wren plays the marked row on 22% of turns (332 of 1525) and another row on 46%. Picture 4, first two | A plan I can build on | `bot.js`, `signal`: put the stone on the row `teamMove` would choose, or call it "Wren could play here" |
| 6 | **The goal strip points at the hardest Star.** After two Stars it always says "all 9 awake". It said so with 2 of 3 crowns, and when the next full Any row would win a Star. The board never shows how often that row was filled. Picture 4, third | The nearest open Star | `clear.js:71`: choose the open Star with the fewest steps left. Show "3/4" beside the star on the Any row, like "0/3" at the Crown |
| 7 | **I held 1, 5 and 9, the hand that wins a Star, and nobody told me.** All awake Sleepers had Gems, so the tile was grey and the line said "Tap a card". I broke the set up. Picture 5, top | "1, 5 and 9 win a Star: wake a Sleeper first" | One line in `clear.js` `say` for this case |
| 8 | **Which Sleeper gets the Gem?** Two names, "Brewmother" and "Hollow Crown". Only one wins a Star, and the names do not say which curse stops. Picture 5, bottom | The same small second line as when waking: "stops 6, wins a Star" | Add curse and Star to the two buttons (`ui.js:194`) |
| 9 | **Lessons come at the wrong moment.** (a) "Rattlebones woke too: 2 curses" while a Gem had already stopped one. (b) "1 Star won, because a Gem covers one of the first three" right after my Gem that won no Star; Wren's had, turns before. (c) "New: Favors" after I had spent two. (d) The Gem window says the curse "blocks none of your cards" while my 2 was marked "not on rows": the 2 was being paid. Picture 6 | Text about what I just saw | `first.js:55`: count only curses without a Gem. Tell the Star when it lights. Teach Favors when a teammate first has 2 cards. In the Gem window count the cards being paid |
| 10 | **"Let the others play on by themselves?"** in the line on my fourth turn, over the real advice (a Gem was ready). I read it as "do I leave the game?". The bulb does nothing until I answer. Picture 4, last | A clear question at a quiet moment | "Teammates' moves: wait for my tap?" and show it after a teammate's move, not on my turn |

## Smaller faults

11. Big button "Give Wren a card" while the bulb says something else ("Red 4 helps least: the River can take it"). 5 times in 4 games. Tapping the bulb also removes the button. Picture 2, left and middle. Fix 2 should cure most of it.
12. Wren, on 2 cards, gave me a card with the last Favor while I had 18. Next turn Wren had 1, then 0, and we lost. Never give when the giver has 3 cards or fewer.
13. The bulb never says why: "Red 2 fits the Any row", "Use this power card now". Add half a sentence: "...and leaves room for 3 to 9".
14. The bulb is silent while a plan stone is picked. Nothing says why I should place one.
15. "The bottom row" (Star list, end window) is the row marked "Any". The River lies below it. Say "Any row".
16. "You have only 2 cards. Fill rows" when none of my cards fits a row and no Favor is left. Say that only a teammate can help now.
17. A row gets one space longer each time a Sleeper leaves it. Nobody says so: "needs 4 more" looked like a mistake.
18. "Never the same colour or number side by side" comes one turn after I needed it. A two-colour card does not show that it would fit a row if turned.
19. The line says "Tap a card. A full row wakes a Sleeper: 8 new cards." on most turns, so I stopped reading it.
20. First game, laptop: the same goal sentence stands twice on the first screen. How to play opens at "1 of 42" and names "the Last Light" without explaining it; the board only says "Last".
21. After closing a normal end window with X the table is dead. There is no "Title screen" button there; the first game has one.

## Checked and right

- All 9 Sleeper decks on the table match `content/base-a.json` card by card. The curses and powers I met do what their windows say.
- No cut text. Covered for a moment only: "Wren's plan" lies over the number hint of its space.
- Good, keep it: the "next: 2 to 9, not red" hints, the Sleeper window with its 8 cards, the reason when a row refuses a card, and the sentence that says why we lost.

Not tested: 3 and 4 players, other chapters and levels, the Journey, sound.
Karpathy: plan=3 steps, verified=3/3, untraced changes=none
