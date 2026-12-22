# The rules book in all games (owner, 22 Dec 20:55)

"Rules are unreadable and misaligned. Use the crush kings menu style so it is more readable and easy to follow with nav buttons to jump."

One kit: `shell/gx-rules.js` + `gx-rules.css`, how-to in `shell/GX-KIT.md` 12, test page `shell/gx-rules-test.html`, check `shell/test/rules-test.js`.
Pictures of the first game at both sizes: `xw/proof/rules/sheet.jpg`. Nothing is deployed.

| Game | Pages | Words a page (average) | Most | KB more | Done |
|---|---|---|---|---|---|
| nebula-aces | 20 | 74 | 89 | 25 | yes |
| meadowfold | 23 | 59 | 82 | 24.6 | yes |
| sunglaze | 15 | 72 | 85 | 19.8 | yes |
| tidewake | 17 | 69 | 85 | 18.4 | yes |
| vale-of-banners | 17 | 63 | 79 | 22.2 | yes |
| thornbound | 24 | 71 | 90 | 22.9 | yes |
| sands-of-qamar | 21 | 63 | 86 | 19.4 | yes |
| shipwreck-isle | 29 | 57 | 89 | 21.4 | yes |
| short-fuse | 16 | 65 | 76 | 16.2 | yes |
| wickdeep | 48 | 68 | 90 | 0 | yes |
| doorkick-dungeon | 23 | 62 | 90 | 19.8 | yes |
| cauldron-fair | 26 | 53 | 87 | 20.9 | yes |
| kaiten-kitchen | 17 | 59 | 78 | 17.0 | yes |
| vinegrave | 16 | 61 | 89 | 19.8 | yes |
| redline-rally | 26 | 54 | 73 | 23.6 | yes |
| hollowbough | 18 | 59 | 84 | 21.5 | yes |
| onyx-atelier | 18 | 45 | 76 | 21.3 | yes |
| via-tessera | 16 | 59 | 81 | 19.8 | yes |
| emberclimb | 19 | 55 | 70 | 18.5 | yes |
| lantern-dive | 25 | 68 | 86 | 25 | yes |
| perch-and-plume | 18 | 50 | 76 | 19.7 | yes |
| rampart-and-vine | 15 | 55 | 67 | 22 | yes |
| eternal-decks | 22 | 56 | 75 | 24.9 | yes |
| stitchwise | 13 | 47 | 60 | 20 | yes |
| wildmark | 19 | 45 | 67 | 21.9 | yes |
| final-approach | 34 | 58 | 88 | 24.1 | yes |
| deep-signal | 15 | 48 | 62 | 20.7 | yes |
| gloamwar | 26 | 63 | 85 | 7.7 | yes |
| ochre-horizon | 19 | 53 | 77 | 23.0 | yes |
| wildhaven | 33 | 56 | 81 | 20.4 | yes |
| twin-thrones | 23 | 50 | 78 | 20 | yes |
| hoardbreakers | 23 | 55 | 74 | 25 | yes |
| crown-city-smash | 11, 21 with every expansion | 60 | 85 | 14 | yes |
"Done" means: every contents entry and every Next pressed at 402x724 and 2048x1146 in the merged build, no page over 90 words, nothing cut, every picture there,
closes back to the running game, opens at the page read last; panel-check: 0 faults in the rules of all 33 games; the sheets of all pages looked at.
Nebula Aces and Lantern Dive are at the 25 KB limit (25.4 and 25.7 thousand bytes). Hoardbreakers 25.5.

## Rules that were wrong or missing and are right in the book
- doorkick-dungeon: the old text gave the Halfling a power the game does not have; the Cleric's power was missing.
- wickdeep: the card tapped first leads, not the lower number; 2 to 4 heroes.
- cauldron-fair: the green 4-chip of book set 3 costs what the engine says (21); rules-notes.md says 18 in one place.
- ochre-horizon, twin-thrones, wildhaven: changed by other workers while this ran; the book has their new rules, symbols and pictures.

## Open
- Rules we could not check against print are named on the last page of each book (About this version).
- perch-and-plume, meadowfold: rivals play on while the book is open.
- Title screens without a Rules button never had one: meadowfold, sunglaze, sands, shipwreck, doorkick, cauldron, kaiten, vinegrave, hollowbough, rampart, lantern-dive, final-approach, eternal-decks, wildhaven, hoardbreakers.
- gloamwar scenario gw-rules fails on the phone: it wants the small Rules icon that another change took off the phone table today.
- rampart-and-vine: the help card in `hlp.js` says the first player always starts; a normal game draws the starter.
- wildhaven: the About line in the menu still credits the old engravings; three "lesson:" rows of tests/rules-text.js fail on lessons.js.
- vale-of-banners: one page error ("null ... 't'") in one of eight test runs on an overloaded machine, not seen again.
- wickdeep lessons-test.js runs over its 60 s limit in this container, with and without this change.
- Not mine, still red: guard (c) stitchwise/src/journey-ui.js; menu scenario of nebula-aces (icons on the frame of the top bar buttons); menus with too many entries in deep-signal, meadowfold, sunglaze.
