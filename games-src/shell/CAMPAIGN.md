# Campaign kit: story chapters, bosses and gradual difficulty

`gx-campaign.js` + `gx-campaign.css` add an opt-in **Story** mode to any game on the shelf. They are new files:
nothing in `shell.js` or `gx-kit.js` changes, and a game that never calls `GXC` is unaffected. The kit works with
or without `shell.js` / `gx-kit.js` loaded (it uses `GNS.result` when present). Demo: `campaign-demo.html`.

Each game owns two data files next to its source: `campaign.json` (chapters, below) and `CAMPAIGN-DESIGN.md`
(story premise, bosses, difficulty curve). The game implements its twists in its own setup or scoring code; the
normal game's rules never change.

## 0. Include it
```python
SRC['gx-campaign.js'] = os.path.join(SP, 'shell', 'gx-campaign.js')   # after shell.js / gx-kit.js
css += rd(os.path.join(SP, 'shell', 'gx-campaign.css'))
CAMPAIGN = rd(os.path.join(D, '..', 'campaign.json'))                  # inline as: window.CAMPAIGN = {...};
```
The screens are a full-page overlay (`.gxc`, z-index 60) appended to `<body>`. Theme with `--gxc-*` variables.

## 1. The data format (`campaign.json`, JSON-safe)
```jsonc
{
  "game": "tidewake",                       // shelf id, same as GNS / games/index.html
  "title": "The Drowned Crown",             // campaign name shown on the map
  "version": 1,
  "cast": {                                  // everyone who speaks or appears; portrait = art file name or an emoji
    "guide":  { "name": "Old Marrow", "portrait": "camp-marrow.webp", "emoji": "🧓", "color": "#3b7a8c" },
    "queen":  { "name": "The Tide Queen", "portrait": "camp-queen.webp", "emoji": "👑", "color": "#2d4f9e" }
  },
  "acts": [ { "act": 1, "title": "Low Tide", "blurb": "Learn the shallows." }, ... ],   // 3 acts
  "twists": [                                // the small menu this game implements (campaign only)
    { "id": "extra-pearls", "where": "setup", "how": "boss seat starts with +N pearls (N = param)" } ],
  "chapters": [ {
    "id": "c1", "act": 1, "title": "First Light",
    "boss": false,                           // the last chapter of every act is a boss (true)
    "intro": [ { "who": "guide", "text": "The tide is low. Let's practise." } ],   // 2–4 short lines (≤ 110 chars)
    "outro": [ { "who": "guide", "text": "You read the water well." } ],            // 1–3 lines, shown after a win
    "opponent": { "name": "Pip", "portrait": "camp-pip.webp", "emoji": "🐚", "cast": "pip",
                  "personality": "Cheerful, grabs whatever is closest.",
                  "aiLevel": "easy", "aiStyle": "greedy",
                  "taunt": "Ha! The tide favours me today.",    // boss wins (bosses only)
                  "praise": "Well sailed. The crown is yours." }, // boss loses (bosses only)
    "setup":  { "players": 2, "seed": null, "variant": "basic" },   // the game's own new-game options
    "twist":  null,                          // or { "id": "extra-pearls", "param": 2, "text": "Boss rule: the Tide Queen starts with 2 extra pearls." }
    "goal":   { "type": "win", "value": null, "text": "Win the game." },
    "hints":  true,                          // act 1 = true; game shows its suggestions / coach
    "stars":  [ { "text": "Win", "test": { "k": "won" } },
                { "text": "Score 20 or more", "test": { "k": "score", "op": ">=", "v": 20 } },
                { "text": "Win by 5 or more", "test": { "k": "margin", "op": ">=", "v": 5 } } ],
    "easier": { "aiLevel": "easy", "twist": null, "setup": {}, "maxStars": 2, "text": "The computer plays gently and the boss rule is off." },
    "unlock": [ { "type": "portrait", "id": "pip", "text": "Pip's portrait" } ]  // cosmetic or progression only
  } ]
}
```
Rules:
- **9 or 10 chapters in 3 acts**; the last chapter of each act is a boss (`boss: true`). Chapter `n` opens when
  chapter `n-1` is beaten (`requires` may override with a list of ids).
