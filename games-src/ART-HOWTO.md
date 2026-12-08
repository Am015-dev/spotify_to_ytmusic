# Art how-to: making the real pictures for Basileia, Wildhaven and Wickdeep

The games run on placeholder drawings today. Your pictures replace them one by one, with no code change: each picture has a fixed
**slot name**, the game shows the file under that name and keeps the placeholder for every slot you have not made yet.

## Step by step

1. **Open the picture tool** (Google Flow) and start one project per game: "Basileia", "Wildhaven", "Wickdeep".
2. **Paste the style prefix.** Open the game's art bible and copy the block under "Style prefix":
   `games-src/gloamwar/ART-BIBLE.md`, `games-src/wildhaven/ART-BIBLE.md`, `games-src/wickdeep/ART-BIBLE.md`.
   (Every prompt on the to-make page already starts with it, so copying a whole prompt is enough.)
3. **Make the style sheet first.** In batch 1 of each game the first item is `style-sheet` (16:9). Generate 4, keep the best one,
   and set it as the reference image for every later picture of that game (same seed). Also make the `sheet-...` turnaround
   sheet and attach it when you make figures, animals or monsters. These reference pictures never go into the inbox.
4. **Run batch 1.** Open `games/next-wave.html` (on the site: https://am015-dev.github.io/spotify_to_ytmusic/next-wave.html, or the
   file in the repo), tap **Art batch 1**, then the game. Each card shows the slot name, the size, the background colour and the
   prompt with a Copy button. Generate at the aspect written in the prompt ("make it at 3:4 ..."). Batch 1 is the 25 pictures that
   change the look the most (table and board, figures, main enemies, title scene); then batch 2, batch 3 and so on.
5. **Name each file exactly like its slot:** `fig-foot.png`, `p-pell.png`, `a-426.png`, `hero-warden.png`. png, jpg or webp,
   1024 px or larger. Case, `_` instead of `-` and a `(1)` suffix are forgiven. Cut-outs (figures, buildings, items, icons) are made
   on flat green `#00FF00` (magenta `#FF00FF` when the subject is green): leave that background, the script removes it.
6. **Drop the files** into the game's inbox folder: `assets-inbox/gloamwar/`, `assets-inbox/wildhaven/` or `assets-inbox/wickdeep/`.
7. **Run the one command** from the repo folder: `python3 games-src/scripts/ingest-assets.py` (add `--check` first for a dry run).
   It crops and fits every file to its slot, removes the green, converts to webp, puts it where the game reads it and moves your
   original to `done/`. PASS is fine; WARN means look at it (too small, wrong ratio: regenerate at the aspect in the prompt).
8. **Tell the orchestrator** "inbox ready, <game>". It rebuilds and deploys the game; the picture is live after that.

## Coverage

- **Basileia** (`gloamwar`): prompts for **174 of 174** slots, in 7 batches (batch 1: 25 pictures), plus 3 reference sheets.
- **Wildhaven** (`wildhaven`): prompts for **311 of 311** slots, in 13 batches (batch 1: 25 pictures), plus 2 reference sheets.
- **Wickdeep** (`wickdeep`): prompts for **174 of 174** slots, in 7 batches (batch 1: 25 pictures), plus 2 reference sheets.

## Slots per game

| Game | Slot | Images | Batch | Size (px) | Background | Where it shows |
|---|---|---:|---|---|---|---|
| Basileia | portrait | 14 | 1-2 | 512x512 | full picture | story portrait of Nikon: speaker card, live lines on the map |
| Basileia | backdrop | 28 | 1-3 | 1600x900 | full picture | story backdrop (ch 1) |
| Basileia | vignette | 15 | 3-4 | 1600x900 | full picture | story vignette, used when these backdrops are empty: hobstead, open-2..4, open-6 |
| Basileia | tabletop | 19 | 1 | 144x354 + | cut-out (green) | map miniature on the board (fitted into its box, anchored at the feet) |
| Basileia | table | 2 | 1 | 1600x1000 + | full picture | the wooden table under the board (cover-cropped) |
| Basileia | card | 96 | 2-7 | 400x240 | full picture | event card picture of dc01 (hand, battle card, card sheet; replaces the borrowed picture) |
| Wildhaven | animal | 128 | 1-7 | 512x512 | full picture | animal card art; the round animal token that lives in its enclosure on the zoo map |
| Wildhaven | sponsor | 64 | 8-11 | 384x512 | full picture | sponsor card art |
| Wildhaven | project | 32 | 11-12 | 512x320 | full picture | conservation project card art |
| Wildhaven | final | 11 | 12 | 512x512 | full picture | final scoring card art |
| Wildhaven | university | 3 | 12 | 384x512 | full picture | university card art |
| Wildhaven | partner_zoo | 5 | 12-13 | 512x320 | full picture | partner zoo card art (a zoo scene from that continent) |
| Wildhaven | ui | 8 | 1-13 | 1920x1080 + | cut-out (green) | decor |
| Wildhaven | building | 10 | 1-8 | 512x512 | cut-out (green) | building picture standing on its hexes on the zoo map and on the build chips |
| Wildhaven | action | 5 | 1 | 384x512 | full picture | big action card face at the bottom of the play screen |
| Wildhaven | icon | 25 | 7-8 | 256x256 | cut-out (green) | small icon on cards and in the HUD |
| Wildhaven | portrait | 9 | 1-2 | 512x512 | full picture | cast portrait: lesson voice lines, journey scenes, rival banner |
| Wildhaven | backdrop | 6 | 1-2 | 1920x1080 + | full picture | story backdrop |
| Wildhaven | tile | 4 | 1 | 256x256 | full picture | seamless ground texture, repeated over the zoo map hexes |
| Wildhaven | sprite | 1 | 2 | 128x128 | cut-out (green) | tiny walking figure on the zoo path |
| Wickdeep | hero | 4 | 1 | 256x256 | full picture | hero token on the board, hero portraits in the party bar and screens |
| Wickdeep | summon | 7 | 2 | 256x256 | full picture | summon or ally token on the board |
| Wickdeep | monster | 20 | 1-2 | 256x256 | full picture | monster token on the board, monster info card |
| Wickdeep | boss | 4 | 1 | 256x256 | full picture | boss token on the board, boss intro |
| Wickdeep | item | 41 | 3-5 | 256x256 | cut-out (green) | item icon in the shop, the hero sheet and loot |
| Wickdeep | element | 6 | 2 | 256x256 | cut-out (green) | element token in the element bar and on cards |
| Wickdeep | condition | 12 | 3 | 256x256 | cut-out (green) | condition badge above a figure on the board and in the info card |
| Wickdeep | prop | 8 | 1-5 | 256x256 | cut-out (green) | board prop drawn on its hex (rounded plaque) |
| Wickdeep | backdrop | 7 | 1-5 | 1600x900 + | full picture | title screen backdrop (PC) |
| Wickdeep | map | 4 | 5 | 256x256 | cut-out (green) | campaign map location pin |
| Wickdeep | card-art | 61 | 5-7 | 256x256 | full picture | painted picture on fire ability cards (replaces card picture "blazing") |

Slot details: `games-src/gloamwar/ASSET-SLOTS.md`, `games-src/wildhaven/ASSET-SLOTS.md`, `games-src/wickdeep/ASSET-SLOTS.md`.
Wiring proof (odd sizes stay inside their slot on iPhone Safari and Chromium): `games-src/<game>/ART-WIRING-CHECK.md`.
Regenerate this page and the prompt files: `python3 games-src/scripts/art-packs.py && python3 games-src/scripts/next-wave.py`.
