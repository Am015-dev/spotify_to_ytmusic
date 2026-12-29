# Where the pictures of 45-race-town-data.js come from
| picture | from | licence | what was changed |
|---|---|---|---|
| scan | [Asphalt 02](https://polyhaven.com/a/asphalt_02) by Rob Tuytel, Poly Haven, 1k colour | CC0 1.0 (free for any use, sold games and public repositories too) | grey, 256 x 256, only what is lighter or darker than its surroundings, stronger |
| col, msk, dep, parts | our own: `games-src/scripts/blender/race-town.py` | ours | nothing loaded; every shape and surface is made by the script |
| noon (45-race-town-sky.js) | [Kloofendal 48d Partly Cloudy (Pure Sky)](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky) by Greg Zaal and Jarod Guest, Poly Haven, 4k HDR | CC0 1.0 | horizon to 60 degrees, 3072 x 512, brightness levelled, sun bent softly to the top |
| late | [Table Mountain 1 (Pure Sky)](https://polyhaven.com/a/table_mountain_1_puresky) by Greg Zaal and Jarod Guest, Poly Haven, 4k HDR | CC0 1.0 | the same |
| morning | [Evening Road 01 (Pure Sky)](https://polyhaven.com/a/evening_road_01_puresky) by Jarod Guest and Sergej Majboroda, Poly Haven, 4k HDR | CC0 1.0 | the same |
| gold | [Wasteland Clouds (Pure Sky)](https://polyhaven.com/a/wasteland_clouds_puresky) by Jarod Guest and Sergej Majboroda, Poly Haven, 4k HDR | CC0 1.0 | the same |
| 45-race-town-near.js | our own: `race-town.py`, packed by `race-near-pack.py` | ours | nothing loaded; numbers of the walls, holes, rooms and goods |
| cloud | our own: `games-src/scripts/blender/clouds.py` | ours | nothing loaded |

Again: `race-town.py <out> 2048 28` (2 min), `clouds.py <out>/clouds.png` (30 s), then `race-town-pack.py <out> 45-race-town-data.js <out>/clouds.png <scan.jpg>`.

Skies again: `<venv>/bin/python race-sky.py <folder with the four 4k .hdr> 45-race-town-sky.js` (4 s). Near houses: `race-town.py <out> 2048 28 near` (1 s), `python3 race-near-pack.py <out>/near.json 45-race-town-near.js`. New house pictures without new clouds: `race-town-pack.py <out> 45-race-town-data.js`.
