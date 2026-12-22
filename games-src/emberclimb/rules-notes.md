# Emberclimb rules notes: the table edition

State of 22 Dec 2026. Older notes (numbers times 8, foes converted from video-game sizes) are in the git history only.
All names, pictures and sentences in the game are ours; this file speaks of the published game in plain words and names no source site.
In the data every entry carries `pub`: 1 = published rule or number, `'n'` or `'h'` = published, but a number, die face or move could not be read and is ours, 0 = ours in the same kind and strength.

## Source kinds
- RB: the publisher's own rule book (PDF, also the cards printed as pictures in it): component counts, turn, rooms, prices, ascension, keys, unlock sheet, options.
- QA: public questions and answers about single cards and rules (about 125 read).
- ST: public strategy pages: card lists, elites, potions, boss relics.
- PR: two complete play reports at the highest ascension: health and moves of foes of acts 2 to 4.
- BL: a blog series and a change list of a card set for a digital table.
- One page pointed to a code repository of a fan version; it was not opened. One wiki refuses automated reading; it was not used.

## Published / ours before / ours now
| Point | Published | Ours before | Ours now | Source |
|---|---|---|---|---|
| Numbers | small whole numbers, a strike deals 1 | everything times 8 | 1, 2, 3 as printed | RB |
| Health | 10 / 9 / 9 / 9 | 80 / 72 / 72 / 72 | 10 / 9 / 9 / 9, one cube on a track | RB |
| Normal game | one set of rules | "Gentle", double health, by default | the real rules; "Easy: double HP" is a named choice | RB |
| Rest | heal 3 or upgrade | heal 12 (Gentle) | heal 3 or upgrade | RB |
| Player cards | 381 | 110 | 381 (85 / 87 / 85 / 85, 17 Curses, 22 colourless) | RB |
| Card effects | on the cards | converted by a formula | 285 different cards: 211 published, 63 with a number of ours, 11 ours | RB QA ST BL |
| Reward deck | 2 of each common, 1 of each uncommon, 2 golden tickets; 15 rares apart | 21 cards, own mix | as published; the untaken cards go under the deck | RB |
| Relics | 58 | 19, one with a die | 58, 19 of them fire on the die or change it | RB QA ST |
| Boss relics | 20 | part of the 19 | 20; 3 shown solo, heroes + 1 otherwise | RB ST |
| Relic effects | on the cards | - | 83 with starters and solo die: 48 published, 29 with a face, number or price of ours, 6 ours | QA ST BL |
| Potions | 29, 3 per hero | 9, by chance | 29 (21 kinds), on the reward of the printed encounters | RB ST |
| Blessing | a red gift, then 1 of 3; 14 + unlocks = 20 cards | one invented event | 20 cards: 2 published, 18 ours | RB |
| Solo | 2 gold and a solo die relic (4-5: 1 Block, 6: trigger a die relic) | 4 coins, no relic | as published | RB |
| Encounters | 12 / 12 / 10, +3 each from ascension 7, 4 first ones | act 1, then 3 and 2 foes | 12 / 12 / 10, +3 each, 4 first ones, one card per hero | RB PR |
| Elites, bosses | 3 elites and 3 bosses per act | act 1's re-used | 3 and 3 per act, none used twice; the harder ones as variants | RB ST PR |
| Foes | health and moves on the cards | - | 69: 19 published in full, 35 health and most moves, 15 ours | RB PR |
| Events | 12 / 14 / 11, +6 / 5 / 2 (the box list says 51, its parts add up to 50) | 12 | 50: 13 published, 9 with a number of ours, 28 ours | RB QA |
| Players | 1 to 4, a row each | 2 at most | 1 to 4, a row each, any order of play | RB |
| Map | printed board per act with shuffled tokens, treasure row, campfires before the boss | random web | 12 rows per act with shuffled tokens; act 1 follows the printed board, the boards of acts 2 and 3 and the token mix are ours | RB |
| Merchant | cards 2 / 3 / 6, first relic 1 cheaper, removal 3 | same, times 8 | 2 / 3 / 6, -1, 3 | RB |
| Keys, finale | three keys, then act 4 | open from the start, no keys | three keys, own map, two elites from ascension 11, last boss | RB PR |
| Ascension | 13 levels | 6 of our own, on no screen | 13 as printed, on the setup screen | RB |
| Unlock sheet | 1 box per boss + 1; own boxes 1, 3, 4; colourless 3; finale 5 | none | the same sheet; default is "everything open", locking is an option | RB |
| Options | Last Stand, choose your relic | none on screen | both on the setup screen, off as in the book | RB |
| Vulnerable, Weak | double; 1 less per hit; one token per attack; both cancel | same | same, and every changed hit says why | RB |
| Frail | not in the table game | on foes of act 2 | gone | RB |

## Still ours, on purpose
- Which 9 cards per hero sit in the three unlock packs (not public). Easy mode. The story chapters.
- The belt and the gold are one shared purse; an X card spends all energy; relics that change the die are not offered in events.
- Not verified: card texts of part of the monk's commons and rares, most die faces and prices of relics, 18 blessings, 37 events in whole or part, some moves in acts 2 to 4.

## Difficulty, measured on the real rules
Nothing in the rules was changed for balance; the only lever is the named Easy mode.
- `node sim.js 80` (640 games, simple computer player) and `node sim.js 40 13` (320 games at ascension 13): no stuck game, no broken state. A climb is 106 to 272 moves, the longest fight 29 rounds.
- `node bot.js 24 16` (192 games per mode, a computer player that tries 16 ways to play each hand), three acts:

| Heroes | Real: act 1 beaten | act 2 | won | Easy: act 1 beaten | act 2 | won |
|---|---|---|---|---|---|---|
| warrior | 33 % | 8 % | 0 % | 75 % | 13 % | 8 % |
| rogue | 33 % | 0 % | 0 % | 63 % | 33 % | 4 % |
| automaton | 50 % | 0 % | 0 % | 92 % | 25 % | 4 % |
| monk | 25 % | 0 % | 0 % | 50 % | 4 % | 0 % |
| warrior + rogue | 13 % | 0 % | 0 % | 83 % | 17 % | 0 % |
| automaton + monk | 4 % | 0 % | 0 % | 50 % | 4 % | 0 % |
| three heroes | 13 % | 0 % | 0 % | 96 % | 4 % | 0 % |
| four heroes | 4 % | 0 % | 0 % | 75 % | 8 % | 0 % |

24 games per line: plus or minus about 20 points. This computer player takes cards by rarity and does not plan its deck, its way or its team, so the table is the floor, not what a person gets.

With a plan (`PLAN=6 ONLY=w,s,a node bot.js 12 100`: every card on offer is tried in quick fights against the act's boss, the best one is taken), same real rules, 12 games each: act 1 beaten 75 % warrior, 50 % rogue, 83 % automaton.
Easy with a plan (`EASY=1 PLAN=4 node bot.js 8 50`, 8 games each): act 1 75 to 100 %, act 2 25 to 63 %, one full climb won (monk). Random play (`node sim.js 40 0 1`, 320 games): act 1 beaten 0 %.
So act 1 pays for planning and needs no change. Acts 2 and 3 stay hard: no computer player has won a full climb on the real rules yet; that ending is tested by forced fights.

## Tests
- `node rules-test.js`: 148 checks against the published rules, then 120 whole games.
- `node force-test.js`: every card, relic, potion, event answer, blessing, encounter, elite and boss forced into at least 3 games (2,121 runs).
- `node tools/lessons-test.js` (402x874, 1366x768), `node smoke.js` (390x763, 1440x860): real taps.
