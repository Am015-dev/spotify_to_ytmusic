# Emberclimb rules notes: the table edition

State of 22 Dec 2026, second round: every card, foe, event, relic, potion, blessing and board now follows the table game. Older notes (numbers times 8, foes converted from video-game sizes) are in the git history only.
All names, pictures and sentences in the game are ours; this file speaks of the published game in plain words and names no source site.
In the data every entry carries `pub`: 1 = published function and numbers, `'n'` or `'h'` = two public sources disagree in one detail and we chose one, 0 = ours.

## Source kinds
- RB: the publisher's own rule book (PDF, also the cards printed as pictures in it): component counts, turn, rooms, prices, ascension, keys, unlock sheet, options.
- QA: public questions and answers about single cards and rules (about 125 read).
- ST: public strategy pages: card lists, elites, potions, boss relics.
- PR: two complete play reports at the highest ascension: health and moves of foes of acts 2 to 4.
- BL: a blog series and a change list of a card set for a digital table.
- CD: a digital copy of the table game made from pictures of all cards: one table per kind of card, and the printed boards as lists of rooms and links. Read as text only, nothing of it was run or copied.
- QB: a public copy of the whole rule book (text and pictures of all 24 pages) with 324 answered questions, many answered by the makers. Read in full on 23 Dec; every rule row of coverage.json was held against it.
- MD: a change set that turns the video game into the table game: the wording of cards, relics and potions, and the foes with their health and moves. Read as text only. Used to check CD; where the two differ, see "Where the sources disagree".

## Published / ours before / ours now
| Point | Published | Ours before | Ours now | Source |
|---|---|---|---|---|
| Numbers | small whole numbers, a strike deals 1 | everything times 8 | 1, 2, 3 as printed | RB |
| Health | 10 / 9 / 9 / 9 | 80 / 72 / 72 / 72 | 10 / 9 / 9 / 9, one cube on a track | RB |
| Normal game | one set of rules | "Gentle", double health, by default | the real rules; "Easy" is a named choice | RB |
| Rest | heal 3 or upgrade | heal 12 (Gentle) | heal 3 or upgrade | RB |
| Player cards | 381 | 110 | 381 (85 / 87 / 85 / 85, 17 Curses, 22 colourless) | RB |
| Card effects | on the cards | converted by a formula | 285 different cards and the curse and status cards, all as published | RB CD MD |
| Reward deck | 2 of each common, 1 of each uncommon, 2 golden tickets; 15 rares apart | 21 cards, own mix | as published; the untaken cards go under the deck | RB |
| Relics | 58 | 19, one with a die | 58, 19 of them fire on the die or change it | RB QA ST |
| Boss relics | 20 | part of the 19 | 20; 3 shown solo, heroes + 1 otherwise | RB ST |
| Relic effects | on the cards | - | 83 with starters and solo die: effect, die face, number and price as published; one with a doubt | CD MD |
| Potions | 29, 3 per hero | 9, by chance | 29 (21 kinds), on the reward of the printed encounters | RB ST |
| Blessing | a red gift, then 1 of 3; 14 + unlocks = 20 cards | one invented event | all 20 as published; the red gift is always 3 gold and a card | RB CD |
| Solo | 2 gold and a solo die relic (4-5: 1 Block, 6: trigger a die relic) | 4 coins, no relic | as published | RB |
| Encounters | 12 / 12 / 10, +3 each from ascension 7, 4 first ones | act 1, then 3 and 2 foes | 12 / 12 / 10, +3 each, 4 first ones, one card per hero | RB PR |
| Elites, bosses | 3 elites and 3 bosses per act | act 1's re-used | 3 and 3 per act, none used twice; the harder ones as variants | RB ST PR |
| Foes | health and moves on the cards | - | 64 (some old ones were one foe with two starts): all published, versions with an own first move, the harder faces from ascension 1, 4, 7 and 10 on; three with a doubt | CD MD |
| Events | 12 / 14 / 12, +6 / 5 / 3 | 12 | 41 different events on these 52 cards, all published | RB CD |
| Players | 1 to 4, a row each | 2 at most | 1 to 4, a row each, any order of play | RB |
| Map | printed boards with shuffled tokens and printed rooms | random web | act 1: two boards of 12 rows, act 2: 9 rows, act 3: 8 rows, links as printed; tokens: dark 3 fights, 3 elites, 2 events; light 3 campfires, 2 merchants, 1 event, 1 fight; treasure rooms only where printed (act 1) | photo of the boards and tokens |
| Merchant | cards 2 / 3 / 6, first relic 1 cheaper, removal 3 | same, times 8 | 2 / 3 / 6, -1, 3 | RB |
| Keys, finale | three keys, then act 4 | open from the start, no keys | three keys, own map, two elites from ascension 11, last boss | RB PR |
| Ascension | 13 levels | 6 of our own, on no screen | 13 as printed, on the setup screen | RB |
| Unlock sheet | 1 box per boss + 1; own boxes 1, 3, 4; colourless 3; finale 5 | none | the same sheet; default is "everything open", locking is an option | RB |
| Options | Last Stand, choose your relic | none on screen | both on the setup screen, off as in the book | RB |
| Vulnerable, Weak | double; 1 less per hit; one token per attack; both cancel | same | same, and every changed hit says why | RB |
| Frail | not in the table game | on foes of act 2 | gone | RB |

