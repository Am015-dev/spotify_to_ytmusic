# Meadowfold round 3 final
- Fixed: hex taps did nothing on iPhone Safari (no click on plain SVG shapes) so a real game could not be played; top row is now 4 icons (hint, rules, menu, lessons) with the 3 panel buttons in a column beside the valley; clipped "Lessons" label is an icon.
- Fixed: landscape phone had no board (cards and tray ate the height), now a two-column layout; rival-view banner no longer overlaps pills or board; text >=16px at >=1024 wide, disabled "End turn" and "All placed." contrast; bigger cards on tall PC.
- Evidence: full games title to result with real taps on WebKit iPhone 15 (portrait, rotated to landscape mid-game) and Chromium 1912x936 resized to 1280x720; contact-sheet flags 0 on pc, 1280x720, phone; rules-test 82/82, lessons-test PASS at 402x874 and 1366x768.
- Remaining: at 1280x720 the card strip scrolls under the tray (thin scrollbar shown); the floating lesson window covers the top bar and cards during lessons (shared shell); tut-v3.js is obsolete (needs tutor.js, not built).
- Not done: no deploy, no --approve-visual; the 5 pc/phone sizes of the menu scenario were not re-run (game has no scenarios.json entry).