- **Act 1 teaches**: `aiLevel` easy, `hints` true, each goal teaches one idea, chapter 1 is winnable by a
  newcomer. **Act 2** normal. **Act 3** hard, every boss has a twist. Each act's first chapter is winnable by a
  newcomer to that act (no twist, or a gentle one).
- `goal.type`: `win` · `score` (value = minimum points, still must win unless `"winNotNeeded": true`) ·
  `margin` · `before-round` (finish before round `value`) · `survive` (co-op: complete the mission) ·
  `mission` (co-op: a named scenario/mission/airport) · `custom` (the game decides, `text` explains it).
  The goal text is concrete: "Win with at least 20 points", "Finish before round 6".
- `stars`: exactly 3; the first is always the chapter's basic goal. `test` is data: `{k, op, v}` checked against
  the game's `metrics(G)` (`op` default `>=`, `v` default truthy), or any object the game's `starsEarned` reads.
  Common keys: `won`, `score`, `margin`, `rounds`, `turns`, `lives`, `left` (resources left), `noUndo`, `hintsUsed`.
- `twist` ids come from the `twists` menu. A twist only applies inside the campaign, and its `text` is the plain
  sentence shown on the boss card ("Boss rule: …").
- `unlock.type`: `portrait` · `cardback` · `title` · `act` · `table` (a table/board skin) · `chapter`. No
  gameplay power, nothing bought.
- Original names only. Never the original game's, publisher's or designer's name.
- Optional per-chapter `players` / `seats` for co-op games live in `setup`; for co-op games the "opponent" is
  the scenario threat (`aiLevel` = the game's difficulty band, `aiStyle` = the threat's flavour).

## 2. Wire it
```js
GXC.init({
  game: 'tidewake', data: window.CAMPAIGN,
  startChapter: def => newGame(def.setup, { ai: def.opponent.aiLevel, style: def.opponent.aiStyle, twist: def.twist, hints: def.hints }),
  isWon:  (G, def) => G.winner === 0,                // the chapter's goal is met (co-op: mission succeeded; custom goals: the checkpoint)
  metrics: G => ({ won: G.winner === 0, score: G.score[0], margin: G.score[0] - G.score[1], rounds: G.round }),
  starsEarned: null,                                 // optional (G, def) => 0..3; default: count the stars tests on metrics(G)
  portrait: (who, size) => null,                     // optional: return a Node/URL for a cast id or file name; default emoji
  onExit: () => showTitle(),                         // the map's Back button
  scores: G => G.score, seats: G => [{ name: 'You', me: true }, { name: 'Tide Queen', ai: 'hard' }]   // for GNS
});
GXC.open();                  // title "Story" button -> chapter map
// on game over in a campaign game (check GXC.active()):
GXC.finish(G);               // stores the result, calls GNS.result({mode:'campaign'}), shows result + boss line + outro
```
Stars only count when `isWon` is true; the first star is that goal, so `stars[0].test` is informational.
Games whose AI is stronger at a *lower* setting (a weaker co-pilot makes a co-op game harder) must write `easier.aiLevel`
out in full: the default "one level down" only fits competitive games.
`startChapter` receives the **effective** chapter (already made easier when the player accepted the offer):
`def.easy` is true and `def.maxStars` is set. `GXC.active()` returns the chapter being played, or null.

Other calls: `GXC.scene(lines, {title})` → Promise (any story scene) · `GXC.bossCard(def)` → Promise ·
`GXC.result({won, stars, def, lines, unlocks})` → Promise · `GXC.progress()` · `GXC.reset()` ·
`GXC.validate(data)` → list of problems (node-safe: `node -e "console.log(require('./gx-campaign.js').validate(require('../tidewake/campaign.json')))"`).

## 3. Flow
Map → tap an open chapter → story intro (Skip) → boss card for bosses or twist chapters (name, portrait,
personality, "Boss rule: …") → `startChapter` → the game → `GXC.finish(G)` → result screen (stars, boss taunt or
praise, unlocks) → outro (wins only, skippable) → map. After **2 losses** on one chapter the intro offers
"Make it a bit easier" (applies `easier`, or by default one AI level down and no twist; at most 2 stars).

## 4. Save
`localStorage['gns-campaign-<game>']` (try/catch): `{v:1, ch:{<id>:{beaten, stars, best, tries, losses, easy}},
unlocked:[ids], last}`. Stars keep the best ever. `GNS.result({..., mode:'campaign', level, extra:{chapter, stars}})`.

