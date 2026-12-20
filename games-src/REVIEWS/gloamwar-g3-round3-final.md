# gloamwar G3 fix round 3 (critic-gloamwar-3.md)
- Fixed D1: wide PC (3:2 and wider, >=1400px) uses three columns: left "Last events" (9 entries) + "Your dice faces" (40px dice), centre board column sized to the portrait map (whole board visible), right steps/mat/roll tray/hand/actions. No dead wood bands either side of the board.
- Fixed phone: step pill names the current step ("Recover", 13px) and shows the other steps as done/to-come dots; dev Bug tabs now sit on the mat strip, off the board and the coach card. D4: the guide hides while a discard is pending, so only one instruction shows. D7: PC step labels are 16px.
- Remaining: at turn start (Recover/Embassy) the right column under the steps is still plain wood until dice/hand/actions show. The D3 hero "?" sits at the frame's top edge. Phone title art is still clipped (not touched).
- Evidence: shots read at 2048x1146 (scripted turn 7 act, and gate real flow turn 1) and 390x763 (turn 7). prepush-gate: gloamwar 0 0 0 0 0 0 0 0 0 = 0, GATE PASS, no PLAYBOT FAIL.
- Commits: c7ab9334, aa4f9b0d, plus guide/labels commit; pushed to alex/brave-carson-rbpmlk (5bfc3744).
