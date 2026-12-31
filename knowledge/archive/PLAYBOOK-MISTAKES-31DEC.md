> **Archive. The mistakes playbook, with chapter 0 (his verdicts) and chapter 7 (scores) as it stood on 31 Dec 2026, word for word. Nothing here is a rule; the rules now: [map](../../games-src/PLAYBOOK.md).**
> Replaced by 6.16 (29 Dec): 6.8, and "start the next at once" in M54, M58, 6.14. By 6.17 (30 Dec): every line that says play, robot to the end, or three rounds played. By 6.18 (31 Dec): workers pushing to the main work branch. By the material rule (29 Dec 02:05): "no Blender, no scans".

# Suite playbook and post-mortem (22 Dec 2026, all games except Nightrun)

This file wins over every other rule file in games-src when they disagree. Rules here are numbered so a report can say "3.2 fails".
START WITH "THE FOUR LAWS", "THE MISTAKES", "BEFORE I ANSWER" AND "THE GATES" BELOW: they are the short version, the chapters explain.
Chapters: 0 what the owner has said, 1 repeated mistakes, 2 tutorials, 3 gameplay, 4 board game feel, 5 the one set of numbers, 6 how we work,
7 suite scores. Last tidied 22 Dec, 16:35 UTC.

## THE FOUR LAWS (owner, 22 Dec 22:50: "no eye flying, no gamer being lost on what to do next, no tap tap random to win, no missing items")
Above every look, story and expansion. Each has a number, is measured on the finished game at both of his sizes, and stands in `<game>/laws.json`. `python3 scripts/laws.py` makes the table LAWS.md;
`build-all.py --deploy` refuses a game that breaks a law or was not measured. A worker's report starts with these four lines. "Not measured" counts as broken.

