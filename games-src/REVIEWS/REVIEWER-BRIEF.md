# Second review: did the fixes work? (22 Dec, both owner sizes)
You did not build these games. The owner rejects games that our own reviews passed; be strict and concrete. Repo is read-only.
Games: http://localhost:8780/<slug>/?dev=1 (do not restart that server; never use pkill/killall; stop only your own process by pid).
Read chapters 2, 3, 4, 5 and 6.3 of /home/user/spotify_to_ytmusic/games-src/PLAYBOOK-MISTAKES.md and your games' sections in
/home/user/spotify_to_ytmusic/games-src/REVIEWS/suite-22dec/GROUP-*.md (the old faults).
Play each game with your own Playwright script (executablePath /opt/pw-browsers/chromium, module /home/user/spotify_to_ytmusic/games-src/
node_modules/playwright), at BOTH 402x724 touch and 2048x1085 mouse: the lesson, then a normal game with one full turn and the rival's turn.
scripts/turn-strip.js in games-src helps (W=2048 H=1085 for the laptop). At most 2 pages open at once; runs of about a minute.
Also run: from games-src `node scripts/zoom-stable.js http://localhost:8780 <slug>` (the page must not change size by itself).
Output folder: /tmp/claude-0/s/675300966852/scratchpad/suite2/<slug>/ . OPEN the pictures.
For each game: every old fault = gone / still there / not seen, with picture path. Then scores 0-10 per size for tutorial, gameplay,
pacing, pieces, feel, layout, and max 4 new faults, worst first. On the laptop: is anything cut off, tiny, lost in empty space?
Is it clear within 10 seconds what to do and why?
Write /tmp/claude-0/s/675300966852/scratchpad/suite2/REVIEW-<n>.md. Never write an original game's name.
Final answer, max 300 words: score table phone/laptop, faults still there, worst new fault per game, which games you would show the owner now.
New since 14:10 (owner): score FEEL with playbook rule 4.14: a screen of plain panels and flat shapes ("a spreadsheet") gets 4 at most in feel, however correct the table is. Do the squint test on one picture per size and say what you see.
New since 14:20 (owner on vinegrave: "just tap anywhere, no strategy, no aim, not the rules of the real game"; we had scored it 8): GAMEPLAY is scored with rules 3.5, 3.12, 3.13.
Before scoring: (a) list from memory and public summaries the 10 rules a player of the real game would miss first, and check each in ours by hand; read "left out / simplified" in the
game's rules-notes and rules page; any missing core rule = gameplay 5 at most; (b) after three rounds write down the plan you followed and why it beat another plan; no answer = 4 at
most; (c) play one round by tapping only what the game suggests: if that wins or feels the same, 4 at most.
