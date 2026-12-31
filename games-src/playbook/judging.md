# Judging: who says it is good
[Back to the map](../PLAYBOOK.md)

## What he decided
- "I do not trust you" (after our 7 to 9 for games he rejected). Only he closes his complaint (22 Dec).
- "No you have to use judge and you do the work" (29 Dec 13:42): for a fault he named, a fresh judge decides, up to three rounds, each another way (M68).
- "tell all the workers to follow the playbook" (29 Dec): 15 rules table, `scripts/playbook-check.py`.

## Why
Reviewers checked "old faults gone", not fun or rules.

## How
- **6.3** Somebody who did not write the code answers from pictures of scenes: is the thing I rolled the thing I use? who did what? can I name every piece? hide the text: is it a table?
- 6.3b A review score is not his yes. The reviewer first writes down how the real table looks and what a player does with his hands, then
-     compares. Readable and followable is not enough: "Would he recognise the game?" No = feel and gameplay at most 5.
- **6.3c** First the ten rules a player of the real game would miss; then the squint test; old faults LAST. Missing core rule = gameplay 5 at most; no plan possible = 4; spreadsheet = feel 4. (Rounds played by the reviewer: replaced by 6.17, 30 Dec.)
- **6.6** A row under 7 blocks deploy and "ready"; see [gates](gates.md).
- Pictures: at most 8 a round, each another situation (29 Dec, M55).
- **6.1, 6.2** Numbers first; one set of pictures before and one after, at BOTH of his sizes (402x724 touch, 2048x1085 mouse): the lesson and a turn with the rival's whole turn (scenes, not clicking there: 6.17). **6.5** Redesign: draw the turn (5 to 7 screens) before code. **6.7** "Ready to try" needs gates A to F and says what was looked at and what not.

## Mistakes
- **M10** Judged on the phone only, or on the title and first screen only (a laptop campaign that could not be started, a title that lost its buttons). He said: "does not fit on my laptop". Now: gate E; 6.2
- **M11** Our reviewers gave 7 to 9 to games he rejected within the hour (Redline, Sands, Vinegrave): they checked "old faults gone", readable, recognisable, not fun or rules. He said: "I do not trust you". Now: 6.3b, 6.3c; our score is never his yes
- **M12** The coordinator called games "ready to try" from pictures and other people's scores. He said: he lost his time. Now: 6.7: nothing is "ready" that the coordinator has not played for three rounds
- **M48** 29 Dec 01:02: "way too nice, they are below 2, we live in 2027 not 1990". Judges had compared with our picture before, not with games of today, and the coordinator passed 3 to 6 on. Now: JUDGE.md has a fixed scale tied to the owner's own mark; old marks void; a judge always sees a real game beside ours and first says which is the home made one
- **M50** 29 Dec 01:46: "Enemies way too close, you have not even made some proper judgement, you have completely ignored the playbook". The coordinator had sent links after one to three stills; nobody had looked at 40 seconds of play; an own job sheet had asked for larger foes; up to 21 workers made surfaces while the play was broken. Now: No link without the coordinator's own strip of at least 40 s of play (`orch/play-judge.cjs`, 20 pictures or more, phone) and four written answers: what comes, whom first, room to move, play on? One "no" = no link. Order for every game: distance and size, then movement, then rules, THEN surfaces. At most six workers on a game until its play passes
- **M55** 29 Dec 02:00: "100 screenshots of the same spot, all identical, how are you going to spot mistakes". Our own briefs ordered a picture every 2 to 3 s. Now: At most 8 pictures a round, each another situation, one line "what is wrong and where" for each; same-shots.py throws out copies; numbers find what numbers can find
- **M57** 29 Dec 02:17: "you must publish, not that extensive testing, no need to play like human but in extreme fast mode". Better versions lay in the repo for hours behind marks and 40 s real time play strips (M50). Now: M50 now: one robot run at machine speed under a minute, no error, nothing missing: publish. Marks only order the next work. Old version kept, so it can be put back in one step
- **M67** 29 Dec 12:35: "Why I need to repeat the same shit again? Use workers and you coordinate. Use the playbook". The fault he had named twice ("spaghetti") was handed in NOT PASSED twice and still went online with the next publishing; the report to him named it nowhere. The coordinator checked wins and errors, not HIS list, and then began to repair by hand. Now: Before every publishing: each fault he ever named for this game gets one line "gone / still there" by a check or a strip of pictures, FIRST in the report. A fault of his that is still there gets a worker with another way at once (6.16.2). The coordinator writes the job and looks at the result, it does not repair
- **M68** 29 Dec 13:42: "No you have to use judge and you do the work". After two rounds not passed the coordinator wanted to hand him a test page so that HE decides. Now: He is not the tester. A fresh judge decides on strips, without our reports; what the judge names is the next job. He gets a game when the judge says yes, or one line why it is stuck. This replaces "two rounds, then he plays" (6.16.3) for a fault he named himself: three rounds with a judge, each another way; the cap on workers and dollars stays
