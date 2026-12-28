# FLEET: every enemy and boss of the flight, by the game's own type name (28 Dec)
Order = when a player meets them (story stage). "Model" = drawn by code in the film look, `ACTORS.has(type)` is true. Sheets: owner's picture | model large | laptop | phone | outline.
Test page and shooter live in `film/actor-fleet-test/` (the game build packs every `film/*.js`).

| Type (`e.type`) | First met | Owner's picture | Model | Sheet |
|---|---|---|---|---|
| `drone` (`e.ldr` = golden leader) | 1 | ship-edrone | yes, colour repaired | fleet-0 |
| `charger` | 1 | ship-echarger | yes | fleet-1 |
| `turret` (also the shield cores of a boss) | 1 | ship-eturret | yes | fleet-1 |
| `gate` (two pylons) | 1 to 4 | ship-egate | yes | fleet-1 |
| `gunship` | 1 to 4 | ship-egunship | yes, colour repaired | fleet-0 |
| `flank` | 1 to 4 | ship-eflank | yes | fleet-2 |
| `swarm` | 1 to 4 | ship-eswarm | yes | fleet-2 |
| `mine` | 1 to 4 | ship-emine | yes | fleet-2 |
| `fk-diver` (`e.fk` = diver) | when the player stands still | ship-ediver | yes, the "dart", colour repaired | fleet-0 |
| `fk-crawler`, `fk-bait` | when the player stands still | ship-ecrawler, ship-ebait | yes | fleet-7 |
| `gtank`, `gturret`, `gwalker` | road units | ship-egtank, ship-egturret, spr-en-gwalker | yes | fleet-8 |
| `shielder` | 4 | ship-eshielder | yes | fleet-3 |
| `kamikaze` | 6 | ship-ekamikaze | yes | fleet-3 |
| `einterceptor` | 6 | ship-einterceptor | yes | fleet-4 |
| `splitter` | 9 | ship-esplitter | yes | fleet-3 |
| `ebomber` | 10 | ship-ebomber | yes | fleet-4 |
| `bomber` | 11 | ship-ezbomber | yes | fleet-4 |
| `sniper` | 14 | ship-esniper | yes | fleet-5 |
| `healer` | 16 | ship-ehealer | yes | fleet-5 |
| `ecarrier`, `efdrone` | 16 | ship-ecarrier, ship-ecdrone | yes | fleet-5, fleet-7 |
| `carrier`, `zdrn` | 19 | ship-ecarrier (own tint), ship-ezdrone | yes | fleet-5 (warmer paint), fleet-6 |
| `minelayer` | 22 | ship-eminelayer | yes | fleet-6 |
| `ecruiser` | 22 | ship-ecruiser | yes, its three guns where the game fires from | fleet-6 |
| boss `tresor-wart` | 5 | spr-boss-tresor-wart | yes | boss-a-tresor-wart, boss-a-tresor-wart-game |
| boss `sek-adler` | 8 | spr-boss-sek-adler | at work: BOSS-A | |
| boss `bruecken-waechter` | 13 | spr-boss-bruecken-waechter | at work: BOSS-A | |
| boss `flusskrake` | 16 | spr-boss-flusskrake | at work: BOSS-A | |
| boss `schranken-wart` | 21 | spr-boss-schranken-wart | at work: BOSS-A | |
| boss `zentral-ice` | 24 | spr-boss-zentral-ice | at work: BOSS-B | |
| boss `messe-waechter` | 29 | spr-boss-messe-waechter | at work: BOSS-B | |
| boss `kronos` | 32 | spr-boss-kronos | at work: BOSS-B | |
| boss `hoplite` | 37 | spr-boss-hoplite | at work: BOSS-B | |
| boss `talos` | 40 | spr-boss-talos | at work: BOSS-B | |
