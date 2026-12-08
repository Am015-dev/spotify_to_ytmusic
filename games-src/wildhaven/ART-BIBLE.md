# Wildhaven art bible (slug `wildhaven`)

One look for every picture: a sunny, hand-built zoo seen like a naturalist's field sketchbook, warm gouache over pencil.
Paste the **style prefix** in front of every prompt (the prompt packs already carry it), make the **style sheet** first, and
reuse it as the reference image for every later picture.

## Style prefix (paste first, exactly)

```
Warm naturalist storybook illustration in gouache and watercolour over a light pencil drawing, soft sepia outlines #4A3524, gentle paper grain, palette of meadow green #6E9A4A, sky teal #4E9AA6, savanna ochre #D9A441, terracotta #C4643B, cream #F4EAD2 and bark brown #6B4A2E, warm afternoon sunlight from the upper left, friendly, accurate animal anatomy, clean readable shapes, strictly two-dimensional painting, no 3D render, no photograph, no text, no letters, no numbers, no logo, no watermark, no border, no frame.
```

## Rules

| Rule | Value |
|---|---|
| Medium | Gouache + watercolour over pencil, visible paper grain, no airbrush gradients |
| Line | Soft sepia `#4A3524` pencil line, thin, broken in highlights |
| Palette | meadow `#6E9A4A`, teal `#4E9AA6`, ochre `#D9A441`, terracotta `#C4643B`, cream `#F4EAD2`, bark `#6B4A2E` |
| Light | Warm afternoon sun from the upper left on every picture |
| Camera | Animals: eye level, three-quarter view, whole animal. Buildings and pens: top-down 3/4 (about 35 degrees from above), as on a board. Ground tiles: straight top-down. Portraits: head and shoulders, frontal |
| Scale | Animals fill 70% of the frame, head in the upper-middle (the zoo map shows the picture in a round token cropped around 50% 40%). Buildings fill 85% of the width, base on the bottom edge |
| Backgrounds | Cut-outs (buildings, icons, ui decor, the walker): flat chroma green `#00FF00`, no ground, no shadow. Use flat magenta `#FF00FF` when the subject is green (plants, frogs, parrots, green roofs). `scripts/cutout.py` keys exactly these two colours. Animals, cards, portraits, backdrops, tiles: full painted background edge to edge |
| Margin | About 6% empty margin around cut-outs; for animals keep ears, tails and feet inside the central 80% circle |
| Avoid | Text, letters, numbers, logos, borders, frames, baked drop shadows, cages with bars in front of the face, cartoon eyes, 3D render, photo realism |

**6 style keywords:** naturalist gouache, field sketchbook, storybook, warm sunlight, paper grain, top-down 3/4 board view.

**6 negative keywords:** text, border, 3D render, photograph, drop shadow, cartoon.

## Consistency workflow (in the picture tool)

1. New project "Wildhaven". Paste the style prefix + the `style-sheet` prompt from batch 1 (16:9). Generate 4, keep the best.
2. Save it as the project's style reference; attach it to every later prompt and keep the same seed.
3. Animals: make the `sheet-animals` turnaround sheet once and attach it with the style sheet so every animal shares line and light.
4. Never edit the prefix. If a result drifts, regenerate with the reference attached.
5. Save each result under its slot name (`a-401.png`, `bld-kiosk.png` ...) into `assets-inbox/wildhaven/`, then run `python3 games-src/scripts/ingest-assets.py`.

Prompts per slot: `games-src/next-wave/flow-2d/wildhaven/prompts-wave*.json` (made by `python3 games-src/scripts/art-packs.py`), listed by batch on `games/next-wave.html`.
