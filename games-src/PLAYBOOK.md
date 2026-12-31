# Playbook: the map and what the owner has decided
Read this whole page at every start, then the ONE page your job needs. Owner: "Playbook.md is a short map plus my standing decisions. Each feature has its own doc with what I decided and why." (31 Dec)
Then: `python3 games-src/scripts/style-gate.py <game>` (his faults for that game). Old numbers (M7, 6.13, 3.5c): [mistake list](PLAYBOOK-MISTAKES.md).

## Map: I want to ... -> read this ONE page
| I want to | Page |
|---|---|
| publish, release, put it live | [publishing](playbook/publishing.md) |
| know if a game is ready | [gates](playbook/gates.md), [four laws](playbook/laws.md) |
| test a rule or a screen | [testing](playbook/testing.md); scenes: [scenarios](playbook/scenarios.md) |
| brief or run workers, merge, new feature on or off | [sessions and workers](playbook/workers.md) |
| know how many workers, which model, the limit | [cost](playbook/cost.md) |
| answer him, or he complained | [talking to the owner](playbook/owner.md) |
| stop on a red check or a blocked command | [never ask](playbook/asking.md) |
| make or fix a lesson | [tutorials](playbook/tutorials.md) |
| choices, rival, aim, fun | [gameplay](playbook/gameplay.md) |
| rules and cards of the real game | [rules and content](playbook/rules.md) |
| expansions, new content, variety | [content](playbook/content.md) |
| journey, story mode | [journeys](playbook/journeys.md) |
| table, layout, sizes, text | [table and screens](playbook/table.md) |
| moves, turns, rival's turn | [movement](playbook/movement.md) |
| pictures, style, "it looks like a form" | [looks](playbook/looks.md), [game styles](styles/) |
| 3D, film look | [film](playbook/film.md); links and claims: [look jobs](playbook/lookjobs.md) |
| score or review a game | [judging](playbook/judging.md) |
| start a new game, shared code, tools | [building](playbook/building.md) |

## Standing decisions (newer beats older)
- At most 3 workers, one game at a time, none starts by itself; two rounds, then he plays. 29 Dec [cost](playbook/cost.md)
- A fault he named: a judge decides, not he, up to three rounds. "you do the work" 29 Dec [judging](playbook/judging.md)
- One coordinator publishes; each worker has a branch `job/<game>-<task>`. 31 Dec [workers](playbook/workers.md)
- New features are merged switched OFF; he turns them on. 31 Dec [workers](playbook/workers.md)
- Nobody plays a game through on the page, human or robot. 30 Dec [testing](playbook/testing.md)
- "excessively testing the same things is not allowed". 23 Dec [testing](playbook/testing.md)
- "you must publish, not that extensive testing". 29 Dec [publishing](playbook/publishing.md)
- Autonomous: a job he ordered goes on by itself, round after round. 31 Dec [never ask](playbook/asking.md)
- Never ask him for a go-ahead: decide, act, one line. 22 Dec, 24 Nov [never ask](playbook/asking.md)
- "You must always read the playbook". 30 Dec [mistakes](PLAYBOOK-MISTAKES.md)
- "Every failure gets written down where the next session will read it." 31 Dec [workers](playbook/workers.md)
- Content of cards and boards equals the real game; names and pictures ours. 26 Dec [rules](playbook/rules.md)
- "one step actions make the user annoyed": staged first game (on trial). 22 Dec [tutorials](playbook/tutorials.md)
- "just tap anywhere, no strategy": never print the best move. 22 Dec [gameplay](playbook/gameplay.md)
- "it looks like a spreadsheet, not a fun game": a place, house style meadowfold. 22 Dec [looks](playbook/looks.md)
- Story mode is a journey with a story, never the zig zag map. 22 Dec [journeys](playbook/journeys.md)
- All expansions, counted, with a table of covered and missing. 22 Dec [content](playbook/content.md)
- "i do not want films i want games". 28 Dec [film](playbook/film.md)
- Use workers efficiently: cheapest model that can do it, few, one job each. 31 Dec [cost](playbook/cost.md)
- 3D looks: "The cab example and the make it realistic rules". 31 Dec [film](playbook/film.md)
- His phone: 402x874 is the whole screen, 402x724 what the browser leaves; check both. 22 and 29 Dec [table](playbook/table.md)
- "Scans and blender is allowed" (CC0 or MIT). 29 Dec [film](playbook/film.md)

## The four laws ([numbers](playbook/laws.md); `scripts/laws.py` stops publishing)
1. The eye stays: line, thing, price and button of a step lie together.
2. Always clear what next: one line with a verb, only the usable things lit.
3. Random taps lose.
4. Nothing of the box is missing.

## Gates, and before I answer ([gates](playbook/gates.md), [owner](playbook/owner.md))
- In order, stop at the first "no": A real game, B worth playing, C a place, D a stranger learns it, E works on both sizes, F coordinator checked scenes against the rule book, G the owner says yes.
- A fact has a source from this turn. Else: "not checked since <time>" or "the worker says".
- Live, published, blocked, pushed: only from `scripts/facts.py`. A number or "all": only counted. "Fixed": only seen working.
- Wrong before? Say it first, and fix the note it came from.
