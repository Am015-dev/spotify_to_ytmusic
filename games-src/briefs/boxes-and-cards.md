# Brief: the "Boxes and cards" page for ONE game

Owner, 26 Dec: "Use workers and do the next games boxes and cards and checks that we have all and no missing ones."
Goal: inside the game a page lists the base box and every expansion. Each box shows how many cards (or tiles, maps, boards) it holds
against the printed number, has a switch when the game has one, and opens to show every card with its text. The page proves nothing is missing.

## Read only this
1. `CLAUDE.md` (hard rules). 2. This file. 3. `games-src/shell/gx-boxes.js` and `.css` (the shared kit, do NOT edit it).
4. The best example: `games-src/vinegrave/src/boxpage.js`, `boxpage.css`, and what its `build.py`, `src/body.html`, `src/ui3.js` (search `bx-open`, `gx-boxes`) and
   `src/scn.js` (`vg-boxes`) needed. For a game without that structure see `games-src/xw/boxpage.js` or `games-src/ochre-horizon/game/src/boxpage.js`.
5. Your game: `MODULES.md`, `coverage.json` (the printed list, box by box), then only the lines you need. Never read built html, x.js or a joined ui.js.

## Make
- `boxpage.js` + `boxpage.css` beside the game's other sources, wired into its build with the kit (js + css). Colours of the game through `--bx-*`.
- One entry per box of coverage.json, nothing left out, also boxes we do not have (say so plainly: `say: 'missing: 0 of 4 cards'`, and why).
  `book` = printed number of different pieces; `groups()` ids come from the game's own data tables, never from a typed list, so the count is a real count.
- Switches are the game's existing ones (same setting, same save). No second setting. No switch in the game = no switch here, with one line saying where it is chosen.
- `card(id)`: name, kind, the full rule text the game uses, and the game's own picture of the card. No placeholder pictures.
- Buttons: "Boxes and cards" on the title screen (visible at 402x724 and 2048x1085, nothing overlapping), and in the menu or settings.
- A scenario `<prefix>-boxes`: `missing()` is empty or holds exactly the known, named gaps; a switch moves; one box shows its real number of cards; a card opens big.

## The count check (the point of the job)
For every box compare coverage.json's printed numbers with the game's tables. For each difference decide: wrong grouping on the page (fix), a card really missing in
the game (if its text is public and it fits existing effects, add it with its rule; else name it as missing on the page), or coverage.json is out of date
(correct it, with the reason). Never change a number just to make the check green. Never invent a card and call it the printed one.

## Rules
- Never write an original game's, publisher's or designer's name, in any file. No model names, no AI attribution.
- Change files ONLY in your game's folder. No git add, commit, push, checkout, stash or reset: the orchestrator commits. No deploy. No `--visual`, no full checks.
- Many workers share this machine (4 cores): one browser at a time, close it, stop only servers you started (by process id). Every command under 90 seconds.
- Build: `cd games-src; python3 scripts/build-all.py <slug> --no-check --out <scratch>/pub/w-<slug>`, serve with `node scripts/gx-serve.js <that folder>` (prints GX_URL).
  Check only your scenario: `SCN_SLUGS=<slug> GX_URL=<url> NODE_OPTIONS="--require <scratch>/pwfix.js" node_modules/.bin/playwright test scripts/scenarios.spec.js --project=phone --grep "<id>$" --reporter=line`.
  Never run a passed test again on the same code.
- Look ONCE at four pictures: title and page, phone 402x724 and laptop 2048x1085 (plus one opened card if doubtful). Fix what is cut off, overlapping, unreadable
  (text under 16 px) or without its picture. Save them as `<scratch>/w-<slug>-title-phone.png`, `-title-laptop.png`, `-page-phone.png`, `-page-laptop.png`, `-box-phone.png`.
- Rules, balance, tutorials and looks of the game stay as they are. A blocked command: do not try it another way, report it.
- Stop at 30 minutes. If something does not work, leave the game building and say what is open.
- `<scratch>` = `/tmp/claude-0/s/675300966852/scratchpad`

## Report (5 lines, then stop)
1. total: ours / printed different cards, per box in short. 2. what was really missing, and whether you added it. 3. what stays missing and why.
4. scenario id + PASS or FAIL. 5. files changed outside the usual (or "none"), and anything open.
