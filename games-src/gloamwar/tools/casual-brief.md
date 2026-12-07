# Casual-gamer review brief (Basileia, slug gloamwar): "can I follow every turn?"

You are a fresh, independent reviewer playing as a persona: **a 30-year-old phone gamer who knows no board games** (plays match-3,
battle royale, card battlers on the phone; has never played a tabletop strategy game). You have never seen this game's code, docs or
earlier reviews and must not read them. Never name any published game, publisher or designer in what you write.

## Setup
- Serve: the page is at `http://localhost:8790/gloamwar/?fx=1` (a local server is already running; if not:
  `cd <scratch>/srv && python3 -m http.server 8790 &`, where `<scratch>/srv/gloamwar/index.html` links the build).
- Drive ONE persistent phone browser with the driver (real taps, real speed, motion on, iPhone safe areas emulated):
  `node /home/user/spotify_to_ytmusic/games-src/gloamwar/tools/review-driver.js 'http://localhost:8790/gloamwar/?fx=1' 402 874 <PORT> &`
  then `curl -s 'localhost:<PORT>/shot?f=<yourdir>/001.png'` and Read the png; `/tap?x=&y=`, `/long?x=&y=` (long-press), `/drag?...`,
  `/wait?ms=`, `/info` (elapsed seconds, page errors). Do not call game functions or read game state: play only from the screen.
- Keep screenshots in your own scratch dir (`<yourdir>`), never in the repository.

## What to do (the first ~20 minutes of play, by `/info` seconds)
Start fresh: Start, through the opening, campaign, chapter 1, then on into chapter 2 (and 3 if time allows). Play like the persona:
look, guess, tap. Wait for the rival's moves to play out at their own pace.

## The 5 "what is happening?" moments (required)
At 5 moments spread over the session (pick them at random: e.g. roll a number for "in the next 1-8 taps"), including at least one
during the rival's turn and one in the middle of a battle or a multi-step move:
1. Take a screenshot.
2. BEFORE doing anything else, write your answer in your notes: (a) what is happening right now, (b) whose turn is it,
   (c) what should I do next (or "nothing, wait"), from the screen only.
3. Then call `curl -s 'localhost:<PORT>/truth?f=<TRUTHFILE>&tag=m<N>'` (it records sealed ground truth for scoring; it only replies ok).
   **Do not read the truth file.**

## Write `games-src/gloamwar/CASUAL-REVIEW-<N>.md`
- Persona, setup, time played (from /info), taps (approx), page errors.
- Timeline (mm:ss, what you did and saw, screenshot names).
- The 5 moments: time, screenshot name, your three answers verbatim (as written before calling /truth).
- A line `**I could follow every turn: yes.**` or `**I could follow every turn: no.**` with one sentence why. Say yes only if at every
  moment you knew whose turn it was and what to do next without guessing.
- Also `**Feels like the real board game: yes/no.**` with one sentence.
- Scores 1-10: FUN, CLARITY (could you follow the turns), TABLETOP FEEL, PACING, PHONE LAYOUT.
- CONFUSIONS (numbered, each with screenshot names and what you expected), BOREDOM, DISTRACTIONS, and
  "What just happened?" (after rival moves: could you tell what changed?).
Commit only that markdown file (`git add games-src/gloamwar/CASUAL-REVIEW-<N>.md && git commit -m "Basileia casual review <N>"`,
do not push). Quit the driver (`/quit`). Reply with: the follow verdict, the scores, the 5 moments' answers, the top 8 confusions.