| Law | What it means at the table | The number | How it is measured |
|---|---|---|---|
| **1. The eye stays** | Line, thing to touch, price and button of one step lie together; the result is said where it happened; my board and my hand never move away (4.4b, 4.4c) | from the line to the thing, and from one touch to the next of the same move: never over 700 px at 2048x1146 (phone: 362 px, half a screen, no scrolling); median at most half of that | 30 touches or more of a real game, points written down in order |
| **2. Always clear what next** | Whenever the game waits for me: one line with a verb and the thing ("Take 1 food from the feeder"), and exactly the things I can touch are lit. Never "Finish this step". A wrong touch says why in the same place. After his move one line says what he did and stays until I act (4.5) | 10 of 10 pictures understood by a stranger; 0 waits without a clear line and a lit thing | somebody who does not know the code or the game sees 10 pictures from ten different moments (start, choice, rival's turn, end of round) and says what to do next |
| **3. Random taps lose** | Points come from a plan over several turns; the game never plays the choice for me and never prints the best move (3.12, 3.13); no rows of touches with only one possibility | random legal play wins under 10 % on Normal and under 20 % on Easy, always the hint under 60 %, touches without a choice under 25 % | 40 games each, in the browser build's own engine; games played together: lost = not won |
| **4. Nothing missing** | Every component, card and rule of the box counted against public sources (3.5, BRIEF-COMPLETE.md). An expansion is offered to the player only when all its rows are closed | 0 rows "missing" or "part" in the base box, and in every box that is offered; "not public" and "ours" say why | `coverage.json`, checked by scripts/coverage.py |

Laws 1 to 3 are measured by one tool, about 6 minutes a game: `node scripts/measure-laws.js <slug>` (map per game in scripts/laws-map.json; faults in REVIEWS/laws/<slug>.md; ten pictures
for the stranger in REVIEWS/laws/<slug>/). It leaves `right` out: a stranger fills it in. What it cannot see stands at the top of the tool.
`laws.json`: `{"slug":"...","commit":"...","eye":{"laptop":{"touches":0,"median":0,"far":0},"phone":{...}},"next":{"pictures":10,"right":0,"waits":0,"silent":0,"who":"..."},"random":{"games":40,"normal":0,"easy":0,"hint":0,"empty":0}}`.
Only measured numbers, never estimates; measure again after every change of table, turn or rules. In coverage.json a box that the player can switch on has `"offered":true`.
If he orders a game out although a law is red: tell him which law and the number first, then his words and the time go into `"owner_yes"`.

## THE MISTAKES (do not make them again)
**The big one: wrong order.** We polished look, lessons and small faults of games whose core was wrong. Vinegrave got a new table, a lesson and three
reviews while assistants, free actions and an aim were missing. Work in the order of THE GATES; a later gate never makes up for an earlier one.

| # | What we did | What he said | Never again |
|---|---|---|---|
| M1 | Left out or invented rules, noted it as "simplified on purpose", tested our own invention (Nine Sleepers, Vinegrave) | "not the rules of the real game" | gate A; 3.5, 3.13 |
| M2 | Said "all five expansions are in" without counting: 52 to 59 cards a set instead of about 112 | "you miss several cards" | count against the published set, then speak; 3.5 |
| M3 | New content behind switches that start off, with old pictures | "I do not see many new cards" | once the owner has turned it on: seen in the first turns, looks new; 3.14. Merged but still off is said to him in one line (6.18) |
| M4 | Told the player the best move ("Best aim", three idea cards, "+N" flags, "Safest") and called it clarity | "just tap anywhere, no strategy" | show the situation, not the answer; 3.12, 3.13 |
| M5 | Never showed what wins the game or what the rival is up to | "no aim, nothing to understand", "stiff and boring" | 3.12, 3.13 |
| M6 | Right parts in white boxes, small flat pieces, half the screen empty | "a spreadsheet, not a fun game" | 4.14; calm is not empty (4.9) |
| M7 | Old photos cropped into tiles, dots on a dark page as a story, text over paintings | "shitty images", "completely ugly", "AI sloppy" | 3.9, 4.11, 4.12b |
| M8 | Lessons of 10 to 27 forced taps | "one step actions make the user annoyed" | chapter 2 |
| M9 | Rival's turn too fast, then too many Continue buttons, then 15 rival moves in a row after my pass | "what is the point of Continue?" | 4.5 |
| M10 | Judged on the phone only, or on the title and first screen only (a laptop campaign that could not be started, a title that lost its buttons) | "does not fit on my laptop" | gate E; 6.2 |
| M11 | Our reviewers gave 7 to 9 to games he rejected within the hour (Redline, Sands, Vinegrave): they checked "old faults gone", readable, recognisable, not fun or rules | "I do not trust you" | 6.3b, 6.3c; our score is never his yes |
| M12 | The coordinator called games "ready to try" from pictures and other people's scores | he lost his time | 6.7: nothing is "ready" that the coordinator has not played for three rounds |
| M12b | A worker's "playable from start to end" and 77 % won in simulation: on the phone the first game stood still after the first fight, because the test plays through the engine, not through the screen (Hoardbreakers) | (found before he saw it) | gate F: play it with taps, always |
| M13 | Worked on a twin of another game that is not on the shelf | "is it not exactly the same?" | 1.4 |
| M14 | Fixed what he named in one game and waited for him to find it in the next | the same complaint in 3 games | 1.6: one complaint = check the whole suite the same day |
| M15 | The real game existed, but Play started our own invention: Redline on a short circuit of ours, the real ones behind "Full race", by the coordinator's order "the basic race stays as it is" | "does not play like the board game, the rules do not apply well" (5th no) | 3.5c: Play = the real game; never protect our old version from a published rule |
| M16 | The audit found it, called it "some" and "small", and headed the page FAITHFUL | same | judge what the gaps together do to the game; 6.3c |
| M17 | The coordinator played three rounds looking for faults, without the rule book, and noted "gate F: yes" | same | gate F with the rule book open and one game to its end |
| M18 | Finished work waited in two containers for a "yes, push", and the coordinator asked the owner three times to open the sessions and type it. Cause: our own rules contradicted each other ("push after each step" and "gate red: push nothing") | "why do you keep bothering me?" | 6.11; REVIEWS/suite-22dec/POSTMORTEM-ASKING.md |
| M19 | "Deploy is blocked for the coordinator" was repeated for three days as a fixed fact. It was a judgement on single commands of 19 Dec: two deploys that day went through, the next ones, first with the picture check switched off (VIS_SLUGS=","), were refused, and it was not looked at again | "why were the others not blocked, what have you changed?" | 6.12: say what was refused, when and why; never switch a check off in a deploy |
| M20 | False answers: "Nothing is deployed" 11 times on 22 Dec while picture pushes were going live; "all five expansions are in"; "ready to try"; "blocked for the coordinator". Each was copied from a note, a summary or a worker, none was checked at that moment | "I want you to not repeat the same mistakes and false answers" | BEFORE I ANSWER, below; facts.py; ANSWER-CHECK.md |
| M21 | From one photo of another game on his table the coordinator concluded "wrong original", stopped the Basileia worker and started a new game, without asking | "no, keep it, do not waste my time" | 1.7: a photo or remark that would throw work away is answered with ONE short question first; nothing is stopped or restarted before his answer |
| M22 | The first game hides half of the box (Vinegrave: ruins, stall, guardians and four of six ways to score gone until round 2 or 3). The coordinator played "Play" and never pressed the big red "First game" button he presses | "what is the aim? lot of the rules and assets are missing, UNPLAYABLE" (22 Dec 17:27; the same as Sands, "djinns are not shown") | 2.3 changed: nothing of the real table is hidden; gate F starts with the big button |
| M23 | Basileia: map, heroes and all 96 cards invented; our own comparison listed "the cards and heroes are different: by design, ok" and "0 missing". For two weeks we polished pace, battle and drawing on top of that; the coordinator called gate B "yes" and never checked the board itself (M15 again) | "rules do not apply, it does not feel like the board game at all" (22 Dec 18:24, also said on 11 Dec) | 3.5d: board and cards ARE the rules; every game checked for them |
| M24 | **The eyes jump around** (Perch & Plume, laptop): what to do was written in the lower right corner, the card to touch lay at the bottom, the lit space at the top, the price in another corner, the result in a box. Every step meant searching the whole screen; that holds the player back more than any rule | "very difficult to follow ... it's very badly placed"; "eyes jump around is restrictive" (22 Dec 20:42) | 4.4c: one place to look per step, measured; part of gate D for every game |
| M25 | A new look was given out as progress on a game nobody could follow: the coordinator looked at pictures of Perch & Plume's comic look, sent them with "finished" and never played a turn. During the rival's turn my own board was gone, in plain sight | "looks better but the gameplay and tutorials are bad" (22 Dec 20:35) | table, turn and first game before the look (gate order A, B, D before C's polish); no game is called finished before I played two turns of mine and one of the rival's |
| M26 | Ran the same tests again and again: the quick checks and then the same checks inside the publishing, both sizes after every refresh, old builds only to compare, 100 mixes | "excessively testing the same things is not allowed it's a waste of time and tokens" | 6.13 |
| M27 | **Finished workers waited** (28 Dec): three results lay 4 to 16 minutes while the coordinator read and wrote; the next checks were planned 55 and 12 minutes ahead. Workers cannot wake him: messages to sessions were refused that day | "you left me hanging", "why you now lag", "you left workers hanging" | 6.14 |
| M28 | **Finished work not published**: Redline's night 48 minutes, Nebula's space battle since the afternoon, three games with rules and no table since the morning. Nobody compared "handed in" with "online" | "you have not even published" | 6.14, line 3 |
| M29 | **Whole games before one picture**: many workers built looks nobody had said yes to, online although our own check gave no game 8 | "all the images on 3d now look shitty" | PLAYBOOK-FILM-LOOK 2: one playable picture first, judged beside the target |
| M30 | A scene to watch and a clip were handed in as progress | "i do not want films i want games" | every look job is playable from round 1 or 2; JUDGE.md: only watchable = 3 at most |
| M31 | The brief itself ordered the fault: "city darker than everything" made the flight 81 % black; "built from the look trials" or a new table made without opening our own best scene: Crumb Robbery got flat blue boxes although `test/crumb-train` was there; I even took its link away and called it the look he disliked, without opening it | "you have dropped all the past work we did with cab example" | before sending a look brief: name ONE picture he liked as the target, and say which old look must not come back |
| M32 | A number from a test that was not the real thing was passed on ("city in 23 s": recorded without textures) | - | with every number: how measured, and what differs from his laptop; say it before he finds out |
| M33 | New 3D went live without a limit on the graphics card: 20 size changes asked for 4.3 GB at once | "on exit freezes machines even powerful ones" | 6.15 before any 3D goes live |
| M34 | "Both workers have the new order" written before the messages were sent; both were refused | - | WrapUp and answer only after the last action has succeeded |
| M35 | Reports, playbooks and tables while he waited for something to play | "NO deliverables or anything to test ???" | 6.14: a link comes before a text |
| M36 | Tested like a human: waits of 3 to 25 seconds, clicking through menus in real time, "by real taps" in every order of 28 Dec, although turbo.js and the rule of 24 Nov were there | "did not i tell you use the code based approach !!! what is the point playing like a human ???" | games are driven by code at machine speed: `scripts/quick-shots.js` (steps, taps sent by code that also find covered buttons, pictures only at the shots). A sleep in a test is a fault |
| M37 | The twelve passes were written down at 18:23 and then left out of the orders for Clockwork Cadets, Redline, Nebula, Overdrive and the four tables | "al your work have not follow the make it realistic playbook" | every 3D order carries the table of page 17; JUDGE.md asks for all twelve; no sheet per pass, no round |
| M38 | The coordinator praised a flight because its background looked like the film and sent the link; enemies and shots were flat, see-through things on another plane | "photoshop layers there is no reality of a game" | look at what one PLAYS with first, enlarged; JUDGE.md "one world" before any other mark |
| M39 | Overdrive, 28 Dec 20:15: the coordinator sent "by night" without having seen that page (the night file did not run, the owner got the black wet DAY); the film look was copied as wet road onto every sunny street; the passes were ticked because they were in the code; rivals "with a will" only leaned, their driving was never changed | Send a link only after a photograph of exactly that link. Dry is normal, wet is a place's own weather. A pass counts when a stranger sees it. "Looks only" work on rivals or cars is not a finished job: measure what they DO. Never make the picture coarser on a computer to win speed |
| M40 | Nightrun, 28 Dec 20:41: the space battle's source lay here since 18:22 and no worker had read it; they worked from our summaries, ticked twelve passes and polished a far camera on small flat ships | A look job starts with the EXAMPLE'S OWN pictures and source open beside ours. First compare camera distance, size of the hero, shape and light; only then surfaces. Four rounds without a jump = wrong picture, start again |
| M41 | 28 Dec 21:47: the weekly limit stopped eleven workers at once, six had pushed nothing yet; the coordinator noticed at 22:03 | Every job stands as a file in `orch/briefs/`, a stopped one starts again in one line; workers push after EVERY step; near a limit no new round of eight workers, finish and push what is there |
| M42 | Nightrun on foot 21:55: figures ran like ducks; the walk was invented sine curves and judged from single pictures | Human movement comes from measured human movement (motion capture, gait tables), never from invented curves. Movement is judged from a strip of 12 pictures of one step, not from a still |
| M43 | Nightrun on foot 23:05: "not even close to the examples". The street got shops, puddles and posters while the camera still looked down on a small man; judges gave 5 of 10 and the coordinator sent the link as "new" without that number | Look jobs keep the order camera, hero size, outline, ONE light, speed, then surface; ONE scene of 20 seconds passes first, then the rest. The coordinator lays example and ours side by side before every link of a look job and writes the judge's number beside the link; under 7 it is called "in work", never "new look" |
| M44 | Overdrive on the iPhone 23:33: road, ground and houses missing, although the test page had been photographed. Pictures were taken with a computer's name; the "draw less" module broke on the phone way. Nightrun 23:35: shots bent round the ship to hide false hits | A phone page is photographed with the phone's own name (userAgent iPhone, touch, 402x874), in play, before the link goes out. A module that leaves things out proves "same picture with and without" and has a switch. Never repair a sign by a trick (bent shots): repair the rule that makes it |
| M45 | Nightrun on foot 29 Dec 00:15: "not using the playbook for cab and space example neither the make it realistic rules, stop being so positive". The coordinator read the choice of a reference game as "less detail, clean surfaces", four workers built a cartoon, and the messages called it a jump | A chosen reference gives only what the owner named; camera and size may come from it, the taxi and space way and the twelve passes stay for ALL surfaces unless the owner says otherwise. Before a link of a look job the coordinator fills the twelve passes with yes or no on ONE laptop picture beside the taxi. Reports to the owner: what is missing first, no praise, no "jump" |
| M46 | 29 Dec 00:21: "You are not following the playbook, tell all the workers to follow the playbook". Checked: five of seven running jobs did not name the playbook at all; the coordinator had left out the own template | One page for all, `orch/WORKER-PLAYBOOK.md`, first line of every job; `scripts/playbook-check.py` before the start and at the hand-in; work without the table of the 15 rules is not accepted and not shown to the owner |
| M47 | 29 Dec 00:55: "wtf is this ? Have you even opened". The coordinator called a page new whose rules had changed but whose picture had not, and the browser kept an old copy for 10 minutes | A link says in one line WHAT ONE SEES that is new; if the first picture after the start looks as before, say "looks the same" first or send no link. Every renewed test page shows its build time and loads the newest version itself (`orch/pages/fresh.py`) |
| M48 | 29 Dec 01:02: "way too nice, they are below 2, we live in 2027 not 1990". Judges had compared with our picture before, not with games of today, and the coordinator passed 3 to 6 on | JUDGE.md has a fixed scale tied to the owner's own mark; old marks void; a judge always sees a real game beside ours and first says which is the home made one |
| M49 | 29 Dec 01:35: "I meant to use these to help you generate the codes". The coordinator had asked whether scans may be USED, taken his "yes, as reference" as a yes to putting them into the game, and the page got a scan and photos | "Reference" means look and measure, never material. When he says yes with a condition or a word of his own, the job repeats HIS word; anything that breaks an earlier rule of his (code only) needs that rule named in the question |
| M50 | 29 Dec 01:46: "Enemies way too close, you have not even made some proper judgement, you have completely ignored the playbook". The coordinator had sent links after one to three stills; nobody had looked at 40 seconds of play; an own job sheet had asked for larger foes; up to 21 workers made surfaces while the play was broken | No link without the coordinator's own strip of at least 40 s of play (`orch/play-judge.cjs`, 20 pictures or more, phone) and four written answers: what comes, whom first, room to move, play on? One "no" = no link. Order for every game: distance and size, then movement, then rules, THEN surfaces. At most six workers on a game until its play passes |
| M51 | 29 Dec 01:53: "not results for 2027, like built in 1990". The example he wants takes 1.5 to 2 s a picture on a strong card (its README); we tried to reach it with pictures drawn live in 1/30 s on a phone, for two days, with more workers and more rounds | Before a look is promised: how long does the reference compute one picture, on what? More than 1/30 s = the world is computed beforehand (own path tracer, moving pictures with depth) and the game is played live on it (`briefs/nightrun-traced.md`), or he is told that it cannot be reached |
| M52 | 29 Dec 01:55: "You have not passed the workers and stopped them". Five finished workers stood open, one since 00:45 with a repair of the enemy shots nobody had taken in; a new way was started with one worker while others went on the old one. The list was read with too small a limit | Every round: list_sessions with limit 60; every IDLE one: take its work in or write why not, archive, next job, the same minute. A change of way = the same minute all jobs of the old way stopped and their people on the new one |
| M53 | 29 Dec 01:57: "Then how other make games?" From the long computing time of an example film I concluded that the world must be a film with the game on top. Wrong: games draw live and compute only slow things once (light, surfaces, mirrors) | Ask first how GAMES solve it (knowledge/3d-look/14). Never a film as the world. Once: light, textures, normal maps, mirrors. Live: everything the player sees move, camera included |
| M54 | 29 Dec 01:58: "wtf the rest? You were working on 6 more games". Nine finished with NOT PASSED, were archived, and nobody got the next step; the owner was told only about Nightrun | NOT PASSED is not an end: archive and start the next worker with the other way in the same minute, or write in QUEUE why the game waits. Every report to the owner names EVERY open game |
| M55 | 29 Dec 02:00: "100 screenshots of the same spot, all identical, how are you going to spot mistakes". Our own briefs ordered a picture every 2 to 3 s | At most 8 pictures a round, each another situation, one line "what is wrong and where" for each; same-shots.py throws out copies; numbers find what numbers can find |
| M56 | 29 Dec 02:20, Overdrive: "boxes do not show what they include, build races is something different, races are not fun, no variety". Weeks of look rounds; our own HUD hid the weapon slot on the phone and nobody noticed; the builder is a second game with its own driving | Before a look round on any game: list every button and thing on the screen, use each once on the PHONE size, write "what does it tell me, what changes". New HUD = check that every thing hidden has a new place. One game has ONE driving, ONE set of rules |
| M57 | 29 Dec 02:17: "you must publish, not that extensive testing, no need to play like human but in extreme fast mode". Better versions lay in the repo for hours behind marks and 40 s real time play strips (M50) | M50 now: one robot run at machine speed under a minute, no error, nothing missing: publish. Marks only order the next work. Old version kept, so it can be put back in one step |
| M58 | 29 Dec 02:51: "you stopped but the work was not completed, the feedback of judges is not applied". Our rule "three rounds, then stop" ended jobs with a list of named faults; the lists lay in reports, four games were parked without being asked | The list of the judges IS the next job: written as numbered faults into the brief, ticked one by one; open lines go into OPEN.md and the next worker starts the same minute. Two failures = another way, never a stop. No game waits for the owner unless he said so |
| M59 | 29 Dec 02:55 to 03:04: the owner found a torn car, a person in the air, foes behind his ship and loose bodies within minutes after our check had said "no error" | "No error" is no check. Every game has qa/hunt.cjs: a robot that plays at the extremes and measures that parts hold together, nothing floats, foes can be hit, texts are true; it runs before every publishing |
| M60 | 29 Dec 09:00: "the cost increased significantly why?" 162 workers in nine hours, about 1,700 dollars by estimate, about 100 of them after 03:00; nearly every round NOT PASSED, and each time the next worker started by itself, always on the dearest model | 6.16 replaces "start the next in the same minute" (M54, M58, 6.14 point 2) |
| M61 | 29 Dec 08:55: "the published games are not the same as the ones you are showing me". Seven new versions stood on test pages all night; the question for his yes stood in a file | A finished better version is asked for in the chat the same hour, all games in one question. Every report has the table "game, online now, newer version waiting" |
| M62 | The new look was the standard on the test page only (the page set `look=film` or a saved key by itself); the live build would still have opened the old look | The standard look is set in the game's own source. Before publishing: open the live build with an empty browser and no address extras and compare with the test page |
| M63 | One slow picture at the start sent Nightrun back to the old game, saved for good: "the published versions are still old" | A fallback counts for this visit only, gets a second try, and is never saved for good |
| M64 | Stage 5 of the flight could not be won (what opens the boss waited outside the picture); then new poses made the shield man unhurtable and the street could not be won | Before every publishing a robot wins every stage and the whole street, in the version online and in the new one; what wins less stays back (`qa/stages.cjs`, `qa/hunt-foot.cjs` with two dice) |
| M65 | An odd test picture (own address `?sky=avenue`, page opened from a file: black ship) was taken for the game; judges marked it down for hours | Test the address the owner opens, over http. A strange picture: first ask which address made it |
| M66 | The coordinator's own chat grew to 634,000 tokens (rule: 100,000); every small step read all of it again, and long lists of sessions were fetched each round | At 100k: HANDOFF.md, fresh session. Lists of sessions with a small limit; results of tools cut to what is needed |
| M67 | 29 Dec 12:35: "Why I need to repeat the same shit again? Use workers and you coordinate. Use the playbook". The fault he had named twice ("spaghetti") was handed in NOT PASSED twice and still went online with the next publishing; the report to him named it nowhere. The coordinator checked wins and errors, not HIS list, and then began to repair by hand | Before every publishing: each fault he ever named for this game gets one line "gone / still there" by a check or a strip of pictures, FIRST in the report. A fault of his that is still there gets a worker with another way at once (6.16.2). The coordinator writes the job and looks at the result, it does not repair |
| M68 | 29 Dec 13:42: "No you have to use judge and you do the work". After two rounds not passed the coordinator wanted to hand him a test page so that HE decides | He is not the tester. A fresh judge decides on strips, without our reports; what the judge names is the next job. He gets a game when the judge says yes, or one line why it is stuck. This replaces "two rounds, then he plays" (6.16.3) for a fault he named himself: three rounds with a judge, each another way; the cap on workers and dollars stays |
| M69 | 30 Dec 11:58: "You are not following the playbook you are wasting tokens and time doing what playing like a human ???" True: the coordinator's own throwaway scripts waited 7 to 18 s a run in real time, four new jobs did not name turbo.js, he tested by hand what workers should do, and his chat stood at 765,000 tokens (34 dollars by itself, never told to the owner) | playbook-check.py refuses a job without the speed line. The coordinator runs no games. His own cost stands in every cost line. At 150,000 tokens he writes HANDOFF.md and a fresh session goes on, without being asked |
| M70 | 30 Dec 12:26: "You took over and my request on crump you ignored"; then: "You must always read the playbook". The new coordinator had read only M50 to M69, as the handoff told it, and never read the handoff again after 12:02, so it missed his order of 12:20 and asked him about Nightrun after his yes | The whole short version (FOUR LAWS, all MISTAKES, BEFORE I ANSWER, THE GATES, 6.) is read at every start, and the chapter of the job (tutorial: 2) before a brief is written. After taking over: `git fetch` and HANDOFF.md again before EVERY answer until the old chat is silent; his orders of the last hour are listed in the first message |
| M71 | 30 Dec 12:29: "wtf playing the game ? Look up in the web how other projects do it". The rule said "play by robot, fast"; so every job still ordered whole games by taps, a robot instead of a human. `?scn=` (jump to the moment) was there, two games at work had 2 scenes each | 6.17: nobody plays a game through on the page, no human, no robot. knowledge/testing.md |
| M72 | Another project's failure, told by the owner 31 Dec: all tests passed and the site still went down, because the tests ran on the full project and a new file was missing from the release | - | The release is checked, not the folder: `scripts/release-check.py` (every file a game loads is in git) runs in publish-cloud.sh before the commit; after it each page is compared with the branch and started once. 31 Dec: 29 games, 5047 files, 0 missing |

## BEFORE I ANSWER (22 Dec; for the coordinator and every worker report)
One cause behind all false answers: an old note was repeated as if it had just been checked. So:
- **A fact has a source of this turn**: a command, a page opened, a game played. Else it says "not checked since <time>" or "the worker says".
- **Live, published, blocked, pushed: only from `scripts/facts.py`** (3 seconds). **A number or "all": only counted.** **"Fixed": only seen working.** **"Because": only proven, else "my guess".**
- **Wrong before? Say it first**, in one plain sentence, correct the note it came from in the same turn, and look for the same wrong line in the other files.
- **It does not hang on memory:** ANSWER-CHECK.md is put in front of the coordinator by a hook right before every closing message (.claude/hooks/answer-check.py).
- **One place per rule.** A rule that changes is changed where it stands and deleted everywhere else (the wrong "deploy is blocked" lived on in COORDINATOR-PROTOCOL.md for three days).

## THE GATES (in this order; stop at the first "no" and fix that, nothing later)
- **A. It is the real game.** Table "real rule or count / ours" for every rule, component and card number, checked against public sources by somebody who
  did not write the engine. **First line of the table: what the Play button starts** (board, length, players, set-up, order of the turn) beside the box (3.5c). No core rule missing, nothing "simplified on purpose" that a regular player would miss. An expansion counts as published.
- **B. It is a game worth playing.** The aim and the sources of points are on the table; the rival has a plan I can see; no best move printed. Numbers:
  random play wins under 10 %, always the hint under 60 %, different plans within 15 points of each other. Three rounds played with a plan: was it fun?
- **C. It is a place, not a form.** Squint test at both sizes, beside the crown-city-smash journey map (4.14). Pieces, cards and rivals have pictures and life.
- **D. A stranger learns it by playing and never has to search.** Staged first game, free choice, a true reason each turn (chapter 2). The eye path of one whole
  move is drawn on a picture: at most three far jumps, the line beside the thing (4.4c), my own board never replaced (4.4b).
- **E. It works.** Both of his sizes; every button on the title pressed; first game, normal game and journey started AND one game played to its end at each
  size; 3 loads in a row show the same title; nothing cut off, covered or stuck.
- **F. The coordinator plays three rounds**, first of all with the big lit button on the title (that is what the owner presses), then with Play, at both sizes and one game to its end, with the published rule book open: turn by turn, is this what the book says? Only then: "please try", with what was not checked.
- **The four laws stand over all gates**: `python3 scripts/laws.py <slug>` says PASS before F.
- **G. The owner says yes.** Until then the game is open.

## 0. The owner's verdicts (his words decide; newest first, add every new one here)
| Date | Game | Verdict | So |
|---|---|---|---|
| 30 Dec 12:27 | all games | "You must always read the playbook" | M70 |
| 30 Dec 12:24 | dome-sweet-dome | "Very bad not readable at all" (end screen, iPhone) | orch/briefs/dome-readable.md; the same fault looked for in all games (1.6) |
| 30 Dec 12:20 | crumb-robbery | "Crumb robbery has no journey and tutorial also include any expansion" | orch/briefs/crumb-rules.md, crumb-tutorial.md, crumb-journey.md |
| 22 Dec 22:50 | all games | "update the playbook so we don't repeat the same mistakes again meaning no eye flying, no gamer being lost on what to do next, no tap tap random to win, no missing items" | THE FOUR LAWS on top, scripts/laws.py, asked by every deploy |
| 22 Dec 21:38 | all games | "update the playbook and rule when I say 50 workers you must use max 50" | 6.8 rewritten: his number is cap and target, real number is reported |
| 22 Dec 21:40 | all games | "fix the incomplete games first, assign max 50 workers and work on all expansions items. Make sure you do not miss rules and items, the rules will change with the expansions some times. Include a table with what we have covered and what is missing" | BRIEF-COMPLETE.md; per game coverage.json, checked and shown by scripts/coverage.py in COVERAGE.md; base box before expansions; rule changes written before code |
| 22 Dec 21:05 | gloamwar (laptop) | "I see old styles inside until they load" / "Hint is blocking the whole game, very badly written and shown" | nothing is shown before its own picture is ready, never an old one first; an info page is a slip at the side, never over the board |
| 22 Dec 21:00 | nebula-aces | "The missions has the old zig zag, include journey with difficulties level" | star map with 20 stops, Easy / Medium / Hard, acted story; pushed 21:17 |
| 22 Dec 21:14 | wildhaven | "use the drawn animal style everywhere in wildhaven (I think I told you, like childrens book or toys)" | he had said it before and it was not in this table: lost. Picture-book animals of the journey map are the style of the whole game, engravings go |
| 22 Dec 20:55 | nebula-aces rules (laptop) | "Rules are unreadable and misaligned, use the crush kings menu style so it is more readable and easy to follow with nav buttons to jump" | one rules book for all games (shell/gx-rules.js): contents, one short page at a time, pictures, Next |
| 22 Dec 20:42 | all games | "update the playbook on the mistakes (eyes jump around is restrictive)" | M24, M25, 4.4c, gate D |
| 22 Dec 20:42 | emberclimb | "Tavern look, yes" | tavern table is the look of the game; ?look=old only until the old styles are deleted |
| 22 Dec 20:35 | perch-and-plume (comic look) | "looks better but the gameplay and tutorials are bad, are very difficult to follow. It is not going like a real board game, it is very badly placed" | a new look is not a new table: order, turn flow and lesson are their own task, done and played BEFORE the look |
| 22 Dec 20:30 | all games with the old story | "wherever story mode is the ugly zig zag update to journey with difficulty gradual levels like crash kings (nebula eg), also include a story telling like stitchwise stories" | BRIEF-JOURNEY.md, one worker per game: 21 games (nebula-aces first, with the shared stage gx-story.js); then scenes for the journeys that have none |
| 22 Dec 19:50 | stitchwise story (old chapter map) | "This is very bad. It looks very ugly and irrelevant to a journey mentioned. No story telling at all" | the old dotted map is never shown again; a journey brief always asks for a STORY with acted scenes, not only stops and a market |
| 22 Dec 19:43 | stitchwise | "Keep both looks" (fabric and the old one) | choice on the title and in Settings; fabric.js stays a layer |
| 22 Dec 19:24 | gloamwar (Basileia) | "Basileia paper look, yes" (saw map and battle screens) | paper and comic look is the default; the real map and cards come into it |
| 22 Dec 19:17 | stitchwise | "a style that looks more like fabric (like papercraft but fabric). The story mode has very low number of stages: include journey map and many stages, with market, and gradual difficulty for a fun game" | cloth, thread, felt and buttons as the look of the whole game; a real journey by 3.9: drawn map, many stages, market, slowly harder |
| 22 Dec 19:10 | perch-and-plume | "use comics style and comic relief for birds. The full design needs to be fun and vivid with not tiring colors and ugly unaligned fonts" | every bird drawn as one comic family with a joke, whole game in that look, one type scale on one grid; paintings and flat cartoons side by side was wrong: one picture style per game |
| 22 Dec 18:38 | emberclimb | "This can be improved as something more to fit on table of a taverna, the tokens should be like items of a taverna table warriors would play with, stones, leafs etc." | tavern table: two real screens first behind ?look=tavern |
| 22 Dec 18:34 | crown-city-smash (log, how to play, menu; laptop) | "The log is unreadable" / "the how to play is quite unreadable, needs better alignment" / "the menu is unreadable, needs better alignment, font colors and readability" | 4.11, 4.10: text on plain ground, never on purple texture; all games checked with panel-check.js |
| 22 Dec 18:28 | crown, emberclimb, onyx, rampart, sands, short-fuse, stitchwise | "Publish all seven" | published in one run, DEPLOYS.md |
| 22 Dec 18:24 | gloamwar (Basileia) | "very bad turn based moves. Map has improved but gameplay is very bad. Rules do not apply, it does not feel like the board game at all" | the real map, rules and 96 cards first (two workers), then order, then the paper look on top |
| 22 Dec 18:26 | gloamwar (Basileia) | "maybe a more paper craft style to feel like the board game but with a comic relief (maybe like a comics pin-up)" | paper relief map, stand-up armies, big moments as comic splash pages; two real screens first behind ?look=paper |
| 22 Dec 18:22 | **hoardbreakers** | **"plays well, I think we can include now all the expansions and all scenarios. Journey for the mountains. Make sure all rules and cards, enemies, tokens are included"** | first BOX-CHECK.md (the base box counted line by line) and its gaps, then BOXES.md (the compatible boxes), one region of the map per box |
| 22 Dec 18:02 | **hoardbreakers, paper craft** | **"Yes, paper craft"** (hero choice and dungeon table) | the whole game gets it; it becomes the default when no old screen is left, then the old drawings are deleted. The proof of two real screens first was the right way: do it like this for every new look |
| 22 Dec 17:55 | gloamwar (full war, turn 1, laptop, still the old map) | "super confusing. Everything is placed like a mess. UNPLAYABLE" | order on the table: nothing overlaps, one kind of thing in one place, turn 1 leads me by the hand of the table; next worker after the running one |
| 22 Dec 17:52 | hoardbreakers (mountain map) | "12 is not placed correctly" | done 18:00: 12 lies between 11 and 13 at both sizes |
| 22 Dec 17:45 | **meadowfold, sunglaze** | **"Screens good, publish"** | both published |
| 22 Dec 17:37 | hoardbreakers (hero choice, laptop) | "very ugly designs. maybe more paper craft style?" (flat cartoon figures with thick outlines) | paper craft: two real screens first behind ?look=paper, then the rest after his yes |
| 22 Dec 17:27 | vinegrave (First game, laptop) | "gamers are confused. What is the aim of the game? Comply with the playbook. Make sure it plays like the board game. Currently a lot of the rules and assets are missing. UNPLAYABLE UNFAIR" | 2.3, 2.3b; own worker; same check in every game with a staged first game |
| 22 Dec | gloamwar (Basileia) | sent a photo of a rich table of a sister game; "no, keep it (the two-player war game), do not waste my time" | the original stays; the photo is a picture of how full and rich a table looks (4.14) |
| 22 Dec | redline-rally | "plays better but still has gameplay issues, it does not play like the board game, the rules do not apply well" (5th no; Play started a circuit of our own, reactions were three questions) | 3.5c; REVIEWS/suite-22dec/POSTMORTEM-REDLINE.md |
| 22 Dec | **hoardbreakers** | **"it plays well"** but "needs much better design, e.g. the inventory should be more like a board game or a video game and not a spreadsheet" | play stays; 4.14b |
| 22 Dec | vale-of-banners | "nice design but very confusing, gamers do not understand what they have to do on their turn; the gameplay is very boring; the rules do not apply correctly" (our review: gameplay 8) | design stays; gates A and B: real tiles, the turn told by the table, a plan (3.13) |
| 22 Dec | wickdeep | "plays ok; give gamers more of a role in the turns; not much variety in the map tiles; very low number of scenarios and poor narrative; the game is incomplete" (22 scenarios existed, 21 of them behind locks; texts of 100 letters; every floor the same) | 3.15 |
| 22 Dec | vinegrave | "gameplay is very bad, it is just tap anywhere, no strategy, there is no aim of the game, nothing to understand, not the rules of the real game" (new table; our review gave gameplay 8) | 3.5, 3.12, 3.13; the full real rules before anything else |
| 22 Dec | redline-rally | "it looks like a spreadsheet, not a fun game; even pixel art games of 128 kB look much better" (the new table: right parts, white panels, flat shapes, half the screen empty; our review gave it 8) | 4.14 |
| 22 Dec | gloamwar/Basileia | "has improved but it misses the fun and the joy of the board game, very stiff and boring, not like a strategy game; the gameplay needs to improve a lot" | the table is accepted as better; 3.12 |
| 22 Dec | doorkick-dungeon | "you miss several cards" (our expansion sets had 52 to 59 cards, the published ones about 112) | an expansion is done when its number and mix of cards match the published set; count and write the table before saying "included" |
| 22 Dec | doorkick-dungeon | "I do not see in play many new cards, are you sure they are included?" (they were, behind switches that start off, with borrowed pictures) | new content is on by default, comes in the first turns, and looks new |
| 22 Dec | crown-city-smash | "this type of story design is completely ugly, it should look more like a journey" (the shared chapter map: small dots on a dark page, a narrow strip on the laptop) | 3.9: no chapter map in any game; one new map screen, tried here first, then for all |
| 22 Dec | sands-of-qamar | "djinns are not shown, market, bids not accessible, very staged and complex", "very unreadable left menu" (djinns and market already on 19 Dec) | redesign; 2.3b, 4.1b |
| 22 Dec | shipwreck-isle | "planning and scenario confusing, confused what they can do and what they can't" | redesign; 3.1b |
| 22 Dec | doorkick-dungeon | "include the 5 expansions, for now use the same assets"; he will make new pictures later | 4.13 |
| 22 Dec | **sunglaze** | **"plays well"**; improve the storyline, a fair market, replayability | 3.9, 3.10, 3.11 |
| 22 Dec | vinegrave | "design is awful, what are these shitty images? gameplay is horrible" (old sepia photos, all alike) | redesign; 4.12b |
| 22 Dec | redline-rally | "does not feel like the real boardgame, design and gameplay is very confusing" (3rd rejection; our review gave it 7 to 9) | redesign (1.1); 4.0, 6.3b |
| 22 Dec | deep-signal | "is it not exactly the same as Lantern Dive?" | parked; one game per original (1.4) |
| 22 Dec | onyx-atelier | "what is the point of continue button?" | a stop must earn itself (4.5) |
| 22 Dec | onyx-atelier | "should it not indicate when rival takes a favour?" | every rival gain is shown (4.4) |
| 22 Dec | tidewake | plays ok; look, menu and story map "AI sloppy", text over background unreadable | 4.9, 4.10, 3.9 |
| 22 Dec | wildmark | "same style as Meadow" | Meadowfold is the house style (4.9) |
| 22 Dec | **meadowfold** | **"plays well"**, wants a journey easy to hard | the pattern (3.8, 3.9) |
| 22 Dec | gloamwar (Basileia) | "does not fit on laptop", "nobody understands what to do" | staged first game, both sizes (2, 3.0, 6.2) |
| 22 Dec | eternal-decks (Nine Sleepers) | rules not the real game, sleepers cannot be tapped, tutorial broken | 3.5, 3.5b, 2 |
| 22 Dec | twin-thrones | "one step actions make the user annoyed" | chapter 2 |

## 1. Repeated mistakes
What the owner reported, what our files said, and that it came back.
| Topic | Owner reported | We wrote | Came back |
|---|---|---|---|
| Too fast to follow | 5, 6, 8, 21, 22 Dec ("human can not track") | PASS three times (PACING-, DICE-PACING, CAMERA-CHECK) | every time |
| Tutorials | 7 and 24 Nov, ~6 and 19 Dec ("pointing where? lessons are meaningless") | PASS (FEEL-CHECK, IPHONE-CHECK) | yes |
| No strategy, not fun | 8, 14, 20 Nov, 19 Dec ("select a dice, there is no strategy") | FIXED, then a new gate | yes |
| Rules missing | 8 Nov, 8 and 19 Dec ("not all rules apply") | rules tests green | yes |
| Dice and tokens | 5, 19, 22 Dec ("inconsistent dices and tokens") | PASS (DICE-CHECK) | yes |
| Not a board game | 8 Nov, 6, 7, 19, 21, 22 Dec ("a spreadsheet") | PASS (TABLETOP2-, FOLLOW-CHECK) | yes |
| Unreadable, ugly | 14 Oct, 7 Nov, 19, 21, 22 Dec ("purple with dark font", twice) | "fixed" | yes |

As of 22 Dec he has said yes to two games: meadowfold and sunglaze.

Why the same mistakes return:
- **We measured, we did not watch.** Milliseconds, pixels and taps passed while a person could not follow the turn. Workers were
  told "measure first, look last".
- **We closed his complaints ourselves.** PASS in our own file was the end of it.
- **Rule files disagreed.** Five minimum text sizes, at least four phone sizes, "never a Continue" next to "always Continue".
- **Every answer was one more layer or one more gate.** Basileia: 78 commits since 1 Dec, a new view file on top each time.
- **Low scores blocked nothing.** "FUN: no" was deployed because the time budget was spent.
- **We changed our own rules mid-way.** The rival's turn had three different rules on 22 Dec alone (always Continue, two taps, no stop), and
  workers built all three. Try a new rule on ONE game, then write it here.
- **Green tests that tested nothing.** A size test passed 28 of 28 games on blank pages; rules tests tested our own invented rules.
- **Our own rules pushed the wrong way.** "What do I do and why in 10 seconds" became a printed best move; "calm, plain ground" became white boxes;
  "one lit target" became 27 forced taps. The rules 3.0, 3.3, 4.9 and 4.11 now say what they do NOT mean.
- **Generic orders.** On 22 Dec 19 workers got the same pasted complaint instead of the faults of their own game.

Rules
1.1 The same complaint twice: stop patching, redesign that part, delete the old layer.
1.2 Only the owner closes an owner complaint. Until he says yes, the status is "please retest".
1.3 A new rule replaces an old one in this file. No new rule files, no new CHECK files that only say PASS.
1.4 Before a game gets a worker: is it on the shelf, and is it no twin of another? One game per original. (22 Dec: two workers and two
    reviews went into deep-signal, a twin of lantern-dive that is not on the shelf.)
1.5 A test must fail when the game did not load. See it fail once before trusting it.
1.6 One complaint is a complaint about the whole suite: on the same day look for the same mistake in every game and write the list. He should never
    find it twice.

1.7 **Which game it follows is settled** (Basileia stays the two-player war game, second edition, owner's word 17:10). A sign that it could be
    another one = one short question, no long list, and the running work goes on until he answers.

## 2. Tutorials: a staged first game (changed 22 Dec after the owner: "one step actions make the user annoyed")
Goal: a stranger plays a real game from the first minute, then a full game alone, and can say how to win.
Status: ON TRIAL in twin-thrones and eternal-decks (its lessons were rejected twice). Other games keep their lessons and fix only their faults until the owner says yes to the trial.

2.1 One big button on the title: "First game". One sentence says who you are and how you win. The first real move comes within 10 seconds.
2.2 It is ONE real game against an easy rival on the real board, in 3 or 4 stages of about 2 minutes. No tour of the screen.
2.3 **The first game shows the WHOLE real table from the first second** (changed 22 Dec, Vinegrave and Sands): every place, market, deck, way to score and rival part is there and
    can be used. A stage only decides what is EXPLAINED now. What is explained later may be a little quieter, and a touch on it says in one line what it is. Never hidden,
    never locked, no empty board, no "from round 3".
2.3b The first text on the table is the aim: how I win, what gives points, and what I could aim for this round, with the things themselves lit on the board.
2.4 Inside a stage the player chooses freely among all legal moves. At most ONE pointed-at move per new rule, only the first time it matters.
2.5 A rule is told when it first matters, in one sentence with its reason ("Take wood now: later cards that need wood are then free").
    Never "tap to go on" bubbles. Max 2 texts per turn, max 12 words each, beside the thing, never over the board or the target.
2.6 Help appears when it is needed: after about 8 seconds without a move, or after a poor move ("That works. The blue card gave 3 points").
    It does not block, and it goes away when the player moves.
2.7 A tap that is not allowed gets the reason. Undo is free in the first game.
2.8 A stage ends with what happened ("You lead 9 to 6, because of two blue cards") and names the new thing in the next one. Not a star rating.
2.9 The last stage IS the full game. "I know this" skips a stage. Closing and coming back continues at the same stage.
2.10 The old one-rule lessons stay as an optional "Practise one rule" list in Help, never as the way in.
Order of rules: how I win -> what I do on a turn -> what it costs -> what the rival can do to me -> other ways to win -> special powers.
Test, both ways: film stage 1 (count texts and forced taps: at most 1 forced tap per new rule) and give it to someone new, who must then
play 3 turns of the full game with no help and name every way to win.

What the evidence says (read 22 Dec), so nobody turns this into dogma:
- Andersen et al. 2012, 45,000+ players, 3 games: help pays off in COMPLEX games (up to 29% more play time, 75% more progress), hardly
  in simple ones; help at the moment of need beat a manual up front; no evidence that restricting the player's freedom helps.
- Cao and Liu 2022, 47 players: guided teaching was rated more helpful (4.19 vs 3.50 of 5) but more boring (3.10 vs 2.50).
- A well-known designer talk (GDC 2012): learn by doing, bring in mechanics slowly, about 8 words on screen, help those who go wrong.
- A large board game site's tutorial guide says the opposite on one point: force the move. Player posts about one digital board game's
  guided tutorial: "you have to click on so many buttons and have no choices".
- NOT tested by any of them: a staged board game with free choice, or whether players remember the rules later. That is why it is a trial.

## 3. Gameplay
3.0 The 10-second test: a stranger looks at the first screen of a turn and says what to do and why. For a heavy game (many piece types, tracks,
    dice faces) that needs fewer things on the table at first (chapter 2), not more explanations beside it.
    It does NOT mean printing the move: "what I could go for and what threatens me", never "tap this" (3.12).
3.1 At any moment the screen answers four questions: whose turn, what can I do, what will it cause, who is winning.
3.1b What I cannot do now stays visible and says why at a tap ("Fire: needs mountains"). A percentage in a circle explains nothing: say it in
    words with what it gives and what happens if I leave it undone.
3.2 A turn offers at least two options a sensible player could argue about. "Tap the only lit thing" for a whole turn is not a game;
    opening chapters may shorten the choice, never remove it.
3.3 Before I commit I see the result (cost, points, odds) of the move I am holding, not a ranking of all moves (no "Best +5" on the tray). After it I see the piece move and the score change, in that order.
3.4 What I rolled or drew stays in front of me until I use it.
3.5 All rules and components of the real game are in, or the rules page says what is left out. A green rules test is not proof the
    player can reach the rule: use it once by hand.
    A rule marked DESIGNED or changed "for balance" in our spec is not the real rule: list it on the game's rules page, and compare the
    spec with a public rules summary before the game is called done. (22 Dec: Nine Sleepers opened rows with 3 spaces instead of 4 to lift
    the bots' win rate; its 100+ green tests tested our own invention.)
3.5b Every piece can be tapped for its explanation at any time, also in lessons and on the rival's turn.
3.5c The Play button starts the real game (Redline, 22 Dec): the published board or map, length, set-up, number of rivals within the box, order of the turn, and
    the choices in the form the book gives them. The first game uses the same board. What we invented
    (short boards, house modes) is a named extra, never the default. An UNSURE in rules-notes blocks gate A until somebody has read the book.
    Chapter 2 and this rule together: "First game" may be staged and shortened, it says so ("learn while you play", stage 2 of 4); "Play" beside it is
    always the full real game, visible from the first visit, and the lit button once the first game is done. Journey, story and quick modes never sit behind the word Play.
    Suite check of 22 Dec: REVIEWS/suite-22dec/PLAY-STARTS.md, 9 of 31 games failed. A game that fails it is not at gate A, whatever its row in chapter 7 says.
3.5d **The board and the cards are the rules.** Owner, 26 Dec: "It's fine for design our own cards but not for the content (rephrasing also fine so the action is identical)": kind, cost, points, copies and effect of every card equal the printed one; what is not public is named as missing, never invented. Owner, 26 Dec 23:15: "I do not want made up only what games have else the balance is ruined": no card, tile, number or board of ours in any game a player can start, also not behind a switch; a box that cannot be played with printed content only is not offered (Hollowbough, Wildhaven and Doorkick Dungeon broke this until 26 Dec; brief: briefs/same-content.md). Own names, own pictures, own words; never an own geography, own card functions or own abilities where published ones exist. "By design" and
    "same structure" are not "same". The first two lines of every rules table: does the board have the published places and connections; do the cards do what the published ones do, counted.
3.6 Undo until something hidden is revealed or dice are rolled.
3.7 The rival plays to win, and I can see why its move was good.
3.8 Owner yes = the pattern: meadowfold's rival turn, one wooden token family, calm table. Copy it.
3.9 Quick game first. When the owner says a game plays well, it gets a JOURNEY (owner, 22 Dec, for meadowfold and tidewake):
    about 20 full games on a map that is a place; one new thing per stop; Easy / Medium / Hard for the whole journey; expansions brought in one
    at a time and switchable on / off; a boss per region; rewards seen on the table; win rates simulated per stop and level, rising.
    One story from the first stop to the last: the same 4 or 5 people, at most two short sentences before and one after a stop, and what is
    told happens in that stop's rules. A new map screen, not the old chapter map (he called it very ugly).
    The story is TOLD: one question that keeps me going, people with a want and a flaw, small acted scenes before and after a stop, a twist, an ending
    (22 Dec, stitchwise: "no story telling at all"). While a new journey is being built, the old story button says that it is the old version, so he does not judge the old one.

3.10 Fair: nobody, me or a rival, starts with an advantage unless the stop says so and it holds for all. Difficulty = how well and how many
    rivals play. A shop sells looks and tools with a trade-off (win rate with and without within 5 points, simulated), never strength, never
    a weaker rival. No grinding: one pass through the journey earns everything. (Sunglaze sold up to 5 free points per game and dumber rivals.)
3.11 Worth playing again: a choice of goals before the game, rivals with a style, one line on what decided it, the same deal again. No streaks,
    no daily tasks. ONE journey per game, not a story and a journey side by side.

3.12 A strategy game is planning against somebody. Correct rules and a good table are not yet a game (Basileia, 22 Dec: 104 regions, no rule missing, boring).
    - Never print the best move ("Best aim: play this card"): it turns the player into a clerk. Show the situation: what the rival threatens, what I could go
      for (two or three plans with gain and risk), what it costs. The advice comes only when I ask for it.
    - The rival is somebody: his dice and pieces lie open as on the real table, he has a plan I can read and spoil, he reacts to mine.
    - The big moments are mine to play: I draw the tile, I roll the battle, I choose to press on or fall back, with the odds known before.
    - A choice is real when at least two answers have a similar chance to win, and they lead to different games. Measure it by simulation.
    - Every tap changes something on the table. A tap that only opens the next tap is cut.
    - Offer a game that fits an evening on a sofa (30 to 40 minutes, both ways to win in reach from the first turn), the long one beside it.

3.13 The aim is on the table, not in the rules page (Vinegrave, 22 Dec).
    - From the first turn I see HOW points are made, each source with my number and the rival's, and what the next step of each costs me.
    - I follow a plan over several turns: the parts I collect now visibly lead to something big (a guardian beaten, a row of the temple, a strong card).
    - "+1 of something" three times is no choice. Suggestion cards that name the next tap are the "Best aim" of 3.12 in another dress: gone, a Hint on request.
    - Test of strategy, by simulation: random legal play against Normal wins under 10 %, always taking the hint under 60 %, two different plans within
      15 points of each other. Fails = the game is not ready, however it looks.
    - "Simplified on purpose" is not ours to decide: whatever a player of the real game would miss in his first game is built in.

3.14 New content must be noticed once the owner has turned it on (merged = off, 6.18; then it is on by default and a switch turns it off), some of it in the first hand and the first turns, marked and framed as new, and the
    result page says how much of it came into play (Doorkick, 22 Dec).

3.15 Content that he cannot see does not exist (Wickdeep, 22 Dec). Several scenarios are open from the start, the others show what they are and what opens
    them. No two places look or play alike: own floor, own objects, own rule, own goal. A story is people who want something, choices that come back later,
    and it is told in the rooms, not in one line before and after.

## 4. Board game feel
Hide the text: it must still look like people at a table.
4.0 Start from the real table: list what lies in front of a player in the real game (his mat, what sits on it, what he moves with his hand)
    and build THAT first. Redline showed speed, gear, engine and rivals as small dashboard boxes instead of the driver's mat with its gear
    stick, engine and card row.
4.1 The table is the screen: board, my mat and hand at my edge, rival's mat across, dice tray, supply, discard. Each has one place and never moves.
4.1b Every part of the real table is on ours, in reach at any time: on the laptop all visible at once, on the phone one touch away and back.
    A power that matters is readable on the card, not behind it.
4.2 A piece is one object everywhere: the same die, token, card and colour before the roll, after it, on the board, in cards, log and help.
    Pieces differ by shape AND colour and say their name when touched.
4.3 Things move like things: dice tumble and rest, pieces travel along the way, cards turn over, tokens slide to the pile. Nothing
    teleports, nothing just appears in a list.
4.4 One event at a time: point at it, move it, let it rest, say it in one line. That goes for EVERY gain or loss of the rival, also the small
    ones (a favour, a coin, a curse on me), with the reason.
4.4b My own board never leaves its place and is never replaced by the rival's (perch-and-plume, 22 Dec: during his turn his mat lay where mine was). The hand keeps
    the order I gave it. If the real game moves a marker over the board to show what I use, ours does too; four menu buttons are not a turn.
4.4c **The eye stays.** For every step there is ONE place to look (owner, 22 Dec: "eyes jump around is restrictive").
    - The line "what to do now" stands always in the same place, directly beside the things I touch most (above my hand or at my board), never in a far corner.
    - Card, space, price and button of one step lie together. Measured at 2048x1146: from the line to the thing it speaks of, and from one touch to the next of the
      same move, at most 700 px (a third of the width); phone 402x724: no more than one screen half, no scrolling between two touches of a move.
    - Only the things of this step are lit, in one group. Everything else is calm. No second message, mascot or counter moves at the same time.
    - If something must happen far away (the rival's board, the feeder), it is led there: the piece flies from A to B and the line goes on at B.
    - A confirm button appears at the thing itself, not in a panel. The result is said where it happened.
    - Check: play one move, write down the points I had to look at in order, draw them on a picture. More than three far jumps in one move = gate D says no.
4.5 The rival's turn is played on the table, one move after the other: point at it, move it, say it in one line, let it rest 1.5 s. A tap
    hurries it. What he changed stays ringed until I make my move, and a small "Show again" replays his turn.
    At most ONE stop per rival turn, never for housekeeping (refilling, shuffling) and never a "Continue" among MY action buttons.
    After I pass, all his remaining moves together take at most 10 s, with one summary and "Show again".
    Menu > Speed: calm / fast / wait for my tap after each move. One "Skip to my turn".
    Trial: onyx-atelier without any stop. Meadowfold keeps its Continue, he likes how it plays. Do not change other finished games
    until he has judged Onyx.
4.6 The camera holds still during a turn. It moves only to show something off screen, once, and stays there until I tap.
4.6b The page and the board keep their size during a turn. Size may change only with a new screen that my own tap opened. Check:
    `node scripts/zoom-stable.js http://localhost:8780 <slug>` (22 Dec: 9 of 28 games rescaled by themselves on the laptop).
4.7 Secondary things (log, rules, scores, settings) are windows that open and close. No dashboard of boxes and tabs instead of a table.
4.8 No decoration that competes with pieces: no glow on everything, no purple gradients, no dark text on strong colour.

4.9 House style = meadowfold, for phone and laptop alike: a calm light table, one family of solid pieces, few words on plain ground, one line
    that says whose turn it is and what is at stake, space around things. Calm means few things move and few words; it does NOT mean white panels, flat
    shapes and empty halves (4.14). The ground is a material: wood, cloth, stone, water. ONE design for both sizes; an old laptop layout that looks like another game is deleted.
4.10 Menu: at most 6 entries (Continue, Rules, Lessons, Settings, New game, Leave). Settings on their own page. Nothing for developers in it.
    Title: one clear way to play, one to learn, one journey. Not a form of boxes.
4.11 Text never lies on a picture, a texture or a smear: it stands on the thing it belongs to (card, sign, board edge), plain behind the letters. Not a white box.
4.13 New content without new pictures: name the new card after what an existing picture shows, give it its own empty art slot, and write
    the owner a list of slots with ready prompts, so he can drop pictures in later without code changes.
4.12b No old photographs or engravings cropped into tiles. One family of clear drawings; no two places or cards look alike.
4.12 The picture is the thing it is named after (22 Dec: the first animal, a "wombat", was a beaver).

4.14 The right parts in white boxes are a spreadsheet. A game screen is a place with a mood (Redline Rally, 22 Dec, 4th no).
    - Squint test: blur the screenshot. If you see rectangles on a plain ground, it is a form; if you see a place with things in it, it is a game.
    - The world fills the screen from edge to edge. Mats, cards and rivals lie IN it, made of a material (wood, steel, leather, cloth); no white panel, no
      grey caption under everything, no empty half.
    - Every card has a picture, every rival a face and a way of moving, the main pieces are big enough to love.
    - Things happen: what moves has weight, dust, light, sound and a reaction of the others; at rest something small lives (flags, water, a crowd).
    - Our own proof that drawn shapes are enough: the journey map of crown-city-smash. Put your screen beside it: same richness or not done.
    - Reviewers score FEEL with this rule: a spreadsheet look is 4 at most, however correct the table is.
4.14b My things are things (Hoardbreakers, 22 Dec: a rich cave, and below it a row of equal boxes with small text). What I own is worn, held or packed: the
    sword in the hero's hand, the amulet round the neck, the rest in an open backpack; health, potions and trophies are objects, not numbers in a box; cards lie
    in a fan like a hand and grow when I touch them. The place where I look most (board and figures) gets most of the screen; the squint test counts for the
    lower third of the screen too.

## 5. One set of numbers (replaces all others)
| | Value |
|---|---|
| Owner's phone (first) | 402x724, dpr 3, touch, Safari |
| Owner's laptop (same weight, he uses both) | 2048x1146 and 2048x1085, dpr 1.25 |
| Must not break | 375x667 and 1366x768 |
| Text | body 16, nothing under 14 on a phone; 16 on PC; contrast 4.5:1 |
| Touch target / board piece | 44 px / 32 px |
| Board share of the phone screen | at least 55% while choosing |
| Dice | tumble up to 1 s, then rest until used |
| Piece or card move | 0.4 to 0.8 s |
| Rival move | rests 1.5 s or more; at most one stop per rival turn (4.5) |
| Line of guidance in play | one, max 12 words |

## 6. How we work
6.1 **Film first.** From games-src: `node scripts/turn-strip.js "<url>/?dev=1" <outdir> "Start" "Roll" ...` then OPEN strip.png. One film
    before, one after: that is the picture budget, not dozens of screenshots.
6.2 **Two films per game, at BOTH of his sizes** (402x724 touch and 2048x1085 mouse): the lesson, and a normal turn with the rival's whole
    turn. (22 Dec: 31 games were reviewed on the phone only; he then opened Basileia on his laptop and the side panel, with the main
    button in it, was twice as wide as its space.) For the laptop: `W=2048 H=1085 node scripts/turn-strip.js ...`.
6.3 **A person who did not write the code answers**, with frame numbers: Is the thing I rolled the thing I use? Who did what? What moved
    without my tap? Can I name every piece? Hide the text: is it a table? Plus chapter 2 for the first game or lesson. One "no" = not done.
6.3b A review score is not his yes. The reviewer first writes down how the real table looks and what a player does with his hands, then
    compares. Readable and followable is not enough: "Would he recognise the game?" No = feel and gameplay at most 5.
6.3c **How a review is done** (22 Dec, after three wrong 8s): first the ten rules a player of the real game would miss, each tried by hand; then three rounds
    with a plan, written down; then one round following only the game's suggestions; then the squint test; the list of old faults LAST. Missing core
    rule = gameplay 5 at most. No plan possible = 4 at most. Spreadsheet = feel 4 at most. Scores given before 22 Dec 14:20 did not do this.
    A gap is weighed by what it does to a whole game, not rule by rule: a wrong default board, length or turn order is always "core". The word "faithful" is
    only for a game whose DEFAULT is the real one.
6.4 **One game to the owner's yes, then copy its solution.** Others may be worked on meanwhile, each with its OWN faults in the brief.
6.5 **Draw the turn before code** when redesigning: 5-7 screens, what lies on the table, what moves, what is tapped.
6.6 A row under 7 blocks deploy and blocks "ready". Out of time = "not done".
6.7 "Ready to try" needs gates A to F. It says what was looked at and what was not. A picture of the first screen or a reviewer's number is not enough. prepush-gate.sh only proves the build is not broken.
6.8 **The owner's number of workers is the rule** (22 Dec 21:38: "when I say 50 workers you must use max 50"). His last number N counts, now 50: never more than N at once, and as close to N as open work allows.
    Count before each start (cloud sessions that really run + local helpers). A finished worker is archived and its place filled in the same check. A start refused by the platform does not count as a worker:
    archive it and start it again when a place is free; until then local helpers do the part that needs no big machine (counting boxes, rule lists). Below N: say the real number and the reason in one line, never "50 workers" when 25 run.
    One game each per kind of work, checked once when due. Finished work is filmed before anyone calls it done.
6.9 His notes come before everything: read the picture, answer in one line, add the verdict to chapter 0, give it to the game's worker.
6.10 Restarting a worker throws its unpushed work away. Do it in the first minutes or wait until it is done.
6.11 **Nobody asks the owner for a go-ahead** (22 Dec): not to push, not to open a session, not to type or press something. A red gate decides one thing only,
    whether the game may be called ready. No more failures than before the work started = push and list them. More, or unsure = `scripts/save-work.sh <slug> "<what
    fails>"`, a side branch, always allowed; the coordinator merges or repairs it. A worker ends with a report, never with a question. A worker that is stuck
    anyway is replaced at the next check from the last pushed state; the owner reads one line about it. A question to him is only about HIS game: taste, what first.
    A safety refusal is not worked around: one line, once. A new brief is checked against BRIEF-TEMPLATE.md before it is sent. A tool for all workers is tried on the real repository before it is announced
    (save-work.sh of 16:23 could not push: a branch named "work" existed; the stop hook counted 116 old commits as lost). Side branches are named saved/<game>-<time>.
6.12 **Publishing.** Every push that changes a file under games/ goes live by itself (.github/workflows/pages.yml). So: pages are changed only by build-all.py --deploy, with all
    checks on, a few games that passed gates A to G, never VIS_SLUGS="," and never together with a git checkout that throws files away. Workers may ADD pictures under
    games/<game>/media; they never replace or delete one there, a new picture gets a new name (22 Dec: 248 replaced Wildhaven pictures went live under the old page).
    If auto mode refuses a deploy: the exact command, the date and the reason go to the owner once; he decides. After his word it is run once, unchanged and in the open.

Worker brief (fill the capitals)
```
Fix ONE game: GAME (folder, slug). Its first gate that says "no": GATE. Nothing of a later gate before that one is "yes".
 Branch alex/brave-carson-rbpmlk. Read games-src/PLAYBOOK-MISTAKES.md first.
Faults of THIS game: FRAME or PICTURE + WHAT IS WRONG + RULE NUMBER.
Film, fix, film again, open both films. Keep before and after strip.png.
One command per Bash call; scripts and commit messages with the Write tool; git commit -F <file>.
git add explicit paths, fetch, merge, push after each fix. No force-push, no deploy, no pull request.
Commit message: one plain line, no attribution trailers. No original game, publisher or designer names.
Edit only this game's folder. Restore REVIEWS/gate-wide.md after a gate run. Never weaken a test.
Never wait, never ask (6.11): red gate and no worse than before = push and list it; worse = scripts/save-work.sh GAME "what fails".
Report: fixed (frame numbers, rule numbers), not fixed, not looked at, pushed sha.
```
Running workers: at +3 min look once for a permission prompt; before archiving check the commits are on origin; the local test server
stops after 2 h or a restart, check it before asking the owner to test; deploys: see 6.12.
6.13 **Test once** (owner, 23 Dec 04:30: "excessively testing the same things is not allowed, it's a waste of time and tokens"). This rule beats every older line that asks for more runs.
- **Same code, same test = not again.** A test that passed on a commit counts until the code it tests changes. The report names the commit; the next reader takes the result from there and does not run it "to be sure".
- **Only what the change can break.** While working: the one test of the thing I changed. The game's whole test set runs ONE time, at the end, before the push. Text, colour or picture changed: one look, no rules tests, no computer games.
- **Publishing = one run.** Build, record the pictures, `--deploy` (it has all checks inside). Never `--quick` first. After it: the live page answers with the new file and starts once. No second play-through.
- **Refresh of localhost:** start only the games that changed, once, on the phone size; the laptop size too only when the table layout changed.
- **Computer games:** 40 once. More only when the number lies within 5 points of its limit. No new run after a change that cannot move it.
- **Mixes of extras:** each switch alone, all on, all off, and the pairs the rule book names. No list of every pair, no 100 random mixes; one round of 20 mixes in all.
- **Taps:** one whole game per size and changed game. An extra gets its own tapped game only when it brings a new kind of touch.
- **Laws, stranger, checker:** measured once at the end of a job, not before and after when the old number is in `laws.json`. At most two strangers per game. One independent rule check per game; a second only for rules added later.
- **Known red:** a check that was red before the work is written down once as known; nobody builds the old version again to prove it.
- **A test failed once for time or load:** run that ONE test again alone, one time. Not the set.
- Before any run that takes over a minute: what will I do differently if it is red, and is the answer already written somewhere? If nothing, or yes: no run.

### 6.17 Tests never play the game (owner, 30 Dec; beats every older line here and in every brief that says "play", "robot to the end", "by taps to the end", "three rounds played", also in 2, 6.2, 6.3, 6.13 and the gates B, E, F)
All of it, with sources: `knowledge/testing.md`.
1. **Rules:** without a page. Build the state, call one move, compare the whole new state. Whole games only here: random legal moves and computer players, seeds written down, fixed truths checked after each move.
2. **Screen:** scenes, `?scn=<id>` in `src/scn.js`, built directly, ONE touch, number on the screen = engine. Never click a way to a moment.
3. **"Does it run to the end?"** = one scene just before every step of the turn, end of round, last move, won, lost: each opens the next step. Plus the same ten moves by seed in page and engine, compared.
4. **No sleep**: wait for a condition or push the clock (`turbo.js`).
5. **Fault:** first a scene or rules test that is red, then the repair.
6. A game at work with fewer than 8 scenes: scenes first, about 5 minutes each. Judges and the coordinator look at pictures of scenes.
7. Nightrun and Overdrive: scene = stage, second, seed. Their stage robots step the simulation without drawing, once before publishing (M64), never while working.

### 6.18 How sessions work together (owner, 31 Dec: "Keep in mind"; beats every older line that lets workers push to the main work branch, and M3 on "on by default")
1. **One session is the coordinator.** It alone merges into `alex/brave-carson-rbpmlk`, writes `games/`, runs publish-cloud.sh and so controls the live site.
2. **Every worker has its own branch and its own worktree:** `job/<game>-<task>`, made from the newest `alex/brave-carson-rbpmlk` (cloud session: its own clone, `outcome_branch` = that branch; local helper: its own worktree). It pushes only there.
3. **Its last act is a merge request to the coordinator:** branch, commit, what changes for the player, which switch, checks, open faults. A message or the report, no GitHub pull request. The coordinator reads the diff, merges, checks the merged whole ONCE, or sends it back.
4. **New features go in behind a switch that starts OFF.** Merging and turning on are two decisions: the coordinator merges, the OWNER turns on (his words and the time stand in the game's own page). Repairs of a fault need no switch. What is merged and off is named to him in one line, never forgotten.
5. **PLAYBOOK.md is a short map plus his standing decisions;** each feature has its own doc: what he decided and why. Not so yet: PLAYBOOK.md is 22 KB, this file 88 KB. No new long chapters here; a new decision goes into the feature's own doc, one line here.
6. **Every failure is written down where the next session reads it,** the same hour: THE MISTAKES for how we work, `styles/faults.json` for a game.
7. **Rules decide, not a model** (the sentence he quoted: "eliminate direct AI reasoning ... decision trees that have AI directly interact with should be our brain"). Our reading: in the games every computer player, story and difficulty is code with a seed that can be tested, never a call to an AI service (31 Dec: none found in `games/`). In our work: whatever a script can decide (gate, laws, release, publish) is decided by the script; the model writes and tunes the rules.

### 6.14 The coordinator's round (28 Dec; replaces every other rule about checks)
At most 10 minutes apart while a job runs, at most 5 minutes long, always in this order:
1. `list_sessions`: every finished worker is collected, its pictures looked at, then archived. None stays finished and open.
2. Its open list goes into `OPEN.md`. A next job starts only by 6.16.
3. `python3 games-src/scripts/facts.py` and the queue: whatever is handed in and plays goes online now, live behind a switch or on `games/test/`. Several things in ONE push: each push to `games/` takes 2 to 3 minutes, and a waiting one is dropped when the next comes.
4. A look is shown to him only when the coordinator has put it beside its target picture (taxi film, `test/crumb-train`) and it is not clearly worse; else it goes back to work without a link (owner 28 Dec 19:52: "all look extremely ugly this is why i gave you the cab example"). The owner gets the link as soon as the page is proven online, one line what is new, one line what is still bad. Then only longer texts.
5. While he tests: the local app runs (`python3 -u games-src/scripts/devserve.py --port 8810`, log watched for REPORT), its link is in every answer with something to test; a bug note goes to a worker at once with its picture, he gets "fixed, reload" back (owner 28 Dec 20:06: "use the local web app so I can send you bugs directly").
6. The next check is planned before the turn ends. Anything over 5 minutes of reading, writing or testing goes to a worker.
The coordinator cannot give a running worker a new order: the brief must be right; if the owner changes his mind, let the round end and start a new worker.

### 6.16 Cost (owner, 29 Dec 09:00; replaces M54, M58, 6.8 and 6.14 point 2 where they say "fill up" or "start the next at once")
1. **At most 3 workers at a time, one game at a time**, until the owner names another number for a named job. 3 is a cap, no target. No worker starts by itself when another ends.
2. A round starts only for a fault the OWNER named or one that stops play (cannot win, freezes, cannot read). Marks of judges start nothing.
3. (For faults HE named: M68, a judge decides, not he.) **Two rounds a game, then he plays.** Not better after two: stop, tell him in one line, wait for his word on this game.
4. Model by work: HAIKU for tests, lists, copies, pictures; SONNET for a described repair; OPUS only for open design or after a failed SONNET. Never one model for all.
5. One judge a round, with at most 8 pictures. No chains of newcomers.
6. No rounds at night and no timers that start work, unless he orders it for that night with a limit (workers or dollars). At the limit: stop.
7. Before more than 3 workers or more than about 50 dollars: say number and price in one line, wait for his yes. The one question rule 6.11 does not forbid.
8. Every report ends with one line: workers since the last report, estimated dollars (`cost_usd` in get_session), what is better for the player by it.
9. A session over 400k tokens is ended, not fed further; the next gets the open list only.

### 6.15 Before any 3D goes live
Leave it by every way (button, Esc, tab, back, 20 size changes): memory level, one context, at most one unfinished picture, menus at most 10 pictures a second, hidden none (`nightrun/qa/exit-test.js` is the pattern). Without a graphics card here: say so, never claim a speed.

## 7. Suite scores
**All gameplay and feel scores below are provisional** unless marked: they were given before the rules of 6.3c. Rules audit of all games: RULES-AUDIT-A/B in
REVIEWS/suite-22dec/ when done.
Tutorial, gameplay, pacing, pieces, feel, layout; 0-10 (5 = a stranger struggles, 7 = fine). A few turns were played, no game to its end.
Faults per game: REVIEWS/suite-22dec/. Bold = 7 or more in every row at that size. "-" = not reviewed at that size.
| Game | Phone 402x724 | Laptop 2048x1085 | Now |
|---|---|---|---|
| meadowfold | **8 9 8 9 9 9** | 6 9 8 9 9 7 | owner YES; journey (these scores) ready for him; small lesson list on the laptop in work |
| vale-of-banners | - | - | gate A done by the worker (26 tiles, 9 estates, stall colours); large dice light what they can do; opened only. To do: beige boxes and an empty column at the right (4.14) |
| onyx-atelier | 7 8 9 7 8 7 | 7 8 9 9 8 8 | rival without Continue can be followed (4.5 works); owner's retest |
| via-tessera | 7 8 8 8 7 8 | 7 8 8 7 7 7 | show the owner; build markers look like the rival's houses: in work |
| cauldron-fair | **7 9 7 8 8 8** | 7 9 7 9 8 6 | please retest; review 8 faults in work |
| rampart-and-vine | **7 8 7 9 9 7** | 6 8 7 9 8 6 | please retest; review 8 faults in work |
| short-fuse | **7 8 9 8 8 7** | 6 6 8 8 7 7 | please retest; review 8 faults in work |
| redline-rally | - | - | real circuit; worker played a whole 2 lap race and the first game at both sizes with the book; coordinator 2 rounds on the laptop. Open: hand slides, top line place (in work); last act of the journey reachable in 3 to 13 % (too hard); full race and season not played by hand; owner's word |
| sunglaze | **8 8 7 8 9 8** | - | owner YES; story, fair market, replay in work. owner YES to it as it is; Play asks for an extra goal of ours (3.5c): told the owner, not changed |
| hollowbough | 6 7 8 8 8 7 | 6 7 8 8 8 8 | cards do not show their powers; rules audit first |
| stitchwise | **7 7 8 7 7 7** | 6 7 8 8 8 8 | a patch lands on a good spot by itself (M4); rules audit first |
| kaiten-kitchen | 5 8 6 8 7 8 | 5 8 6 8 6 5 | lesson is 27 forced taps: staged first game in work |
| tidewake | 6 7 8 8 8 8 | 6 7 8 8 8 8 | new look and journey; owner's retest; "Safest" button plays the game, lessons: in work |
| wildmark | 6 8 8 8 8 7 | 6 8 8 8 8 8 | matches Meadowfold; tray tiles shrink late on the phone: in work |
| wickdeep | **8 8 8 7 8 7** | **8 8 8 8 8 7** | real small fights; campaign start on the laptop fixed; rules audit first. Play starts rooms of ours with two heroes we picked (3.5c): after the running workers |
| wildhaven | 6 6 7 7 6 7 | 5 6 7 7 6 7 | half the table shown, the break is not announced, lesson hangs; rules audit first. Play opened our journey, not the real game (3.5c): in work |
| doorkick-dungeon | 6 7 7 8 8 7 | 6 7 7 8 7 6 | gate A: all five sets at the published number, counted in a real game (632 cards + 20 dungeons); on by default; needs a new review |
| emberclimb | 7 7 8 6 6 7 | 7 7 8 7 6 6 | a computer game, not a table; damage without a reason; rules audit first |
| nebula-aces | **7 8 8 7 8 7** | **7 8 8 8 8 8** | ships visible, camera calm; rules audit first, then small faults of review 12. Play stays a 1 against 2 duel for good (3.5c): in work |
| crown-city-smash | 6 8 7 6 7 7 | 6 8 7 8 8 7 | owner NO to the story map (22 Dec): journey map in work, then the faults of review 8 |
| twin-thrones | 8 7 7 6 7 7 | 8 7 7 7 7 6 | staged first game works; comments and card faces: in work |
| gloamwar (Basileia) | - | - | two-player war game, stays. Coordinator 17:30, laptop, short war, first battle: armies face to face, field and walls with their own odds, defender withdraws behind the walls, "stay outside / march in" is a real choice: good. Faults: the war page (flag, or a tap near "Your move") is a form with bars and boxes (4.14); map flat and empty beside the owner's photo; "Throw your dice" was pressed and nobody threw, because the defender withdrew; the row of plans moves up after the roll, so a tap lands elsewhere. Worker running |
| eternal-decks (Nine Sleepers) | **8 8 8 9 8 8** | **8 8 8 9 8 7** | real rules + staged first game; one text fix, then please retest |
| perch-and-plume | 8 8 9 6 8 7 | 8 8 9 6 8 7 | some cards show no bird: in work |
| sands-of-qamar | **8 8 7 8 8 8** | **8 8 7 8 8 7** | new table; owner's retest; "+N" flags play the game: in work |
| thornbound | 7 6 5 6 7 7 | 7 6 5 6 7 7 | too many taps, taken cards not on the table, jargon: in work. 4 rounds instead of 5 (3.5c): in work; real cards: second start 16:23 |
| shipwreck-isle | **8 7 7 7 7 7** | **8 7 7 7 8 7** | new planning; owner's retest; morning cards, hidden Start button: in work. default had no weather, a dog and 4 items too many (3.5c): in work |
| vinegrave | - | - | owner NO (22 Dec 17:27) to the First game: half the box hidden, no aim. Play itself shows everything. In work |
| final-approach | 6 7 8 7 8 7 | 6 7 8 7 8 6 | first flight's advice contradicts itself: in work |
| lantern-dive | 8 7 7 7 8 6 | 8 7 7 8 8 7 | lesson and quick game good; story map and unexplained jobs: in work |
| ochre-horizon | 3 5 4 4 4 4 | 5 5 4 4 4 4 | forgotten until 22 Dec; first gate that says no: A (goals and awards invented, hand and cards not on the table); rebuild in work. 22 of 61 map spaces not the printed ones (3.5c): in work |
| hoardbreakers | - | - | plays well (owner); paper craft look: owner YES 22 Dec 18:02, being carried over to all screens behind ?look=paper; then default, old drawings out, publish round |
| deep-signal | **8 7 8 8 8 8** | 8 7 8 7 7 5 | PARKED: twin of lantern-dive |

Faults that repeat across the suite:
- The lesson card covers or squeezes the board, often at the moment of success (2.5).
- The lesson gives a goal ("score 3 stars") but not the action, or says something the game then does not do (2.1, 2.5).
- The rival's turn is too fast to follow, or needs too many taps (4.5). A change comes with no reason (3.3, 4.4).
- The laptop is an older or emptier game than the phone: tiny cards, scattered buttons, half a screen of wood (4.9).
- A promise is broken: a spot says +3 and gives +1, a guide says one tap and it takes two (3.3).
- One thing has two names (4.2). A refused tap gives no or a wrong reason (2.7).

Copy from
- Whole game: meadowfold (owner yes), sunglaze (owner yes).
- Journey map and richness of drawing: crown-city-smash (waiting for his word).
- Tutorial: twin-thrones (staged first game with free choice, no forced tap). On trial until he says yes.
- Gameplay: cauldron-fair ("draw: 17% risk" or stop and keep), wildmark (points and the reason on the spot I hold my tile over).
- Pacing: onyx-atelier (each rival step ringed, named, moved), short-fuse (points, asks, waits, result).
- Pieces: meadowfold, crown-city-smash (same dice for everyone, a word under each symbol).
- Feel: rampart-and-vine (a real tile in a tray, ghosted on the legal spaces), hollowbough, sunglaze, deep-signal's crew table.

## 27 Dec: 217 finished sessions left open, publishing one by one
- Seen: finished cloud sessions stayed open for days, 8 workers ran instead of 50, and all games were published one after another on the coordinator's 4-core machine (load 15).
- Rule: in the same turn that a session reports, take its result, archive it, and start the next open task. Publishing, tests and pictures run on workers' machines (`scripts/publish-cloud.sh`, two games each); the coordinator's machine only coordinates.

## 27 Dec: a staged first game nobody can see (Vale of Banners)
- Seen: the code had three stages, but they were whole seasons, named nowhere; the player got the full table and one sentence. The owner: "no tutorial with a staged game to learn the game".
- Rule: a stage counts only if the player sees it: "Stage 1 of 4" with its goal, the first move of each new rule pointed at, a closing card with numbers. About 2 minutes a stage. A comment in the code is no proof: start the game and look at the first minute.
