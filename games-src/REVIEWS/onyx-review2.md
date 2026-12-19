# Onyx Atelier: review 2 (2026-12-19T16:56Z UTC) - FAIL, overall 6.1 (bar 7 on every column)
Build `python3 build.py` md5 725acfa5 (after 0226d3d1/5084bf2f). Playwright Chromium 375x553, 390x844, 1366x768 + game-dev MCP (iphone15, pc):
full Learn flow with real taps, Rules/Menu/Log opened over the guide, AI bench. No page errors. Fixed since review 1: "Tap Take" now tappable at 375x553, guide buttons 44px, "Lesson N of 9" shown.

| Row | Score | Evidence |
|---|---|---|
| understand | 6 | Step 0 card (375x553: 359x297, 390x844: 360x395) hides most of the board it explains; PC guide sits top-left, far from the gem board it talks about (UI-BAR 10). |
| decisions | 7 | Take line / buy / keep / Favour / Refill are real choices; hint names one. |
| challenge | 7 | bench: normal beats easy 14/20, hard beats normal 14/20, 58-60 turns, no stalls. |
| rules | 7 | 9 lessons + screen map + rules sheet cover every rule. |
| stability | 4 | (a) 390x844 lesson 7 "Powers": guide (y312-563) covers the ringed Diamond cell (y281-354); tap times out and "Skip this step" leaves it on step 7 (looped 6x). (b) 390x844: open Log while guide is up -> guide sits over the Log sheet's close button (elementFromPoint = .tsay); sheet cannot be closed, every later lesson tap fails. (c) Phones: lesson 9 "Practice" rings `.card[data-l=0][data-i=2]` inside hidden #pyr (0x0) - ring points at nothing. |
| looks | 7 | Deco frame, faceted gems, big PC jewel cards coherent. |
| layout | 5 | MODAL OVERLAPS NOT FIXED: guide (.twin) is on top of Rules, Menu and Log at 375x553 and 390x844 (overlap 44k-94k px2, centre hit = TWIN); 1366x768 guide still overlaps Rules/Menu edge. Repro: Learn -> Start -> tap ? (Rules). Use a Favour 40x44 (<44). |
| motion | 6 | Rival reply resolves in ~2 s with a banner; gem/jewel moves not animated. |
| pc | 6 | Real layout, big cards, board 560px at 1912x936; but guide covers rival bar and the tier-3 deck, and points across the screen to the board. |
| consistency | 6 | Top-bar line wraps to 2 lines at 393 wide ("Take gems, or buy a / jewel"); guide header has ?,-,x right-aligned over an empty left half on phone. |

## Fix list (in order)
1. Hide/minimise .twin (or drop it under the scrim) whenever .modal/#sheet is open, at every size.
2. Guide placement must avoid its ring target (Powers step at 390x844) and "Skip this step" must always advance.
3. Practice step on phones: ring the Market button when #pyr is hidden, not a 0x0 card.
4. Step 0 card: short, next to the map labels, not over the board; PC guide beside the gem board.
5. Use a Favour to 44x44; top-bar instruction one line at 375-393 wide.
Probe: scratchpad probe.js (SZ=.. NOMODAL=1 SHOT=size:step).
