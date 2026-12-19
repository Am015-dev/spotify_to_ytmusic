Fixed: PC text floor 16px for round chip, Scenario/Trap lines, Table/Log/Rules/Menu, title, Party/side columns, plan row, camp/town, story Skip/Next, Start (html.desk block at end of style.css; phone untouched).
Phone "small 0px" (makes Light/Fire, lost after use, +1 XP): not hidden elements; deliberate font-size:0 on icon-only tags in the compact hand grid (icon stays visible, full text in the card sheet). Justified, left as is.
Remaining PC flags: hand-card text (13-14px card name/number/Attack/Move), map node labels, result-sheet rows. Hand panel is protected, so not touched.
Evidence: staged build, PC flags 582 -> 257 tiny; phone flags only the 0px icon tags; ui11.js untouched.
wd-board and wd-move pass at 360x640 and 375x553 (fails=[], inv=[]). Not deployed.
