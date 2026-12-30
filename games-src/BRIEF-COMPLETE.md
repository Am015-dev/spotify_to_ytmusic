# Brief: complete the base box, then every expansion

**The owner's words (22 Dec 21:40):** "fix the incomplete games first, assign max 50 workers and work on all expansions items. Make sure you don't miss rules and items. For example the rules will
change with the expansions sometimes. So include a table with what we have covered and what is missing."
**THE FOUR LAWS at the top of PLAYBOOK-MISTAKES.md come first: your report starts with these four lines, your numbers go into laws.json.** Playbook: 3.5, 3.5c, 3.5d (board and cards ARE the rules), M2 ("all expansions are in" was said without counting), M20, 4.4b, 4.4c, the gates, your game's rows in the owner's table.

## Order, never skip a step
1. **Count the base box** against public sources (rule book PDF, component list, card lists, fan databases, open pictures). Every component, card, rule, variant, solo mode, player count.
2. **Close the gaps of the base box.** Until that is done no expansion is built.
3. **Count every expansion** of the game (big, small, promo) the same way, in order of year.
4. **Write the rule changes** of each expansion: which base rule is replaced, added, removed or gets an exception; the changed set-up, turn order, end and scoring; player counts; and what happens when
   two expansions are used together (the books often say it). This list comes BEFORE any code.
5. **Build** them one after the other, oldest or smallest first. One expansion is finished (all rows "in", tests, a game played) before the next starts. Pushed slice by slice.

## The table: `<game folder>/coverage.json` (this is the proof; the big table is made from it)
```json
{"slug":"twin-thrones","boxes":[
 {"id":"base","name":"The base game","year":2015,"switch":"always",
  "items":[{"what":"Age I cards","published":23,"ours":23,"state":"in","source":"LIST"}],
  "rules":[{"rule":"Set-up: 3 cards of each age go back unseen","state":"in","test":"rules-test.js R20","source":"BOOK"}]},
 {"id":"x1","name":"our own name of the first expansion","year":2016,"switch":"on by default",
  "items":[{"what":"...","published":15,"ours":0,"state":"missing","source":"BOOK"}],
  "rules":[{"rule":"what the base game says","change":"what this box makes of it","kind":"replaces","state":"missing","test":"","source":"BOOK"}]}]}
```
- `state`: `in` (built, same number and function) | `part` (say what is missing in `note`) | `ours` (our own design instead: say why) | `missing` | `not public` (searched, where: `note`).
- `kind` of a rule change: `adds`, `replaces`, `removes`, `exception`, `combination`. `source`: BOOK, LIST, PHOTO, FORUM. Nothing without a source; never guess a value: `not public`.
- One row for each kind of thing AND each group of cards with its number; one row for every rule paragraph of the book. Rules a player would argue about at the table must be there.
- **No original names of games, publishers, designers or expansions** in it: our own names, `x1`, `x2` in order of year. The key goes only into your last chat message, not into the repo.
- After each change: `python3 games-src/scripts/coverage.py` (checks every coverage.json and rewrites `games-src/COVERAGE.md`; exits 1 if something is claimed `in` with other numbers or without a test).
  Every row of a game is in `coverage/<slug>.md`. Conflicts in COVERAGE.md or coverage/: take either side and run the script again.

## How an expansion comes into the game
- A switch per expansion, any combination the books allow, off in the first game and the journey, ON by default in normal Play as soon as it is finished (owner 23 Dec, ../knowledge/archive/briefs/BRIEF-EXTRAS-ON.md); the choice is remembered; the title says what is on. With "Base box only" the game is move for move the same as before (test it).
- New pieces look new (own mark) and belong to the same picture style as the game (4.12b). They lie on the real table (TABLE rule: every object of the box has its place).
- The rules page has a page per expansion with its rule changes; the coach explains a new thing when it first matters. The computer players use the new things on purpose; win rates measured again:
  random under 10 %, hint under 60 %, no expansion makes one plan more than 15 points better.
- Journey: do not change it; write in JOURNEY.md at which stop each expansion could come in.
- Names, words and pictures are ours; the function and the numbers are the published ones; never copy printed text.

## Mark the pictures for Flow (owner, 22 Dec: "mark the expansion items so I can generate in the future flow items")
Every new piece gets a drawing by code first, so the box is playable, AND a named place for a painted picture: the game shows `media/exp-<box id>-<name>.webp` when the file is there, else the drawing.
Write one prompt card per picture into `games-src/next-wave/flow-2d/<slug>/prompts-exp-<box id>-ratio-<5x7|1x1|5x3>.json`:
`{"box":"x1","ratio":"5:7","flow_aspect":"3:4","style":"<the look the game has TODAY>","cards":[["exp-x1-<name>","<style> <what is seen, no text in the picture>"]]}`. Share one picture between equal pieces.
Rows that need none or whose kind is not clear from their name get `"pic":{"kind":"none"}` or `"pic":{"kind":"card|tile|board|portrait|token|3d"}` in coverage.json. Then `python3 scripts/flow-marks.py` (FLOW-EXPANSIONS.md).

## Others are working too
In many games a journey, look, table or rules-book worker is still busy. Steps 1, 3 and 4 only touch your own new files. Before step 2 and 5: fetch, read `git log -5 -- <folder>`, merge often, do not touch journey,
story, look or rules-book files of others; put new rules into the file that owns them (no override layers), new content into new data files.

## Checks and rules
Rules tests green, a test for every rule row, TEST ONCE (playbook 6.13): 40 computer games with all on and 10 per switch, no game played through on the page (6.17): one scene `?scn=` per kind of touch, also for each new kind an expansion brings, old saves load, `python3 scripts/build-all.py <slug>`
(no --deploy, no --approve-visual). Branch `alex/brave-carson-rbpmlk`; fetch that branch by name and merge before each push; never force-push; `git add` explicit paths only; no AI attribution, no trailers; never deploy;
a blocked command is never tried another way: do the rest and report it. Red gate at the end: `games-src/scripts/save-work.sh`. End with five report lines in `REVIEWS/publish/<slug>-complete.md`:
what is in, what is missing and why, what you really played, win rates, what the owner could photograph from his box. Then stop.
