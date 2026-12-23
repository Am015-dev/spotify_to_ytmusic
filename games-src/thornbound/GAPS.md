# GAPS - what is still missing for a faithful The Thornbound Throne

Base-game multiplayer is essentially COMPLETE (rules from the official rulebook; all faction decks, tactics, favours, locations and 51 Kingdom Cards read from the publisher's public card library). The gaps are below, most important first.

## 1. Solo mode: closed 23 Dec 2026
Built from the published solo rule book: rules in SOLO-RULES.md, state of every row in coverage.json. Our own: 12 wish and 12 plan cards (their faces are only partly pictured in public) and the fixed order when several texts fire at once.

## 2. Small unknowns in the base game (non-blocking, all marked ASSUMPTION)
- Printed starting Hand Size on each Player Board (assumed 6). Source: Player Board photo (top-left Hand Size marker arrow) or rulebook p.7 diagrams.
- Trait icon naming: shield = Invulnerable, helmet = Resilient, map = Pathfinder (inferred). Source: Rules Reference Sheet (trait/icon legend) or rulebook p.40-43 glyph font.
- Votes = gavel icon and Lore = scroll icon: inferred from card text; very high confidence.
- Necropolis exact shuffle/draw flow ("Shuffle your Discard Pile and draw up to three cards") and Grand Joust / Dead King's Gaze edge wording: need the FAQ or a rules reference sheet.
- Interaction details a rulebook FAQ would cover: Herald removed by Retreat vs Herald Reward timing; Deploy tokens counting as "Influence in Supply" (rulebook says no); what "Your Supply" means for Supporters on the Dead Lamp-style card; whether Wax Pretender can copy a Favour that needs the disc's use; ordering of "before claiming rewards" triggers. Source: the catalogue site's rules forum / the "Reference Sheets" (2 included in the box) / Teaching Guide / Strategy Guide (source kept in the private research repo).
- Number of Influence tokens vs. Reserve being unlimited: use proxies (stated).
- Player-count restrictions: a search snippet says 2p = Nobility+Clans and 3p without Gathering; not in the rulebook text I read. If the user owns the game, check the Teaching Guide / box back for per-count recommendations.
- Faction card flavour-based Heir/etc. names are intentionally not captured (new original names used).

## 3. Not in scope (but present in publisher library)
First original expansion: 15 extra Kingdom Cards, 4 extra character pieces, 4 extra creature pieces, a tower tile, 20 Boon tokens, night-side Map tiles. A second original expansion also exists. If wanted, source = the first expansion's rulebook (source kept in the private research repo).

## 4. Art/assets
No publisher art is included or needed; the game needs original art. Card layouts are described only via data fields.

## 5. Verification debt
- Basic decks were verified numerically for Clans (all 14) and Nobility (cards 5-8, 13-14) plus all four Heirs; the rulebook says all four are identical. If spare time: view remaining Uprising/Gathering basic cards (cards 1-12) to confirm.
- Votes/Lore icon counts on Advanced cards were read from images at reduced resolution; re-verify against the physical cards (cards.json -> factions.*.site_of_power[].votes / lore).
