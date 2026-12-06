# Basileia: independent fun review, round 3

## How I played
I played a copy at `/tmp/rev3/gloamwar.html?fx=1` at real speed and only tapped what was on screen. About 850 screenshots are in
`/tmp/rev3/shots` (decision points `*-dNN`, frame strips `*-fNNN` / `*-NN` every ~0.5-1.5 s).
- **Chapter 1 "Out the Back Door"**, phone (402x874, touch, safe areas 59/34 set over CDP), fresh save. Title, the 6-slide
  opening, the chapter, end screen and story. I played turns 1-2 by hand and turns 3-5 taking the lit choice, pushing when the
  risk was 56% or less. **Won on turn 5 of 7, 3 stars.** About 5 minutes of play time.
- **Chapter 5 "Anatol Bells"**, PC 1366x768, mouse, save seeded through chapter 4. Took the lit choice. **Won on turn 4 of 9**:
  the goal was met before I reached the 5 turns the brief asks for.
- **Chapter 12 "Six Lamps"**, phone, seeded. **Won on turn 3 of 7, 3 stars, 0 corruption**. The chapter ended before the 4 turns
  the brief asks for.
- **Chapter 25 in the list, "The Diavata"** (act 2), PC, seeded. Played 4 full turns and stopped at the turn 5 event. Status at
  that point: 2/9 steps, holding 1/2 walls, 3/4 nations at war, still 0 corruption.
- No console errors or page errors in any session.

## Scores
| Row | Score | Evidence |
|---|---|---|
| FUN | 5 | The chapters end before tension builds (c5 won T4/9, c12 won T3/7). Taking the lit choice every time won 3 of 3 chapters. Push-your-luck walking is the one real thrill (c1-t1-press, c1-t1-push-*). |
| CLARITY | 5 | "Camp" uses up a die and then shows up again (c1-t1-press, c1-t1-camp-again). "Bank steps / Stay hidden" never says what happens to steps already walked (c1-t2-relicphase). "Tap the die again for any die." (c1-t1-anydie). Nations are also called "themes", with no explanation (c1-03-tomap-05, c25-02-intro3). |
| TURN PACING | 4 | Rival turns take 30-77 s each (logged: c25 T1 +77 s, T2 +70 s), as a chain of map banners (c1-t2-rv2-*, c5-a-f123..f192). Each battle needs 3-5 "Continue" taps (c25-a-d21..d31). |
| DICE | 6 | Action dice read well with icon and label (c1-t1-roll-02). Battle dice tumble and have clear "hits on 5+" text (c5-a-f195). Watch dice are a nice small beat (c1-t1-walk strip). But the rival die lies outside its box (c5-a-f195), and the walk card's dice always show the same faces until they resolve. |
| GAME FEEL | 6 | Good animated beats: walk card, Victory banner, chapter-end diamonds (c1-b-d16). But the Victory banner covers the star text (c1-b-d16), and turn 2 played my dice for me with "Playing it..." (c1-t2-rv2-13). |
| TABLETOP PRESENCE | 7 | The painted map with figures, a tilted board on PC, the Furnace Road track and corruption meter all look like a real table (c1-07-t1start, c25-a-d44). Label tags overlap each other (c25-a-d44: "Muster field" under "Watchtower", "Barracks" over Psithyra). |
| STRATEGY | 4 | Taking the lit choice every time won three chapters easily. Most choices are lit-vs-obviously-worse, and battles offer at most one card or walls choice (c5-a-d34, c25-a-d49). Relief Column chose its own army moves (c1-t1-relief). |
| STORY/THEME | 7 | Short, warm, well-voiced dialogue (c1-02-open4, c1-05-start-03). Turns of fate tie choices to characters (c12-a-d15, c25-z-t5) and the story remembers them (c1-b-d16). The same flat house or mill backdrop repeats from chapter to chapter (c12-02-intro1 vs c5-03). |
| TEACHING | 5 | Each chapter adds one new idea (c5-04-now "New in this chapter"), which is good. The core loop (walk vs Watch, hidden vs banked, Camp) is never explained in play. The goal is shown 3 times before each chapter: sheet, story, briefing (c5-02-sheet, c5-04-now). |
| PHONE LAYOUT | 6 | Safe bands are clear and tap targets are 44 px or more (c1-07-t1start). The 3rd star line breaks under its diamond on the chapter sheet and the end screen (c1-04-chsel, c1-b-d16). The dice-cast banner covers half the map (c1-t1-roll-02). The "Supply road" tag hides the "Artopoli" name (c1-t1-roll-07). |
| PC LAYOUT | 6 | The status chips and side panel work (c25-z-t5). Choice cards are squeezed into narrow 2-column tiles with 5-line wraps (c5-a-d02). The fading dice-cast panel ghosts over map labels (c5-a-d02). The chapter Start button sits outside the card at the bottom right (c5-04-now). |
| TEXT READABILITY | 6 | Body text is fine. Small grey sub-lines on purple are hard to read (c1-t1-anydie, c5-a-d02). Typo "Move up to 2 armies., uses the card" (c1-t1-anydie). Act subtitle starts with the stray phrase "The themes." (c1-03-tomap-05). |
| STABILITY | 6 | No errors. But the same decision screen often came back after a click, as if the first click was ignored ("Roll dice" twice: c5-a-d15/16, c25-a-d44/45; "Take them in" twice: c5-a-d24/25). Unit counts disagree: "6 troops vs 1" then "7 standing" vs "3 standing" (c5-a-d19, c5-a-d21, c5-a-f195). |

