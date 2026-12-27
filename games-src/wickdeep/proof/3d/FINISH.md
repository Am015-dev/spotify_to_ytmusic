# Wickdeep: 3D is the normal look on phone and laptop (`DEFAULT_3D = true` in `src/stage3d.js`)
- **At rest: 0 draws** (counted for 2 s, 3.5 s after the last change, rounds 1 and 3, both sizes; before 133 to 225). Flames live for 20 s after a touch, then 0.
- **Heads behind the turn faces (phone): repaired.** The camera keeps room for a standing figure, not only for its hex: head at 75 px, faces end at 54 (before 36 to 58), hero pushed to the upper edge four times.
- **Barrel over the minus button: repaired,** the zoom buttons are solid in 3D (`finish-phone.jpg`: before, after, before, after; `finish-laptop.jpg`: before above).
- **Also:** one more picture is drawn after every movement, so nobody freezes in mid-step on a slow machine.
- **Not repaired:** foes at the lower edge can stand under Hint and Undo (both looks); road map and town are not 3D. `proof/newcomer/REPORT-2.md` belongs to another worker.
- **Ways out:** `node scripts/look3d-ways.js wickdeep`: all 10 cases pass (this game's journey is not the shared one, so that case is skipped).
- **Tests:** `dungeon3d.test.js` and `guard.py` ok. Scenarios in 3D (board, boxes, zoom, move, attack; phone and pc): 9 of 10. `wd-zoom` on the pc fails flat too (a hero's words cover +), and so does `menu` (fonts).
- **Not tested:** a real phone or graphics chip, a whole game by touches.
