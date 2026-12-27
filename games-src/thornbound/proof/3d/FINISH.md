# Thornbound: 3D is the normal look on the laptop (`DEFAULT_3D = 'laptop'` in `game/src/look3d.js`); the phone keeps today's table
- **Fix first 1:** "Claim a place" and the Herald step: places you cannot choose go dark and lose their glow; the two you can take stay lit (`finish-laptop.jpg`, before left, after right).
- **Fix first 2:** face-down cards are lighter in their house's colour. Beaten cards stay bright, their number is readable, and they lean only a little.
- **Fix first 3:** an empty card spot shows its owner's sign in today's dashed frame again.
- **Drawing load:** a redraw of the table that moves nothing draws 3 pictures; the old code kept drawing for 0.9 s (a busy test machine managed 6 in that time). Shadows are made again only when something moves; at most 1.5 times the screen's points instead of 2.
- **At rest: 0 draws** in bid, Herald, Clash and claim steps (counted for 2 s, 3.5 s after the last change). A change of season moves for about 4 s.
- **Ways out:** `node scripts/look3d-ways.js thornbound`: all 12 cases pass, among them the phone (3D file never asked for) and a slow machine (goes flat, same game goes on).
- **Tests:** scenarios flat (phone, pc) and in 3D (pc): the only failures are ones the code before this change has too (menu, tb-boxes, tb-pc-hand, tb-board, tb-rivals, tb-art). In 3D a real click on a dark place does nothing, on a lit place it claims.
- **Not done:** no real graphics chip or weak laptop tried, no whole game played again. `proof/newcomer/REPORT-2.md` arrived while this was being made: its 8 faults are still open.
