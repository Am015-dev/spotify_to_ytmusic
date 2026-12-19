# Phone contact-sheet flags: final (each flag: fixed / false positive and why)

- doorkick-dungeon phone menu small 12.5px ("discard: 0", "Elf", ...): FIXED. Phone hand names, pile card names and pile labels were 12.5px in munch/rd.css; raised to 13px. Re-run: menu cell has no flag.
- emberclimb phone ec-fight-two offscreen "Ooze Drop": FIXED. The enemy portrait was 136% of its slot and left-anchored (auto margins win), so the right foe ran 32px past the screen edge. Phone with 2-3 foes now uses 112% centred (src/head.html). Re-run: flag gone.
- final-approach phone fa-zoom lowcontrast 1.6:1 "✓" and 1.2:1 "!": FIXED. Checklist marks inside the light drawer inherited dark text on dark green/red chips; `.cr .ck.ok/.no` now white. Re-run: 0 flags (fa-zoom and fa-brief).
- nebula-aces start small 0px "Squads", "Rules": FALSE POSITIVE. They are 44x44 icon buttons (BUTTON.btn, class icw 23x23 holds the icon); the text label is font-size:0 on purpose (icon-only, label kept for screen readers). DOM: button rect 44x44, text has no rendered box.
- stitchwise start small 0px "Hints off": FALSE POSITIVE. Same pattern: BUTTON#bulbbtn is a 44x44 bulb icon button, label text at font-size:0 (icon only). It is in the shell header, not editable here.
- thornbound phone+PC menu offscreen "Round 1 of 4 begins.": FALSE POSITIVE. It is DIV#live.sr, the screen-reader live region parked at left:-9999px by design (rect -9999,0). Not visible text.
- vale-of-banners phone+PC vb-chain lowcontrast 1.2:1 "★": FIXED. The best-move star (.bestq) was gold on a cream dock with only a text-shadow outline; it now sits on a dark #1b1208 chip. Re-run phone and PC: no flag.
- vinegrave phone vg-result small 0px "73 pts", "61 pts", "17 pts": FALSE POSITIVE. `#opp.n3/.n4 .op .pts{font-size:0}` hides only the word "pts" on crowded rows; the score number is the child <b> at 20px and stays visible.

Notes: other flags seen in the same sheets and not on this list are untouched (doorkick win/rd cells small 12-12.8px, emberclimb ec-split-two 12px, story-scene tiny 14px "Chapter 1", thornbound PC tb-zoom/tb-art tiny 13-15px). Nebula-aces needed three@0.158 installed outside the repo to build; nothing deployed, no visual approval.
