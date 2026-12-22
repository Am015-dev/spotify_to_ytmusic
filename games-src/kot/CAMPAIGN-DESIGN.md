# Journey design: Road to the Crown

Data: `campaign.json` (game id `crown`). **20 stops in 4 regions, 4 bosses** (v3, 22 Dec: the owner wanted a journey, not a chapter map).
The map is the shared kit's (`shell/CAMPAIGN.md` 5); the city is drawn in `place.js`; hooks and rules are in `campaign.js`.
Ids are the save, so they never change. Four stops that added nothing new are in `retired`, and what players won there stays won:
Rooftop Brawl (hearts goal, again in Tremor Town), Fog Horn (the clock, again), Through the Portal (Stolen Rolls again), The Magmaw Gambit (only a handicap).
The Fan Club perk moved from Fog Horn to Tremor Town.

## Difficulty (measured: `node campsim.js 20 all normal <level>`, the normal computer plays my seat, with the perks earned by then)
| Stop | 1 | 2 | 3 | 4 | 5 boss | 6 | 7 | 8 | 9 | 10 boss | 11 | 12 | 13 | 14 | 15 | 16 boss | 17 | 18 | 19 | 20 boss |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Easy, win % | 100 | 95 | 65 | 80 | 85 | 90 | 75 | 85 | 75 | 100 | 95 | 90 | 65 | 65 | 70 | 90 | 95 | 95 | 95 | 90 |
| Medium | 100 | 95 | 65 | 80 | 85 | 65 | 55 | 50 | 65 | 50 | 30 | 45 | 30 | 15 | 30 | 10 | 35 | 40 | 30 | 30 |
| Hard | 95 | 93 | 48 | 85 | 85 | 35 | 35 | 25 | 50 | 30 | 40 | 40 | 25 | 30 | 10 | 10 | 40 | 25 | 25 | 15 |

20 games per cell (Hard 1-5: 40), so about 10 to 20 points either way. Easy = gentle rivals to the end. Medium = the stops as written.
Hard = rivals one level up from region 2 on (they are already the best in 3 and 4) and no head start for anyone.
Open: region 4 is not harder than region 3 on any level (the perks add up), and Mind of the Portal is the hardest stop. The perks are strength (playbook 3.10
says never strength); they were kept because the order was to keep the stops' rules. Every head start is said on the stop card.
Handicaps live in `setup` (`youHp youEn youVp youCard rivalHp rivalsHp rivalsEn rivalsVp`). After two losses the card offers an easier game: one level down, no
special rule, at most 2 crowns.

## Older notes (numbered by the first 10 chapters, ids c1 to c10)
## Rivals and bosses
The game has three computer levels (`easy`, `normal`, `hard`) and no separate personality setting. So each `aiStyle` describes what that level's logic actually does:
- `mistakes`: easy, which is the normal logic with random errors.
- `rules`: normal, which is rule-based.
- `lookahead`: hard, which searches every keep and simulates the rerolls.

Each rival's personality comes from three things: its monster, the table setup, and its twist.

| Ch | Rival | Level / style | Personality |
|---|---|---|---|
| 1 | Shroomhulk | easy / mistakes | Sleepy brute, barely buys |
| 2 | Squidrik | easy / mistakes | Loves Downtown, yields at random |
| 3 | Boltbox | easy / mistakes | Hoards energy, then buys the first card it sees |
| **4 boss** | **Baron Magmaw** | easy / mistakes | Proud and greedy, starts rich (`boss-energy` 3) |
| 5 | Voltusk | normal / rules | Charges in and plays evolutions early |
| 6 | Squidrik (revenge) | normal / rules | Starts already in Downtown (`boss-in-city`) |
| **7 boss** | **Glacyx, the Harbor Frost** | normal / rules | Stubborn: never yields while it has 4+ hearts (`stubborn` 4) |
| 8 | Bramblebat | hard / lookahead | Saves its Brainjack for your best roll |
| 9 | Boltbox Mk II | hard / lookahead | Armoured: starts with Plated Hide (`boss-card` plated) |
| **10 boss** | **Cortexa, Mind of the Portal** | hard / lookahead | Cold schemer with 3 Brainjack tokens (`extra-brainjack` 2) |

