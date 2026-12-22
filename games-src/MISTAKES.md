# MISTAKES.md: every mistake found so far (read before you start, check before you push)
> **PLAYBOOK-MISTAKES.md (22 Dec) wins where this file differs: sizes, text, pacing, tutorials, worker count, looking at pictures.**

Found on Sands of Qamar, Wickdeep, Onyx and others. Each line = a defect an owner or reviewer actually hit. Do not repeat them.
Gate: before deploy make phone 402x724 + PC 2048x1085 contact sheets (scripts/contact-sheet.js), LOOK at them, tick this list.

## Layout / looks (owner: "looks like a sloppy design, not a game")
1. Overlaps: legend over tiles/meeples, toasts over tabs, rings between buttons, hand cards running under the dock.
2. Clipped content: card bottom lines under the dock, map frame cut at top/bottom, party strip cut, title letter hidden by an icon ("QAMA").
3. Huge empty areas on PC: small board floating in black, narrow centre column, tiny image in a black slide. PC must fill the screen (board big in the middle, side panels, readable bottom hand).
4. Text below 14px phone / 16px PC (ability lines, labels, HUD, "Locked" tags). No ellipsis on names or rules text: wrap or shrink.
5. Art crops to a detail (a hand, a blade) instead of a scene; blank empty card frames where art failed to render; same picture on every story slide.
6. Placeholder look: grey boxes, numbered grid map instead of a real map, only background art swapped while cards keep old art.
7. Emoji in UI; low-contrast icons; X buttons under 44px; no tap-outside close.
8. Main screen cluttered: everything open at once. Required: board + slim icon bar + ONE prompt + bottom dock; all else in windows.

## Playability / clarity (owner: "users click all over the place, don't understand anything")
9. No single next action: the whole board greys out and the tile being resolved is not ringed; the hint covers the thing to tap.
10. Hints that show wrong paths or distort the board. Hints must come from the rules module (same code the game uses), tested.
11. First screen already mid-game (129 stars vs 58): start at zero or explain "story so far".
12. Jargon never taught (Stuck, Light, Shield, lost/played): tooltip on first use + glossary.
13. Tutorial ring anchored to the wrong spot; three overlapping ways in from the title (Play / Learn / Lessons): ONE Start button.
14. Silent state changes: unpicking a card gives no feedback; toasts cover controls.
15. Board shrinks to 25% of screen while choosing; goal hex not lit.

## Content / rules (owner: "boring, missing rules, missing components, story wrong")
16. Rules module not the full game: missing components (elements, loot, traps, doors, conditions, items, enhancements, quests), too few opponents/monster types, no variety.
17. Story generic or wrong: no villain, no recurring cast, no choices that matter, scenarios with identical goals.
18. Too short: a campaign/journey must last 40+ hours of play (estimate with the sim, show the number); progressive unlock of features, not everything open at once.
19. Balance: bot wins 0% on some scenarios and 100% on others. Target 35-85%.
20. No game feel: no animation, no sound, no feedback on hit/score/win. Add sfx (synthesized, mute toggle) and visible motion (0.4-0.8 s per piece); skip fx under the fake clock.

## Process (cost + lost work)
21. Worker blocked at git commit/push prompt -> all work lost. Run workers with permission_mode auto, commit early, push each milestone to `HEAD:alex/brave-carson-rbpmlk`.
22. Stale "work" branch hook misled workers into not pushing. Always push explicitly.
23. Service worker cached old HTML so fixes looked absent: HTML is network-first now; verify live md5 == repo.
24. Claiming done from a self-report. Done = contact sheets read by the orchestrator + audit + bot/monkey run (scripts/monkey.js needs executablePath /opt/pw-browsers/chromium here).
25. Screenshots dumped into the repo (121 MB). Commit only the report and the sheets, never per-step PNGs.
26. Over-polling, sweeping 29 games, spawning more workers than the fix list needs. One worker per deliverable, fully briefed.
27. Never name the original game, publisher or designer anywhere.

## Found by audit
28. Hollow scenario: a ?scn= id renders the same frame as the plain board (its drawer/window never opens), so the sheet looks fine and tests nothing. Each scn cell must differ visibly from the board cell.
29. Self-contradicting fixtures: a faked state shows "You win, 10 crowns" with "You 0 - Rival 0". Fixture state must be legal and consistent.
30. First-frame render gaps on PC: map regions, player board or title background not drawn in the first frame (blank sea, missing wall, black screen behind the title).
31. Stale status docs: REPORT/RULES-GAP claim "no story" or "missing" for features that ship (or the reverse). Update them in the same commit as the feature.
32. Hours claimed from a scenario count: a campaign needs a sim or timed number (stages x measured minutes x retries), not "25 scenarios".
