Fixed: PC hand-card text (name, number, Attack/Move lines, level, order chip, Basic buttons), monster stat table/card, scenario banner and line now >= 16px; 6 lines at the end of style.css, all under html.desk (a PC-only class), so phone rules are not touched.
PC flags: tiny 204 -> 0 (lowcontrast 0, clipped/offscreen 0). Phone flags: tiny 0 before and after.
Left as is: "small 0px" icon-only tags (makes Light, +1 XP, lost after use) are deliberate font-size:0 (icon stays, full text in the card sheet); not flagged tiny.
Phone 360x640 and 375x553: wd-board and wd-move cells have no clipped/offscreen flags; the only 2 clipped flags are wd-picked card names with deliberate ellipsis in the compact grid (same as before, no CSS change for phone).
Not deployed, no visual approval; staged build checked via contact-sheet pc and phone.
