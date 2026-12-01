# Wickdeep art map

Every component picture is Doorkick Dungeon art already in this repo (`games/doorkick-dungeon/cards`, `media`, `models`). No emoji, no placeholder squares.
Where it lives:
- Heroes, monsters, bosses, summons, board tiles: the `tile: 'dk:<name>'` field in `src/data.js` / `src/content.js` / `TILE` in `src/ui1.js`; images in `art/dk/` (made by `art/make-dk.py`, inlined as `WD_DK`).
- Items, elements, conditions: `art/art-map.json` (id to `art/dk` name, inlined as `WD_ARTN`). Page code calls `artImg(kind, id)` (ui1.js); the board draws condition icons from `DK[...]`.
- Campaign map pins and parchment: `art/map/` (`WD_MAP`, ui13.js). Painted card art: `art/cards/`. Desk and title: `art/desk/`, `art/wd-*.webp`.
- Owner art in `assets-inbox/wickdeep` is not touched (empty). To use owner art for an id later, point that id at it.
- Fit: every icon is drawn whole (`object-fit: contain` for `img.art`; board tokens use the existing round/plaque token with the full 128 px picture). Checked at 402x874 and 1366x768.

## Proof: mapped of total (counted from the built game, `proof/art2/`)
| Category | Mapped |
|---|---|
| Heroes (portrait) | 4 of 4 |
| Monsters | 20 of 20 |
| Bosses | 4 of 4 |
| Summons (ferrets, rat swarm, rat king) | 4 of 4 |
| Items / equipment | 42 of 42 |
| Elements (fire, frost, wind, earth, light, dark) | 6 of 6 |
| Conditions (poison, wound, stuck, disarm, stun, muddle, hidden, strong, curse, shield, retaliate, bless) | 12 of 12 |
| Board tiles (door, open door, trap, chest, 3 obstacles, rubble) | 8 of 8 |
| Campaign map pins (locked, open, done, boss) | 4 of 4 |
| Town | shop panel only: treasure pile icon |

## What truly has no matching asset
- **No literal picture, closest creature used:** Loom Spider (Hatmuncher), Bell Bat (Poser), Wax Archer (Amazon), Ash Acolyte (Wizard), Ferret (Leech), Ferret Pack (Slugs), Rat King (Furious). Approximate, not literal.
- **Metaphor icons** (Doorkick has no status or element icons): Wound = Buzzsaw, Stuck = Paste, Strong = Courage, Shield = Wall, Retaliate = Rapier, Hidden = Vanish, Earth = Boulder, Dark = Cloak, Light and Bless = Favor.
- **Open door:** the portrait door is reused with an open treatment; there is no open-door asset.
- **EXIT hex** stays gold text and **coin tokens** stay code-drawn discs (no coin asset); **town buildings:** Wickdeep has no town screen with buildings, only the town panel and shop.
- Class emblems: no separate emblem set; hero portraits stand in.
- Unused Doorkick cards: about 60 joke and hex cards that fit no Wickdeep component.
