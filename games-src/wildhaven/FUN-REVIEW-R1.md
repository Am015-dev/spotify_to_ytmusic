# Wildhaven: independent fun review, round 1 (6 Dec 2026)

Live build at https://am015-dev.github.io/spotify_to_ytmusic/wildhaven/, played through the real UI at normal speed in Playwright. Storage was cleared before each run.
- Phone: 402x874, isMobile, hasTouch, DPR 1. PC: 1366x768.
- Phone, Lessons menu: lessons 1 to 5 in order.
- Phone, Journey: L1, L2, L3, scenario 1 "First Fence" to its result card, then into scenario 2.
- Phone, Quick game (1 rival, Easy): 570 steps, about 79 of my turns and 3 breaks. Final scoring was NOT reached. At turn 158 the score read appeal 75, conservation 2, money 187, and the game was still running.
- PC: lesson 1, lesson 2 start, and a quick game through 2 breaks.

Evidence folder: /tmp/claude-0/s/754537509580/scratchpad/r1/
Contact sheets:
- /tmp/claude-0/s/754537509580/scratchpad/r1/sheet1-lessons-phone.jpg (lessons 1-5, phone)
- /tmp/claude-0/s/754537509580/scratchpad/r1/sheet2-game-phone.jpg (quick game, AI turn, break, late map, phone)
- /tmp/claude-0/s/754537509580/scratchpad/r1/sheet3-pc.jpg (PC lesson, draft, AI turn)
- /tmp/claude-0/s/754537509580/scratchpad/r1/sheet4-journey-story.jpg (Journey story cards, scenario result)

Console: no JS errors or page errors in any run. One "Failed to load resource: 503" appeared in one quick-game run.

Safe areas: in the 402x874 render the top bar sits at y 0-48, so a 59px status-bar inset would cover it unless env() padding applies. The owner's iPhone shot suggests it does. The primary dock button sits at y 806-862, so its lower part overlaps the 34px home-indicator zone.

## Scores

| Row | Score | Reason | Evidence |
|---|---|---|---|
| FUN | 4 | Lessons are 3-10 forced taps with no choice. The real game has depth, but its payoffs are hidden: silent breaks, silent appeal, the rival is a text line. After an hour I had no urge to take another turn. | sheet1-lessons-phone.jpg, sheet2-game-phone.jpg |
| CLARITY | 5 | The phone coach always shows the next tap. But the jargon is unexplained (strength, slot, tuck, X-token, Strut, Herd, Pouch), "New word" tips pop up 24 times in one game, the turn counter jumps, and PC loses the coach bubble. | r1/j-phone-020-qg-19.png, r1/g-pc-011-l1-s8.png |
| LESSONS | 3 | Every step is "tap the glowing thing": no decisions, pointless Use / Finish taps, and L2 repeats L1. Tucking is never explained. Lesson stars don't carry into Journey. The rival plays silently inside lessons. | sheet1-lessons-phone.jpg, r1/e-phone-037-l3-s12.png |
| GAME FEEL | 4 | Toast plus star pop on lesson wins. Otherwise appeal and money change with no flying number, the result card covers the zoo about 600 ms after the animal lands, animals are coin-sized tokens, and breaks pass with no ceremony. | r1/U-phone-*-place-f0..f9 (strip), r1/Q-phone-110-qf-252.png |
| THEME/STORY | 5 | Journey has named people (Warden Ada, Pip, rival Juniper) and short dialogue. But the lines are 1-sentence filler and story beats contradict play. Juniper's personality changes between screens. Quick game has an unnamed "Rival". The zoo fills with "empty" labels instead of animals. | sheet4-journey-story.jpg |
| STRATEGY | 5 | The 5-slot action row with strength by slot is a real engine with real choices. But scenario 1 rewards spamming 1-hex empty fences. Money piled up to 187 with nothing worth buying. The forced 5-card break discard is a chore. | r1/J5-phone-063-endcard.png, r1/Q-phone-207-qf-nopick.png |
| AI TURN | 3 | The rival's turn is a dark toast ("Rival uses Build at strength 5") over MY map, plus 2 "Tap to continue" taps per rival turn. The rival's zoo is never shown during its move, and nothing moves or animates. | r1/j-phone-015-qg-14.png, r1/P3-pc-045-pq-71.png |
| PHONE LAYOUT | 5 | Early on it is good: map 66% of height, one dock, one bubble, 5 or fewer targets. Later the map auto-zooms out so the hexes fill a 270px band (31%), "empty" labels overlap, and the building-chip row is clipped. One soft-lock left no action cards. | r1/a-phone-001-l1-start.png, r1/Q-phone-110-qf-252.png, r1/J5-phone-104-jr-nopick.png |
| PC LAYOUT | 4 | The opening draft shows 2 of 8 cards in a 306px strip that only scrolls sideways (vertical wheel does nothing), while the right sidebar sits empty. The display column is cut at the bottom and the left panel is cut off under the map. | r1/P-pc-002-qstart.png, r1/P2-pc-002-wheelx.png |
| TEXT READABILITY | 6 | Phone text was at least 13px on every screen I measured. PC labels are 14.4px (Rules, Words, Menu, Money, Appeal, Conservation, "Tap to see their zoo"), below the 16px bar. Late-map "empty" labels overlap each other. | r1/P3-pc-031-pq-50.png, r1/Q-phone-128-qf-290.png |
| STABILITY | 5 | No JS errors. But I saw one soft-lock (no action cards after a rival turn), "Journey map" leading to the title screen, lesson progress not shared with Journey, and a full game that did not end after 79 turns. | r1/J5-phone-104-jr-nopick.png, r1/J2-phone-051-afterJM.png |

