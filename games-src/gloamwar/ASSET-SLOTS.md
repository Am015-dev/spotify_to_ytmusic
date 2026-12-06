# Gloamwar story art slots

Drop a webp named `<slot>.webp` into `src/art/story/` and rebuild: build.py embeds it and the story layer (src/story.js) uses it.
Missing slots fall back to a painted gradient backdrop and the cast icon, so every slot is optional. Never unwire owner art.

## Portraits (512x512 webp, face and shoulders, plain background)
| Slot | Who | Brief |
|---|---|---|
| p-pell | Pell | Cook's boy from Hobstead, 16. Carries the lantern. |
| p-hobb | Hobb | Chandler, Pell's uncle. Carries the candles. |
| p-orrin | Orrin | Retired lamplighter of the White Citadel, 78. |
| p-kestrel | Kestrel | Ranger of the Forest Wardens. |
| p-darian | Darian | Captain of the White Citadel, a Hale. |
| p-sylwen | Sylwen | Warden of Silverbough woods. |
| p-brokk | Brokk | Smith of Hammerdeep, Stonehold Dwarves. |
| p-murk | Captain Murk | Gloam raider captain for hire. Wears three coats. |
| p-skarn | Skarn of the Raiders | Chief of the Sand Raiders. |
| p-grell | Ashwife Grell | Ashwife of Charglen. Hunts the lantern by its cold. |
| p-marshal | The Wraith-Marshal | The Ashen King's general. The one soldier who walked out of the frozen pass. |
| p-voice | The Voice of the Throne | Herald of the Pale Throne. Speaks the King's words exactly. |
| p-vael | Vael the Brass Magus | The Brass Magus of the Brass Tower. |
| p-king | The Ashen King | The Ashen King of the Pale Throne. Eight years old when the fire went out. |

## Backdrops (1600x900 webp, wide scene, keep the bottom third calm: the text card sits there)
| Slot | Used by | Scene |
|---|---|---|
| hobstead | ch 1 | Hobstead inn kitchen and back door, raiders drinking in the taproom |
| woods | ch 2, 11, 14, 17, 47 | Silverbough woods, frost on ferns |
| river | ch 5, 6, 12, 19 | Riverfolk mill villages and granaries |
| hills | ch 8, 9, 16 | Stonehold forges at Hammerdeep |
| cragmaw | ch 3, 20 | Cragmaw tollhouse walls and coal shed |
| camp | ch 4, 7, 13, 18, 52, 58 | A Gloam war camp in snow |
| steppe | ch 10, 43, 44, 45, 46 | Frozen sand steppe, thin horses |
| coast | ch 15, 30, 36, 41, 42, 56 | Lampfield harbour and lamp-house |
| citadel | ch 21, 31, 59 | The White Citadel, eleven gates, the carved gate |
| pass | ch 22, 23, 50 | Wraithpass with faces in the ice |
| plains | ch 24, 25, 33, 34, 37, 39 | Horse Lords plains and Shieldkeep |
| brass | ch 26, 27, 32, 38, 40 | The Brass Tower and foundry towns |
| road | ch 28, 29, 35, 48, 49, 53, 54, 57 | The Kiln Road in falling ash |
| charglen | ch 51 | Charglen: dark windows, rows of graves |
| kiln | ch 55, 60 | The mouth of the Kiln of Kaldur |
| act2 | act break | Act 2 card: the White Citadel at dusk |
| act3 | act break | Act 3 card: grey snow, children skating on Brinemouth harbour |
| open-1 | opening beat 1 | Forty winters ago the fire went out of the Kiln of Kaldur. The south has not had a summer since. |
| open-2 | opening beat 2 | Down there they call it the Long Night. Up here, in the Riverfolk villages, we called it good weather. |
| open-3 | opening beat 3 | I need a lantern carried south, lad. Not a big one. Heavier than it looks. |
| open-4 | opening beat 4 | There's a crown in it. Black iron, and it's hollow. Why is it frosting the glass? |
| open-5 | opening beat 5 | Because it drinks heat. Hold it long and it drinks yours. Only the Kiln can melt it. |
| open-6 | opening beat 6 | Then I'm coming. Forty candles, one a night. When they run out, we turn round. |
| end-1 | ending | Pell opened the lantern over the Kiln. The Crown went in like a stone into a well. |
| end-2 | ending | The mountain coughed, then glowed. By morning rain was falling on the Pale Throne instead of ash. |
| end-3 | ending | You could have worn it and ruled me. Why didn't you? |
| end-4 | ending | No candles left. So I lit a new one off your mountain. For your window, Grell. |
| end-5 | ending | That winter was a hard one in the north. Nobody minded much. |

