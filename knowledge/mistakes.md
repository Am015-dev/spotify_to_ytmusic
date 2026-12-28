# Mistakes, each once

## In one minute
1. Make the real game first; look, lessons and polish come after.
2. Count before you say "all"; check before you say "live", "blocked" or "fixed".
3. Watch it being played by taps; green tests and reviewer scores are not the owner's yes.
4. One place to look, one clear next step, no best move printed.
5. Brief once, use the cheapest model that can do it, test once, push early.

Each line: what happened → what to do. Source in brackets: PB = [PLAYBOOK-MISTAKES](../games-src/PLAYBOOK-MISTAKES.md) (M = mistake number).

## The ten that cost most
Our ranking by owner rejections, weeks lost and money; not measured.
1. Invented or "simplified" rules, boards and cards, then tested the invention → printed content only, counted. ([rules](rules.md); PB M1, M23)
2. Polished look and lessons of games whose core was wrong → gates in order: real game, worth playing, a place, learnable, works. (PB gates)
3. About $4,000 of agent cost, mostly waste: costliest model by default, huge contexts, endless follow-ups → set the model, brief once, hand off small. ([cost rules](archive/RULES-ARCHIVE.md); [working](working.md))
4. False answers ("nothing is deployed", "all are in", "ready") copied from notes and workers → every fact from a check made now. (PB M20)
5. Called done from self-reports, green tests and our scores of 7 to 9; owner rejected within the hour → play it with the rule book; only the owner says yes. (PB M11, M12, M17)
6. Play started our own short version instead of the real game → Play = the real game; old version never protected from a published rule. (PB M15)
7. Player could not follow: eyes jumping across the screen, rival too fast, my board gone → one place per step, measured. ([screens](screens.md); PB M9, M24)
8. Printed the best move and called it clarity → show the situation, not the answer; random taps lose. ([fun](fun.md); PB M4)
9. Finished work lost: unpushed in closed sessions, or stuck at a permission prompt → commit and push every milestone. ([MISTAKES 21](../games-src/MISTAKES.md); [handoffs](archive/HANDOFF-ARCHIVE.md))
10. Fixed the named fault in one game and waited for the owner to find it in the next → same day, check the whole suite. (PB M14)

## Rules and content ([page](rules.md))
- Said all expansions were in without counting → count against the published set first. (PB M2)
- New content behind off switches with old pictures → finished boxes on by default, seen early. (PB M3)
- Wrote "not public" without searching far enough; eight games were wrong → search every mod object and language. ([same-content](../games-src/briefs/same-content.md))
- Report said "missing" for shipped features, or the reverse → update status in the same commit. ([MISTAKES 31](../games-src/MISTAKES.md))
- One photo read as "wrong original": stopped one worker, started a new game → ask one short question first. (PB M21)
- Built a twin of a game that is not on the shelf → one game per original; check the shelf. (PB M13)
- Claimed play hours from a scenario count → measure or simulate. ([MISTAKES 32](../games-src/MISTAKES.md))

## Fun and balance ([fun](fun.md))
- Aim, points and the rival's plan not on screen → show from turn one how points are made. (PB M5, 3.13)
- Bots won 0 % on some stages, 100 % on others → tune each stop to a rising band. ([MISTAKES 19](../games-src/MISTAKES.md), PB 3.9)
- Tuner measured only the strong bot, so random play walked through → give it a random-bot cap too. ([challenge](../games-src/CHALLENGE-RESULT.md))
- Shop sold strength and dumber rivals → sell looks or trade-offs only. (PB 3.10)
- Pretty but "mostly a film" → count real choices per minute before the look. ([3D lessons](3d-look/10-what-we-learned.md))
- Content locked or all alike, so never seen → several scenarios open, each place its own. (PB 3.15)
- Story generic, short, identical goals → people with a want, acted scenes, one ending. (PB 3.9)

## Teaching ([teaching](teaching.md))
- Lessons of 10 to 27 forced taps → a staged first real game, free choice, at most one pointed move per new rule. (PB M8, ch. 2)
- First game hid half the box → whole table from the first second. (PB M22)
- Stages existed only in code → player sees "Stage 1 of 4" and a closing card. (PB 27 Dec)
- Jargon never taught; lesson card covered the board; promise did not match ("+3" gave 1) → explain at first use, beside the thing, keep promises. ([MISTAKES 12](../games-src/MISTAKES.md), PB ch. 7)

