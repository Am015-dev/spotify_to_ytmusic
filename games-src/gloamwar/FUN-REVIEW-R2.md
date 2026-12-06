# Gloamwar: independent fun review, round 2

## How I played
- Local copy of `games/gloamwar` (copied to /tmp/rev2), real taps and clicks on what was on screen, real speed (never `?fast`, never "Skip to my turn" except once to test it). Frame strips every 500 ms during battles, rival turns and story beats.
- **Chapter 1, phone 402x874 (touch, safe-area insets 59/34 emulated through CDP)**: fresh save, Start, the opening story, then the whole chapter to the end. **Won on turn 3 of 5 with 3 stars.** 8 battles (5 defending, 1 attacking), 3 rival turns watched.
- **Chapter 5, PC 1366x768**: save seeded to ch 4, picked on the map by clicking. Played turns 1 to 5 of 9: both nations rallied, 4 battles, 2 rival turns, Kindled called.
- **Chapter 12, phone**: save seeded to ch 11. Played turns 1 to 3 of 7 with the new Lamp rule. I was found twice at 60% hunt risk.
- About 75 minutes in total. Screenshots are in /tmp/rev2/shots (`p*` = ch1 phone, `c*` = ch5 PC, `q*` = ch12 phone, `m-*` = frame strips).

## Scores

| Row | Score | Evidence |
|---|---|---|
| FUN | 5 | Walking at a 31-77% hunt risk gives real tension (p44-walk, q14, q22). Most taps go to battles I did not start and cannot steer (m-p36, p36-27, c26). |
| CLARITY | 5 | The lit move and the "pick one use" panel always show a next tap (p13-troopsdie, q18-lampface). But the Steps counter does not move when you walk (p12/p18: "Steps 0/4" after 2 walks), "−1" on every battle option is never explained, and the goal turn differs between screens (c03 vs c05). |
| TURN PACING | 6 | Rival moves arrive one at a time with a toast, a dock line and a Hold button (m-p15, m-c18). Following them is fine. But ch1 turn 2 chained 3 defence battles back to back (p33 to p41), about 12 taps of Continue / Fight / Stand. |
| DICE | 7 | Real pip dice in battle with "hits on 5+" under each side, glow on hits, re-rolls marked (p34-b-13, p40, p60). Action dice show icon + name + use (p26-roll2-09). The hunt dice popup is clear (q09-walk-09). |
| GAME FEEL | 6 | Battle minis fall over with a "−1" (p40, p60). Map pulses on march, toasts, a "Victory!" bubble (m-p61). No shake, no hit flash and no number pop when the lantern is found. Win screen is a flat parchment card (p61-29). No sound heard (headless), so sound hooks are unverified. |
| TABLETOP PRESENCE | 7 | Painted hex-region board on a wooden table, with many standing miniatures, castles, a hooded lantern token, a numbered dotted road and region banners (c06-start-11, p29-troops). Battles show the actual figures (c08-rally-15). Rival cards have an **empty art box** (q12-16, c18-rival-04). |
| STRATEGY | 4 | The real choices are walk now or wait, and take danger or lose a hero (p32-27). Army moves ("March to X, ready to strike") have no link to the ch1/ch12 goal. In battle both options often read "win 0%" (p20-rival2-23, p36-27, c26), so the choice is empty. |
| STORY/THEME | 7 | Specific and warm: a cook's boy, a crown that freezes hands, Murk's men drinking Pell's cider, forty candles, frosting glass (p06/p07, p62/p63, q03). But story is only before and after the chapter. During play, nobody speaks when a hero falls (p46) or a nation goes to war (m-c21). |
| TEACHING | 5 | "New" tags and per-chapter "New in this chapter" cards work (c05-goalcard, q04-card). Ch1 still throws army battles, cards, retreat and region loss at you with no teaching (p20/p21). "Hide the lantern" appears without being taught (q19). |
| PHONE LAYOUT | 6 | Board on top, dock below, 44 px targets, nothing under the 59/34 px insets (p27-moves). The danger meter is **cut by the right screen edge** on every board screen (p29-troops, q13). The dice-cast panel covers the board (p26-roll2-09). |
| PC LAYOUT | 6 | A real wide layout: big board, side dock with goal, stars and last moves (c06-start-11). Option text **spills out of its button** into the next one (c07-roll-11, c45-help, c42-kindle-03). The battle modal hides the board you are fighting on (c26). |
| TEXT READABILITY | 7 | The DOM check found no visible text under 13 px on the screens I sampled. Rival card body text looks about 12 px (q12-16) and the "Rival card" pill sits under the toast. |
| STABILITY | 7 | No page errors, no stuck states in about 75 minutes. Wrong highlights: lit "Stand and fight" at win 0% (p22-battle2-15, p38), lit "Fight without a card" at 0% (c26). Goal turn mismatch (c03 vs c05). Internal term "Character" leaks (q08). |

