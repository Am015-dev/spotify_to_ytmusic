# Testing a game without playing it
Owner, 30 Dec: "wtf playing the game ? Look up in the web how other projects do it". Before that: 24 Nov, 28 Dec, 29 Dec, 30 Dec 11:58.

**In one minute:**
1. Nobody else plays a game through to test it. They BUILD the moment they want, do ONE thing, compare numbers.
2. Rules: tested alone, without a page, thousands of times. Screen: tested in prepared scenes, `?scn=<id>`, one touch each.
3. A whole game runs only inside the rules engine, never on the page.
4. No sleeping. Wait for a condition, or push the game clock.
5. Every fault first becomes a scene or a rules test that is red. Then it is repaired.

## Which test for which question
| Question | Test | Page needed? | Time |
|---|---|---|---|
| Is this rule right? | set up the state by hand, call the one move, compare the WHOLE new state | no | ms |
| Does a rare rule work (tie, empty pile, last round)? | start the state one step before it, two moves | no | ms |
| Can a game always end, no impossible state? | random legal moves with a seed, 200 games; after every move the fixed truths: number of pieces the same, no money under 0, somebody can always move. On a fault keep seed and moves, cut the list to the shortest that still fails | no | seconds |
| Is it balanced, do random taps lose? | computer players against each other, 40 games (playbook 6.13) | no | seconds |
| Can he see it, read it, touch it, does the touch do the right thing? | one scene per kind of moment: `?scn=<id>`, one real touch, number on the screen = number in the engine | yes | 1 to 3 s |
| Does the game get stuck between two steps? | one scene per step of the turn that starts just BEFORE it and checks that the next step opens. All steps together = the whole game, without playing it | yes | 1 to 3 s each |
| Is the page the same game as the engine? | same seed, same ten moves in both, states compared after each move | yes, not drawn | seconds |
| Does it look right? | the same scenes, one picture each, at most 8 | yes | 1 to 3 s |
| Is it fun, does a stranger get it? | a judge with the pictures of the scenes; in the end the owner | no | - |

## Rules, each with its proof
| Rule | Where from |
|---|---|
| Moves are plain functions: test them without any screen; for a scenario replace the set-up by a board in the middle of the game; fix the seed or hand in the dice | [boardgame.io, testing](https://boardgame.io/documentation/testing.md), read 30 Dec |
| Test helpers put figures in place, move them, reset waiting times; the test library has NO sleep, it asks until a condition is true; about 5,500 tests in about 18 minutes; a new test must be stable for a week before it counts | a large online game's studio, its engineering blog 2016, read 30 Dec |
| Each test builds a tiny map, places a few things, runs updates, checks; the simplest failing test is shown first; every bug gets its test before the repair; even the menus are tested through real input events without drawing | a factory building game's developer blog, 2014 and 2021, read 30 Dec |
| Drawn and undrawn game run on the same seed and are compared after every step: this found about 100 faults in 8 days that no other number had shown. Without drawing, time can stand at 0 and waiting code never goes on | a hobby project on a card climbing game, read 30 Dec |
| Save just before the problem and come back to it with one click; at the end of the game divert, so the end can be repeated | a large board game site, page for its developers, read 30 Dec |
| The page's clock can be set, pushed ahead and stepped, animation frames too | [Playwright, clock](https://playwright.dev/docs/clock), read 30 Dec |
| Random lists of moves compared with a simple model; the failing list is shortened by itself and can be repeated by its seed | [fast-check, model based testing](https://fast-check.dev/docs/advanced/model-based-testing/), read 30 Dec; idea, not tried here |

Not readable on 30 Dec, so not used: a paper on canvas pictures, a paper on playtesting agents, a studio page that is gone.

## Seen in our games
- We HAVE this: `shell/gx-scenario.js` ("spawn the requirement only"), run by `scripts/scenarios.spec.js` on three sizes. On 30 Dec about 30 games had a `src/scn.js`, but Crumb Robbery and Dome Sweet Dome only 2 scenes each, so workers clicked through whole games instead.
- Simulation alone is not enough (M12b: 77 % won in simulation, the phone stood still after one fight). That is why the two rows "stuck between two steps" and "same game as the engine" exist.
- A test must be red once, else it proves nothing (28 of 28 passed on blank pages): `scripts/scenario-mutate.js`.

## How to add a scene (5 minutes)
In the game's `src/scn.js`: `GXS.add({id, name, ask, seed, setup, checks})`; `setup` builds the engine's state directly, never by clicking; one check of kind `tap` or `play` for the touch. All kinds stand at the top of `shell/gx-scenario.js`. A game that is worked on should have: title, first turn, each kind of choice, a rival's turn, end of round, the last move before the end, won, lost, each expansion's new thing, menu.

## Open
- A shared random tester with shortening for all engines (idea, not tried).
- Overdrive and Nightrun move all the time: their scenes are "stage, second, seed"; which robots can be replaced by them is not looked at yet.

Back to [start](START.md).
