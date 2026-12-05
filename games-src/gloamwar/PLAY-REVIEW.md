# Gloamwar play review

How: `ui-play.js` copy that taps through the real UI (touch taps on dice, dock buttons, map regions, battle buttons, card
faces) with the coach's move as the player's choice. For every decision it logs the legal moves (`validMoves`) grouped by kind
and the prompt on screen. Screenshots every 3 turns. 3 games on the 4 Dec build (before this round):

| Game | Side | Size | Result | Decisions | Forced (1 legal) | Only one kind of choice | 2+ kinds |
|---|---|---|---|---|---|---|---|
| 1 | Dawn | 402x874 | won on turn 7 (4 points) | 78 | 0 | 16 | 62 |
| 2 | Gloam | 402x874 | lost on turn 10 (Crown unmade, taint 10) | 89 | 0 | 33 | 56 |
| 3 | Dawn | 1366x768 | same game as 1 (seed param ignored) | 78 | 0 | 16 | 62 |

## BEFORE: what the player really decided

The rules give real choices: the Dawn had 4.3 kinds of legal move per decision on average (Company move, hero leaves,
lead army, play card, draw, Lamp, pass), the Gloam 3.0. **The screen hid all of that.** At every step the coach picked the move
(the hard AI's move), ringed it and wrote it as the prompt:

- "Send 6 dice to hunt the Company" (the Gloam's biggest decision of the turn, told to you, no trade-off shown)
- "Tap the Army die: this attack has good odds" (no odds shown, no other target named)
- "Fight without a card" (battle: no win chance, no preview of what the card would change)
- "Discard The Voice Speaks", "Advance into the region"

So the meaningful choices the PLAYER made per turn were close to **0**: the right answer was always glowing. Average real
choices per turn (a choice where the UI showed 2+ options with a visible difference): **0.4** (only Damage: "take 2 taint" vs
"hero falls" shows the numbers).

Gloam game, turns 2-6: each turn was "discard, discard, send 6 dice to the Hunt, done". 3-7 taps, no decision.

### Forced or obvious taps (each turn)
- Company phase "Stay hidden" (Dawn, every turn; the only alternative is declaring, rarely right).
- 2 discards per Gloam turn (hand over 6) with the card to drop named for you.
- "erec / eskip" recruit placements from a card (yes/skip, one region).
- Battle: "No card" glowing; "Fight on / Stop" each round.
- Close-window taps when a window hid the target.

### UI-BAR scores (0-10), before
| Row | Score | Why |
|---|---|---|
| 1 Text size/contrast | 7 | readable; battle box 15px text on tan ok |
| 2 Inset | 7 | fine |
| 3 One button style per role | 6 | battle "No card" uses a different art button |
| 4 Top bar | 6 | 6 round buttons + 2 score chips on phone |
| 5 Say it once | 5 | battle box repeats counts as "0 regular · 2 elite · 1 leader" text |
| 6 Panels fit content | 6 | battle box has a tall empty gap |
| 7 Start screen | 7 | one Start, quick row |
| 8 Wide layout | 6 | PC map big, but battle is a plain text dialog |
| 9 Nothing cut | 7 | ok |
| 10 Guide next to target | 7 | bubble next to target |
| 11 No pointless taps | 3 | the coach decides every move; the player only confirms |
| Cards look like cards | 3 | type band + title + one glyph; no picture on any of the 96 cards |
| Game feel | 4 | dice roll anim + sfx exist; no odds, no floating numbers, battle is a text table |
| Meaningful choices / turn | 0.4 | see above |

### Mistakes found (MISTAKES.md numbers)
- #9/#11 inverted: there is always ONE next action, but it is the computer's answer, not a question.
- #5/#6: card art = a generic type glyph; battle = boxes of numbers ("excel spreadsheet").
- #20: no win chance, no preview of a card's effect, no result numbers floating on the board.
- #16/#17: the rival's moves are only log lines; nothing asks you to answer them.
- ui-play: the `?seed=` param does not change the game (game 3 = game 1).

## AFTER (same method, 4 Dec, 2 games at 402x874)

| Game | Side | Result | Decisions | 2+ options, no ring | Decisions with numbers on 2+ options | Ring shown |
|---|---|---|---|---|---|---|
| A1 | Dawn | won turn 6 (4 points) | 68 | 56 | 35 | 8 (first turn only) |
| A2 | Gloam | lost turn 12 (4 points) | 91 | 80 | 43 | 11 (first turn only) |

**Meaningful choices per turn** (2+ options on screen, each option shows what it does, nothing glowing): **Dawn 2.2, Gloam 3.1**
(before: 0.4).

What changed for the player:
- The coach no longer decides. It points only on turn 1 of your first game, or when you tap **Advise** ("what would a veteran do?").
  The line on the board asks the question ("Hunt dice: % = chance to find the Company", "Attack with 5: pick a target").
- Battle: each army is drawn as unit icons (regular / elite / leader); every combat card shows its art, initiative and
  **win chance and expected losses** ("win 69% · −1"), and so does "No card" and "Fight on". Odds come from 16-24 plays of the
  real engine (both sides played by the AI), not from a formula.
- Attack: each target is a button with foes, win chance and expected losses (Hallowmead 4 foes · win 69% · −3 vs Shieldkeep
  5 foes · win 69% · −1: same odds, different cost, a real decision).
- The Attack die button shows its best target and chance before you commit the die (march vs attack vs muster).
- Hunt (Gloam): every dice count shows the chance to find the Company and the dice left for the war (the big risk/reward call).
- Rival: a threat note at the start of your turn (rival army next to your city that outnumbers you there), and every card the
  rival plays pops up face up before flying to the board.
- Chapters: bonus stars fit the chapter (take cities, wipe out an attacker, arrive with taint 3 or less, play 2 cards, win
  battles) instead of the same two goals in all 60.
- Cards: all 96 have painted art (ART-MAP.md), gold frame on cards that stay in play.

Still thin: Gloam turns 3-7 have 1-6 decisions (hunt split + 1-2 dice) when it has few armies at war; Company phase
"Stay hidden" is a near-forced tap every Dawn turn.

### UI-BAR scores (0-10), after
| Row | Before | After | Why |
|---|---|---|---|
| 1 Text | 7 | 7 | odds chips 13px bold on dark, card text 14px |
| 2 Inset | 7 | 7 | |
| 3 One button style per role | 6 | 7 | attack targets no longer all primary |
| 4 Top bar | 6 | 6 | owned by the layout worker (not changed here) |
| 5 Say it once | 5 | 7 | unit icons replace "0 regular · 2 elite · 1 leader" |
| 6 Panels fit content | 6 | 7 | |
| 7 Start screen | 7 | 7 | |
| 8 Wide layout | 6 | 7 | card grid with art at natural ratio |
| 9 Nothing cut | 7 | 7 | |
| 10 Guide next to target | 7 | 7 | |
| 11 No pointless taps | 3 | 7 | the player decides; the advisor explains only on request |
| Cards look like cards | 3 | 7 | painted art on 96/96; art style mixes two sources |
| Game feel | 5 | 7 | odds chips, unit icons, card fly-in (on top of the existing floaters, flashes, sfx) |
| Meaningful choices / turn | 0.4 | 2.2 / 3.1 | |
