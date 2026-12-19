# game-dev MCP server (dev only): read and drive a live game
- Server: `games-src/scripts/gx-mcp.js`, registered as `game-dev` in `/.mcp.json` (stdio, Node + Playwright, no other deps). It starts `devserve.py --src` on 127.0.0.1 (or attaches to `GX_DEV_URL`) and drives ONE Chromium page on `/<slug>/?dev=1[&scn=id]`. Never tunnel or deploy it.
- Build the game first (`python3 games-src/<game>/build.py`): `--src` serves the fresh local build.
- Tools: `getState{full?}` (`__devState()`: url, scn, build md5, viewport, `GXDEV_GAME()` summary + full G), `screenshot{name?}` (PNG, also saved to `games-src/.reports/mcp-shots/`), `loadScenario{id?, slug?, profile?}`, `listScenarios{slug?}`, `tap{selector | x,y}`, `key{name}`, `type{text}`, `runChecks{id, slug?, size?}` (same `scn-run.js` checks as CI), `pendingReports{dir?}` (Bug-tool batches in `games-src/.reports/*/report.md`, newest first).
- Profiles: `pc` 1912x936, `iphone15`, `iphone15l` (touch taps). Env defaults: `GX_SLUG` (wildhaven), `GX_PROFILE` (pc).
- Every input tool returns after an idle predicate: `window.GXDEV_IDLE()` if the game defines it, else the state fingerprint is stable for 300 ms (8 s timeout; a timeout or error result carries a screenshot).
- Any game works once its build appends `shell/gx-devreport.js` and defines `window.GXDEV_GAME` (see `wildhaven/src/dev.js`); hooks exist only with `?dev=1`.
- Bug flow: owner sends notes with the Bug tool -> agent calls `pendingReports`, then `loadScenario` / `getState` / `tap` to reproduce, `runChecks` to prove the fix.
- Proof: `node games-src/scripts/gx-mcp-test.js [slug] [scn]` (real stdio JSON-RPC; ALL PASS on wildhaven wh-board).
- Restart the session (or `/mcp`) after pulling for `.mcp.json` to load; approve the `game-dev` server once.
