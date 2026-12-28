# Phone and screens

## In one minute
1. Make it for the phone at 402x670 first, then check the laptop at 2048x1085 just as hard.
2. Letters: nothing under 15 px on the phone, 16 px on the laptop.
3. One strip says what to do now, always in the same place, beside the thing to touch.
4. Buttons stand in one place. The eye does not jump.
5. Nothing is cut off, covered or stuck. Windows close; long lists scroll inside.

## Sizes
| Screen | Size | Proof |
|---|---|---|
| Owner's phone | 402x670 (older notes: 402x724, pixel ratio 3, touch) | newest work, 28 Dec ([hands-on](../games-src/rumpus-cup/HANDS-ON.md), [film look](../games-src/PROMPTS-FILM-LOOK.md)) |
| Owner's laptop | 2048x1085, pixel ratio 1.25, mouse (also check 2048x1146) | [playbook 5](../games-src/PLAYBOOK-MISTAKES.md), 6.2 |
| Must not break | 375x553, 375x667, 1366x768 | [UI bar](../games-src/UI-BAR.md), playbook 5 |

- Check both on every change of layout. Proof: 31 games were reviewed on the phone only; the owner then found a laptop panel twice as wide as its space (22 Dec, playbook 6.2).
- One design for both sizes, not the phone one stretched (playbook 4.9, [UI bar](../games-src/UI-BAR.md) 8).

## Letters
- Phone: body 16, nothing under 15 ([what we learned](3d-look/10-what-we-learned.md), 28 Dec). Laptop: 16 or more. Contrast 4.5 to 1.
- No texture or picture behind text. One face for sentences, one for names and numbers (same page).
- Touch target 44 px, board piece 32 px (playbook 5).
- Proof: "The log is unreadable", "needs better alignment, font colors and readability" (owner, 22 Dec, playbook chapter 0).

## One strip for what to do now
- ONE line, in ONE strip that looks like nothing else on the screen ([what we learned](3d-look/10-what-we-learned.md)).
- An order with a verb, 4 to 8 words ([laws brief](../games-src/BRIEF-LAWS-FIX.md)).
- It stands beside the things touched most (above the hand), never in a far corner (playbook 4.4c).
- On a turn, nothing else talks: no second message or counter moving at the same time.
- A tutorial bubble is different: it sits at its target with an arrow and covers neither target nor choices ([UI bar](../games-src/UI-BAR.md) 10).

## Buttons in one place
- Confirm appears at the thing itself; answers sit under their question (4.4c, [laws brief](../games-src/BRIEF-LAWS-FIX.md)).
- One primary button per screen, at thumb reach ([reference UI](../games-src/REFERENCE-UI.md)).
- Top bar at most 5 buttons; menu at most 6 entries (UI bar 4, playbook 4.10).
- Never a "Continue" among my action buttons (4.5).
- Every press is seen within a tenth of a second. Proof: "buttons with actions don't work" ([what we learned](3d-look/10-what-we-learned.md)).

## The eye does not jump
Proof: "eyes jump around is restrictive" (owner, 22 Dec).
- Line, card, price, space and button of one step lie together.
- Laptop: at most 700 px from line to thing and between two touches of a move. Phone: at most 362 px, no scrolling. Median at most half ([playbook](../games-src/PLAYBOOK-MISTAKES.md), law 1).
- My board and hand never move and are never replaced by the rival's. The hand keeps my order (4.4b).
- The page and board keep their size during a turn; check with `games-src/scripts/zoom-stable.js` (4.6b). The view does not move by itself (4.6).
- Something far away: the piece flies there and leads the eye.
- Measure with `games-src/scripts/measure-laws.js <slug>`.

## Nothing cut off
- Nothing cut by the screen edge or a hidden overflow; no text spilling out of its box (UI bar 9).
- 16 px between text and a panel edge (UI bar 2).
- The page itself never scrolls ([skill](../.claude/skills/boardgame-builder/SKILL.md)).
- Look at the longest text at phone width. Proof: a message was cut off at the edge of the phone ([what we learned](3d-look/10-what-we-learned.md)).
- Wide check: `node games-src/scripts/gate-wide.js <slug>` (UI bar).

## The table, windows and card lists
- The board is the screen: at least 55 % of the phone while choosing; my hand at the bottom edge (playbook 5, [board-first](../.claude/skills/boardgame-builder/references/board-first-play.md)).
- All parts of the real table are in reach: laptop all visible at once, phone one touch away and back (4.1b).
- Log, rules, scores, settings, card lists and rival boards are windows that open and close (playbook 4.7, [layout](../.claude/skills/boardgame-builder/references/layout-shell.md)). They close with a cross, Esc or a tap outside.
- Do not open a new window for the next step of a move ([laws brief](../games-src/BRIEF-LAWS-FIX.md)). Never stack popups.
- Every card can be touched to read it big, with its words, also on the rival's turn (3.5b).
- A card list shows every component with its count, two taps from the game ([product bar](archive/PRODUCT-BAR.md) 7).
- A hand on a small phone may take two overlapping rows if every card stays visible and touchable ([Doorkick review](../games-src/REVIEWS/doorkick-round4-final.md)).
- The rules book: contents, one short page at a time, Back and Next always in the same place; full screen on the phone ([kit](../games-src/shell/GX-KIT.md)).

## Seen in our games
- [LAWS.md](../games-src/LAWS.md): final-approach, meadowfold, kaiten-kitchen keep the eye; vinegrave had 13 far jumps on the laptop.
- Perch and Plume: line in one corner, card, space and price in others: "very difficult to follow" (M24).
- [Rumpus Cup](../games-src/rumpus-cup/proof/hands-on/REPORT.md): the strip lay 60 px lower in the match and made most "silent" waits on the phone.
- Rumpus Cup [step 4](../games-src/rumpus-cup/proof/step4/REPORT.md), still open: 36 to 40 px buttons; figures covered by the result card.

## Open
- The law tool measures at 402x724 and 2048x1146, not at the newer 402x670 and 2048x1085.
- Older files allow 14 px letters; several games still have 13 to 14 px at 375x553.
- No real phone has been measured for the newest 3D pages.
- Card lists with 100 or more cards on a phone (search, filters): idea, not tried.

Back to [start](START.md).
- **Count the groups on the phone screen.** Owner, 28 Dec, Hoardbreakers: "Very cluttered", and it was 14 at once. Aim: six while I choose, four while I watch. What the moment does not need comes when it is used and goes again; a life is shown once. (Aim: idea, being tried.)
