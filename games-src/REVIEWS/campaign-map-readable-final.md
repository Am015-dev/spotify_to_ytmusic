# Shared campaign map: owner "unreadable" (shell/gx-campaign.css + .js)
- Fixed: chapter/rewards dialog is a centred modal over a dimmed map (tap dim or Esc closes), max-height 100dvh-24px, scrolls inside.
- Fixed: dialog text sits on solid plates with fixed dark ink: worst contrast 6.2:1 (was ~1.0 on panel art); 16px on PC (>=1024px, beats game-wide small rule), 14px phone.
- Fixed: act banners get a measured row of their own (min O.layout.ban) and the road breaks under each banner: 0 banner/node and 0 banner/road overlaps.
- Evidence: doorkick-dungeon + short-fuse at 1860x1417, 1280x720, 1210x1346, 375x553: dialog and buttons in viewport, map centred (offset 0); build-all phone-check 27/27 campaign games PASS. Not deployed.
- Remaining: munch/rd.css still sets bottom:20px on .gxc-sheet (now only nudges the modal up 20px), so the Doorkick worker can drop it; off-centre Doorkick did not reproduce on the current build.
