# Phase 2 design note: an MCP server for game state (not built)

Goal: an agent reads the live game's state and drives it directly, instead of the owner describing bugs in words.

## Shape
- A local stdio MCP server (`scripts/gx-mcp.js`, Node, no deps beyond the MCP SDK) that starts or attaches to `devserve.py`
  and drives ONE Playwright page opened on `http://localhost:<port>/<slug>/?dev=1[&scn=<id>]`.
- Tools (all return JSON plus an optional PNG):
  - `getState()` -> `window.__devState()` (already built: URL, scn, build md5, viewport, `GXDEV_GAME()` summary + full engine state).
  - `screenshot()` -> the same frozen-frame capture (`GXDEV.freeze` + `GXDEV.render`) or a Playwright screenshot.
  - `loadScenario(id)` -> navigates to `?scn=<id>&dev=1`, waits for `GXSCN.ready`; `listScenarios()` -> `?scn=list`.
  - `tap(selector | {x,y})`, `key(name)`, `type(text)` -> real input events (touch on phone profiles), then waits for `WHP.idle()`-style idle.
  - `act(move)` -> optional, game-specific: calls the engine's legal-move API (`WH.legal(G)` / `WH.apply`) for setup only, never in tests of UI.
  - `runChecks(id)` -> the existing `scn-run.js checkScenario` result, so the agent proves a fix the same way CI does.
  - `pendingReports()` -> lists `games-src/.reports/*/report.md` the owner sent with the Bug tool.
- Viewport profiles as a parameter (`pc` 1912x936, `iphone15` portrait/landscape on WebKit).

## Generalising to other web apps and admin panels
- The contract is two page hooks: `window.__devState()` (what the app is doing) and a stable selector/`data-*` scheme for actions.
  Any SPA can expose them behind a dev flag; `?scn=` becomes "seed a fixture" (a test user, a canned dataset, a feature flag).
- The server is app-agnostic: base URL + profile + hooks. Admin panels add `login(fixtureUser)` via a dev-only seeded session.

## Risks and rules
- Dev only: hooks exist only with `?dev=1` (verified by `scripts/devreport-test.js`), never in the deployed build's code path.
- Bind to 127.0.0.1 only, no auth, no CORS; never tunnel or deploy it. No secrets in state (filter tokens/PII in `__devState`).
- `act()` can create states a player cannot reach: label results, prefer `tap` for bug proofs.
- Flaky waits: every action returns only after an explicit idle predicate, with a timeout and a screenshot on failure.

## Effort
- Wildhaven proof (getState, screenshot, loadScenario, tap/key, runChecks, pendingReports): about 1 day (Sonnet), mostly the MCP plumbing.
- Each further game: about 1 hour (a `GXDEV_GAME` summary + an idle predicate). A generic web-app version: 2-3 days.
