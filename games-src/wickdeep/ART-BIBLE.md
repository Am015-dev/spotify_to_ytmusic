# Wickdeep art bible (slug `wickdeep`)

One look for every picture: a drowned candle-abbey dungeon lit by wax and lamp flame, painted in thick gouache with a dark
vignette. Paste the **style prefix** in front of every prompt (the prompt packs already carry it), make the **style sheet**
first, and reuse it as the reference image for every later picture.

## Style prefix (paste first, exactly)

```
Dark fantasy dungeon painting in thick gouache with a hand-inked outline, bold readable silhouettes, palette of candle amber #E8A33C, wax ivory #F2E3C0, tallow gold #C9923A, abbey stone grey #5E5A55, drowned teal #2F6B6A, soot black #16110D and blood red #9E2B25, warm candlelight from the upper left against cool teal shadows, chunky shapes that read at small size, strictly two-dimensional painting, no 3D render, no photograph, no text, no letters, no numbers, no logo, no watermark, no border, no frame.
```

## Rules

| Rule | Value |
|---|---|
| Medium | Thick gouache, inked outline, a little dry-brush texture |
| Line | Ink `#16110D`, medium weight, thicker on the outer silhouette |
| Palette | amber `#E8A33C`, ivory `#F2E3C0`, tallow `#C9923A`, stone `#5E5A55`, teal `#2F6B6A`, soot `#16110D`, red `#9E2B25` |
| Light | Warm candlelight from the upper left; cool teal shadow side |
| Camera | Heroes, monsters, allies: front 3/4 bust-to-knees, slightly from above. Board props (door, chest, trap, rocks): top-down 3/4. Floor: straight top-down. Items, elements, conditions: one object, front view |
| Scale | Figures: head and chest inside the central two-thirds (the board token crops the circle x 17-83%, y 6-72% of the picture). Items and tokens fill 80% of the frame, centred |
| Backgrounds | Board figures and card art: full painted background (dark abbey, soft vignette). Items, elements, conditions and props: flat chroma green `#00FF00`, magenta `#FF00FF` when the subject is green (moss, poison, slime). `scripts/cutout.py` keys exactly these two colours. Backdrops, desk, parchment: full painting edge to edge |
| Margin | 6% empty margin around cut-outs; for figures keep the face and weapon hand inside the central circle |
| Avoid | Text, letters, numbers, runes that read as letters, logos, borders, frames, baked drop shadows, gore, 3D render, photo realism |

**6 style keywords:** candlelit dungeon, thick gouache, inked silhouette, drowned abbey, wax and flame, readable token.

**6 negative keywords:** text, border, 3D render, photograph, drop shadow, gore.

## Consistency workflow (in the picture tool)

1. New project "Wickdeep". Paste the style prefix + the `style-sheet` prompt from batch 1 (16:9). Generate 4, keep the best.
2. Save it as the project's style reference; attach it to every later prompt and keep the same seed.
3. Monsters: make the `sheet-monsters` turnaround sheet once and attach it with the style sheet when you make a monster.
4. Never edit the prefix. If a result drifts, regenerate with the reference attached.
5. Save each result under its slot name (`hero-warden.png`, `mon-rat.png` ...) into `assets-inbox/wickdeep/`, then run `python3 games-src/scripts/ingest-assets.py`.

Prompts per slot: `games-src/next-wave/flow-2d/wickdeep/prompts-wave*.json` (made by `python3 games-src/scripts/art-packs.py`), listed by batch on `games/next-wave.html`.
