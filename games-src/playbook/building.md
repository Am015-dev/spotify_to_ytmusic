# Building: new game, shared code, tools
[Back to the map](../PLAYBOOK.md)

## What he decided
- "extremely slow" (8 Oct): never run the full sweep to iterate.
- "most of the things you build are available, just search and copy paste" (14 Oct).
- Prove a change on one game, his yes, then all games. Original names, art and text only.

## Why
Workers re-read 270 to 650 thousand tokens of whole UI files.

## How
- Commands: `build-all.py --quick <slug>` while working, `--deploy <slug>` to publish (`--full` only for engine or rules changes), `--list`, `--visual`, `--approve-visual` (only after his yes on those screens). Numbers: [CHECK-SPEED](../CHECK-SPEED.md).
- Shared code only in `shell/` (`shell.js`, `gx-kit`, `gx-campaign`, `gx-viewport`), inlined by each build.py, never copied. Painted skins never change a box size. Change for all games: once in `shell/`, `kit-test.js`, ONE build-all call.
- **New game:** brief (slug, folder) → engine and an AI per side with rules test and balance sweep (skill `boardgame-builder`) → board-first UI (skill `board-first-play.md`) → `campaign.json` → scenes → add to `GAMES` in build-all.py → the owner plays.
- **Bug:** first a scene or check that fails, then fix (in `shell/` if shared), rebuild what it touches. No AI testers for bugs.
- **Read less:** `scripts/find.sh --maps`, the game's MODULES.md, `find.sh <symbol> <game>`; never built html; `scripts/guard.py` runs in every build.
- **His pictures:** `assets-inbox/<game>/`, `scripts/ingest-assets.py` (`assets-inbox/README.md`, `ASSET-INBOX.md`). Art lists: `next-wave.py`, `wave7_data.py`.
- **Look check:** `scripts/look-check.js --game <slug>` (only new severe findings block a deploy).
- Brief: [BRIEF-TEMPLATE](../BRIEF-TEMPLATE.md). Nightrun: `nightrun/WORKER-RULES.md` wins for Nightrun.
