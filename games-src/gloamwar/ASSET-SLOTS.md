# Basileia story art slots

**Owner route (all slots below):** drop `<slot>.png` (any size) into `assets-inbox/gloamwar/` and run `python3 games-src/scripts/ingest-assets.py`.
It fits each file to its slot and writes it where the build reads it: portraits, backdrops and vignettes to `src/art/story/`, figures and
buildings to `games/gloamwar/media/`, `table` and `terrain` to `src/art/`, card pictures to `src/art/cards/own-<card id>.webp`.
Style: `ART-BIBLE.md`. Prompts for every slot, in batches: `games-src/next-wave/flow-2d/gloamwar/prompts-art*.json` (shown on `games/next-wave.html`).
Full slot list with sizes: `asset-slots.json` (made by `games-src/scripts/art-packs.py`).

Art direction: Eastern-Roman look. Empire = icon-style saints with gold halos, mosaic backdrops, gold domes, mounted cataphracts, dromon ships, skutatoi shield walls. Night Court = black and deep red with dark lamps. Slot file names below never change.

Drop a webp named `<slot>.webp` into `src/art/story/` and rebuild: build.py embeds it and the story layer (src/story.js) uses it.
Missing slots fall back to a painted gradient backdrop and the cast icon, so every slot is optional. Never unwire owner art.

## Portraits (512x512 webp, face and shoulders, plain background)
| Slot | Who | Brief |
|---|---|---|
| p-pell | Nikon | Icon-style saint portrait, gold-leaf halo, flat tempera face: Nikon, a cook's boy from Artopoli, 16, holding a plain bundle (the Relic). |
| p-hobb | Lukas | Icon-style portrait on gold ground: Lukas, a chandler, Nikon's uncle, round face, wax-stained apron, holds tapers. |
| p-orrin | Kosmas | Icon-style portrait on gold ground: Kosmas, a retired lamplighter of Chrysopolis, 78, white beard, a small oil lamp in his hand. |
| p-kestrel | Zoe | Icon-style portrait on gold ground: Zoe, a scout of the Mountain Monks, grey cowl, sharp eyes, a staff. |
| p-darian | Leon | Icon-style portrait on gold ground: Leon, strategos of Chrysopolis, in scale armour and a purple cloak, a proud young soldier. |
| p-sylwen | Theodora | Icon-style portrait on gold ground: Theodora the Warden of Argyra, calm face, hooded cloak, a bow at her shoulder. |
| p-brokk | Stavros | Icon-style portrait on gold ground: Stavros, smith of Sideros (Chaldon Smiths), broad, bearded, soot on his forehead, a hammer. |
| p-murk | Strategos Varkas | Mosaic or icon style: Strategos Varkas, Night Court strategos for hire, sly, wears three coats, one black, one red, one grey. |
| p-skarn | Ostrak of the Corsairs | Icon style on dark red ground: Ostrak of the Corsairs, chief of the Salt Corsairs, salt-crusted beard, a fire-ship captain. |
| p-grell | Ashwife Nyssa | Icon style, dark ground: Nyssa, a seer of Kapnikon who tracks the Relic by its cold, veiled in grey, frost on her hands. |
| p-marshal | The Wraith-Marshal | Black and deep red icon: the Wraith-Marshal, the Unlit King's general, a pale rider in black plate with a dark lamp on his lance. |
| p-voice | The Voice of the Throne | Black and deep red icon: the Voice of the Throne, herald in a dark robe and a mask, open mouth, one hand raised. |
| p-vael | Hierax the Lamp Hierophant | Dark mosaic style: Hierax the Lamp Hierophant of the Pyrgion, black vestments, a black lamp that gives no light. |
| p-king | The Unlit King | Black and deep red icon: the Unlit King of the Night Throne, a child of eight with a dark halo, a snuffed lamp in his hands. |

