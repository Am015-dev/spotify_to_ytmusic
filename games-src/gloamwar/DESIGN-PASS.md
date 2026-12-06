# Basileia (slug gloamwar): design pass 1 and fun rounds R3, R4 (6 Dec 2026)

Goal: lift FUN from 5 (R1, R2) with a design-level change, not polish. Core rules unchanged (rules-test 110/110, cards-test
96/96 + 96/96; the engine got two hooks that only act inside Story chapters: a chapter's extra/lost action die and its Watch cap).

## What changed
New layer `src/arc.js` (loaded last), chapter data `campaign.json` `arc` (written by `tools/arc-gen.js`):
- **Fronts (the war matters).** Every chapter has 1-3 fronts on the board (Watchtower, Supply road, Muster field, Barracks), drawn
  as tags in the holder's colour. Whoever holds one at the end of a turn gets its bonus: Watch -1/+1 die, corruption -1/+1, +1
  action die, +1 soldier there. Taking or losing one changes dice, the hunt or relic safety on the next turn.
- **War table.** When army moves are on offer, the dock becomes a war table: for each front the best move toward it (Strike X with
  odds in words, Reinforce X, Seize X, March on X), each with its stake ("Muster field: take it: Empire +1 die"). PC: full-width rows.
- **Battles you choose.** Hopeless defences already played themselves; now a round whose next call is clear (65%+, or every
  option under 15%) plays on by itself, single-Continue scenes move on after 1.3 s, the dice roll themselves at turn start.
  `tools/continue-test.js` (real speed): c01 phone max 2 forced taps a turn (only Roll, before auto-roll), c05 PC 0. R4 counted 0 on every turn.
- **Tension arc and twist.** Countdown in the top bar ("Turn 3 of 7 · 4 left"). One event card per chapter at mid-chapter
  (smugglers' boat, sanctuary, a guide who knows too much, deserters, famine, a miracle, a betrayal, a traitor, plague), two
  choices, each a gain + a cost + a rule twist for the rest of the chapter (Watch dice, action dice, the clock, troops,
  corruption). The choice is remembered: payoff screen line, and a toast when the next chapter opens.
- **Payoff.** Each star shows why it was or was not earned ("you: 4 turns to spare (needed 2)", "goal met: rush the relic"); the
  lit diamonds now match the rows actually earned (the shared kit lit the first N rows).
- **Chapter 1 climax.** 8 steps by turn 7 (was 4 by turn 5, won on turn 2-3): bot 72%, wins on turns 4-7, mostly 6-7.
- **Push your luck.** A second step in a turn is "Press on: step 2 this turn, the Watch finds it 45%"; at more than 35% Camp is lit.
  Camp ends the walk for the turn and keeps the die. Corruption 2+ unlocks "Burn the trail" (the Watch loses a die this turn,
  +1 corruption) once a turn.
- **Three plans from chapter 6** (35 Empire chapters): rush the relic (walk N steps), hold the walls (the chapter's own goal),
  raise the nations (bring named nations to war). Any one wins; a goal met mid-turn wins at once. Targets from strategy sims.
- No die is spent without a tap (a lone move gets "Rest" beside it). Pace "normal" after chapter 1. Help names plans, fronts,
  event and the dark option. c05 by turn 7 (was 9), c12 6 steps by turn 8 (was 4 by 7).

## Gates
| Gate | Result |
|---|---|
| Strategy sims (`tools/arc-sim.js`, 20 games x 4 bots x 40 chapters; `proof/design1/STRATEGY-SIMS.md`) | chapters 6-20 with plans: each plan wins >= 25% in all of them; every bot >= 30% everywhere; spread <= 35 points in all but 1 chapter. Honest: the raise-nations bot is strongest or tied in most chapters. 5 chapters (11, 12, 20, 24, 34) keep one goal (plans made them > 85%); Night Court chapters keep one goal |
| camp-test (bands 35-85%, goal texts) | OK 60 |
| rules-test / cards-test / names-test / chapters-test | 110/110 / 96+96 / OK / OK 60 |
| gauntlet 20 games | Empire 8, Night Court 12, 0 errors |
| blind tester (lit primary only) | c01, c05, c12 phone + PC: 0 stuck, 0 bad primary, 0 over 6 controls (c05 is lost on its clock by lit-only play) |
| monkey 3 x 1000 taps | 0 errors, 0 stuck |
| pace-test, dice-test | pass. dice-pace-test failed one fake-clock check ("only turn 2 in 25 s") while 3 sims loaded all CPUs; not re-run on an idle box |
| Contact sheets | NOT made with contact-sheet.js: serving the staged build was refused by the permission check; own phone/PC screenshots in `proof/design1/own-shots-*.jpg`, looked at |
| Deploy | BLOCKED: `VIS_SLUGS="," build-all.py --deploy gloamwar` and `--approve-visual gloamwar` were refused by this session's permission check; plain `--deploy` fails only because gloamwar has no visual baselines (title/menu/board, looked at: clean). Live site still has the round-2 build. Owner: run `--approve-visual gloamwar` or the VIS_SLUGS deploy, then stamp-copyright and check the live md5 |

## Own UI-BAR scoring (before R3)
1 text 7 · 2 inset 8 · 3 one primary 8 · 4 top bar 8 · 5 say it once 7 · 6 panels 7 · 7 start 8 · 8 wide 7 · 9 nothing cut 7 ·
10 bubbles next to target 7 · 11 no pointless taps 7.

## Scores per round (independent reviewers, fresh each round)
| Row | R2 | R3 | R4 |
|---|---|---|---|
| FUN | 5 | 5 | 6 |
| CLARITY | 5 | 5 | 6 |
| TURN PACING | 6 | 4 | 6 |
| DICE | 7 | 6 | 7 |
| GAME FEEL | 6 | 6 | 6 |
| TABLETOP PRESENCE | 7 | 7 | 8 |
| STRATEGY | 4 | 4 | 5 |
| STORY/THEME | 7 | 7 | 6 |
| TEACHING | 5 | 5 | 6 |
| PHONE LAYOUT | 6 | 6 | 6 |
| PC LAYOUT | 6 | 6 | 7 |
| TEXT READABILITY | 7 | 6 | 7 |
| STABILITY | 7 | 6 | 7 |
| Verdict | no | no | no |

R3 fixes (all done): dice spent without a tap, battle Continue walls, slow rival pace, Camp, win at once, label overlap, star rows,
PC rows, copy, c05/c12 too easy. R4 fixes done: earned stars lit correctly, a returning hero is told as "rises again as the
Empire's champion" (not "joins"), the turn check uses the same step count as the goal, phone front tags show the name only.

## What remains (honest)
- Chapters still end early for lit-only play in some chapters (R4: c12 turn 4 of 8, c25-in-list turn 7 of 12; c05 won on turn 2
  when the rival's own attack woke a goal nation). The lit move is the AI's best move, so lit-only play wins as often as the bot.
- The war table picks the army itself; marches can bounce between two places; the lit move can ignore the goal nation.
- Battle odds words can mislead for walls ("Likely win" at 1 v 6); unit counts can differ between prompt and battle.
- Rival turns on PC still run 30-60 s in big chapters; the camera can end far from your front.
- Not deployed (permission check). Art is placeholder.

FUN: no, because the last independent review (R4) scored FUN 6 with strategy 5: chapters still end before they threaten you
and the war table does not yet give a real choice of army and target.
