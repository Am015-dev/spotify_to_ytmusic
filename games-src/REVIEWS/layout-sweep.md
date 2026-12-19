# Layout sweep (contact-sheet.js layout flags, 19 Dec 2026)
Method: build-all.py --no-check, contact-sheet.js phone + pc on 31 games. Counts = phone + pc, per type (o = overlap, sb = smallboard, cov = covered, cut). Ranked worst first. Mainhattan Overdrive and Ticket to Ride are not in build-all.

1. thornbound: o 129 (64 phone, 65 pc), sb 0, cov 0, cut 0 (also clipped 19, tiny 7)
2. onyx-atelier: o 46, sb 0, cov 44, cut 0
3. via-tessera: o 43, sb 0, cov 20, cut 0
4. doorkick-dungeon: o 31, sb 0, cov 30, cut 0
5. sands-of-qamar: o 18, sb 0, cov 38, cut 0
6. deep-signal: o 52 (50 phone), sb 0, cov 0, cut 0
7. vale-of-banners: o 42, sb 0, cov 0, cut 0
8. hollowbough: o 15, sb 0, cov 19, cut 0 (also clipped/offscreen 122 on phone)
9. sunglaze: o 27, sb 1, cov 0, cut 0 (tiny 17 on pc)
10. rampart-and-vine: o 21, sb 1, cov 0, cut 0
11. perch-and-plume: o 19, sb 0, cov 0, cut 0 (clipped/offscreen 172, tiny 5)
12. wildmark: o 14, sb 5, cov 0, cut 0
13. redline-rally: o 18, sb 0, cov 0, cut 0
14. wickdeep: o 18, sb 0, cov 0, cut 0
15. short-fuse: o 13, sb 0, cov 4, cut 0
16. vinegrave: o 15, sb 0, cov 0, cut 0
17. kaiten-kitchen: o 14, sb 0, cov 0, cut 0
18. lantern-dive: o 13, sb 0, cov 0, cut 0
19. final-approach: o 13, sb 0, cov 0, cut 0
20. twin-thrones: o 12, sb 0, cov 0, cut 0
21. stitchwise: o 4, sb 0, cov 6, cut 0 (clipped 2)
22. cauldron-fair: o 10, sb 0, cov 0, cut 0
23. nebula-aces: o 8, sb 0, cov 0, cut 0
24. gloamwar: o 6, sb 0, cov 0, cut 0 (tiny 75 on pc)
25. crown-city-smash: o 4, sb 0, cov 0, cut 0
26. emberclimb: o 3, sb 0, cov 0, cut 0
27. tidewake: o 3, sb 0, cov 0, cut 0
28. shipwreck-isle: o 2, sb 0, cov 0, cut 0
29. wildhaven: pc o 2, sb 0, cov 0, cut 0; PHONE NOT MEASURED, contact-sheet.js crashes twice (null.closest in the page.evaluate audit, line 26 of the audit script)
30. meadowfold: o 1, sb 0, cov 0, cut 0
31. eternal-decks: all 0

Defect types (from flag lines, partly sampled: deep-signal, doorkick-dungeon; the others are counts only):
- overlap is ~79% of all layout flags (about 640 of 810) and is mostly a row of cards/tiles/chips overlapping by a fixed amount (deep-signal: "Coral 1"~"Kelp 8" 62x38px on every cell), which points at the shared hand/tile-row layout and its spacing; the second pattern is hint or toast chips ("Got it") sitting on HUD buttons.
- covered (doorkick-dungeon, onyx-atelier, sands-of-qamar, via-tessera, hollowbough) is mostly game cards/buttons under the diary/log panel, a "Test line" debug strip, the "Close" button or a card overlay, which points at the shared log/diary/toast overlay layer and its z-index/safe area.
- smallboard (wildmark 5, sunglaze 1, rampart 1) and cut (0 everywhere) are rare; the shell's board sizing on phone is fine except in those 3 games.

Not done: any fix (report only). Tool bug for the owner of contact-sheet.js: wildhaven phone crash. Also games-src/node_modules/three was missing here and was copied in from npm (not committed) so 8 games would build.
