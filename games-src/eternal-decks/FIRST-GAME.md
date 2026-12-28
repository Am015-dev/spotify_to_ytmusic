# Nine Sleepers: the table and the staged first game (one page, 22 Dec 2026)
Rules: REAL-GAME-SPEC.md. Working rules: ../PLAYBOOK-MISTAKES.md (chapter numbers below). Code map: MODULES.md (generated).

## Who gets a tap
| Tap on | My turn, nothing picked | A card is picked | A teammate's move rests |
|---|---|---|---|
| free space, River | says what goes there | plays the card, or says why not (the card stays picked) | goes on |
| hand card | picks it | picks or turns it | goes on |
| Sleeper, teammate | info sheet | info sheet; if the card (or the waking, or the Gem) can go there the sheet has ONE button that does it | info sheet |
| Gem recipe, Used pile, Crown stand, row label, Prism pile, Favor, Star, deck | info sheet | glowing: does it. Not glowing: info sheet that says why not | info sheet |
| text line, empty table, number card | nothing | puts the card down | goes on |
Holding a finger on any piece for half a second always opens its sheet. Closing a sheet changes nothing: same picked card, same frame, same turn.
Sheet, always in this order: picture, name, curse in words, power, its 8 cards, "Now:" one line about this very moment, at most one button.

## What the table says by itself, in every mode (src/clear.js; facts only, the bulb is the only advice)
- Beside a glowing space: what my card leaves there ("next: 4 to 9, not red", "next: only a Prism fits", "blocks the row without 2 Prisms": one consequence, never two). A last space says what it does ("wakes one").
- In the next free space of a row, always: the numbers that still fit, or "only" and a Prism.
- Between board and hand the chain: Fill a row > Sleeper wakes: +8 cards > Gem on 1 to 3 (then 4 to 6, then all 9 awake) > Star: the open Star with the fewest steps left (`road`: a Gem, the Any row "3 of 4", the crowns, 1·5·9, all nine awake); "curse stops" when a Gem now wins no Star. A touch on any star lists the ways, done and open. The lit step and the line come from the same decision (`say`), so they never disagree.
- The line: at most 12 words, a verb first; danger (short of cards, River without a Prism) comes before every lesson. After a move: what it changed.
- Cards left (hand and deck) for everyone, red from 3 down. Recipes I can pay have a blue frame. A curse asleep is grey, awake it is red and the hand cards it stops say "not on rows".
- The bulb plays like a teammate in my place (`hint` = `teamMove`, no hidden cards) and gives one reason (advice.js). A teammate's stone lies on the row of the move it would make now (`stone`).
- A teammate without a card: the warning stays while a card is picked, and "Give" is the first button.
- A power card: its use stands first, "Drop in River" after it.
- When the game is over the line keeps a "Result" button back to the end window.
- No line names one row for my cards unless the bulb was pressed: that would be advice. A teammate short of cards: the line says it and a button beside it gives a card. Each waking choice shows its picture and what its curse will stop.
- After a loss: one sentence about this very table that would have helped (`helped`).

## A teammate's turn (4.5)
One tap per move. Name tag on the played card, white ring, the card travels, one line says it ("Wren plays blue 4 on the Up row").
If it causes more (a Sleeper wakes, a Gem, a Star) that follows inside the same move at 1.5 s or more each. The last picture rests until a tap.
After 3 rounds, once, between a teammate's move and mine: "Teammates’ moves: wait for my tap?" Menu > Teammates holds the choice. With 3-4 players: "Skip to my turn".

## The first game: the full Beginner game for two, explained in four stages (changed 22 Dec: playbook 2.3)
The whole real table lies there from the first second: Wren and Wren's cards, all three rows with their nine Sleepers, the waking line, River, Prisms, Crown stand,
Gem recipes, Star board, Favors, signal stones. Nothing is hidden or locked; the deal is an ordinary shuffle, every rule, card and price is that of the full game, every legal move is allowed.
One help, only here (src/first-deal.js): Wren is a teacher, knows the order of the cards and allows for a beginner's moves. Wren's sheet says so. The bulb never looks at hidden cards. A stage only decides what the one line explains.
The first text is the aim, and everything that wins a Star glows on my first turn. What is explained later is a little quieter; a touch opens its sheet as always.

| Stage | The line explains, when it first matters | Ends when |
|---|---|---|
| 1 | the aim; side by side never the same colour or number; a full row wakes a Sleeper; a power card, when I hold one | the first Sleeper wakes (for me or for Wren) |
| 2 | the curse that is on now; Up and Down rows | a second Sleeper wakes |
| 3 | Gems, the River and its Prisms | a Gem covers a curse AND the River has paid out a Prism (or 5 moves after the Gem), never before my 3rd turn of the stage |
| 4 | signal stones, Favors when Wren is short of cards, the ways to a Star | 4 Stars, or someone is stuck |

Between stages a card over the hand says what happened, why, and what is new. "I know this" only stops the explaining; nothing is played for me.
Undo takes back my last move and Wren's answer, in every stage. On a phone it shares one place beside the line with "I know this" (my first turn).
Leaving keeps the stage and the game; the title then says "Go on at stage N". Help appears after 8 seconds without a move.

When I could take the last space of a row but Wren has fewer cards and Wren's stone lies there, the line says: leave that space to Wren (`EDFD.leave`). It is worth about 12 wins in 100.
A loss teaches: the window goes back over my last 16 moves with the cards as they lay and names the last one that could have saved us (it wins at least 7 of 12 replays and 3 more than mine).
"Try again from that turn" goes back there with the better move ringed; the rest is free again. If no such move is found the stage starts again as it was.
Measured with `node first-sim.js` (proof/staged-first-game/REPORT.md); taps to a win: `node first-stages-test.js`.

## Practise one rule (Rules window)
Short positions with the same line and the same free taps: neighbours, two colours, wake a Sleeper, Prism, Gems, River, give a card.

## Levels
Play: 2 (default, hint wins about 53 %), 3 (38 %) or 4 (16 %) players; Beginner, Standard, Expert; "Gentle: rows are one space shorter". Journey nights climb the same ladder.