## Backdrops (1600x900 webp, wide scene, keep the bottom third calm: the text card sits there)
| Slot | Used by | Scene |
|---|---|---|
| hobstead | ch 1 | Artopoli inn kitchen and back door, Night Court soldiers drinking in the taproom, mosaic-flat painting |
| woods | ch 2, 11, 14, 17, 47 | Argyra hills, frost on cypress and olive, a mountain monastery above |
| river | ch 5, 6, 12, 19 | Anatol river villages, granaries and a watermill, theme farmland |
| hills | ch 8, 9, 16 | Chaldon forges at Sideros, furnace glow, bronze and mail on racks |
| cragmaw | ch 3, 20 | Spilia tollhouse walls and a charcoal shed |
| camp | ch 4, 7, 13, 18, 52, 58 | A Night Court war camp in snow, black tents, dark lamps on poles |
| steppe | ch 10, 43, 44, 45, 46 | Frozen salt-flat steppe, thin horses |
| coast | ch 15, 30, 36, 41, 42, 56 | Kerostasi harbour and lamp-house, dromon ships at anchor |
| citadel | ch 21, 31, 59 | Chrysopolis under its gold dome, eleven gates, the carved gate, mosaic walls |
| pass | ch 22, 23, 50 | Phasma Pass with faces in the ice |
| plains | ch 24, 25, 33, 34, 37, 39 | Thrakan Horse plains and Aspida, cataphracts on the skyline |
| brass | ch 26, 27, 32, 38, 40 | The Pyrgion tower and Dark Lamp Cult foundry towns, black lamps burning |
| road | ch 28, 29, 35, 48, 49, 53, 54, 57 | The Furnace Road in falling ash, pilgrims climbing |
| charglen | ch 51 | Kapnikon: dark windows, rows of graves |
| kiln | ch 55, 60 | The mouth of the Great Furnace of Kaldur, glowing |
| act2 | act break | Act 2 card: Chrysopolis at dusk, gold domes and a purple sky |
| act3 | act break | Act 3 card: grey snow, children skating on Halmyra harbour |
| open-1 | opening beat 1 | Forty winters ago the fire went out of the Furnace of Kaldur. The south has not had a summer since. |
| open-2 | opening beat 2 | Down there they call it the Long Night. Up here, in the Anatol villages, we called it good weather. |
| open-3 | opening beat 3 | I need a relic carried south, lad. Not a big one. Heavier than it looks. |
| open-4 | opening beat 4 | There's a relic in it. Black iron, and it's hollow. Why is it frosting the glass? |
| open-5 | opening beat 5 | Because it drinks heat. Hold it long and it drinks yours. Only the Furnace can melt it. |
| open-6 | opening beat 6 | Then I'm coming. Forty candles, one a night. When they run out, we turn round. |
| end-1 | ending | Nikon opened the relic over the Furnace. The Relic went in like a stone into a well. |
| end-2 | ending | The mountain coughed, then glowed. By morning rain was falling on the Night Throne instead of ash. |
| end-3 | ending | You could have worn it and ruled me. Why didn't you? |
| end-4 | ending | No candles left. So I lit a new one off your mountain. For your window, Nyssa. |
| end-5 | ending | That winter was a hard one in the north. Nobody minded much. |

## Story vignettes (1600x900 webp, one per scene; used when a chapter's backdrop slot above is empty)
Every story scene draws a placeholder vignette (src/story.js `vignette`) with the speaker standing in it and a speech bubble.
A `v-<scene>.webp` in `src/art/story/` replaces the drawing for every backdrop of that scene; a backdrop slot above still wins.
Keep the main object in the middle third (x 600-1000): phones show only the middle of the picture.
| Slot | Backdrops | Scene |
|---|---|---|
| v-inn | hobstead, open-2..4, open-6 | Artopoli inn, the lit back door |
| v-woods | woods | Argyra cypress trees, frost on the slope |
| v-mill | river | Anatol river mill with its wheel |
| v-forge | hills | Sideros forge mouth, anvil, smoke |
| v-toll | cragmaw | Spilia tollhouse walls and a charcoal cart |
| v-camp | camp | Night Court tents round a dark lamp, a black banner |
| v-steppe | steppe | Frozen salt-flat steppe, a corsair tent and a horse |
| v-lamphouse | coast, act3, end-3..5 | Kerostasi lamp-house on the shore, its beam over the sea |
| v-walls | citadel, act2 | Chrysopolis walls, gold dome and gate |
| v-pass | pass | Phasma Pass cliffs, faces in the ice |
| v-plains | plains | Thrakan plains, Aspida tower, a mounted cataphract |
| v-tower | brass | The Pyrgion between two foundries, black lamps |
| v-road | road | The Furnace Road zigzagging up the mountain |
| v-graves | charglen | Kapnikon: dark houses, rows of graves |
| v-kiln | kiln, open-1, open-5, end-1, end-2 | The glowing mouth of the Great Furnace |

