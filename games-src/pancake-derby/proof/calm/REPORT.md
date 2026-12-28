# Pancake Derby, the calm table (28 Dec, owner: "Very clattered"), three rounds, about 30 minutes
1. **Beside the track on 402x874, counted by code (`moments.js`): my turn 14 things > 6, ticket chosen 13 > 6, shake 14 > 3, racer runs 14 > 3, rival's turn 14 > 4.** Windows are still over 7: end of a leg 13 > 9, end of the race 35 > 12. A thing = one surface, button or line; the coins of all players on one plank count as ONE, the four of them singly would make 9 on my turn. Single texts, numbers and pictures: 47 > 16.
2. **Three strangers, pictures only, a new one each round.** Know what to do 6, 7, 7; calm 7, 6, 7; the race is the hero 5, 4, 6; want to play 6, 6, 6. They nearly always knew WHERE to tap, often not WHY. No mark reached 8.
3. **Changed:** the set is baked new (dark plain cloth, no jars, plants, fruit, cutlery, mug, boards or flags; on the phone a longer ring seen from higher up), one question first ("Bet or shake?"), one line in one place (at most 7 words, verb first, checked by `lines-test.js`), slice numbers only under racers and where a napkin may lie, a crown on the leader. A racer on the table can be touched to bet on it, the cup to shake. Rules, dice, coins and computer players untouched.
4. **Still too much or unclear:** what waffles are and that they do not count in the bets; what the +1 / -1 napkins do and whom they pay; stacks hide faces and numbers; the window still takes room at the top of tall phones; the first window has three rows of text; the last picture does not say why somebody won (one tap away).
5. **Checked** on the final build: rules 68 of 68, whole games by random touches on phone, small phone, laptop and with 8 seats, lines, Replay, safety; 402x874, 402x670, 390x844, 375x667 and laptop 1366x768, 2048x1085 as pictures; text at least 14 px, touch areas at least 44 px, bug button's corner free. Eye laws: being measured.  NOT checked: a real iPhone, partners by a person, anybody playing it (strangers saw pictures only).

## Moment by moment
| Moment | I must know | I can touch | Gone or folded |
|---|---|---|---|
| My turn | who leads (crown), whom I backed (face on Bet), coins | Bet, Shake, More moves; also a racer or the cup | tickets, napkin, race bet, stage bar, second line |
| Choosing a ticket | what each pays now, leader first | five faces, Back | place labels, badges |
| A ticket chosen | 1st, 2nd, else | Bet, Back | the other four; its slice glows |
| Shake, a racer runs | what to look at | nothing (a touch speeds up) | all buttons |
| Rival's turn | who, and what they took, one second | nothing | all buttons |
| End of a leg | what I earned and why | Next leg, everybody's coins | the others' rows |
| End of the race | who won, coins | Play again, Title, where the coins came from | the table of coins |

## Where to find what was there
| Before | Now |
|---|---|
| Rivals' tickets, shakes, napkin, race cards; "leg +2" | touch a player's token (mine too) |
| Napkin, Race bet, Partner, "Again" (now "Replay") | More moves |
| Stage of the first game, its tip and lesson | Menu; "I know this" in the stage's window |
| What the rivals did since my turn (second line) | each move as it happens, then More moves > Replay |
| Place of each pancake | order of the faces in Bet, crown, end of a leg |
| Dice left in the cup | the cup itself; the dice that ran lie before it; "ends the leg" on Shake |
| Race cards on First and Last | seen for two seconds when laid; what is still to win stands on First and Last; how many a player laid: token |
| Second napkin colour, flag | border in the owner's colour, no letter |

Pictures: `round-1.jpg`, `round-2.jpg`, `round-3.jpg` (before above, after below). Again: `node proof/calm/moments.js <built folder> <out>`, then `sheet.py`. Bake: `film/bake/bake.py set tall|wide`, `NAPS=1 bake.py props`, `calmpack.py`.
