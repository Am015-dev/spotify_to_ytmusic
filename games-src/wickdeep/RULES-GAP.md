> 8 Dec 2026: superseded by the fidelity audit: RULES-TRUTH.md (independent truth list), RULES-DIFF.md (baseline diff), truth-coverage.md (current coverage), FIDELITY.md.

# Wickdeep: rules gap vs the source game

Source game = the published cooperative card-driven dungeon crawl Wickdeep is modelled on (named only as "the source game").
"Now" = read from `src/engine.js`, `src/data.js`, `src/content.js`, `src/camp.js`, `src/ui*.js` on 1 Dec 2026.
Proof: `node --test games-src/wickdeep/test/rules.test.js` (wraps the 661-check `rules-test.js` + new unit tests + a 5,000-game sim).

| Rule / feature | In the source game | In Wickdeep now | Status / plan |
|---|---|---|---|
| Initiative from 2 chosen cards | Lead card's initiative; long rest 99 | Same; ties hero before monster | DONE |
| Top / bottom use | Top of one card + bottom of the other; basic attack 2 / move 2 | Same, either order | DONE |
| Monster ability decks | One 8-card deck per monster type, reshuffle symbol | Was 9 shared archetype decks; now 20 types each with its own deck (2 reshuffle cards) | DONE (this round) |
| Monster focus / move AI | Focus = fewest moves to attack, then closest, then initiative; ranged avoid melee | Same; avoids traps; no door opening | DONE |
| Elements (6, strong / waning) | Infuse at end of turn, wane each round, consume for bonuses | Same; monsters infuse and consume too | DONE |
| Conditions (10) | Poison, wound, immobilize, disarm, stun, muddle, invisible, strengthen, curse, bless | All 10 | DONE |
| Attack modifier deck | 20 cards, x2 / miss reshuffle, rolling, advantage / disadvantage | Same; bless / curse leave after drawn | DONE |
| Shield, retaliate, pierce, push / pull, range, target N | All | All (push/pull picks best hex automatically) | DONE (push after attacker died fixed this round) |
| Area-of-effect patterns | Printed hex shapes | `all` (all adjacent) and `splash` only | PARTIAL: no arbitrary shapes |
| Loot, heal, summons | Loot N, heal ally, summons act before owner | Same; monster summoners and ally-healing monsters added this round | DONE |
| Short rest vs long rest | Short: random loss, may redraw for 1 HP. Long: choose loss, heal 2, refresh items | Same | DONE |
| Exhaustion | 0 HP or cannot play 2 / rest | Same; lose cards to negate damage | DONE |
| Lost / persistent cards | Lost mark, persistent bonuses with charges | Same | DONE |
| Line of sight | Corner to corner | Centre to centre with nudges | PARTIAL (interface shortcut) |
| Obstacles, traps, hazardous / difficult terrain | All | Pillars, traps, brine (hazard), rubble (2 moves) | DONE |
| Doors / room reveal | Open on entry, monsters spawn | Same | DONE |
| Flying / jump | Ignore terrain | Same; burrowers move like flyers | DONE |
| Boss specials | Special 1 / 2, immunities | 4 bosses with 2 specials and immunities each | DONE |
| Elite vs normal, stats by scenario level | Printed table per type, levels 0-7 | Per-type formula, elite x1.6 HP +1 hit | PARTIAL: formula, not hand-tuned tables |
| Monster traits | Flying, ranged, shields, retaliate, poison, heal, summon, pierce | All present (20 types) | DONE |
| XP, levels 1-9, level-up card pick | Thresholds 45..500 | Same | DONE |
| Perks (modifier deck upgrades) | Class perk list, goal checks | 7-10 per class, 3 checks = 1 perk | DONE |
| Gold, shop, equip slots | Head / body / legs / 2 hands / small | Same, 42 items, sell for half | DONE |
| Item variety | Many unique effects | 42 items: + pierce, poison / wound / stun / pin / muddle on hit, push, bless, all 6 elements | DONE (M2) |
| Secret battle goals | Pick 1 of 2 | Same, 10 goals | DONE |
| Scenario goals and special rules | Kill all, boss, loot, escape, survive, objectives | All six kinds | DONE |
| Campaign map, unlock paths, branches | Branching campaign | 25 scenarios, 4 acts, 5+ branches | DONE |
| Difficulty levels | Easy / normal / hard / very hard | Easier / Normal / Harder | DONE |
| Save / load | Campaign sheet | localStorage (campaign + mid-scenario) | DONE |
| Monster variety per scenario | 3-4 types usual | Was 2; now 3+ with 3 heroes in every scenario | DONE (this round) |
| Monsters window | Monster stat cards on the table | Monsters window: stats, traits, this round's card, cards left | DONE (this round) |
| Retirement, personal quests, town events, prosperity, enhancements | Full campaign layer | None | MISSING |
| Unlockable classes beyond the starting 4 | Yes | 4 classes only | MISSING |
| Card enhancements (stickers) | Yes | None | MISSING |

## Remaining MISSING / PARTIAL, in plan order
1. Printed AoE shapes. 2. Town events / prosperity / retirement / personal quests. 3. Hand-tuned per-level stat tables.
4. Card enhancements. 5. Extra unlockable classes. LOS corner tracing and stat tables stay interface shortcuts.

## Desk + town round (1 Dec 2026, later)
| Town layer: prosperity, reputation, town events, personal quests | Yes | `src/town.js` (+ `test/town.test.js`): prosperity 1-9 (wins, boss wins, quests, events) restocks the shop; reputation -20..20 changes shop prices and gates event choices; 12 town events (2 choices each) after every won scenario; 8 personal quests, one per hero, paying gold, perk checks and prosperity, then a new quest. Town panel + event card on the campaign map (`ui15.js`), `?scn=wd-town` | DONE |
| Table on PC | Hero mats, initiative track, element board and monster stat cards all on the table | `ui14.js` desk layout: all four always on screen at 1100px+ with a mouse | DONE |
Still MISSING: retirement, unlockable classes, card enhancements, printed AoE shapes.