FUN: no

PASS needs FUN 7 or more, every row 7 or more, and a yes verdict. This build fails on all three counts.

## Findings, most severe first

1. **Lessons are still "lessons, not fun": every step is "tap the glowing thing", with no decision anywhere in lessons 1-5.**
   - Seen: L1 is 10 taps. Build, then Use Build (3), then Enclosure 3 (the only lit chip), then the lit hex, then Build, Finish, Animals, Use Animals, the only lit card, and Place.
   - L2 is 5 taps, L4 is 4, L5 is 4. L3 is 25 taps of the same loop, with the coach still pre-lighting the "right" card.
   - Not one tap offers two options with different results. This breaks UI-BAR rule 11, and the owner already rejected it.
   - Evidence: sheet1-lessons-phone.jpg, r1/b-phone-001..011-l1-s*.png.
   - Fix: give each lesson one real choice with a visible consequence.
     - L1: two enclosure sizes and two animals; the wrong fit shows "Wombat needs size 2", the right one pays +4 appeal visibly.
     - L3: let the player pick the action order; show "turns left" as stakes.
     - Make "Use X" happen on the first tap of an action card (see finding 9).

2. **The rival's turn is unreadable: a text toast over the player's own map, never the rival's zoo.**
   - Seen: "Rival uses Build at strength 5", then "Rival builds Enclosure 4", while the map shows my zoo unchanged. You need 2 taps (Tap to continue x2) per rival turn. PC is the same, plus a log line.
   - Evidence: r1/j-phone-015-qg-14.png, r1/j-phone-016-qg-15.png, r1/P3-pc-045-pq-71.png.
   - Fix: during the rival's move, slide to a mini view of the rival's zoo (or a split inset) and animate the piece landing, with the rival's portrait and one line in their voice ("Juniper: A pavilion. Visitors love those.").
     - Auto-advance after about 1.2 s; keep one "Skip to my turn".
     - Show the rival's appeal and conservation chips changing.

3. **Breaks, the game's main payoff moment, happen silently.**
   - Seen: the break marker hits 9/9, the toast says "Rival ... (triggered the break)", and the next screen is "Pick a card to discard". My appeal income (money 31 to 44) arrived with no screen, number or sound.
   - On PC the break shows only as "You break 1 / You +5 money" in the side log. Then come 5 separate discard taps plus 5 confirms (PC run, steps 40-49).
   - Evidence: r1/Q-phone-108-qf-247.png, r1/Q-phone-109-qf-248.png, r1/Q-phone-110-qf-252.png, r1/P3-pc-031-pq-50.png.
   - Fix: add a 2-3 s "Closing time" break card. Visitors leave the gate, coins fly from each animal into the money chip, "+13 from 4 animals" counts up, and the rival's income shows beside yours.
     - Make the hand-limit discard one multi-select ("Keep 3 of 8", tap to toggle, one Confirm).

