# FLEET: every enemy and boss of the flight, by the game's own type name (28 Dec)
Order = when a player meets them (story stage). "Model" = drawn by code in the film look, `ACTORS.has(type)` is true. Sheets: owner's picture | model large | laptop | phone | outline.
Test page and shooter live in `film/actor-fleet-test/` (the game build packs every `film/*.js`).

| Type (`e.type`) | First met | Owner's picture | Model | Sheet |
|---|---|---|---|---|
| `drone` (`e.ldr` = golden leader) | 1 | ship-edrone | yes, colour repaired | fleet-0, leader: fleet-9 |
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
| `carrier`, `zdrn` | 19 | ship-ecarrier (own tint), ship-ezdrone | yes | fleet-9, fleet-6 |
| `minelayer` | 22 | ship-eminelayer | yes | fleet-6 |
| `ecruiser` | 22 | ship-ecruiser | yes, its three guns where the game fires from | fleet-6 |
| boss `tresor-wart` | 5 | spr-boss-tresor-wart | yes | boss-a-tresor-wart, boss-a-tresor-wart-game |
| boss `sek-adler` | 8 | spr-boss-sek-adler | yes | boss-a-sek-adler, boss-a-sek-adler-game |
| boss `bruecken-waechter` | 13 | spr-boss-bruecken-waechter | yes | boss-a-bruecken-waechter, boss-a-bruecken-waechter-game |
| boss `flusskrake` | 16 | spr-boss-flusskrake | yes | boss-a-flusskrake, boss-a-flusskrake-game |
| boss `schranken-wart` | 21 | spr-boss-schranken-wart | yes | boss-a-schranken-wart, boss-a-schranken-wart-game |
| boss `zentral-ice` | 24 | spr-boss-zentral-ice | yes | boss-b-zentral-ice |
| boss `messe-waechter` | 29 | spr-boss-messe-waechter | yes | boss-b-messe-waechter |
| boss `kronos` | 32 | spr-boss-kronos | yes | boss-b-kronos |
| boss `hoplite` | 37 | spr-boss-hoplite | yes | boss-b-hoplite |
| boss `talos` | 40 | spr-boss-talos | yes | boss-b-talos |

## Report
1. **Built:** all 28 enemy types of the flight (25 new, the first three repainted). Bosses belong to BOSS-A and BOSS-B (FILM-LOOK.md). All types in the running game, laptop and phone: `fleet-game.jpg` (scratch build, nothing published, no game file edited).
2. **Files:** `film/actor-models-fleet.js` (models, colours, `MODELS.TYPES`), `film/actor-fleet.js` (renderer; wraps `ACTORS.make`, adds `ACTORS.has(type)` and `ACTORS.bodyLen(type, w)`), two small lines in `film/actor-models.js`. Row fields are explained at the top of `actor-fleet.js`.
3. **Repaired:** the drone no longer turns pale or pink near a lamp: an enemy keeps its own colour, a city lamp gives brightness and at most a third of its tint, never towards pink.
4. **Pink stays with the enemy shots:** the owner's pink `splitter`, `swarm` and `fk-bait` are plum, violet and wine here, with violet lamps. This differs from the owner's pictures on purpose.
5. **Checks:** `film/actor-fleet-test/actor-fleet-check.js` 1970 of 1970 (every type has a whole model, under 11,000 triangles, no paint or lamp near the reserved pink, cruiser guns where the game fires from); `actor-test.js` 12 of 12; JOIN's `qa/film-test.js` both halves pass with these models.
6. **Load, full screen (ship, 14 enemies, 120 shots, 3 ends):** 122,000 to 144,000 triangles (budget 237,000), 34 to 36 draw calls (was 11), 2 to 4 ms JavaScript. Pictures measured in software only: 440 to 580 ms with three other jobs running, says nothing about a real graphics card. Not measured on a phone or a laptop with a graphics card.
7. **Weakest, own judgement:** `minelayer` still has something of a rifle in outline; `gwalker` stands with a wider stride than the picture; `ecruiser` carries its side guns further out than the picture because the game fires from there; surfaces are smoother and carry fewer small parts than the owner's drawings; `ebomber`, `ecarrier` and `carrier` are close to each other on the phone.
8. **For JOIN:** (a) road units need `foot: e.gnd ? e.r * U : null` in their row, otherwise they float a few pixels above the road; (b) a burning gate beam is painted over the pylon, classic has the pylon in front; (c) `einterceptor` does not turn along its dive, as in the look before; (d) models are built at first sight, 10 to 130 ms each here: call `A.warm(list of types)` behind the title.
9. **For BOSS-A and BOSS-B:** add to `MODELS.KINDS` and `MODELS.TYPES` (`boss: 1`; names work with or without `boss-`). `move: {part: {gone: 2}}` breaks a plate off at phase 2 or 3; `m: 'spin' | 'swing' | 'wave'` moves a part. The phase code has had no picture yet, because no boss model exists here.
