# onyx-atelier: old faults, seen on the live page, 30 Dec

His sentence in styles/faults.json:
- "rival takes a favour and it is not shown" (22 Dec): **gone**. Live page, real speed, 402x874 (iPhone name, touch) and 2048x1146, state built directly:
  - my 3 alike: line "Rival gets a Favour / You took 3 alike", a scroll flies to his mat, his count 1 -> 2 (phone-2gets, pc-2gets);
  - his own jewel power: "Rival gets a Favour / From the jewel's power", count 0 -> 1 (phone-6power; pc by the line's log);
  - he spends one: "Rival spends a Favour on a Pearl", count 1 -> 0 (line's log).
  - New scene `oa-rival-gets-favour` in src/scn.js: green on 402x874, 375x667, 2048x1146; red when the rival is given nothing (run by injecting the block into the live page; no build, so scenarios.spec.js has not run it).

Also on the same style page (not in faults.json): "what is the point of continue button?": no Continue in the rival's turns watched here; the only Continue is "resume saved game" on the title.

Readability (1.6): contrast against the pixels behind, title, first screen, rival's gain, after his turn: no text under 4.5:1 and no light edge under letters.
- Result sheet: dark on light 13.6:1, nothing over it (by computed colours, no picture).
- Behind the lesson card and the result sheet the table is dimmed; its small numbers fall to about 2-3.8:1 there. The card and sheet themselves read clearly. Not repaired: it is a backdrop behind a window, not text he is asked to read. Coordinator decides.

Nothing in the game was repaired; nothing published. Seen, not his named faults, not touched:
- phone: market jewels show no jewel drawing (desktop does);
- phone: "Your turn: take up to 3 in a line, or buy" runs over two lines, though the scene oa-status-line asks for one (that scene not run here).

## Rules
| rule | yes / no / does not apply | proof |
|---|---|---|
| 1 skills first | yes | karpathy-guidelines, ponytail, fun-game-design loaded, i-have-adhd read |
| 2 his words first | yes | first line above |
| 3 four laws | does not apply | no change to the game; laws not measured again |
| 4 measure first | yes | counts and lines above; no change to re-measure |
| 5 no trick repair | does not apply | no repair |
| 6 machine speed, phone as his | yes | each script under 110 s, iPhone name and touch |
| 7 two rounds | does not apply | one look |
| 8 faults first | yes | this page |
| 9 3D method | does not apply | no 3D work |
| 10 look order | does not apply | no look work |
| 11 twelve passes | does not apply | no look work |
| 12 no flat surfaces | does not apply | no look work |
| 13 references | does not apply | no look work |
| 14 weight of movement | does not apply | no movement changed |
| 15 buttons answer | yes | Take: line, flying scroll, count changes |

## PICTURES
phone-1title.jpg | title, empty browser | nothing wrong for his complaint
phone-2gets.jpg | my 3 alike, rival gets a Favour | line and scroll seen; market jewels have no drawing
pc-2gets.jpg | same, desktop | Favour shown in the bar and on his mat
phone-4learn.jpg | big button: first lesson card | card covers market and tray behind a dim backdrop
pc-4learn.jpg | same, desktop | dim backdrop lowers contrast of the table behind
phone-5play.jpg | Play: first turn | market jewels have no drawing; top line wraps
phone-6power.jpg | rival's jewel power gives him a Favour | line says why; his count reads 0 while the scroll is still flying
