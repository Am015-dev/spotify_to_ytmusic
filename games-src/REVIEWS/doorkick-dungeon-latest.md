# Doorkick Dungeon: strict review (2026-12-10 18:56 UTC)

- Build: LIVE https://am015-dev.github.io/spotify_to_ytmusic/doorkick-dungeon/ md5 `77dfd4d6205927ae496754b6888c4264` (same as repo games/doorkick-dungeon/index.html)
- Engines: WebKit iPhone 15 (touch taps), Story chapter 1 (2 rivals); Chromium PC 1366x768, Quick game 4 players Hard + Watch the computer. ?fx=1 in both.
- Played: title, story map, chapter brief, 3-page intro, setup, about 6 own turns + rival turns, curse on a rival, a help request, a won fight (PC), diary, menu, hint, 40 random taps. Full end screen only seen in the contact-sheet scenarios (dk-win-*): a live game to level 10 did not finish within the time cap.
- Evidence: doorkick-dungeon/doorkick-dungeon-phone-sheet.jpg, doorkick-dungeon-pc-sheet.jpg, wk-1..6 (WebKit, the worst moments).

## Scores
| | Area | Score | Evidence | Reason |
|---|---|---|---|---|
| a | Understandable turn | 6 | wk-6, wk-5 | Status line and bottom prompt always say whose turn and what next; but your hero is Old Hobb (the narrator) here, "Rookie" in the diary and Pip on PC, the centre circle switches between hero and door, and the hint says "play it" without saying which card. |
| b | Real decisions | 6 | 052-curse, pc 008 | Curse a rival, help for treasure, throw a potion to flip 1 vs 2: real choices. Most of a turn is still Ready / Kick / Loot / End turn. |
| c | Challenge | 4 | 065-random40 | 40 random taps raised me from level 2 to 3 with no error. Strongly luck-led; Story chapter 1 rivals barely threaten. |
| d | Rules consistency | 6 | wk-3 | A card that glowed as playable (Frilly Longbow) equips as "not worn" with a cut-off reason. The "Snack on a Stick" detail says "+0. 0 gold". The chapter brief says "Opponent: Pip" but the goal names Pip and Tansy. Fights, charms, help and the diary otherwise agree. |
| e | Stability | 5 | wk-2, 014-kicked | 0 console errors in about 15 minutes. But 5+ taps went dead or to the wrong control because the bottom bar and hand move 13-30px between states (Kick at 609 then 622), and tapping a card behind a coach popup opens a detail sheet that blocks the main button. |
| f | Looks like a game | 7 | phone sheet | Strong painted art, card table, door art; few useless chips. |
| g | Layout (phone) | 4 | wk-2, wk-4, wk-1 | The hand box shows about 1.2 rows of an 8-10 card hand, and row 2 sits under the bottom bar. The worn-items row clips at its top edge. The card reveal is cut off at the right screen edge, with two captions stacked over it. |
| h | Animation/camera | 5 | wk-1, wk-6, wk-5 | Revealed card flies half off-camera. "+1 Lv" pops over the discard pile, not over the hero, and overlaps the status text. The low-poly 3D door has jagged black edges and spills over the equipment row. |
| i | PC layout | 7 | pc 005/010 | Clean, readable, good scale. The opponent strip at the top is small (about 12px) and Grub sits 8px lower than the others. |
| j | Consistency | 6 | pc sheet vs pc 005 | Live PC table is bright wood with dice; scenario boards are dark planks. The strength icon swaps between sword and crossed swords. The win screen shows Pip's art when Grub is your hero. |

Gameplay avg 5.4 · Visual avg 5.8 · **Overall 5.6**

**PLAYABLE ON PHONE: no; LOOKS LIKE A GAME: yes; CHALLENGING: no**

(Phone "no": reaching row 2+ of the hand needs a hidden inner scroll, and the shifting bar eats taps.)

## Findings (most severe first)
1. **VISUAL/BUG**: Phone hand is a 125px scroll box (scrollHeight 278) showing about 1.2 rows. Row 2 is under the bottom bar: tapping "Frilly Longbow" at y=560 did nothing (wk-2). New cards like Warrior or Loophole land in invisible row 3 ("It went into your hand", but you can't see it). Fix: on phone, fan or overlap the hand in one or two fully visible rows above the bar, or shrink the board area; never nest a scroll.
2. **BUG**: The bottom bar and hand change height between states (coach shown or hidden, 1 vs 2 buttons, hand size), so buttons jump (Kick 609 to 622) and taps hit the wrong thing (014-kicked: dead Kick; 037: tapping the "hero" kicked the door). Fix: fixed-height bar and a reserved hand area.
3. **VISUAL**: The card reveal after a kick is clipped off the right edge, and "Into your hand" plus "No monster this time" sit stacked over it (wk-1). Fix: centre the reveal in the board rect; one caption at a time.
4. **RULES**: Playability glow lies. Frilly Longbow glowed, was accepted, then shows "✗ not worn" with the toast "Not worn: your race, class or sex…" cut off (wk-3). Fix: no glow for items the hero can't use; full reason ("Elves only").
5. **DESIGN**: Hero identity is muddled. Story ch.1 makes you Old Hobb the Doorwarden (the narrator portrait); the diary calls you "Rookie"; the centre circle shows your hero during setup, then becomes the door, so "tap the hero" taps the door. Fix: own hero art and name; drop target is always the bottom-left portrait, or the centre always shows the door.
6. **DESIGN**: The hint button says "A free level for you: play it" without highlighting which card (047-hint). Fix: pulse the named card.
7. **BUG**: Coach popups sit over hand cards. Tapping where "Got it" was, after it closes, opens the card detail sheet, which then covers the main button (027, 060). Fix: block input for 300ms after a coach closes, or place coaches above the board.
8. **VISUAL**: The "+1 Lv" float spawns over the doors discard pile (049, pc 010) and over the status line (wk-6). Fix: anchor it to the levelling hero's badge.
9. **VISUAL**: The 3D door model is low-poly with black jagged edges and overflows the equipment row on phone (wk-5). Fix: use the painted door card, or clip to the board.
10. **RULES/COPY**: Card data shows "1 hand. +0. 0 gold" for Snack on a Stick (032). The chapter brief says "Opponent: Pip" while there are 2 rivals. Charity tip never says the limit number on phone (PC does: "limit 5").
11. **VISUAL**: The phone status line truncates "Tansy's fight: med…" (058). The worn-items row clips at its top (051, 052).
12. **DESIGN**: Challenge is low. Random tapping progresses; the chapter 1 AI is passive. Consider making rivals curse or meddle more often in fights on Normal and above.

## What improved since the previous review
- No previous doorkick-dungeon-latest.md or SCORES.csv row exists: this is the baseline.
- (n/a)
- (n/a)
