Shipwreck Isle contact-sheet flags: fixed. Map labels (2D map, ui.js renderMap2D + head.html #map2d text) now 12px phone / 16px PC, split into number and terrain lines so they fit the hexes.
Story-scene "Chapter 1" (shell .gxc-sc-title, 14px) raised to 16px on PC with a game-local override in head.html; shared shell CSS untouched.
Also fixed "Auto"/"Skip" buttons (14px on PC, previously hidden behind the 8-line flag cap): 16px on PC.
Evidence: contact-sheet.js on a staged local build: phone "no flags" (0 tiny), pc "no flags" (0 tiny); si-board shots checked, labels fit on both.
Remaining: none from this task; not deployed, no visual approval given.