## Phone, screens, looks ([screens](screens.md))
- "A spreadsheet": right parts in white boxes, flat pieces, half empty → a place with materials and things. (PB M6, 4.14)
- Cropped old photos, text over paintings, dots on a dark page as a story → one drawing family, plain ground behind text, a real journey map. (PB M7)
- Judged only on the phone, or only the title screen → both owner sizes, a whole game. (PB M10)
- Overlaps, clipped cards, tiny text, huge empty PC space → contact sheets at both sizes, look at them. ([MISTAKES 1-8](../games-src/MISTAKES.md))
- Everything open at once; three ways in from the title → board, one prompt, one Start; the rest in windows. ([MISTAKES 8, 13](../games-src/MISTAKES.md); [TABLETOP](../games-src/TABLETOP-SPEC.md))
- Board shrank or page rescaled while choosing → size changes only after my tap. (PB 4.6b)
- Too many Continue buttons, then 15 rival moves in a row → one stop at most per rival turn, "Show again". (PB M9, 4.5)
- Old looks flashed while loading → show nothing before its own picture is ready. (PB ch. 0)

## Feel and 3D ([feel](feel.md), [3D look](3d-look/README.md))
- A press looked dead: a hidden rule ate it, new effect too faint → seen within 0.1 s; never weaker than the old. ([3D lessons](3d-look/10-what-we-learned.md))
- New look left out the owner's props → list them before building. (same)
- Invented shapes when the owner had a picture → trace the owner's picture first. (same)
- Every still fine, but the moving page smeared; merge lost a bracket → watch it run; syntax check after merging. (same)
- Speed cost found at the end → measure before and after in every hand-in. (same)
- Look laid over a game with no proof rules held → same dice, compare with and without. (same)

## Testing and publishing ([working](working.md))
- Tests green on blank pages → a test must be seen to fail when the game did not load. (PB 1.5)
- Test scene showed the plain board or an impossible score → each scene visibly different and legal. ([MISTAKES 28, 29](../games-src/MISTAKES.md))
- First frame missing map or board → check the first frame on PC. ([MISTAKES 30](../games-src/MISTAKES.md))
- Simulation through the engine passed, screen stuck → also play it by taps. (PB M12b)
- Measured milliseconds and pixels, never watched; closed complaints ourselves → film the turn; status stays "please retest". (PB ch. 1)
- Same tests run again and again → same code, same test, never twice. (PB M26, 6.13)
- Old cached page made fixes look absent → check the live file equals the repo. ([MISTAKES 23](../games-src/MISTAKES.md))
- 248 replaced pictures went live under the old page → a changed picture gets a new name. (PB 6.12)
- 121 MB of screenshots committed → commit reports and sheets only. ([MISTAKES 25](../games-src/MISTAKES.md))
- Publish refused four times (font, title overlap, edge) → run the menu check alone first. ([3D lessons](3d-look/10-what-we-learned.md))
- "Deploy is blocked" repeated for days from one old refusal → say what, when, why; never switch a check off. (PB M19)

## Workers and process ([working](working.md))
- Owner asked three times to confirm a push; our rules contradicted each other → never ask for a go-ahead; red gate = save to a side branch. (PB M18, 6.11)
- A rule changed mid-way, three versions built; rule files disagreed → one place per rule; try on one game first. (PB ch. 1)
- 19 workers got the same pasted complaint → each brief names its own game's faults. (PB ch. 1)
- Patched the same complaint again and again → second time, redesign and delete the old layer. (PB 1.1)
- Many parallel rounds on one fault because the shared test was wrong → prove the test on one game first. ([old rules](archive/RULES-ARCHIVE.md))
- Finished sessions left open, 8 workers instead of 50, publishing one by one on one machine → collect, archive, refill at once; heavy work on worker machines. (PB 27 Dec)
- Session closed while still working → close only when its files are on the branch. ([3D lessons](3d-look/10-what-we-learned.md))
- Restarting a worker threw away unpushed work → restart early or wait. (PB 6.10)
- Stale "work" branch misled pushes → push explicitly to the named branch. ([MISTAKES 22](../games-src/MISTAKES.md))
- Fixers edited shared check scripts; some branches lost reviewed commits → review shared diffs; verify commits arrived. ([handoffs](archive/HANDOFF-ARCHIVE.md))
- Named the original in files → never, anywhere; check file and model names before selling. ([CLAUDE.md](../CLAUDE.md), [3D lessons](3d-look/10-what-we-learned.md))

## Open
- One art folder has no recorded licence: confirm or swap before selling. ([THIRD-PARTY](../games-src/THIRD-PARTY.md))
- The four laws are still red in many games. ([LAWS](../games-src/LAWS.md))
- Older files disagree on small text (14 or 16 px; newest says nothing under 15 on a phone): one number for [screens](screens.md) to settle.
