# [DOORKICK] ALWAYS CLEAR WHAT NEXT, AND THE EYE STAYS (the game as it is online)
Read first, nothing else big: games-src/PLAYBOOK.md, games-src/orch/WORKER-PLAYBOOK.md, games-src/styles/battle.md, playbook/laws.md, playbook/table.md, `REVIEWS/laws/doorkick-dungeon.md`, `munch/MODULES.md`. Skills boardgame-builder, karpathy-guidelines, ponytail, i-have-adhd. Model: SONNET (measured faults, described repair). Two rounds, stop at 250k tokens.
SPEED: `scripts/turbo.js`, no wait over 300 ms. TEST: prepared scenes `?scn=`, rules without a page, knowledge/testing.md; the game is never played through on the page except by the law tool, once at the start and once at the end.
Owner, 31 Dec: "let's improve the current ones", "Start with doorkick dungeon", "I told you autonomous". His law: "no eye flying, no gamer being lost on what to do next".
Measured (23 Dec, old: measure once first): laptop 4 far jumps, longest 923 px; phone 5 because the hand scrolls; a stranger right in 7 of 10 pictures.
Repair, each first a red scene:
- Line, lit card and button of one step lie together: on the laptop the hand and its buttons come to the line (or the line to them); on the phone the lit card is brought into view by the hand itself, no search by scrolling.
- While the rivals or the dice go on by themselves the line says so ("Just watch", as in Crumb Robbery's `say()`), and nothing looks touchable.
- A card picked up: one button is lit, the other steps are dim. A card that cannot be used now says when, in the same place.
- Touches that change nothing are gone or answer.
Repairs of faults need no switch. Rules, cards, pictures, computer players, lessons' text beyond these lines, and `munch/cab/` (another worker) are not yours; keep changes in the files that own the functions.
Done when: `node scripts/measure-laws.js doorkick-dungeon`: far 0 at both sizes, medians within the limit, 0 silent waits; one fresh stranger (helper, only the ten pictures) right in 10 of 10; scenes green at 390x763, 402x724, 375x553, 2048x1146; the game's rules tests once; red tests that were red before are named. `right`, `who` and `commit` written into `munch/laws.json`.
Report `munch/proof/clear/REPORT.md`: his sentence first, faults first, before and after numbers, 15 rules, `## PICTURES` (at most 8). No original names, model names or attribution. A refused action is never done another way.
Branch `job/doorkick-clear`, made from the newest alex/brave-carson-rbpmlk; push only there, after every step; never force, no GitHub pull request, nothing in games/ (give each build a folder of your own). Last message = merge request, at most 8 lines, faults first.