# Tabletop slots (the map's miniatures, buildings and table)

Drop `<slot>.webp` (or `.png`) into `games/gloamwar/media/` and rebuild: build.py lists the files there (`GWSLOTS`), `src/table.js` loads
them and falls back to the drawn figure if a file is missing or fails. Every image is fitted (aspect kept, anchored at the bottom
centre, i.e. the feet) into the box below, so a picture of any size keeps the layout (checked by `tools/table-test.js`: a 300x90,
64x400, 50x200 and 900x120 dummy change no token box by more than 3%). Figures: transparent background, one standing figure seen
from the front, slightly from above, feet at the bottom edge, no base (the base and shadow are drawn in the side colour).
Recommended size: 4x the box (e.g. 96x236 for a 24x59 box).

| Slot | Box w x h (map units) | Transparent | What it shows |
|---|---|---|---|
| fig-foot | 24 x 59 | yes | Empire skutatos (shield-bearer): round shield, spear, bronze helm; cataphracts are the same figure, taller, gold base |
| fig-archer | 25 x 50 | yes | Mountain Monks hooded archer with a recurve bow |
| fig-dwarf | 31 x 42 | yes | Chaldon Smith in a bronze helm and mail, short hammer and tower shield |
| fig-militia | 24 x 57 | yes | Anatol theme militia, straw hat, scythe or pitchfork |
| fig-rider | 46 x 63 | yes | Thrakan Horse cataphract: mounted, lance, scale barding, brown horse (side view, facing right) |
| fig-ghoul | 22 x 46 | yes | Night Throne soldier in black and deep red, dark lamp on a pole, red eyes, notched blade |
| fig-brass | 30 x 42 | yes | Dark Lamp Cult acolyte in black robes with a glowing dark lamp |
| fig-siege | 38 x 44 | yes | Dark Lamp Cult siege engine (fire-siphon cart or trebuchet on wheels): their cataphract |
| fig-raider | 21 x 46 | yes | Salt Corsair in a headcloth with a curved sword, salt-stained |
| fig-captain | 37 x 63 | yes | Empire strategos: purple cloak, crested helm, banner pole with a flag |
| fig-warlord | 35 x 62 | yes | Night Court strategos: horned skull helm, black banner with a dark lamp |
| fig-shade | 51 x 53 | yes | Lamp Wraith: hooded wraith on a black horse (facing right) |
| fig-hero | 20 x 53 | yes | Empire hero/champion, hooded, staff with an icon lamp |
| fig-minion | 23 x 48 | yes | Night Court minion, hooded, red eyes, blade |
| fig-lantern | 34 x 46 | yes | The Embassy: small hooded envoy holding a glowing reliquary at the right |
| bld-strong | 58 x 49 | yes | Stronghold: walled keep with two towers and a gate (roofs plain: the banner is drawn in the holder's colour) |
| bld-city | 50 x 41 | yes | City: low wall, domed church, houses and one tower |
| bld-fort | 40 x 40 | yes | Fort: stone palisade and a watch tower |
| bld-town | 34 x 22 | yes | Town: two stone cottages and a small chapel |
| table.webp (src/art) | 1600 x 1000 | no | The wooden table under the board (cover-cropped, any aspect) |

Not slots (drawn in code, side-coloured on purpose): bases, shadows, banners/flags, siege cracks and fire, smoke, count tags.

# Card slots (96 event cards)

`card-<card id>` (e.g. `card-dc01`, `card-gs24`), 400x240 (5:3), full picture, no text. Ingest writes `src/art/cards/own-<card id>.webp`;
build.py then uses it instead of the borrowed picture in `card-art.json` (hand, battle cards, card sheets: all `background-size: cover`).
Decks: `dc`/`ds` = Empire character/strategy, `gc`/`gs` = Night Court character/strategy. Card titles and scenes: the prompt pack.

