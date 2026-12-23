# Emberclimb: engine split, both extras in (23 Dec, evening)

**Laws, not measured again:** the shared tool plays the First game, which never uses extras; its screens did not change, the numbers of the morning (below) stand. With all extras on: random touches won 0 of 40 climbs on Easy.

1. **In:**
   - `engine.js` split into 10 files by subject, 123 to 14 KB; the split changed no line of the joined code. With "Base box only" 8 climbs of random moves are state for state those of the old engine.
   - Four switches, two touches from the title, remembered: **the claw pack** (9 claw cards, claw die), **shiny pieces** (28 foils, clear keys, mats, bag, metal coins; look only), **fallen bosses** (Ooze King, Sentinel, Wraith, Gunner; 132 different cards, two new tokens), all three on; **the Giver's climb** (6 new bosses, then the Giver) is offered under Options, How long.
2. **Missing, and why:** no card text, die face, hero number, boss or token rule of the two boxes is public (searched again twice). Of the 31 rows of both boxes 26 are "ours", 3 "in", 2 "not public", 0 "missing". Not public and not built: new relics, potions, events, encounters and maps of the second box. Not built on purpose: blank cards, 92 acrylic tokens. Cards and figures borrow pictures; 158 prompts are ready.
3. **Really played by touches:** All extras on, Easy. Phone 402x724: the Wraith won a whole climb of three acts (543 touches). Laptop 2048x1085: the Sentinel played four climbs to the end and lost all four, in act 1, 2, 2 and at the boss of act 3 (1,216 touches), so the tap tool says FAIL there; no error, nothing stuck, no broken state. Both on a build a few card texts and two card effects older; 11 touches in all had to wait 7 to 9 s until a boss sign or the enlarged picture was gone. The switches at both sizes. The Giver's climb was only started by touch; the computer played it. A fault found this way and repaired: on the phone the extras button lay under the bottom row once all was switched off.
4. **Numbers:** 598 rule checks and 120 games, 65 checks of the extras, 130 games with extras and 40 with random touches, 3,267 forced runs, 10 lessons at two sizes, smoke: all pass. Wins of the simple computer player on Easy, 40 climbs each: Ooze King 70 %, Sentinel 70 %, Wraith 80 %, Gunner 75 % (Automaton with the claw pack 60 %); the Giver's climb 33 to 79 %, 24 each. Real rules with extras: 0 of 20 mixes won. The new heroes are a little stronger than the old ones (38 to 73 %).
5. **The owner could photograph:** if he has the crowdfunding pack, the 9 claw cards front side, the six faces of the claw die and the foil cards; then our versions can be replaced by the printed ones. The second box is not out before 2027.
**Open:** build-all.py was not run (the publishing run has it). On a phone on its side the extras button needs a scroll. Humans have not played this.

---

# Emberclimb: base box complete, monk, phone table, first choice (23 Dec)

**Law 1, the eye stays: kept on the phone except the median, not kept on the laptop, by the shared measurement.** `scripts/measure-laws.js` (random touches, from the middle of the line): phone 402x724 median 200 px (aim 181), 0 far, longest 340; laptop 2048x1146 median 514 px (aim 350), 2 far (I lift the card at the far left, then press End turn). A player who plays to win (own tool, whole act 1, measured from the edge of the line): phone median 94 px (one hero) and 132 (two), laptop 141 and 174, 0 far in all four games.
Checked with another worker's settings for the same tool (Real rules, the speaker's slip counts as the line), old build against new: laptop 21 far to 3, median 545 to 514; phone 3 far to 3, median 199 to 183; silent moments 5 to 1.
**Law 2, always clear what next: kept with my settings, one covered line with the other worker's.** 0 silent of 70 waits (shared tool), 0 of 797 (own games). A stranger named the right touch in 10 of 10 pictures, unsure in one; that one was repaired afterwards and not shown again.
**Law 3, random taps lose: kept.** Random 0 % on Normal, 0 % on Easy (40 games each; own count 160 climbs each: 0 and 0). The game names no best move; the simple computer player stands for "always the hint": 0 % on Normal, 51 % on Easy. Touches without a choice 24 % (under 25).
**Law 4, nothing missing: kept.** Base box 190 rows: 183 in, 6 ours, 1 not public, 0 part, 0 missing.

## What changed
- **The 41 half rows** were compared with the whole public rule book and its public questions. Main faults repaired: triggers wait until the card is done, a copy has its own target, order at the end of the turn, two-part foe moves, choice of a target for every orb and Shiv, X cards ask how much, event dice can be changed. All faults: `emberclimb/rules-notes.md`.
- **Monk:** neither a rule nor a card was wrong. The computer player took the rarest card and did not understand stances. It now drafts by measured card values and values a stance by the hits still to come. No HP, foe or card was changed.
- **Table:** choices of foe, hero and orb stand right above the hand; seven cards and more lie in two rows on the phone; on the laptop Shivs, relics, potions and End turn moved to the hand; the shop with two heroes fits the phone (Leave used to cover "Remove a card"); long event results keep Continue on the screen; five rare cards fit. The painted tavern look is unchanged.
- **First choice:** on a slow phone (1.6 Mbit) after reading the title for 2.5 s, all three cards with pictures after 0.8 s (before 1.5 s). Tapping at once is not faster (2.9 s, before 2.7 s, measured once).
- A crash was found and repaired: a row attack whose first hit ended the fight.

## Checks
598 rule checks, 120 whole games, every card, relic, potion, event and foe forced, 28 objects, smoke, lessons at two sizes, look test at four sizes: pass.
- **build-all.py emberclimb --quick: did not run.** guard.py stops it for every game: three faults in thornbound (kit.js grew, two override layers), not touched. Emberclimb's own guard fault (engine.js over 120 KB) is repaired.
- **phone-check.js, started by itself: 2 of 6 situations pass** (both upright phones). Red: phone on its side, turning, old save. Before this work 1 of 6 passed, with the same kinds of fault.

## Open
Phone on its side is crowded. Three and four heroes: the shop scrolls, small figures. The order of effects at the same moment is fixed instead of chosen, and relics that could be kept for later work at once. Humans have not played this build.

1. **In:** the whole base box, 183 of 190 rows with test or source; x1 and x2 are only counted, nothing of them is offered.
2. **Missing, and why:** how the 113 tokens split over the kinds is printed nowhere public. Six rows are our own design: tavern things instead of cubes, no sleeves, one shared purse and belt (2 rows), fixed order of effects (2 rows).
3. **Really played by touches:** two whole climbs of three acts, won with the automaton on Easy (714 touches at 402x724, 533 at 2048x1085, on a build a few layout steps older); act 1 on Easy on the near final build at both sizes with one and with two heroes, all four won.
4. **Win rates on Easy, simple computer player, 160 climbs:** monk 38 % (before 3 to 4 %; aim 35), warrior 58, rogue 59, automaton 73, two heroes 36 to 42, three 44, four 35. Real rules: 0 to 1 % whole climbs, act 1 20 to 81 %.
5. **The owner could photograph:** all tokens of the box sorted by kind and counted; the contents of the unlock packs of each hero.
