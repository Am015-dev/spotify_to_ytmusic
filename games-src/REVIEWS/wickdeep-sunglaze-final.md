Wickdeep: PC text floor 16px added for map node labels, town event, result sheet, monster side rows, round order (html.desk block at end of style.css; phone untouched, ui11.js untouched).
Wickdeep evidence: staged PC contact sheet tiny flags 259 -> 204 (rest is hand-card text, protected); phone sheet 0 tiny; wd-board and wd-move pass at 390x763, 375x553, 1366x768.
Sunglaze: fixed the 5 failures in the game, not the scenarios: board marker line cut to 6 words (ui9.js); short-screen (max-height 620px) compact rules for the journey end card (ui9.js) and the start card (extra.css).
Sunglaze scenarios (staged build, own checks, Playwright): 390x763 16 pass / 0 fail / 2 skip; 375x553 16 pass / 0 fail / 2 skip; 1366x768 17 pass / 0 fail / 1 skip.
Not deployed, no visual approval given; invariants not run (own checks only).
