# Nine Sleepers: old faults (30 Dec)

## His sentences (22 Dec)
| Sentence | State | By which check |
|---|---|---|
| "sleepers cannot be tapped" | gone (live) | a real touch (phone) and click (2048x1146) on every Sleeper in the first game, `ed-first-2`, `ed-wake`, `ed-info`: sleeping 44x67 px (phone) and awake 32x48 px, 5 of 5 points free, each opens its sheet |
| "rules not the real game" | gone | `rules-test.js --rules` OK, 238 checks; `COVERAGE.md` base box and stage A: 11 of 11 rules, 56 of 56 pieces. Checked against REAL-GAME-SPEC.md through that test, not against a book; win-rate sweeps not run (rules unchanged) |
| 1.6 "not readable" (his words on another game) | repaired here, not yet online | labels Favor, River, Used, Crown, My plan were 4.4:1 to 4.5 needed; check "small labels at 4.5:1 or more" in `ed-board`: red on the live page, green on the new build, both sizes |

Repair: `src/style.css`, two values. Needs a publish. Nothing covered, doubled or cut seen on the table; text on painted backgrounds (stone letters) was looked at, not measured.

Scenes, phone and phone-s: 80 passed. The 6 `visual.spec.js` picture tests did not run: no baseline pictures in this container. Table and turn unchanged, so `measure-laws.js` not run. Shared files: nothing needed.

## Rules of the playbook
| rule | answer | proof |
|---|---|---|
| 1 skills | yes | karpathy-guidelines, ponytail, fun-game-design loaded; i-have-adhd read |
| 2 his words first | yes | both sentences checked on the live page before any change |
| 3 four laws | yes | no change to play; 80 scenes pass |
| 4 measure, change, measure | yes | 4.4:1 before, at least 4.5:1 after, same check |
| 5 no trick | yes | the label's own opacity and colour changed |
| 6 machine speed | yes | scenes only, no game played on the page |
| 7 loops | does not apply | one round |
| 8 faults first | yes | this report |
| 9 3D method | does not apply | no 3D work |
| 10 3D order | does not apply | no 3D work |
| 11 twelve passes | does not apply | no 3D work |
| 12 no flat colour | does not apply | no 3D work |
| 13 references | does not apply | no 3D work |
| 14 weight | does not apply | nothing moves differently |
| 15 buttons answer | does not apply | no button changed |

## PICTURES
(live page, taken in the worker's scratch folder, not committed)
- title-phone.png | title, phone | nothing wrong seen
- first-phone.png | first screen after Play, phone | River, Used, Crown labels faint (measured 4.4:1)
- first-wide.png | first screen, 2048x1146 | large empty bands left and below the table; not part of his sentences
- ed-first-2-phone.png | first Sleeper awake, stage card | awake Sleeper small (32x48 px) but opens on touch
- ed-info-phone.png | my turn, a curse on, Gem possible | Favor, My plan faint (measured 4.4:1)
