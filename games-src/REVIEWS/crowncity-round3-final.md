# Crown City Smash round 3 final
1. Fixed: top bar is 4 icons (hint, log, rules, menu) on wide/landscape, Lessons + Cards for sale moved into Menu, floating Lessons pill removed (it covered a score on phones), duplicate Menu rows on phones gone.
2. Fixed: 16px text floor on wide screens (monster tags, HUD, cards, popups, drawers, Lessons picker); phone chip names truncate instead of shrinking to 11px; no empty/half-clipped dice tray while a question is open.
3. Fixed 13 failing scenarios (SMASH! width shift with skin, crown art clip, tray overflow by 14px, 2D map vs shop row overlap, bar icon under frame art): 52/52 pass on phone-s, phone, tablet, pc, wide.
4. Played title to finished game by real taps on WebKit iPhone 15 portrait (+resize to landscape) and Chromium 1912x936 (+resize to 1280x720); audits clean on those paths. Remaining: no-WebGL 2D fallback on phones has 8-11px map text; landscape phone tray is large; Stay/Yield popup covers the city.
5. Evidence: contact sheets /tmp scratch (phone, pc) read; visual baselines not approved, nothing deployed.
