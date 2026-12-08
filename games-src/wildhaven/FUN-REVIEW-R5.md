# Wildhaven: fun review R5 (independent first-time player)

- **Reviewer:** independent first-time player. Played as a $5 buyer and read no earlier review files.
- **Sizes:** phone 402x874 (iPhone safe-area insets 59/34, touch, motion ON `?fx=1`, real speed, fresh save, muted) and PC 1366x768.
- **What I played:**
  - Phone: title, then Journey, then Lessons 1, 2 and 3, then Scenario 1 (3 stars) and Scenario 2 (2 stars).
  - Phone: Lessons 4 and 5 from the Lessons list.
  - PC: one full Quick game on default settings (1 rival, Normal, Short 18 rounds), played to the result card through 3 breaks. I lost 34 to 36.
  - Phone: the first 2 rounds of a Quick game, including a rival turn.
- **Input:** I acted only through real taps and clicks. I used one scrollIntoView to reach a side-panel button that a mouse wheel would reach (see F2).
- **Evidence folder:** `/tmp/claude-0/s/319778628828/scratchpad/r5/`. `p*` = phone Journey and Lessons, `q*` = phone Quick game, `c*` = PC Quick game.
- **Console errors:** 0 on phone and 0 on PC (harness `errors` array empty both times).

## Scores

| Row | Score | Reason | Evidence |
|---|---|---|---|
| FUN | 7 | The PC game was a real race. I led at every break and lost 34 to 36 in round 18, and I wanted a rematch at once. The slot-strength system makes each turn a trade-off. The low points: the "Best" tag pre-solves most turns, and three of the five lessons are one tap long. | c80, c82-how, c35 |
| CLARITY | 6 | Most of it reads well: every card previews its effect and the build confirm says "Covers 2 spaces, money -4". But the strongest Association option was below the fold. The label "no points now, reward +2 conservation" contradicts itself. One Animals block names only one of two cards. The title says 45 scenarios and the result cards say "of 55". | c66-assoc, c67-support, c74, p62-S1-after, p01-title |
| LESSONS | 6 | Lesson 3 is a real mini-game (4 turns, money pressure). Lessons 2, 4 and 5 finish in one action, and the answer card is already tagged "Best", so I made no real choice. Lesson 5's "See my stars" opens the Lesson 6 brief, not a stars card. | p14-L2-board, p87-L4-intro, p91-L5, p96-L5-stars |
| GAME FEEL | 8 | Each break is a real event: a "Closing time!" card, an animal parade, income counting up and a You-vs-rival bar. Placements land with portrait tokens and floating gains. Rival turns tint the board to their zoo. | c33-brk1, c33-brk5, c52-brk2, c14-placed |
| THEME/STORY | 6 | The gazette quotes, Warden Ada, scenario flavour lines and the "Ribbon Day" finale are charming. But several animal cards show the wrong subject: Ribbon Snake is a fossil spiral, Sunrise Agama is two bewigged gentlemen, Rainbow Lorikeet is an oriole, Duckbill is an orange furry monster. The gazette repeated the same line at all 3 breaks. | c39, c40, c75-lori, c53, c57 |
| STRATEGY | 7 | Real levers: slot strength vs. card choice, map bonuses under enclosures, project support for conservation, rotating breaks with money. The scoring breakdown is honest and teaches what I did wrong (appeal 18 vs 24). | c08-place2, c19-b2, c27, c82-how |
| AI TURN legibility | 8 | The board switches to Juniper's tinted zoo with a "Score 8 · you 4" pill, a one-line toast and 3 log lines in the side panel. One tap continues; "Skip to my turn" is offered. On phone only the single toast line shows, not the log. | c10-rival, c21, c24, q06-rival |
| PHONE LAYOUT | 7 | Everything fits at 402 px and nothing overflows horizontally (scrollWidth 402). The safe areas are respected and the hand strip scrolls with a peeking card. The 5 action cards are only 71x92 and "Asso­ciation" is hyphenated over two lines. | p44-S1-board, q03, q05 |
| PC LAYOUT | 6 | The left stat panel is clipped at y≈512 by the action row, so the rows below X-tokens are cut. The hand fans so tightly that names are cut ("Ribbo Snak", "Wood Bisc"). The side panel needs scrolling to reach options, with no cue. | c21, c24, c66-assoc |
| TEXT READABILITY | 7 | No visible text below 13 px on phone or below 16 px on PC (DOM scan). The only edge cuts were scroll-strip cards and off-screen map tokens. The overlapped hand on PC hides card names. | c24, c30, p44-S1-board |
| STABILITY | 8 | Zero console errors across about 75 minutes. One possible rule bug: Animals was blocked while an affordable size-1 Lorikeet and an empty enclosure existed. Project conservation only appeared after the follow-up marker pick. | c74, c68, c69 |

**FUN: yes**

**Result: FAIL.** FUN is 7, but CLARITY, LESSONS, THEME/STORY and PC LAYOUT are below 7.

## Findings (most severe first)

