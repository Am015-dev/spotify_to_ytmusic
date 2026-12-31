# Doorkick Dungeon: the small rest, and both new parts together (31 Dec)

Owner: "no eye flying, no gamer being lost on what to do next"; "Start with doorkick dungeon".

## Faults first (law tool not at far 0 in all runs)
- Far jumps left, all from looking at a card that is not lit (allowed, not a step): the card window or a card far from the line. Room on, laptop: 2 and 2 (716 to 718 px, to the window's "Close"). Phone: off 1 and 1, on 0 and 1 (362 to 371 px). Room off, laptop: 0 and 0.
- Room on, laptop, seed 2: stopped after 27 touches, 1 silent: only the card window's "Close" was left and the tool never repeats a touch.
- 402x724, end of turn with 9 cards: "Pharaoh Wrappington" is still cut (smallest letters 11 px). No scene checks names in that view.
- Same view: the third line of "Sour Energy Drink" runs under its number badge.
- Card window on a phone during a question: the answers cover the card's text until it is scrolled.
- Stranger: a next step in 10 of 10, unsure in 4: may a Human use an Orc sword; does a class also go onto the hero (the line names only items and curses); the name "portal card" is on no card; "Tied" at the top beside "Losing!" below.
- Scene dk-clear-line is red at all 4 sizes under turbo and green without it (read before the style settles).
- The law tool ran twice (before and after the end-of-turn repair), not once.
- A cheap worker was asked for the build.py line and one research; both calls timed out, the build.py change arrived anyway. All else was done here.
- Cost: over the 200k limit of the job.

## Done, each red first (dk-clear-charity: red on the phone)
- Discard: one gold edge on every card; first tap lifts, one button "Discard <name>" (or "Give <name>"), second tap does it; phone and laptop.
- End of turn, too many cards, phone: the whole hand in sight (it was pages, 3 jumps with a scroll in the law tool).
- A held card is raised and lit, the others dark.
- A question with buttons: the card window holds the same answers and stands over the ones below.
- My own portrait opens my gear ("your turn").
- build.py: cab/pics/off-* no longer go into games/.
- 2 of 60 random games without a winner: one code fault, not a rule question. fossils.js switched off footgear worn against the rules after every move, the computer put it on again for ever. Test added; now 0 problems in 60.

## Numbers
| law tool, 35 touches | laptop median / far / longest / silent | phone median / far / longest / silent |
|---|---|---|
| before (last report, seed 1) | 330 / 1 / 760 / 1 | 177 / 0 / 354 / 0 |
| room off, seed 1 | 348 / 0 / 632 / 0 | 157 / 1 / 362 / 0 |
| room off, seed 2 | 241 / 0 / 606 / 0 | 158 / 1 / 371 / 0 |
| room on, seed 1 | 197 / 2 / 718 / 0 | 163 / 0 / 331 / 0 |
| room on, seed 2 | 261 / 2 / 716 / 1 | 157 / 1 / 366 / 0 |

## Checks
- All scenes, 390x763, 402x724, 375x553, 2048x1146, room off: 157 of 184 (before the changes 138 of 168). The 27 red are the old ones: menu fonts, dk-dock, dk-wide-board, dk-kick-order, dk-hand-10, dk-gear-up, dk-fight-bonus, dk-hand-names, dk-topbar, and dk-clear-line (turbo, above). After that run one padding line changed: discard scenes run again, green.
- ?look=cab: the dk-clear scenes green at the 4 sizes (dk-clear-charity was added later and not run with it); cab-* 20 of 20 at 402x874, 402x724, 375x553, 2048x1146. With the switch off nothing of the room is loaded (loader not touched).
- Rules tests: rules 58/0, logic 202/0, fossils 166/0, x 197/0, more, printed, saddle, cellars, wilds, hooves, cards green; extras-check 4 of 18097 as before.
- Not checked: a real phone, a graphics chip, Safari, online play.

## 15 rules
| rule | answer | proof |
|---|---|---|
| 1 | yes | karpathy-guidelines, ponytail, i-have-adhd |
| 2 | yes | his law measured, table above |
| 3 | no | laws 1 and 2 keep the faults above |
| 4 | yes | law tool before and after, same seeds |
| 5 | yes | causes repaired (hand layout, tick rule) |
| 6 | no | scenes and node tests by code; full scene run and law runs take minutes |
| 7 | yes | one round, then stop |
| 8 | yes | faults stand first |
| 9 | does not apply | no 3D work |
| 10 | does not apply | no 3D work |
| 11 | does not apply | no 3D work |
| 12 | does not apply | no 3D work |
| 13 | does not apply | no 3D work |
| 14 | does not apply | no movement added |
| 15 | yes | discard tap changes the hand (dk-clear-discard) |

## PICTURES
discard-phone.jpg | one of eight held, 375x553 | the button reaches the lower edge
charity-phone.jpg | end of turn, 9 cards, 402x724 | "Pharaoh Wrappington" cut; badge over "Drink"
held-phone.jpg | card held in a fight | "Squash a Beetle…" is cut in the paged hand
answers-laptop.jpg | card looked at during a question | the answers now stand twice, in the window and under it
mygear-phone.jpg | my portrait tapped | the sheet opens at my name; gear needs a scroll
