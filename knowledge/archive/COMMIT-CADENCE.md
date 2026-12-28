# COMMIT-CADENCE.md (owner, 8 Dec 2026): faster commits, visible improvement

Owner: "I want faster commits so I can track improvement fast. Workers work autonomously. Strict reviewers on gameplay and visual mistakes with contact sheets. Development is extremely slow."

## Rules for every worker
1. COMMIT AND PUSH EVERY <= 10 MINUTES of work (git add explicit paths; git fetch origin alex/brave-carson-rbpmlk; git merge; git push origin HEAD:alex/brave-carson-rbpmlk). Half-finished is fine: prefix the message 'WIP:'. Never hold more than 10 minutes of work uncommitted.
2. ONE visible change per commit, message starts with the game and what the PLAYER sees now ('Wildhaven: pens clip animals inside their cells (phone+PC)').
3. After every commit that changes what the screen looks like, regenerate the contact sheet and the WebKit screenshot of the changed state (scripts/contact-sheet.js, scripts/webkit-shot.js), LOOK at them, and commit the jpgs under games-src/<game>/proof/live/ (replace, do not accumulate; jpg sheets only).
4. Deploy at least every 60 minutes if the gates pass (orchestrator deploys if you are refused).
5. Read games-src/REVIEWS/<game>-latest.md at the start of EVERY work cycle and fix its top findings first.
6. No self-grading as done: a game is 'improved' only when the latest independent review's scores went up (see REVIEWS/SCORES.csv).

## Reviews (independent, strict, every 2 hours per game)
See games-src/REVIEWER-BRIEF.md. Output: games-src/REVIEWS/<game>-latest.md (+ dated copy), a row in games-src/REVIEWS/SCORES.csv, contact sheets under games-src/REVIEWS/<game>/ (jpg only).
