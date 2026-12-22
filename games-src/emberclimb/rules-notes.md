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
- MD: a change set that turns the video game into the table game: the wording of cards, relics and potions, and the foes with their health and moves. Read as text only. Used to check CD; where the two differ, see "Where the sources disagree".

## Published / ours before / ours now
| Point | Published | Ours before | Ours now | Source |
|---|---|---|---|---|
| Numbers | small whole numbers, a strike deals 1 | everything times 8 | 1, 2, 3 as printed | RB |
| Health | 10 / 9 / 9 / 9 | 80 / 72 / 72 / 72 | 10 / 9 / 9 / 9, one cube on a track | RB |
| Normal game | one set of rules | "Gentle", double health, by default | the real rules; "Easy: double HP" is a named choice | RB |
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
| Events | 12 / 14 / 12, +6 / 5 / 2 | 12 | 41 different events on these 51 cards, all published | RB CD |
| Players | 1 to 4, a row each | 2 at most | 1 to 4, a row each, any order of play | RB |
| Map | printed boards with shuffled tokens and printed rooms | random web | act 1: two boards of 12 rows, act 2: 9 rows, act 3: 8 rows, links as printed; tokens: dark 3 fights, 3 elites, 2 events; light 3 campfires, 2 merchants, 2 treasures | CD |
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
- Relic `snake-eye`, faces 5 and 6: your next card costs 2 or 0; or a Dazed.
- Potion `rust-oil`: 1 Vulnerable; or 2.
- Relic `red-skull` costs 9 or 8. Foe `soul-keeper` adds 2 Dazed (rule book) or 2 Slimed.

## Still ours, on purpose
- Which 9 cards per hero sit in the three unlock packs (not public). Easy mode. The story chapters with the foe `warden-captain`, and the potion `venom-vial` of the first lesson.
- The belt and the gold are one shared purse; an X card spends all energy.
- Orbs and the Block-hits power at the end of the turn aim by themselves at the weakest foe.
- A relic "for one hero" goes to the hero with the fewest relics.
- Some events that ask for a card can be declined.

## Old saves
`E.migrate` changes names of cards, foes, relics and events that no longer exist. `old-saves.json` holds 34 games of the version before 22 Dec (map, reward, rest, merchant, events, fights in all acts); `rules-test.js` loads each and plays it to the end.

## Difficulty, measured on the real rules
Nothing in the rules was changed for balance; the only lever is the named Easy mode. Each cell: act 1 beaten / act 2 beaten / climb won.
- quick: `node bot.js 100 16`, tries 16 ways to play each hand, takes cards by rarity (100 games per line, plus or minus 10 points).
- plan: `PLAN=6 node bot.js 24 60`, tries every offered card in quick fights against the boss of the act (24 games, plus or minus 20).
- Easy: `EASY=1 node bot.js 48 16` and `EASY=1 PLAN=4 node bot.js 12 50`.

| Heroes | Real, quick | Real, plan | Easy, quick | Easy, plan |
|---|---|---|---|---|
| warrior | 52 / 4 / 2 % | 75 / 8 / 0 % | 94 / 46 / 4 % | 92 / 25 / 0 % |
| rogue | 47 / 6 / 1 % | 46 / 4 / 0 % | 77 / 31 / 13 % | 92 / 58 / 17 % |
| automaton | 58 / 9 / 1 % | 88 / 33 / 4 % | 98 / 46 / 27 % | 100 / 75 / 42 % |
| monk | 31 / 1 / 0 % | 46 / 0 / 0 % | 50 / 6 / 0 % | 92 / 42 / 17 % |
| warrior + rogue | 24 / 0 / 0 % | 29 / 0 / 0 % | 90 / 27 / 6 % | 100 / 33 / 8 % |
| automaton + monk | 9 / 0 / 0 % | 25 / 0 / 0 % | 73 / 15 / 4 % | 92 / 0 / 0 % |
| three heroes | 28 / 0 / 0 % | 50 / 0 / 0 % | 94 / 21 / 0 % | 100 / 50 / 25 % |
| four heroes | 11 / 0 / 0 % | 17 / 0 / 0 % | 90 / 19 / 0 % | 83 / 0 / 0 % |

First full climbs won on the real rules: warrior 2, rogue 1, automaton 1 (quick) and automaton 1 (plan). No computer player has won one on the real rules with two or more heroes; they do not plan as a team, so this is the floor.
`node sim.js 80` (640 games) and `node sim.js 40 13` (320 games at ascension 13): no stuck game, no broken state.

## Tests
- `node rules-test.js`: 311 checks against the published rules, then 120 whole games.
- `node force-test.js`: every card, relic, potion, event answer, blessing, encounter, elite and boss forced into at least 3 games (2,801 runs).
- `node tools/lessons-test.js` (402x874, 1366x768), `node smoke.js` (390x763, 1440x860): real taps.
- `node tools/act-taps.js` (`VW=402 VH=724`, or `PC=1 VW=2048 VH=1146`): the planning player chooses, real taps carry it out, act 1 to its end.
