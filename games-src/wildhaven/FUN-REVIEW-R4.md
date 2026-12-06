# Wildhaven: fun review R4 (independent first-time player, $5 buyer view)

- Reviewer: independent first-time player (no knowledge of recent changes), real taps/clicks only, real speed, motion on (?fx=1), sound muted.
- Sizes: phone 402x874 (iPhone insets 59/34, touch) and PC 1366x768, via `games-src/wildhaven/tests/reviewer.js`.
- Played:
  - Phone: title, Journey, Lessons 1, 2, 3 (3, 3, 2 stars), Scenario 1 "First Fence" played to round 10: **lost** ("Not this time"). Retry start seen. Lessons 4 and 5 from the in-game Lessons list.
  - PC: one Quick game with default settings (1 rival, Normal, Short 14 rounds) through to Ribbon Day: lost 27 to 29. Played every rival turn and all 3 breaks.
  - Phone: the first 3 rounds of a Quick game.
  - Not reached: Scenario 2 (Scenario 1 was lost).
- Console errors (harness `errors`): none in any session.
- Evidence folder: `/tmp/claude-0/s/319778628828/scratchpad/r4/` (p* = phone journey and lessons, q* = PC quick game, r* = phone quick game).

## Scores

| Row | Score | Reason | Evidence |
|---|---|---|---|
| FUN | 6 | The PC quick game had real tension. Money against enclosures against animals mattered, and it was a close 27-29 loss that made me want a rematch. But my first Journey scenario was lost to a trap I could not see (finding 1). That is the moment a $5 buyer quits. | q20, q43, q67-b, p85-S1end |
| CLARITY | 5 | Card buttons preview their gain ("Build: Enclosure 2, new home", "+6 appeal"), which is good. Against that: a false error message, a final score of -87 with no explanation, "Neck and neck" while I led 6-2, and lessons labelled "Scenario 1 of 5". | p48, q68-how, p74-break1, p94-L4next |
| LESSONS | 6 | Short and friendly, and L2/L3/L5 offer small real choices (which badge, which partner zoo matches your hand). L1 and L4 are mostly "tap the glow". The L5 result card is skipped, and the lessons never teach petting-yard animals, which is the thing that sank Scenario 1. | p06, p16, p96, p98, p100 |
| GAME FEEL | 7 | Animal pop-in medallion, "+5 appeal" float, rival map tint and banner, break ceremony with fence, income, animals and gazette. Solid. Each turn is about 4 taps (card, building, hex, confirm), a little slow. | r10-placefx, q26-t5-ev1, q44-break2b |
| THEME/STORY | 7 | Warden Ada, Pip and Juniper's land threat, a gazette quote at every break, Ribbon Day finale, and an inspector event with a real money-vs-appeal choice. The flavour is charming. Some lines contradict the numbers. | p04, p63-S1event, q66-a |
| STRATEGY | 6 | The slot-strength action row is a good engine and the choices are real (cheap pavilion vs big enclosure, money vs break track, rummage swaps). In a 14-round short game I placed only 3 animals and conservation barely mattered, so the long game is under-felt. | q04-t1, q22-sp, q33-rummage, q68-how |
| AI TURN legibility | 7 | Map tints red, a "Juniper's zoo, Score X, you Y" chip, a plain-words toast ("Juniper built a size 3 enclosure"), a log on PC, then Tap to continue or Skip. Easy to follow. Some turns need 2 taps. On phone only the one-line toast shows, so a rival's two-step turn is easy to miss. | q09-riv, q13-t3, r06 |
| PHONE LAYOUT | 6 | Board, top HUD and bottom tray fit with no page scroll. Card names are covered by the "i" button or truncated ("Canopy Squirrel M...ey"). Build and partner lists run off the right edge (scroll strip, no hint). The hand toggle did not show my hand during Scenario 1 (finding 3). | r02-start, p06-L1build, p59-hand3, r11 |
| PC LAYOUT | 8 | Clear three-column layout: stats, board, turn panel with log and display. Action row and hand are along the bottom. Nothing cut. The hand fans overlap so names hide ("Alpin", "Turtle Lago"). | q04-t1, q19-hip, q37-t8 |
| TEXT READABILITY | 7 | Phone minimum measured 13px (round label, card stat chips). No visible PC text under 16px in gameplay. Light chips on parchment are readable. Some 13px stat numbers on cards are dense. | fs scan (r02), q04-t1 |
| STABILITY | 6 | No console errors, no crashes. But: debug text "Seat 1 game over ([-87,-85])" in the PC log, the L5 result card is skipped, the hand toggle shows nothing on phone, and the error message gives a false reason. | q66-a, p100-L5stars, p59-hand3, p48 |