## Where the sources disagree (we chose the first)
- Foe `pit-champion`: Weak and Strength; or Weak and "acts last".
- Foe `great-maw`, below ascension 7: 2 x 3, then 6; or 2 x 2, then 8.
- Foe `ember-tyrant`: "cannot gain Weak" stands in one source only.
- Relic `snake-eye`, faces 5 and 6: a Dazed (photo of the card, 27 Dec; an older list said cost 2 or 0).
- Potion `rust-oil`: 1 Vulnerable; or 2.
- Relic `red-skull` costs 9 or 8. Foe `soul-keeper` adds 2 Dazed (rule book) or 2 Slimed.

## Still ours, on purpose
- Which 9 cards per hero sit in the three unlock packs (not public). Easy mode. The story chapters with the foe `warden-captain`, and the potion `venom-vial` of the first lesson.
- The belt and the gold are one shared purse.
- Effects of the same moment (start of turn, end of turn) run in a fixed order, the best one for the player; the book lets the players order them. Targets are always chosen.
- Relics that may be kept for later and then used once (three of them) work at once here.
- A relic "for one hero" goes to the hero with the fewest relics.
- Some events that ask for a card can be declined.

## Faults found against the full book on 23 Dec, all repaired and tested (rules-test.js, last block before the modes)
| The book | Ours until then |
|---|---|
| What a card sets off waits until the card is done (a drawn-again Outburst, curling foes, a boss that rises: the rest of the hits is wasted) | ran in the middle of the card |
| End-of-turn effects in the players' order: an orb or Poison may end the fight before Wrath and Burn hurt | Wrath and Burn always first, Poison last |
| All heroes end their turn together | the first to press End took his Burns at once |
| An X card takes as much energy as you like, also 0; played by an effect X is 0 | always everything |
| Each copy of a card is a card: own target, own Weak, counted; "no more cards" stops it | same target, one Weak for both, not counted |
| Every Shiv of a volley may take another foe; one too many may be thrown or let go | all at one foe; the extra one thrown by itself |
| Junk cards go back to their own decks, not to the Exhaust pile | counted there |
| Only the marked part "acts last": the hit comes in its row's turn, the token at the end | the whole move waited |
| Poison per hit also through Block; Scry on an empty pile still counts; no token placed, nothing set off; a Shiv is no Attack card | four small misses |
| Die changers and the Fortune Die work at events | only in fights |
| An extra boss from an event ticks a box too | not counted |

## Old saves
`E.migrate` changes names of cards, foes, relics and events that no longer exist. `old-saves.json` holds 34 games of the version before 22 Dec (map, reward, rest, merchant, events, fights in all acts); `rules-test.js` loads each and plays it to the end.

