# Basileia names (slug gloamwar, 6 Dec 2026)

Owner: "Gloamwar should have a Byzantine theme also; the name maybe we change to a Byzantine name." The game is now **Basileia, The war for the purple throne**. Slug, save keys and URLs stay `gloamwar`.

Every name the player reads comes from ONE table, `src/names.js`. `python3 tools/rename.py` applies its `old` list to player-facing string literals (ids, classes and attributes stay), campaign.json values, story_data.py and the art/component docs. `node tools/names-test.js` checks: first two letters of the 8 nations differ, no two names (8 nations + 104 regions) closer than edit distance 3, game names equal the table, and no old name left in any player-facing string.

## Setting
The Empire (side D, was Dawn) of themes ruled from the gold-domed Golden City; the Night Court (side G, was the Gloam) from beyond the frontier, with the cult of the Dark Lamp. The Embassy carries the Imperial Relic (was the Lantern and the Hollow Crown) along the Furnace Road to the Great Furnace (was the Kiln). The Watch (was the Hunt) is the Court's spies and omens; Corruption (was Danger/taint) is the Relic track.

## Nations
| Key | Name | Short | Emblem | Side | Line |
|---|---|---|---|---|---|
| gr | Mountain Monks | Monks | bell | Empire | Cliff monasteries that kept the Imperial Relic, and know its first road. |
| df | Chaldon Smiths | Smiths | hammer | Empire | Mine towns of the eastern hills: few soldiers, all in good mail. |
| au | Golden City | Golden City | dome | Empire | The capital under the gold dome, seat of the Basilissa; the Court's first target. |
| hl | Anatol Plains | Anatol | wheat | Empire | Grain farms and river towns that feed the City, slow to arm. |
| va | Thrakan Horse | Thrakans | horse | Empire | Border horsemen of the open plains, quick to answer a call. |
| pt | Night Throne | Throne | eye | Night Court | The Unlit King's main host, with the flying Lamp Wraiths. |
| cv | Dark Lamp Cult | Lamp Cult | lamp | Night Court | A hierophant's tower in the west and the cult that tends its black lamp. |
| sh | Salt Corsairs | Corsairs | ship | Night Court | Fire-ship crews and salt-flat riders from the south and east. |