**FUN: no**

**FAIL**: FUN 6 is below 7, and CLARITY, LESSONS, STRATEGY, PHONE LAYOUT and STABILITY are below 7. The verdict is no.

Would I want one more turn? In the PC quick game, yes. It was close and I could see what I would do better. After the Journey's first real scenario, no. I lost because the game misled me, not because I played badly. A $5 buyer meets the Journey first.

## Every-turn decision and payoff check
- Mostly yes on PC. Each action card shows its best move and gain, and the result lands visibly (appeal float, money counter, map piece).
- No in Scenario 1. Rounds 6-10 were "build another pavilion for +1 appeal", because the starting hand's animal could never be placed (finding 1).
- Lessons: L1 and L4 are "tap the glowing thing". L2 (two badges), L3 (any card, 8-turn budget) and L5 (pick a partner zoo that matches your hand) are real but tiny choices.
- Result cards: Lesson cards agree with their stars. The Scenario 1 loss card repeats the goal twice. The PC Ribbon card shows 27 vs 29 on top but -87 vs -85 as "Final score" underneath.
- Rival turn: easy to follow (see the AI row).
- Break: yes, it is an event. It names your animals, tallies income, shows a You-vs-rival bar and a gazette quote. Exception: the last break of a short game is buried under the Ribbon card and first forces a "discard 2 cards" chore.

## Findings (most severe first)

1. **Scenario 1 is a trap with a false explanation.**
   - Seen: the "Start with these 4 cards (picked for a strong start)" hand contains Scrub Wallaby. In data it is a petting-yard-only animal (`std:false`, `sp:[{t:"pz"}]`).
   - I built three size-1 enclosures. Every Animals tap said "Scrub Wallaby needs an empty enclosure of size 1." That was false: I had empty size-1 enclosures, and the real need was a Petting Yard.
   - I spent rounds 6-10 building pavilions and lost "Not this time".
   - The retry hand offered Little Donkey, also a farm friend, so the same trap again.
   - Evidence: p41-S1board, p48-S1animals, p56-S1an, p82-an2, p85-S1end, p88-choose.
   - Fix:
     - (a) In `animalWhy` (src/play.js ~l.821), when `!a.std` and the animal has a `pz/rh/av` slot, say "Scrub Wallaby lives in a Petting Yard (Build at strength 3, 6 money)".
     - (b) Scenario 1's suggested hand must only deal standard animals that fit a size-1 or size-2 enclosure without rock or water.
     - (c) Light the Petting Yard building chip when a petting animal is in hand.

2. **The final score reads as a disaster and debug text leaks.**
   - Seen: the Ribbon Day card says "You 27, Juniper 29". Opening "How the score is counted" then shows "Finish line 114, Final score -87 / -85".
   - The PC log shows "Seat 1 game over ([-87,-85])".
   - In a 14-round short game the finish line is meaningless, and a negative score feels like failure.
   - Evidence: q66-a, q68-how.
   - Fix:
     - Hide the Finish line and Final score rows in Short games.
     - In Full games, label the row "distance to finish line".
     - Remove the "Seat N game over" log line.

3. **Phone: the hand toggle shows nothing.**
   - Seen: in Scenario 1 the "Show your hand: 4 cards" button switches to "Hide your hand", but the hand row stays 0x0. I could not see my cards except inside the Animals picker. So I could not check sizes, rock needs or sponsors while choosing an action.
   - Evidence: p49-S1hand, p50-S1hand2, p59-hand3.
   - Fix: make `#wh-handtog` open the `.wh-handrow` tray (or a drawer) on narrow screens. Test it at ?scn on the phone size.

