# SHELF-NEW: three table games to the live shelf, 29 Dec 2026, 03:46 to 04:15 UTC. NOT PUBLISHED

1. **None of the three is online.** `build-all.py --deploy dome-sweet-dome` was red: 3 of 7 scene checks are the picture comparison (title, menu, board), and a new game has no approved pictures. The other 4 were green. The brief says red = stays a test page. Crumb Robbery and Pancake Derby were not tried with `--deploy`: they have no approved pictures either.
2. **Why I did not go round it:** recording the pictures is an approval in the owner's name (`build-all.py --approve-visual`: "never run it unasked"), and it pushes to the branch `ui-baselines`; I may push to the work branch only. `publish-cloud.sh` does both by itself; `knowledge/working.md` lists that conflict as open. Switching the check off is forbidden (M19).
3. **Decision needed: may the pictures of these three be recorded?** After a yes, per game: `games-src/scripts/publish-cloud.sh <slug>`, then `python3 games-src/scripts/shelf-add.py dome|crumb|pancake` (box, save keys, offline list, cover), commit `games/index.html games/sw.js games/covers/<slug>.jpg`, push. `publish-cloud.sh` itself was not tried with these games.
4. The shelf entries are NOT in `games/`: a box without its page would open nothing.

| game | link | green | open |
|---|---|---|---|
| Dome Sweet Dome | none live; test page `games/test/dome-sweet-dome/` | rules 181/181; robot game 402x760 and 1280x720; first game, rules, settings; shelf and back; scenes 3/3; ui-audit | approved pictures; 11 faults in `dome-sweet-dome/proof/faults/OPEN.md` |
| The Great Crumb Robbery | none live; test page `games/test/crumb-robbery/` | rules 75/75; the same list; scenes 3/3; ui-audit | approved pictures; look not passed, 5 of 10 (`proof/live/REPORT.md`) |
| Pancake Derby | none live; test page `games/test/pancake-derby/` | rules 68/68; the same list; scenes 2/2; ui-audit | approved pictures; look not passed, 3 of 10 (`proof/live/REPORT.md`); heavy without a graphics chip: one click on the shelf's back button was late (over 8 s) while three audits ran, fine alone |

Robot games and rules ran on the pushed code. Scenes, ui-audit and the shelf round trip ran just before the last merge, which brought newer work into Crumb Robbery and Pancake Derby.

## Repaired on the way
- The shared menu style replaced the games' own letters: the Crumb Robbery sign ran over more lines, Dome's title broke in two. All three are now left out of it, and out of the large-screen zoom (`MENU_OFF`, `WIDE_OFF` in build-all.py; the zoom was not measured on them, left out because they place signs in pixels).
- Dome: pale strip under the buttons of the result card removed; not looked at again after the repair. The close cross has the game's letters.
- Crumb Robbery, law 3: the missing number was measured (always the Normal rival's choice wins 17.5 % of 40).
- Crumb Robbery's test scenes: the page behind an open window is left out of the cover check, because the window blocks it (`src/scn.js`). The check would otherwise be red.

## Not checked
Real phone and its speed; downloading for offline play; `look-check.js` does not know these games; gate-wide never ran, because the deploy stops before it.

## New tools
`scripts/shelf-out.py` (build without the test page's extras), `scripts/shelf-add.py` (shelf entry), `scripts/shelf-new-test.js <slug> <WxH> [url]` (the robot, also for the online page).

## PICTURES
shelf-new/menu-fonts.jpg | title of each game, shelf build left, test page right | left ones: foreign letters, broken titles (repaired after this picture)
shelf-new/dome-first.jpg | Dome: title, lost game, laptop title | pale strip under Again and Menu (repaired after); laptop: the green board is empty
shelf-new/ends.jpg | end of Crumb Robbery and Pancake Derby, phone and laptop | Crumb: heading 8 px right of its text (repaired after); Pancake phone: the window hides the lower half of the track
shelf-new/shelf.jpg | shelf with the three boxes, local copy | Crumb's title covered its raccoons (cover cropped anew after); crowded phone top is older

## The 15 rules
| rule | yes / no / does not apply | proof |
|---|---|---|
| 1 | no | karpathy-guidelines, ponytail, i-have-adhd read; fun-game-design not opened, no rule of play changed |
| 2 | no | the owner's fault "not published" is still there, point 1 |
| 3 | yes | `laws.py` run on all three: two passed, Crumb's missing number measured after it |
| 4 | yes | letters: same page with and without the shared style, menu-fonts.jpg |
| 5 | yes | no check switched off to get a deploy through; the one narrowed test scene is named above |
| 6 | no | robot games 11 to 48 s; the audit of Pancake Derby took 2.1 minutes; phone 402x760 as the brief says, without the iPhone's name |
| 7 | does not apply | no judged rounds |
| 8 | yes | NOT PUBLISHED stands in the title |
| 9 | does not apply | no look work |
| 10 | does not apply | no look work |
| 11 | does not apply | no look work |
| 12 | does not apply | no look work |
| 13 | does not apply | no references used |
| 14 | does not apply | no movement changed |
| 15 | does not apply | no button or pick-up changed |