## Difficulty, measured on the real rules (22 Dec, second look)
**Is it us or the game?** Compared step by step with a public copy of the rule book: act change (heal to full, nothing else is given), rewards per hero, one relic per hero from elites and treasure, rest 3 or one upgrade,
merchant (3 cards a hero, 3 relics, 3 potions, first relic 1 cheaper, one removal per hero), potion limit, Block and energy at the start of the turn, heroes act in any order and hit any row, one die a round: all as ours. No number was changed.
Two faults of ours found and fixed: (1) while a die changer was on offer, the foes' next moves were hidden, though they are printed on their cards (it cost me the warrior's boss fight); (2) a foe never showed its whole list of moves. Now both are open.
One crash fixed: Block gained from a foe's lost HP that itself deals damage could end the fight inside its own sum (act 3).
**Act 2 played by hand**, three climbs from decks the computer had built in act 1, one text table, no undo: warrior reached the Pit Champion with 10 HP and fell in round 8 with 22 of its 80 HP left; rogue reached the Soul Keeper with 7 HP and fell in round 7 with 19 of 57 left;
automaton beat the Brass Titan in round 7 with 4 HP left. From the same three starts the computer reached the boss in 34 of 36 tries and won 8.
So the rooms of act 2 are fair; its bosses ask for a deck with a plan, and the computer (and a beginner) does not build one. A stronger searching player did not do better either: the deck decides, not the turn.
**Easy** is our own named mode: double HP, 3 Healing Draughts, Rest heals 6, foes have 90 / 75 / 65 % of their HP in act 1 / 2 / 3 (moves unchanged). "First game" uses it.

**Why the monk won only 3 % (found 23 Dec).** Not a rule and not a card: with 30 tries a turn instead of 4 the same monk won 30 %, and with 4 tries but cards chosen on purpose 38 %. The computer player (1) took the rarest card on offer, which is a fair guide for
three heroes and a bad one for the monk, whose rare cards need a stance; (2) did not know that leaving Calm pays a card back, played cards that end the turn first and spent its tripling card on nothing. Now it values a stance by the hits still to come and drafts by
`src/taste.js`: what a card really adds in fights, measured the same way for all heroes (`tools/taste.js`). No HP, card or foe was changed. The other heroes gained from the better drafting too.

Simple player = `node bot.js 160 4` (4 tries a turn), 160 climbs a line, plus or minus 5 to 8 points. Good = `ONLY=.. bot.js 40 16`. Act 1 beaten / act 2 beaten / climb won. A human beginner is not measured by this.

| Heroes | Real rules, simple | Easy, simple | Easy, good (40) |
|---|---|---|---|
| warrior | 59 / 1 / 0 % | 98 / 83 / 58 % | 98 / 88 / 65 % |
| rogue | 61 / 6 / 1 % | 98 / 84 / 59 % | 100 / 98 / 80 % |
| automaton | 81 / 10 / 1 % | 100 / 94 / 73 % | 100 / 95 / 70 % |
| monk | 44 / 1 / 0 % | 95 / 71 / 38 % | 95 / 85 / 68 % |
| warrior + rogue | 34 / 0 / 0 % | 97 / 66 / 42 % | |
| automaton + monk | 24 / 0 / 0 % | 94 / 61 / 36 % | |
| three heroes | 38 / 1 / 0 % | 99 / 76 / 44 % | |
| four heroes | 20 / 0 / 0 % | 98 / 68 / 35 % | |

Random legal moves: 0 % of 160 climbs on both (`tools/laws-play.js`).

## Tests
- `node rules-test.js`: 598 checks against the published rules, then 120 whole games.
- `node force-test.js`: every card, relic, potion, event answer, blessing, encounter, elite and boss forced into at least 3 games (2,801 runs).
- `node tools/lessons-test.js` (402x874, 1366x768), `node smoke.js` (390x763, 1440x860): real taps.
- `node tools/act-taps.js` (`VW=402 VH=724`, or `PC=1 VW=2048 VH=1146`; `FIRST=1` = the big button, `HEROES=ws`, `EASY=1`, `ACT=2`): the planning player chooses, real taps carry it out, to the end of that act.
- `node tools/objects-test.js`: every object of the box on the table. `node tools/first-choice.js`: the first choice on a slow phone. `LAW=1` before act-taps.js: eye path, silent waits, empty touches.
- `node tools/tavern/look-test.js`: four sizes, nothing cut off, first draw under 150 ms.
