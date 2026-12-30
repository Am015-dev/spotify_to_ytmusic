# Nebula Aces: old faults, 30 Dec

- "rules unreadable and misaligned": gone, by all 53 rule pages opened on phone 402x874 and laptop 2048x1146 (text 16 px or more, no sideways scroll, no cut text) and scripts/panel-check.js (rules: 0 faults).
- "the missions has the old zig zag": gone, by pictures: the act list with zig-zag dots is replaced by a drawn star map, 20 stops, Easy / Medium / Hard. Still his call: the road has a dotted centre line.
- Found under 1.6 (readable?): white labels on orange buttons ("Fly it" 3.3:1, "Start" 3.2:1): repaired (dark labels), 4.9:1 and 5.7:1 by pixels behind the text. Not online until the coordinator publishes.

Not passed / open:
- Scenes: 15 of 18 pass on phone and phone-s. The same 3 fail on the unchanged source: menu (title fonts Orbitron / Exo 2 are not shelf fonts; .gx-gear tap target in Rules), both sizes; nb-boxes on phone-s ("one card big outside the screen").
- sweep.js (in the game's test set) plays real battles on the page, against 6.17. It was started once by mistake, stopped at 590 s, no result. The coordinator should take it out of build-all's test list (shared script).
- xw/journey-test.js stops with "GXC is not defined" at every size (unchanged source): no journey result from it.
- panel-check, phone Settings: one line at 14 px ("New look: movement code after Cab ..."). Not one of his sentences, not changed.
- Contrast "bad" readings on the title (name in gold gradient, small lines on cream and yellow buttons, laptop sub-line) come from a script that cannot see gradient text or painted frames; computed colours there are dark on light or light on navy. Not proven by pixels.
- Live page = games/nebula-aces/index.html by md5 at the start; pictures taken from that file.

| rule | yes / no / does not apply | proof |
|---|---|---|
| 1 | yes | karpathy-guidelines, ponytail, fun-game-design loaded; i-have-adhd read |
| 2 | yes | style-gate.py nebula-aces: two sentences, both above |
| 3 | does not apply | no table or turn change, labels' colour only |
| 4 | yes | before 3.3 / 3.2, after 4.9 / 5.7, same script |
| 5 | yes | colour rule changed in xw/skin.css and xw/first.css |
| 6 | yes | scripted pages, rules-test PASS, scenes 1.2 min |
| 7 | does not apply | one round |
| 8 | yes | this report |
| 9 | does not apply | no 3D change |
| 10 | does not apply | no 3D change |
| 11 | does not apply | no 3D change |
| 12 | does not apply | no 3D change |
| 13 | does not apply | no 3D change |
| 14 | does not apply | nothing moving changed |
| 15 | does not apply | no button behaviour changed |

## PICTURES
title, phone | title as he sees it | nothing seen wrong
first game, phone | stage 1 card after the big button | white "Start" on orange, 3.2:1 (repaired)
story map, laptop | 20 stops | dotted road; no old act list
story map, phone | first stops | dotted road
missions, laptop | list | white "Fly it" on orange, 3.4:1 (repaired); grey "You fly for" lines small but plain
missions, phone | list | white "Fly it" (repaired)
rules, laptop | contents and page 1 | nothing seen wrong
rules, phone | page 1 | nothing seen wrong