**FUN: no.** The lantern walk is a real push-your-luck heart with a lovely table and a specific story, but most of a turn goes to tapping through battles you neither chose nor can win, so a first-timer stops deciding and starts clicking Continue.

## Findings, most important first

1. **Defence battles take over your turn and offer no real choice.**
   - Seen: in ch1 turn 2, my one march set off three rival attacks in a row (Hallowmead, Ferrystone, Whisperwood). Each battle asks four times: card or no card, Continue, Stand or Retreat, Continue. Often both options read "win 0%".
   - Screenshots: m-p36.png, p36-27.png, p33-23.png, p38.png, c26.png.
   - Why it hurts: this is the "spreadsheet / tap-tap" verdict again. About half my taps in ch1 were battle confirmations with no decision, and they pull attention away from the lantern, which is the actual goal.
   - Fix:
     - Resolve a hopeless defence (win < 10% and no card can change it) in one beat: the minis fall, one toast "Ferrystone falls (1 lost)", and nothing to tap.
     - Ask for a battle card only when it moves the win chance by at least 15 points.
     - Merge "Continue" + "Stand or Retreat" into one screen. Show round results above the two buttons.
     - Cap rival attacks at 1 per rival turn in act 1.

2. **The recommended (lit) move is sometimes a bad move.**
   - Seen: "Stand and fight · win 0%" lit gold above "Retreat · no troops lost" (p22-battle2-15, p38). "Fight without a card · win 0%" lit over Staff of Light (c26). In ch12 the lit move was "March to White Citadel" while the goal was walking the lantern (q13).
   - Why it hurts: the game teaches the player to trust the highlight, then the highlight throws troops away or ignores the goal. That damages both trust and learning.
   - Fix: score the lit move against the chapter goal plus survival: never light an option with win < 20% when a no-loss option exists. In lantern chapters, light Walk whenever hunt risk is ≤ 50%.

3. **Army play is unconnected to the chapter goal (strategy 4/10).**
   - Seen: in ch1 and ch12 (goal: walk the lantern) the Troops and Rally dice could only "March to X, ready to strike, but exposed", raise troops or rally nations. None of these changes the hunt or the steps.
   - Screenshots: p12-after-05.png, p29-troops.png, q16.png.
   - Why it hurts: three of my four dice each turn were filler. Marching exposed armies only invites the battles from finding 1.
   - Fix: give armies a goal effect in lantern chapters. For example, an army next to the lantern's region removes 1 hunt die, or a won battle on the road gives −1 danger. Show that effect in the option text ("…and the hunt rolls 1 die fewer").

4. **The Steps counter does not move when you walk; walk/rest/hide is never explained.**
   - Seen: "Walk the lantern: one step nearer". After two unseen walks the bar still read "Steps 0/4" (p12-after-05, p18-after2). It jumped to 2/4 only at the next turn's "Rest at Glimwash: start a fresh walk, but the hunt sees you" (p24-battleend-13). "Hide the lantern" appeared once without explanation (q19).
   - Why it hurts: the core action shows no immediate result, and Rest reads like a penalty. A first-timer cannot tell what moves them toward winning.
   - Fix: move the lantern token and fill the step pip the moment Walk succeeds (show pending steps in a lighter colour if they bank later). Rename Rest to "Bank 2 steps (the hunt sees you)". Teach Hide in one bubble the first time the lantern is revealed.

5. **The goal turn differs between the chapter screens.**
   - Seen: the ch5 map card and the goal box say "by the end of turn 9" (c03-ch5intro, c05-goalcard). The story text on the same card says "by the end of turn 11" (c05-goalcard).
   - Why it hurts: it is the one number a player plans around, and it breaks trust.
   - Fix: generate the turn in the story paragraph from the same chapter data field. Run a check over all 60 chapters.

6. **Rival cards show an empty art box.**
   - Seen: a blank pink rectangle fills most of each rival card (The Coil, The Steppe Horde, Sniffing Hounds, Wolves at the Gate).
   - Screenshots: q12-16.png, c18-rival-04.png, m-p32.png, m-p36.png.
   - Why it hurts: it is the biggest object on screen during the rival's turn, and it reads as unfinished. "Not like a real board game" again.
   - Fix: fill it with art. Until then, remove the box and show the card as a compact banner with the faction icon at 64 px.