## 5. The journey map (opt-in; owner, 22 Dec: "it should look more like a journey")
`gx-journey.js` + `gx-journey.css` replace the chapter map, story scenes, boss card and result by one drawn place with a road. First game: crown-city-smash
(`kot/place.js`, `kot/campaign.js`). A game that passes no `journey` keeps the old map, unchanged. To opt in:
1. Build: inline `gx-journey.js` BEFORE `gx-campaign.js`, and `gx-journey.css` after `gx-campaign.css`.
2. `campaign.json`: `"journey": true`, 9 to 32 chapters in 3 to 5 acts, act titles = region names. Each chapter has `"stop": {"line", "new", "after", "also"?}` in place of
   `intro`/`outro`: at most two short sentences before, the ONE new thing, one sentence after a win. `also` = a rival's head start in words.
   Chapters taken out go to `"retired": [{"id", "unlock"}]`, so what players won there stays won. Ids never change: they are the save.
3. `GXC.init({..., journey: {wide: PLACE, tall: PLACE, ...hooks}})`. wide = laptop, left to right, one screen, no scrolling (2048 x 1000);
   tall = phone, bottom to top, 402 wide, about 125 per stop.
   PLACE = `{w, h, stops: [[x,y]...], start: [x,y] (where the road begins), signs: [[x,y]...] one per region, boss: {stopIndex: [x, feetY, height]},
   quiet?: [[x0,y0,x1,y1]...] scenery the plate of the next stop must not cover, under(): SVG below the road, over(): SVG above it (the front half of a gate), bleed: colour outside}`. Draw past the box on all sides, other screen shapes show it.
