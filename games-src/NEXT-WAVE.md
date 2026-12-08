# Next wave: everything still to make, with prompts

Generated 2026-12-08 by `python3 games-src/scripts/next-wave.py` (rerun after look-check and wiring-status). Page: https://am015-dev.github.io/spotify_to_ytmusic/next-wave.html

- Replaces `MISSING-ASSETS.md` as the to-make list. Same sources deduped by game + file name: missing items, facelift elements still plain, and the look-check reviewer's findings (`games/look/needs-art.json`).
- Laptop prompt files (copy `games-src/next-wave/flow-2d` and `flow-3d` into game-assets): `flow-2d/<game>/prompts-wave6[-wide|-43|-34|-tall].json`, same `{"cards": {name: prompt}}` schema, one file per ratio. Card prompts are bare like the earlier waves (the runner puts the game's style block in front); the style block sits in the file under `style`.
- Music and sound cues: `games-src/next-wave/music/<game>/cues-wave6.json` (2 versions a and b of each, no vocals).
- Every picture prompt: our own names, no text, letters or numbers in the picture; a UI piece is one object on a plain flat white background. Make at 1024 px or larger; we crop and convert.

**Total 193**: paintings 184, 3D source paintings 0, music/sound 8, video 1.

Plus 1779 wave 7 items (pose sets, 3D variety, art variety): see `games-src/VARIETY-PLAN.md` and the page.

Dropped as already done: 3 family already made, 283 made (finished card), 8 replaced by approved 3D model, 1 named in game code, 13 pattern already made, 9 kit/family made, 1 kit made, 8 stale.

## Cauldron Fair (`cauldron-fair`): 5

Style block (in front of every picture prompt): Hand-painted gouache illustration for a cosy fantasy-fair board game, warm brown ink outline with a slightly wobbly brush edge, soft rim light, matte paper texture, rich but warm colours, simple readable silhouette that still works at 60 px wide, centred, plenty of margin, no text, no numbers

### gx-bar-plate: gx bar plate
- Why: look-check finding. Look-check: gx bar plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `gx-bar-plate.webp` (laptop) -> `games/cauldron-fair/media/gx-bar-plate.webp`
- Size/ratio: 1024x512, ratio 8.86, transparent (flat white background, we key it)
- Prompt: Hand-painted gouache illustration for a cosy fantasy-fair board game, warm brown ink outline with a slightly wobbly brush edge, soft rim light, matte paper texture, rich but warm colours, simple readable silhouette that still works at 60 px wide, centred, plenty of margin, no text, no numbers. a single gx bar plate, game art for a board game, single object, centred, plain flat white background, no shadow, no text

### gx-drawer-head-plate: gx drawer head plate
- Why: look-check finding. Look-check: gx drawer head plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `gx-drawer-head-plate.webp` (laptop) -> `games/cauldron-fair/media/gx-drawer-head-plate.webp`
- Size/ratio: 1024x512, ratio 6, transparent (flat white background, we key it)
- Prompt: Hand-painted gouache illustration for a cosy fantasy-fair board game, warm brown ink outline with a slightly wobbly brush edge, soft rim light, matte paper texture, rich but warm colours, simple readable silhouette that still works at 60 px wide, centred, plenty of margin, no text, no numbers. a single gx drawer head plate, game art for a board game, single object, centred, plain flat white background, no shadow, no text

### gxh-ok-button-plate: gxh ok button plate
- Why: look-check finding. Look-check: gxh ok button plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `gxh-ok-button-plate.webp` (laptop) -> `games/cauldron-fair/media/gxh-ok-button-plate.webp`
- Size/ratio: 512x512, ratio 1.68, transparent (flat white background, we key it)
- Prompt: Hand-painted gouache illustration for a cosy fantasy-fair board game, warm brown ink outline with a slightly wobbly brush edge, soft rim light, matte paper texture, rich but warm colours, simple readable silhouette that still works at 60 px wide, centred, plenty of margin, no text, no numbers. a single gxh ok button plate, game art for a board game, single object, centred, plain flat white background, no shadow, no text

### tlink-button-plate: tlink button plate
- Why: look-check finding. Look-check: tlink button plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `tlink-button-plate.webp` (laptop) -> `games/cauldron-fair/media/tlink-button-plate.webp`
- Size/ratio: 1024x512, ratio 8.14, transparent (flat white background, we key it)
- Prompt: Hand-painted gouache illustration for a cosy fantasy-fair board game, warm brown ink outline with a slightly wobbly brush edge, soft rim light, matte paper texture, rich but warm colours, simple readable silhouette that still works at 60 px wide, centred, plenty of margin, no text, no numbers. a single tlink button plate, game art for a board game, single object, centred, plain flat white background, no shadow, no text

### ttl-bg-picture: ttl bg picture
- Why: look-check finding. Look-check: ttl bg picture looks plain on screen | Look-check: ttl bg picture looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `ttl-bg-picture.webp` (laptop) -> `games/cauldron-fair/media/ttl-bg-picture.webp`
- Size/ratio: 1024x1024, ratio 0.51
- Prompt: Hand-painted gouache illustration for a cosy fantasy-fair board game, warm brown ink outline with a slightly wobbly brush edge, soft rim light, matte paper texture, rich but warm colours, simple readable silhouette that still works at 60 px wide, centred, plenty of margin, no text, no numbers. a single ttl bg picture, game art for a board game, no text

## Crown City Smash (`crown-city-smash`): 5

Style block (in front of every picture prompt): Bold hand-painted gouache illustration for a cheerful giant-monster city-brawl dice game, thick dark ink outline, saturated neon-night city colours, playful and a little menacing but never gory, simple readable silhouette, centred, no text

### btn-primary-button-plate: btn primary button plate
- Why: look-check finding. Look-check: btn primary button plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `btn-primary-button-plate.webp` (laptop) -> `games/crown-city-smash/media/btn-primary-button-plate.webp`
- Size/ratio: 1024x512, ratio 1.79, transparent (flat white background, we key it)
- Prompt: Bold hand-painted gouache illustration for a cheerful giant-monster city-brawl dice game, thick dark ink outline, saturated neon-night city colours, playful and a little menacing but never gory, simple readable silhouette, centred, no text. a single btn primary button plate, game art for a board game, single object, centred, plain flat white background, no shadow, no text

### gx-bar-plate: gx bar plate
- Why: look-check finding. Look-check: gx bar plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `gx-bar-plate.webp` (laptop) -> `games/crown-city-smash/media/gx-bar-plate.webp`
- Size/ratio: 1024x512, ratio 7.5, transparent (flat white background, we key it)
- Prompt: Bold hand-painted gouache illustration for a cheerful giant-monster city-brawl dice game, thick dark ink outline, saturated neon-night city colours, playful and a little menacing but never gory, simple readable silhouette, centred, no text. a single gx bar plate, game art for a board game, single object, centred, plain flat white background, no shadow, no text

### gx-drawer-head-plate: gx drawer head plate
- Why: look-check finding. Look-check: gx drawer head plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `gx-drawer-head-plate.webp` (laptop) -> `games/crown-city-smash/media/gx-drawer-head-plate.webp`
- Size/ratio: 1024x512, ratio 5.96, transparent (flat white background, we key it)
- Prompt: Bold hand-painted gouache illustration for a cheerful giant-monster city-brawl dice game, thick dark ink outline, saturated neon-night city colours, playful and a little menacing but never gory, simple readable silhouette, centred, no text. a single gx drawer head plate, game art for a board game, single object, centred, plain flat white background, no shadow, no text

### gxh-ok-button-plate: gxh ok button plate
- Why: look-check finding. Look-check: gxh ok button plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `gxh-ok-button-plate.webp` (laptop) -> `games/crown-city-smash/media/gxh-ok-button-plate.webp`
- Size/ratio: 512x512, ratio 2.06, transparent (flat white background, we key it)
- Prompt: Bold hand-painted gouache illustration for a cheerful giant-monster city-brawl dice game, thick dark ink outline, saturated neon-night city colours, playful and a little menacing but never gory, simple readable silhouette, centred, no text. a single gxh ok button plate, game art for a board game, single object, centred, plain flat white background, no shadow, no text

### newsbtn-button-plate: newsbtn button plate
- Why: look-check finding. Look-check: newsbtn button plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `newsbtn-button-plate.webp` (laptop) -> `games/crown-city-smash/media/newsbtn-button-plate.webp`
- Size/ratio: 512x512, ratio 11.94, transparent (flat white background, we key it)
- Prompt: Bold hand-painted gouache illustration for a cheerful giant-monster city-brawl dice game, thick dark ink outline, saturated neon-night city colours, playful and a little menacing but never gory, simple readable silhouette, centred, no text. a single newsbtn button plate, game art for a board game, single object, centred, plain flat white background, no shadow, no text

## Doorkick Dungeon (`doorkick-dungeon`): 16

Style block (in front of every picture prompt): Storybook gouache illustration for a cheerful, slightly grubby fantasy dungeon card game, warm torchlight against deep brown stone, thick dark-brown ink outline, simple readable silhouette, matte paper texture, no text

### btn-primary-button-plate: btn primary button plate
- Why: look-check finding. Look-check: btn primary button plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `btn-primary-button-plate.webp` (laptop) -> `games/doorkick-dungeon/media/btn-primary-button-plate.webp`
- Size/ratio: 512x512, ratio 2.25, transparent (flat white background, we key it)
- Prompt: Storybook gouache illustration for a cheerful, slightly grubby fantasy dungeon card game, warm torchlight against deep brown stone, thick dark-brown ink outline, simple readable silhouette, matte paper texture, no text. a single btn primary button plate, game art for a board game, single object, centred, plain flat white background, no shadow, no text

### gx-app-plate: gx app plate
- Why: look-check finding. Look-check: gx app plate looks plain on screen | Look-check: gx app plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `gx-app-plate.webp` (laptop) -> `games/doorkick-dungeon/media/gx-app-plate.webp`
- Size/ratio: 1024x1024, ratio 0.51
- Prompt: Storybook gouache illustration for a cheerful, slightly grubby fantasy dungeon card game, warm torchlight against deep brown stone, thick dark-brown ink outline, simple readable silhouette, matte paper texture, no text. a single gx app plate, game art for a board game, no text

### gx-bar-plate: gx bar plate
- Why: look-check finding. Look-check: gx bar plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `gx-bar-plate.webp` (laptop) -> `games/doorkick-dungeon/media/gx-bar-plate.webp`
- Size/ratio: 1024x512, ratio 8.86, transparent (flat white background, we key it)
- Prompt: Storybook gouache illustration for a cheerful, slightly grubby fantasy dungeon card game, warm torchlight against deep brown stone, thick dark-brown ink outline, simple readable silhouette, matte paper texture, no text. a single gx bar plate, game art for a board game, single object, centred, plain flat white background, no shadow, no text

### gx-dock-plate: gx dock plate
- Why: look-check finding. Look-check: gx dock plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `gx-dock-plate.webp` (laptop) -> `games/doorkick-dungeon/media/gx-dock-plate.webp`
- Size/ratio: 512x1024, ratio 0.57, transparent (flat white background, we key it)
- Prompt: Storybook gouache illustration for a cheerful, slightly grubby fantasy dungeon card game, warm torchlight against deep brown stone, thick dark-brown ink outline, simple readable silhouette, matte paper texture, no text. a single gx dock plate, game art for a board game, single object, centred, plain flat white background, no shadow, no text

### gxt-b-pri-button-plate: gxt b pri button plate
- Why: look-check finding. Look-check: gxt b pri button plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `gxt-b-pri-button-plate.webp` (laptop) -> `games/doorkick-dungeon/media/gxt-b-pri-button-plate.webp`
- Size/ratio: 1024x512, ratio 6.29, transparent (flat white background, we key it)
- Prompt: Storybook gouache illustration for a cheerful, slightly grubby fantasy dungeon card game, warm torchlight against deep brown stone, thick dark-brown ink outline, simple readable silhouette, matte paper texture, no text. a single gxt b pri button plate, game art for a board game, single object, centred, plain flat white background, no shadow, no text

### gxt-b-pulse-button-plate: gxt b pulse button plate
- Why: look-check finding. Look-check: gxt b pulse button plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `gxt-b-pulse-button-plate.webp` (laptop) -> `games/doorkick-dungeon/media/gxt-b-pulse-button-plate.webp`
- Size/ratio: 1024x512, ratio 6.29, transparent (flat white background, we key it)
- Prompt: Storybook gouache illustration for a cheerful, slightly grubby fantasy dungeon card game, warm torchlight against deep brown stone, thick dark-brown ink outline, simple readable silhouette, matte paper texture, no text. a single gxt b pulse button plate, game art for a board game, single object, centred, plain flat white background, no shadow, no text

### modal-plate: modal plate
- Why: look-check finding. Look-check: modal plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `modal-plate.webp` (laptop) -> `games/doorkick-dungeon/media/modal-plate.webp`
- Size/ratio: 1024x1024, ratio 0.51
- Prompt: Storybook gouache illustration for a cheerful, slightly grubby fantasy dungeon card game, warm torchlight against deep brown stone, thick dark-brown ink outline, simple readable silhouette, matte paper texture, no text. a single modal plate, game art for a board game, no text

### doorkick-twins-boss: Boss reveal clip
- Why: missing. Missing: boss clip
- Type: video; priority 3 (missing extra)
- Save as: `doorkick-twins-boss.mp4` (laptop) -> `games/doorkick-dungeon/media/doorkick-twins-boss.mp4`
- Size/ratio: 854x480, ratio 16:9
- Note: Also repaint the Doorkick card painting twins.webp from the same still if you like the new look.
- Prompt: Step 1, new still (Flow refused the old card picture, which shows two ghost children): two identical tall hooded skeleton gravediggers holding hands in a candlelit crypt doorway, mist at their feet, glowing pale eyes, grinning, storybook gouache. Step 2, image-to-video from that still: slow cinematic push-in, the twins sway in perfect sync, mist drifts, eyes flare once, candle flames flicker, 6 seconds, no audio, no text.

### amb-tavern: Sound extras
- Why: missing. Missing: music cue
- Type: music; priority 3 (missing extra)
- Save as: `amb-tavern.mp3` -> `games-src/audio/doorkick/treblo/amb-tavern.mp3`
- Size/ratio: 60 s seamless loop
- Prompt: Medieval tavern ambience loop: distant crowd chatter with no clear words, mugs clinking, a crackling fireplace, creaking floorboards. 60 seconds, seamless loop. No vocals. Make 2 versions (a and b).

### stinger-bad: Sound extras
- Why: missing. Missing: music cue
- Type: music; priority 3 (missing extra)
- Save as: `stinger-bad.mp3` -> `games-src/audio/doorkick/treblo/stinger-bad.mp3`
- Size/ratio: under 2 s
- Prompt: Short medieval game sound effect, two quick low plucks slightly off-key, a playful "nope", under 2 seconds, dry, no reverb tail, no vocals. Make 2 versions (a and b).

### stinger-boss: Sound extras
- Why: missing. Missing: music cue
- Type: music; priority 3 (missing extra)
- Save as: `stinger-boss.mp3` -> `games-src/audio/doorkick/treblo/stinger-boss.mp3`
- Size/ratio: under 2 s
- Prompt: Short medieval game sound effect, deep war-drum hit with a low horn blast and a door-slam crack, under 2 seconds, dry, no reverb tail, no vocals. Make 2 versions (a and b).

### stinger-curse: Sound extras
- Why: missing. Missing: music cue
- Type: music; priority 3 (missing extra)
- Save as: `stinger-curse.mp3` -> `games-src/audio/doorkick/treblo/stinger-curse.mp3`
- Size/ratio: under 2 s
- Prompt: Short medieval game sound effect, spooky rising glass-harmonica shimmer with a goblin giggle and no words, under 2 seconds, dry, no reverb tail, no vocals. Make 2 versions (a and b).

### stinger-level: Sound extras
- Why: missing. Missing: music cue
- Type: music; priority 3 (missing extra)
- Save as: `stinger-level.mp3` -> `games-src/audio/doorkick/treblo/stinger-level.mp3`
- Size/ratio: under 2 s
- Prompt: Short medieval game sound effect, bright lute strum rising into a small bell chime, a happy level-up, under 2 seconds, dry, no reverb tail, no vocals. Make 2 versions (a and b).

### stinger-lose: Sound extras
- Why: missing. Missing: music cue
- Type: music; priority 3 (missing extra)
- Save as: `stinger-lose.mp3` -> `games-src/audio/doorkick/treblo/stinger-lose.mp3`
- Size/ratio: under 2 s
- Prompt: Short medieval game sound effect, descending bassoon wah-wah with a soft drum thud, comic, under 2 seconds, dry, no reverb tail, no vocals. Make 2 versions (a and b).

### stinger-turn: Sound extras
- Why: missing. Missing: music cue
- Type: music; priority 3 (missing extra)
- Save as: `stinger-turn.mp3` -> `games-src/audio/doorkick/treblo/stinger-turn.mp3`
- Size/ratio: under 2 s
- Prompt: Short medieval game sound effect, a single warm hand-drum tap plus a lute pluck, a gentle "your turn", under 2 seconds, dry, no reverb tail, no vocals. Make 2 versions (a and b).

### stinger-win: Sound extras
- Why: missing. Missing: music cue
- Type: music; priority 3 (missing extra)
- Save as: `stinger-win.mp3` -> `games-src/audio/doorkick/treblo/stinger-win.mp3`
- Size/ratio: under 2 s
- Prompt: Short medieval game sound effect, short brass fanfare three notes up with a cymbal sparkle, under 2 seconds, dry, no reverb tail, no vocals. Make 2 versions (a and b).

## Final Approach (`final-approach`): 3

Style block (in front of every picture prompt): Hand-painted gouache illustration for a cosy cockpit game, chunky soft shapes with a slightly wobbly dark navy outline, matte paper grain, rich but warm colours (teal panel, warm cream highlights, blue and orange crew colours), gentle rim light, soft drop shadow, crisp and readable at very small sizes, simple silhouettes, no text, no numbers

### gx-bar-plate: gx bar plate
- Why: look-check finding. Look-check: gx bar plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `gx-bar-plate.webp` (laptop) -> `games/final-approach/media/gx-bar-plate.webp`
- Size/ratio: 1024x512, ratio 8.86, transparent (flat white background, we key it)
- Prompt: Hand-painted gouache illustration for a cosy cockpit game, chunky soft shapes with a slightly wobbly dark navy outline, matte paper grain, rich but warm colours (teal panel, warm cream highlights, blue and orange crew colours), gentle rim light, soft drop shadow, crisp and readable at very small sizes, simple silhouettes, no text, no numbers. a single gx bar plate, game art for a board game, single object, centred, plain flat white background, no shadow, no text

### tlink-button-plate: tlink button plate
- Why: look-check finding. Look-check: tlink button plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `tlink-button-plate.webp` (laptop) -> `games/final-approach/media/tlink-button-plate.webp`
- Size/ratio: 512x512, ratio 3.03, transparent (flat white background, we key it)
- Prompt: Hand-painted gouache illustration for a cosy cockpit game, chunky soft shapes with a slightly wobbly dark navy outline, matte paper grain, rich but warm colours (teal panel, warm cream highlights, blue and orange crew colours), gentle rim light, soft drop shadow, crisp and readable at very small sizes, simple silhouettes, no text, no numbers. a single tlink button plate, game art for a board game, single object, centred, plain flat white background, no shadow, no text

### ttl-bg-picture: ttl bg picture
- Why: look-check finding. Look-check: ttl bg picture looks plain on screen | Look-check: ttl bg picture looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `ttl-bg-picture.webp` (laptop) -> `games/final-approach/media/ttl-bg-picture.webp`
- Size/ratio: 1024x1024, ratio 0.51
- Prompt: Hand-painted gouache illustration for a cosy cockpit game, chunky soft shapes with a slightly wobbly dark navy outline, matte paper grain, rich but warm colours (teal panel, warm cream highlights, blue and orange crew colours), gentle rim light, soft drop shadow, crisp and readable at very small sizes, simple silhouettes, no text, no numbers. a single ttl bg picture, game art for a board game, no text

## Hollowbough (`hollowbough`): 3

Style block (in front of every picture prompt): Storybook watercolour and gouache illustration for a woodland city-building game, woodland critters and tree houses in autumn colours, soft brown outline, matte paper texture, simple readable silhouette, no text

### board-plate: board plate
- Why: look-check finding. Look-check: board plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `board-plate.webp` (laptop) -> `games/hollowbough/media/board-plate.webp`
- Size/ratio: 1024x1024, ratio 0.54
- Prompt: Storybook watercolour and gouache illustration for a woodland city-building game, woodland critters and tree houses in autumn colours, soft brown outline, matte paper texture, simple readable silhouette, no text. a single board plate, game art for a board game, no text

### chipb-button-plate: chipb button plate
- Why: look-check finding. Look-check: chipb button plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `chipb-button-plate.webp` (laptop) -> `games/hollowbough/media/chipb-button-plate.webp`
- Size/ratio: 512x512, ratio 1.36, transparent (flat white background, we key it)
- Prompt: Storybook watercolour and gouache illustration for a woodland city-building game, woodland critters and tree houses in autumn colours, soft brown outline, matte paper texture, simple readable silhouette, no text. a single chipb button plate, game art for a board game, single object, centred, plain flat white background, no shadow, no text

### start-plate: start plate
- Why: look-check finding. Look-check: start plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `start-plate.webp` (laptop) -> `games/hollowbough/media/start-plate.webp`
- Size/ratio: 1024x1024, ratio 0.51
- Prompt: Storybook watercolour and gouache illustration for a woodland city-building game, woodland critters and tree houses in autumn colours, soft brown outline, matte paper texture, simple readable silhouette, no text. a single start plate, game art for a board game, no text

## Kaiten Kitchen (`kaiten-kitchen`): 6

Style block (in front of every picture prompt): Hand-painted gouache illustration for a cosy card game, top-down view of a single round ceramic plate, the food on the plate is a cute character with an expressive face (little eyebrows, eyelids, a clear emotion), warm-brown ink outline with a slightly wobbly brush edge, soft rim light, gentle shadow under the plate, rich but warm colours, matte paper texture, crisp at small sizes, simple readable silhouette, centred, plenty of margin, plain transparent background, no text. Do NOT put the plate on a placemat.

### chipb-button-plate: chipb button plate
- Why: look-check finding. Look-check: chipb button plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `chipb-button-plate.webp` (laptop) -> `games/kaiten-kitchen/media/chipb-button-plate.webp`
- Size/ratio: 512x512, ratio 1.52, transparent (flat white background, we key it)
- Prompt: Hand-painted gouache illustration for a cosy card game, top-down view of a single round ceramic plate, the food on the plate is a cute character with an expressive face (little eyebrows, eyelids, a clear emotion), warm-brown ink outline with a slightly wobbly brush edge, soft rim light, gentle shadow under the plate, rich but warm colours, matte paper texture, crisp at small sizes, simple readable silhouette, centred, plenty of margin, plain transparent background, no text. Do NOT put the plate on a placemat. a single chipb button plate, game art for a board game, single object, centred, plain flat white background, no shadow, no text

### chipb-seatb-button-plate: chipb seatb button plate
- Why: look-check finding. Look-check: chipb seatb button plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `chipb-seatb-button-plate.webp` (laptop) -> `games/kaiten-kitchen/media/chipb-seatb-button-plate.webp`
- Size/ratio: 512x512, ratio 1.67, transparent (flat white background, we key it)
- Prompt: Hand-painted gouache illustration for a cosy card game, top-down view of a single round ceramic plate, the food on the plate is a cute character with an expressive face (little eyebrows, eyelids, a clear emotion), warm-brown ink outline with a slightly wobbly brush edge, soft rim light, gentle shadow under the plate, rich but warm colours, matte paper texture, crisp at small sizes, simple readable silhouette, centred, plenty of margin, plain transparent background, no text. Do NOT put the plate on a placemat. a single chipb seatb button plate, game art for a board game, single object, centred, plain flat white background, no shadow, no text

### gx-bar-plate: gx bar plate
- Why: look-check finding. Look-check: gx bar plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `gx-bar-plate.webp` (laptop) -> `games/kaiten-kitchen/media/gx-bar-plate.webp`
- Size/ratio: 1024x512, ratio 8.86, transparent (flat white background, we key it)
- Prompt: Hand-painted gouache illustration for a cosy card game, top-down view of a single round ceramic plate, the food on the plate is a cute character with an expressive face (little eyebrows, eyelids, a clear emotion), warm-brown ink outline with a slightly wobbly brush edge, soft rim light, gentle shadow under the plate, rich but warm colours, matte paper texture, crisp at small sizes, simple readable silhouette, centred, plenty of margin, plain transparent background, no text. Do NOT put the plate on a placemat. a single gx bar plate, game art for a board game, single object, centred, plain flat white background, no shadow, no text

### tlink-button-plate: tlink button plate
- Why: look-check finding. Look-check: tlink button plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `tlink-button-plate.webp` (laptop) -> `games/kaiten-kitchen/media/tlink-button-plate.webp`
- Size/ratio: 512x512, ratio 3.03, transparent (flat white background, we key it)
- Prompt: Hand-painted gouache illustration for a cosy card game, top-down view of a single round ceramic plate, the food on the plate is a cute character with an expressive face (little eyebrows, eyelids, a clear emotion), warm-brown ink outline with a slightly wobbly brush edge, soft rim light, gentle shadow under the plate, rich but warm colours, matte paper texture, crisp at small sizes, simple readable silhouette, centred, plenty of margin, plain transparent background, no text. Do NOT put the plate on a placemat. a single tlink button plate, game art for a board game, single object, centred, plain flat white background, no shadow, no text

### ttl-bg-dim-picture: ttl bg dim picture
- Why: look-check finding. Look-check: ttl bg dim picture looks plain on screen | Look-check: ttl bg dim picture looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `ttl-bg-dim-picture.webp` (laptop) -> `games/kaiten-kitchen/media/ttl-bg-dim-picture.webp`
- Size/ratio: 1024x1024, ratio 0.51
- Prompt: Hand-painted gouache illustration for a cosy card game, top-down view of a single round ceramic plate, the food on the plate is a cute character with an expressive face (little eyebrows, eyelids, a clear emotion), warm-brown ink outline with a slightly wobbly brush edge, soft rim light, gentle shadow under the plate, rich but warm colours, matte paper texture, crisp at small sizes, simple readable silhouette, centred, plenty of margin, plain transparent background, no text. Do NOT put the plate on a placemat. a single ttl bg dim picture, game art for a board game, no text

### ttl-bg-picture: ttl bg picture
- Why: look-check finding. Look-check: ttl bg picture looks plain on screen | Look-check: ttl bg picture looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `ttl-bg-picture.webp` (laptop) -> `games/kaiten-kitchen/media/ttl-bg-picture.webp`
- Size/ratio: 1024x1024, ratio 0.51
- Prompt: Hand-painted gouache illustration for a cosy card game, top-down view of a single round ceramic plate, the food on the plate is a cute character with an expressive face (little eyebrows, eyelids, a clear emotion), warm-brown ink outline with a slightly wobbly brush edge, soft rim light, gentle shadow under the plate, rich but warm colours, matte paper texture, crisp at small sizes, simple readable silhouette, centred, plenty of margin, plain transparent background, no text. Do NOT put the plate on a placemat. a single ttl bg picture, game art for a board game, no text

## Lantern Dive (`lantern-dive`): 3

Style block (in front of every picture prompt): Hand-painted gouache illustration for a calm co-operative deep-sea card game, deep blue and teal water, a small warm golden lantern glow as the only strong warm light, soft rim light, visible gentle brush texture on matte paper, slightly wobbly dark navy ink outline, simple readable silhouette that still works at 40 pixels, rich but not neon colours, centred, plenty of margin, no text

### gx-bar-plate: gx bar plate
- Why: look-check finding. Look-check: gx bar plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `gx-bar-plate.webp` (laptop) -> `games/lantern-dive/media/gx-bar-plate.webp`
- Size/ratio: 1024x512, ratio 8.67, transparent (flat white background, we key it)
- Prompt: Hand-painted gouache illustration for a calm co-operative deep-sea card game, deep blue and teal water, a small warm golden lantern glow as the only strong warm light, soft rim light, visible gentle brush texture on matte paper, slightly wobbly dark navy ink outline, simple readable silhouette that still works at 40 pixels, rich but not neon colours, centred, plenty of margin, no text. a single gx bar plate, game art for a board game, single object, centred, plain flat white background, no shadow, no text

### tlink-button-plate: tlink button plate
- Why: look-check finding. Look-check: tlink button plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `tlink-button-plate.webp` (laptop) -> `games/lantern-dive/media/tlink-button-plate.webp`
- Size/ratio: 512x512, ratio 3.03, transparent (flat white background, we key it)
- Prompt: Hand-painted gouache illustration for a calm co-operative deep-sea card game, deep blue and teal water, a small warm golden lantern glow as the only strong warm light, soft rim light, visible gentle brush texture on matte paper, slightly wobbly dark navy ink outline, simple readable silhouette that still works at 40 pixels, rich but not neon colours, centred, plenty of margin, no text. a single tlink button plate, game art for a board game, single object, centred, plain flat white background, no shadow, no text

### ttl-bg-picture: ttl bg picture
- Why: look-check finding. Look-check: ttl bg picture looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `ttl-bg-picture.webp` (laptop) -> `games/lantern-dive/media/ttl-bg-picture.webp`
- Size/ratio: 1024x1024, ratio 0.51
- Prompt: Hand-painted gouache illustration for a calm co-operative deep-sea card game, deep blue and teal water, a small warm golden lantern glow as the only strong warm light, soft rim light, visible gentle brush texture on matte paper, slightly wobbly dark navy ink outline, simple readable silhouette that still works at 40 pixels, rich but not neon colours, centred, plenty of margin, no text. a single ttl bg picture, game art for a board game, no text

## Mainhattan Nightrun (`mainhattan-nightrun`): 113

Style block (in front of every picture prompt): Painted neon cyberpunk game icon, dark gunmetal bezel ring with glowing cyan, magenta and amber neon accents, crisp dark outline, same painted look as the other Nightrun garage icons, single centred object, transparent background, no text, no letters, no numbers

### bemp-plate: bEmp plate
- Why: look-check finding. Look-check: bEmp plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `bemp-plate.webp` (laptop) -> `games/mainhattan-nightrun/media/bemp-plate.webp`
- Size/ratio: 512x512, ratio 1, transparent (flat white background, we key it)
- Prompt: Painted neon cyberpunk game icon, dark gunmetal bezel ring with glowing cyan, magenta and amber neon accents, crisp dark outline, same painted look as the other Nightrun garage icons, single centred object, transparent background, no text, no letters, no numbers. a single bEmp plate, game art for a board game, single object, centred, plain flat white background, no shadow, no text

### bpause-plate: bPause plate
- Why: look-check finding. Look-check: bPause plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `bpause-plate.webp` (laptop) -> `games/mainhattan-nightrun/media/bpause-plate.webp`
- Size/ratio: 512x512, ratio 1, transparent (flat white background, we key it)
- Prompt: Painted neon cyberpunk game icon, dark gunmetal bezel ring with glowing cyan, magenta and amber neon accents, crisp dark outline, same painted look as the other Nightrun garage icons, single centred object, transparent background, no text, no letters, no numbers. a single bPause plate, game art for a board game, single object, centred, plain flat white background, no shadow, no text

### dailybtn-plate: dailyBtn plate
- Why: look-check finding. Look-check: dailyBtn plate looks plain on screen | Look-check: dailyBtn plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `dailybtn-plate.webp` (laptop) -> `games/mainhattan-nightrun/media/dailybtn-plate.webp`
- Size/ratio: 512x512, ratio 3.45, transparent (flat white background, we key it)
- Prompt: Painted neon cyberpunk game icon, dark gunmetal bezel ring with glowing cyan, magenta and amber neon accents, crisp dark outline, same painted look as the other Nightrun garage icons, single centred object, transparent background, no text, no letters, no numbers. a single dailyBtn plate, game art for a board game, single object, centred, plain flat white background, no shadow, no text

### diffbtn-plate: diffBtn plate
- Why: look-check finding. Look-check: diffBtn plate looks plain on screen | Look-check: diffBtn plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `diffbtn-plate.webp` (laptop) -> `games/mainhattan-nightrun/media/diffbtn-plate.webp`
- Size/ratio: 512x512, ratio 3.48, transparent (flat white background, we key it)
- Prompt: Painted neon cyberpunk game icon, dark gunmetal bezel ring with glowing cyan, magenta and amber neon accents, crisp dark outline, same painted look as the other Nightrun garage icons, single centred object, transparent background, no text, no letters, no numbers. a single diffBtn plate, game art for a board game, single object, centred, plain flat white background, no shadow, no text

### gabtn-plate: gaBtn plate
- Why: look-check finding. Look-check: gaBtn plate looks plain on screen | Look-check: gaBtn plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `gabtn-plate.webp` (laptop) -> `games/mainhattan-nightrun/media/gabtn-plate.webp`
- Size/ratio: 512x512, ratio 3.76, transparent (flat white background, we key it)
- Prompt: Painted neon cyberpunk game icon, dark gunmetal bezel ring with glowing cyan, magenta and amber neon accents, crisp dark outline, same painted look as the other Nightrun garage icons, single centred object, transparent background, no text, no letters, no numbers. a single gaBtn plate, game art for a board game, single object, centred, plain flat white background, no shadow, no text

### go-dim-plate: go dim plate
- Why: look-check finding. Look-check: go dim plate looks plain on screen | Look-check: go dim plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `go-dim-plate.webp` (laptop) -> `games/mainhattan-nightrun/media/go-dim-plate.webp`
- Size/ratio: 512x512, ratio 3.68, transparent (flat white background, we key it)
- Prompt: Painted neon cyberpunk game icon, dark gunmetal bezel ring with glowing cyan, magenta and amber neon accents, crisp dark outline, same painted look as the other Nightrun garage icons, single centred object, transparent background, no text, no letters, no numbers. a single go dim plate, game art for a board game, single object, centred, plain flat white background, no shadow, no text

### labbtn-plate: labBtn plate
- Why: look-check finding. Look-check: labBtn plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `labbtn-plate.webp` (laptop) -> `games/mainhattan-nightrun/media/labbtn-plate.webp`
- Size/ratio: 512x512, ratio 2.01, transparent (flat white background, we key it)
- Prompt: Painted neon cyberpunk game icon, dark gunmetal bezel ring with glowing cyan, magenta and amber neon accents, crisp dark outline, same painted look as the other Nightrun garage icons, single centred object, transparent background, no text, no letters, no numbers. a single labBtn plate, game art for a board game, single object, centred, plain flat white background, no shadow, no text

### missing-picture-fx-bullet-needle-webp: missing picture fx-bullet-needle.webp
- Why: look-check finding. Look-check: missing picture fx-bullet-needle.webp looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `missing-picture-fx-bullet-needle-webp.webp` (laptop) -> `games/mainhattan-nightrun/media/missing-picture-fx-bullet-needle-webp.webp`
- Size/ratio: 1024x1024, ratio 1, transparent (flat white background, we key it)
- Prompt: Painted neon cyberpunk game icon, dark gunmetal bezel ring with glowing cyan, magenta and amber neon accents, crisp dark outline, same painted look as the other Nightrun garage icons, single centred object, transparent background, no text, no letters, no numbers. a single missing picture fx-bullet-needle.webp, game art for a board game, single object, centred, plain flat white background, no shadow, no text

### missing-picture-fx-bullet-rocket-webp: missing picture fx-bullet-rocket.webp
- Why: look-check finding. Look-check: missing picture fx-bullet-rocket.webp looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `missing-picture-fx-bullet-rocket-webp.webp` (laptop) -> `games/mainhattan-nightrun/media/missing-picture-fx-bullet-rocket-webp.webp`
- Size/ratio: 1024x1024, ratio 1, transparent (flat white background, we key it)
- Prompt: Painted neon cyberpunk game icon, dark gunmetal bezel ring with glowing cyan, magenta and amber neon accents, crisp dark outline, same painted look as the other Nightrun garage icons, single centred object, transparent background, no text, no letters, no numbers. a single missing picture fx-bullet-rocket.webp, game art for a board game, single object, centred, plain flat white background, no shadow, no text

### missing-picture-fx-bullet-shell-webp: missing picture fx-bullet-shell.webp
- Why: look-check finding. Look-check: missing picture fx-bullet-shell.webp looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `missing-picture-fx-bullet-shell-webp.webp` (laptop) -> `games/mainhattan-nightrun/media/missing-picture-fx-bullet-shell-webp.webp`
- Size/ratio: 1024x1024, ratio 1, transparent (flat white background, we key it)
- Prompt: Painted neon cyberpunk game icon, dark gunmetal bezel ring with glowing cyan, magenta and amber neon accents, crisp dark outline, same painted look as the other Nightrun garage icons, single centred object, transparent background, no text, no letters, no numbers. a single missing picture fx-bullet-shell.webp, game art for a board game, single object, centred, plain flat white background, no shadow, no text

### setbtn-plate: setBtn plate
- Why: look-check finding. Look-check: setBtn plate looks plain on screen | Look-check: setBtn plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `setbtn-plate.webp` (laptop) -> `games/mainhattan-nightrun/media/setbtn-plate.webp`
- Size/ratio: 512x512, ratio 3.28, transparent (flat white background, we key it)
- Prompt: Painted neon cyberpunk game icon, dark gunmetal bezel ring with glowing cyan, magenta and amber neon accents, crisp dark outline, same painted look as the other Nightrun garage icons, single centred object, transparent background, no text, no letters, no numbers. a single setBtn plate, game art for a board game, single object, centred, plain flat white background, no shadow, no text

### startbtn-plate: startBtn plate
- Why: look-check finding. Look-check: startBtn plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `startbtn-plate.webp` (laptop) -> `games/mainhattan-nightrun/media/startbtn-plate.webp`
- Size/ratio: 512x512, ratio 3.09, transparent (flat white background, we key it)
- Prompt: Painted neon cyberpunk game icon, dark gunmetal bezel ring with glowing cyan, magenta and amber neon accents, crisp dark outline, same painted look as the other Nightrun garage icons, single centred object, transparent background, no text, no letters, no numbers. a single startBtn plate, game art for a board game, single object, centred, plain flat white background, no shadow, no text

### storybtn-plate: storyBtn plate
- Why: look-check finding. Look-check: storyBtn plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `storybtn-plate.webp` (laptop) -> `games/mainhattan-nightrun/media/storybtn-plate.webp`
- Size/ratio: 512x512, ratio 3.68, transparent (flat white background, we key it)
- Prompt: Painted neon cyberpunk game icon, dark gunmetal bezel ring with glowing cyan, magenta and amber neon accents, crisp dark outline, same painted look as the other Nightrun garage icons, single centred object, transparent background, no text, no letters, no numbers. a single storyBtn plate, game art for a board game, single object, centred, plain flat white background, no shadow, no text

### title-plate: title plate
- Why: look-check finding. Look-check: title plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `title-plate.webp` (laptop) -> `games/mainhattan-nightrun/media/title-plate.webp`
- Size/ratio: 1024x1024, ratio 0.51
- Prompt: Painted neon cyberpunk game icon, dark gunmetal bezel ring with glowing cyan, magenta and amber neon accents, crisp dark outline, same painted look as the other Nightrun garage icons, single centred object, transparent background, no text, no letters, no numbers. a single title plate, game art for a board game, no text

### wpbtn-plate: wpBtn plate
- Why: look-check finding. Look-check: wpBtn plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `wpbtn-plate.webp` (laptop) -> `games/mainhattan-nightrun/media/wpbtn-plate.webp`
- Size/ratio: 512x512, ratio 2.82, transparent (flat white background, we key it)
- Prompt: Painted neon cyberpunk game icon, dark gunmetal bezel ring with glowing cyan, magenta and amber neon accents, crisp dark outline, same painted look as the other Nightrun garage icons, single centred object, transparent background, no text, no letters, no numbers. a single wpBtn plate, game art for a board game, single object, centred, plain flat white background, no shadow, no text

### fx-boom-boss-a: Effects (wave 8): fx-boom-boss-a
- Why: new weapons and fusions. Effects asset wave 8 (owner, 18 Oct 2026)
- Type: painting; priority 3 (missing extra)
- Save as: `fx-boom-boss-a.webp` (laptop) -> `games/mainhattan-nightrun/media/fx-boom-boss-a.webp`
- Size/ratio: 512x512, ratio 1:1
- Note: Giant boss explosion A: a huge orange-white fireball with a shockwave ring. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: A giant boss explosion: huge orange-white fireball, a thick expanding shockwave ring and flying embers, centred, on a pure solid black background, centred, 512x512, soft transparent-friendly edges, no characters, no text, no letters.

### fx-boom-boss-b: Effects (wave 8): fx-boom-boss-b
- Why: new weapons and fusions. Effects asset wave 8 (owner, 18 Oct 2026)
- Type: painting; priority 3 (missing extra)
- Save as: `fx-boom-boss-b.webp` (laptop) -> `games/mainhattan-nightrun/media/fx-boom-boss-b.webp`
- Size/ratio: 512x512, ratio 1:1
- Note: Giant boss explosion B: a cold magenta-cyan energy implosion-then-burst. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: A giant boss explosion in cold colours: a magenta and cyan energy blast with a bright white core, a ring and long streaking sparks, centred, on a pure solid black background, centred, 512x512, soft transparent-friendly edges, no characters, no text, no letters.

### fx-boom-debris: Effects (wave 8): fx-boom-debris
- Why: new weapons and fusions. Effects asset wave 8 (owner, 18 Oct 2026)
- Type: painting; priority 3 (missing extra)
- Save as: `fx-boom-debris.webp` (laptop) -> `games/mainhattan-nightrun/media/fx-boom-debris.webp`
- Size/ratio: 512x512, ratio 1:1, transparent (flat white background, we key it)
- Note: A cluster of 6 metal debris pieces (plates, bolts) with a hot orange edge, scattered, as a sprite sheet-free single picture. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: A scatter of six torn metal fragments and plates with glowing orange edges, in a ring around the centre, on a plain flat white background, centred, 512x512, soft transparent-friendly edges, no characters, no text, no letters.

### fx-boom-ground-dust: Effects (wave 8): fx-boom-ground-dust
- Why: new weapons and fusions. Effects asset wave 8 (owner, 18 Oct 2026)
- Type: painting; priority 3 (missing extra)
- Save as: `fx-boom-ground-dust.webp` (laptop) -> `games/mainhattan-nightrun/media/fx-boom-ground-dust.webp`
- Size/ratio: 512x512, ratio 1:1
- Note: Soft dust and smoke puff for ground explosions, lit from within. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: A soft puff of grey-orange dust and smoke lit by a fiery glow, centred, rising slightly, on a pure solid black background, centred, 512x512, soft transparent-friendly edges, no characters, no text, no letters.

### fx-boom-large-electric: Effects (wave 8): fx-boom-large-electric
- Why: new weapons and fusions. Effects asset wave 8 (owner, 18 Oct 2026)
- Type: painting; priority 3 (missing extra)
- Save as: `fx-boom-large-electric.webp` (laptop) -> `games/mainhattan-nightrun/media/fx-boom-large-electric.webp`
- Size/ratio: 512x512, ratio 1:1
- Note: Explosion, large, electric look. Burst centred, fills the square, fades to black at the edges. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: A large, dramatic explosion with a shockwave ring: cyan-white electric blast with crackling lightning arcs, centred burst filling the square, on a pure solid black background, centred, 512x512, soft transparent-friendly edges, no characters, no text, no letters.

### fx-boom-large-fire: Effects (wave 8): fx-boom-large-fire
- Why: new weapons and fusions. Effects asset wave 8 (owner, 18 Oct 2026)
- Type: painting; priority 3 (missing extra)
- Save as: `fx-boom-large-fire.webp` (laptop) -> `games/mainhattan-nightrun/media/fx-boom-large-fire.webp`
- Size/ratio: 512x512, ratio 1:1
- Note: Explosion, large, fire look. Burst centred, fills the square, fades to black at the edges. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: A large, dramatic explosion with a shockwave ring: orange-yellow fire with a white-hot core and black-red smoke edges, centred burst filling the square, on a pure solid black background, centred, 512x512, soft transparent-friendly edges, no characters, no text, no letters.

### fx-boom-large-plasma: Effects (wave 8): fx-boom-large-plasma
- Why: new weapons and fusions. Effects asset wave 8 (owner, 18 Oct 2026)
- Type: painting; priority 3 (missing extra)
- Save as: `fx-boom-large-plasma.webp` (laptop) -> `games/mainhattan-nightrun/media/fx-boom-large-plasma.webp`
- Size/ratio: 512x512, ratio 1:1
- Note: Explosion, large, plasma look. Burst centred, fills the square, fades to black at the edges. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: A large, dramatic explosion with a shockwave ring: magenta-violet plasma blast with a glowing ring and drifting energy sparks, centred burst filling the square, on a pure solid black background, centred, 512x512, soft transparent-friendly edges, no characters, no text, no letters.

### fx-boom-medium-electric: Effects (wave 8): fx-boom-medium-electric
- Why: new weapons and fusions. Effects asset wave 8 (owner, 18 Oct 2026)
- Type: painting; priority 3 (missing extra)
- Save as: `fx-boom-medium-electric.webp` (laptop) -> `games/mainhattan-nightrun/media/fx-boom-medium-electric.webp`
- Size/ratio: 512x512, ratio 1:1
- Note: Explosion, medium, electric look. Burst centred, fills the square, fades to black at the edges. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: A medium explosion for a gunship or a mine: cyan-white electric blast with crackling lightning arcs, centred burst filling the square, on a pure solid black background, centred, 512x512, soft transparent-friendly edges, no characters, no text, no letters.

### fx-boom-medium-fire: Effects (wave 8): fx-boom-medium-fire
- Why: new weapons and fusions. Effects asset wave 8 (owner, 18 Oct 2026)
- Type: painting; priority 3 (missing extra)
- Save as: `fx-boom-medium-fire.webp` (laptop) -> `games/mainhattan-nightrun/media/fx-boom-medium-fire.webp`
- Size/ratio: 512x512, ratio 1:1
- Note: Explosion, medium, fire look. Burst centred, fills the square, fades to black at the edges. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: A medium explosion for a gunship or a mine: orange-yellow fire with a white-hot core and black-red smoke edges, centred burst filling the square, on a pure solid black background, centred, 512x512, soft transparent-friendly edges, no characters, no text, no letters.

### fx-boom-medium-plasma: Effects (wave 8): fx-boom-medium-plasma
- Why: new weapons and fusions. Effects asset wave 8 (owner, 18 Oct 2026)
- Type: painting; priority 3 (missing extra)
- Save as: `fx-boom-medium-plasma.webp` (laptop) -> `games/mainhattan-nightrun/media/fx-boom-medium-plasma.webp`
- Size/ratio: 512x512, ratio 1:1
- Note: Explosion, medium, plasma look. Burst centred, fills the square, fades to black at the edges. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: A medium explosion for a gunship or a mine: magenta-violet plasma blast with a glowing ring and drifting energy sparks, centred burst filling the square, on a pure solid black background, centred, 512x512, soft transparent-friendly edges, no characters, no text, no letters.

### fx-boom-small-electric: Effects (wave 8): fx-boom-small-electric
- Why: new weapons and fusions. Effects asset wave 8 (owner, 18 Oct 2026)
- Type: painting; priority 3 (missing extra)
- Save as: `fx-boom-small-electric.webp` (laptop) -> `games/mainhattan-nightrun/media/fx-boom-small-electric.webp`
- Size/ratio: 256x256, ratio 1:1
- Note: Explosion, small, electric look. Burst centred, fills the square, fades to black at the edges. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: A small, quick explosion for a drone: cyan-white electric blast with crackling lightning arcs, centred burst filling the square, on a pure solid black background, centred, 256x256, soft transparent-friendly edges, no characters, no text, no letters.

### fx-boom-small-fire: Effects (wave 8): fx-boom-small-fire
- Why: new weapons and fusions. Effects asset wave 8 (owner, 18 Oct 2026)
- Type: painting; priority 3 (missing extra)
- Save as: `fx-boom-small-fire.webp` (laptop) -> `games/mainhattan-nightrun/media/fx-boom-small-fire.webp`
- Size/ratio: 256x256, ratio 1:1
- Note: Explosion, small, fire look. Burst centred, fills the square, fades to black at the edges. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: A small, quick explosion for a drone: orange-yellow fire with a white-hot core and black-red smoke edges, centred burst filling the square, on a pure solid black background, centred, 256x256, soft transparent-friendly edges, no characters, no text, no letters.

### fx-boom-small-plasma: Effects (wave 8): fx-boom-small-plasma
- Why: new weapons and fusions. Effects asset wave 8 (owner, 18 Oct 2026)
- Type: painting; priority 3 (missing extra)
- Save as: `fx-boom-small-plasma.webp` (laptop) -> `games/mainhattan-nightrun/media/fx-boom-small-plasma.webp`
- Size/ratio: 256x256, ratio 1:1
- Note: Explosion, small, plasma look. Burst centred, fills the square, fades to black at the edges. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: A small, quick explosion for a drone: magenta-violet plasma blast with a glowing ring and drifting energy sparks, centred burst filling the square, on a pure solid black background, centred, 256x256, soft transparent-friendly edges, no characters, no text, no letters.

### fx-eb-shield-bubble: Effects (wave 8): fx-eb-shield-bubble
- Why: new weapons and fusions. Effects asset wave 8 (owner, 18 Oct 2026)
- Type: painting; priority 3 (missing extra)
- Save as: `fx-eb-shield-bubble.webp` (laptop) -> `games/mainhattan-nightrun/media/fx-eb-shield-bubble.webp`
- Size/ratio: 512x512, ratio 1:1
- Note: A cyan energy bubble, hexagon pattern, brighter at the rim, empty centre, facing right. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: A glowing cyan energy shield bubble, a faint hexagon pattern, bright rim, transparent dark centre, a circle filling the square, on a pure solid black background, centred, 512x512, soft transparent-friendly edges, no characters, no text, no letters.

### fx-pw-shield-bubble: Effects (wave 8): fx-pw-shield-bubble
- Why: new weapons and fusions. Effects asset wave 8 (owner, 18 Oct 2026)
- Type: painting; priority 3 (missing extra)
- Save as: `fx-pw-shield-bubble.webp` (laptop) -> `games/mainhattan-nightrun/media/fx-pw-shield-bubble.webp`
- Size/ratio: 512x512, ratio 1:1
- Note: A pale blue-white energy bubble around the ship, hex pattern, bright rim. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: A pale blue-white energy bubble, a faint hexagon pattern, bright rim, almost transparent centre, a circle filling the square, on a pure solid black background, centred, 512x512, soft transparent-friendly edges, no characters, no text, no letters.

### foot/bruiser-die: On-foot street stage: foot/bruiser-die
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/bruiser-die.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/bruiser-die.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Bruiser, heavy, pose: collapsing backwards, nearly horizontal in the air, weapon dropping from the hand. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Bruiser, heavy), collapsing backwards, nearly horizontal in the air, weapon dropping from the hand. Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/bruiser-idle: On-foot street stage: foot/bruiser-idle
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/bruiser-idle.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/bruiser-idle.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Bruiser, heavy, pose: standing relaxed in a ready stance, weapon held low, weight on both feet. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Bruiser, heavy), standing relaxed in a ready stance, weapon held low, weight on both feet. Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/bruiser-jump: On-foot street stage: foot/bruiser-jump
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/bruiser-jump.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/bruiser-jump.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Bruiser, heavy, pose: jumping up, knees tucked, one arm up, weapon arm forward. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Bruiser, heavy), jumping up, knees tucked, one arm up, weapon arm forward. Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/bruiser-melee: On-foot street stage: foot/bruiser-melee
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/bruiser-melee.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/bruiser-melee.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Bruiser, heavy, pose: swinging the weapon in a hard forward attack, body lunging, motion trail. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Bruiser, heavy), swinging the weapon in a hard forward attack, body lunging, motion trail. Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/bruiser-run-a: On-foot street stage: foot/bruiser-run-a
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/bruiser-run-a.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/bruiser-run-a.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Bruiser, heavy, pose: running, mid-stride with the FRONT leg stretched forward and the back leg pushing off, leaning forward, arms swinging (contact frame of a run cycle). Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Bruiser, heavy), running, mid-stride with the FRONT leg stretched forward and the back leg pushing off, leaning forward, arms swinging (contact frame of a run cycle). Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/bruiser-run-b: On-foot street stage: foot/bruiser-run-b
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/bruiser-run-b.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/bruiser-run-b.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Bruiser, heavy, pose: running, the OPPOSITE stride to the first running frame: back leg passing under the body, other leg bent up (passing frame of a run cycle), leaning forward. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Bruiser, heavy), running, the OPPOSITE stride to the first running frame: back leg passing under the body, other leg bent up (passing frame of a run cycle), leaning forward. Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/bruiser-shoot: On-foot street stage: foot/bruiser-shoot
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/bruiser-shoot.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/bruiser-shoot.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Bruiser, heavy, pose: standing and aiming the weapon straight forward with a stiff arm, muzzle flash at the tip. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Bruiser, heavy), punching the cyber arm straight forward, a cyan shockwave ring at the fist. Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/drone-die: On-foot street stage: foot/drone-die
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/drone-die.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/drone-die.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Drone, hover gun, pose: collapsing backwards, nearly horizontal in the air, weapon dropping from the hand. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Drone, hover gun), exploding in a fireball, pieces and sparks flying, falling. Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/drone-idle: On-foot street stage: foot/drone-idle
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/drone-idle.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/drone-idle.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Drone, hover gun, pose: standing relaxed in a ready stance, weapon held low, weight on both feet. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Drone, hover gun), hovering in place, rotors blurred, red eye glowing. Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/drone-shoot: On-foot street stage: foot/drone-shoot
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/drone-shoot.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/drone-shoot.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Drone, hover gun, pose: standing and aiming the weapon straight forward with a stiff arm, muzzle flash at the tip. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Drone, hover gun), firing its gun forward, muzzle flash, eye flaring white. Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/grunt-die: On-foot street stage: foot/grunt-die
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/grunt-die.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/grunt-die.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Grunt, street thug, pose: collapsing backwards, nearly horizontal in the air, weapon dropping from the hand. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Grunt, street thug), collapsing backwards, nearly horizontal in the air, weapon dropping from the hand. Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/grunt-idle: On-foot street stage: foot/grunt-idle
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/grunt-idle.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/grunt-idle.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Grunt, street thug, pose: standing relaxed in a ready stance, weapon held low, weight on both feet. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Grunt, street thug), standing relaxed in a ready stance, weapon held low, weight on both feet. Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/grunt-jump: On-foot street stage: foot/grunt-jump
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/grunt-jump.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/grunt-jump.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Grunt, street thug, pose: jumping up, knees tucked, one arm up, weapon arm forward. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Grunt, street thug), jumping up, knees tucked, one arm up, weapon arm forward. Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/grunt-melee: On-foot street stage: foot/grunt-melee
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/grunt-melee.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/grunt-melee.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Grunt, street thug, pose: swinging the weapon in a hard forward attack, body lunging, motion trail. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Grunt, street thug), swinging the weapon in a hard forward attack, body lunging, motion trail. Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/grunt-run-a: On-foot street stage: foot/grunt-run-a
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/grunt-run-a.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/grunt-run-a.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Grunt, street thug, pose: running, mid-stride with the FRONT leg stretched forward and the back leg pushing off, leaning forward, arms swinging (contact frame of a run cycle). Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Grunt, street thug), running, mid-stride with the FRONT leg stretched forward and the back leg pushing off, leaning forward, arms swinging (contact frame of a run cycle). Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/grunt-run-b: On-foot street stage: foot/grunt-run-b
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/grunt-run-b.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/grunt-run-b.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Grunt, street thug, pose: running, the OPPOSITE stride to the first running frame: back leg passing under the body, other leg bent up (passing frame of a run cycle), leaning forward. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Grunt, street thug), running, the OPPOSITE stride to the first running frame: back leg passing under the body, other leg bent up (passing frame of a run cycle), leaning forward. Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/grunt-shoot: On-foot street stage: foot/grunt-shoot
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/grunt-shoot.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/grunt-shoot.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Grunt, street thug, pose: standing and aiming the weapon straight forward with a stiff arm, muzzle flash at the tip. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Grunt, street thug), hurling the steel pipe forward with a straight throwing arm (pipe in mid-air in front of the hand). Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/gunman-die: On-foot street stage: foot/gunman-die
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/gunman-die.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/gunman-die.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Gunman, gang shooter, pose: collapsing backwards, nearly horizontal in the air, weapon dropping from the hand. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Gunman, gang shooter), collapsing backwards, nearly horizontal in the air, weapon dropping from the hand. Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/gunman-idle: On-foot street stage: foot/gunman-idle
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/gunman-idle.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/gunman-idle.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Gunman, gang shooter, pose: standing relaxed in a ready stance, weapon held low, weight on both feet. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Gunman, gang shooter), standing relaxed in a ready stance, weapon held low, weight on both feet. Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/gunman-jump: On-foot street stage: foot/gunman-jump
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/gunman-jump.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/gunman-jump.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Gunman, gang shooter, pose: jumping up, knees tucked, one arm up, weapon arm forward. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Gunman, gang shooter), jumping up, knees tucked, one arm up, weapon arm forward. Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/gunman-melee: On-foot street stage: foot/gunman-melee
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/gunman-melee.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/gunman-melee.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Gunman, gang shooter, pose: swinging the weapon in a hard forward attack, body lunging, motion trail. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Gunman, gang shooter), swinging the weapon in a hard forward attack, body lunging, motion trail. Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/gunman-run-a: On-foot street stage: foot/gunman-run-a
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/gunman-run-a.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/gunman-run-a.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Gunman, gang shooter, pose: running, mid-stride with the FRONT leg stretched forward and the back leg pushing off, leaning forward, arms swinging (contact frame of a run cycle). Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Gunman, gang shooter), running, mid-stride with the FRONT leg stretched forward and the back leg pushing off, leaning forward, arms swinging (contact frame of a run cycle). Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/gunman-run-b: On-foot street stage: foot/gunman-run-b
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/gunman-run-b.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/gunman-run-b.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Gunman, gang shooter, pose: running, the OPPOSITE stride to the first running frame: back leg passing under the body, other leg bent up (passing frame of a run cycle), leaning forward. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Gunman, gang shooter), running, the OPPOSITE stride to the first running frame: back leg passing under the body, other leg bent up (passing frame of a run cycle), leaning forward. Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/gunman-shoot: On-foot street stage: foot/gunman-shoot
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/gunman-shoot.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/gunman-shoot.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Gunman, gang shooter, pose: standing and aiming the weapon straight forward with a stiff arm, muzzle flash at the tip. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Gunman, gang shooter), standing and aiming the weapon straight forward with a stiff arm, muzzle flash at the tip. Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/kai-crouch-shoot: On-foot street stage: foot/kai-crouch-shoot
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/kai-crouch-shoot.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/kai-crouch-shoot.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Kai, the courier (hero), pose: crouched low and aiming the weapon straight forward, muzzle flash at the tip. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Kai, the courier (hero)), crouched low and aiming the weapon straight forward, muzzle flash at the tip. Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/kai-die: On-foot street stage: foot/kai-die
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/kai-die.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/kai-die.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Kai, the courier (hero), pose: collapsing backwards, nearly horizontal in the air, weapon dropping from the hand. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Kai, the courier (hero)), collapsing backwards, nearly horizontal in the air, weapon dropping from the hand. Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/kai-fall: On-foot street stage: foot/kai-fall
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/kai-fall.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/kai-fall.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Kai, the courier (hero), pose: falling down, legs dangling slightly apart, arms raised, clothes pulled upward. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Kai, the courier (hero)), falling down, legs dangling slightly apart, arms raised, clothes pulled upward. Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/kai-hit: On-foot street stage: foot/kai-hit
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/kai-hit.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/kai-hit.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Kai, the courier (hero), pose: flinching from a hit: head and chest thrown back, arms flung out, pained face. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Kai, the courier (hero)), flinching from a hit: head and chest thrown back, arms flung out, pained face. Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/kai-idle: On-foot street stage: foot/kai-idle
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/kai-idle.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/kai-idle.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Kai, the courier (hero), pose: standing relaxed in a ready stance, weapon held low, weight on both feet. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Kai, the courier (hero)), standing relaxed in a ready stance, weapon held low, weight on both feet. Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/kai-jump: On-foot street stage: foot/kai-jump
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/kai-jump.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/kai-jump.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Kai, the courier (hero), pose: jumping up, knees tucked, one arm up, weapon arm forward. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Kai, the courier (hero)), jumping up, knees tucked, one arm up, weapon arm forward. Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/kai-melee: On-foot street stage: foot/kai-melee
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/kai-melee.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/kai-melee.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Kai, the courier (hero), pose: swinging the weapon in a hard forward attack, body lunging, motion trail. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Kai, the courier (hero)), swinging the weapon in a hard forward attack, body lunging, motion trail. Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/kai-run-a: On-foot street stage: foot/kai-run-a
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/kai-run-a.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/kai-run-a.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Kai, the courier (hero), pose: running, mid-stride with the FRONT leg stretched forward and the back leg pushing off, leaning forward, arms swinging (contact frame of a run cycle). Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Kai, the courier (hero)), running, mid-stride with the FRONT leg stretched forward and the back leg pushing off, leaning forward, arms swinging (contact frame of a run cycle). Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/kai-run-b: On-foot street stage: foot/kai-run-b
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/kai-run-b.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/kai-run-b.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Kai, the courier (hero), pose: running, the OPPOSITE stride to the first running frame: back leg passing under the body, other leg bent up (passing frame of a run cycle), leaning forward. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Kai, the courier (hero)), running, the OPPOSITE stride to the first running frame: back leg passing under the body, other leg bent up (passing frame of a run cycle), leaning forward. Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/kai-shoot: On-foot street stage: foot/kai-shoot
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/kai-shoot.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/kai-shoot.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Kai, the courier (hero), pose: standing and aiming the weapon straight forward with a stiff arm, muzzle flash at the tip. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Kai, the courier (hero)), standing and aiming the weapon straight forward with a stiff arm, muzzle flash at the tip. Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/knife-die: On-foot street stage: foot/knife-die
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/knife-die.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/knife-die.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Knife, gang runner, pose: collapsing backwards, nearly horizontal in the air, weapon dropping from the hand. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Knife, gang runner), collapsing backwards, nearly horizontal in the air, weapon dropping from the hand. Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/knife-idle: On-foot street stage: foot/knife-idle
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/knife-idle.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/knife-idle.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Knife, gang runner, pose: standing relaxed in a ready stance, weapon held low, weight on both feet. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Knife, gang runner), standing relaxed in a ready stance, weapon held low, weight on both feet. Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/knife-jump: On-foot street stage: foot/knife-jump
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/knife-jump.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/knife-jump.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Knife, gang runner, pose: jumping up, knees tucked, one arm up, weapon arm forward. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Knife, gang runner), jumping up, knees tucked, one arm up, weapon arm forward. Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/knife-melee: On-foot street stage: foot/knife-melee
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/knife-melee.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/knife-melee.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Knife, gang runner, pose: swinging the weapon in a hard forward attack, body lunging, motion trail. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Knife, gang runner), swinging the weapon in a hard forward attack, body lunging, motion trail. Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/knife-run-a: On-foot street stage: foot/knife-run-a
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/knife-run-a.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/knife-run-a.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Knife, gang runner, pose: running, mid-stride with the FRONT leg stretched forward and the back leg pushing off, leaning forward, arms swinging (contact frame of a run cycle). Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Knife, gang runner), running, mid-stride with the FRONT leg stretched forward and the back leg pushing off, leaning forward, arms swinging (contact frame of a run cycle). Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/knife-run-b: On-foot street stage: foot/knife-run-b
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/knife-run-b.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/knife-run-b.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Knife, gang runner, pose: running, the OPPOSITE stride to the first running frame: back leg passing under the body, other leg bent up (passing frame of a run cycle), leaning forward. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Knife, gang runner), running, the OPPOSITE stride to the first running frame: back leg passing under the body, other leg bent up (passing frame of a run cycle), leaning forward. Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/knife-shoot: On-foot street stage: foot/knife-shoot
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/knife-shoot.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/knife-shoot.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Knife, gang runner, pose: standing and aiming the weapon straight forward with a stiff arm, muzzle flash at the tip. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Knife, gang runner), throwing the knife forward with a straight throwing arm (knife in mid-air in front of the hand). Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/mech-die: On-foot street stage: foot/mech-die
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/mech-die.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/mech-die.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Mech, walker, pose: collapsing backwards, nearly horizontal in the air, weapon dropping from the hand. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Mech, walker), exploding, torso breaking apart, fireball and sparks. Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/mech-idle: On-foot street stage: foot/mech-idle
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/mech-idle.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/mech-idle.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Mech, walker, pose: standing relaxed in a ready stance, weapon held low, weight on both feet. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Mech, walker), standing, slight sway, cannon lowered. Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/mech-shoot: On-foot street stage: foot/mech-shoot
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/mech-shoot.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/mech-shoot.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Mech, walker, pose: standing and aiming the weapon straight forward with a stiff arm, muzzle flash at the tip. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Mech, walker), firing the arm cannon forward, big muzzle flash, braced legs. Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/pk-heal: On-foot street stage: foot/pk-heal
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/pk-heal.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/pk-heal.webp`
- Size/ratio: 128x128, ratio 1:1, transparent (flat white background, we key it)
- Note: Square 128x128 pickup icon, transparent, same painted look as the pk-*.webp icons: a green health cross on a dark round bezel with a neon rim. Paint at 1024x1024. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. A single game pickup icon: a green health cross on a dark round gunmetal bezel with a glowing neon rim, centred, flat plain white background, 1024x1024, no text, no letters.

### foot/shield-die: On-foot street stage: foot/shield-die
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/shield-die.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/shield-die.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Shield, riot cop, pose: collapsing backwards, nearly horizontal in the air, weapon dropping from the hand. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Shield, riot cop), collapsing backwards, nearly horizontal in the air, weapon dropping from the hand. Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/shield-idle: On-foot street stage: foot/shield-idle
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/shield-idle.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/shield-idle.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Shield, riot cop, pose: standing relaxed in a ready stance, weapon held low, weight on both feet. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Shield, riot cop), standing relaxed in a ready stance, weapon held low, weight on both feet. Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/shield-jump: On-foot street stage: foot/shield-jump
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/shield-jump.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/shield-jump.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Shield, riot cop, pose: jumping up, knees tucked, one arm up, weapon arm forward. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Shield, riot cop), jumping up, knees tucked, one arm up, weapon arm forward. Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/shield-melee: On-foot street stage: foot/shield-melee
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/shield-melee.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/shield-melee.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Shield, riot cop, pose: swinging the weapon in a hard forward attack, body lunging, motion trail. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Shield, riot cop), swinging the weapon in a hard forward attack, body lunging, motion trail. Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/shield-run-a: On-foot street stage: foot/shield-run-a
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/shield-run-a.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/shield-run-a.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Shield, riot cop, pose: running, mid-stride with the FRONT leg stretched forward and the back leg pushing off, leaning forward, arms swinging (contact frame of a run cycle). Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Shield, riot cop), running, mid-stride with the FRONT leg stretched forward and the back leg pushing off, leaning forward, arms swinging (contact frame of a run cycle). Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/shield-run-b: On-foot street stage: foot/shield-run-b
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/shield-run-b.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/shield-run-b.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Shield, riot cop, pose: running, the OPPOSITE stride to the first running frame: back leg passing under the body, other leg bent up (passing frame of a run cycle), leaning forward. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Shield, riot cop), running, the OPPOSITE stride to the first running frame: back leg passing under the body, other leg bent up (passing frame of a run cycle), leaning forward. Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/shield-shoot: On-foot street stage: foot/shield-shoot
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/shield-shoot.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/shield-shoot.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Shield, riot cop, pose: standing and aiming the weapon straight forward with a stiff arm, muzzle flash at the tip. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Shield, riot cop), thrusting the baton forward from behind the riot shield (a shield bash), shield held forward. Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/sniper-die: On-foot street stage: foot/sniper-die
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/sniper-die.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/sniper-die.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Sniper, rooftop marksman, pose: collapsing backwards, nearly horizontal in the air, weapon dropping from the hand. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Sniper, rooftop marksman), collapsing backwards, nearly horizontal in the air, weapon dropping from the hand. Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/sniper-idle: On-foot street stage: foot/sniper-idle
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/sniper-idle.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/sniper-idle.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Sniper, rooftop marksman, pose: standing relaxed in a ready stance, weapon held low, weight on both feet. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Sniper, rooftop marksman), standing relaxed in a ready stance, weapon held low, weight on both feet. Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/sniper-jump: On-foot street stage: foot/sniper-jump
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/sniper-jump.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/sniper-jump.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Sniper, rooftop marksman, pose: jumping up, knees tucked, one arm up, weapon arm forward. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Sniper, rooftop marksman), jumping up, knees tucked, one arm up, weapon arm forward. Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/sniper-melee: On-foot street stage: foot/sniper-melee
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/sniper-melee.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/sniper-melee.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Sniper, rooftop marksman, pose: swinging the weapon in a hard forward attack, body lunging, motion trail. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Sniper, rooftop marksman), swinging the weapon in a hard forward attack, body lunging, motion trail. Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/sniper-run-a: On-foot street stage: foot/sniper-run-a
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/sniper-run-a.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/sniper-run-a.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Sniper, rooftop marksman, pose: running, mid-stride with the FRONT leg stretched forward and the back leg pushing off, leaning forward, arms swinging (contact frame of a run cycle). Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Sniper, rooftop marksman), running, mid-stride with the FRONT leg stretched forward and the back leg pushing off, leaning forward, arms swinging (contact frame of a run cycle). Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/sniper-run-b: On-foot street stage: foot/sniper-run-b
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/sniper-run-b.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/sniper-run-b.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Sniper, rooftop marksman, pose: running, the OPPOSITE stride to the first running frame: back leg passing under the body, other leg bent up (passing frame of a run cycle), leaning forward. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Sniper, rooftop marksman), running, the OPPOSITE stride to the first running frame: back leg passing under the body, other leg bent up (passing frame of a run cycle), leaning forward. Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/sniper-shoot: On-foot street stage: foot/sniper-shoot
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/sniper-shoot.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/sniper-shoot.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Sniper, rooftop marksman, pose: standing and aiming the weapon straight forward with a stiff arm, muzzle flash at the tip. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Sniper, rooftop marksman), standing and aiming the weapon straight forward with a stiff arm, muzzle flash at the tip. Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/turret-die: On-foot street stage: foot/turret-die
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/turret-die.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/turret-die.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Turret, street gun, pose: collapsing backwards, nearly horizontal in the air, weapon dropping from the hand. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Turret, street gun), blowing up in a fireball, dome flying off, smoke. Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/turret-idle: On-foot street stage: foot/turret-idle
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/turret-idle.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/turret-idle.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Turret, street gun, pose: standing relaxed in a ready stance, weapon held low, weight on both feet. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Turret, street gun), standing still, barrel slightly raised, a small red light blinking. Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/turret-shoot: On-foot street stage: foot/turret-shoot
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/turret-shoot.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/turret-shoot.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Turret, street gun, pose: standing and aiming the weapon straight forward with a stiff arm, muzzle flash at the tip. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Turret, street gun), firing the barrel forward, muzzle flash, small recoil. Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/warden-die: On-foot street stage: foot/warden-die
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/warden-die.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/warden-die.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Warden, corporate enforcer (boss), pose: collapsing backwards, nearly horizontal in the air, weapon dropping from the hand. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Warden, corporate enforcer (boss)), collapsing backwards, nearly horizontal in the air, weapon dropping from the hand. Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/warden-idle: On-foot street stage: foot/warden-idle
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/warden-idle.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/warden-idle.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Warden, corporate enforcer (boss), pose: standing relaxed in a ready stance, weapon held low, weight on both feet. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Warden, corporate enforcer (boss)), standing relaxed in a ready stance, weapon held low, weight on both feet. Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/warden-jump: On-foot street stage: foot/warden-jump
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/warden-jump.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/warden-jump.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Warden, corporate enforcer (boss), pose: jumping up, knees tucked, one arm up, weapon arm forward. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Warden, corporate enforcer (boss)), jumping up, knees tucked, one arm up, weapon arm forward. Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/warden-melee: On-foot street stage: foot/warden-melee
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/warden-melee.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/warden-melee.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Warden, corporate enforcer (boss), pose: swinging the weapon in a hard forward attack, body lunging, motion trail. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Warden, corporate enforcer (boss)), slashing the energy blade in a wide arc, motion trail. Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/warden-run-a: On-foot street stage: foot/warden-run-a
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/warden-run-a.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/warden-run-a.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Warden, corporate enforcer (boss), pose: running, mid-stride with the FRONT leg stretched forward and the back leg pushing off, leaning forward, arms swinging (contact frame of a run cycle). Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Warden, corporate enforcer (boss)), running, mid-stride with the FRONT leg stretched forward and the back leg pushing off, leaning forward, arms swinging (contact frame of a run cycle). Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/warden-run-b: On-foot street stage: foot/warden-run-b
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/warden-run-b.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/warden-run-b.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Warden, corporate enforcer (boss), pose: running, the OPPOSITE stride to the first running frame: back leg passing under the body, other leg bent up (passing frame of a run cycle), leaning forward. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Warden, corporate enforcer (boss)), running, the OPPOSITE stride to the first running frame: back leg passing under the body, other leg bent up (passing frame of a run cycle), leaning forward. Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### foot/warden-shoot: On-foot street stage: foot/warden-shoot
- Why: new weapons and fusions. On-foot street stage art (placeholders drawn in code until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `foot/warden-shoot.webp` (laptop) -> `games/mainhattan-nightrun/media/foot/warden-shoot.webp`
- Size/ratio: 1024x1024, ratio 1:1, transparent (flat white background, we key it)
- Note: Facing RIGHT, full body, feet at the bottom edge, transparent background (we cut the white out), 1024x1024. Same character as Warden, corporate enforcer (boss), pose: standing and aiming the weapon straight forward with a stiff arm, muzzle flash at the tip. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: Painted cyberpunk Frankfurt 2099, hand-painted game art, rain, teal and magenta neon, readable silhouettes, crisp dark outline, chunky shapes that read at small size. Same character as the reference (Warden, corporate enforcer (boss)), leaning forward and firing a gold energy bolt from the blade held out, flash at the tip. Keep the same design, colours, proportions and painted style as the reference. 1024x1024, flat plain white background, character facing right, full body, feet near the bottom edge, no text, no letters, no logos.

### char-ally: Story cast: char-ally
- Why: new weapons and fusions. New weapons and fusions: Story dialogue card, STORY LOG timeline and stage plate preview (a coloured hex badge with the initial until this is real art)
- Type: painting; priority 3 (missing extra)
- Save as: `char-ally.webp` (laptop) -> `games/mainhattan-nightrun/media/char-ally.webp`
- Size/ratio: 256x256, ratio 1:1, transparent (flat white background, we key it)
- Note: Portrait bust, Wren: mysterious ally, hooded figure half in static, lime green signal glow. Accent colour #b6ff5a. Square 256x256, head and shoulders centred, dark transparent-friendly background, painted neon style like the boss portraits. Shown cropped to a circle. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: portrait bust of Wren: mysterious ally, hooded figure half in static, lime green signal glow, head and shoulders centred, painted neon cyberpunk look like the existing boss portraits, accent glow #b6ff5a, no text, letters or numbers, single object, centred, plain flat white background, no shadow

### char-courier: Story cast: char-courier
- Why: new weapons and fusions. New weapons and fusions: Story dialogue card, STORY LOG timeline and stage plate preview (a coloured hex badge with the initial until this is real art)
- Type: painting; priority 3 (missing extra)
- Save as: `char-courier.webp` (laptop) -> `games/mainhattan-nightrun/media/char-courier.webp`
- Size/ratio: 256x256, ratio 1:1, transparent (flat white background, we key it)
- Note: Portrait bust, Courier: the player pilot, young night runner, visor pushed up, cyan rim light. Accent colour #19e3ff. Square 256x256, head and shoulders centred, dark transparent-friendly background, painted neon style like the boss portraits. Shown cropped to a circle. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: portrait bust of Courier: the player pilot, young night runner, visor pushed up, cyan rim light, head and shoulders centred, painted neon cyberpunk look like the existing boss portraits, accent glow #19e3ff, no text, letters or numbers, single object, centred, plain flat white background, no shadow

### char-dispatch: Story cast: char-dispatch
- Why: new weapons and fusions. New weapons and fusions: Story dialogue card, STORY LOG timeline and stage plate preview (a coloured hex badge with the initial until this is real art)
- Type: painting; priority 3 (missing extra)
- Save as: `char-dispatch.webp` (laptop) -> `games/mainhattan-nightrun/media/char-dispatch.webp`
- Size/ratio: 256x256, ratio 1:1, transparent (flat white background, we key it)
- Note: Portrait bust, Oda: the dispatcher, headset, warm amber light from a console, calm tired eyes. Accent colour #ffb020. Square 256x256, head and shoulders centred, dark transparent-friendly background, painted neon style like the boss portraits. Shown cropped to a circle. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: portrait bust of Oda: the dispatcher, headset, warm amber light from a console, calm tired eyes, head and shoulders centred, painted neon cyberpunk look like the existing boss portraits, accent glow #ffb020, no text, letters or numbers, single object, centred, plain flat white background, no shadow

### char-lumen: Story cast: char-lumen
- Why: new weapons and fusions. New weapons and fusions: Story dialogue card, STORY LOG timeline and stage plate preview (a coloured hex badge with the initial until this is real art)
- Type: painting; priority 3 (missing extra)
- Save as: `char-lumen.webp` (laptop) -> `games/mainhattan-nightrun/media/char-lumen.webp`
- Size/ratio: 256x256, ratio 1:1, transparent (flat white background, we key it)
- Note: Portrait bust, Lumen: the city AI, no human face, a calm violet glowing lattice or mask of light. Accent colour #b58cff. Square 256x256, head and shoulders centred, dark transparent-friendly background, painted neon style like the boss portraits. Shown cropped to a circle. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: portrait bust of Lumen: the city AI, no human face, a calm violet glowing lattice or mask of light, head and shoulders centred, painted neon cyberpunk look like the existing boss portraits, accent glow #b58cff, no text, letters or numbers, single object, centred, plain flat white background, no shadow

### char-mechanic: Story cast: char-mechanic
- Why: new weapons and fusions. New weapons and fusions: Story dialogue card, STORY LOG timeline and stage plate preview (a coloured hex badge with the initial until this is real art)
- Type: painting; priority 3 (missing extra)
- Save as: `char-mechanic.webp` (laptop) -> `games/mainhattan-nightrun/media/char-mechanic.webp`
- Size/ratio: 256x256, ratio 1:1, transparent (flat white background, we key it)
- Note: Portrait bust, Pfann: old shop keeper, grease-stained goggles on forehead, mint work-lamp glow. Accent colour #7dffd8. Square 256x256, head and shoulders centred, dark transparent-friendly background, painted neon style like the boss portraits. Shown cropped to a circle. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: portrait bust of Pfann: old shop keeper, grease-stained goggles on forehead, mint work-lamp glow, head and shoulders centred, painted neon cyberpunk look like the existing boss portraits, accent glow #7dffd8, no text, letters or numbers, single object, centred, plain flat white background, no shadow

### char-rival: Story cast: char-rival
- Why: new weapons and fusions. New weapons and fusions: Story dialogue card, STORY LOG timeline and stage plate preview (a coloured hex badge with the initial until this is real art)
- Type: painting; priority 3 (missing extra)
- Save as: `char-rival.webp` (laptop) -> `games/mainhattan-nightrun/media/char-rival.webp`
- Size/ratio: 256x256, ratio 1:1, transparent (flat white background, we key it)
- Note: Portrait bust, Vex: rival racer, helmet with a red ghost-ship decal, smirk, hot pink rim light. Accent colour #ff2d95. Square 256x256, head and shoulders centred, dark transparent-friendly background, painted neon style like the boss portraits. Shown cropped to a circle. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: portrait bust of Vex: rival racer, helmet with a red ghost-ship decal, smirk, hot pink rim light, head and shoulders centred, painted neon cyberpunk look like the existing boss portraits, accent glow #ff2d95, no text, letters or numbers, single object, centred, plain flat white background, no shadow

### wp-drone: Weapons: wp-drone
- Why: new weapons and fusions. New weapons and fusions: WEAPONS sheet and Garage > WEAPONS card for Echo Drone (an animated vector demo until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `wp-drone.webp` (laptop) -> `games/mainhattan-nightrun/media/wp-drone.webp`
- Size/ratio: 256x256, ratio 1:1, transparent (flat white background, we key it)
- Note: Echo Drone weapon card icon: a small lilac diamond-shaped drone with a pulsing halo, firing a bolt that leaves a ghost copy of itself behind. Square, transparent, painted neon look. Paint at 1024 px or larger, we convert to 256x256. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: a game icon of a small lilac diamond-shaped drone with a pulsing halo, firing a bolt that leaves a ghost copy of itself behind, centred single subject on a dark gunmetal bezel, painted neon cyberpunk look, no text, letters or numbers, single object, centred, plain flat white background, no shadow

### wp-flame: Weapons: wp-flame
- Why: new weapons and fusions. New weapons and fusions: WEAPONS sheet and Garage > WEAPONS card for Flame Arc (an animated vector demo until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `wp-flame.webp` (laptop) -> `games/mainhattan-nightrun/media/wp-flame.webp`
- Size/ratio: 256x256, ratio 1:1, transparent (flat white background, we key it)
- Note: Flame Arc weapon card icon: a wide fan of orange and red flame fanning out from a small ship nose, bright yellow core, drifting embers. Square, transparent, painted neon look. Paint at 1024 px or larger, we convert to 256x256. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: a game icon of a wide fan of orange and red flame fanning out from a small ship nose, bright yellow core, drifting embers, centred single subject on a dark gunmetal bezel, painted neon cyberpunk look, no text, letters or numbers, single object, centred, plain flat white background, no shadow

### wp-frost: Weapons: wp-frost
- Why: new weapons and fusions. New weapons and fusions: WEAPONS sheet and Garage > WEAPONS card for Frost Beam (an animated vector demo until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `wp-frost.webp` (laptop) -> `games/mainhattan-nightrun/media/wp-frost.webp`
- Size/ratio: 256x256, ratio 1:1, transparent (flat white background, we key it)
- Note: Frost Beam weapon card icon: a pale ice-blue beam of light that leaves a trail of frost crystals and snowflake sparks, a faint frozen halo around its tip. Square, transparent, painted neon look. Paint at 1024 px or larger, we convert to 256x256. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: a game icon of a pale ice-blue beam of light that leaves a trail of frost crystals and snowflake sparks, a faint frozen halo around its tip, centred single subject on a dark gunmetal bezel, painted neon cyberpunk look, no text, letters or numbers, single object, centred, plain flat white background, no shadow

### wp-rail: Weapons: wp-rail
- Why: new weapons and fusions. New weapons and fusions: WEAPONS sheet and Garage > WEAPONS card for Rail Sniper (an animated vector demo until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `wp-rail.webp` (laptop) -> `games/mainhattan-nightrun/media/wp-rail.webp`
- Size/ratio: 256x256, ratio 1:1, transparent (flat white background, we key it)
- Note: Rail Sniper weapon card icon: a long thin hot-pink piercing rail shot with a white core and charged ring at its muzzle, tiny sparks along the line. Square, transparent, painted neon look. Paint at 1024 px or larger, we convert to 256x256. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: a game icon of a long thin hot-pink piercing rail shot with a white core and charged ring at its muzzle, tiny sparks along the line, centred single subject on a dark gunmetal bezel, painted neon cyberpunk look, no text, letters or numbers, single object, centred, plain flat white background, no shadow

### wp-shell: Weapons: wp-shell
- Why: new weapons and fusions. New weapons and fusions: WEAPONS sheet and Garage > WEAPONS card for Shrapnel Shell (an animated vector demo until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `wp-shell.webp` (laptop) -> `games/mainhattan-nightrun/media/wp-shell.webp`
- Size/ratio: 256x256, ratio 1:1, transparent (flat white background, we key it)
- Note: Shrapnel Shell weapon card icon: an amber heavy shell bursting into a cone of sharp glowing fragments, a bright flash at the centre. Square, transparent, painted neon look. Paint at 1024 px or larger, we convert to 256x256. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: a game icon of an amber heavy shell bursting into a cone of sharp glowing fragments, a bright flash at the centre, centred single subject on a dark gunmetal bezel, painted neon cyberpunk look, no text, letters or numbers, single object, centred, plain flat white background, no shadow

### wp-storm: Weapons: wp-storm
- Why: new weapons and fusions. New weapons and fusions: WEAPONS sheet and Garage > WEAPONS card for Storm Cell (an animated vector demo until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `wp-storm.webp` (laptop) -> `games/mainhattan-nightrun/media/wp-storm.webp`
- Size/ratio: 256x256, ratio 1:1, transparent (flat white background, we key it)
- Note: Storm Cell weapon card icon: a yellow ring-shaped lightning field with dotted rotating arcs and a small bolt striking from the centre. Square, transparent, painted neon look. Paint at 1024 px or larger, we convert to 256x256. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: a game icon of a yellow ring-shaped lightning field with dotted rotating arcs and a small bolt striking from the centre, centred single subject on a dark gunmetal bezel, painted neon cyberpunk look, no text, letters or numbers, single object, centred, plain flat white background, no shadow

### wp-wave: Weapons: wp-wave
- Why: new weapons and fusions. New weapons and fusions: WEAPONS sheet and Garage > WEAPONS card for Plasma Wave (an animated vector demo until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `wp-wave.webp` (laptop) -> `games/mainhattan-nightrun/media/wp-wave.webp`
- Size/ratio: 256x256, ratio 1:1, transparent (flat white background, we key it)
- Note: Plasma Wave weapon card icon: a widening crescent wave of electric blue plasma with rippling echo arcs behind it, tiny spark particles. Square, transparent, painted neon look. Paint at 1024 px or larger, we convert to 256x256. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: a game icon of a widening crescent wave of electric blue plasma with rippling echo arcs behind it, tiny spark particles, centred single subject on a dark gunmetal bezel, painted neon cyberpunk look, no text, letters or numbers, single object, centred, plain flat white background, no shadow

### wp-well: Weapons: wp-well
- Why: new weapons and fusions. New weapons and fusions: WEAPONS sheet and Garage > WEAPONS card for Gravity Well (an animated vector demo until this exists)
- Type: painting; priority 3 (missing extra)
- Save as: `wp-well.webp` (laptop) -> `games/mainhattan-nightrun/media/wp-well.webp`
- Size/ratio: 256x256, ratio 1:1, transparent (flat white background, we key it)
- Note: Gravity Well weapon card icon: a deep violet swirling orb bending space around it, thin spiral lines of light being pulled into its dark glowing core. Square, transparent, painted neon look. Paint at 1024 px or larger, we convert to 256x256. Paint at 1024x1024 or larger; we crop and convert.
- Prompt: a game icon of a deep violet swirling orb bending space around it, thin spiral lines of light being pulled into its dark glowing core, centred single subject on a dark gunmetal bezel, painted neon cyberpunk look, no text, letters or numbers, single object, centred, plain flat white background, no shadow

## Nebula Aces (`nebula-aces`): 1

Style block (in front of every picture prompt): Hand-painted gouache sci-fi illustration for a starfighter duel game, deep indigo space, glowing engine light, clean readable shapes, retro-futurist, rich but not neon colours, no text

### gx-bar-plate: gx bar plate
- Why: look-check finding. Look-check: gx bar plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `gx-bar-plate.webp` (laptop) -> `games/nebula-aces/media/gx-bar-plate.webp`
- Size/ratio: 1024x512, ratio 8.86, transparent (flat white background, we key it)
- Prompt: Hand-painted gouache sci-fi illustration for a starfighter duel game, deep indigo space, glowing engine light, clean readable shapes, retro-futurist, rich but not neon colours, no text. a single gx bar plate, game art for a board game, single object, centred, plain flat white background, no shadow, no text

## Rampart & Vine (`rampart-and-vine`): 3

Style block (in front of every picture prompt): Hand-painted gouache illustration for a medieval valley tile-laying game, green fields, stone towers and vines, warm afternoon light, matte paper texture, slightly wobbly dark brown outline, simple readable silhouette, no text

### card-frame: card frame
- Why: look-check finding. Look-check: card frame looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `card-frame.webp` (laptop) -> `games/rampart-and-vine/media/card-frame.webp`
- Size/ratio: 512x1024, ratio 0.68, transparent (flat white background, we key it)
- Prompt: Hand-painted gouache illustration for a medieval valley tile-laying game, green fields, stone towers and vines, warm afternoon light, matte paper texture, slightly wobbly dark brown outline, simple readable silhouette, no text. a single card frame, game art for a board game, single object, centred, plain flat white background, no shadow, no text

### scrim-plate: scrim plate
- Why: look-check finding. Look-check: scrim plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `scrim-plate.webp` (laptop) -> `games/rampart-and-vine/media/scrim-plate.webp`
- Size/ratio: 1024x1024, ratio 0.51
- Prompt: Hand-painted gouache illustration for a medieval valley tile-laying game, green fields, stone towers and vines, warm afternoon light, matte paper texture, slightly wobbly dark brown outline, simple readable silhouette, no text. a single scrim plate, game art for a board game, no text

### top-plate: top plate
- Why: look-check finding. Look-check: top plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `top-plate.webp` (laptop) -> `games/rampart-and-vine/media/top-plate.webp`
- Size/ratio: 1024x512, ratio 7.22, transparent (flat white background, we key it)
- Prompt: Hand-painted gouache illustration for a medieval valley tile-laying game, green fields, stone towers and vines, warm afternoon light, matte paper texture, slightly wobbly dark brown outline, simple readable silhouette, no text. a single top plate, game art for a board game, single object, centred, plain flat white background, no shadow, no text

## Sands of Qamar (`sands-of-qamar`): 8

Style block (in front of every picture prompt): Hand-painted gouache illustration for a bazaar-and-palace bidding game, warm sand, copper and lapis blue, lantern light, soft rim light, matte paper texture, slightly wobbly dark brown outline, simple readable silhouette, no text

### dcard-plate: dcard plate
- Why: look-check finding. Look-check: dcard plate looks plain on screen | Look-check: dcard plate looks plain on screen | Look-check: dcard plate looks plain on screen | Look-check: dcard plate looks plain on screen | Look-check: dcard plate looks plain on screen | Look-check: dcard plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `dcard-plate.webp` (laptop) -> `games/sands-of-qamar/media/dcard-plate.webp`
- Size/ratio: 512x512, ratio 4.16, transparent (flat white background, we key it)
- Prompt: Hand-painted gouache illustration for a bazaar-and-palace bidding game, warm sand, copper and lapis blue, lantern light, soft rim light, matte paper texture, slightly wobbly dark brown outline, simple readable silhouette, no text. a single dcard plate, game art for a board game, single object, centred, plain flat white background, no shadow, no text

### gx-bar-plate: gx bar plate
- Why: look-check finding. Look-check: gx bar plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `gx-bar-plate.webp` (laptop) -> `games/sands-of-qamar/media/gx-bar-plate.webp`
- Size/ratio: 1024x512, ratio 7.5, transparent (flat white background, we key it)
- Prompt: Hand-painted gouache illustration for a bazaar-and-palace bidding game, warm sand, copper and lapis blue, lantern light, soft rim light, matte paper texture, slightly wobbly dark brown outline, simple readable silhouette, no text. a single gx bar plate, game art for a board game, single object, centred, plain flat white background, no shadow, no text

### gx-drawer-head-plate: gx drawer head plate
- Why: look-check finding. Look-check: gx drawer head plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `gx-drawer-head-plate.webp` (laptop) -> `games/sands-of-qamar/media/gx-drawer-head-plate.webp`
- Size/ratio: 1024x512, ratio 5.96, transparent (flat white background, we key it)
- Prompt: Hand-painted gouache illustration for a bazaar-and-palace bidding game, warm sand, copper and lapis blue, lantern light, soft rim light, matte paper texture, slightly wobbly dark brown outline, simple readable silhouette, no text. a single gx drawer head plate, game art for a board game, single object, centred, plain flat white background, no shadow, no text

### mi-plate: mi plate
- Why: look-check finding. Look-check: mi plate looks plain on screen | Look-check: mi plate looks plain on screen | Look-check: mi plate looks plain on screen | Look-check: mi plate looks plain on screen | Look-check: mi plate looks plain on screen | Look-check: mi plate looks plain on screen | Look-check: mi plate looks plain on screen | Look-check: mi plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `mi-plate.webp` (laptop) -> `games/sands-of-qamar/media/mi-plate.webp`
- Size/ratio: 512x512, ratio 1.2, transparent (flat white background, we key it)
- Prompt: Hand-painted gouache illustration for a bazaar-and-palace bidding game, warm sand, copper and lapis blue, lantern light, soft rim light, matte paper texture, slightly wobbly dark brown outline, simple readable silhouette, no text. a single mi plate, game art for a board game, single object, centred, plain flat white background, no shadow, no text

### modal-plate: modal plate
- Why: look-check finding. Look-check: modal plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `modal-plate.webp` (laptop) -> `games/sands-of-qamar/media/modal-plate.webp`
- Size/ratio: 1024x1024, ratio 0.51
- Prompt: Hand-painted gouache illustration for a bazaar-and-palace bidding game, warm sand, copper and lapis blue, lantern light, soft rim light, matte paper texture, slightly wobbly dark brown outline, simple readable silhouette, no text. a single modal plate, game art for a board game, no text

### spot-plate: spot plate
- Why: look-check finding. Look-check: spot plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `spot-plate.webp` (laptop) -> `games/sands-of-qamar/media/spot-plate.webp`
- Size/ratio: 512x512, ratio 0.71, transparent (flat white background, we key it)
- Prompt: Hand-painted gouache illustration for a bazaar-and-palace bidding game, warm sand, copper and lapis blue, lantern light, soft rim light, matte paper texture, slightly wobbly dark brown outline, simple readable silhouette, no text. a single spot plate, game art for a board game, single object, centred, plain flat white background, no shadow, no text

### tile-blue-plate: tile blue plate
- Why: look-check finding. Look-check: tile blue plate looks plain on screen | Look-check: tile blue plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `tile-blue-plate.webp` (laptop) -> `games/sands-of-qamar/media/tile-blue-plate.webp`
- Size/ratio: 512x512, ratio 0.65, transparent (flat white background, we key it)
- Prompt: Hand-painted gouache illustration for a bazaar-and-palace bidding game, warm sand, copper and lapis blue, lantern light, soft rim light, matte paper texture, slightly wobbly dark brown outline, simple readable silhouette, no text. a single tile blue plate, game art for a board game, single object, centred, plain flat white background, no shadow, no text

### tile-red-plate: tile red plate
- Why: look-check finding. Look-check: tile red plate looks plain on screen | Look-check: tile red plate looks plain on screen | Look-check: tile red plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `tile-red-plate.webp` (laptop) -> `games/sands-of-qamar/media/tile-red-plate.webp`
- Size/ratio: 512x512, ratio 0.65, transparent (flat white background, we key it)
- Prompt: Hand-painted gouache illustration for a bazaar-and-palace bidding game, warm sand, copper and lapis blue, lantern light, soft rim light, matte paper texture, slightly wobbly dark brown outline, simple readable silhouette, no text. a single tile red plate, game art for a board game, single object, centred, plain flat white background, no shadow, no text

## Shipwreck Isle (`shipwreck-isle`): 5

Style block (in front of every picture prompt): Tropical castaway gouache illustration for a co-operative island survival card game, turquoise, sand, jungle green and driftwood colours, soft rim light, matte paper texture, slightly wobbly dark ink outline, simple readable silhouette that works small, centred, plenty of margin, no text

### gx-bar-plate: gx bar plate
- Why: look-check finding. Look-check: gx bar plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `gx-bar-plate.webp` (laptop) -> `games/shipwreck-isle/media/gx-bar-plate.webp`
- Size/ratio: 1024x512, ratio 8.86, transparent (flat white background, we key it)
- Prompt: Tropical castaway gouache illustration for a co-operative island survival card game, turquoise, sand, jungle green and driftwood colours, soft rim light, matte paper texture, slightly wobbly dark ink outline, simple readable silhouette that works small, centred, plenty of margin, no text. a single gx bar plate, game art for a board game, single object, centred, plain flat white background, no shadow, no text

### gxt-b-button-plate: gxt b button plate
- Why: look-check finding. Look-check: gxt b button plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `gxt-b-button-plate.webp` (laptop) -> `games/shipwreck-isle/media/gxt-b-button-plate.webp`
- Size/ratio: 1024x512, ratio 6.29, transparent (flat white background, we key it)
- Prompt: Tropical castaway gouache illustration for a co-operative island survival card game, turquoise, sand, jungle green and driftwood colours, soft rim light, matte paper texture, slightly wobbly dark ink outline, simple readable silhouette that works small, centred, plenty of margin, no text. a single gxt b button plate, game art for a board game, single object, centred, plain flat white background, no shadow, no text

### gxt-b-pri-button-plate: gxt b pri button plate
- Why: look-check finding. Look-check: gxt b pri button plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `gxt-b-pri-button-plate.webp` (laptop) -> `games/shipwreck-isle/media/gxt-b-pri-button-plate.webp`
- Size/ratio: 1024x512, ratio 6.29, transparent (flat white background, we key it)
- Prompt: Tropical castaway gouache illustration for a co-operative island survival card game, turquoise, sand, jungle green and driftwood colours, soft rim light, matte paper texture, slightly wobbly dark ink outline, simple readable silhouette that works small, centred, plenty of margin, no text. a single gxt b pri button plate, game art for a board game, single object, centred, plain flat white background, no shadow, no text

### scen-button-plate: scen button plate
- Why: look-check finding. Look-check: scen button plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `scen-button-plate.webp` (laptop) -> `games/shipwreck-isle/media/scen-button-plate.webp`
- Size/ratio: 1024x512, ratio 2.44, transparent (flat white background, we key it)
- Prompt: Tropical castaway gouache illustration for a co-operative island survival card game, turquoise, sand, jungle green and driftwood colours, soft rim light, matte paper texture, slightly wobbly dark ink outline, simple readable silhouette that works small, centred, plenty of margin, no text. a single scen button plate, game art for a board game, single object, centred, plain flat white background, no shadow, no text

### char-soldier: Card art, part 2
- Why: missing. Missing: picture not yet made
- Type: painting; priority 3 (missing extra)
- Save as: `char-soldier.webp` (laptop) -> `games-src/rc/art/char-soldier.webp`
- Size/ratio: 256x256, ratio 1:1
- Note: Character card picture. We crop media/camp-soldier.webp from this one.
- Prompt: Tropical castaway gouache illustration for a co-operative island survival card game, turquoise, sand, jungle green and driftwood colours, soft rim light, matte paper texture, slightly wobbly dark ink outline, simple readable silhouette that works small, centred, plenty of margin, no text. The Soldier: a weary castaway soldier in a tattered red coat with a flintlock pistol on his belt, no text, letters or numbers

## Short Fuse (`short-fuse`): 9

Style block (in front of every picture prompt): Workshop gouache illustration for a cheerful bomb-defusal crew card game, warm lamplight against cool blueprint blues, brass and copper wire, slightly wobbly dark ink outline, matte paper texture, simple readable silhouette, no text

### gx-bar-plate: gx bar plate
- Why: look-check finding. Look-check: gx bar plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `gx-bar-plate.webp` (laptop) -> `games/short-fuse/media/gx-bar-plate.webp`
- Size/ratio: 1024x512, ratio 8.13, transparent (flat white background, we key it)
- Prompt: Workshop gouache illustration for a cheerful bomb-defusal crew card game, warm lamplight against cool blueprint blues, brass and copper wire, slightly wobbly dark ink outline, matte paper texture, simple readable silhouette, no text. a single gx bar plate, game art for a board game, single object, centred, plain flat white background, no shadow, no text

### gx-drawer-head-plate: gx drawer head plate
- Why: look-check finding. Look-check: gx drawer head plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `gx-drawer-head-plate.webp` (laptop) -> `games/short-fuse/media/gx-drawer-head-plate.webp`
- Size/ratio: 1024x512, ratio 6.42, transparent (flat white background, we key it)
- Prompt: Workshop gouache illustration for a cheerful bomb-defusal crew card game, warm lamplight against cool blueprint blues, brass and copper wire, slightly wobbly dark ink outline, matte paper texture, simple readable silhouette, no text. a single gx drawer head plate, game art for a board game, single object, centred, plain flat white background, no shadow, no text

### plate-mine-plate: plate mine plate
- Why: look-check finding. Look-check: plate mine plate looks plain on screen | Look-check: plate mine plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `plate-mine-plate.webp` (laptop) -> `games/short-fuse/media/plate-mine-plate.webp`
- Size/ratio: 512x512, ratio 4.25, transparent (flat white background, we key it)
- Prompt: Workshop gouache illustration for a cheerful bomb-defusal crew card game, warm lamplight against cool blueprint blues, brass and copper wire, slightly wobbly dark ink outline, matte paper texture, simple readable silhouette, no text. a single plate mine plate, game art for a board game, single object, centred, plain flat white background, no shadow, no text

### plate-plate: plate plate
- Why: look-check finding. Look-check: plate plate looks plain on screen | Look-check: plate plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `plate-plate.webp` (laptop) -> `games/short-fuse/media/plate-plate.webp`
- Size/ratio: 512x512, ratio 5.91, transparent (flat white background, we key it)
- Prompt: Workshop gouache illustration for a cheerful bomb-defusal crew card game, warm lamplight against cool blueprint blues, brass and copper wire, slightly wobbly dark ink outline, matte paper texture, simple readable silhouette, no text. a single plate plate, game art for a board game, single object, centred, plain flat white background, no shadow, no text

### rp-plate: rp plate
- Why: look-check finding. Look-check: rp plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `rp-plate.webp` (laptop) -> `games/short-fuse/media/rp-plate.webp`
- Size/ratio: 512x512, ratio 11.26, transparent (flat white background, we key it)
- Prompt: Workshop gouache illustration for a cheerful bomb-defusal crew card game, warm lamplight against cool blueprint blues, brass and copper wire, slightly wobbly dark ink outline, matte paper texture, simple readable silhouette, no text. a single rp plate, game art for a board game, single object, centred, plain flat white background, no shadow, no text

### start-plate: start plate
- Why: look-check finding. Look-check: start plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `start-plate.webp` (laptop) -> `games/short-fuse/media/start-plate.webp`
- Size/ratio: 1024x1024, ratio 0.51
- Prompt: Workshop gouache illustration for a cheerful bomb-defusal crew card game, warm lamplight against cool blueprint blues, brass and copper wire, slightly wobbly dark ink outline, matte paper texture, simple readable silhouette, no text. a single start plate, game art for a board game, no text

### tb-plate: tb plate
- Why: look-check finding. Look-check: tb plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `tb-plate.webp` (laptop) -> `games/short-fuse/media/tb-plate.webp`
- Size/ratio: 1024x1024, ratio 0.55
- Prompt: Workshop gouache illustration for a cheerful bomb-defusal crew card game, warm lamplight against cool blueprint blues, brass and copper wire, slightly wobbly dark ink outline, matte paper texture, simple readable silhouette, no text. a single tb plate, game art for a board game, no text

### tile-crew-plate: tile crew plate
- Why: look-check finding. Look-check: tile crew plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `tile-crew-plate.webp` (laptop) -> `games/short-fuse/media/tile-crew-plate.webp`
- Size/ratio: 512x512, ratio 0.77, transparent (flat white background, we key it)
- Prompt: Workshop gouache illustration for a cheerful bomb-defusal crew card game, warm lamplight against cool blueprint blues, brass and copper wire, slightly wobbly dark ink outline, matte paper texture, simple readable silhouette, no text. a single tile crew plate, game art for a board game, single object, centred, plain flat white background, no shadow, no text

### tile-mine-plate: tile mine plate
- Why: look-check finding. Look-check: tile mine plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `tile-mine-plate.webp` (laptop) -> `games/short-fuse/media/tile-mine-plate.webp`
- Size/ratio: 512x512, ratio 0.76, transparent (flat white background, we key it)
- Prompt: Workshop gouache illustration for a cheerful bomb-defusal crew card game, warm lamplight against cool blueprint blues, brass and copper wire, slightly wobbly dark ink outline, matte paper texture, simple readable silhouette, no text. a single tile mine plate, game art for a board game, single object, centred, plain flat white background, no shadow, no text

## Sunglaze (`sunglaze`): 1

Style block (in front of every picture prompt): Hand-painted gouache illustration for a glazed-tile mosaic workshop game, jewel-bright glaze colours, warm kiln glow, matte paper texture, slightly wobbly dark ink outline, simple readable silhouette, no text

### btn-sm-button-plate: btn sm button plate
- Why: look-check finding. Look-check: btn sm button plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `btn-sm-button-plate.webp` (laptop) -> `games/sunglaze/media/btn-sm-button-plate.webp`
- Size/ratio: 512x512, ratio 1.31, transparent (flat white background, we key it)
- Prompt: Hand-painted gouache illustration for a glazed-tile mosaic workshop game, jewel-bright glaze colours, warm kiln glow, matte paper texture, slightly wobbly dark ink outline, simple readable silhouette, no text. a single btn sm button plate, game art for a board game, single object, centred, plain flat white background, no shadow, no text

## The Thornbound Throne (`thornbound`): 7

Style block (in front of every picture prompt): Dark-fairytale court painting in deep green, crimson and tarnished gold, candlelit, painterly brushwork, rich shadows, no text, no lettering, no frame.

### board-plate: board plate
- Why: look-check finding. Look-check: board plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `board-plate.webp` (laptop) -> `games/thornbound/media/board-plate.webp`
- Size/ratio: 1024x1024, ratio 0.71
- Prompt: Dark-fairytale court painting in deep green, crimson and tarnished gold, candlelit, painterly brushwork, rich shadows, no text, no lettering, no frame. a single board plate, game art for a board game, no text

### gx-bar-plate: gx bar plate
- Why: look-check finding. Look-check: gx bar plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `gx-bar-plate.webp` (laptop) -> `games/thornbound/media/gx-bar-plate.webp`
- Size/ratio: 1024x512, ratio 8.86, transparent (flat white background, we key it)
- Prompt: Dark-fairytale court painting in deep green, crimson and tarnished gold, candlelit, painterly brushwork, rich shadows, no text, no lettering, no frame. a single gx bar plate, game art for a board game, single object, centred, plain flat white background, no shadow, no text

### gx-drawer-head-plate: gx drawer head plate
- Why: look-check finding. Look-check: gx drawer head plate looks plain on screen | Look-check: gx drawer head plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `gx-drawer-head-plate.webp` (laptop) -> `games/thornbound/media/gx-drawer-head-plate.webp`
- Size/ratio: 1024x512, ratio 6.42, transparent (flat white background, we key it)
- Prompt: Dark-fairytale court painting in deep green, crimson and tarnished gold, candlelit, painterly brushwork, rich shadows, no text, no lettering, no frame. a single gx drawer head plate, game art for a board game, single object, centred, plain flat white background, no shadow, no text

### gxh-ok-button-plate: gxh ok button plate
- Why: look-check finding. Look-check: gxh ok button plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `gxh-ok-button-plate.webp` (laptop) -> `games/thornbound/media/gxh-ok-button-plate.webp`
- Size/ratio: 512x512, ratio 2.04, transparent (flat white background, we key it)
- Prompt: Dark-fairytale court painting in deep green, crimson and tarnished gold, candlelit, painterly brushwork, rich shadows, no text, no lettering, no frame. a single gxh ok button plate, game art for a board game, single object, centred, plain flat white background, no shadow, no text

### tbtn-button-plate: tbtn button plate
- Why: look-check finding. Look-check: tbtn button plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `tbtn-button-plate.webp` (laptop) -> `games/thornbound/media/tbtn-button-plate.webp`
- Size/ratio: 1024x512, ratio 5.4, transparent (flat white background, we key it)
- Prompt: Dark-fairytale court painting in deep green, crimson and tarnished gold, candlelit, painterly brushwork, rich shadows, no text, no lettering, no frame. a single tbtn button plate, game art for a board game, single object, centred, plain flat white background, no shadow, no text

### tbtn-story-button-plate: tbtn story button plate
- Why: look-check finding. Look-check: tbtn story button plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `tbtn-story-button-plate.webp` (laptop) -> `games/thornbound/media/tbtn-story-button-plate.webp`
- Size/ratio: 1024x512, ratio 5.4, transparent (flat white background, we key it)
- Prompt: Dark-fairytale court painting in deep green, crimson and tarnished gold, candlelit, painterly brushwork, rich shadows, no text, no lettering, no frame. a single tbtn story button plate, game art for a board game, single object, centred, plain flat white background, no shadow, no text

### tkey-picture: tkey picture
- Why: look-check finding. Look-check: tkey picture looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `tkey-picture.webp` (laptop) -> `games/thornbound/media/tkey-picture.webp`
- Size/ratio: 1024x1024, ratio 0.51
- Prompt: Dark-fairytale court painting in deep green, crimson and tarnished gold, candlelit, painterly brushwork, rich shadows, no text, no lettering, no frame. a single tkey picture, game art for a board game, no text

## Tidewake (`tidewake`): 5

Style block (in front of every picture prompt): Hand-painted gouache illustration for a sea-tile navigation game with giant sea leviathans, deep teal water, warm lantern light, foam and scales, matte paper texture, slightly wobbly dark navy outline, simple readable silhouette, no text

### button-button-plate: button button plate
- Why: look-check finding. Look-check: button button plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `button-button-plate.webp` (laptop) -> `games/tidewake/media/button-button-plate.webp`
- Size/ratio: 512x512, ratio 3.63, transparent (flat white background, we key it)
- Prompt: Hand-painted gouache illustration for a sea-tile navigation game with giant sea leviathans, deep teal water, warm lantern light, foam and scales, matte paper texture, slightly wobbly dark navy outline, simple readable silhouette, no text. a single button button plate, game art for a board game, single object, centred, plain flat white background, no shadow, no text

### gx-bar-plate: gx bar plate
- Why: look-check finding. Look-check: gx bar plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `gx-bar-plate.webp` (laptop) -> `games/tidewake/media/gx-bar-plate.webp`
- Size/ratio: 1024x512, ratio 8.86, transparent (flat white background, we key it)
- Prompt: Hand-painted gouache illustration for a sea-tile navigation game with giant sea leviathans, deep teal water, warm lantern light, foam and scales, matte paper texture, slightly wobbly dark navy outline, simple readable silhouette, no text. a single gx bar plate, game art for a board game, single object, centred, plain flat white background, no shadow, no text

### gx-drawer-head-plate: gx drawer head plate
- Why: look-check finding. Look-check: gx drawer head plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `gx-drawer-head-plate.webp` (laptop) -> `games/tidewake/media/gx-drawer-head-plate.webp`
- Size/ratio: 1024x512, ratio 5.96, transparent (flat white background, we key it)
- Prompt: Hand-painted gouache illustration for a sea-tile navigation game with giant sea leviathans, deep teal water, warm lantern light, foam and scales, matte paper texture, slightly wobbly dark navy outline, simple readable silhouette, no text. a single gx drawer head plate, game art for a board game, single object, centred, plain flat white background, no shadow, no text

### gxh-ok-button-plate: gxh ok button plate
- Why: look-check finding. Look-check: gxh ok button plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `gxh-ok-button-plate.webp` (laptop) -> `games/tidewake/media/gxh-ok-button-plate.webp`
- Size/ratio: 512x512, ratio 1.99, transparent (flat white background, we key it)
- Prompt: Hand-painted gouache illustration for a sea-tile navigation game with giant sea leviathans, deep teal water, warm lantern light, foam and scales, matte paper texture, slightly wobbly dark navy outline, simple readable silhouette, no text. a single gxh ok button plate, game art for a board game, single object, centred, plain flat white background, no shadow, no text

### start-plate: start plate
- Why: look-check finding. Look-check: start plate looks plain on screen
- Type: painting; priority 1 (look-check)
- Save as: `start-plate.webp` (laptop) -> `games/tidewake/media/start-plate.webp`
- Size/ratio: 1024x1024, ratio 0.51
- Prompt: Hand-painted gouache illustration for a sea-tile navigation game with giant sea leviathans, deep teal water, warm lantern light, foam and scales, matte paper texture, slightly wobbly dark navy outline, simple readable silhouette, no text. a single start plate, game art for a board game, no text

