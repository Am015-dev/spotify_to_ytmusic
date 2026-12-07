# Basileia: Phone Edition (the new default game, 7 Dec 2026)

Owner, 7 Dec: "Basileia steps are very confusing; make it like a board game but that plays on phone, less distractions." Attempt ~12 had
104 regions, 8 nations, 4+ die types, event cards and 60 chapters of steps. This edition **fixes the game, not the screen**: a small board,
3 dice, 3 beats a turn. The old full game stays untouched as **Menu > Classic Edition** (the classic title gets a "Phone Edition" button back).

## The game in one minute
- 2 players: you (the Empire, purple and gold) against the Night Court (AI, ash and green). 14 provinces on one painted map: your capital
  Chrysopolis (gold dome) at the near edge, the Great Furnace (Kaustra) at the far edge.
- The **relic road** (8 steps, capital gate to the Furnace) runs up the left edge of the board with the Embassy figure on it. The
  **Corruption track** (0-8, skull at 8) runs up the right edge. The **Watch mat** (its dice) lies at the far edge beside the Court's dice tray.
- Your turn = 3 beats: **Roll** (tap your tray: 3 ivory dice tumble), **Place** (each die goes onto a province, the road or the Corruption
  track; the next die comes to your hand by itself; tap a glowing place or drag the die there; tap a placed die to take it back),
  **Done** (the gold hourglass). The dice then resolve in the order you placed them; then the Court rolls and places its dice one at a time.