## Difficulty curve
- **Act 1: Portal Night** (easy AI, hints on, Classic deck, 2–3 monsters). Each chapter teaches one idea:
  1. Rolling and keeping dice: a plain win against one sleepy rival.
  2. Holding Downtown: win after starting 2 turns there.
  3. Buying power cards: win after buying 2.
  4. Boss: the two ways to win (20 stars or knockout), against Magmaw with a small head start.
- **Act 2: The Harbor Wars** (normal AI, hints off, 4–5 monsters). It adds evolutions (`evo:true`) in ch 5 and the Harbor at 5 monsters (`bayOn = n>=5`) in ch 6, where the goal is a 20-star win, not a knockout. Ch 5 has no twist, so a newcomer to the act can win it.
- **Act 3: Spire of the Crown** (hard AI, Brainjack Taster `xp:'trial'`). It adds Brainjack (ch 8, no twist), Curses (ch 9) and the Crown Spire (ch 10). The final boss has a twist.
- `easier` (offered after 2 losses) drops one AI level (to `easy` in Act 2, `normal` in Act 3), removes the twist and usually removes one monster. Easier runs earn at most 2 stars.

## Twists menu (campaign only; the normal rules stay the same)
"Boss seat" = the seat whose `m` equals `setup.rival`. Apply the setup twists inside `engine.js:newGame`, after `pl` and `G` are built and before `exSetup`/`startTurn` (or in a wrapper that runs `startTurn` itself).

| id | where | Implementation |
|---|---|---|
| `boss-energy` | setup | `boss.en = param` |
| `boss-stars` | setup | `boss.vp = param` (spare; not used by a chapter yet) |
| `boss-card` | setup | After `refill()`, splice the first `G.deck` id with `base(id)===param` and push it to `boss.cards` (Keep card ids from `data.js:CARDS`, such as `plated`) |
| `boss-in-city` | setup | `G.city = boss.i` (no +1 star for entering) |
| `stubborn` | ai | `ai.js:aiYield(q,lost)`: `if(G.twist&&G.twist.id==='stubborn'&&q.i===G.bossSeat&&q.hp>=G.twist.param) return false` |
| `extra-brainjack` | setup | `boss.mb += param` (only with `xp` `trial`/`exp`) |

## Levers verified in code
- `engine.js:newGame(mode,n,mon)` reads these setup values:
  - `n`: monsters, 2–6.
  - `mon`: your monster.
  - `UI.xp`: `base`, `trial` or `exp`. Monsters 6–8 (Cortexa, Clampede, Bramblebat) need a mode other than `base`.
  - `UI.evo`: evolutions.
  - `UI.ex` (or `DEFEX`): expansions.
  - `UI.lvl`: the level, copied to each `p.lvl`.
  - In `solo` mode the human gets a random seat.
- `exp.js:EXPS` lists the `ex` keys: `cult`, `tower`, `bers`, `wick`, `cost` and `curse`. `exSetup` handles curses and costumes.
- `ui.js` title screen: computer skill `easy`/`normal`/`hard`, and Monsters 2–6.
- `ai.js` branches on `q.lvl` in `aiYield`, `aiBrainjack`, `aiMarkLvl` and `aiBuyStep`.
- Starting resources are set on each `pl` entry in `newGame` (`hp:10, vp:0, en:0, mb`).
- `UI.hints` gates the suggestion in `ui.js` (`suggestMask`).
- `setup.rival` is the one new key: the `MONS` index the campaign gives to a computer seat. It sits in `oth[0]` before `newGame` shuffles. If it equals your monster, take the next one in the pool.

## Metrics the game must expose (`metrics(G)`, h = human seat)
- `won`: `G.winner === 'P'+(h+1)`.
- `score`: `h.vp`.
- `margin`: `h.vp` minus the highest other `vp`.
- `rounds`: `G.turn`.
- `hearts`: `h.hp`.
- `kos`, `cards`, `city`: `h.stats.kos`, `h.stats.cards` and `h.stats.city`. `stats.city` counts turns started in the city (`engine.js:startTurn`).
- `cityWin` and `cardsWin`: `city` and `cards`, or 0 when not won. These gate the first star of chapters 2 and 3 on winning.
- Ch 6 has the goal `score` 20, which means a star win.