**FUN: no.** It looks lovely and the walk-or-push gamble is fun, but every chapter I played was won by tapping the lit button, and over two minutes a turn went to watching the rival and tapping "Continue". I would not happily start another chapter.

**PASS: no.** FUN is 5 (needs 7), 12 of 13 rows are below 7, and the verdict is no.

## Findings (most important first)
1. **The lit button wins on its own, so there is no strategy.** I won c1 (T5/7), c5 (T4/9) and c12 (T3/7, 3 stars, "4 turns to
   spare") only by taking the lit choice (logs: c1-b, c5-a, c12-a; c12-a-d22). Chapter 12 asks for half the steps of chapter 1
   (4 vs 8; c12-01-sheet vs c1-04-chsel), so difficulty goes backwards. *Fix:* show the lit hint only in chapters 1-3 or on Easy.
   Tune goals so the lit-only line wins about 40% of the time on Normal: fewer turns, more steps, and rival pressure that scales
   with chapter number.
2. **The game makes my moves for me.** After I chose Camp in c1 turn 2, my two Decree dice were spent automatically ("Play Envoy to
   the Thrakans", "Play Courage of the Humble", "Playing it...") between rival moves (c1-t2-rv2-02, c1-t2-rv2-13). Relief Column
   ("Move up to 2 armies") chose both marches itself (c1-t1-relief). Cities were lost with no prompt ("You lose Boreon", "Hopeless
   defence at Lebetos"; c5-a-f123..f192). *Fix:* never spend a player die without a tap. A card that moves armies should
   highlight the legal regions and let the player pick, with an "Auto" button as the option.
3. **Turn pacing: rival turns are long and battles are tap walls.** A rival turn runs 30-77 s of banners. Battles need 3-5
   one-button "Continue" taps each. Taps that decided nothing, per turn (Roll, Continue, Skip, single-option screens):
   - c1: T1 1, T2 1, T3 3, T4 2, T5 3
   - c5: T1 4, T2 1, T3 5, T4 7
   - c12: T1 2, T2 2, T3 1
   - c25: T1 6, T2 12, T3 5, T4 11

   *Fix:* auto-advance battle rounds (as the walk card already does) and keep "Continue" only when a battle choice exists. Make
   "Roll dice" happen at turn start. Group the rival's moves into one 5-8 s summary with "show details" as an option.
4. **"Camp" and "Bank / Stay hidden" are unclear.** "Camp: keep the 1 step walked" uses up a Decree die, and then the same Camp
   button appears again for the next die (c1-t1-press, c1-t1-camp-again). The relic phase never says whether "Stay hidden" keeps
   or loses the steps walked last turn (c1-t2-relicphase). After the goal was met (8/8) the game kept offering "Climb the
   Furnace Road" with corruption costs, then a battle, before the win came (c1-b-d10..d15). *Fix:* make Camp end the walk for the
   turn without spending a die. Add one line to the hidden/banked choice ("your 2 walked steps stay counted either way"). End the
   chapter, or say "Goal met, survive to end of turn", as soon as the goal is reached.
5. **First click often ignored.** The same decision came back after a click: "Roll dice" twice (c5-a-d15/16, c25-a-d44/45,
   c12/c25 several times) and "Take them in" twice (c5-a-d24/25). *Fix:* make buttons take clicks only once their entry
   animation ends, or queue the click instead of dropping it. Add a pressed state.
6. **Layout bugs on the chapter sheet and end screen.** The 3rd star's text breaks onto its own line under an empty diamond
   (c1-04-chsel, c1-b-d16). The "VICTORY!" banner sits over the star text (c1-b-d16). The "Unlocked" box is a large empty panel
   with a glow and no item (c1-b-d16). *Fix:* use a flex row with a fixed-width icon, show the banner before the card (not on top
   of it), and hide the Unlocked box when it is empty.
7. **Map labels overlap.** "Supply road" covers the Artopoli name (c1-t1-roll-07). "Watchtower" and "Muster field" overlap, and
   "Barracks" covers Psithyra (c25-a-d44). The phone dice-cast banner covers the top half of the board while choices are made
   (c1-t1-roll-02). On PC, the fading cast panel ghosts over labels (c5-a-d02). *Fix:* place tags so they avoid each other and
   drop to icon-only when crowded. Shrink the cast panel into the tray once the dice land.
8. **Words and teaching.** "The themes." starts the act 1 subtitle (c1-03-tomap-05). "Raise the themes" in c25 means nations,
   but the game says "nations" elsewhere (c25-02-intro3, c5-04-now). Typo "Move up to 2 armies., uses the card"
   (c1-t1-anydie). "Tap the die again for any die." is unclear (c1-t1-anydie). The goal is shown 3 times before each chapter
   (c5-02-sheet, c5-03, c5-04-now). *Fix:* use one word (nation). Fix the copy. Merge the story slides and the briefing into one
   screen with the goal shown once.
9. **PC side panel is cramped.** Choice cards are narrow 2-column tiles with 4-5 line wraps and small grey text, while the panel
   has space for full-width rows (c5-a-d02, c25-a-d44). *Fix:* use full-width single-column choice rows on PC, as on phone.
10. **Numbers disagree in battle.** "Attack Marmaros: your 6 troops vs 1", then the battle shows "7 standing" vs "1 standing",
    then the dice view shows "3 standing" for the defender (c5-a-d19, c5-a-d21, c5-a-f195). *Fix:* use one unit count from
    prompt to result, and show any reinforcements as a visible "+2" step.

## What works
- The title, painted board, figures, Furnace Road track and corruption meter look like a premium boxed game (c1-00-title,
  c1-07-t1start).
- The walk-or-press-on gamble, with its live percentage and the Watch dice reveal, is tense and readable (c1-t1-push-*).
- Story writing is short and characterful. Turns of fate and "the story remembers" give choices weight (c12-a-d15, c25-z-t5,
  c12-a-d26).
- Phone safe areas are respected. Header controls start below 59 px and buttons end above the 34 px bottom band
  (c1-07-t1start).