- Win: the relic reaches the Furnace, or you hold enough provinces (8 of 14) at 3 round ends in a row (or take a champion's province).
  Lose: the capital falls, Corruption reaches 8, or the chapter's rounds run out.
- Pieces: Skutatoi (foot) and Cataphracts (horse, +1 in battle); 1-3 figures per province, no number badges. Shields are tokens.
- Cards (one use per chapter, unlocked on the ladder): Greek Fire, Call the Varangians, Patriarch's Blessing.

## Rules checklist (one assertion each in `node pe-test.js`, 28/28 pass)
Rules module: `src/pe-rules.js` (no DOM, runs in node and the browser). Chapters, AI and bots are in the same file.

| # | Rule |
|---|---|
| R1 | 14 provinces, one connected map, each touches 2+ others; the capital is 4+ steps from the Furnace |
| R2 | The side to act rolls 3 dice from its chapter's faces (the Court rolls 4 on a raid / with the Corsairs banner) |
| R3 | A Relic die goes only on the road, never past the Furnace |
| R4 | A Fortify die: your province with fewer than 2 shields, or the Corruption track when Corruption > 0 (from chapter 4) |
| R5 | March on your province: +1 Skutatos (max 3); on a full province a Skutatos becomes a Cataphract (from chapter 5) |
| R6 | March on another province: only next to your province with 2+ figures |
| R7 | The march comes from the neighbour with the most movable figures |
| R8 | All figures but one march |
| R9 | A placed die can be taken back until Done; placements that depended on it are dropped |
| R10 | An empty, unshielded province is simply taken |
| R11 | Battle dice: one per figure; Cataphract +1; each shield one defender die; a champion rolls 3 dice at +1 |
| R12 | Highest against highest; ties go to the attacker; each lost pair costs one figure |
| R13 | Taken when no defender is left: survivors move in, shields go; a failed attack goes home |
| R14 | Watch dice = chapter dice + Court eyes, +1 if the relic stands in Court land, -1 in yours, never under 1 |
| R15 | Each skull adds 1 Corruption; the Court's eyes are spent by the roll |
| R16 | At 6+ Corruption a skull pushes the relic back one station |
| R17 | The relic reaching the Furnace wins at once (no Watch roll) |
| R18 | Corruption 8 loses |
| R19 | The capital falling loses |
| R20 | Holding enough provinces at 3 round ends in a row wins; dropping below resets the count |
| R21 | Running out of rounds loses |
| R22 | The Court's Watch die adds a die to the next Watch roll (max 2) |
| R23 | Cards: once per chapter; Greek Fire burns 2 figures next to you, Varangians +2 Cataphracts, Blessing Corruption -2 |
| R24 | A nation's banner power works only while its side holds the banner province |
| R25 | Taking the champion's province wins the chapter |
| R26 | The ladder: 60 chapters; ch1-3 March + Relic dice only, 6 provinces; ch4 Fortify; ch5 Cataphracts; ch6 first card; ch8 Court Watch die; ch10 / ch14 more cards; ch12 banners and all 14 provinces; ch16 Court banners; ch20 first champion |
| R27 | The AI makes only legal plans at 3 levels, and Hard beats Easy more often |
| R28 | Same seed, same game |
| R29 | The capital's golden walls and the Furnace gate always roll one extra defender die (asserted inside R11/R19 play) |

## Chapters (progressive disclosure)
60 chapters on the same board (the 60 story chapters of the campaign retold: title, opponent and two story lines on the chapter card,
outro line on the result card). Each has its own start, goal line and ONE twist (the Court sleeps, raid, walls, storm, relic ahead, tainted,
Cataphracts both sides, swarm, short night, wild towns, exposed capital, long night, champion). Balance figures per chapter come from the
sim tuner (`node pe-tune.js`, writes `PE.BAL`). AI: Easy (noisy), Normal, Hard (no noise, looks one die ahead); the player's Rival setting
moves it one tier and Easy adds 2 rounds.

Bot sims (`node pe-sim.js 100 1 60`, 100 games per chapter and strategy, Empire bot without noise vs the chapter's Court AI at Normal):

| Ch | Twist | Balanced bot win % | Relic-rush % | Conquest % | Avg rounds | Ends (balanced) |
|---|---|---|---|---|---|---|
| 1 | sleep | 92 | 85 | 94 | 5.4 | relic 91, night 8, hold 1 |
| 2 | raidwarn | 78 | 92 | 76 | 5.2 | relic 78, capital 22 |
| 3 | ahead | 91 | 89 | 90 | 3.9 | relic 91, capital 9 |
| 4 | swarm | 87 | 85 | 87 | 8.3 | relic 87, night 6, capital 5, corruption 2 |
| 5 | storm | 82 | 82 | 20 | 8.2 | relic 82, corruption 10, night 5, capital 3 |
| 6 | exposed | 90 | 90 | 93 | 7.7 | relic 90, capital 7, night 2, corruption 1 |
| 7 | tainted | 81 | 87 | 82 | 8.1 | relic 81, night 9, corruption 8, capital 2 |
| 8 | walls | 82 | 77 | 35 | 8.4 | relic 81, corruption 14, night 4, hold 1 |
| 9 | wild | 82 | 84 | 29 | 8.6 | relic 82, night 9, corruption 9 |
| 10 | tainted | 58 | 68 | 37 | 8.3 | relic 58, corruption 31, night 11 |
| 11 | raid | 76 | 81 | 27 | 8.4 | relic 76, corruption 18, night 6 |
| 12 | short | 54 | 60 | 30 | 7.9 | relic 54, night 35, corruption 11 |
| 13 | ahead | 79 | 81 | 39 | 6.4 | relic 79, corruption 20, night 1 |
| 14 | long | 62 | 73 | 14 | 9.2 | relic 61, corruption 36, night 2, hold 1 |
| 15 | swarm | 71 | 83 | 34 | 8.1 | relic 71, corruption 19, night 10 |
| 16 | storm | 55 | 61 | 12 | 8.4 | relic 54, corruption 34, night 11, hold 1 |
| 17 | exposed | 86 | 88 | 35 | 8.8 | relic 86, night 9, corruption 5 |
| 18 | horse | 88 | 90 | 43 | 8.2 | relic 88, corruption 7, night 5 |
| 19 | walls | 81 | 77 | 42 | 8.5 | relic 81, corruption 17, night 2 |
| 20 | boss | 71 | 53 | 23 | 7.9 | relic 57, corruption 24, boss 14, night 4, capital 1 |
| 21 | tainted | 82 | 80 | 48 | 8.5 | relic 81, corruption 12, night 6, hold 1 |
| 22 | raid | 72 | 83 | 28 | 8.6 | relic 72, corruption 16, night 12 |
| 23 | short | 55 | 58 | 39 | 8.0 | relic 53, night 35, corruption 10, hold 2 |
| 24 | ahead | 81 | 87 | 47 | 6.8 | relic 80, corruption 18, night 1, hold 1 |
| 25 | boss | 53 | 48 | 21 | 8.1 | relic 41, corruption 35, boss 12, night 12 |
| 26 | swarm | 64 | 78 | 24 | 8.2 | relic 64, corruption 29, night 7 |
| 27 | storm | 38 | 50 | 16 | 8.2 | corruption 52, relic 38, night 10 |
| 28 | exposed | 64 | 69 | 23 | 8.4 | relic 63, corruption 20, night 11, capital 5, hold 1 |
| 29 | horse | 78 | 71 | 37 | 8.7 | relic 78, corruption 12, night 10 |
| 30 | walls | 76 | 70 | 18 | 8.5 | relic 75, corruption 16, night 8, hold 1 |
| 31 | wild | 73 | 77 | 18 | 8.6 | relic 73, corruption 18, night 9 |
| 32 | tainted | 67 | 65 | 23 | 8.5 | relic 66, corruption 29, night 4, hold 1 |
| 33 | raid | 76 | 73 | 27 | 8.3 | relic 76, corruption 18, night 6 |
| 34 | short | 42 | 49 | 17 | 7.9 | relic 42, night 38, corruption 20 |
| 35 | boss | 50 | 48 | 24 | 7.8 | corruption 43, relic 42, boss 8, night 7 |
| 36 | long | 51 | 60 | 8 | 8.9 | relic 50, corruption 44, night 5, hold 1 |
| 37 | swarm | 82 | 72 | 33 | 8.5 | relic 81, corruption 13, night 5, hold 1 |
| 38 | storm | 51 | 47 | 23 | 8.3 | relic 43, corruption 39, night 10, hold 8 |
| 39 | exposed | 72 | 79 | 32 | 8.4 | relic 72, corruption 19, night 9 |
| 40 | boss | 43 | 44 | 11 | 8.3 | corruption 50, relic 41, night 7, boss 1, hold 1 |
| 41 | walls | 81 | 73 | 54 | 8.4 | relic 79, corruption 15, night 4, hold 2 |
| 42 | wild | 80 | 85 | 22 | 8.7 | relic 80, corruption 11, night 9 |
| 43 | tainted | 49 | 55 | 30 | 8.2 | relic 49, corruption 43, night 8 |
| 44 | raid | 74 | 80 | 17 | 8.7 | relic 74, corruption 19, night 7 |
| 45 | boss | 57 | 54 | 27 | 7.9 | relic 42, corruption 33, boss 15, night 10 |
| 46 | ahead | 74 | 79 | 52 | 6.7 | relic 74, corruption 25, capital 1 |
| 47 | long | 60 | 63 | 28 | 8.2 | relic 54, corruption 38, hold 6, night 2 |
| 48 | swarm | 77 | 82 | 27 | 8.6 | relic 72, corruption 17, night 6, hold 5 |
| 49 | storm | 50 | 47 | 14 | 8.4 | relic 50, corruption 39, night 11 |
| 50 | exposed | 81 | 92 | 31 | 8.1 | relic 74, corruption 12, hold 7, night 5, capital 2 |
| 51 | horse | 79 | 80 | 30 | 8.8 | relic 79, night 11, corruption 10 |
| 52 | walls | 75 | 72 | 27 | 8.1 | relic 74, corruption 15, night 8, capital 2, hold 1 |
| 53 | wild | 77 | 81 | 26 | 8.6 | relic 77, corruption 17, night 6 |
| 54 | tainted | 63 | 64 | 28 | 8.4 | relic 61, corruption 27, night 10, hold 2 |
| 55 | boss | 45 | 46 | 16 | 8.1 | corruption 45, relic 36, night 10, boss 9 |
| 56 | short | 54 | 58 | 31 | 7.8 | relic 52, night 32, corruption 14, hold 2 |
| 57 | ahead | 75 | 88 | 50 | 7.1 | relic 74, corruption 22, night 3, hold 1 |
| 58 | long | 49 | 49 | 3 | 9.0 | relic 49, corruption 44, night 6, capital 1 |
| 59 | swarm | 76 | 76 | 35 | 8.1 | relic 76, corruption 18, night 6 |
| 60 | boss | 50 | 52 | 12 | 8.5 | relic 48, corruption 39, night 11, boss 2 |

Chapters 1-20 inside 35-85% (balanced bot): **14 of 20** (outside, all too easy for the noise-free bot: 1 (92%, the teaching chapter), 3 (91%), 4 (87%), 6 (90%), 17 (86%), 18 (88%)). Average win over ch1-20: balanced 77%, relic rush 79%, conquest 47% (all three strategies win; conquest is clearly weakest, and all three reviewers won by the relic).

Hours: sum over 60 chapters of avg rounds x 30 s a round / win rate = **6.2 h** for one pass at Normal. The 40-hour target is NOT met by this edition (rounds are short by design); see HOURS.md.


## Acceptance
- (a) Rules module DOM-free, 28 rules, 28 assertions: `node pe-test.js` -> 28/28. AI at 3 levels. Bot sims above.
- (b) Taps per round: the blind tester counts **5 taps a round** (roll, 3 places, hourglass; max 5 over 27 rounds); dragging is the same count.
- (c) Main screen: 2 icons (Menu, Rules) + the 3 mats on the table, no overlays: asserted by 10 table scenarios (pe-roll, pe-place, pe-lift,
  pe-relic, pe-placed, pe-back, pe-rival, pe-ch4, pe-full, pe-boss, pe-danger) at phone 390x763, small phone 375x553 and PC 1366x768,
  plus 4 window scenarios (pe-rules, pe-menu, pe-card, pe-result): 45/45 pass with the universal invariants.
- (d) Blind tester (`node pe-blind.js 3`, real touch taps, only the lit thing): wins chapters 1, 2 and 3 (retries allowed).
- (e) Monkey 1000 taps x 3 seeds (temp copy of scripts/monkey.js with executablePath, plays on through results): 3 x 1000 steps, 0 errors, 0 stuck.
  Contact sheets: proof/phone1 (phone 402x874 with --sat 59 --sab 34, 375x667, PC 1366x768), looked at.

## Casual-gamer reviews (fresh Opus reviewers; persona: 30-year-old phone gamer, no board games; real taps at ?fx=1; no explanation)
CASUAL-REVIEW-5/6.md belong to the stopped worker's series, so this edition's reviews are CASUAL-REVIEW-PE5/PE6/PE7.md.

| Round | File | Phone | Understood | Another round | Whose turn right (vs sealed state) | Their own rules summary vs real rules |
|---|---|---|---|---|---|---|
| 1 | CASUAL-REVIEW-PE5.md | 390x763 | yes | yes | 4/5 (miss: screenshot mid-rival, state already back to you) | loop, relic race, capital loss right; Corruption/Watch only after the rulebook |
| 2 | CASUAL-REVIEW-PE6.md | 390x763 | yes | yes | 5/5 | loop, both win rules, losses right; Corruption cause from the rulebook |
| 3 | CASUAL-REVIEW-PE7.md | 375x667 | **no** | yes | 5/5 | goal and relic race right; could not say why battles were won or lost |

- Round 1 fixes (10 findings, all done): reason line on a tap that cannot place, hourglass asks once when dice are unused, slower Court with bigger battle dice, defeat says how the capital fell, Corruption bars update with the skulls, Court eyes on the Watch mat, held-provinces counter, round track, Watch caption, chapter 2 warns the Court attacks.
- Round 2 fixes (12 findings): stuck battle box (a real DOM bug), result comes back from your seat, a march takes the capital's troops only when it has more, a tap on a placed die with a die in hand places there, the next die keeps the same face, slower Court, the Watch says its skulls, plain words, stacked dice fan out.
- Round 3 fixes (done after the last review, not reviewed again: the 3-round budget was used): battle rows get side colour chips plus a result line ("You take Porthmos" / "Attack on Porthmos fails"), "Pick a die first" when tapping the board with no die in hand, the skip prompt stays 7 s, placed-die markers sit above the figures, a goal icon on the card, no stray line behind the result card.
- Not fixed: story lines name places that are not on the 14-province board; the relic race beats conquest (design); same board every chapter.

**PASS rule (both 'yes' from the last two reviewers): NOT met.** Round 2: yes / yes. Round 3: no (understood) / yes (another round).