4. **No end in sight: a quick game did not reach final scoring after about 79 of my turns.**
   - Seen: at turn 158 the score was appeal 75, conservation 2, money 187, with the "Meet in 114" bar still far apart.
   - My play was weak, but a $5 phone player will never finish this. Money piling to 187 shows the economy has no sink.
   - Evidence: r1/Q-phone-207-qf-nopick.png, r1/Q-phone-128-qf-290.png.
   - Fix: offer a "Short game" (meet at about 50, or end after break 3) as the default quick game, with a visible "game ends in about N turns" estimate in the top bar. Add money sinks or reduce income.

5. **Soft-lock: after a rival turn the dock said "Pick an action card" but showed no action cards (Journey scenario 2, turn 15).**
   - Seen: the map was zoomed out to the whole board and the dock showed only the goal line plus "Pick an action card / Its slot number is its strength". There was nothing to tap for 10+ seconds.
   - Evidence: r1/J5-phone-104-jr-nopick.png (log jfull3.log steps 191-201).
   - Fix: never render the "pick an action" step without the action row. If the zoomed-out map mode hides the hand, restore the action row whenever the phase is "pick action". Add an audit check: phase=pick implies 5 visible .wh-act elements.

6. **PC opening draft is nearly unusable.**
   - Seen: "Keep 4 more cards" shows only 2 of 8 cards in a 306px-wide strip under the map. The rest are hidden behind the sidebar.
   - The vertical mouse wheel does not scroll the strip; only horizontal wheel or trackpad does. The big right sidebar shows an empty "Display" heading.
   - Evidence: r1/P-pc-002-qstart.png, r1/P2-pc-002-wheelx.png.
   - Fix: on wide screens show the 8 draft cards as a centred 4x2 grid in a modal ("Pick 4 to start: 2 animals + 1 sponsor is a good start"), with a counter and one Confirm. More generally, give the hand its own full-width row on PC.

7. **Lesson progress does not carry over to Journey, and "Journey map" goes to the title screen.**
   - Seen: after L1-L3 with 3 stars in Lessons, the "Journey map" button on the L3 result card opened the title screen. Journey then showed L1 open, L2/L3 locked, and the toast "Beat chapter 3 first."
   - Evidence: r1/J2-phone-050-l3stars.png, r1/J2-phone-051-afterJM.png, r1/J2-*-jnode.png (toast).
   - Fix: make one progress store. Lessons cleared anywhere unlock the same Journey nodes, and "Journey map" opens the map scrolled to the next node.

8. **"New word" glossary tips spam the screen and cover UI.**
   - Seen: 24 tip pop-ups in one phone quick game (Strut, Pouch, Herd, Scavenge, Dash ...). Several appeared before the first move, about cards the player hadn't chosen.
   - One covered the Rules panel title and its close button. On PC they sit over the map.
   - Evidence: r1/i-phone-001-qg-start.png, r1/j-phone-020-qg-19.png, r1/R-phone-001-rules.png.
   - Fix: show a keyword tip only when the player taps a card that has that keyword, at most once per game, as a bubble beside that card. Never over panels. Show none during the opening draft.

9. **Pointless confirm taps on every action (UI-BAR 11).**
   - Seen: tapping an action card only selects it, then "Use Build (3)" must be tapped. After building, "Finish this action" must be tapped even when "Nothing more to build". In lessons the coach makes you do both ("Send the builders out!", "One building is enough today. Finish!").
   - Evidence: r1/a-phone-005-l1-afterbuild.png, r1/b-phone-006-l1-s5.png.
   - Fix: first tap on an action card starts it (with Back available). Auto-finish when nothing is left to do. In lessons, delete the "Use" and "Finish" steps.

