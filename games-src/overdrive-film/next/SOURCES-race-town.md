# Where the pictures of 45-race-town-data.js come from
| picture | from | licence | what was changed |
|---|---|---|---|
| scan | [Asphalt 02](https://polyhaven.com/a/asphalt_02) by Rob Tuytel, Poly Haven, 1k colour | CC0 1.0 (free for any use, sold games and public repositories too) | grey, 256 x 256, only what is lighter or darker than its surroundings, stronger |
| col, msk, dep, parts | our own: `games-src/scripts/blender/race-town.py` | ours | nothing loaded; every shape and surface is made by the script |
| cloud | our own: `games-src/scripts/blender/clouds.py` | ours | nothing loaded |

Again: `race-town.py <out> 2048 28` (2 min), `clouds.py <out>/clouds.png` (30 s), then `race-town-pack.py <out> 45-race-town-data.js <out>/clouds.png <scan.jpg>`.