4. **Copy contradicts numbers.**
   - Seen:
     - Break 1 of Scenario 1: "You 6, Juniper 2", and the gazette says "Neck and neck with Juniper".
     - A Quick-game card preview said "Animals +6 appeal (Best)". The wombat placement gave +4.
     - The Scenario 1 loss card prints the goal twice and the tip is just "Read the goal again".
   - Evidence: p74-break1, r12-t3 vs r15-after, p85-S1end.
   - Fix:
     - Choose the gazette line from the score gap: lead greater than 3 gets "pulling ahead".
     - Make the preview show the exact gain of the animal it will place.
     - The loss tip should name the missing part, e.g. "1 of 2 homes filled: you had no animal that fit".

5. **Lesson flow breaks at L5 and the lesson naming is inconsistent.**
   - Seen:
     - After L5, "See my stars" skipped the L5 result and jumped to the Lesson 6 intro.
     - The L4 result says "Scenario 1 of 5". The L6 intro says "Lesson 6 of 10" and "Scenario 3 of 5".
     - Stars for L4 and L5 are not shown on that track.
   - Evidence: p94-L4next, p98-L5done, p100-L5stars.
   - Fix:
     - "See my stars" opens the L5 result card.
     - Use "Lesson N of 10" everywhere for lessons, with a 10-step track.

6. **Short game's last break is a chore, not an event.**
   - Seen: at the end of round 14 the break fires. I was asked to "Discard 2 cards (keep 3 after the break)" although the game was ending. Break 3's ceremony was then covered at once by the Ribbon Day card.
   - Evidence: q64-result, q65, q67-b.
   - Fix:
     - Skip the hand-limit discard when the game ends at this break.
     - Show the break card, then Ribbon Day after "Next".

7. **Phone tray hides options off the right edge, and card names are covered.**
   - Seen:
     - The Build list (Enclosure 3 and 4, Petting Yard), the partner-zoo list and the "Move X to slot 1 / Skip" bonus run off screen. There is no arrow or fade hint.
     - "Skip" was unreachable without swiping.
     - Card names are clipped by the "i" button ("Canopy Squirrel M..ey", "Long-limb Spider M...").
     - The "Move Build to slot 1" bonus never says why you would want it.
   - Evidence: r03-buildtray, r11, r02-start, p80-cardbadge.
   - Fix:
     - Wrap the chips to 2 rows, or add an edge fade with a "more" chevron.
     - Put Skip first.
     - Move the "i" button below the name.
     - Add a one-line gain to the slot bonus ("Build becomes strength 1 now, others +1").

8. **Short game under-uses the engine.**
   - Seen: in 14 rounds I placed 3 animals, conservation stayed at 1 until the final card, and partner zoos and upgrades had little visible payoff. Turn count is eaten by 4-tap build flows and two rival taps per turn.
   - Evidence: q57-t14, q68-how.
   - Fix:
     - Set Short to 18 rounds, or start with 1 extra card and 5 more money.
     - Let "Tap to continue" cover the whole rival turn in one tap.

9. **Lesson 1 and 4 are glow-tapping.**
   - Seen: L4 is a single tap on a display card. L1 offers size 2 vs 3, but either works.
   - Evidence: p92-L4cards, p06-L1build.
   - Fix:
     - L4: pick from the display where only one card fits your open enclosure and money.
     - L1: make the size-3 fence unaffordable after the animal, so the cheaper fit is the right call.

10. **PC hand fan overlaps names.**
    - Seen: "Alpin", "Turtle Lago" are clipped behind the next card.
    - Evidence: q04-t1, q57-t14.
    - Fix: spread the fan when there are 5 cards or fewer, or show the name on hover.

## What works (keep)
- Action cards show their best move and gain right on the card ("Build: Enclosure 2, new home"), plus "Advisor: why that one?". This is a genuinely helpful onboarding device (q28-adv, q60-advlast).
- Plain-words confirm step: "Covers 4 spaces, money -8 (left 3), covers bonus: card" before committing (q41).
- The rival turn: red map tint, score chip, one-line toast, log on PC, and Skip (q09-riv, q13-t3).
- The break ceremony: fence icon, your animals, income, You-vs-rival bar, gazette quote. It feels like an event (q26-t5-ev1, q44-break2b).
- The inspector event card with a real trade-off (p63-S1event). Partner-zoo hint that reads your hand (p96).
- Painted action-card animals and a warm board palette. New-word popups (Extra Errand, Scavenge) appear at the moment of need (q15-hippo, q47).
- No console errors across about 60 minutes of play.
