# Campaign design: The Crown of Crown City

Data: `campaign.json` (game id `crown`; source folder `kot`). **24 chapters in 4 acts, 4 bosses, 17 twists** (v2, 19 Dec).
The first 10 chapters (ids `c1`..`c10`) are kept with their ids, so old saves still count; 14 new ones sit between them
(`a1r a1n`, `a2s a2f a2q`, `a3b a3r a3m`) and a 4th act (`a4t a4g a4x a4p a4m a4b`) goes beyond the portal.

## The journey (each chapter: one goal, one twist or handicap, 3 stars, a reward)
| Act | Chapters (boss last) | AI | What ramps |
|---|---|---|---|
| 1 Portal Night | Out of the Portal, Take Downtown, Rooftop Brawl (9 hearts, win with 4+), Market Day, Night Shift (win before round 10), **Baron Magmaw** (+3 energy) | easy, hints | one idea per chapter |
| 2 Harbor Wars | Evolution Season, Power Surge (+1 energy/round), Harbor Lights (5 monsters, boss in Downtown), Fog Horn (before round 12), Tremor Town (quake every 2nd round), **Glacyx** (never yields while healthy) | normal | events, evolutions, timed goals |
| 3 Spire of the Crown | Stolen Rolls, Blackout (shop restocks every round), Brass Beetle (boss armour, curses), Riot Squad (leader loses a star), Meteor Night (Downtown hit for 2), **Cortexa** (+2 Brainjack) | hard | stolen rolls, curses, board events |
| 4 Beyond the Portal | Through the Portal, Glass Jaw (you start at 7 hearts), Tax Season (6+ energy pays 2), Crowd Favourite (rival +1 star/2 rounds), Magmaw Gambit (rivals start with 4 energy), **Clampede, the Portal Engine** (heals 1 each turn) | hard, 3-4 monsters | thinner player head starts |

Handicaps live in `setup` (`youHp youEn youVp youCard rivalHp rivalsHp rivalsEn rivalsVp`); the "make it easier" offer
keeps them and drops the twist and one AI level. Implemented in `campaign.js` (`campSetup`, `campRound`, `campBossTurn`).

## Rewards that matter
- **Perks** (unlock type `relic`, applied at the start of every later chapter): Portal Spark +2 energy (Act 1 boss),
  Fan Club +1 star (Fog Horn), Iron Hide +2 hearts (Act 2 boss), Crown Claw a free power card (Act 3 boss).
- **Monsters** (`portrait` ids `mon-<MONS index>`): Bramblebat (Stolen Rolls), Cortexa (Act 3 boss), Clampede (finale).
  Once one is unlocked the chapter sheet shows "Play as <monster>" (saved in `ccs-story-mon`).
- Table skins (Harbor at Night, Golden Spire), card backs (Bulletin, Brass Beetle), boss portraits, titles.
- The map shows a gold coin on each chapter whose big reward (perk, monster, skin, card back) is still to win;
  the chapter sheet lists the reward and your active perks; the result screen lists what was just unlocked.

## Difficulty ramp (measured)
`node campsim.js N all normal`: the player's seat is played by the normal computer, with the perks earned by then.
Targets: Act 1 80-95% (boss ~80), Act 2 ~55% (boss ~45), Act 3 ~40% (boss ~35), Act 4 ~30% (boss ~25-30).
| Act | chapter win rates in order (boss last) | act mean |
|---|---|---|
| 1 (easy rivals, N=40) | 98 · 93 · 85 · 75 · 93 · **83** | 88% |
| 2 (normal, N=40-60) | 63 · 53 · 50 · 60 · 55 · **45** | 54% |
| 3 (hard, N=20-24) | 45 · 35 · 40 · 35 · 50 · **21** | 38% |
| 4 (hard, 3-4 monsters, N=20-24) | 58 · 29 · 29 · 33 · 42 · **25** | 36% |

Hard-AI samples are small (about ±10 points); Act 4 is harder than Act 3 once you leave its opener
(29-42% vs 35-50%). A full run takes about 25 minutes on 4 cores (`simp`: one process per chapter).

Note: `shell/gx-campaign.js` `validate()` still caps a 4-act story at 16 chapters, so it reports one problem
("needs 9-16 ... has 24"); the kit itself renders and plays any number. Raising the cap is a shell change (not done here).

## Older notes (chapters 1-10)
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
