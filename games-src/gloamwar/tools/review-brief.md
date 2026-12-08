# Independent fun review brief (Basileia, slug gloamwar)

You are a fresh, independent game reviewer. You have never seen this game's code or its change history, and you must not read
the source, the design docs or earlier reviews. You judge only what a first-time player sees and feels.

## The game
A browser board game on a painted map: an Empire carries a stolen Relic toward a distant Furnace while fighting a war against the
Night Court. Story mode is a campaign of chapters. Build to play: `/home/user/spotify_to_ytmusic/games-src/gloamwar/gloamwar.html`
(copy it to `/tmp/revN/` first and play the copy). Never name any published game, publisher or designer in what you write.

## How to play it (rules for you)
- Playwright + the pre-installed Chromium (`require('/home/user/spotify_to_ytmusic/games-src/node_modules/playwright')`,
  `chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })`).
- Open the page with `?fx=1` so motion is on. Never use `?fast=1`. Play at real speed: wait for animations, read each screen.
- Tap / click only what a player could see and tap. Do not call game functions to make moves.
- Phone: 402x874, `hasTouch`, `isMobile`, and emulate iPhone safe areas (59 px top, 34 px bottom), for example with
  CDP `Emulation.setSafeAreaInsetsOverride` or by checking that nothing sits in those bands. PC: 1366x768 with a mouse.
- To start a later chapter as a returning player would, you may seed the save before loading: set localStorage
  `gns-campaign-gloamwar` to `{"v":1,"ch":{<every earlier chapter id>:{"beaten":true,"stars":1,"tries":1,"losses":0}},"unlocked":[],"last":null}`
  and `gw-story-v1` to `{"opening":1,"act2":1,"act3":1}` and `gw-played` to `1`, reload, then open Story and pick the chapter on the
  campaign map by tapping it. Chapter ids in list order are in `window.CAMPAIGN.chapters` (reading that list is allowed).
- Take screenshots at decision points and frame strips (every 500 ms) during battles, rival turns and story beats. Keep them in
  `/tmp/revN/shots`, never in the repository.

## What to play (about 75-90 minutes in total)
1. Chapter 1, phone, fresh save: Start, the opening, then the whole chapter to its end.
2. Chapter 5, PC: as far as you can in ~20 minutes (at least 5 turns).
3. Chapter 12, phone: at least 4 turns.
4. The 25th chapter in the list, PC or phone: at least 4 turns.

## Write `games-src/gloamwar/FUN-REVIEW-R<N>.md`
- "How I played" (what, where, how long, results).
- A scores table, 1-10, with evidence (screenshot names) for each row:
  FUN, CLARITY, TURN PACING, DICE, GAME FEEL, TABLETOP PRESENCE, STRATEGY, STORY/THEME, TEACHING, PHONE LAYOUT, PC LAYOUT,
  TEXT READABILITY, STABILITY.
- A line `**FUN: yes.**` or `**FUN: no.**` with one sentence why. Say yes only if you would happily play another chapter.
- Findings ranked by importance: what you saw, screenshots, why it hurts, a concrete fix.
- Count, per turn you played, the taps that decided nothing (screens with one button that did not move on by itself).
Be honest and specific; a high score needs evidence. PASS for this game means FUN >= 7, every row >= 7 and FUN: yes.
Commit only that markdown file (`git add games-src/gloamwar/FUN-REVIEW-R<N>.md`, commit, do not push). Then reply with the scores
table and the verdict.
