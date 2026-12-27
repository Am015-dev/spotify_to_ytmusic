# Brief: a staged first game (one game per worker, opus, about 60 minutes)

First read `briefs/own-machine.md`, `PLAYBOOK-MISTAKES.md` chapter 2 (staged first game), the game's `MODULES.md` and its row and picture in `REVIEWS/first-games-27dec/`.
The owner after playing a game without this: "no tutorial with a staged game to learn the game". Someone who does not know the board game must learn it from the stages before the full game starts.
Finished example: Vale of Banners (`vale-of-banners/src/stages.js`, `first.js`, `stages.css`); Crown City (`kot/`) has 4 stages too. Reuse shell parts; put new code in new files.

## Build
- ONE continuous real game on the real board, real rules, easy rival, in 3 to 5 visible stages of about 2 minutes. No separate little boards; what I own goes on into the next stage.
- The bar always says "Stage 1 of 4: <name>". Each stage opens with one short card (what is new, my goal) and ends with one card: what happened, with my numbers, and the name of the next stage.
- Stage 1: the aim of the game, what I do on a turn, and one move that scores. The last stage: how the game ends, a short real ending, the points explained row by row, then "Play the full game".
- A rule is said when it first matters, at most 12 words, with its reason, the thing itself lit. First time: one pointed-at move; after that free choice among all legal moves. The deal of stage 1 may be fixed so that the taught move is a good one.
- What is not explained yet is quieter but visible; a touch says in one line what it is. A forbidden tap gives the reason. Undo is free.
- "I know this" skips a stage. Closing and coming back continues at the same stage. Extras are off in the first game.
- The title's first button says "First game: learn in 4 stages". The old lessons stay under Help as "Practise one rule".
- Rules only as they are in the engine: invent none, change none, no change of balance in the full game. Never name an original game, publisher or designer.
- The eye stays: no jumping lines, no flying across the screen, no second bar.

## Prove
- A script plays all stages by real taps on 402x724 and 1366x768, normal look, plus one of them with `?look=flat` if the game has a 3D look. No error, no caption over what it points at.
- One fresh helper who has read no source plays the stages from screenshots, then says how to win and what a turn is, and plays 3 turns of the full game with a plan. Repair what stopped them, once.
- Of the game's own tests only those your change can break, once, at the end.

## Hand in
`<game>/proof/staged-first-game/REPORT.md` (max 12 lines: stages, what the helper understood in their words, what is still weak) and one picture strip per size with all stages, JPG under 300 KB. Commit explicit paths, merge, push. Do not publish. Report in 5 lines and stop.

## Short version for games marked B in the audit (sonnet, two games per worker, about 30 minutes each)
These games already have one real first game with good hints. Keep it: same moves, same hints. Add only what is missing for A:
- the bar line "Stage N of M: <name>" that is always seen, the title button "First game: learn in M stages";
- one opening card per stage (what is new, my goal, at most 25 words) and one closing card (what happened, with my numbers; the next stage);
- the things the audit row names as "not explained", each said once when it first matters, at most 12 words, the thing itself lit;
- "I know this", and closing and coming back at the same stage, if the game does not have them.
Proof: the scripted taps on both sizes, and one helper that plays from pictures only. Same hand-in files, per game.
