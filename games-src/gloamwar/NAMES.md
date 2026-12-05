# Gloamwar names (5 Dec 2026)

Owner: "Even names are confusing." Every name the player reads now comes from ONE table, `src/names.js` (nations, renamed
regions, units, dice, tracks). `data.js` takes nation and region names from it; `tools/rename.py` used its `old` list once to
rewrite card, rules, tutorial, lesson, campaign, test and ART-MAP text (string literals that read as text only, so ids stay).
`node tools/names-test.js` checks: first two letters of the 8 nations differ, no two names (8 nations + 104 regions) closer
than edit distance 3, game names equal the table, and no old name left in any player-facing string. Menu > Glossary (and the
? box) lists each nation with its colour, emblem and one line.

## Nations
| Old | New | Short | Emblem | Side |
|---|---|---|---|---|
| Greenhold | Forest Wardens | Wardens | oak | Dawn |
| Deepforge Clans | Stonehold Dwarves | Dwarves | hammer | Dawn |
| Aurelmont | White Kingdom | Kingdom | tower | Dawn |
| Hearthlands | Riverfolk | Riverfolk | wheat | Dawn |
| Varrn | Horse Lords | Horse Lords | horse | Dawn |
| Pale Throne | Pale Throne (kept) | Throne | skull | Gloam |
| Corvel | Brass Mages | Mages | pointy hat | Gloam |
| Sundered Hosts | Sand Raiders | Raiders | ship | Gloam |

Units: Footmen (regulars), Knights (elites), Captain (leaders), Shade Riders (the Throne's flying captains), Champions (heroes
and dark champions). There are no archers in the rules, so no Archers unit. Dice: Hero, March, Rally, Troops, Card, Any, Hunt
(was Gaze). Tracks: Danger (was taint), Kiln Road.

## Full old -> new table (applied in this order)
| Old | New |
|---|---|
| Sylwen of the Greenhold | Sylwen the Warden |
| Brokk Deepforge | Brokk Stonehold |
| Darian of Aurelmont | Darian of the White Kingdom |
| Deepforge Clans | Stonehold Dwarves |
| Deepforge | Stonehold Dwarves |
| Aurel Citadel | White Citadel |
| Aurelmont | White Kingdom |
| Greenhold | Forest Wardens |
| Hearthlands | Riverfolk |
| Hearth | Riverfolk |
| Varrn | Horse Lords |
| Corvel Tower | Brass Tower |
| Corvel Fords | Long Fords |
| Corvel | Brass Mages |
| Sundered Hosts | Sand Raiders |
| the Hosts | the Raiders |
| Hosts | Raiders |
| North Brassmoor | Gearmoor |
| South Brassmoor | Brassmoor |
| Cinderwold | Blightwold |
| Emberholt | Torchholt |
| Heronmoor | Cranemoor |
| Gloamriders | Shade Riders |
| Gloamrider | Shade Rider |
| The Gaze | Hunt |
| Gaze | Hunt |
| Taint | Danger |
| taint | danger |
| Regulars | Footmen |
| Regular | Footman |
| regulars | footmen |
| regular | footman |
| Elites | Knights |
| Elite | Knight |
| elites | knights |
| elite | knight |
| Leaders | Captains |
| Leader | Captain |
| leaders | captains |
| leader | captain |
