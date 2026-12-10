# Doorkick Dungeon PC layout (>=1024px): final
- Fixed: a hand of 10+ cards no longer wraps onto a cut-off second row (one row always; 100px floor, slight overlap past 13 cards, hovered card comes to front); worn gear chips no longer run off the right edge at 1280 (hero line wraps beside them instead); "Pip (you)" label no longer under the medallion gem at 1920.
- Checked: 11 states (board, fight, win, helper, two, curse, loot, won, run, four, boss) x 1280x720, 1440x900, 1920x1080: 0 overlaps, 0 text under 16px, 0 off-screen (3 full passes); munch/readable-test.js all pass (phone + PC).
- Remaining: the "Not worn: no free slot" toast briefly covers the YOU vs MONSTERS chip in dk-rd-four (transient, 2 s); opponents sit as small chips in the top bar rather than around the table (shell-wide, not touched).
- Files: munch/tbl.js (rdHand PC branch), munch/rd.css (PC-only rules). Phone rules untouched.
- Evidence: shots from the scratch pc.js check (3 sizes x 11 states), crop of the hero label at 1280/1920.