7. **No story during play.**
   - Seen: Hobb (a named companion) "falls" as a one-word toast (m-p46 "Hobb falls"). Riverfolk going to war, the Wraith-Marshal arriving and Orrin the Kindled rising are all dock log lines (m-c21, c42-kindle-03).
   - Why it hurts: the writing is good but sits only before and after the board, so the middle feels like systems with no story.
   - Fix: give these moments a one-line portrait bubble from Orrin, Hobb or Pell at the token where they happen (UI-BAR 10). Make a hero falling a 2-second beat with portrait and line: those are the moments people remember.

8. **Danger meter cut by the screen edge on phone.**
   - Seen: the top-right "Danger x/12" track runs past x = 402 on every board screen.
   - Screenshots: p29-troops.png, q13.png, p32-27.png.
   - Why it hurts: danger is one of the two lose conditions, and part of its track is invisible (UI-BAR 9).
   - Fix: shrink the meter to fit, or put it under the Kiln Road bar at full width.

9. **PC option text overflows its buttons.**
   - Seen: in the side dock, the 2nd and 3rd option titles and their sub-lines spill over the button borders ("Walk the lantern … finds it 31% · Hero die" crosses into the next button).
   - Screenshots: c07-roll-11.png, c45-help.png, c42-kindle-03.png, c34.png.
   - Why it hurts: it looks sloppy and the options become hard to scan.
   - Fix: let secondary option rows size to their content (min-height, no fixed height), or drop the "· Hero die" suffix, since the die icon already says it.

10. **"−1" on every battle option is unexplained, and win percentages read as a spreadsheet.**
    - Seen: "win 0% · −1", "win 50% · −1" under every battle choice (c08-rally-15, p20-rival2-23).
    - Why it hurts: a first-timer cannot guess what −1 means (troops? cards?). Rows of percentages are the "spreadsheet" the owner rejected.
    - Fix: replace them with plain odds words and an icon ("Likely win", "Long shot", "Hopeless"). Keep the exact % in the "?" help. Spell out the cost ("costs this card").

11. **Ch1 asks for 8 battles and 4 systems in a 5-turn tutorial chapter.**
    - Seen: the "Out the Back Door" win screen unlocked "Action dice, The Lantern" (p61-29). Before that I had already met battle cards, retreat, region loss, rallying nations, raising troops and the rival's cards (p13, p19, p20, p22).
    - Why it hurts: the chapter's own goal is "walk 4 steps", yet the board shows the whole war at once. Owner verdict: "confusing".
    - Fix: in ch1, turn off rival attacks and the Troops/Rally faces (Hero, Card and Any only). The lantern and the hunt are the whole lesson. Bring armies in ch2 as the "Next: Armies" line already promises.

12. **Win is flat, and ch1 is too easy to feel earned.**
    - Seen: won on turn 3 of 5 with danger 1, 3 stars. Danger 2 or less still counted as a star. The win card is a plain parchment card with a collapsed "Unlocked (6)" disclosure (p61-29).
    - Why it hurts: there is no peak at the end of the session, and the unlocks (the "growth across sessions" line) are hidden behind a tap.
    - Fix: show unlocks open, as 2-3 big icons that fly into a camp shelf. Add a short Orrin line plus a confetti/light burst from the lantern token. Tune ch1 so 3 stars needs at least one risky walk.

13. **The lamp rule's story and mechanic disagree, and internal terms leak.**
    - Seen: the ch12 story says each lamp "is one mouthful the Crown doesn't take" (a danger reducer) (q04-card). The rule is "a lamp turns one die to any face". The confirm toast says "A Lamp of Dawn turns a die to Character" (q08). The Troops face is called "Make it March" in the lamp picker (q18-lampface). The road is "Kiln Road" in the top bar but "Ashen Road" on The Coil card (q12-16).
    - Why it hurts: small, but each one makes the world feel generated rather than authored.
    - Fix: rewrite the ch12 blurb to match the rule ("a lamp lets Orrin choose the road: turn any die to any face"). Rename Character to Hero and March to Troops in all player text. Use one road name.

14. **The dice-cast panel covers the board and needs a "My moves" tap.**
    - Seen: on phone, after Roll a large green panel covers the top half of the board. Then "My moves" / "Speed: Slow" appear (p10-roll-07, p26-roll2-09).
    - Why it hurts: one extra tap every turn that teaches nothing after turn 1 (UI-BAR 11). It also hides the rival's dice faces at the moment they matter.
    - Fix: after turn 1, animate the dice into the dock tray directly and show the rival's dice as a small row beside the danger meter.

15. **Phone safe areas pass.**
    - With 59/34 px insets emulated, the top buttons start at y about 68 and the bottom buttons end at y 840 (p27-moves, p05-ch1intro). Nothing to fix. I note it only because the bottom button edge touches the 34 px home-indicator zone exactly. Add 8 px.
