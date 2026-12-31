# [DOORKICK] THE REAL ROOM, SECOND WAY: whole real cards stand in it, no cut-out figures
Read first, nothing else big: games-src/orch/WORKER-PLAYBOOK.md, games-src/styles/battle.md, playbook/film.md, knowledge/3d-look/17-twelve-passes.md, `orch/briefs/doorkick-cab.md` (the first job: target picture, switch, sizes and limits stay the same unless this page says otherwise), and on the branch `munch/proof/cab/REPORT.md` and `OPEN.md`. Skills karpathy-guidelines, ponytail, film-look, game-look, i-have-adhd. Model: OPUS (open look, once failed). One round of drafts and one final, stop at 350k tokens.
SPEED: `scripts/turbo.js`, no wait over 300 ms. TEST: prepared scenes `?scn=`, knowledge/testing.md; the game is never played through on the page. Slow traces run in parts beside each other, never more than the machine has cores.
Owner, 31 Dec: "Ok try it with the real cards" (after two judges said the cut-out figures look like stickers). Before: "use the cab example to improve it", "The cab example and the make it realistic rules".
KEEP: the traced room, door, torches, candles, plinths, switch `?look=cab` off by default, tests in `munch/cab/`. THROW OUT: every cut-out figure, `heroes.webp`, the pale rims, the live part for them.

## The one idea
It is a miniature dungeon on a table and people play CARDS in it. So what stands in it are cards of the game, whole and rectangular, as tall as two thirds of the door: thick printed board with a pale paper edge, rounded and slightly worn corners, a soft sheen, standing in a small dark wooden or iron holder with a slot, a little tilted, each a bit differently.
- **Monster** = its own whole card (frame, title, level, picture, words) drawn from the same data and art as the page's card. Out of the doorway it comes, two monsters = two cards side by side, one a step behind, both titles and levels to be read. **Hero** = his own character card, same board, same holder, seen from the front in the fight.
- What one must read stays big: name, level, prize and bad end stand in the page's label as now; a tap on the standing card opens the big card.
- Cards lie on the plinths as two decks one can tell apart at once: door backs left, treasure backs right (their real backs).
- They belong to the room: lit by each torch from its side, warm on one side and cool on the other, real contact shadow from holder and card, mirrored in the puddle, dust passes in front of them, one shadow side dark enough. No glow line, no white rim.

## The light (judge: "all orange-brown, the train has blue against orange")
A second, cool light: moonlight through a barred opening high on one side, a visible beam in the dust, blue-grey on the stones it touches and in all deep shadows; torches stay warm and few. Measure: in the picture's darkest third blue is stronger than red; the train's mean and share of dark (PLAYBOOK-FILM-LOOK 2) within 15 points. Puddle a third smaller, not pure black.
Passes 7 and 9 (torn cloth, ripples on the wall) were seen by nobody: let the cool beam fall through the banner and off the puddle, or say why they do not fit and leave them out.

## The kick (movement 3: he hung in the air and did not touch the door)
A function of time, about 1.1 s, skipped by a tap: the hero's card leans back in its holder (weight), lunges, its lower edge HITS the door at a named moment, everything answers in that same moment (sound, one short shake, dust from the joints, torches duck), the lock bursts, the door swings and hits the inner wall, stays hinged and open, splinters fall and stay; the hero's card rocks twice and settles; the monster's card slides out of the dark and drops into its holder. One story: hinged, not smashed. Strip of 8 pictures around the hit.

## The table round it
2048x1146: the room uses the free height down to the hand, no empty band; cards in it as large as on the phone or larger. 402x724 and 375x553: two monsters not touching each other or the edge. The line of text is never cut in the room's scenes with the game's own font loaded (the last pictures were taken without it: load it, or say that it cannot be).

## Order, so that nothing slow is made twice
1. Grey: camera, cards, holders, the kick as plain shapes, one sheet. 2. Draft with light (low number of rays, minutes). 3. A fresh judge sees the DRAFT beside the train, blind: hero, light, depth, material, colour, one world, movement, and one question: "sticker or real thing?" 4. Repair what he names. 5. Only now the final trace, once. 6. A second fresh judge, the same questions.
Done when: 7 or more in each line and "real thing"; else NOT PASSED with the list. All scenes of the first job green at all sizes, `cab-dice` too; rules tests once with the switch off; 20 times off the table and back level; at most 3 MB; laws 1 and 2 measured once WITH the switch (`scripts/measure-laws.js` or its phone and laptop half) and not worse than `munch/laws.json`.
Report `munch/proof/cab-2/REPORT.md`: his sentence first, faults first, marks of both judges beside those of 31 Dec 04:09, table of the twelve passes, table of the 15 rules, `## PICTURES` (at most 8; the first: today | first try | now | train). Never write into games/ except by the build into a folder of your own. No original names, model names or attribution. A refused action is never done another way.
Branch `job/doorkick-cab` goes on: merge the newest alex/brave-carson-rbpmlk into it first; push only there, after every step; never force, no GitHub pull request. Last message = merge request, at most 8 lines, faults first.
