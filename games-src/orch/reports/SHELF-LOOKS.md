# SHELF-LOOKS: the new look into three live games, 29 Dec 2026. ONE OF THREE IS ONLINE
1. **Redline Rally and Rumpus Cup are NOT online.** The deploy gate compares title, menu and board with the pictures approved for today's look; a new look is red there by design (Redline 40 % of the title differs, already because of the calm phone screen; Rumpus 56 %). Everything else in the gate is green. Recording new pictures is an approval in the owner's name and pushes to `ui-baselines`; I may do neither, and did not go round it (same wall as SHELF-NEW).
2. **Clockwork Cadets is online** through the whole gate, 9 of 9. Weak point: the gate's machine has no graphics card, so it saw only the Drawn look. The new look was checked by my own runs below, in software drawing, never on a real phone.
3. **Decision needed: may the pictures of Redline Rally and Rumpus Cup be recorded?** After a yes: `games-src/scripts/publish-cloud.sh redline-rally rumpus-cup`, then the two credit lines below. I did not try that script.

| game | live | new look better? | still readable? | open |
|---|---|---|---|---|
| Clockwork Cadets | yes, New is the standard | yes: figures, heart, who is bitten | yes; "Whole yard" shows all | dark, beetles dark on dark; at the start 3 of 4 lit spaces in view, a sign points to the 4th; phone held sideways leaves about 50 px of yard (also in the old look); gate-wide warns: 4 contrast, 1 button at the side, not looked into |
| Redline Rally | no, source ready | yes: cars, road, a rival's move | yes, same signs and cards | approved pictures; look not passed (`redline-rally/proof/live/OPEN.md`); 4 MB more to load |
| Rumpus Cup | no, source ready | yes: raft, figures, half the text | rounds 1 and 2 yes, round 4 crowded | approved pictures; `rumpus-cup/proof/judge/OPEN.md`; 8.7 MB of pictures; the "hidden trophy" sign was half under a two-line message in one match picture, not repaired |

**Way back, Clockwork Cadets:** `git revert a599cf72` (the page before: b4c61348).

## What a player gets
- Settings > Look: New | Classic (Cadets and Rumpus also Drawn, as before). New is the standard.
- Classic comes by itself. Redline: no graphics card, file missing, too slow, card lost. Cadets: file missing, too slow, card lost. Rumpus: picture missing.
- Cadets without a graphics card: the Drawn yard, as before, because Classic cannot run there either.
- Saves stay. Who had chosen Drawn or Day keeps it. A saved "3D" in Cadets was the old standard and now means New.
- Rumpus opens the page again when New is switched on or off; the cup goes on with the same cards.

## Repaired on the way
- Redline: when the new look was too slow, the flat table came for a week instead of Classic; Settings still said Night after a lost card; the 4 MB of scans could use up the 6 seconds after which 3D is given up.
- Redline: three scene checks were red before my work: two still expected Ready before cards lie, one was missing padding in the race window (repaired).
- Rumpus: "Rival: no card seen yet" stood as a narrow column over the cards; a 12 px number; a number cut by the left edge; one scene expected a pile to turn although the match plays itself.

## Tests on the code
| | Cadets | Redline | Rumpus |
|---|---|---|---|
| rules | 160 ok, words 0 bad | 17 rulebook cases, 240 games, 60 golden races | 138 ok, 1039 match tales |
| whole game, new look, 402x760 and 1280x720 | first game to the win, 198 taps each (not drawn) | a race to the finish on both | a cup on both, first game on the phone |
| both looks, missing files, rules, settings, shelf link | green | green | green |
| old look | spaces-test | table-test, four sizes (flat) | a cup in Drawn |
| scenes without the pictures | green | 11 of 11 | 7 of 7 |

Not run: a whole game in the 3D Classic looks tonight (opened only); download for offline play (Cadets has no offline list, as before); speed on a real phone. Later merges from other workers were followed by a new cup in Rumpus; Redline was not run again after the last merge.

## Credit lines to add to `games/credits.html` when Redline goes live
- Rocketbox avatar library (c) 2020 Microsoft | people at the rail (Redline Rally) | MIT, notice `redline-rally/models/LICENSE-people-library.txt` (the build puts it there)
- Poly Haven scans | trees, grass, road, sheet metal, clouds (Redline Rally); worn tin (Clockwork Cadets, already online) | CC0, no credit needed

## PICTURES
shelf-looks/redline.jpg | Redline, today above, new below: gear, cards, start, a rival's move, passing | a rival's move (4th below): my own car fills the bottom, the rival only in the small window
shelf-looks/cadets.jpg | Cadets, today above, new below: start, a slot to choose, won | start: top rows of beetles hardly to be seen, one lit space half outside
shelf-looks/cadets-crowded.jpg | Cadets round 9: today, new near, new whole yard; start whole yard | "Close up" button lies over a lit start space
shelf-looks/rumpus.jpg | Rumpus: title, plan, pick, match, won | pick: a dark empty band between the figures and the buttons
shelf-looks/rumpus-round4.jpg | Rumpus round 4 touched, throwing out, match (before the repair) | middle: the rival's line as a narrow column over the cards (repaired); right: trophy sign half covered (open)

## Playbook
| rule | yes / no / does not apply | proof |
|---|---|---|
| 1 | no | karpathy-guidelines, ponytail, i-have-adhd read; fun-game-design not opened, no rule of a game touched |
| 2 | does not apply | no owner picture for this job |
| 3 | no | laws.py green for Cadets in the deploy; not measured again for the other two |
| 4 | yes | both looks taken at the same seed and moment before a decision: shelf-looks/ |
| 5 | yes | fallbacks repaired at their cause: `redline-rally/src/table.js`, `clockwork-cadets/src/look3d.js` |
| 6 | no | most runs under a minute; the scene run took longer and was split; 402x760 as the brief says, without the iPhone's name in my own checks |
| 7 | yes | no fault met twice |
| 8 | yes | this report |
| 9 | does not apply | no new look made |
| 10 | does not apply | no new look made |
| 11 | does not apply | no new look made |
| 12 | does not apply | no new look made |
| 13 | does not apply | no new look made |
| 14 | does not apply | no movement touched |
| 15 | yes | the Look buttons change the look and stay chosen: both looks opened in all three |