10. **Late-game phone map collapses to a thumbnail full of "empty" labels.**
    - Seen: once the zoo grows, the map auto-zooms out. The hexes fill a 270px band (31% of the 874px height), with forest filling the rest of the map area.
    - Animals are coin-sized portraits, and "empty" labels overlap each other and the hexes.
    - Evidence: r1/Q-phone-071-qf-159.png, r1/Q-phone-110-qf-252.png, r1/Q-phone-128-qf-290.png.
    - Fix: keep the hex grid filling the map area (fit to the board's bounds, not a padded square). Allow pinch and pan. Replace the "empty" text with a small fence icon and show it only when an animal card is selected.

11. **The world doesn't react: placing an animal has almost no payoff.**
    - Seen: the wombat appears as a round token. Appeal goes 0 to 4 in the top chip with no flying "+4". A small toast "Nice! Appeal brings visitors and money" appears, then about 600 ms later the "You built a zoo!" card covers the zoo, so you never see your animal.
    - No visitor crowd forms. The two tiny visitor sprites are barely visible.
    - Evidence: strip r1/U-phone-*-place-f0..f9.png, sheet1-lessons-phone.jpg last tile.
    - Fix: on placement, zoom to the enclosure, play an animal idle animation and fly "+4" to the appeal chip. 2-3 visitors walk to the fence and the gate shows a +money tick. Delay the win card 1.5 s.

12. **Story beats contradict play and the rival's character.**
    - Seen in Journey:
      - L1's result quote says "An empty enclosure is a promise. Next, an animal." although the animal was already placed in L1.
      - L2 opens with "The wombat crate is here. Find it a home.", but the wombat was already home, and L2 is about covering a bonus badge.
      - Juniper is "Patient, builds slowly" (L1 card) but "Ambitious and proud. Builds fast, plans late." (scenario 1, 2).
      - The quick game rival is just "Rival".
    - The dialogue is 1 sentence per card ("I carry the planks. You pick the spots!").
    - Evidence: sheet4-journey-story.jpg, r1/J5-phone-009-endcard.png, r1/J5-phone-065..068.
    - Fix: rewrite each beat to match the lesson's action. Give Juniper one fixed personality and a stake ("If her zoo out-draws ours by Ribbon Day, the town gives her our land"). Give her a reaction line after her best move. Name the quick-game rival (pick from the cast).

13. **Lesson 3 introduces "tuck" with no explanation, and the reward card lies.**
    - Seen: after placing the wombat, the dock says "Pick a card to tuck" / "Tuck Sand Ear Fox" with no word on what tucking does. The win card then says "NEW! Sand Ear Fox, A new resident joins", but the fox was tucked, not placed (the Llama was placed).
    - Evidence: r1/e-phone-036-l3-s11.png, r1/e-phone-037-l3-s12.png, r1/e-phone-050-l3-s25.png.
    - Fix: either cut the tuck from L3 or add one bubble ("Pouch: the wombat keeps this card, +2 appeal at once"). Make the reward card name the animal actually placed.

14. **Scenario 1 rewards degenerate play.**
    - Seen: "Build 7 buildings within 8 rounds" was cleared with 2 stars by building 1-hex Enclosure 1s with no animals, leaving a map of "empty" fences.
    - The cleared card says "Ha! It looks like a zoo already." It doesn't: it's empty fences.
    - Evidence: r1/J5-phone-055..063, r1/J5-phone-063-endcard.png.
    - Fix: make goals about a living zoo ("3 animals and 1 pavilion", "8 appeal"). Make empty enclosures count for nothing.

15. **Lesson 1 throws the whole game at a beginner on PC.**
    - Seen: the PC lesson 1 screen shows a 6-card display (Bison, Pride Mane, Wolf, project, sponsor), "Meet in 114", reputation, X-tokens, workers, break track, and locked action cards labelled "Lesson 5 / Lesson 4 / Lesson 6".
    - At step 8 there is no coach bubble beside the wombat card; the instruction is only in the side panel.
    - The rival Juniper takes silent turns ("Juniper builds Pavilion") inside the lesson.
    - Evidence: r1/g-pc-002-l1-start.png, r1/g-pc-011-l1-s8.png.
    - Fix: in lessons 1-3 hide the display, track panel and rival, or dim them with "unlocks in lesson N". Keep the coach bubble beside the target at all sizes (UI-BAR 10).

16. **Turn counter and numbers are inconsistent.**
    - Seen:
      - The top bar shows "Turn 2" while I am still in my first action.
      - L3's "(turn 2 of 8)" appears mid-action.
      - A quick game reached "Turn 158" after about 79 of my turns.
      - The lesson strip shows 7 dots (L1 card), then 8 (L4), then 10 (L6 intro). The Lessons list has 10.
      - Journey says "lesson 1 of 55" while the title says "45 scenarios".
    - Evidence: r1/c-phone-013-l1-stars.png, r1/f-phone-060-l4-Seemystars.png, r1/f-phone-071-l6-start.png, r1/J5-phone-009-endcard.png, r1/ph-title.png.
    - Fix: count rounds (both players), show "Round 3", and keep one number for lessons and scenarios everywhere.

17. **Six taps of cards before scenario play.**
    - Seen: Scenario cleared, then Next scenario, Next, Next, "Meet your rival", Start, "Play scenario 2". Journey L1 is Play, Start, "Play lesson 1".
    - Evidence: r1/J5-phone-063..069.
    - Fix: merge the dialogue (2 lines, auto-advancing), rival card and goal into one screen with one "Play" button.

18. **The rules screen is a component manifest, not a guide.**
    - Seen: it opens with "128 animal cards, 64 sponsor cards, 32 conservation project cards ... 212 cards", then setup text for 2-4 players.
    - Evidence: r1/R-phone-001-rules.png.
    - Fix: lead with "How to win" (3 lines), "Your turn" (pick a card, its slot is its power, it then moves to slot 1) and the 5 actions with icons. Move components and setup to the bottom or remove them.

19. **Mixed art styles.**
    - Seen: cute watercolour animal action cards next to sponsor cards with a plastic toy head ("Ape Patronage"), a metal helmet ("Global Pledge") and engraved portraits ("Sky Gondola"). Story characters are old-master oil portraits.
    - Evidence: r1/P3-pc-031-pq-50.png, sheet4-journey-story.jpg.
    - Fix: replace off-style sponsor art with art in the action-card style. Give Ada, Pip and Juniper portraits in the same illustrated style.

20. **PC text below 16px, and clipped panels.**
    - Seen: Rules, Words, Menu, the Money/Appeal/Conservation labels and "Tap to see their zoo" are 14.4px.
    - The display's third card row is cut at the bottom edge (Scrub Emu, Casque Hornbill).
    - A strip of a second left panel peeks out under the stats panel at y about 510.
    - Evidence: r1/P3-pc-031-pq-50.png, r1/g-pc-002-l1-start.png.
    - Fix: raise these labels to 16px or more at 1024px wide and up. Fit the display to the viewport or show 4 cards plus a "More" button. Remove or fit the clipped left panel (UI-BAR 9).

21. **Phone chip row and copy clipping.**
    - Seen:
      - The building chips row starts cut off ("ure 1" at the left edge) with Petting Yard off-screen.
      - "Build here? Tap again to turn" is cut and reads as an unfinished sentence.
      - The rival log says "(1 X-token(s))".
      - The bottom primary button (y 806-862) sits partly in the iPhone home-indicator zone.
    - Evidence: r1/a-phone-004-l1-afterGo.png, r1/a-phone-004-l1-afterHex1.png, r1/P3-pc-045-pq-71.png.
    - Fix: show all chips in a 2-row grid. Write "Tap again to rotate". Pluralise properly. Pad the dock with env(safe-area-inset-bottom).

22. **Some action-card taps do nothing.**
    - Seen: in scenario 2, "5 Animals" was tapped 3 times in a row with no response and no message (presumably no affordable or fitting animal).
    - Evidence: jfull3.log steps 98-100, r1/J5-phone-052-jr-99.png.
    - Fix: grey out an action that has no legal use. On tap, show a one-line bubble beside it ("No animal fits: build a size 2 enclosure first").

## What works (keep)
- The phone layout at game start is clean: the map fills 66% of the height, there is one dock, one coach bubble sits next to its target, and there are 5 or fewer targets per step. This is far better than the owner-rejected lesson-1 shot (r1/a-phone-001-l1-start.png).
- The title screen meets UI-BAR rule 7: one primary button and three tiles (r1/ph-title.png).
- The result cards with 3 named stars and a next button are clear (r1/c-phone-013-l1-stars.png).
- The Journey map plus named cast is the right frame for the story; the content just needs to be specific and consistent.
- The underlying action-row engine has real strategic depth once it is surfaced.
