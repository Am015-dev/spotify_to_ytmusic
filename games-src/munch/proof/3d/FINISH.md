# Doorkick Dungeon: 3D is the normal look on phone and laptop (`DEFAULT_3D` in look3d.js)
- **Found card, phone:** lies whole below the open door and waits for my tap. Checked: all 376 door cards that are not monsters fit at 402x724.
- **Two monsters, laptop:** cards stand at the top, above the rivals' mats; the second penalty is readable. "2 lv" no longer covers a name.
- **Also:** the monster that caught me stays in the picture; "open door" is said over an open door; the figure itself, not only its name, takes a card in a laptop fight; the six painted entrance clips play in 3D too.
- **Rest:** 0 draw calls once 20 seconds have passed since the last touch (before: about 250 a second, always). Between 2 and 20 seconds torches and figures still move.
- **Ways out:** `look3d-ways.js doorkick-dungeon` 11 of 11. `look3d-test.js` passed. Laptop lessons pass in 3D.
- **Fails in flat and before this work too:** 402x874 lessons "gear" and "charity"; 18 phone and 13 laptop scenarios in flat, the same ones with the same words in the old build.
- **Fails only in 3D:** `dk-kick-order` waits for the flat look's door overlay, `dk-gear-up` (phone) for the flat hero picture. Neither exists in 3D.
- **Not done:** two monsters on the phone stay on today's cards; with three on the laptop the room is small. A real phone and a real graphics chip were not tried.
- No proof/newcomer/REPORT-2.md exists. Pictures: finish-phone-before-after.jpg (before, now, after the tap), finish-laptop-before-after.jpg.
