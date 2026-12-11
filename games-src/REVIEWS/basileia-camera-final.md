# Basileia camera worker: final (11 Dec)
- Fixed: gates (b)/(c) closed (a probe bug and a stale anchor); turn mat in the top bar (6 step icons, current on a disc, next outlined, tap = rule page); lit places/relic slide into view; relic no longer pushed off its region; repeat rival battle rounds = 1 quick shot; a tumbling die is lit only once it lands; "You lose none".
- Evidence: camera-check 20+4 PASS (a)-(f) (Chromium); diet-audit 24/24, onegame-test ALL PASS; WebKit cam-probe c01-c05 x 3 seeds: (a)-(d) 0 failures; tapped WebKit c01/c02 seed 7 clean.
- Remaining: finish condition NOT met. In WebKit, lit regions at the board edge/foot can stay outside the view (tapped c03 seed 7: 5 dead taps); suspect WebKit SVG rects or the tray band, see CAMERA-CHECK.md round 3.
- Remaining: WebKit page ~1.2 GB, 3 crashes in ~20 long runs; c04/c05 and seeds 21/33 tapped runs not done (container killed twice out of memory).
- Tools: cam-probe WK=1 (iPhone WebKit), webkit-play SEED/SHOTMS, dead-tap diag, stops after 5 dead taps in a row.
