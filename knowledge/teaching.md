# Teaching a new player

## In one minute
1. The first game is a real game in 3 or 4 short stages, on the whole real table, with free choice.
2. Say the aim first: how I win and what gives points.
3. On every turn one order says what to do, and only those things glow.
4. Show one move, let the player copy it, then leave them alone.
5. Check it with a fresh tester who sees only the screen.

## The four laws (above every look and story)
Proof for all four: the owner, 22 Dec, "no eye flying, no gamer being lost on what to do next, no tap tap random to win, no missing items" ([playbook](../games-src/PLAYBOOK-MISTAKES.md), top; numbers per game in [LAWS.md](../games-src/LAWS.md)).

| Law | Pass number |
|---|---|
| 1. The eye stays | see [screens](screens.md) |
| 2. Always clear what next | a stranger is right on 10 of 10 pictures; 0 waits without a line and a lit thing |
| 3. Random taps lose | random play wins under 10 % on Normal and under 20 % on Easy; hint only under 60 %; touches without a choice under 25 % |
| 4. Nothing missing | 0 rows "missing" or "part" in the base box and in every box offered |

"Not measured" counts as broken. Never change a rule of the real game to reach a number ([laws brief](../games-src/BRIEF-LAWS-FIX.md)). More on balance: [rules](rules.md).

## The first game, in stages
Status: on trial since 22 Dec, not yet accepted by the owner. Proof for the change: "one step actions make the user annoyed". All from [playbook chapter 2](../games-src/PLAYBOOK-MISTAKES.md) unless linked otherwise.

- One big "First game" button. The first real move comes within 10 seconds.
- One real game against an easy rival, 3 or 4 stages of about 2 minutes. No tour of the screen.
- The whole table is there from the start. A stage only decides what is explained. Proof: hiding half the box got "what is the aim? ... UNPLAYABLE" (22 Dec, M22).
- A stage must be seen: "Stage 1 of 4", its goal, a closing card with numbers. Proof: "no tutorial with a staged game to learn the game" (27 Dec).
- "I know this" skips a stage. Coming back continues at the same stage. The last stage is the full game.
- "Play" beside it is always the full real game (3.5c).
- Order of rules: how I win, my turn, costs, what the rival can do to me, other ways to win, special powers.

## Show it, then let the player do it
- A finger shows one move, the player copies it, then the next idea ([board-first](../.claude/skills/boardgame-builder/references/board-first-play.md), 6).
- At most one pointed-at move for each new rule, the first time only. All other moves are free.
- Tell a rule when it first matters, in one sentence with its reason. At most 2 texts a turn, 12 words each, beside the thing.
- No "Next" or "OK" taps. Every tap asked for teaches something ([UI bar](../games-src/UI-BAR.md), 11; owner, 24 Nov).
- Help comes after about 8 seconds without a move or after a poor move. A refused tap says why. Undo is free.
- Old one-rule lessons stay only as "Practise one rule" in Help.

## What is my turn, and what is the aim
- The screen always answers: whose turn, what can I do, what will it cause, who is winning (3.1).
- On my turn the line is an order with a verb, 4 to 8 words, and the thing it names glows. Rival reports never replace it ([laws brief](../games-src/BRIEF-LAWS-FIX.md), 2).
- A permanent turn tracker, and a "why" when the turn ends. Proof: "not easy to understand what I have to do ... when my turn ends and why" ([playable brief](archive/briefs/BRIEF-PLAYABLE.md), addendum 5, 8 Nov).
- The first text is the aim, with the things that score lit on the board (2.3b). Each source of points shows my number and the rival's (3.13).
- Never print the best move. Show the situation; advice only when asked. Proof: "just tap anywhere, no strategy" (M4).
- After the rival's move one line says what they did and stays until I act ([playbook](../games-src/PLAYBOOK-MISTAKES.md), law 2, 4.5).

## Journey and story
- The quick game comes first and stays unchanged. A journey is added after it plays well ([journey brief](../games-src/BRIEF-JOURNEY.md)).
- A drawn place with a road, about 20 stops (long games 12 to 15), real games on the real rules, one new thing per stop, a boss per region. Proof: the old dotted map was called "very ugly ... No story telling at all" (22 Dec).
- Medium: first region 70 to 85 % wins for a sensible beginner, last boss 35 to 45 %. Never a hidden advantage.
- One question from the first minute, 4 or 5 people with a want and a flaw, two twists, a real ending. What is told happens in that stop's rule.
- 2 to 4 short lines before a stop, 1 or 2 after, with Skip always there. After two losses: an easier try or go on.
- Line by line checks: [story bible standard](../games-src/STORY-BIBLE-STANDARD.md) (25 words a line at most, no rules lessons in story lines).
- Stage end: one card with win or loss, 3 stars with reasons, and one big "Next" button. Proof: "it's confusing to the gamer when a journey stage is over" (5 Dec, [journey end](../games-src/JOURNEY-END.md)).

## Fresh testers
- A tester gets pictures or the running page only: no code, no rules. They tap themselves.
- Ask: what do you do next? what is the aim? why did you win or lose? fun 1 to 5?
- [Board-first](../.claude/skills/boardgame-builder/references/board-first-play.md) gate: three testers who read only 8 words of any text; after minute one at most 2 lost moments and 3 dead taps each; fun 4 of 5 on average.
- At most two strangers per game, once, at the end of a job ([playbook 6.13](../games-src/PLAYBOOK-MISTAKES.md)).
- A tester's yes is not the owner's yes. Proof: games our reviewers scored 7 to 9 were rejected within the hour (M11).
- Play with taps on the screen, not through the engine. Proof: 77 % won in simulation while the phone stood still (M12b).

## Seen in our games
- [Rumpus Cup, step 4](../games-src/rumpus-cup/proof/step4/REPORT.md): two fresh players finished all four stages and named the aim and the effects correctly.
- [Rumpus Cup, hands-on](../games-src/rumpus-cup/proof/hands-on/REPORT.md): both could say why they won or lost, yet fun was 2 of 5. Clear is not the same as fun: see [fun](fun.md).
- Vale of Banners: stages existed in code but nobody could see them (27 Dec).
- Meadowfold and Sunglaze: the owner said "plays well" (22 Dec). Copy their turn.

## Open
- Does the owner accept the staged first game? Twin Thrones and Eternal Decks are the trial.
- Do players remember rules taught this way? Not tested.
- Points preview: the 7 Nov addendum asks for a rating of each move against the best one; the newer 22 Dec rule forbids printing the best move. The newer one holds. Whether a plain "+3 here" preview is wanted per game: idea, not tried.

Back to [start](START.md).
