# Wickdeep gate fix (11 Dec 2026)
1. Cause: the round-4 phone camera framed only the figures, so a lit move/target hex beside them could sit past the screen edge and not be tappable (wd-move: glow at x 335-426 on a 390 wide screen). Fix: ui11.js figKeys() now adds the lit hexes, so they are framed with the figures.
2. Evidence: build-all --quick wickdeep: scenarios 27/27 (was 26/27). Real taps, scenario 1 won: WebKit iPhone 15 portrait (0 dead, 0 stuck, 0 errors; 2 "Go not visible" notes, 1 figure-under-hand frame, as the known round-4 leftover), landscape lesson 101 (all 0), Chromium 1912x936 touch (all 0). Phone contact sheet read: no clipped or tiny flags that matter.
3. Not deployed; nothing else changed. Not run here: a full look-check (--no-look used), 1366/1024 PC sheets.
