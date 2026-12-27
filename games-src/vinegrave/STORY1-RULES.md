# The lost scholar (box x1): what is built

Four chapters for one player against a rival crew, with the pieces of the base box only. Read from the public rule sheet (13 pages, 23 Dec 2026): set-up, special rules, goals, tasks and presents of every chapter are the published ones, in our own words. Names and texts are ours; the 47 **story cards do what the printed ones do** (content/x1.json, checked by content-test.js).
Engine: `src/scholar.js` (chapters 11 to 14 of V.SAGA, beside the second story in `src/tale.js`); screens: `src/boxes-scholar.js`; tests: `scholar-test.js` (73 rules, `--md` prints them, `--play 20 0 normal` plays whole games) and `scholar-ui.js` (the book by taps).
Start: Rivals and island > Alone > The lost scholar. Own switch right there, on by default; off, no word of it is left. It runs in no other game.

## For every chapter
Normal solo rules, 5 rounds, the crew starts each. Strength 0 to 10 (bold tiles, then purple ones) for the whole story: 1 compass and 4, 3, 3, 2, 2, 2, 1, 1, 1, 1, 1 coins. Or strength 10 with a purse of 15 coins to spread over the chapters.
Every goal reached after round 5 = won, also with fewer points. Else play it again. Score = my points and tasks minus the crew's.

## Chapters (goal; what is new)
1. Near shore. Stand beside the heron on step 6 and beat it for 3 tablets. A find opens a step of the climb; pick 1 of 2 places; no deep ruins, no idols; the plane at the wreck for 5 coins.
2. Far shore. Step 4, the temple before the crew, its last 11 tile, 2 idols. Items on the ruins; deep ruins open at step 4; a beaten guardian pays a step.
3. Near shore. Three tunnels with 1, 2 and 3 guardians, and an 11 tile. One more helper; tunnel guardians bring no points.
4. Far shore. Step 4, the temple, three artifacts under small tiles. Water to steps 1, 2, 5, 7; camps go; the wreck; the notebook may enter the temple; pick 1 of 2 places.
Presents between them, and one of four endings (below 0, to 20, to 40, more).

## Read this way
- Chapter 1: the heron is beaten with the magnifier beside it, not with the notebook: the sheet lets you do it "once you have reached" its place and speaks of the magnifier there.
- Chapter 3 names six tools for the first present. Five fit our cards by what they are (rope, axe, flask, torch, climbing hook); the sixth is our Pocket Sling. That one match is our reading.
- A chapter 1 card may be declined ("Neither"), as any gift in this game. Cards of chapters 2 to 4 give the reward, the swap or (chapter 3) the printed effect.
- A borrowed explorer is the last one placed, and goes back once it has used its place.
- When the crew must place an explorer and cannot, it scores 1 in chapter 4 (dig and discover tiles).
