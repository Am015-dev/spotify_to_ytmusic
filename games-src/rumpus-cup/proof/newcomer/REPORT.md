# Rumpus Cup, 29 Dec: newcomers play. NOT PASSED
**Page renewed:** `games/test/rumpus-lamp/`. Nine fresh judges, three rounds of three, each the whole first game (four stages) and one round of a normal game by pictures. Marks (what to do / why won or lost / go on), 7 needed: round 1: 6 4 5, 6 4 5, 6 5 5. Round 2: 7 6 6, 6 5 6, 6 6 6. Round 3: 7 6 6, 7 7 6, 7 6 7. The last repairs (marked *) were seen by no judge.

1. **Still wrong:** "only watching" stays the reason why "go on" does not reach 7 (owner's word, `../judge/OPEN.md` 1). Two new rules meet in stage 2 (star and seats). Families (Shore, Attic, Toy Box) are named, never explained. The list with the reason for each line: `OPEN.md` beside this file.
2. **Not tested:** no person has played it, no real phone was used. The judges saw chosen steps, not the moving game; steps between were left out.

fault, named by | repaired | seen by a later judge
cards with an effect not marked, "No effect taken" afterwards: 3 of 3 | red star on card and tile; panel says "No effect, only its strength: 3"; goal reached or missed is said | yes; one says the stars cover the figures
a loss with three culprits (Moth, Toymaker, Goose): 3 of 3 | one card, its own picture, one sentence | yes, not named again
gold button leads into the loss: 3 of 3 | quiet button "To the raft anyway, a 7th name loses the match" | partly: two still ask why it is offered
4 becomes 2 without a word: 3 of 3 | "Your Cod now holds alone: only 2" | yes, not named again
"one more card" when it took two; sign and text disagree: 6 of 6 | "2 against 4: 2 missing"; the new card is counted with its helpers at once ("2 + 1") | yes, not named again
why does a tie lose: 3 of 3 | "3 against 3: equal is enough" | yes, not named again
"throw fewer out" after "throw out": 3 of 3 | numbers ("You played 7 cards, they played 8") and what to do; equal teams: which card did least * | half: "it was the order" without a tip was the worst line of round 3
Hedgehog's question has to be thought backwards: 9 of 9 | "Which card comes next? The other goes under your deck" * | no
attackers add up is never said: 3 of 3 in round 3 | first window, first line of the match, "Alone it beats" * | no
who won fans, trophy "2 or 3", loser's fans | the figure is named; a line after the first win * | no
three pigs need three throws: 2 of 3 | "Throw all 3" in one touch, Undo brings all back | yes, not named again
"strength" printed over the count; board cut by the panel; "back" over a figure; black final | repaired | yes, not named again

line of ../judge/OPEN.md | state
2 choosing on the phone crowded | ticked by picture: the sentence stands in the card's panel, the rival's row comes only on touch, those the card beats lie down
3 names hang under their seats | half: higher, on a drawn plank, seats behind them; two judges say too small, no names while a card is open
5 rival not followed from water to seat | half: out of the water, somersault to the raft's far edge, up to the shelf, about .5 s at normal speed; the landing itself is in no picture, no judge saw it

3. **Found on the way:** on 375x553 with 7 or more names the first row of tiles lay under the rival's row and could not be touched; the row gives way now. A sign stood over an empty place while a figure was loading.
4. **Rules, numbers, computer players** untouched. Two words in `src/tale.js` and the longer window of stage 2 also reach the Classic look at its next build. The live game is not touched.
5. **Checks on the page:** first-test 402x874 and 1366x768, play-test 402x874, journey-test, practise-test, hunt (446 presses), tale-test (1039 matches), `tools/touch-check.js` (17 questions: the touched card came next): no faults. After them only two lines of style for 375x553 changed, played there once more. New: `tools/newcomer.js` makes the pictures of any stage in under a minute.

## PICTURES
1-choose.jpg | first choice of a star card, before and after | after: my own row has no names while a card is open
2-seven-names.jpg | nine names, before and after | after: 9 tiles and three buttons, the sorting is still work
3-lost.jpg | lost by the seventh name, before and after | after: the window hides the lower third in black
4-question.jpg | Hedgehog asks, before and after | after: Hedgehog itself is not seen anywhere
5-lost-round5.jpg | round 5 lost, before and after | after: three zeros under it still look like blame
6-rival-flight.jpg | rival from the water to the seat, four moments | the stop on the raft is short, his feet are behind its edge
7-small-phone.jpg | 375x553, nine and eight names | the rival's cards are missing there while names are too many
8-laptop.jpg | laptop, star before and after | the disc and the star cover the face of Turnip

## Rules
rule | yes / no / does not apply | proof
1 | no | karpathy-guidelines, ponytail, i-have-adhd read; fun-game-design not read
2 | yes | same steps, same phone 402x874, before and after beside each other
3 | no | the four laws were not measured again; "what next" asked of nine judges
4 | yes | same steps judged before and after; the flip of the question checked by events (tools/touch-check.js)
5 | yes | no rule changed; "Throw all 3" is three legal throws
6 | yes | sizes 402x874, 402x760, 402x670, 375x553, 1366x768; each run about a minute; not under the iPhone's own name
7 | yes | "order went against you" (round 3) replaced by the card that did least, not by other words for luck
8 | yes | "NOT PASSED" in the title
9 | does not apply | no look work
10 | does not apply | no look work
11 | does not apply | no look work
12 | does not apply | figures and table unchanged
13 | does not apply | no real game used
14 | yes | the rival's flight as a strip of twelve, clock stepped by hand; not judged
15 | yes | qa/hunt.cjs green, every button answers
