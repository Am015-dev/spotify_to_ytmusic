# Third-party code and assets

Code or assets in this repo that we did not write. Keep each source's copyright line and licence text with the files that use it.

## Sprite Fusion pixel-art VFX (code)

- Source: https://www.spritefusion.com/pixel-art-vfx (per-effect ZIPs at /downloads/pixel-art-vfx/<name>.zip)
- Author: Hugo Duprez. Copyright (c) 2026 Hugo Duprez
- Licence: MIT (text below; also kept in the header of every ported file)
- Used in (ported from TypeScript to plain browser JS, behind the `?fx=1` flag, off by default):
  - `tidewake/fx/px.js`: pixel buffer, dithered dot, splash ring, colours, seeded random, noise (from rain.ts)
  - `tidewake/fx/rain.js`: rain squall on a Rogue Wave (from rain.ts, adapted to a board seen from above, made finite)
  - `tidewake/fx/spray.js` and `tidewake/fx/records/spray-drafts.js` are our own effects; they draw with px.js
- Shown to players: one line in Tidewake's Credits drawer (`tidewake/game/body.html`).
- Not used: ice, black-hole, movement (downloaded and read; no Tidewake moment fits them).

```
MIT License

Copyright (c) 2026 Hugo Duprez

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Wickdeep art
- Board figures and tiles: Kenney Tiny Dungeon (CC0), licence in `wickdeep/art/tiny-dungeon-LICENSE.txt`.
- Pixel font Silkscreen (SIL OFL 1.1), `wickdeep/art/OFL-silkscreen.txt`.
- Ability-card art glyphs (`wickdeep/src/ui7.js`, 68 icons): icons made by Lorc, available on https://game-icons.net, CC BY 3.0 (https://creativecommons.org/licenses/by/3.0/). Credited in the game's Rules window.
- Title and result backdrops (`wickdeep/art/wd-*.webp`): the owner's own Doorkick Dungeon art (`games/doorkick-dungeon/media`), resized; not third-party.

## Wildhaven art (`games/wildhaven/media`, map in `games-src/wildhaven/ART-MAP.md`)
- Card pictures (`a-*`, `s-*`, `p-*`, `f-*`, `ui-act-*`): engraved plates from The Royal Natural History (vols 1-5, 1890s) and The Illustrated Natural History (vols 1-3, 1860s), scans at archive.org, public domain (published before 1900). Item and page per picture: `games-src/wildhaven/ART-MAP.md`.

The other pictures are reused repo art, resized to 512 px or less (webp). Per source folder and licence:
- `games-src/free-library/wildmark` (bear, elk, fox, salmon, hawk plates and round tokens): Audubon plates. The folder's `_CREDITS.md` lists them both as public domain and as CC BY 2.0 (Wikimedia Commons); credited here as CC BY 2.0 to be safe. Credit line for the Credits window: "Animal plates after John Woodhouse Audubon, via Wikimedia Commons, CC BY 2.0".
- `games-src/free-library/perch-and-plume` (bird plates, portraits, backgrounds, angler plate): NGA Open Access (CC0), Kenney portraits (CC0). Its game-icons.net glyphs (CC BY 3.0) are not used.
- `games-src/free-library/vale-of-banners` (pasture tiles, map background, scroll): KayKit (CC0), Met Open Access (CC0).
- `games-src/free-library/twin-thrones` (hex buildings, pony and horse yards, tile backdrops): KayKit Medieval Hexagon (CC0).
- `games-src/free-library/vinegrave` (carved figures, jade frog, shell): Met Open Access (CC0), Catherwood (public domain).
- `games-src/free-library/emberclimb` (hero portraits, frames, monsters, moss relic): KayKit, Quaternius (CC0), Met Open Access (CC0).
- `games-src/free-library/stitchwise` (portrait paintings): Met Open Access (CC0).
- `games-src/whisperwood/src/faces.js` (the four rivals, 160 px details of paintings): The Metropolitan Museum of Art, Open Access (CC0): Portrait of a Lady 17447 (from `free-library/wildmark` portrait-rowan), Portrait of a Young Man 459054 and 435802, Portrait of a Woman 436739 (from `free-library/perch-and-plume` portrait-mags, portrait-corvin, portrait-tobias). Everything else in the game is drawn and sounded by its own code; fonts Cinzel and Alegreya Sans (OFL), three.js r158 (MIT).
- `games-src/free-library/deep-signal` (coral and tide plates, one icon): Haeckel plates (public domain); icon glyph is game-icons.net, CC BY 3.0 (Lorc, Delapouite).
- `games-src/free-library/redline-rally` (one icon): game-icons.net, CC BY 3.0 (credit required: "Icons by Lorc, Delapouite, Skoll, Sbed, darkzaitzev, game-icons.net, CC BY 3.0").
- `games/doorkick-dungeon/cards`, `games/doorkick-dungeon/media`, `games-src/wickdeep/art/cards`, `games-src/wickdeep/art/dk`, `games-src/wickdeep/art/map`: the owner's own Doorkick Dungeon art (made for this repo, not third-party); Kenney Tiny Dungeon (CC0) is not used.
- `games-src/rc/art` (beast paintings: tiger, cheetah, jaguar, puma, fox, wild dog, tapir, wild pig, chamois, goats, gorilla, alligator, boa, iguana): the owner's own Shipwreck Isle art (made for this repo, not third-party).
- Story cast portraits `pt-*` (Met Open Access CC0 paintings from `free-library/perch-and-plume` metp_w/metp_y and `free-library/vinegrave` portrait-*) and story backdrops `bg-*` (NGA Open Data CC0 landscapes: Whittredge, Doughty, Inness, Cole) from the same CC0 folders.
- FLAGGED: `games-src/hollowbough/art` and `games/hollowbough/media` (woodland animal folk, forest scenes, buildings): no licence or credit file in either folder, provenance not recorded. Treated as the owner's own game art; confirm before the $5 release, otherwise swap those slots (about 60 pictures: sponsors, conservation projects, final scoring, a few animals).
- NOT used: `games-src/free-library/wildmark` temp-art duplicates, `games/sunglaze` (no licence file), `games-src/wildmark/temp-art`.

## Eternal Decks art
- No third-party art. Every picture is the owner's own shelf art reused (Doorkick Dungeon cards/media, Sands of Qamar media, Shipwreck Isle media), copied by `eternal-decks/tools-art.py`; list in `eternal-decks/ART-MAP.md`. Music: Doorkick Dungeon tracks. Fonts: the shared shell faces (Cinzel, Alegreya Sans, SIL OFL 1.1).

## Clockwork Cadets (`clockwork-cadets/`)

- All pictures, figures, board models and sounds are our own, made in code (`src/pics.js`, `src/flat.js`, `src/yard3d.js`, `src/sound.js`). No downloaded picture, model or sound.
- three.js r158, MIT, Copyright © 2010-2023 three.js authors: inside `games/clockwork-cadets/models/yard3d.js` (its own licence line is kept there).
- Letters: Alegreya Sans and Cinzel, SIL Open Font Licence 1.1, from `shell/fonts/`.

## Fireside Rings (`fireside-rings/art`, copied by its build to `games/fireside-rings/`)

- `maple.webp`, `cherry.webp`: ambientCG "Wood 095" and "Wood 026" (https://ambientcg.com/view?id=Wood095, https://ambientcg.com/view?id=Wood026), CC0 1.0; made smaller.
- `planks.webp`, `stone.webp`: Poly Haven "wood_cabinet_worn_long" and "stone_wall" (https://polyhaven.com/a/wood_cabinet_worn_long, https://polyhaven.com/a/stone_wall), CC0 1.0; made smaller.
- `fire.mp3`: "Fire Crackling" by AntumDeluge (https://opengameart.org/content/fire-crackling), CC0 1.0; the loop already used by Shipwreck Isle (`audio/ASSETS.md`).
- `inn.mp3`: the owner's own track, the same file as `games/cauldron-fair/music/tavern-short-b.mp3`.
- Fonts: Cinzel, Alegreya Sans (SIL OFL 1.1, `shell/fonts`). 3D: three.js (MIT).
- Our own: the people (`src/folk3d.js`, and the portraits `face-*.webp` rendered from them), board, discs, room, knocks, slide and fanfare.

## cab-9-chase (movement with weight)
- Copyright (c) 2026 Ez Jones, MIT (text: `../.claude/skills/film-look/code/LICENSE-cab-9-chase`)
- Used in `xw/film-act.js` (spring, knock, wobble, sparks as a function of time; rewritten for the browser), only drawn when the player chooses Menu, Settings, Look: New (off by default). The credit line stands under that switch.
