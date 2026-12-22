# Handoff (newest first; at most 30 lines; each fact with time and source)

**Before publishing (guard accepted these for the proof only, 22 Dec 19:37):** perch-and-plume `src/comic.js`, `src/toon.js` are override layers behind `?look=`. (Stitchwise keeps BOTH looks, owner 19:43: the layer `src/fabric.js` stays, the player chooses on the title.) When the look becomes the default, fold them into the files that own the functions and drop the old look.

Older notes: HANDOFF-OLD.md (history, Nightrun entries included).

## 22 Dec 18:45 UTC
- Publish run of the seven games started 18:36 (output: DEPLOYS.md when done).
- READY by their workers, seen by me only as pictures: kaiten-kitchen (good), thornbound, wickdeep, via-tessera, wildmark, cauldron-fair, doorkick-dungeon, tidewake (random play wins 17 to 22 %, over
  the limit), nine sleepers + twin-thrones + shipwreck + vale (first game being changed). Not ready in my view: perch (powers), wildhaven (own maps), hollowbough (laptop): workers since 18:43.
- Since 18:43: readable panels (crown first, then all games). Local agent: BOARD-AND-CARDS.md (3.5d for all games); BOXES.md is written, check and commit.
- Hoardbreakers: BOX-CHECK.md; two workers (decks+powers; villains+chambers+adventures) beside the paper worker.

## 22 Dec 18:27 UTC
- **Basileia gate A was never true:** map, heroes and 96 cards were ours. Two workers since 18:33: real map + rules + computer player; real heroes + cards. The order-and-clarity worker was stopped
  (had only read): start it again on the new map. The paper art worker goes on.
- To do (3.5d, rule 1.6): list for ALL games whether board and cards have the published functions; suspects: thornbound (done 16:38), tidewake arrows, vinegrave 75 cards, ochre 208 cards, hoardbreakers.
- Basileia: owner wants paper craft with comic humour (18:26). Art worker started: two screens first (gloamwar/proof/paper/sheet.jpg), send them to him; the order-and-clarity worker runs beside it.
- READY by their workers and looked at by me (first screens and pictures, not played): crown-city-smash, emberclimb, onyx-atelier, rampart-and-vine, sands-of-qamar, short-fuse, stitchwise.
  Sheet sent to the owner 18:27; publish what he names: per game build (staged), --approve-visual, then --deploy a few at a time, DEPLOYS.md, add-update.py.
- READY by their workers but the first game hides the table: twin-thrones, eternal-decks, shipwreck-isle (and check vale): worker "first game shows the whole table" since 18:23.
- Hoardbreakers: owner wants the whole box and all compatible boxes. Local agents write BOX-CHECK.md and BOXES.md; the paper/publish worker runs since 18:20. Then: gaps of the base box first,
  then one box after the other as a new region.
- Running since 18:20: gloamwar order and clarity, ochre-horizon publish.

## 22 Dec 18:00 UTC
- Meadowfold (facts.py 18:00: live) and Sunglaze (pushed 17:59, check facts.py) published after the owner's word. Rows in DEPLOYS.md. `--approve-visual` records the staged build with the
  checks' own server; the staged build must be the one the owner saw.
- Paper craft for hoardbreakers: owner YES (18:02). Worker carries it over; when heroes, monsters, tiles, cards, treasures, map, title and end pages are all paper: make it the default, delete
  the old drawings (art.js, art2.js parts), then a publish worker. Until then only with &look=paper.
- Basileia, owner 17:55 "super confusing, placed like a mess": he saw the OLD map; new map is on localhost. When the running worker ends, start one for ORDER AND CLARITY: cities, flags, figures,
  shields and labels never overlap (measure it), fewer things at once in turn 1, what I can do now lit on the board and the rest quiet, the full war's first turn told by the table.
- Ochre-horizon still needs a publish worker. First publish verdict files: REVIEWS/publish/.

## 22 Dec 17:45 UTC
- Owner note 17:37 on hoardbreakers: look rejected, "paper craft". Its publish worker was stopped, a paper craft worker started: two screens with ?look=paper first (proof/paper/sheet.jpg),
  look at them, send them to the owner, default only after his yes.
- Owner note 17:27 on Vinegrave's First game (half the box hidden, no aim, "UNPLAYABLE UNFAIR"): own worker since 17:38; the pair worker vinegrave + ochre was stopped, so OCHRE-HORIZON HAS NO
  PUBLISH WORKER YET: start one at the next free place.
- First-game button pressed in 13 games at 2048x1146 (17:42, first screen only): nearly empty table in eternal-decks and twin-thrones (their publish workers started BEFORE rule 2.3 changed:
  check their result against it, else a short follow-up worker); redline-rally hides the engine; less in vale, tidewake, kaiten. Not pressed: perch, final-approach, hollowbough.
- The owner's laptop window is 2048x1146 (his note), not 1085: test both.

## 22 Dec 17:36 UTC
- Owner 17:28: "use all workers and speed up to publish". 17 publish workers started 17:34 (BRIEF-PUBLISH.md, all 28 games without another worker), plus gloamwar, hand-still, nebula-aces/thornbound = 20.
- Their verdicts land in REVIEWS/publish/<slug>.md (READY or NOT READY) with two pictures each. READY games go on ONE page for the owner's look; the games he names are recorded
  (`build-all.py <slug>`, then `--approve-visual <slug>`: records the new staged build since today) and published in batches of a few, row in DEPLOYS.md.
- Meadowfold, Sunglaze: 25 checks pass, 5 picture comparisons fail (scenarios.log, 16:50 run); pictures of the new screens sent to him 17:36.

## 22 Dec 17:10 UTC
- Basileia stays the two-player war game (owner). Its worker was stopped by mistake at 17:05 and started again.

## 22 Dec 16:35 UTC
- Live (facts.py 16:30): all 32 game pages are those of 10 to 19 Dec; every game has newer work that is not live. Pictures pushed under games/ went live by themselves today
  (Wildhaven 248 replaced, Vale 26, Nebula 2, Sands 1) and the shelf page changed at 09:51. How the old Wildhaven page looks with the new pictures: not checked.
- Publishing: DEPLOYS.md. The owner was asked at 16:35 whether to publish Meadowfold and Sunglaze, no answer yet.
- Owner said yes to: meadowfold, sunglaze ("plays well"). Hoardbreakers plays well, design rejected. Redline rejected for the 5th time at 15:45.
- Play does not start the real game in 9 of 31 games: REVIEWS/suite-22dec/PLAY-STARTS.md. In work: wildhaven, shipwreck-isle, ochre-horizon, nebula-aces, thornbound, gloamwar, redline-rally.
  Not started: wickdeep. Sunglaze: only on the owner's word.
- Redline: base race first, then its two expansions (redline-rally/EXPANSIONS.md), first of all expansions (owner, 15:55).
- Played by the coordinator (gate F still open everywhere): vinegrave 1.5 rounds laptop, hoardbreakers stages 1 and 2 phone, basileia half a round laptop, redline on the wrong circuit.
- Restarted 16:23 because their first run never left its container: thornbound real cards, shipwreck-isle scenarios 4 and 5.
- Journey map of crown-city-smash: owner has not said whether he likes it (asked 22 Dec); it goes to other games only after his yes.
