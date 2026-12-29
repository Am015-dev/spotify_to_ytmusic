# HANDOFF 28 Dec, 21:38 UTC (newest first)
## 28 Dec, 21:38 UTC (read first)
- **Owner tests in the local app**: `python3 -u games-src/scripts/devserve.py --port 8810` in the background; start page = `TEST_NOW` in that file (only links photographed by the coordinator). Bug notes land in `games-src/.reports/` (Monitor on its log for REPORT). Every note goes to a worker at once.
- **Pages** are renewed with `games-src/orch/pages/renew-*.py` (nr Nightrun, od Overdrive, red Redline, neb Nebula); tables build their own test page. Nightrun link needs `&film=0`, else a slow machine falls back to the old street.
- **Recipe for every 3D job**: `knowledge/3d-look/18-code-only.md` (the example's own source open beside ours; camera, size, outline, light before surface). Tonight's jumps came from it: Nightrun flight and ships, Redline near camera, Nebula Ember.
- **Running**: Nightrun flight hits (owner's note 21:34), Nightrun on foot round 2, Overdrive last faults (then `next/publish.py --write` if it says yes), Redline near, tables Rumpus, Pancake, Dome, Crumb. Job list `orch/QUEUE.md`.
- **Nothing of tonight's looks is live**: test pages only.
- Example code is read as text, never compiled or run here (refused 20:44).

## Questions for the owner (numbered; recommendation first; nobody waits for them)
1. Player reports from the public games: private form or public GitHub issues? (recommend: private form, needs an account of the owner)
2. Nebula: is Ember from plates good, then the enemy ships? (recommend: yes)
3. Overdrive on the laptop now: how many pictures a second (goes along with each bug note)?
4. Nebula's loosened battery brake into all games? (recommend: yes)
5. Does leaving Nightrun still freeze the machine?

## 28 Dec, 16:00 UTC
- Overdrive, owner's missing car: cause found (car built before its own brick file was there), fix `overdrive-film/next/97-carload.js`, on the test page; waits for the owner's look. Not in the test page: 65-cull, 75-hours. Live game unchanged. `50-cars.js` still keeps cars plain on phones: that was the wrong cause, can go back on after his yes.
- Nebula: ships 50 points instead of 84, map wider, badge fixed, test page renewed. 3D works on his phone.
- Workers: rules audit (`knowledge/3d-look/15-rules-met.md`), Nebula dark corners, Overdrive `80-near.js`, Hoardbreakers calm phone, Nebula eye (laptop).
- **Nightrun is live in the new look.** 13:56: DASH and EMP repaired (`parts/powers/timing.js`: every press works, one charge; before, off the beat burned all charges silently). At work: buttons and tips, balance, open look points, street cars. `?look=classic` = old look.
- **Test pages** `games/test/` (`games-src/scripts/make-test-pages.py`): Overdrive copy with new streets, races, garage. The real Overdrive stays locked until the owner lifts it.
- **Overdrive** `games-src/overdrive-film/NEXT.md`: base, track, race, garage handed in; cars (boats), ladder, join, race feel at work.
- **Hoardbreakers** `games-src/hoardbreakers/FILM-LOOK.md`, behind `?look=film`: figures handed in; cave, movement, die and moments at work. Then: join, look, show the owner.
- **Rumpus Cup**: live version is the older one; hands-on version waits for the four laws (worker), then publish by the queue.
- **Owner's answers open**: full Crumb Robbery in film look? speed on his devices (`?fps=1`)? may Overdrive be replaced?
- Film look words, ladder and the owner's four links: skill `film-look`, `wiki/12-words.md`; prompts `PROMPTS-FILM-LOOK.md`.

# Handoff (newest first; at most 30 lines; each fact with time and source)

**Before publishing (guard accepted these for the proof only, 22 Dec 19:37):** perch-and-plume `src/comic.js`, `src/toon.js` are override layers behind `?look=`. (Stitchwise keeps BOTH looks, owner 19:43: the layer `src/fabric.js` stays, the player chooses on the title.) When the look becomes the default, fold them into the files that own the functions and drop the old look.

Older notes: ../knowledge/archive/HANDOFF-OLD.md (history, Nightrun entries included).

## 28 Dec 12:10 UTC: new games and the film look
- rumpus-cup (clay look, owner's yes): live 12:16, on the shelf 12:17 (md5 checked). Open points: its REPORT.md 8 to 11.
- pancake-derby, crumb-robbery, dome-sweet-dome: rules done, look trials shown, no table yet; owner has not chosen the looks.
- Film look (skill `film-look`, `PLAYBOOK-FILM-LOOK.md`): handed in: redline-rally `film-code/`, nightrun `film/` (city and ships, not joined, live game untouched). Still rendering: redline-rally `film/`, crumb-robbery `film/`.
- Owner 28 Dec 12:28: "Nightrun replace with the new style": workers JOIN and FLEET (plan in `nightrun/FILM-LOOK.md`); coordinator looks, then publishes. Classic look stays as fallback.
- Owner: Overdrive "can also improve": separate trial `overdrive-film/` (toy bricks, live folder is locked). Needs his lift of the lock and the game's source.
- Owner on rumpus-cup: "ai sloppy", "like a recording": letters repaired (live). At work: 3D (`look/FILM-LOOK.md`), play instead of watch (`HANDS-ON.md`), rules against the book (`proof/rules-check/`).
- Speed on a real phone is still unknown for everything in film look.

## 28 Dec 08:40 UTC (owner's order 06:42: "Yes missing printed parts")
- Live, md5 checked 08:39: rampart-and-vine (box combinations), hollowbough (5 and 6 players, full hand on the phone), hoardbreakers (box E, switch `fern`, off by default). short-fuse with the big crowd job (balanced crews).
- Stopped, not enough found: hoardbreakers box G, 87 of 150 cards (`hoardbreakers/proof/box-g/REPORT.md`); needs photos.
- Open: hoardbreakers box E: no win tapped to the end yet; landscape phone cuts two camp heroes; one button at 375x553.

## 28 Dec 02:55 UTC (replaces 27 Dec 15:20)
- Live and checked (md5 of page = `games/<slug>/index.html`): all board games on the shelf; the staged first games that the audit of 27 Dec (`REVIEWS/first-games-27dec/REPORT.md`) asked for are in; new: fireside-rings (01:54), whisperwood (02:47). Films "Watch how to play" on wildhaven and gloamwar (`shell/gx-film.js`).
- clockwork-cadets live 04:24, on the shelf. No worker is running. Open wishes: "Show my line" should show the heart, spaces of 13 to 20 px in missions 2, 7, 8 on the phone.
- A new game needs `src/scn.js` with at least two scenes, else the deploy refuses it (whisperwood, 02:37).
- True content list: `COMPLETE.md` (28 Dec). Needs photos from the owner: gloamwar towers and catapults, wildmark 6 cards, tidewake 2 tiles, wickdeep 2 adventures.
- Owner decided 28 Dec: meadowfold and short-fuse published. Not answered: own map tiles in whisperwood (ours are in, `content/tiles.json` exchangeable).
- Unconfirmed on a real phone: films, 3D speed, the pull in fireside-rings.
- Owner's rule: only printed content may be playable, wording and pictures ours; what is not found is off and named on the boxes page. Mod files, scans and downloads stay outside the repo.

## 27 Dec 15:20 UTC (replaces 11:35)
- Owner's rule: only printed content may be playable, wording and pictures ours; what is not found is off and named on the boxes page. Story modes keep our own goals.
- Owner 27 Dec: likes the three.js looks of redline-rally and hoardbreakers ("I like the current 3js implemented"): 3D becomes their normal look, flat only as fallback. Next trial: final-approach (cockpit view). Brief: 3D files are lazy, in `games/<slug>/models/`, written by the game's build.py; drawing only, never the rules.
- Owner 27 Dec: stitchwise only in fabric (done, live 14:24).
- Facts: `<game>/content/*.json`, `content/differences.md`. Workshop mods: search by foreign titles and look at unnamed decks (the shipwreck horror box was in a French mod). Mod files stay outside the repo.
- Live today: every finished change (`scripts/facts.py`). In work: hoardbreakers box F, redline 3D on all circuits, final-approach 3D trial.
- Then: tell the owner once that everything is done, with the list of complete and incomplete games; rerun `scripts/coverage.py`.
- Waits for the owner: gloamwar "Towers and catapults" needs three details from the rule book (`gloamwar/content/todo.md`).
- Not found after the second search: wildmark 6 cards; perch-and-plume Eastern solo cards; via-tessera 4 maps, 8 forum tiles; tidewake 2 tiles; ochre 1 project tile; doorkick box "Out of Time"; short-fuse 11 kit jobs; wickdeep 2 paid adventures; hoardbreakers box E 9 treasures and 1 encounter; shipwreck 1 sheet and 7 pieces of the horror box.
- Very hard for the test player: hoardbreakers A12, A13, B4, B6, B8, B9, B12, B13, C7, C8, C13; wickdeep 9, 12, 15, 17, 22, 24, 25; hollowbough spider; rampart fog level 6; eternal-decks solo story; thornbound solo; shipwreck: most logbook stories and linked islands 2 to 5 of the horror box; nebula m14 as the lone hunter.
