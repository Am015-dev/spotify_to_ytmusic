# Twin Thrones: fixes for REPORT-2 (no rule or balance change)
1. Laptop wonder panels: name on its own row, smaller picture, the box grows with its text.
2. War points change: the line says it ("War points: Rival now 2, was 0.").
3. Rival's turn: shorter pauses (not in the First game lessons) and a "Skip to my turn" button.
4. City window: raised wonders' names are dark on gold.
5. A column of 5+ cards: each value sits on the edge that stays visible (no single stack made).
6. Laptop message bar grows for two lines.
Checked: 402x724 and 1366x768 pictures; laptop-test, first-ui-test, newcomer-test pass. smoke.js and build
scenarios 9/12 (missing local snapshots) fail the same way without these changes.
