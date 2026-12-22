# Brief: from the old zig-zag story to a journey that is told

**The owner's words (22 Dec 20:30):** "wherever story mode is the ugly zig zag update to journey with difficulty gradual levels like crash kings (nebula eg), also include a story telling like stitchwise stories."
Earlier: "This is very bad. It looks very ugly and irrelevant to a journey mentioned. No story telling at all." / "include journey map and many stages, with market, and gradual difficulty for a fun game".

**Models to open first:** crown-city-smash (the drawn city, Easy / Medium / Hard, 20 stops: `kot/place.js`, `kot/campaign.json`, `kot/campsim.js`, `kot/journey-test.js`),
`shell/CAMPAIGN.md` chapter 5 (how to plug in `gx-journey.js`), stitchwise `STORY-JOURNEY.md` + `journey-story.json` + `proof/story/sheet.jpg` (how a story is told).
**THE FOUR LAWS at the top of PLAYBOOK-MISTAKES.md come first: your report starts with these four lines, your numbers go into laws.json.** Playbook: 3.9 to 3.12, 4.4b, 4.4c (the eye stays), 4.10 to 4.14b, the gates, every row of the owner's table about your game.

## What the player gets
1. **A place, not a list.** One drawn map in the game's own picture style: 3 to 5 regions, a road, figures and boss at their stops, my piece moves along it. The old
   dotted map and its brown page are gone from this game.
2. **About 20 stops** (15 to 24; long games of over 30 minutes: 12 to 15). Every stop is a real game on the published rules, or a published scenario or solo mission; one new
   thing per stop; a boss with an own way of playing at the end of each region. Own rules hold for everybody and are said in one sentence. Expansions one at a time.
3. **Difficulty rises gently**, and the whole journey has Easy / Medium / Hard. It rises by how well the rivals play (or, in games played together, by the published harder set-ups)
   and by the goal, never by a hidden advantage. Simulated: 100 or more games per stop and level (30 for slow engines). Medium: first region 70 to 85 % for a sensible beginner,
   last boss 35 to 45 %, neighbours at most 10 points apart; Easy about 15 points up, Hard about 15 down. Table in the game's `JOURNEY.md`.
4. **A story that is told.** One question from the first minute that I want answered, and an answer at the end that changes what I thought. 4 or 5 people with a want, a flaw and
   an own way of speaking; one of them is funny; one changes. Something happens at every stop, two twists (about half way and four fifths), a real ending. What is told happens
   in the RULE of that stop. Acted scenes on a small stage in the game's own style: figures enter, turn, point, hold things. Before a stop 2 to 4 lines, after it 1 or 2, between
   regions up to 8. One or two short sentences at a time, tap to go on, Skip always there. Won, narrowly won and lost each have their own line. The tone is light.
   Read it aloud in one go like a stranger and cut what is dull. Reuse our existing cast and portraits where they fit; owner art is never unwired.
5. **A reason to go on:** something grows with every stop and is seen on the map or the table (a quilt, a fleet, a trophy shelf), and a small market or choice where it fits the
   game: coins also for a lost game, looks and tools with a real trade-off, nobody starts ahead. No market if it would be a list of numbers.
6. **Never stuck:** try again, an easier try, or go on after two losses. Old saves keep their place and what they won.
7. The quick game stays the first and normal way to play and is unchanged.

## The shared stage
`shell/gx-story.js` + `gx-story.css` (made by the nebula-aces worker from `stitchwise/src/journey-story.js`, pushed within about 40 minutes; how-to in `shell/CAMPAIGN.md`
chapter 6). It has the stage, speech label, moods, entering, holding, Skip, reduced motion and the line format of `stitchwise/journey-story.json`. Your game only brings:
`journey-story.json` (all words), the figures, the backdrops, the things. Write the words and draw the figures FIRST, in that format; plug them in when the kit is there. Do not write
an own stage, do not copy another game's cast, jokes or plot. Missing something in the kit: add a small hook, tell it in the commit message, never fork it.

## Order of work, each step pushed
1. `JOURNEY.md`: question, truth, people, regions, stops with rule, goal, rival (one page). 2. Stops and simulation. 3. Map. 4. Story words and figures. 5. Scenes. 6. Reward or market. 7. Tests, both sizes.
After step 3 and again after step 5: pictures at 2048x1146 and 402x724 as `<game>/proof/journey/sheet.jpg`. Do not wait for an answer.

## Checks
Copy `kot/journey-test.js` (real taps, all stops, four screens). Stops 1, one in the middle and one boss by taps to their end at both sizes; all scenes opened at both sizes, nothing cut,
at least 14 px on the phone and 16 px on the laptop, contrast 4.5 to 1. Story under 60 KB. Rules tests as green as before. `python3 scripts/build-all.py <slug>` (no --deploy, no --approve-visual).

## Rules
Branch `alex/brave-carson-rbpmlk`; fetch that branch by name and merge before each push; never force-push; `git add` explicit paths only. No original game's, publisher's or designer's name in the repo,
commits or site. No AI attribution, no trailers in commits. Never deploy. A blocked command is never tried another way: do the rest and report it. Red gate at the end:
`games-src/scripts/save-work.sh`. No override layers: the change goes into the file that owns the function. End with five report lines in `REVIEWS/publish/<slug>-journey.md`
(READY or NOT READY, what you really played, win rates, what is missing) and stop.
