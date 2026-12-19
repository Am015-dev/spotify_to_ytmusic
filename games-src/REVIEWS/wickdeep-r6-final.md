# wickdeep r6 final (fix of the 6.1 first-pass review)
- Fixed: top bar now above title/intro overlays (Table/Log/Rules/Menu tappable at 390 and 1366); PC two-row hand grows to its text (tray ends y=754 of 768, no card content cut); keyword bubbles keep off hand cards, Go row, zoom +/- and goal chip (phone-check "covered" rows gone, wd-tip passes at all sizes).
- Also: drawer/chip text at the 13px phone / 16px desktop floors; monster-turn card and modifier waits shortened (850->520, 900/700->600/450 ms).
- Remaining: board <55% of phone height, bubble text >8 words, 844x390 hand cards off-screen, Silkscreen title font in menu scn, wd-picked clipped initiative chip, wd-zoom at 1366, wd-camp hero off-screen (all present before this change).
- Evidence: scn-run 78 runs, failures 11 -> 8 (strict subset of baseline); phone-check covered-rows 0; 0 page errors; 3 images read.
- Not done: decisions/challenge/motion deeper design (guide picks for the player, no difficulty choice) needs a separate task.
