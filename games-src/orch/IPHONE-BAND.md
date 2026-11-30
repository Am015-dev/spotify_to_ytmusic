# iPhone empty top band (~125 px) - root cause and the patch (30 Nov 2026)

## Cause
Every game uses `<meta name="viewport" content="...,viewport-fit=cover">` and pads its top bar with `env(safe-area-inset-top)`
(and the bottom bar with `env(safe-area-inset-bottom)`). There is no `apple-mobile-web-app-status-bar-style` meta, so when the game
runs as a home-screen web app (or in Safari) iOS can place the page BELOW the status bar while still reporting the inset (62 px on a
402x874 iPhone). The status bar area (62) + the page's own top padding (62) = the ~125 px empty band; the bottom inset (34) is the
black band under the stat tiles. Nothing in the games or gx-viewport.js corrects for it.
Ochre lines (before): head.html:9 `--sb:env(safe-area-inset-bottom,0px);--st:env(safe-area-inset-top,0px)`, head.html:279-280 and
345 (`#bw/#top/#bbar` use var(--st)/var(--sb)), head.html:414 (guide bar adds env top again).
Emulated: Chromium CDP `Emulation.setSafeAreaInsetsOverride {top:62,bottom:34}` + Playwright `screen:{402x874}`,
viewport 402x812 (page below the status bar): before = 62 px empty band; after = top bar at y=0. Full screen 402x874: top bar at y=62 (correct).

## Fix (Ochre, live): keep only the part of each inset the viewport really reaches
- CSS: `--sat:env(safe-area-inset-top,0px);--sab:env(safe-area-inset-bottom,0px);--st:var(--sat);--sb:var(--sab)`; every other
  `env(safe-area-inset-top)` in the game's own CSS reads `var(--sat)`.
- JS (ochre src/ui5.js `fixInsets(m)`, called from the `GXV.watch` callback): out = screen long side (short side in landscape) minus
  innerHeight; `--sat = max(0, top - out)`, `--sab = max(0, bottom - max(0, out - top))`, set on `document.documentElement`.

## Roll-out for ONE integrator (one build-all call)
Shared file: put `fixInsets` into `shell/gx-viewport.js` `run()` (it already has `m.safe` = "Tpx Rpx Bpx Lpx") so it sets `--sat/--sab`
on `<html>` for every game that loads it, then per game replace `env(safe-area-inset-top,0px)` -> `var(--sat,env(safe-area-inset-top,0px))`
and `env(safe-area-inset-bottom,0px)` -> `var(--sab,env(safe-area-inset-bottom,0px))` in its own CSS (the fallback keeps games
that do not load gx-viewport.js unchanged). Files with env(safe-area-inset-top) to patch (games-src): ft/src/{head.html,board.css,shell.css}
(Sands of Qamar), onyx-atelier/src/head.html, emberclimb, gloamwar, cauldron-fair, thornbound/game/src, perch-and-plume, carc/game/src,
stitchwise, vinegrave/src/style.css, via-tessera/src/style.css, vale-of-banners, redline-rally, wildmark/src/skin.css, azul/game/src,
kaiten, hollowbough, lantern-dive, final-approach, short-fuse, tidewake, munch, kot, rc, xw, and shell/{shell.css,gx-kit.css,gx-campaign.css,gx-lab.css}.
Skip deep-signal, mainhattan-overdrive and nightrun (not ours to touch here). Check each with the CDP override at 402x812 + screen 402x874.
