# Doorkick Dungeon: always clear what next, and the eye stays (31 Dec)

His law: "no eye flying, no gamer being lost on what to do next".
His other words for this game: "Start with doorkick dungeon and use the cab example to improve it": still open, not this job (branch job/doorkick-cab). "I do not see many new cards in play": gone on the live page (30 Dec), not touched here.

## Faults first (not passed in full)
- Laptop, final measurement: 1 far jump (760 px) and 1 stop. The random player, at "Petrified. Which do you pick?", kept opening cards while the two answer buttons were there; the tool never repeats a touch, so it ran out. Only 24 of 35 laptop touches were counted. The far jump is between two card look-ups.
- One commit earlier the same tool gave far 0 and silent 0 at both sizes. The game path differs from run to run of different code, so one path is a thin proof.
- 375x553, discard view: 2 of 8 card names are still cut.
- Phone, discard view: rules text and gold are hidden on the small cards (name, picture and number stay). One tap discards, no second step.
- The stranger was unsure in 3 of 10: which class to take, and twice whether to play a card first or tap Ready.
- The stranger's pictures are two display commits older than the branch head.
- Scenes were written after the repair, not before it (red proof made on the old build).
- The law tool was run more often than "start and end".
- cheap-worker tool not used: the changes were made here.

## Numbers (before is the start of this job, after is the final run)
| | before | after |
|---|---|---|
| laptop median / far / longest | 412 px / 4 / 942 | 330 px / 1 / 760 |
| phone median / far / longest | 179 px / 2 / 364 | 177 px / 0 / 354 |
| silent waits (both) | 13 (laptop stopped) | 1 (laptop stopped) |
| stranger right | 7 of 10 (23 Dec) | 10 of 10, unsure in 3 |
| random wins Normal / Easy / hint | 2.5 / 0 / 32.5 % | unchanged (rules untouched) |

## What changed
- Laptop: Run and Help sit under the line, over the hand. Hand at most 1240 px wide.
- A rival's event that goes on by itself starts with "Just watch:", the hand is dimmed. Under the door card nothing shows as a button.
- Card picked up: the other buttons are dim.
- A question answered by a card of my hand: the cards are lit and tapped; on the phone all of them in two rows.
- A thrown-away card on the laptop takes no touch; its pile names it.
- Questions with many answers stay in one block. The card window says "Tap Close".

## Checks
- Scenes at 390x763, 402x724, 375x553, 2048x1146: 157 of 168 green; all 11 red ones were red on the old build (dk-dock, dk-wide-board at all sizes; menu and dk-fight-bonus at 375x553; menu and dk-topbar at 2048x1146).
- New scenes dk-clear-*: old build red, now 19 of 20 green (the cut names above). The older scenes were not run again after the last two commits.
- Rules tests: rules 58/0, logic 202/0, and cards, cellars, fossils, hooves, more, printed, saddle, wilds, x green.
- Red before and still red, same on the old build: extras-check (4 of 18097), random-test (2 games without a winner).
- Not run: the page tests (turn, tutor, lessons, first, journey and the rest), real phone, Safari.

## 15 rules
| rule | answer | proof |
|---|---|---|
| 1 | yes | karpathy-guidelines, ponytail, i-have-adhd, boardgame-builder used |
| 2 | yes | his law measured first and repaired first (table above) |
| 3 | no | law 1 and 2 keep 1 fault each on the laptop, see Faults |
| 4 | yes | measure-laws before and after |
| 5 | yes | the layout and lines repaired; no help that plays for you |
| 6 | yes | scenes and node tests by code; phone size with touch |
| 7 | yes | two rounds, then stop |
| 8 | yes | faults stand first |
| 9 | does not apply | no 3D work |
| 10 | does not apply | no 3D work |
| 11 | does not apply | no 3D work |
| 12 | does not apply | no 3D work |
| 13 | does not apply | no 3D work |
| 14 | does not apply | no movement added |
| 15 | yes | discard tap changes the hand (scene dk-clear-discard) |

## PICTURES
line-laptop.jpg | losing fight, laptop | Run and Help by the line; the line is still 130 px above the hand
held-phone.jpg | card held, phone (class set by the scene) | buttons dim; no target shown in this scene
discard-phone.jpg | discard one of eight, phone | rules text hidden; "Shieldmaiden" breaks inside the word
discard-laptop.jpg | discard one of eight, laptop | the door in the middle still looks like something to tap
watch-phone.jpg | rival acts, phone | "Skip to my turn" stays touchable (it works)
watch-laptop.jpg | rival acts, laptop | hand dim; nothing else wrong seen
