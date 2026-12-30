# Wildhaven: old faults

- "use the drawn animal style everywhere" (22 Dec): **repaired** in source, not yet published. Check: `node wildhaven/tests/fonts-check.js` (red on the live page, green on the new build).

## What was still there
- The live title and every heading were set in engraved capitals (Cinzel): the shared menu style, put in last by build-all, overrode the game's toy-book face. On 2048x1146 "WILDHAVEN" also stuck out of its sign on both sides.
- Cause repaired in `src/head.html`: the game sets `--gx-title` to Lilita One. Body text stays on the shared shelf face (Nunito is not an allowed shelf face and cut card names).
- Everything drawn (cards, table, journey map, 3D board, end screen, films' pictures) is already the toy-book style.
- Readability: colour contrast under 4.5:1: none found (axe, phone: title, table, end, journey map, tool box). The end screen is pale only while it fades in.

## Open, for the coordinator
- The two films in `games/wildhaven/media` were recorded from the old page: their title and card headings still show the engraved capitals. They need recording again after publishing (`games/` is not a worker's to write).
- Already failing on the live page, not touched: card picture numbers cut (`wh-jmap` both phones, `wh-board` on phone-s); "board is big" (`wh-board` phone-s). `wh-devreport` fails only on a local server (no report address).
- Scenarios, phone and phone-s: 62 pass, 4 fail (the above).
- `tests/toy-check.js` was not run: it asks for a browser this machine does not have. It reads the page without the shared menu style, so it cannot see this fault; `fonts-check.js` does.

## Playbook
| rule | yes / no / does not apply | proof |
|---|---|---|
| 1 skills read | yes | karpathy-guidelines, ponytail, fun-game-design |
| 2 his words repaired first, same place | yes | title-phone-before-after.jpg |
| 3 four laws | does not apply | headline face only; table and turn unchanged |
| 4 measure, change, measure | yes | fonts-check.js red on live, green after |
| 5 no trick | yes | the game sets the variable the shared style reads |
| 6 tests by code, once | yes | fonts-check, scenarios phone and phone-s |
| 7 loop rule | does not apply | one round |
| 8 faults first | yes | this file |
| 9 3D method | does not apply | 3D not changed |
| 10 camera, size, light order | does not apply | 3D not changed |
| 11 twelve passes | does not apply | 3D not changed |
| 12 no flat colour in 3D | does not apply | 3D not changed |
| 13 references | does not apply | 3D not changed |
| 14 weight of movement | does not apply | nothing moving changed |
| 15 buttons answer | does not apply | no button changed |

## PICTURES
title-pc-before-after.jpg | title, laptop, live then new | left: engraved capitals wider than the sign; right: none
title-phone-before-after.jpg | title, phone, live then new | left: engraved capitals; right: none
table-phone.jpg | table with hand, live | style toy-book; heading face only
journey-map-pc.jpg | journey map, live | heading in engraved capitals (repaired by the same line)
result-phone.jpg | end screen, live, after fade | heading in engraved capitals (repaired by the same line)
animal-3d-pc.jpg | placing an animal, 3D asked | nothing wrong with the style
film1.jpg | frames of film 1, live | old title in engraved capitals
film2.jpg | frames of film 2, live | pictures toy-book; small frames, headings not readable at this size
