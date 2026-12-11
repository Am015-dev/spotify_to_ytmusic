# Basileia fidelity pass: final (11 Dec 2026)
- Fixed (6 core + 2 minor, rows 66-71 of RULES-AUDIT): standard Watch tile split; Court Lamp may make the Watch face (Empire Lamp no plain March); one Watch tile per Court stronghold on a revealed path; players choose casualties (loss tokens); armies split when they march (split tokens); [unverified] Court die faces resolved; c02 retreat stuck under the battle tray fixed.
- Remaining (explicit simplifications, REAL-GAME-DIFF.md): casualty nation automatic, three split sizes, no rearguard at attack time, whole-army advance; no online play.
- Evidence: rules-test 123/123, cards-test 96/96 event + 96/96 combat, camp-test OK 60, chapters-test OK 60, names-test OK, book-test 71/71, onegame-test ALL PASS.
- Evidence: gauntlet 20 games Empire 13 / Court 7 (65%), 0 errors; blind2 c01/c02/c05 0 stuck; scenarios 26/26 PASS (build-all --quick gloamwar).
- Next: retune worker starts from "Chapters to re-tune" in gloamwar/REAL-GAME-DIFF.md (c41 easier, c31 still 0 stars).
