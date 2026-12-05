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

## Eternal Decks art
- No third-party art. Every picture is the owner's own shelf art reused (Doorkick Dungeon cards/media, Sands of Qamar media, Shipwreck Isle media), copied by `eternal-decks/tools-art.py`; list in `eternal-decks/ART-MAP.md`. Music: Doorkick Dungeon tracks. Fonts: the shared shell faces (Cinzel, Alegreya Sans, SIL OFL 1.1).