## Story vignettes (1600x900 webp, one per scene; used when a chapter's backdrop slot above is empty)
Every story scene draws a placeholder vignette (src/story.js `vignette`) with the speaker standing in it and a speech bubble.
A `v-<scene>.webp` in `src/art/story/` replaces the drawing for every backdrop of that scene; a backdrop slot above still wins.
Keep the main object in the middle third (x 600-1000): phones show only the middle of the picture.
| Slot | Backdrops | Scene |
|---|---|---|
| v-inn | hobstead, open-2..4, open-6 | Hobstead inn, the lit back door |
| v-woods | woods | Silverbough trees, frost on the ferns |
| v-mill | river | Riverfolk river mill with its wheel |
| v-forge | hills | Hammerdeep forge mouth, anvil, smoke |
| v-toll | cragmaw | Cragmaw tollhouse walls and a coal cart |
| v-camp | camp | Gloam tents round a fire, a banner |
| v-steppe | steppe | Frozen steppe, a raider tent and a horse |
| v-lamphouse | coast, act3, end-3..5 | Lampfield lamp-house on the shore, its beam over the sea |
| v-walls | citadel, act2 | The White Citadel walls and gate |
| v-pass | pass | Wraithpass cliffs, faces in the ice |
| v-plains | plains | Horse Lords plains, Shieldkeep tower, a fence |
| v-tower | brass | The Brass Tower between two foundries |
| v-road | road | The Kiln Road zigzagging up the mountain |
| v-graves | charglen | Charglen: dark houses, rows of graves |
| v-kiln | kiln, open-1, open-5, end-1, end-2 | The glowing mouth of the Kiln |

# Tabletop slots (the map's miniatures, buildings and table)

Drop `<slot>.webp` (or `.png`) into `games/gloamwar/media/` and rebuild: build.py lists the files there (`GWSLOTS`), `src/table.js` loads
them and falls back to the drawn figure if a file is missing or fails. Every image is fitted (aspect kept, anchored at the bottom
centre, i.e. the feet) into the box below, so a picture of any size keeps the layout (checked by `tools/table-test.js`: a 300x90,
64x400, 50x200 and 900x120 dummy change no token box by more than 3%). Figures: transparent background, one standing figure seen
from the front, slightly from above, feet at the bottom edge, no base (the base and shadow are drawn in the side colour).
Recommended size: 4x the box (e.g. 96x236 for a 24x59 box).

| Slot | Box w x h (map units) | Transparent | What it shows |
|---|---|---|---|
| fig-foot | 24 x 59 | yes | White Kingdom spearman with a round shield (regulars; elites are the same figure, taller, gold base) |
| fig-archer | 25 x 50 | yes | Forest Wardens hooded archer with a longbow |
| fig-dwarf | 31 x 42 | yes | Stonehold dwarf with a beard, horned helm and axe |
| fig-militia | 24 x 57 | yes | Riverfolk farmer militia, straw hat, pitchfork |
| fig-rider | 46 x 63 | yes | Horse Lords rider with a lance on a brown horse (side view, facing right) |
| fig-ghoul | 22 x 46 | yes | Pale Throne ghoul soldier, spiked crown, red eyes, notched blade |
| fig-brass | 30 x 42 | yes | Brass Mages brass golem with a glowing eye |
| fig-siege | 38 x 44 | yes | Brass Mages siege engine (trebuchet on wheels): their elite |
| fig-raider | 21 x 46 | yes | Sand Raiders turbaned raider with a scimitar |
| fig-captain | 37 x 63 | yes | Dawn captain (leader): crown, cape, banner pole with a flag |
| fig-warlord | 35 x 62 | yes | Gloam warlord (leader): horned skull helm, black banner |
| fig-shade | 51 x 53 | yes | Shade Rider: hooded wraith on a black horse (facing right) |
| fig-hero | 20 x 53 | yes | Dawn hero/champion, hooded, staff with a light |
| fig-minion | 23 x 48 | yes | Gloam minion, hooded, red eyes, blade |
| fig-lantern | 34 x 46 | yes | The Company: small hooded walker holding a glowing lantern at the right |
| bld-strong | 58 x 49 | yes | Stronghold: walled keep with two towers and a gate (roofs plain: the banner is drawn in the holder's colour) |
| bld-city | 50 x 41 | yes | City: low wall, houses and one tower |
| bld-fort | 40 x 40 | yes | Fort: wooden palisade and a watch tower |
| bld-town | 34 x 22 | yes | Town: two cottages |
| table.webp (src/art) | 1600 x 1000 | no | The wooden table under the board (cover-cropped, any aspect) |

Not slots (drawn in code, side-coloured on purpose): bases, shadows, banners/flags, siege cracks and fire, smoke, count tags.
