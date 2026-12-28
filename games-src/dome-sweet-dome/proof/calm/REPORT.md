# Dome Sweet Dome, the calm table (28 Dec, owner: "Very cluttered", "Texts and box overlap", "what is the aim"), three rounds, about 40 minutes
1. **Beside the board on 402x874, counted by code (`moments.js`): my turn 18 things > 7, a plan touched 19 > 5, rivals move 17 > 4, a card for all 16 > 5, people leave 16 > 5, put a crate 13 > 7, a trade 11 > 7, the end 24 > 7, title 10 > 5.** Still over 7: my plans with five cards 9, closing one of seven buildings 10 (it was 16). A thing = one surface, button or line; every card in my row counts singly; the glass and the rivals' globes with their numbers are the board and are not counted.
2. **Three strangers, pictures only, a new one each round.** All three said the aim rightly ("more people than the others when one dome empties"). Know what to do 6, 6, 6; calm 6, 6, 7; want to play 8, 8, 8. They know WHERE to tap, often not WHY. The mark for "what to do" did not move.
3. **Changed:** one question first ("Build a plan or do a job?"), then its choices, an arrow back; a touched plan has the panel to itself; one line in one place, at most 7 words (`lines-test.js`); the card of the moment is big, then gone; my glass stands in the middle and is about a quarter bigger on 402x874; rivals move one after the other, the building rises into their globe and the line says who does what (`one-turn.jpg`). Rules, numbers, card texts and computer players untouched; no picture was unwired.
4. **Still too much or unclear:** why a card takes people and that nothing stops it; what a crate is good for; the blue house numbers in the glass; "Draw 1, discard 2" on the cards; closing a building with seven small cards; rivals' globes are small; the lower third is empty while others move. A turn needs one touch more than before, and a Shift with three rivals takes about 2.5 seconds instead of about 1 (a tap hurries).
5. **Checked:** rules 181 of 181, whole games by random touches at 402x874, 402x670, 390x844, 375x667 and 1366x768 with 1 to 5 seats and the first game, coming back, windows, every card's text at four sizes (`cards-test.js`), overlap check without a finding on the last build at 402x874 and 402x670 (the other four sizes one small change earlier), text at least 13 px, touch areas at least 44 px, bug button's corner free. Laws on the last build: far 0 and 0, median 264 px laptop, 147 px phone, no wait without a line. NOT checked: a real iPhone, its notch, anybody really playing it. `tools/life-test.js` fails, as it did before: it looks for the WebGL table that the baked one replaced.

## Moment by moment
| Moment | I must know | I can touch | Gone or folded |
|---|---|---|---|
| First window | the aim, what I do on my turn, the first goal | Open the dome | stage number, second sentence about 30 people |
| My turn | my people, coins, meals, cards left (first game: its goal) | Build, Do a job | hand, four actions, crates, people without a house, my place, card of the moment |
| A job | what each brings and what it is for | the jobs, back | coins, meals, pile |
| My plans | price, people, my coins | the plans (what I can pay first), back | everything else |
| A plan touched | price, people, what it does | Build, back, its picture for more | the other plans |
| Rivals move | who does what | nothing (a tap hurries) | all buttons, tags |
| A card for all | its text | nothing (a tap goes on) | the line repeated its name |
| People leave | which card takes how many | nothing | card, list in the sky |
| Crate, trade, close one | which card asks, what I get, why | the choices | what does not matter for it; prices of standing buildings |
| Round over | my place | nothing | number of cards in the line |
| The end | who won, why it ended, people | Again, Menu, where people came from | the two lists |

## Where to find what was there
| Before | Now |
|---|---|
| My place, crates, people without a house, buildings and crates on them | touch my glass |
| What happened to my people since my last turn (list in the sky) | touch my glass |
| Card of the moment (small, left) | its name beside a question, or touch "cards left": first entry |
| My hand while others move | Build a plan (also when all is too dear) |
| What an idea or favour on a building means | touch the picture of the opened plan ("more") |
| Your own game, Rules, Cards, Settings on the title | More |
| What took and brought people at the end | "Where people came from and went" |
| Rivals' goods and buildings | touch their globe, as before |

Pictures: `round-1.jpg`, `round-2.jpg`, `round-3.jpg` (before above, after below), `one-turn.jpg` (0.3 s a picture). Again: `node proof/calm/moments.js <built folder> <out>`, then `sheet.py`.
