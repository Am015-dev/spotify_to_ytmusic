# Box E (Fernhorn), step 1: data and rules, no pictures (28 Dec)
Counts = box list: 5 heroes, 54 powers, 46 monster cards, 8 villains, 42 encounters, 17 trap cards, 10 spells, 45 tiles (50 pieces), 13 adventures. Treasures 37 of 46, advance tokens 3 of 20.
Unread and out of play: treasures 121 to 126, 140, 141, 213; 17 token prices. No adventure needs them, so none is off.
Shared with box F, one rule in one place: spells (8 of 10 cards), trap cards, chests, ambush spaces, tokens, eyes, campaign book-keeping (`E.Z.story`).
`node fern-test.js`: 154 of 154 (numbers against content/box-e.json, one position for each rule and card). Box F 165, D 164, C 127 and `t.sh` pass.
Old boxes: 166 whole computer games, every event hashed before and after: identical.
Campaign, 48 stories, 3 companions, up to 6 tries (`sim-fern.js`), won / tries: 1 65 %, 2 70 %, 3 54 %, 4 76 %, 5 77 %, 6 22 %, 7 67 %, 8 67 %, 9 76 %, 10 61 %, 11 87 %, 12 76 %, 13 15 %. 55 to 210 tries each, no error, no endless game.
Alone, level 1, no things, 48 games each: 34, 28, 19, 33, 28, 1, 5, 8, 6, 2, 11, 23, 0 won, no error.
Hardly ever won: 13, and alone also 6 and 10. Why: the Pale Lady and the Locksmith cast in every hero's turn, 1 to 5 damage, often at all; the Door Guard has up to three claws and a tear that repeats.
Checked for rule faults: one game each of 6 and 13 followed move by move against the printed lines, none found. Adventure 12 was never won until the companions learned to run from the Judge.
Build `build-all.py hoardbreakers`: PASS, switch off, nothing published. With `--full` the phone check fails; it fails on the live page too (Berta off-screen, a long card text).
