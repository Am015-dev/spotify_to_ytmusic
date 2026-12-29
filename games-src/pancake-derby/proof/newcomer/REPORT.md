# Pancake Derby, PART PANCAKE-3: understanding NOT PASSED, page online (29 Dec, 05:47 to 06:45 UTC, 15 fresh newcomers, 5 rounds of 3)
1. **No round reaches 7 on all three marks.** Best single newcomer: 7, 6, 7. The average stays near 6 since round 2: tuning words does not lift it further.
2. **"What happened" is the weakest mark (5 to 6):** which waffle runs, crumbs, and the napkin itself. Newcomers of all rounds name them.
3. **Bored in every round:** three rivals bet one after the other and nothing runs.
4. **The live look froze at the finish** when a pancake with my bet crossed the line. Found in round 3, on the public test page; robots had only played the painted look. Repaired and checked. Older versions had the same line of code; how often it struck is not known.
5. The last changes (after round 5) were seen by no judge: leader's face on the bet button, reasons for dark slices, open race bets on the leg card, new dice for the first game.

| round | what do I do | what happened | play on |
|---|---|---|---|
| 1 | 6, 5, 6 | 5, 5, 5 | 5, 5, 5 |
| 2 | 6, 7, 6 | 5, 6, 6 | 5, 6, 6 |
| 3 | 7, 6, 7 | 5, 5, 5 | 6, 6, 4 (froze) |
| 4 | 7, 6, 6 | 6, 6, 6 | 7, 6, 6 |
| 5 | 7, 6, 7 | 6, 6, 5 | 7, 5, 6 |

Judges play the built page by taps and pictures (`table.js`), first game on phone and laptop, normal game on the phone. Stills and films of stills: timing is not judged. Rounds are different people, so one point up or down means little.

## The numbers of the old OPEN.md
| point | state |
|---|---|
| 5 red arrow looks like a button | ticked: a paper arrow on a stick; no judge took it for a button again |
| 6 two unknown things on one grey button | ticked: two buttons with their effect; explained at the first touch |
| 2 three figures read as one tower | better: 14 % less height for each body in a pile, .92 size; open for piles of 3 and more, which now have a list of faces beside them |
| 3 lower figures squashed to eyes | not repaired; the list names them |
| 8 bet shows one only | ticked: all five in fixed places with rank and price |

## Repaired from the newcomers
Coin of a shake is said to come at the end of the leg | real price of the leader on the bet button | crown beside the true leader when a waffle lies on it or the score covers it | race bet: first or last, then who, then what it pays, and a last step back | race cards say whose they are, mine on top | rank and bets of everybody under the score | "one more runs, one stays in" | everybody's coins open after a leg | a touch picks the figure touched | rivals of the first game wait with napkin and race bet until explained, and shake after three quiet moves | light waffle is called Butter | who wins by riding | race bets of all under the result | no button before all race cards lie open.

## Checks
| Check | Result |
|---|---|
| Rules test | 68 of 68 |
| Whole games by robot in the live look (every 50th picture on the graphics card) | phone first game, laptop, 8 seats on 375x553: to the end, 0 errors |
| Finish and back over the line with my bets (`finish.js`) | red before, green after, phone and laptop |
| Race cards (`reveal.js`) | no button before the last card, coins move with each |
| First game reaches stage 4 (`legs.js`, 150 games, three kinds of player) | 5 or 6 legs always. A newcomer's first game ended in leg 3 with the old dice, so the trial does not cover everything |
| Planless play in the first game wins | 0 of 150 |
| Lines, replay, rest and reload | all fit; same game; 9 of 9 |

## PICTURES
turn-before-after.jpg | my first turn, old and new | new: bets of the rivals under the score are tiny
moves.jpg | race bet touched early, napkin, race bet | napkin: four lines of text; piles of four still a lump
cards-leg-end.jpg | race cards, end of a leg, result | race cards: "one more runs" small; result says "leg tickets decided it" in a made-up game without tickets
napkin-laptop.jpg | napkin on the laptop | minus napkin on 4 is unreadable; right third still dark and empty

## The 15 rules
| rule | yes / no | proof |
|---|---|---|
| 1 | yes | karpathy-guidelines, ponytail, i-have-adhd, fun-game-design (first part) read |
| 2 | does not apply | no owner picture for this game in the job; points 5, 6, 2 of the list first |
| 3 | no | next step and random taps measured (0 of 150 in the first game); the full laws tool was not run again |
| 4 | yes | freeze: same check red, then green; marks of five rounds, same questions |
| 5 | yes | first game: rivals choose otherwise, dice and rules untouched |
| 6 | no | 402x874 with touch, by code; the iPhone's own name not set; safety test took over a minute |
| 7 | no | race bet was asked another way after round 4; the napkin was only re-worded, five times |
| 8 | yes | this report |
| 9 | does not apply | no new surfaces |
| 10 | does not apply | no new surfaces |
| 11 | does not apply | passes untouched |
| 12 | no | napkins, crown and arrow stay flat or plain |
| 13 | does not apply | no reference game used |
| 14 | does not apply | movement untouched |
| 15 | no | new buttons answer in the picture; sound not measured |

## For the next worker
`node proof/newcomer/table.js <built folder> <out> <port>` opens a table for judges. Build: `PD_LOOK=live python3 build.py <folder>`. Robots: `PDQ=q=1 DPR=1 PD_DIR=<folder> node tools/play.js phone 'speed=200&look=live' 1 first`.