Units: regular = Skutatoi, elite = Cataphracts, leader = Strategos, leaders = Strategoi, rider = Lamp Wraith, riders = Lamp Wraiths, char = Champions.
Dice: C = Envoy, A = March, M = Levy, X = Legion, E = Decree, W = Any, Y = Watch.
Tracks: Corruption, Furnace Road.
Cast: pell = Nikon, hobb = Lukas, orrin = Kosmas, kestrel = Zoe, darian = Leon, sylwen = Theodora, brokk = Stavros, murk = Varkas, skarn = Ostrak, grell = Nyssa, vael = Hierax, king = the Unlit King, ennet = Tasos, tibb = Fotis, ballast = Fava (Zoe's horse).

## Regions (id: name)
sailhaven: Limanos, lanternvale: Lychnia, silverbough: Argyra, oakthrone: Dendropolis, hammerdeep: Sideros, westdelve: Dytika, ironreach: Chalkeia, citadel: Chrysopolis, seawatch: Pharion, brinemouth: Halmyra, crossing: Porthmos, lampfield: Kerostasi, thistledown: Akanthi, brightwater: Hydrea, kettlecross: Lebetos, ferrystone: Pontika, northmarch: Boreon, shieldkeep: Aspida, hallowmead: Agrinia, fords: Diavata, windmere: Anemoupoli, corvel: Pyrgion, nbrass: Melankos, sbrass: Skotia, spire: Nyktos, gallowmere: Thanatra, wraithpass: Phasma Pass, blackgate: Mavropyle, hollowdeep: Koilada, cragmaw: Spilia, ashfields: Tephra, cinderplain: Spodion, dunesreach: Ammoudia, saltfang: Halikarna, khazmar: Zarmeia, steppegate: Kampania, redsand: Erythra, whisperwood: Psithyra, emberwaste: Kaustra, coldmoor: Psychra, ashfen: Elodes, oxendale: Boukolia, heronmarsh: Erodia, aldertor: Klethra, belllea: Kodonia, grimmere: Zofera, thornholt: Vatoussa, wetherbarrow: Kriokastro, ottercrag: Enydra, hobstead: Artopoli, ironwold: Molybos, briarreach: Rhodakion, cairncombe: Lithos, wrenhollow: Kalyva, nabbrook: Potamia, nettlemoor: Knesia, frostdowns: Pagonia, rowanfield: Sorbia, quarryglen: Latomia, dunridge: Rachi, scorchford: Flogera, stagheath: Elafonisi, teaselwick: Ktenari, glimwash: Glaukos, hollinfen: Prinari, yarrowdale: Milopotamos, badgermarsh: Telmatia, tansytor: Vounos, mirelea: Vourko, marrowmere: Marmaros, emberholt: Dadion, hazelbarrow: Karydia, sorrelcrag: Oxala, coldstead: Chionia, rookwold: Kalamos, ravenreach: Korax, barleycombe: Krithi, duskhollow: Hespera, gorsebrook: Spartos, bleakmoor: Erimos, haredowns: Lagovouni, lindenfield: Filyra, charglen: Kapnikon, larkridge: Korydalla, drakeford: Drakontion, redheath: Kokkina, mallowwick: Molocha, bramwash: Vrysoula, pikefen: Loutra, mossdale: Vryonas, birchmarsh: Semyda, coppertor: Orichal, fernlea: Pteris, umbermere: Ombria, willowholt: Itea, flintbarrow: Pyritis, kellcrag: Kelionas, kestlestead: Kastron, cinderwold: Sapropolis, saltreach: Salina, sootcombe: Aithali, ashhollow: Thymari, oxenbrook: Tavrokampos, heronmoor: Geranos

## Full old -> new table (applied longest first)
| Old | New |
|---|---|
| Sylwen of the Greenhold | Theodora the Warden |
| Darian of Aurelmont | Leon of the Golden City |
| Stonehold Dwarves | Chaldon Smiths |
| Brokk Deepforge | Stavros Chaldon |
| Deepforge Clans | Chaldon Smiths |
| North Brassmoor | Melankos |
| South Brassmoor | Skotia |
| Varrow Crossing | Porthmos |
| Sundered Hosts | Salt Corsairs |
| Forest Wardens | Mountain Monks |
| Aurel Citadel | Chrysopolis |
| White Kingdom | Golden City |
| White Citadel | Chrysopolis |
| Morvast Spire | Nyktos |
| Corvel Tower | Pyrgion |
| Corvel Fords | Diavata |
| Sand Raiders | Salt Corsairs |
| Shade Riders | Lamp Wraiths |
| Wetherbarrow | Kriokastro |
| Hearthlands | Anatol |
| Gloamriders | Lamp Wraiths |
| Horse Lords | Thrakans |
| Pale Throne | Night Throne |
| Brass Mages | Dark Lamp Cult |
| Brass Magus | Lamp Hierophant |
| Shade Rider | Lamp Wraith |
| Lanternvale | Lychnia |
| Silverbough | Argyra |
| Thistledown | Akanthi |
| Brightwater | Hydrea |
| Kettlecross | Lebetos |
| Brass Tower | Pyrgion |
| Cinderplain | Spodion |
| Whisperwood | Psithyra |
| Ember Waste | Kaustra |
| Badgermarsh | Telmatia |
| Hazelbarrow | Karydia |
| Barleycombe | Krithi |
| Lindenfield | Filyra |
| Flintbarrow | Pyritis |
| Kestlestead | Kastron |
| Cinderwold | Sapropolis |
| Gloamrider | Lamp Wraith |
| Ashen King | Unlit King |
| hunt tiles | watch tiles |
| Troops die | Legion die |
| Hammerdeep | Sideros |
| Brinemouth | Halmyra |
| Ferrystone | Pontika |
| Northmarch | Boreon |
| Shieldkeep | Aspida |
| Hallowmead | Agrinia |
| Long Fords | Diavata |
| Gallowmere | Thanatra |
| Wraithpass | Phasma Pass |
| Hollowdeep | Koilada |
| Dunesreach | Ammoudia |
| Steppegate | Kampania |
| Heronmarsh | Erodia |
| Briarreach | Rhodakion |
| Cairncombe | Lithos |
| Wrenhollow | Kalyva |
| Nettlemoor | Knesia |
| Frostdowns | Pagonia |
| Rowanfield | Sorbia |
| Quarryglen | Latomia |
| Scorchford | Flogera |
| Teaselwick | Ktenari |
| Yarrowdale | Milopotamos |
| Marrowmere | Marmaros |
| Sorrelcrag | Oxala |
| Ravenreach | Korax |
| Duskhollow | Hespera |
| Gorsebrook | Spartos |
| Mallowwick | Molocha |
| Birchmarsh | Semyda |
| Willowholt | Itea |
| Blightwold | Sapropolis |
| Deepforge | Chaldon Smiths |
| Aurelmont | Golden City |
| Greenhold | Mountain Monks |
| the Hosts | the Corsairs |
| Emberholt | Dadion |
| Heronmoor | Geranos |
| Stonehold | Chaldon |
| Riverfolk | Anatol |
| Kiln Road | Furnace Road |
| the Gloam | the Night Court |
| hunt tile | watch tile |
| Hero dice | Envoy dice |
| Sailhaven | Limanos |
| Oakthrone | Dendropolis |
| Westdelve | Dytika |
| Ironreach | Chalkeia |
| Lampfield | Kerostasi |
| Brassmoor | Skotia |
| Blackgate | Mavropyle |
| Ashfields | Tephra |
| Thornholt | Vatoussa |
| Ottercrag | Enydra |
| Stagheath | Elafonisi |
| Hollinfen | Prinari |
| Torchholt | Dadion |
| Coldstead | Chionia |
| Bleakmoor | Erimos |
| Haredowns | Lagovouni |
| Larkridge | Korydalla |
| Drakeford | Drakontion |
| Coppertor | Orichal |
| Umbermere | Ombria |
| Saltreach | Salina |
| Sootcombe | Aithali |
| Ashhollow | Thymari |
| Oxenbrook | Tavrokampos |
| Cranemoor | Geranos |
| The Gaze | Watch |
| Regulars | Skutatoi |
| regulars | skutatoi |
| Gloamwar | Basileia |
| Captains | Strategoi |
| captains | strategoi |
| Lanterns | Relics |
| lanterns | relics |
| The Hunt | The Watch |
| hunt box | watch box |
| Hero die | Envoy die |
| Card die | Decree die |
| Seawatch | Pharion |
| Windmere | Anemoupoli |
| Gearmoor | Melankos |
| Saltfang | Halikarna |
| Coldmoor | Psychra |
| Oxendale | Boukolia |
| Aldertor | Klethra |
| Grimmere | Zofera |
| Hobstead | Artopoli |
| Ironwold | Molybos |
| Nabbrook | Potamia |
| Dunridge | Rachi |
| Glimwash | Glaukos |
| Tansytor | Vounos |
| Rookwold | Kalamos |
| Charglen | Kapnikon |
| Redheath | Kokkina |
| Bramwash | Vrysoula |
| Mossdale | Vryonas |
| Kellcrag | Kelionas |
| Regular | Skutatos |
| regular | skutatos |
| Leaders | Strategoi |
| leaders | strategoi |
| Kestrel | Zoe |
| Wardens | Monks |
| Dwarves | Smiths |
| Raiders | Corsairs |
| Footmen | Skutatoi |
| Footman | Skutatos |
| footmen | skutatoi |
| footman | skutatos |
| Knights | Cataphracts |
| knights | cataphracts |
| Captain | Strategos |
| captain | strategos |
| Lantern | Relic |
| lantern | relic |
| Cragmaw | Spilia |
| Khazmar | Zarmeia |
| Redsand | Erythra |
| Belllea | Kodonia |
| Mirelea | Vourko |
| Pikefen | Loutra |
| Fernlea | Pteris |
| Hearth | Anatol |
| Corvel | Dark Lamp Cult |
| Elites | Cataphracts |
| elites | cataphracts |
| Leader | Strategos |
| leader | strategos |
| Sylwen | Theodora |
| Darian | Leon |
| Knight | Cataphract |
| knight | cataphract |
| Danger | Corruption |
| danger | corruption |
| Ashfen | Elodes |
| Varrn | Thrakans |
| Hosts | Corsairs |
| Taint | Corruption |
| taint | corruption |
| Elite | Cataphract |
| elite | cataphract |
| Brokk | Stavros |
| Orrin | Kosmas |
| Skarn | Ostrak |
| Grell | Nyssa |
| Hales | Kalas |
| Mages | Lamp Cult |
| Ashen | Unlit |
| Gloam | Night Court |
| Crown | Relic |
| crown | relic |
| Rally | Levy |
| Gaze | Watch |
| Pell | Nikon |
| Hobb | Lukas |
| Murk | Varkas |
| Vael | Hierax |
| Hale | Kalas |
| Kiln | Furnace |
| Dawn | Empire |
| Hunt | Watch |

## Box: the five governors, and Towers and catapults
Governors: Anthimos (Dendropolis, Monks), Petros (Sideros, Smiths), Nikephoros (Chrysopolis, Golden City), Andronikos (Hydrea, Anatol), Romanos (Agrinia, Thrakans). Dark warlords (never the old word): The Night Wing (Throne), The Red Scorpion (Corsairs), Drakos the Runner (Cult). The tile with a sign that counts nothing is a diadem tile. Extra die = the governor's die, its faces keep the words of the other dice. Siege: siege tower, catapult, despair marker, brave deed (strike, shield, sacrifice).