1. **The best Association option is hidden below the fold and its label contradicts itself.** In round 17 the panel listed 8 options. The two "Support … (level 3)" project buttons, the only ones scoring conservation, sat below the visible area with no scroll cue. Their label reads "no points now, reward +2 conservation 0 reputation". Points stayed at 24 after tapping it and only rose to 28 after I picked a bonus marker. *Evidence:* c66-assoc, c67-support, c68, c69. *Fix:* Sort the options so scoring ones come first, or pin project support at the top. Add a fade or "more ▼" cue when the panel overflows. Reword to "+2 conservation (= +4 points)" and apply it before the marker choice.
2. **Animals was blocked with a reason that covers only one card (possible rule bug).** In round 18 I had money 18, a Rainbow Lorikeet (size 1, cost 7, no requirement on its "Words" panel) and a freshly built empty Enclosure 3. Tapping Animals showed only "Quill Hunter needs an empty enclosure of size 4." and the action was refused. *Evidence:* c71, c74, c75-lori. *Fix:* Check whether a bonus-tile enclosure counts as a standard enclosure. Always list why every hand animal is blocked (e.g. "Lorikeet: …").
3. **Lessons 2, 4 and 5 are one tap with the answer pre-tagged.** In L4 the Cards card already says "+1 card Best", and one take ends the lesson. L5 is Association, then Partner zoo, then done. L2 is one build. None of them asks me to compare options. *Evidence:* p14-L2-board, p87-L4-intro, p88-L4-cards, p91-L5, p92-L5-assoc. *Fix:* Hide the "Best" tag in lessons. Give each a two-option fork with a visible payoff difference, e.g. "draw 3 blind or take the 9-money animal in reach".
4. **The scenario count and numbering disagree.** The title says "Journey 45 scenarios", but the result cards say "scenario 1 of 55" and "scenario 2 of 55". The progress track numbers lessons and scenarios together, so "Scenario 1" is node 4 and "Scenario 2" is node 5. Lessons also say "Lesson 6 of 10". *Evidence:* p01-title (button text), p62-S1-after, p85-S2-res2, p96-L5-stars. *Fix:* Use one total everywhere. Label track nodes "L1…" and "1…" as on the Journey map.
5. **The animal card art often shows the wrong animal.** Ribbon Snake shows a fossil spiral, Sunrise Agama two frog-faced men in wigs, Rainbow Lorikeet an oriole, and Duckbill a furry orange monster. Sponsors use 19th-century portraits. For a $5 zoo game this breaks the "my zoo" fantasy every time a token lands on the board. *Evidence:* c39, c40, c41, c75-lori, c23. *Fix:* Re-map the free art per species (correct animal, consistent style) before release. Use a clean silhouette placeholder where nothing fits.
6. **PC left panel is clipped and the hand overlaps.** At 1366x768 the stats column is cut at the action-row line: the X-tokens row and the rows below (workers, break track) are partly or fully hidden. With 4 or more hand cards the fan overlaps until only 4 to 5 letters of each name show. *Evidence:* c21, c24, c35, c62. *Fix:* Make the stats column scroll or condense it into icon chips. Cap the fan overlap so the title strip stays readable, or wrap to two rows.
7. **The gazette line repeats and the final scoring card is invisible during play.** All 3 breaks quoted "The Duckbill stole the show. Best day out in town!" The result table then revealed a final scoring card ("All Kinds Zoo +2" vs "Water Garden +0") that I never saw on the main screen during the game. *Evidence:* c33-brk5, c52-brk2, c57, c82-how. *Fix:* Rotate gazette lines by what changed this season (new animal, lead change, project). Show the player's final scoring card as a goal chip next to "Your points".
8. **Small text bugs.** "Start with these 1 cards" and "Keep these 1" appear on the Scenario 2 opening hand. A "Bonus tile: +5 money / Free size 3 enclosure / +3 X-tokens" choice popped up with no source named. Lesson 3 and Scenario 3 share the name "Opening Week". *Evidence:* p64-S2-board, p66-S2-picked, c70, p02-journey. *Fix:* Handle the plural. Title the popup "Project complete: pick a bonus tile". Rename one of the two.
9. **Rival turns cost 2 to 3 taps per round, and the phone shows less.** The rival view is clear, but each rival action needs "Tap to continue". On phone the 3-line log is missing, so only the toast explains the move. *Evidence:* c15-rival, c21, q06-rival. *Fix:* Auto-advance after about 1.5 s with tap-to-hurry, and add a one-line "then: …" summary on phone.

## What works (keep)

- **The break ceremony:** "Closing time!", animal parade, income count-up, You-vs-rival bar and gazette. It feels like an event, not a menu.
- **Action cards that preview their best move** ("Animals: Ribbon Snake +6 appeal"). Confirm buttons spell out cost and result ("Covers 2 spaces, money -4 (left 26)").
- **The rival turn shown on the rival's tinted board** with a live score pill. You always know who is ahead.
- **The end screen's "How the score is counted" table.** It tells me exactly why I lost (appeal 18 vs 24) and makes me want one more game.
- **Scenario result cards** (stars, goals and quote) agree with themselves. The 3 stars in Scenario 1 and 2 stars in Scenario 2 matched the goals shown.
- **Zero console errors** and smooth real-speed motion on both sizes.
