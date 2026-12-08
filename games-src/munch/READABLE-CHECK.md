# Doorkick readable table (owner 8 Dec 2026: "cards in the centre are unreadable, very small") — status 8 Dec 15:40 UTC: ready, NOT deployed (deploy refused by a permission check)

Code: `rd.css` (loaded last) + the rd* functions in `tbl.js` (tbFan/tbFit/rdHand/rdStage/rdGrow/rdLift/rdBtns; `rd.js` folded in so guard.py passes) + one line in `bf.js` bfMark; presentation only, rules/AI untouched). Test: `readable-test.js` (12 states x phone 402x874 / PC 1366x768, plus 375x667, 430x932, 1920x1080 layout). Scenarios `dk-rd-*` in `scn.js`.

## Done
- Centre stage card: PC 248 px (330 px on 1920), name 21 px, badge 32 px, full effect + Bad Stuff text 17 px; phone 214-236 px, name 18, text 14. Door, fights, curse, found card, beaten monster, run all big. Card grows into free table height (`rdGrow`), shrinks only its picture when the table is short.
- Decks: stacks with 16/14 px counts; face-up discard 132 px PC / 80 px phone, name readable, tap = zoom.
- Hand: whole cards, PC one row 120-132 px (name 16), phone two rows 82-110 px (name 12.5), never sideways scroll; picked card grows to >=200/160 px and keeps off the stage.
- PC rivals (up to 3) in the top bar; phone Run/Help in the bottom bar; PC questions one row; zoom 250 px on a plate; low-contrast plates.
- Last full run (before reviewer fixes): contact-sheet flags phone/PC tiny 0, lowcontrast 0, clip## Reviewer findings (Opus reviewer, 10 min real taps) and fixes
- PC: centre card text clipped when 3 rivals / a question / worn gear made the table shorter -> 3 rivals in the top bar, questions one row, gear one line, YOU-vs chip one line, picture shrinks before text (scenario dk-rd-four). Phone: monster boosts beside the card -> under it; faint help question -> dark ink; gear chips off the edge -> icon + bonus chips; CURSED!/reveal words -> dark plate, rival's reveal card smaller. All checked in screenshots.
- Reviewer NOT re-run after the fixes (orchestrator: no new review rounds).

## Acceptance (latest build, after all fixes)
- `node games-src/munch/readable-test.js`: READABLE: all checks pass (13 states x phone 402x874 + PC 1366x768: centre card size + fonts, discards, deck counts, hand sizes, hit-test, picked card >= 200/160 px off the stage; layout at 375x667, 430x932, 1920x1080).
- Contact sheets (proof/readable1, looked at): phone tiny 0 / lowcontrast 0 / clipped 0; PC tiny 0 / lowcontrast 0 / clipped 0.
- logic-test 201/201. Monkey 1000 taps (before the last fixes): seeds 1,3,4,5 0 errors / 0 stuck.
- WebKit (real Safari engine, iPhone 15 393x659 visible): fight, door, hand, curse, boss clip looked; 0 page errors. Safari's short viewport fixed: hand shows one row + a 26 px peek of the next.
- guard.py: ok.

## Left
- Deploy: `VIS_SLUGS="," python3 scripts/build-all.py --deploy doorkick-dungeon` was refused by this session's permission check; run it (scenarios must pass), stamp, verify live md5.
- Long monster text on a 659 px Safari viewport: the card picture gets small (text stays readable).
