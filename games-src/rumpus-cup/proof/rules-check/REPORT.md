# Rumpus Cup: are the rules right? (28 Dec, independent check)
**Answer: no wrong rule found in `engine.js` or `content/`; nothing had to be repaired. Point 1 below was changed later that day; two points are not settled by the book. Six sentences in `src/` are wrong or loose (list below).**
Sources, all public: the publisher's English rule book (4th version, 4 pages) and German one (12th version), the publisher's sheet with the play example (pictures I to VII), and its later optional draw rule. Two public card lists by players (Japanese) for the card texts. No publisher's question page was found; the big public forum refuses automatic reading, so the lines marked RULING in `rules-notes.md` could not be read at their source.
How checked: (a) line by line; (b) the book's play example is now three tests in `rules-test.js` (138 ok, 0 failed); (c) `referee.js` here works out every sum, place, order, fan and winner again from the book: 160 cups, 2859 matches, 41257 sums, 0 differences; (d) two cups by touch at 402x670 (8 decks; alone), the strip, benches and results read against the book.

| Rule | Book | Ours | Verdict |
|---|---|---|---|
| Rafts 1/2/3/4 for 1-2/3-4/5-6/7-8 players, a plan each | p2 | same | right |
| Plans: the four that are pictured (two for 4, one for 6, one for 8) | p1, p2, ex. II | same rafts, 7 rounds | right; the others not pictured, only checked for sound pairs |
| Trophies: 28, shuffled per round, one per raft and round | p2 | same | right; the fan numbers from a public help page |
| Shore set always, 5 of 6 others; A, B, C shuffled apart | p2 | same | right |
| Start deck 6 cards | p1, p2 | 3 x 1, 2, 3, 4 | right |
| Piles per round: A2, A2, A2/B1, A2/B2, B2, B2/C1, C2 | plan pictures, ex. I | same | right (letters of rounds 3 and 4 from a second source) |
| Draw 5, "can pick" up to that many | p3 | same, none allowed | right |
| One swap a round, same pile, as many as lie there, before or after pick 1 | p3, ex. I | same | right; "never another pile" is in the book, no ruling needed |
| Cards not taken go off; full tray is shuffled under the pile | p3 | shuffled when the pile is empty | not confirmed: the book gives no number for "full" |
| Throw out any number at the end; start cards leave the game | p3 | same | right |
| First card: toss in round 1, then higher trophy, equal = toss | p3 | same, final too | right |
| First card stands at once and its effect works | p3, p4 | same | right |
| Attack one by one, add all, compare after each; equal is enough; never one more | p3 | same | right |
| Defence: the last card alone, own number and bonuses | p3 | same | right |
| Knocked card and all under it to the bench, 6 places, same name one place | p3 | same | right |
| Lost I: must attack and cannot reach it | p3 | deck empty and a card is due | right |
| Lost II: a card must sit and no place is free | p3 | same | right |
| No keyword: at once, as far as possible; its bonus stays on the raft | p4 | same | right |
| While attacking / on the raft / from the bench, copies add up | p4 | same | right |
| Knocked-off effect before the bench and before "takes the raft" | p4, ex. III | same | right |
| "Takes the raft" (2 or 3 fans) when the loser's bench overflows | p4 "as soon as" the flag lies there; ex. IV | same since 28 Dec evening (before: bench first, no fans) | right, see 1 |
| Home pile: no limit, open; all cards come back | p3, p4 | same | right |
| Cards gained in a match stay in the deck | silent | they stay | not confirmed by the book |
| Trophy fans hidden (open with 2) | p3, p4 | same | right |
| Final: best two; tie = more trophies, then the highest; no new cards, throwing out allowed | p3 | same | right; a tie beyond that is silent (we draw lots) |
| Two decks: no final, 11 ahead after a match wins, else most fans after 7 | p4 | same | right |
| Odd table: stand-in chooses nothing, its trophy goes to the box | p4 | same, never in the final | right |
| Levels 1 to 3, alone 4 and 5, three extra cards | p4 | same | right |
| Alone: stand-in keeps trophies and can win by 11 | p4 | same | right |
| Stand-in and card effects | "play by the rules" | skips effects with a choice, the rest works | **not confirmed**, see 2 |
| 14 effects printed in book and example (e.g. Rolling Pin, Paper Fortune, Kaleidoscope, Bean Sprout) | p3, p4, ex. | same | right |
| All other pile cards: strength, copies, effect | two lists | same | right; where the lists differ, the set totals (20 and 40) or the other list agree with ours |
| Stand-in cards | p1, p4 | Log, Undertow, Breakwater same | right |
| High Tide, Full Moon, Barnacle, Wake, Gull, Warm Current, Flotsam, Message Bottle; Stick, Plank, Beam (strength) | none found | photo of an earlier worker | **not confirmed** |

**Open points, engine left as it is**
1. **Settled, 28 Dec evening: the engine now follows the book, fans first.** What stood here: the book's words and picture IV point to: fans first, bench after. Our notes name a designer's answer for the opposite order; I could not find it. It matters in 29 of 2610 matches (about once in three cups, whole table of eight). To change it: move `got` before `splash` in `STEP.check` and turn the test "bench too full".
2. The programmer of the licensed online version answers (seen only as a search quote): a card that Mirage gives to the stand-in has no effect at all. Ours lets effects without a choice work. Not the publisher, so not changed.
3. Radio and Clock: "put one" (list 1) or "you may" (list 2). Ours: you must, if you can.

**Wrong or loose words in `src/` (for the worker on the play screens)**
- `rules.js:8` "Other cards go back to the pile they came from": no, to the thrown-off cards; they return only when these are shuffled in.
- `rules.js:6` "Every round your plan brings another rival": true only with 8 decks; with 4 or 6 you meet some twice, with 2 always the same.
- `rules.js:5` "Eight odd teams ... play the final": not at a table of two; say "with more than two teams".
- `practise.js:14` "You never see the old cards again": they can come back when the pile is shuffled anew.
- `practise.js:13` "Who sits on the bench stays there until the match is over": some effects send cards home or back on the deck.
- `first.js:36` "A team with no card left loses": only when it must play one. Seen in play: 0 cards left, still holding the raft.
