# First game: four stages of ONE real game (PLAYBOOK-MISTAKES chapter 2)

Learn on the title opens it. One real engine game, you against one easy rival, on the real board, from the first roll to 20 stars.
Nothing is reset between stages: stars, hearts, energy and cards carry over. Stage 4 is simply the rest of that game with every rule on.

| Stage | Length | New rules (max 2 texts), told when they first matter | Not on the table yet |
|---|---|---|---|
| 1 Stars | my turns 1 and 2 | `three`: Keep three alike to score. 20 stars wins. `city`: You took Downtown: +1 now, +2 each turn you start there. | cards for sale, energy count, the rival's claws |
| 2 Claws | my turns 3 and 4 | the question "Stay or yield?" itself says what each choice gives. `heart`: Each heart die heals one heart, but never in Downtown. | cards for sale |
| 3 Cards | my turns 5 and 6 | `cards`: Energy buys cards. Tap one to read it. `sweep`: Nothing you like? 2 energy deals three new cards. | nothing |
| 4 Full game | to 20 stars or the last one standing | none | nothing |

- Free play: all my legal moves are open at every moment; no tap is ever forced. One ring on the thing a new rule is about, once.
- A rule text stands in the one line of guidance, max 12 words, goes away with my next move and is never said twice.
- After 8 seconds without a move the line names one good move with its reason and rings it. After a poor SMASH (nothing scored, rolls left)
  the result line says so: "That scored nothing. You had 2 rolls left."
- Undo takes back SMASH or a bought card, until I end my turn. Not after new cards were dealt (something hidden was shown).
- A stage ends in one window before my next turn: who leads, why, what is new next. Buttons: Go on, I know this (skips the next stage's texts).
- Closing keeps the game under its own key (ccs_first), apart from the saved normal game. Learn goes on where it stopped.
- The ten one-rule lessons stay in Menu > Lessons ("Practise one rule").

Arranged, and only this: I start; the rival is Easy; in stage 1 its claw faces are thrown again; its first throw in stage 2 holds two claws, so
the question "Stay or yield?" comes up. My own dice are always real.

Code: first.js + first.css; one-line hooks marked FG in engine.js, ui.js, campaign.js. Test: `node first-test.js` (plays whole games at both sizes).
