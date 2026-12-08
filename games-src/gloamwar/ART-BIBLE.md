# Basileia art bible (slug `gloamwar`)

One look for every picture: a gold-domed eastern empire against a black-and-red Night Court, painted like an icon panel
and shown on the table like hand-painted miniatures. Paste the **style prefix** in front of every prompt (the prompt packs
already carry it), make the **style sheet** first, and reuse it as the reference image for every later picture.

## Style prefix (paste first, exactly)

```
Hand-painted Byzantine icon style on a gesso panel: egg tempera and gold leaf, crisp dark-umber outlines of even weight, flat areas of colour with soft tempera modelling, palette of imperial purple #5B2A6E, gold leaf #D4A63A, lapis blue #2B4C8C, cinnabar red #B0302A, ivory #F2E6C9 and umber #3A2414, Night Court subjects in soot black #141014 and deep red #7A1418 with dull dark-lamp glows, warm light from the upper left, painterly but clean edges, strictly two-dimensional painting, no 3D render, no photograph, no text, no letters, no numbers, no logo, no watermark, no border, no frame.
```

## Rules

| Rule | Value |
|---|---|
| Medium | Egg tempera + gold leaf on gesso; mosaic tesserae only for backdrops' skies and walls |
| Line | Dark umber `#3A2414` outline, even weight, never black hairlines |
| Palette | purple `#5B2A6E`, gold `#D4A63A`, lapis `#2B4C8C`, cinnabar `#B0302A`, ivory `#F2E6C9`, umber `#3A2414`; Night Court: soot `#141014`, deep red `#7A1418` |
| Light | Warm, from the upper left, on every picture (figures, buildings, cards, scenes) |
| Camera | Figures and buildings: front, slightly from above (3/4 top-down tabletop view, about 30 degrees). Portraits: frontal icon bust. Backdrops: eye level, wide. Table and terrain: straight top-down |
| Scale | A foot soldier fills about 80% of the frame height; riders and engines fill the width; buildings fill 85% of the width, base on the bottom edge |
| Backgrounds | Cut-outs (figures, buildings): flat chroma green `#00FF00`, no ground, no base, no cast shadow. Use flat magenta `#FF00FF` when the subject itself is green. `scripts/cutout.py` (run by ingest) keys exactly these two colours. Cards, portraits, backdrops, table, terrain: full painted background, edge to edge |
| Margin | Keep the whole subject inside the frame with about 6% empty margin left, right and top; feet or base touch the bottom margin |
| Avoid | Text, letters, numbers, logos, borders, frames, baked drop shadows, glossy 3D, photo realism, cropped feet, more than one figure in a figure slot |

**6 style keywords:** Byzantine icon, egg tempera, gold leaf, mosaic, imperial purple, tabletop miniature.

**6 negative keywords:** text, border, 3D render, photograph, drop shadow, cropped.

## Consistency workflow (in the picture tool)

1. New project "Basileia". Paste the style prefix + the `style-sheet` prompt from batch 1 (16:9). Generate 4, keep the best one.
2. Save that picture as the project's style reference. For every later prompt, attach it as the reference image and keep the same seed.
3. For figures, also make the two turnaround sheets (`sheet-empire`, `sheet-night`) and attach the matching one when you make a figure of that side.
4. Never change the prefix between pictures. If a result drifts (new colours, 3D look), regenerate with the reference attached rather than editing the prompt.
5. Save each result under the exact slot name (`fig-foot.png`, `p-pell.png` ...) into `assets-inbox/gloamwar/`, then run `python3 games-src/scripts/ingest-assets.py`.

Prompts per slot: `games-src/next-wave/flow-2d/gloamwar/prompts-wave*.json` (made by `python3 games-src/scripts/art-packs.py`), listed by batch on `games/next-wave.html`.
