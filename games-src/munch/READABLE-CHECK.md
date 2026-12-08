# Doorkick readable table (owner 8 Dec 2026: "cards in the centre are unreadable, very small") — HANDOFF (WIP, stopped by owner order 14:30 UTC)

Code: `rd.css` + `rd.js` (loaded last; presentation only, rules/AI untouched). Test: `readable-test.js` (12 states x phone 402x874 / PC 1366x768, plus 375x667, 430x932, 1920x1080 layout). Scenarios `dk-rd-*` in `scn.js`.

## Done
- Centre stage card: PC 248 px (330 px on 1920), name 21 px, badge 32 px, full effect + Bad Stuff text 17 px; phone 214-236 px, name 18, text 14. Door, fights, curse, found card, beaten monster, run all big. Card grows into free table height (`rdGrow`), shrinks only its picture when the table is short.
- Decks: stacks with 16/14 px counts; face-up discard 132 px PC / 80 px phone, name readable, tap = zoom.
- Hand: whole cards, PC one row 120-132 px (name 16), phone two rows 82-110 px (name 12.5), never sideways scroll; picked card grows to >=200/160 px and keeps off the stage.
- PC rivals (up to 3) in the top bar; phone Run/Help in the bottom bar; PC questions one row; zoom 250 px on a plate; low-contrast plates.
- Last full run (before reviewer fixes): contact-sheet flags phone/PC tiny 0, lowcontrast 0, clipped/offscreen 0; readable-test all pass; logic-test 201/201; monkey 1000 taps seeds 1,3,4,5: 0 errors / 0 stuck (seed 2 stopped early on a fight "Victory!" false game-over).

## Not done
- Reviewer (Opus, 10 min real taps) said "Everything readable: no": PC 3-rival tables clipped the centre card's text; phone boosts chip beside the card, faint help prompt, gear chips off the edge, CURSED! banner without a plate. Fixes for ALL of these are in rd.css/rd.js (rivals n3 in bar, one-row questions, wrapping gear, phone icon gear chips, reveal plates, shrink fallback) and new scenario `dk-rd-four`; checked by eye on phone+PC, flags 0 for that cell, but readable-test / contact sheets / monkey NOT re-run after them.
- No deploy; no proof/readable1 sheets committed yet; reviewer not re-run.

## Next
1. `node games-src/munch/readable-test.js` (add `dk-rd-four` to STATES), contact sheets phone (--sat 59 --sab 34) + PC -> proof/readable1 (jpg only), monkey x3, scenarios.
2. Re-run a fresh reviewer; then deploy per brief (build-all --deploy doorkick-dungeon, stamp, verify live md5).
