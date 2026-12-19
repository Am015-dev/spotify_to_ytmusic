# Short Fuse review (2026-12-19T17:00Z, build md5 3d37d63f6a70c0f65900579a81ee3ee4, staged from origin 0c76fa6b)
Played: title -> Story -> map -> Ch1 dialog -> story scene -> board -> won (3 stars) -> result, at 375x553, 390x844, 1280x720, 1860x1417. No page errors. Scenarios 9/12 (3 = missing screenshot baselines in a fresh container, not regressions).
Scores: understand 7, decisions 7, challenge 6, rules 7, stability 7, looks 6, layout 5, motion 7, pc 5, consistency 6. NOT deployable (bar 7).

## Columns under 7
- challenge 6: Ch1 was 3-starred in 10-12 actions at all 4 sizes by the seat's own AI move; no proof that random taps lose. Repro: Story > Ch1 > Play, play aiMove(viewer()) each turn.
- looks 6: the title redesign dropped the painted backdrop. Phone and PC show a flat orange gradient; the hero Play reads as flat brown. Repro: open title at 1280x720.
- layout 5:
  - Title top bar (Job/Rules/bulb/Menu) is covered by #start .st-head at every size. elementFromPoint at each button's centre misses it 4/4, so Rules/Menu can't be tapped from the title (UI-BAR 4/7).
  - 375x553: the crew pill "5" right edge is at 367px but .st-set ends at 363px, so it spills out of the panel (UI-BAR 9).
  - 1860x1417: the campaign map is a ~600px column, the chapter dialog ~330px wide and the result card ~400px, all centred in empty dark space (UI-BAR 8).
- pc 5:
  - Text under 16px at >=1024 wide (UI-BAR 1): act blurbs on the map ("New hire on Foreman Brix's...", "Devices start turning up...") are 14px; on the result sheet the title, goal lines, rival quote and "Unlocked" are 14-15px.
  - The title is the phone column centred on a blank field.
- consistency 6: the result row mixes three button looks. Map/Replay are dark ink rgb(42,29,16) on rgba(255,255,255,.22) over the dark plate (grey-on-grey, below AA); Continue is orange. The 985d34e5 cream-text fix skips .gxc-btn, so these two stayed dark.

## Unreadable text
- Result sheet "Map" and "Replay" buttons (all sizes).
- Locked chapter names on the map are at opacity 0.65 ("Yellow Means Careful", "The Red One", ...), legible but faint.

## Fixed since last look (verified)
- The chapter dialog is now a cream card with readable ink.
- Result body text is cream.
- Story scene and board are readable at all sizes.

## Tooling
- The build has no shell/gx-devreport.js, so the game-dev MCP can't attach (loadScenario/getState time out).
- devserve --src falls back to the stale games/short-fuse because games-src/short-fuse/short-fuse.html does not exist. Reviewers using the MCP see the OLD live build.
