# Onyx Atelier: testing by code

Run everything: `bash test/run.sh` (under 5 min on 4 cores, no browser). `FULL=1 bash test/run.sh` checks hints on 2,000 games.

## How it is built
The rules live in pure, DOM-free files that the game and the tests both load: `src/data.js` (jewels, patrons, token counts),
`src/engine.js` (state, legal moves, apply a move, bag and board refill, Favours, powers, patrons, the 10-token limit, scoring, crowns,
the win check, story chapter setup) and `src/ai.js` (the computer rival at 3 levels, the hint and the hint's words). Randomness is a seeded
RNG kept in the game state (`G.seed`), so the same seed and the same moves always give the same game. The UI (`ui.js`, `tutor.js`,
`story.js`) only draws the state and turns taps into moves.

## The tests
| File | What it proves |
|---|---|
| `test/golden.test.js` | 12 seeded games (AI levels and a random seat) recorded once in the browser (`test/record-golden.js`, saved in `golden.json`) replay in Node with the same final state, scores, log and hints. Guard for any refactor or speed-up. |
| `rules-test.js` | One deterministic check per rule in `RULES-CHECKLIST.md` / `proof/RULES-DIFF.md` (351 checks). |
| `test/scenarios.test.js` | The `?scn=` states and all 20 journey stops replayed through the engine: both sides start the same, every stop rule has its own check, scripted solutions succeed, wrong moves (gap, gold, 4 gems, unaffordable jewel, move after the end) are refused. |
| `test/sim.js` | 20,580 seeded self-play games (random, greedy, the AI at easy/normal/hard, mixed). After every move: token and Favour conservation, no negative counts, at most 3 kept, at most 10 tokens at the end of a turn, points = sum of jewel and patron points, scores never go down, a legal move (or pass) always exists, every game ends within 400 turns. Prints games per second and balance stats; fails if the AI beats random less than 95% of the time. |
| `test/hint.js` | At every decision point of N games the hint plan is legal step by step, applies without error, and its words name the same gems, board spaces (row, column) and jewel the move uses. |
| `test/rival-turn.js` | Browser, real speed, about 60 s: the rival's turn plays without any stop, each move is said with its reason and rests; his changes stay marked with the real differences until my first move; Show again changes nothing in the game; tap, Skip, the three speeds. |

| `test/extras-ui.js [outdir]` | Browser, 4 sizes, about 40 s: The Glassworks is on at the first visit (an old "off" is not read), the switch is remembered, a running game keeps its box, the rules book never speaks of a box that is off, the first-time lines come once. |

Other browser use: a smoke test at phone size (load, start, one tap move, no page errors, no overlaps).

## The journey
| File | What it proves |
|---|---|
| `story-test.js [402x724,2048x1146]` | Browser, real taps, about 40 s per size: title, map, card, story, duel, result, next stop; losses, easier game, an old 12-stop save, all 20 cards, every line of every scene; stops 1, 9 and 20 played to their end by taps. |
| `journey-sim.js [games]` | Win rate of a sensible beginner at every stop on Easy, Medium and Hard, FAIL when a target of JOURNEY.md is missed. `journey-sim.js 60 fit` proposes the rivals' skills. |

## When a test fails
A seed is printed. Rerun that one game with `test/bots.js` and the seed to reproduce it. If a rule change is meant to change results,
re-record the golden file on purpose: `node test/record-golden.js`.
