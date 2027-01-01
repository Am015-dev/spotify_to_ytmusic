# Publishing and release
[Back to the map](../PLAYBOOK.md)

## What he decided
- "you must publish, not that extensive testing" (29 Dec 02:17).
- "you have not even published" (28 Dec). "the published games are not the same as the ones you are showing me" (29 Dec).
- Only the coordinator merges, writes `games/` and publishes (31 Dec, [workers](workers.md)). Deploys that pass their checks are pre-approved.

## Why
Finished work waited for hours; a release missed a file the tests never saw.

## How
- Every push that changes `games/` goes live by itself. Pages change only by `build-all.py --deploy`, all checks on, never `VIS_SLUGS=","`; workers only ADD pictures under `games/<game>/media` (6.12). A refused deploy: command, date and reason go to the owner once.
- After it: `add-update.py`, `python3 scripts/game-status.py` (commit games/status.json), `scripts/facts.py`; each try gets a row in DEPLOYS.md. The release check `scripts/release-check.py` runs in publish-cloud.sh.
- **6.15** before any 3D goes live: Leave it by every way (button, Esc, tab, back, 20 size changes): memory level, one context, at most one unfinished picture, menus at most 10 pictures a second, hidden none (`nightrun/qa/exit-test.js` is the pattern). Without a graphics card here: say so, never claim a speed.
- Stamp deployed files (`scripts/stamp-copyright.py`).
- Commands: [build and tools](building.md).

## Mistakes
- **M28** **Finished work not published**: Redline's night 48 minutes, Nebula's space battle since the afternoon, three games with rules and no table since the morning. Nobody compared "handed in" with "online". He said: "you have not even published". Now: 6.14, line 3
- **M33** New 3D went live without a limit on the graphics card: 20 size changes asked for 4.3 GB at once. He said: "on exit freezes machines even powerful ones". Now: 6.15 before any 3D goes live
- **M44** Overdrive on the iPhone 23:33: road, ground and houses missing, although the test page had been photographed. Pictures were taken with a computer's name; the "draw less" module broke on the phone way. Nightrun 23:35: shots bent round the ship to hide false hits. Now: A phone page is photographed with the phone's own name (userAgent iPhone, touch, 402x874), in play, before the link goes out. A module that leaves things out proves "same picture with and without" and has a switch. Never repair a sign by a trick (bent shots): repair the rule that makes it
- **M47** 29 Dec 00:55: "wtf is this ? Have you even opened". The coordinator called a page new whose rules had changed but whose picture had not, and the browser kept an old copy for 10 minutes. Now: A link says in one line WHAT ONE SEES that is new; if the first picture after the start looks as before, say "looks the same" first or send no link. Every renewed test page shows its build time and loads the newest version itself (`orch/pages/fresh.py`)
- **M61** 29 Dec 08:55: "the published games are not the same as the ones you are showing me". Seven new versions stood on test pages all night; the question for his yes stood in a file. Now: A finished better version is asked for in the chat the same hour, all games in one question. Every report has the table "game, online now, newer version waiting"
- **M62** The new look was the standard on the test page only (the page set `look=film` or a saved key by itself); the live build would still have opened the old look. Now: The standard look is set in the game's own source. Before publishing: open the live build with an empty browser and no address extras and compare with the test page
- **M63** One slow picture at the start sent Nightrun back to the old game, saved for good: "the published versions are still old". Now: A fallback counts for this visit only, gets a second try, and is never saved for good
- **M75** 1 Jan 15:14: Rumpus Cup was stopped at the last step by our own release check: it wanted `offline.json`, which only games with a Download button have; the check was tried on those only. Now: without that list it compares every file of the folder with git. A new check is tried on one game of each kind, not only on those that pass.