4. Hooks: `figure(castId)` -> `{src, ar}` cut-out picture and width/height · `me()` -> my piece, same shape · `mark(on)` -> SVG in a 24x20 box, `markName`
   ("crown"; never the word for the game's own points) · `startLine(def)` every head start in words (3.10) · `levelSetup(def, 'easy'|'medium'|'hard')` ·
   `beforeStop(def)` -> Promise, e.g. a clip · `afterStop(def, result)` -> Promise, after a game and before its result (`result.won`, `.first`, `.stars`) · `showReward(unlock)` · `built(def, result)` -> a picture (html) beside the banners on the result card, for what this win added to the map · `buttons()` extra header buttons · `extra` ("monster") · `done` last line ·
   `earned(result)` a line "Earned" on the result, won or lost (redline-rally's prize money).
5. Easy / Medium / Hard is the whole journey's level: the rivals' `aiLevel` goes one step down / as written / one step up; the best level won is kept (`lv`).
   Measure it (`kot/campsim.js 20 all normal hard`).
   Played together: `whoLine(def)` who sits at the table (in place of "Good rival") · `lostLine(chapter)` the line after a loss.
   `cardButtons(chapter)` -> extra buttons on the stop card (sands-of-qamar: free extra games at a stop that is done). A game with its own save can drive the map without gx-campaign.js: `GXJ.attach(api)`, see `ft/src/journeyui.js`.
   `face(castId)` -> another picture for the cards (default `figure`). After two losses the card offers Easier game and Go on (`passed`; a later win still brings the prize).
6. No words in the scenery: signs, plates and cards are plain panels drawn by the kit. Keep things off the road with a rule, not by eye (`clear()` in place.js).
7. Theme with `--gxj-*`. Test: copy `kot/journey-test.js` (real taps, all stops, four screens), then look at both of the owner's sizes.

## 6. The story, told on a stage (opt-in)
`gx-story.js` + `gx-story.css`: figures act out short scenes before and after a game and between two regions. The game brings the words, figures, backdrops and things;
the kit has the stage, the moves, the label, tap, Enter / Space / arrow, Skip / Escape, reduced motion. A game that does not call `GXStory.init` is unchanged.
Build: inline both files, `gx-story.js` before the file that calls it. Look at a running example: `gx-story-test.html`. Test: `node gx-story-test.js [folder for pictures]`.
```js
GXStory.init({
  story: window.JSTORY,                                   // journey-story.json, inlined by the build
  figures: {
    you: { box: [100, 180], moods: ['oh', 'sad'],         // drawn with these moods; every other mood gets a small sign beside the head
      svg: mood => `<circle cx="50" cy="36" r="24" fill="#e9b98f"/><path d="M30 62h40l6 116H24z" fill="#3f6fa8"/>`,
      arms: { box: [20, 60], pivot: [10, 8], hand: [10, 56], at: [[30, 70], [70, 70]],      // optional: left and right shoulder in the figure's box
        svg: '<path d="M10 8v42" stroke="#5b8bc4" stroke-width="14" stroke-linecap="round"/>' } },
    baker: { src: 'media/baker.webp', box: [120, 180], hand: [96, 120], faces: -1 }         // a cut-out picture that looks to the left
  },
  things: { loaf: { canvas: (g, w, h) => { g.fillStyle = '#c98a45'; g.fillRect(10, 30, 80, 45); } } },
  backdrops: { green: { box: [200, 100], svg: '<path d="M0 0h200v100H0z" fill="#8fb56f"/>' }, hall: { src: 'media/hall.webp' } },
  colours: { you: '#3f6fa8', baker: '#a8503f' }           // the name plate; made dark enough for white letters by the kit
});
const story = GXStory.hooks({ how: (def, r) => G.score[0] - G.score[1] <= 2 ? 'close' : r.stars === 3 ? 'big' : '' });
GXC.init({ /* as in 2 */ journey: { wide: WIDE, tall: TALL, beforeStop: story.beforeStop, afterStop: story.afterStop } });
```
**The words**, `journey-story.json`: `{"cast": {id: name}, "bg": [backdrop of region 1, 2, ...], "scenes": {id: {bg, cast, lines}}, "stops": {stopId: {...}}}`. Stop ids = chapter ids.
- A stop: `foe`, `before` [2 to 4 lines], `won` [1 or 2], `lost`; optional `close` and `big` (take the place of the first `won` line), `pre` / `post` (a scene of `scenes`
  before the first line / after a win: the opening, between regions, the ending), `cast`, `after` (cast after the game), `bg` (without it the regions are equally long: with
  regions of unequal length write it at every stop).
- `cast`: `"you@24 baker@76"`, places 0 to 100. Without it: the first id of the cast and the foe. Another usual cast: `GXStory.init({cast: stop => 'you@20 wren@42 ' + stop.foe + '@78'})`.
- A line: `"who(mood): words | acts"`, acts with blanks between them. Up to about 95 letters fit.
- Moods: `oh sad cross sly flat`, or any the figure draws.
- Acts: `+who@50` comes in (whoever acts without it comes to the middle), `who@30` walks, `-who` goes (`-who<` left, `-who>` right), `~who` turns, `who>loaf` holds, `who>` gives it away, `who<` drops it, `*moths5` five things fly about,
  `who!move` with wave point cheer shrug jump nod shake laugh bow stitch sulk hips hide fall hug flap.

**The pictures**: one of `canvas(g, w, h, mood)`, `svg` (what goes inside the svg tag, or a function of the mood) or `src` (address, or `{'': url, sad: url}`), drawn in `box` units (default 100 x 100).
- Figure: feet on the lower edge, transparent ground, looking to the right (`faces: -1` if to the left), `size` 1 = a grown-up, `hand` where a thing is held, `glides: true` for ships and ghosts
  (no steps). Without `arms` it leans and hops instead of waving. `figures`, `things`, `backdrops`, `colours` may each be a function of the name.
- A picture that is missing or breaks shows a grey shape or nothing; the story goes on.

**Play it yourself**: `GXStory.play(stopId, 'before' | 'won' | 'lost', done, how)` or `GXStory.play('r2', '', done)`. `done` runs once, at once if there are no words. `hooks()` plays 'before' only the
first time a stop is opened and 'won' / 'lost' after every game.
**The look**: `--gxs-room` round the stage, `--gxs-cloth` and `--gxs-cloth2` the curtain, `--gxs-sky`, `--gxs-paper` and `--gxs-ink` the label, `--gxs-go`, `--gxs-go-ink`, `--gxs-mark`, `--gxs-mark-off`, `--gxs-font`, `--gxs-round`.
`frame: 'none'`, or an own frame as a picture that is stretched over the stage (`edge: 2` keeps the figures 2 % away from its sides). `theme: 'my-class'` puts a class on the whole stage.
**Read it all**: `?story=all`; one moment: `?story=c4:before`, `?story=c4:won:big,r2`. `?story=none` keeps it quiet.
