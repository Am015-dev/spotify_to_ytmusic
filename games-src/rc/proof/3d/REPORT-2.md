# Shipwreck Isle in 3D: repairs after the critic

Pictures: new 3D, old 3D, flat look, at the same moment (r2-phone-beach, r2-phone-day, r2-laptop-day), film r2-phone.mp4 (one day and its night).

| Critic's point | Now |
|---|---|
| 1. Pawns behind "Search the beach" | Fixed. The pawns are drawn once more on a sheet over all signs, so no button can cover one. The sign with a pawn has its words on top and the pawn below them |
| 2. "5 in 6" over the hat of an explorer | Fixed. The odds stand at the upper edge of the land, the pawn free in the middle |
| 3. A pawn on the border | Fixed. Every pawn stands inside its own land; with one sign, sign and pawn stand side by side |
| 4. No visible borders | Fixed. A thin cream line around every land at all times, dimmer in the evening and at night |
| 5. Phone: beach button half on the jungle | Fixed. Wood and fish above each other, the beach beside them, inside the camp |
| Same in both: laptop island small, empty sea beside it | Better in 3D: the island is about a fifth larger; the flat look stays as it is |
| 3D missing: the island is gone while Camp is open (phone) | Not done: the camp page needs the whole screen for its cards, and the flat look does the same |

My own scores as a stranger, not independent (3D before by the critic, after by me): readable 5 > 8, beautiful 9 > 9, feels like a game 8 > 8, next step 7 > 8, fits the style 8 > 8. I would now pick 3D on both sizes.
Most seen: 22 draw calls, 108k triangles, plus the pawns once more while they move. Lazy file 0.72 MB. No hook line changed: the normal page differs only in version tags.
Tests: look3d-test.js all 20 good (same seeded game with and without, every button can be hit on both sizes, a day by real taps, lost picture and missing file fall back). guard.py ok.
Not good yet: for a moment after a find the explorer stands before the new land's two signs. Only the first adventure was looked at, not the other scenarios with their own maps. My test pictures use a stand-in font. Software drawing, no real phone: nothing said about speed.
