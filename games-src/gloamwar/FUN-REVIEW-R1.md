# Gloamwar: independent fun review, round 1

Reviewer: independent, did not build the game, changed no game code. Build: copy of `games/gloamwar/index.html` taken 6 Dec 2026, served locally.

## How I played

All moves were real taps or clicks on what was on screen, at normal speed. I never used `?fast`, turbo or game functions. Progress was seeded only to reach later chapters, and each chapter was then opened by tapping it on the campaign map.

| Session | Size | What I played | Minutes |
|---|---|---|---|
| Fresh start (localStorage cleared): title, 6-page opening story, map, chapter 1 "Out the Back Door" | phone 402x874, touch | Full chapter, won with 3 stars in turn 2. 2 battles (Ferrystone, Varrow Crossing), 2 full rival turns, 2 hunt rolls, the danger choice, the end screen and the story beat after the chapter | ~25 |
| Chapter 5 "Riverfolk Bells" (c01-c04 seeded) | PC 1366x768 | 2 full turns: story beat, intro, 2 battles (Northmarch, Varrow Crossing), rival turns, rallied Riverfolk to war, card play, help panel, "All" labels view | ~20 |
| Chapter 12 "Six Lamps" (c01-c11 seeded) | phone 402x874 | Story beat, intro, 1.5 turns: battle at Ferrystone, lantern walk, rival turn, the "rest / stay hidden" choice | ~15 |
| Text-size and inset checks | both | DOM checks (`/tmp/rev1/shots/fontcheck.js`) | ~5 |

Screenshots are in `/tmp/rev1/shots/`. A file ending in `-strip.png` is a row of frames taken about 500 ms apart.

## Scores

