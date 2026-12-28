# UI bar: every screen, every size (owner, 14 Oct 2026: "all games are sloppy", "unreadable", "ugly")
> **PLAYBOOK-MISTAKES.md (22 Dec) wins where this file differs: sizes, text, pacing, tutorials, worker count, looking at pictures.**

Applies to EVERY surface: title/start screen, top bar, each top-bar panel (menu, rules, diary/log, rivals, settings), side dock,
campaign map, chapter/boss intros, board, hand, end/win/lose screen. At 5 sizes: 375x553, 390x763, 768x1024, 1366x768, 1920x1080
(Playwright projects phone-s, phone, tablet, pc, wide).

1. Text: >= 14px on phones (body 16), >= 16px at >= 1024px wide (bars, chips, labels, log lines included). Dark ink on light / light on dark,
   axe colour-contrast AA. No pale-brown-on-parchment.
2. Inset: 16px between text and any panel edge; nothing flush to an edge. Text and icons never on painted frame art (gems, borders).
3. One button style per role: primary (one per screen), secondary, icon. No mixed art, no squeezed or stretched button art.
4. Top bar: at most 5 buttons (hint, diary, rules, menu + one game action). Sound, music, speed, pause, graphics, new game live in Menu.
   Nothing overlaps the game title (move the LAB badge).
5. Say it once: each event told once (full text only in the diary); ONE instruction line on the board (<= 8 words); no numbered
   step lists to read; no box that repeats a number shown elsewhere (show it on the piece/hero).
6. Panels fit their content: no tall empty parchment. Side docks show only: whose turn, the one line, the main action, last 3 events.
7. Start screen: title in one style, tagline, ONE big primary button, one "Quick game" row (options as segmented controls in one style),
   Continue only when a save exists; How to play / music go to the top bar; no character roster.
8. Wide screens get a real layout, not the phone one stretched: cards and art at their natural aspect ratio (never stretched),
   the main card/piece large (>= 20% of board height), decks/discards/labels fully inside the board and readable.
9. Nothing cut by the screen edge or an overflow:hidden parent; no text spilling out of its chip.
10. Tutorial and guide text sits NEXT TO the thing it points at (owner, 24 Nov 2026): a bubble with an arrow touching the glowing target, on the side with room, never covering the target or the choices. Never a banner at the screen top or a panel at the bottom that the player must connect to a target far away. Applies to every tap-here, explain-this, result-of-your-tap message. Check at 402x874 and 1366x768.

11. NO POINTLESS TAPS in a tutorial or guide (owner, 24 Nov 2026): every tap the player is asked to make must teach something: a rule, the reason behind it, or a strategic idea, and the screen says what was learned right after. No 'tap Next / Got it / OK' just to advance, no 'tap the glowing thing' whose only purpose is to move on, no step that repeats a lesson already taught. A step that teaches nothing is deleted or merged into the one that does. A tap that is a real decision (choose between moves with different consequences) is the best kind.
Proof: `?scn=menu` passes at all 5 projects (`SCN_SLUGS=<slug> node_modules/.bin/playwright test --project=phone-s --project=phone
--project=tablet --project=pc --project=wide -g menu`). Where the test cannot see a rule (5, 6, 7), check it in the DOM with a small
?scn= check of your own. No screenshots.

Large PC + real flow (owner, 19 Dec 2026): `node games-src/scripts/gate-wide.js <slug|all>` (2048x1146 at DPR 1 and 1.25, 1920x1080, 2560x1440; fill >= 55%, dead bands, distortion > 8%, pixel contrast + axe, covered/overlap, button side, title -> Play -> 12 actions, lesson targets). Ranked results: REVIEWS/gate-wide.md. build-all --deploy runs it as a warning.

- **The eye stays (playbook 4.4c, owner 22 Dec):** what to do now stands beside the thing to touch, always in the same place; one lit group; at most 700 px between two touches of one move at 2048x1146.
- **Nothing covers anything (owner, 28 Dec):** `node games-src/scripts/overlap-check.js <slug> [--html page] [--sizes 402x874,1366x768] [--shots DIR]` plays the game and lists what lies on what and which texts are cut, 7 sizes; own scenes: `<game>/overlap-scenes.js` (example: xw).