| Row | Score | Evidence |
|---|---|---|
| FUN | 5 | Real tension: hunt dice at 31% / 56% / 60%, "Found! +1 danger" (`p1-21-walk2-09.png`), the "take danger or lose a hero" choice (`p1-22-found-09.png`). But chapter 1 ends in turn 2 with no climax (`p1-40.png`), chapter 12 opens with the same position and the same Ferrystone battle as chapter 1 (`p12-08-auto-strip.png`), and big moments pass with no payoff (`pc-25-war-dock.png`). |
| CLARITY | 5 | The lit move and the % odds are clear (`p1-10-turn-05.png`). The chapter goal is invisible on the board: there is no war track for nations (`pc-13-09.png`, `pc-15-all.png`), the lamps from chapter 12 never appear, and rival lines are jargon ("pale Throne go to war", `p1-12-after-15.png`). |
| TURN PACING | 6 | Slow and followable: one Continue per rival move, with a banner and a dock line (`p1-25-rival-strip.png`). But it takes about 20 taps per turn for about 6 real decisions, and an auto-advance swaps "Got it" for a move in the same spot, so a late tap plays a move you never read (finding 1). |
| DICE | 7 | Large faces with icons and labels (`p1-09-roll-09.png`), hunt dice with the hit die glowing (`p1-32-walk3-09.png`), battle dice next to the troop counts (`pc-20-b-11.png`). The number needed to hit is never shown in battles, and "re-roll" is not explained. |
| GAME FEEL | 6 | Dice tumble, figures fall over, "+1" badges, a "Turn N" banner, rival card pop-ups (`p1-17-battle-strip.png`, `pc-23-march-09.png`). Two toasts often overlap the battle panel (`pc-09-rally-strip.png`), wins are silent, and nothing on the map reacts when your own move lands. |
| TABLETOP PRESENCE | 7 | It really looks like a board game: a painted hex map with castles, mountains, rivers and many miniatures (`pc-06-board-07.png`). The lantern-bearer figure does not walk on the map; progress sits on a thin top-bar track (`p1-track-zoom.png`). Battle art mixes styles (finding 3). |
| STRATEGY | 5 | There are real choices: walk vs. march vs. card, card vs. no card in battle, fight vs. retreat, danger vs. a hero. The lit "best move" can be followed every time and you still win chapter 1. Fight/retreat shows no odds, and the lit move suggested walking at a 70% find chance (`p12-14.png`). |
| STORY/THEME | 6 | The writing is specific and good (the cook's boy, the frosting glass, cider, forty candles: `p1-02-story4.png`, `p1-41-next-05.png`). Every scene has the same empty silhouette backdrop over 70% of the screen, and game events are named generically ("Gloam uses Card: turn 2", `p12-17.png`). |
| TEACHING | 5 | "New in this chapter" lines and lit moves teach as you play (`p1-07-board-09.png`). Help explains the full game ("Dawn League... 4 points... Bearers") rather than this chapter (`pc-16-help.png`). "The Company is revealed!" (`p1-23-07.png`) and "Danger 2 or less" are never explained. There are pointless taps ("Got it", "What just happened?" repeats the line). |
| PHONE LAYOUT | 7 | Board, dock and dice tray all fit at 402x874 (`p1-10-turn-05.png`). Top-bar buttons sit at y 9-53 and the primary or Next buttons at y 810-868, inside the 59 px / 34 px iPhone zones. The page does use `env(safe-area-inset-*)`, so this is likely fine on a real device but I could not verify it. Labels drift away from their highlighted region (`p1-20-post-11.png`). |
| PC LAYOUT | 6 | Board plus side dock is a real layout (`pc-08-t1.png`). The battle panel is taller than 768 px and is cut at the top and bottom (`pc-10-battle-09.png`). The board's bottom (the Kiln path) is cut off. The dock is mostly empty wood. The chapter sheet runs off the bottom (`pc-02-ch5.png`). The campaign map is a narrow phone column (`pc-01-map.png`). |
| TEXT READABILITY | 8 | DOM check found no visible text under 13 px on phone during play, and only one 13 px badge ("×2") under 16 px on PC. Dark-on-light and light-on-dark contrast is good. The top-bar subtitle is dense. |
| STABILITY | 5 | No console errors. Found: the auto-advance tap-through playing an unchosen die (`p12-07-t1.png`, `p1-39.png`), the garbage rival line "Gloam uses Card: turn 2" (`p12-17.png`), the "Turn 2" banner and line shown while turn-1 rival moves were still on screen (`p1-27-28-rival-strip.png`), labels detached from their highlight (`p1-20-post-11.png`), "Victory! The war is decided." for a 2-turn tutorial chapter, and "TITLE: Feature: Action dice" on the end screen (`p1-40.png`). |

**FUN: no** — It looks like a real board game and has real push-your-luck tension, but a first-timer gets moves played for them, can't see the chapter goal on the board, and gets no payoff when a nation joins or a chapter ends, so it still feels like tapping through captions.

## Findings, most important first

### 1. A move gets played that the player never chose (auto-advance tap-through)
- **What I saw:** Chapter 12, Speed Normal. The dice panel says "Goes on in a moment" and then advances by itself. The "Got it" button is replaced in the same spot (y 781) by the lit move. My tap on "Got it" landed on "Rally Forest Wardens", and the Rally die was spent before I had read my options (`p12-06-roll.png` then `p12-07-t1.png`: "You 3", "Last: Forest Wardens move closer to war"). The same thing happened in chapter 1, turn 2: a "Continue" tap became a used Card die and "Kingdom musters at White Citadel... Playing it" (`p1-39.png`).
- **Why it hurts:** It takes away the one thing that makes the game a game: your decision. A newcomer won't know why a die vanished.
- **Fix:** Never auto-advance into the player's own choice screen. After any auto-advance or button swap, ignore taps on the new primary button for 400 ms, and put the first move button somewhere other than where the Continue/Got it button was. Keep auto-advance for rival moves only.

### 2. The chapter goal cannot be seen on the board
- **What I saw:** Chapter 5's goal is "Bring Riverfolk and Stonehold Dwarves to war". Nowhere on the board, dock or "All" view shows those nations, where they are, or how many steps they still need. The only hint was the log line "Envoys stir Riverfolk (1 from war)" (`pc-18-card.png`, `pc-13-09.png`, `pc-15-all.png`). Chapter 12's new rule ("a lamp turns one die to any face") never shows up as a lamp, button or token (`p12-11-mine.png`).
- **Why it hurts:** The player can't plan toward the goal, which makes it "a spreadsheet": you just tap the lit button.
- **Fix:** Show the goal as tokens on the board. Put a war-track pip row (●●○) on each target nation's capital, with a glowing outline when it is the goal. Put a lamp token per lamp in the dice tray that you tap to change a die. The goal chip in the top bar should show "Riverfolk 1/2 · Dwarves 0/3".

### 3. Big moments have no payoff
- **What I saw:** Riverfolk going to war (the chapter 5 objective) showed only as "Last: Riverfolk go to war" in small grey text, and then the rival moved at once (`pc-25-war-dock.png`, `pc-25-war-strip.png`). Chapter 1 ended mid-turn: the board said "Victory! The war is decided." and then cut straight to a text list of awards (`p1-40.png`). A won battle is one green line (`p1-19-battle3-end.png`).
- **Why it hurts:** The fun rubric needs a reward every minute. These are the reward moments and they are silent.
- **Fix:** Add a 1.5-2 s board moment for each milestone. For "Nation goes to war": its regions flash its colour, its figures stand up or slide in, and you hear a horn. For a chapter win: the lantern figure walks the last step on the board, then the end card shows. Make the end screen show stars first and the unlock list folded away.

### 4. Chapter 12 replays chapter 1
- **What I saw:** Chapter 12 starts on the same map with the same lantern at Lanternvale, the same "Walk the lantern" odds (31%), and the same first battle, "Battle at Ferrystone 1 vs 2" (`p12-08-auto-strip.png` vs `p1-16-card-11.png`). Chapter 5 also re-ran the Varrow Crossing battle from chapter 1 (`pc-19-strip.png`).
- **Why it hurts:** There is no discovery across chapters, and "every chapter is the same board" will kill the 60-chapter campaign.
- **Fix:** Give each chapter its own start: a different lantern start region, rival armies placed for that chapter's story (Murk's raiders at the river in ch1, Grell's hunters near the lamps in ch12), and zoom the camera onto that chapter's part of the map. Add at least one chapter-specific board object (bells, lamps, coal carts).

### 5. Rival turns are jargon, and "What just happened?" repeats the same words
- **What I saw:** "Gloam uses Rally: pale Throne go to war". Tapping "What just happened?" gives "Pale Throne goes to war. Envoys stir Pale Throne (at war)" (`p1-13-what.png`). Other lines: "Gloam uses Card: turn 2" (`p12-17.png`), "Gloam uses Troops: brass Mages go to war" (`p1-23-07.png`). Nothing on the map points to Pale Throne.
- **Why it hurts:** The owner's verdict was "confusing". A first-timer can't tell whether the rival's move is a threat.
- **Fix:** Each rival line should say what it means for you, in 8 words or fewer, and the camera should point at it. For example: "The Throne joins the Gloam: 3 more enemy armies here" with the nation's regions pulsing. "What just happened?" should give the consequence ("their armies can now attack you"), not restate the line. Fix the "turn 2" placeholder text.

### 6. Battle art clashes, and battles hide the important numbers
- **What I saw:** Every battle shows the same real oil-painting portrait for "You" and a silver animal statue for "Rival" (`p1-16-card-11.png`, `pc-10-battle-09.png`, upscaled and blurry on PC). Rival cards use a sepia photo (`p1-26-rival-strip.png`) and a googly-eyed cartoon blob for "The Desert Kings" (`pc-23-march-09.png`), all next to a painted cartoon map. The number needed to hit is never shown (my 4s missed and 6s hit: `pc-20-b-11.png`). Troop counts and figures disagree ("3" with 4 figures, `p1-36-b-11.png`; "1" with a fallen figure, `p1-17-battle-15.png`). Fight vs. retreat shows no odds (`pc-11-battle-09.png`).
- **Why it hurts:** It breaks the tabletop illusion, and the battle choice turns into a guess.
- **Fix:** Use the map's own miniatures as the battle portraits: the commander figure for each side, drawn large. Retire the photo, portrait and statue images. Show "hits on 6" (or "5+ with card") under each dice row. Show "win chance ~40%" on Stand and fight, as Walk the lantern already does. Make the figure count match the number.

### 7. Too many taps per decision
- **What I saw:** Chapter 1, turn 1 took about 20 taps (Roll, Got it, a move, a Continue for each rival move, battle Continue ×2, card choice, stand/retreat, hunt Continue, danger choice, Next turn) for about 6 real decisions. "Got it" (`p1-09-roll-09.png`) and "Next turn: start turn 2" teach nothing (UI-BAR rule 11). Before the first board you go through 6 story pages, 2 chapter beats and an intro panel that shows the goal a third time (`p1-07-board-09.png`).
- **Why it hurts:** The fun rubric asks for a decision every 10 seconds. Here, half the taps are not decisions.
- **Fix:** Merge Roll + Got it (roll, then show the dice tray with your moves straight away). Drop the "Next turn" tap. Let rival moves play by themselves at slow speed with a 1.2 s pause each, with "Hold" to pause instead of Continue to advance. Show the chapter goal once, on the intro.

### 8. The lantern-bearer figure doesn't walk on the map
- **What I saw:** "Walk the lantern" moves a small icon on the top-bar track (`p1-track-zoom.png`). The figure on the board stays at Lanternvale with a "+1" / "+2" badge (`p1-15-carddie.png`, `p1-22-found-09.png`). When the Company is "revealed", it suddenly appears on a region border (`p1-24-07.png`). In ch12 the highlight for "Rest at Ottercrag" shows no lantern figure at all (`p12-19.png`).
- **Why it hurts:** The hero journey is the heart of the story, and it happens off the board.
- **Fix:** Show the hidden Company as a hooded "?" figure on the last known region. Each step adds a ghost-footprint token along the Kiln Road on the board. On reveal, the real figure animates from the last known spot to its true region.

### 9. Labels and highlights don't line up, and messages overlap
- **What I saw:** The "Lanternvale" label moved to a different region than the yellow highlight (`p1-20-post-11.png`). The "Coldstead" label sat on the lantern's region while the highlight was elsewhere (`p12-11-mine.png`). Two outlines overlapped on a border (`p1-24-07.png`). The "Turn 2" banner and "Gloam's move 1" line showed while turn 1's rival moves were still on screen (`p1-27-28-rival-strip.png`). Rival toasts covered the battle panel (`pc-09-rally-strip.png`). The "The Company is revealed!" scroll overlapped the rival toast (`p1-23-07.png`).
- **Why it hurts:** It looks broken, and it points the player at the wrong place.
- **Fix:** Pin region labels to region centroids in board space (so they pan with the map). Show one message at a time, queued. Hide toasts while a battle panel is open. Put the turn banner after the last rival move.

### 10. PC layout cuts things off
- **What I saw:** The battle panel is about 820 px tall in a 768 px window, with the title and Continue at the very edges and the "Skip ahead" bar cut (`pc-10-battle-09.png`, `pc-12-battle-11.png`). The board's bottom row and the Kiln path are cut (`pc-06-board-07.png`). The dock below "Last moves" is empty wood. The chapter sheet's bottom edge is off-screen (`pc-02-ch5.png`). The act subtitle is clipped under the map header (`pc-01-map.png`).
- **Why it hurts:** UI-BAR rules 8 and 9.
- **Fix:** Cap the battle panel at 92vh and shrink the portrait area on short screens. Fit the whole board to the area left of the dock, or let the camera follow the action. Use the empty dock for "Goal progress" and "Your hand". Give the campaign map a wide layout.

### 11. Help and terms don't match the chapter
- **What I saw:** Help opens with "Dawn League: unmake the Hollow Crown... or hold 4 points of Gloam cities... The Gloam: 12 danger on the Bearers" (`pc-16-help.png`). The game also calls the same thing "the lantern", "the Company" and "the Bearers", and the same side "Dawn" and "Dawn League". "Danger 2 or less" appears as a star goal before danger has been explained (`p1-04-ch1-05.png`). The end screen tags a feature as "TITLE" (`p1-40.png`).
- **Why it hurts:** It sets new players up to be confused.
- **Fix:** Make the first help page "This chapter: <goal>, how to do it, how to lose". Pick one name each (Lantern, Dawn) and use it everywhere. Explain danger when it is first shown.

### 12. Story scenes are a text box on an empty backdrop
- **What I saw:** Every story beat in all three chapters uses the same mountain silhouette filling 70% of the screen, with a small icon portrait (`p1-02-story4.png`, `pc-03-beat.png`, `p12-beats-strip.png`).
- **Why it hurts:** The writing is the best thing in the game, but the scene adds nothing, so it reads as "no story" to a skimmer.
- **Fix:** Use one painted vignette per act at least (the inn's back door, the river mill, the lamp-house), with the speaker's figure placed in it, and put the lines in speech bubbles next to the figure.

### 13. The lit "best move" is sometimes a bad move
- **What I saw:** In ch12 the lit move was "Walk the lantern: the hunt finds it 70% of the time" (`p12-14.png`), and "Rest at Ottercrag: shows where it is" was lit with no stated benefit (`p12-19.png`).
- **Why it hurts:** A first-timer trusts the lit move and gets punished. Or they learn they can ignore the game's thinking and just tap.
- **Fix:** Don't light a walk above 50%. Every option should say its benefit and its cost ("Rest: heal 1 danger, but the hunt sees you").

### 14. Possible safe-area overlap on iPhone (not verified)
- **What I saw:** At 402x874, Menu and "?" sit at y 9-53 and the story Next/Skip, Roll dice and "What just happened?" buttons sit at y 810-868, inside the 59 px top and 34 px bottom inset zones. The page uses `viewport-fit=cover` and `env(safe-area-inset-*)`, so a real device probably pads them. Playwright can't show this.
- **Fix:** Check once on a real iPhone. If they overlap, pad the top bar and the bottom dock with the inset values.
