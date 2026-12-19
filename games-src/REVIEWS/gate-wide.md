# gate-wide: large PC + real flow (ranked by failures)

Run 2026-12-19 17:49 UTC, `node games-src/scripts/gate-wide.js all`. Sizes 2048x1146, 1638x917, 1920x1080, 2560x1440; flow at 2048x1146 from the real title (no ?scn), 12 GXDEV_ACT actions; lessons via GXST.
Columns: fill (<55% content), dead (empty band >25%), distort (aspect off >8%), contrast (pixel-sampled <4.5:1 / <3:1 large, plus axe), covered (control or die/card/token hidden at its centre, incl. mid-game), overlap (>12px between controls), btnside (primary button side/order changes), flow (title->play->12 actions), tut (lesson pointer missing/offscreen/covered). Screens: games-src/.staging/gate-wide/<slug>-2048.png (not committed).

| # | game | fill | dead | distort | contrast | covered | overlap | btnside | flow | tut | total | fill % (2048/1638/1920/2560) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | vale-of-banners | 0 | 0 | 0 | 0 | 32 | 111 | 1 | 0 | 0 | **144** | 100/100/100/100 |
| 2 | perch-and-plume | 0 | 0 | 0 | 22 | 27 | 27 | 1 | 0 | 0 | **77** | 100/100/100/100 |
| 3 | onyx-atelier | 1 | 3 | 0 | 1 | 10 | 23 | 10 | 0 | 0 | **48** | 68/79/75/44 |
| 4 | twin-thrones | 4 | 4 | 0 | 22 | 2 | 0 | 0 | 0 | 1 | **33** | 26/42/30/17 |
| 5 | thornbound | 0 | 0 | 0 | 3 | 7 | 10 | 0 | 1 | 8 | **29** | 74/74/73/76 |
| 6 | hollowbough | 0 | 0 | 4 | 3 | 4 | 8 | 0 | 0 | 1 | **20** | 62/69/65/56 |
| 7 | sunglaze | 4 | 2 | 0 | 1 | 0 | 0 | 8 | 0 | 5 | **20** | 28/31/29/23 |
| 8 | final-approach | 0 | 0 | 0 | 3 | 7 | 7 | 0 | 1 | 0 | **18** | 84/83/84/87 |
| 9 | emberclimb | 4 | 7 | 0 | 1 | 1 | 0 | 4 | 0 | 0 | **17** | 12/18/14/7 |
| 10 | tidewake | 0 | 0 | 0 | 7 | 3 | 1 | 0 | 1 | 1 | **13** | 59/65/63/60 |
| 11 | meadowfold | 0 | 0 | 0 | 5 | 0 | 0 | 2 | 0 | 5 | **12** | 84/83/83/85 |
| 12 | sands-of-qamar | 4 | 6 | 0 | 1 | 0 | 0 | 0 | 1 | 0 | **12** | 17/27/21/11 |
| 13 | deep-signal | 0 | 0 | 0 | 9 | 0 | 0 | 0 | 1 | 0 | **10** | 100/100/100/100 |
| 14 | rampart-and-vine | 4 | 2 | 0 | 3 | 0 | 0 | 1 | 0 | 0 | **10** | 16/19/17/12 |
| 15 | gloamwar | 4 | 2 | 0 | 0 | 2 | 0 | 0 | 1 | 0 | **9** | 13/18/13/9 |
| 16 | short-fuse | 4 | 3 | 0 | 1 | 0 | 0 | 0 | 1 | 0 | **9** | 16/21/16/11 |
| 17 | wickdeep | 0 | 0 | 0 | 5 | 0 | 0 | 0 | 1 | 3 | **9** | 71/72/68/74 |
| 18 | doorkick-dungeon | 4 | 2 | 0 | 0 | 0 | 0 | 0 | 1 | 1 | **8** | 22/32/24/13 |
| 19 | nebula-aces | 4 | 0 | 1 | 2 | 0 | 0 | 0 | 1 | 0 | **8** | 33/35/34/36 |
| 20 | stitchwise | 4 | 0 | 0 | 3 | 0 | 0 | 0 | 1 | 0 | **8** | 36/45/41/30 |
| 21 | via-tessera | 0 | 3 | 0 | 0 | 3 | 0 | 0 | 0 | 2 | **8** | 63/60/61/65 |
| 22 | eternal-decks | 4 | 0 | 0 | 0 | 1 | 0 | 1 | 1 | 0 | **7** | 16/17/16/15 |
| 23 | lantern-dive | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 2 | 0 | **6** | 16/16/16/15 |
| 24 | vinegrave | 0 | 0 | 0 | 0 | 3 | 3 | 0 | 0 | 0 | **6** | 89/87/87/89 |
| 25 | wildhaven | 0 | 4 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | **5** | 62/63/62/67 |
| 26 | shipwreck-isle | 0 | 0 | 0 | 0 | 2 | 1 | 0 | 1 | 0 | **4** | 87/82/85/89 |
| 27 | wildmark | 0 | 0 | 0 | 2 | 0 | 0 | 2 | 0 | 0 | **4** | 100/100/100/100 |
| 28 | crown-city-smash | 0 | 0 | 0 | 1 | 0 | 0 | 1 | 0 | 1 | **3** | 71/75/72/70 |
| 29 | kaiten-kitchen | 0 | 0 | 0 | 2 | 0 | 0 | 0 | 1 | 0 | **3** | 100/100/100/100 |
| 30 | redline-rally | 0 | 2 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | **3** | 98/97/96/98 |
| 31 | cauldron-fair | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 1 | **2** | 100/100/100/100 |

## Findings per game (first 4 per check)

### vale-of-banners (144)

- notes: play: "▶ Play"; then: "Start"
- covered: after 12 actions: "Empty Building spa" div#es>div#esin>button#ec-10.cell 22% covered by div#tv.ov>div.card
- covered: after 12 actions: "Empty Building spa" div#es>div#esin>button#ec-11.cell 67% covered by div#tv.ov>div.card
- covered: after 12 actions: "Empty Mine space 2" div#es>div#esin>button#ec-12.cell 67% covered by div#tv.ov>div.card
- covered: after 12 actions: "Empty Pasture spac" div#es>div#esin>button#ec-13.cell 44% covered by div#tv.ov>div.card
- overlap: 2048x1146: "Empty Barge sp" x "Empty Barge sp" 74x42px
- overlap: 2048x1146: "Empty Barge sp" x "Empty Building" 74x42px
- overlap: 2048x1146: "Empty Pasture " x "Empty Building" 74x42px
- overlap: 2048x1146: "Empty Pasture " x "Empty Pasture " 74x42px
- btnside: button order changes phase 0 -> phase 0: granary in stall/granary in stall/moot hall in stall/goats in stall/goats in stall/empty barge space/empty barge space/empty barge space/empty barge space/empt

### perch-and-plume (77)

- notes: play: "Quick game"; then: "Start the year"; no GXST lessons
- contrast: "Forest" 3.35:1 (<4.5, 12px) div.bk-body>div.bk-hab>span.hb
- contrast: "Grassland" 3.31:1 (<4.5, 12px) div.bk-body>div.bk-hab>span.hb
- contrast: "Meadow Oriole" 2.20:1 (<4.5, 16px) div.bk-body>div.bk-hd>span.bk-nm
- contrast: "4" 4.34:1 (<4.5, 18px) div.bk-hd>span.vpb>b
- covered: 1920x1080: "grub or seed die" div#mid>div#feeder>button.die 100% covered by div.bc>div.bk-pic>img.art
- covered: 2048x1146: "seed die" div#mid>div#feeder>button.die 100% covered by div.bk-body>div.bk-hab>span.hb
- covered: 1920x1080: "Saffron Coot, 2 po" div#tray>div.tcard>div.bc 100% covered by div#setup.ovl>div.keepgrid
- covered: after 12 actions: "Copper Hawk, 6 poi" div#tray>div.tcard>div.bc 100% covered by div#setup.ovl>div.keepgrid>div.bc
- overlap: 1920x1080: "grub or seed d" x "Meadow Oriole," 66x64px
- overlap: 1920x1080: "seed die" x "Meadow Oriole," 69x65px
- overlap: 2048x1146: "Saffron Coot, " x "Meadow Oriole," 21x21px
- overlap: 2048x1146: "Saffron Coot, " x "Tidal Warbler," 21x98px
- btnside: button order changes play -> play: seed die/seed die/grub die/grub or seed die/grub or seed die/bird deck/keep grub/keep seed/keep fish/keep berry/keep rodent/keep these vs grub die/grub or seed die/g

### onyx-atelier (48)

- notes: play: "Play: first game teaches"; no GXST lessons
- fill: 2560x1440: content fills 44% of the screen (min 55%)
- dead: title 1638x917: empty vertical band 28% of width at x=0px
- dead: title 2048x1146: empty vertical band 33% of width at x=0px
- dead: title 2048x1146: empty horizontal band 28% of height at y=828px
- contrast: "0" 3.39:1 (<4.5, 16px) div.cols>div.col>b.tn
- covered: after 12 actions: "Diamond" div#boardwrap>div#board>button.cell 100% covered by div.twin>div.thead>span.tno
- covered: after 12 actions: "empty" div#boardwrap>div#board>button.cell 100% covered by div.twin>div.thead>button.tb
- covered: after 12 actions: "Favours left in su" div#side>div#sfav>button.sbox 67% covered by div.twin>ul.tchk>li
- covered: after 12 actions: "RefillBag 0 · riva" div#side>div#sact>button#refillbtn.btn 67% covered by div.twin>div.tleg>button.tlab
- overlap: 2048x1146: "empty" x "Show the scree" 39x44px
- overlap: 2048x1146: "empty" x "Minimise the g" 44x44px
- overlap: 2048x1146: "empty" x "Close the guid" 21x44px
- overlap: 2560x1440: "Favours left i" x "Start" 62x44px
- btnside: button order changes ? -> ?: diamond/diamond/diamond/diamond/ony/ony/ony/ony/ruby/ruby/ruby/ruby/sapphire/sapphire/sapphire/emerald/emerald/emerald/gold/gold/gold/pearl/pearl/empty/empty/status/jewels
- btnside: button order changes ? -> ?: empty/empty/empty/ony/ony/ony/ony/ruby/ruby/ruby/ruby/sapphire/sapphire/sapphire/emerald/emerald/emerald/diamond/diamond/diamond/gold/gold/gold/pearl/pearl/status/jewels/g
- btnside: button order changes ? -> ?: empty/empty/empty/empty/ruby/ruby/ruby/ruby/sapphire/sapphire/sapphire/emerald/emerald/emerald/ony/ony/ony/diamond/diamond/diamond/gold/gold/gold/pearl/pearl/status/jewels
- btnside: button order changes ? -> ?: empty/empty/empty/empty/empty/sapphire/sapphire/sapphire/emerald/emerald/emerald/ony/ony/ony/ruby/ruby/ruby/diamond/diamond/diamond/gold/gold/gold/pearl/pearl/status/jewel

### twin-thrones (33)

- notes: play: "Quick game"
- fill: 2048x1146: content fills 26% of the screen (min 55%)
- fill: 1638x917: content fills 42% of the screen (min 55%)
- fill: 1920x1080: content fills 30% of the screen (min 55%)
- fill: 2560x1440: content fills 17% of the screen (min 55%)
- dead: 2048x1146: empty horizontal band 47% of height at y=478px
- dead: 1638x917: empty horizontal band 33% of height at y=484px
- dead: 1920x1080: empty horizontal band 44% of height at y=480px
- dead: 2560x1440: empty horizontal band 58% of height at y=480px
- contrast: "You" 3.31:1 (<4.5, 16px) header.gx-bar>span#pts0.ttchip>i.cd
- contrast: "Rival" 2.20:1 (<4.5, 16px) header.gx-bar>span#pts1.ttchip>i.cd
- contrast: "2" 2.71:1 (<3, 21px) header.gx-bar>span#pts1.ttchip>b
- contrast: "Lessons" 2.80:1 (<4.5, 16px) div.gx-app>header.gx-bar>button.gx-ibtn
- covered: after 6 actions: "Stone Depot1$3" div#bd>div#pyr>div#c18.card 33% covered by div#bd>div#s0.strip>div.tab
- covered: after 6 actions: "Hewing Camp+11" div#bd>div#pyr>div#c19.card 33% covered by div#bd>div#s0.strip>div.tab
- tut: lesson board: no pointer target at all (bubble points at nothing)

### thornbound (29)

- notes: play: "Quick gameagainst the co"; then: "Start the gameReedfolk v"
- contrast: title 1638x917: "Thornbound Throne" 2.03:1 (<3, 61px) div.ttl>div.ttl-in>h1.logo
- contrast: title 1638x917: "The king is dead. Four faction" 2.59:1 (<4.5, 18px) div.ttl>div.ttl-in>p.tag
- contrast: title 1638x917: "Win by holding the most Influe" 2.56:1 (<4.5, 18px) div.ttl>div.ttl-in>p.tag
- covered: 2560x1440: "The Thornbound Thr" svg>g>g 67% covered by div#tbgoal>div.gc>h2.win
- covered: 1920x1080: "Market Cross" svg>g>g 33% covered by div.gc>ul>li
- covered: 1638x917: "The Thornbound Thr" svg>g>g 100% covered by div#tbgoal>div.gc
- covered: 1638x917: "Market Cross" svg>g>g 67% covered by ul>li>b
- overlap: 2048x1146: "Market Cross" x "Got it" 74x52px
- overlap: 2048x1146: "Wishing Well" x "Got it" 74x52px
- overlap: 1638x917: "Market Cross" x "Got it" 106x35px
- overlap: 1638x917: "Wishing Well" x "Got it" 106x35px
- flow: stuck after 1 actions (no legal move for ~12 s)
- tut: lesson bid hint 2: target fn outside the viewport
- tut: lesson steal hint 2: target fn outside the viewport
- tut: lesson supporters: no pointer target at all (bubble points at nothing)
- tut: lesson herald: no pointer target at all (bubble points at nothing)

### hollowbough (20)

- notes: play: "Play"
- distort: 2048x1146: bg bench.webp aspect off 28% (803x341 vs 1200x367) div.pv-stage>section.pv-panel>div.pv-mead
- distort: 1638x917: bg bench.webp aspect off 17% (638x236 vs 1200x367) div.pv-stage>section.pv-panel>div.pv-mead
- distort: 1920x1080: bg bench.webp aspect off 26% (751x311 vs 1200x367) div.pv-stage>section.pv-panel>div.pv-mead
- distort: 2560x1440: bg bench.webp aspect off 35% (1009x477 vs 1200x367) div.pv-stage>section.pv-panel>div.pv-mead
- contrast: title 1638x917: "Free and direct: your browsers" 1.05:1 (<4.5, 16px) details#onl.online>div#netblock>p.sm
- contrast: title 1638x917: "Host" 2.32:1 (<4.5, 16px) div#netblock>div.nrow>button.btn
- contrast: title 1638x917: "Join" 3.48:1 (<4.5, 16px) div#netblock>div.nrow>button.btn
- covered: after 12 actions: "Meadow card: Mossg" section.pv-panel>div.pv-mead>button.mc 67% covered by div.ph-body>div.hb-goal>img.hb-goal-art
- covered: after 12 actions: "Meadow card: Kindl" section.pv-panel>div.pv-mead>button.mc 67% covered by div.ph-body>div.hb-goal>h2.hb-goal-t
- covered: 2560x1440: "Meadow card: Kindl" section.pv-panel>div.pv-mead>button.mc 33% covered by div#pc.pcard>div.ph-body>div.hb-goal
- covered: 2560x1440: "Meadow card: Hoard" section.pv-panel>div.pv-mead>button.mc 22% covered by div.hb-goal>ul.goal>li
- overlap: 2048x1146: "Meadow card: K" x "Start" 177x48px
- overlap: 2048x1146: "Meadow card: H" x "Start" 117x48px
- overlap: 1638x917: "Meadow card: K" x "Start" 150x48px
- overlap: 1638x917: "Meadow card: H" x "Start" 123x48px
- tut: lesson shared hint 2: card covers target [data-t="w:basic:0"]

### sunglaze (20)

- notes: play: "Begin ▶"
- fill: 2048x1146: content fills 28% of the screen (min 55%)
- fill: 1638x917: content fills 31% of the screen (min 55%)
- fill: 1920x1080: content fills 29% of the screen (min 55%)
- fill: 2560x1440: content fills 23% of the screen (min 55%)
- dead: title 1638x917: empty vertical band 30% of width at x=0px
- dead: title 2048x1146: empty vertical band 34% of width at x=0px
- contrast: title 1638x917: "Begin ▶" 2.95:1 (<4.5, 18px) div.mbox>div.acts>button.btn
- btnside: "black" changes screen side (left and right) between phases
- btnside: "blue" changes screen side (left and right) between phases
- btnside: "red" changes screen side (left and right) between phases
- btnside: "yellow" changes screen side (left and right) between phases
- tut: lesson take hint 2: target fn not visible
- tut: lesson racks hint 2: target fn not visible
- tut: lesson blocked hint 2: target fn not visible
- tut: lesson sun hint 2: target fn not visible

### final-approach (18)

- notes: play: "PlayLearn to fly, then f"; then: "campaign node Chapter 1: Keep it level"; then: "PlayLearn to fly, then f"; then: "campaign node Chapter 1: Keep it level"; then: "PlayLearn to fly, then f"; no GXST lessons
- contrast: "Hours in the Logbook" 4.47:1 (<4.5, 16px) div.gxc-path>button.gxc-node>span.gxc-lab
- contrast: "Fog and Holding Patterns" 4.44:1 (<4.5, 16px) div.gxc-path>button.gxc-node>span.gxc-lab
- contrast: "Down Into the Bowl" 4.34:1 (<4.5, 16px) div.gxc-path>button.gxc-node>span.gxc-lab
- covered: 2048x1146: "New here? Learn in" div.ttl-in>div.tbtns>button.ttut 100% covered by div.gxc-map>div.gxc-path>div.gxc-act
- covered: 2560x1440: "PlayLearn to fly, " div.ttl-in>div.tbtns>button.tbtn 100% covered by div.gxc-screen>div.gxc-map>div.gxc-path
- covered: 2560x1440: "Computer" div.tbtns>div.qrow>button.qseg 100% covered by div.gxc-screen>div.gxc-map>div.gxc-path
- covered: 2560x1440: "New here? Learn in" div.ttl-in>div.tbtns>button.ttut 100% covered by div.gxc-screen>div.gxc-map>div.gxc-path
- overlap: 2048x1146: "PlayLearn to f" x "Chapter 11: Fo" 68x19px
- overlap: 1638x917: "New here? Lear" x "Chapter 7: Lig" 68x50px
- overlap: 1920x1080: "New here? Lear" x "Chapter 9: The" 68x41px
- overlap: 1920x1080: "Computer" x "Chapter 11: Fo" 30x48px
- flow: Play did not reach a board with legal moves (GXDEV_ACT legal empty) after 5 taps

### emberclimb (17)

- notes: play: "Quick game"; then: "Start climb"
- fill: 2048x1146: content fills 12% of the screen (min 55%)
- fill: 1638x917: content fills 18% of the screen (min 55%)
- fill: 1920x1080: content fills 14% of the screen (min 55%)
- fill: 2560x1440: content fills 7% of the screen (min 55%)
- dead: title 1638x917: empty vertical band 36% of width at x=0px
- dead: title 1638x917: empty horizontal band 56% of height at y=127px
- dead: title 2048x1146: empty vertical band 39% of width at x=1248px
- dead: title 2048x1146: empty horizontal band 64% of height at y=127px
- contrast: title 1638x917: "Short, one tap at a time, no r" 4.11:1 (<4.5, 20px) div.tmain>button.btn>span
- covered: 2560x1440: "The First Ember" div#app>div.reward>div.art 100% covered by div.ec-goal>div.ec-goalc>p.lead
- btnside: "monster" changes screen side (left and right) between phases
- btnside: "treasure" changes screen side (left and right) between phases
- btnside: "rest" changes screen side (left and right) between phases
- btnside: "event" changes screen side (left and right) between phases

### tidewake (13)

- notes: play: "Quick game: you vs 2 com"
- contrast: title 1638x917: "A sea race with leviathans. 1 " 2.98:1 (<4.5, 18px) div#start>div.stin>p.tag
- contrast: title 1638x917: "Last junk afloat wins the lant" 2.69:1 (<3, 22px) div.stin>div.stgoal>b
- contrast: title 1638x917: "Lay a tile, sail its line." 2.92:1 (<4.5, 16px) div.stgoal>ul>li
- contrast: title 1638x917: "Edge or leviathan sinks you." 2.52:1 (<4.5, 16px) div.stgoal>ul>li
- covered: 2048x1146: "Start here: 5U / 5" main#board.gx-board>div#ov>div.opip 100% covered by div.gxh-bub
- covered: 1920x1080: "Start here: 6L / 6" main#board.gx-board>div#ov>div.opip 100% covered by div.gxh-bub
- covered: 1920x1080: "Start here: 7U / 7" main#board.gx-board>div#ov>div.opip 67% covered by div.gxh-bub>div.gxh-row2>button.gxh-ok
- overlap: 1920x1080: "Start here: 7U" x "Got it" 16x39px
- flow: action 5: move rejected
- tut: lesson game: no pointer target at all (bubble points at nothing)

### meadowfold (12)

- notes: play: "Play now"
- contrast: title 1638x917: "Solo" 3.77:1 (<4.5, 16px) div.setup>div.seg>button
- contrast: title 1638x917: "Pass & play" 3.77:1 (<4.5, 16px) div.setup>div.seg>button
- contrast: title 1638x917: "Computer" 4.10:1 (<4.5, 16px) details.opts>div.setup>label
- contrast: title 1638x917: "Normal" 4.06:1 (<4.5, 16px) div.setup>div.seg>button
- btnside: button order changes [object Object] -> [object Object]: quay crab/pine fo/brook beaver/furrow mole/hedge hedgehog/my cards//scoring/totals/end turn vs pine fo/brook beaver/furrow mole/hedge hedgehog/
- btnside: button order changes [object Object] -> [object Object]: brook beaver/furrow mole/hedge hedgehog/canopy toucan/hay pig/my cards//scoring/quay crab/totals/end turn vs furrow mole/hedge hedgehog/canopy 
- tut: lesson stack hint 2: target #map .hx.glow not visible
- tut: lesson tree hint 2: target #map .hx.glow not visible
- tut: lesson fields hint 2: target #map .hx.glow not visible
- tut: lesson river hint 2: target #map .hx.glow not visible

### sands-of-qamar (12)

- notes: play: "▶ Start the journey"
- fill: 2048x1146: content fills 17% of the screen (min 55%)
- fill: 1638x917: content fills 27% of the screen (min 55%)
- fill: 1920x1080: content fills 21% of the screen (min 55%)
- fill: 2560x1440: content fills 11% of the screen (min 55%)
- dead: title 1638x917: empty horizontal band 28% of height at y=51px
- dead: title 2048x1146: empty horizontal band 31% of height at y=64px
- dead: 2048x1146: empty vertical band 36% of width at x=0px
- dead: 1638x917: empty vertical band 33% of width at x=0px
- contrast: "The Outer Dunes" 2.22:1 (<4.5, 14px) div.gxse-card>div.gxse-ban>small
- flow: stuck after 1 actions (no legal move for ~12 s)

### deep-signal (10)

- notes: play: "Quick game"; then: "Start dive"; no GXST lessons
- contrast: title 1638x917: "DEEP SIGNAL" 2.45:1 (<3, 48px) div#title.scr>h1.logo
- contrast: title 1638x917: "A crew of divers, one deck of " 1.32:1 (<4.5, 19px) div#title.scr>p.tag
- contrast: title 1638x917: "New here? Learn in 5 minutes" 2.10:1 (<4.5, 16px) span#tutSlot>button.btn>b
- contrast: title 1638x917: "Quick game" 2.07:1 (<4.5, 18px) div#title.scr>div.trow>button#quickB.btn
- flow: stuck after 2 actions (no legal move for ~12 s)

### rampart-and-vine (10)

- notes: play: "Play vs computer"; then: "Play now"
- fill: 2048x1146: content fills 16% of the screen (min 55%)
- fill: 1638x917: content fills 19% of the screen (min 55%)
- fill: 1920x1080: content fills 17% of the screen (min 55%)
- fill: 2560x1440: content fills 12% of the screen (min 55%)
- dead: 2048x1146: empty horizontal band 28% of height at y=669px
- dead: 2560x1440: empty horizontal band 31% of height at y=840px
- contrast: "left" 3.32:1 (<4.5, 16px) span.sl2>span.fl>small
- contrast: "Cobalt" 1.76:1 (<4.5, 16px) div.seat>span.sl1>span.nm
- contrast: axe: .lt > b Element has insufficient color contrast of 2.17 (foreground color: #fbefd7, background color: #b7a36e, font size: 12.0pt
- btnside: "place tile here" changes screen side (left and right) between phases

### gloamwar (9)

- notes: play: "Start"; then: "Start"; then: "Start"; then: "Start"; then: "Start"
- fill: 2048x1146: content fills 13% of the screen (min 55%)
- fill: 1638x917: content fills 18% of the screen (min 55%)
- fill: 1920x1080: content fills 13% of the screen (min 55%)
- fill: 2560x1440: content fills 9% of the screen (min 55%)
- dead: 2048x1146: empty vertical band 27% of width at x=1408px
- dead: 2560x1440: empty vertical band 31% of width at x=1640px
- covered: 2560x1440: "Rules" div#title.scr>div.tcorner>button#howB.rb 33% covered by div.gwst>div.gwst-top
- covered: 2560x1440: "Settings" div#title.scr>div.tcorner>button#tMenuB.rb 33% covered by div.gwst>div.gwst-top
- flow: Play did not reach a board with legal moves (GXDEV_ACT legal empty) after 5 taps

### short-fuse (9)

- notes: play: "Play"
- fill: 2048x1146: content fills 16% of the screen (min 55%)
- fill: 1638x917: content fills 21% of the screen (min 55%)
- fill: 1920x1080: content fills 16% of the screen (min 55%)
- fill: 2560x1440: content fills 11% of the screen (min 55%)
- dead: title 1638x917: empty horizontal band 31% of height at y=637px
- dead: title 2048x1146: empty horizontal band 44% of height at y=637px
- dead: 2560x1440: empty horizontal band 28% of height at y=120px
- contrast: "Go" 3.60:1 (<4.5, 20px) div#cover>div.card2>button.big
- flow: stuck after 1 actions (no legal move for ~12 s)

### wickdeep (9)

- notes: then: "Next"; then: "Next"; then: "Begin"; then: "Start"
- contrast: "Go" 2.89:1 (<4.5, 18px) div#tray.hand3>div.planrow>button#readybtn.btn
- contrast: "1" 3.48:1 (<4.5, 16px) button.cd>div.art>span.gem
- contrast: "+1 XP" 3.51:1 (<4.5, 16px) div.half>div.tgs>span.tg
- contrast: "lost after use" 4.05:1 (<4.5, 14px) div.half>div.tgs>span.tg
- flow: title: no primary Play button found
- tut: lesson halves hint 2: target #tray .half.can not visible
- tut: lesson door hint 2: target #tray .half.can not visible
- tut: lesson coin hint 2: target #tray .half.can not visible

### doorkick-dungeon (8)

- notes: play: "Quick game ▾"; then: "Quick game ▴"; then: "Quick game ▾"; then: "Quick game ▴"; then: "Quick game ▾"
- fill: 2048x1146: content fills 22% of the screen (min 55%)
- fill: 1638x917: content fills 32% of the screen (min 55%)
- fill: 1920x1080: content fills 24% of the screen (min 55%)
- fill: 2560x1440: content fills 13% of the screen (min 55%)
- dead: title 1638x917: empty horizontal band 36% of height at y=586px
- dead: title 2048x1146: empty horizontal band 39% of height at y=700px
- flow: Play did not reach a board with legal moves (GXDEV_ACT legal empty) after 5 taps
- tut: lesson game: no pointer target at all (bubble points at nothing)

### nebula-aces (8)

- notes: play: "Play"
- fill: 2048x1146: content fills 33% of the screen (min 55%)
- fill: 1638x917: content fills 35% of the screen (min 55%)
- fill: 1920x1080: content fills 34% of the screen (min 55%)
- fill: 2560x1440: content fills 36% of the screen (min 55%)
- distort: 2560x1440: bg ui-panel.webp aspect off 16% (350x302 vs 512x512) div#stage.stage>div#bf>div#bfban.go
- contrast: "Start ▶" 3.14:1 (<4.5, 20px) div#bfbar>div#bfbtns>button.btn
- contrast: axe: button[data-bf="brief"] Element has insufficient color contrast of 4.23 between the foreground and shadow color (foreground color: #fff8ec, text
- flow: stuck after 5 actions (no legal move for ~12 s)

### stitchwise (8)

- notes: play: "Quick gameAgainst the co"; no GXST lessons
- fill: 2048x1146: content fills 36% of the screen (min 55%)
- fill: 1638x917: content fills 45% of the screen (min 55%)
- fill: 1920x1080: content fills 41% of the screen (min 55%)
- fill: 2560x1440: content fills 30% of the screen (min 55%)
- contrast: title 1638x917: "A real game in 5 minutes; Aunt" 4.47:1 (<4.5, 16px) div.menu>button.btn>small
- contrast: title 1638x917: axe .go > small Element has insufficient color contrast of 4.46 (foreground color: #d2e2e0, background color: #1d6f66, font size: 12.0pt
- contrast: "Gentle and a little careless: " 4.47:1 (<4.5, 16px) div.menu>button.btn>small
- flow: Play did not reach a board with legal moves (GXDEV_ACT legal empty) after 1 taps

### via-tessera (8)

- notes: play: "Play vs computer"
- dead: title 1638x917: empty vertical band 36% of width at x=1049px
- dead: title 2048x1146: empty vertical band 39% of width at x=1248px
- dead: title 2048x1146: empty horizontal band 28% of height at y=0px
- covered: after 12 actions: "Envoy: Copy the ri" section#dock.dock>div#hand>button.cd 100% covered by div#sheet.sheet>div.trow
- covered: after 12 actions: "Played cards" section#dock.dock>div#hand>button#pileb.pile 100% covered by div#sheet.sheet>div.trow
- covered: after 12 actions: "Your storehouse" section#dock.dock>div#store>button#storeb.storebtn 100% covered by div#sheet.sheet>div.tsum>span.grow
- tut: lesson build hint 2: target .city.glow not visible
- tut: lesson produce hint 2: target .prov.glow not visible

### eternal-decks (7)

- notes: no title screen: opens on the board; no GXST lessons
- fill: 2048x1146: content fills 16% of the screen (min 55%)
- fill: 1638x917: content fills 17% of the screen (min 55%)
- fill: 1920x1080: content fills 16% of the screen (min 55%)
- fill: 2560x1440: content fills 15% of the screen (min 55%)
- covered: 1920x1080: "4" div#tb.land>div#bd>div.card 67% covered by div.gxh-bd>div>div.gxh-tt
- btnside: "got it" changes screen side (left and right) between phases
- flow: stuck after 10 actions (no legal move for ~12 s)

### lantern-dive (6)

- fill: 2048x1146: content fills 16% of the screen (min 55%)
- fill: 1638x917: content fills 16% of the screen (min 55%)
- fill: 1920x1080: content fills 16% of the screen (min 55%)
- fill: 2560x1440: content fills 15% of the screen (min 55%)
- flow: title: no primary Play button found
- flow: Play did not reach a board with legal moves (GXDEV_ACT legal empty) after 0 taps

### vinegrave (6)

- notes: play: "Play"
- covered: after 12 actions: "Hidden ruin. Trave" div.ter>div.tiles>button.site 100% covered by div#goal.ov>div.tbox>h2.gl
- covered: 1638x917: "Old Wreck. Travel " div.ter>div.tiles>button.site 22% covered by div#goal.ov>div.tbox>button.tbtn
- covered: 2560x1440: "Hidden ruin. Trave" div.ter>div.tiles>button.site 100% covered by div#goal.ov>div.tbox
- overlap: 1638x917: "Old Wreck. Tra" x "Start the expe" 74x48px
- overlap: 1638x917: "Pearl Cove. Tr" x "Start the expe" 200x48px
- overlap: 1638x917: "Logging Road. " x "Start the expe" 128x48px

### wildhaven (5)

- notes: play: "Journey45 scenarios, one"; then: "campaign node Lesson 1: Your First Zoo"; then: "Play"; then: "Play lesson 1"; no GXST lessons
- dead: title 1638x917: empty vertical band 31% of width at x=0px
- dead: title 1638x917: empty horizontal band 36% of height at y=127px
- dead: title 2048x1146: empty vertical band 34% of width at x=0px
- dead: title 2048x1146: empty horizontal band 47% of height at y=127px
- contrast: "0" 4.50:1 (<4.5, 16px) div.wht-strack>div.wht-stcells>b.wht-stmk

### shipwreck-isle (4)

- notes: play: "Play ▶"; then: "Play ▶"; then: "Play ▶"; then: "Play ▶"; then: "Play ▶"; no GXST lessons
- covered: 2560x1440: "Stranded Friend" div.qrow>div.seg>button.sg 100% covered by div.gxt-end>div.gxt-endc>div.gxt-et
- covered: 2560x1440: "Hard" div.qrow>div.seg>button.sg 67% covered by div.gxt-end>div.gxt-endc
- overlap: 2560x1440: "Hard" x "Learn in 5 min" 33x22px
- flow: Play did not reach a board with legal moves (GXDEV_ACT legal empty) after 5 taps

### wildmark (4)

- notes: play: "Playagainst 1 computer r"
- contrast: "You" 2.74:1 (<4.5, 16px) main#board.gx-board>div#seats>button.seat
- contrast: "10" 2.74:1 (<4.5, 18px) div#seats>button.seat>b
- btnside: button order changes pick -> pick: you/bram/fo token/bear token/hawk token/what should i do?/start vs you/bram/hawk token/fo token/bear token/what should i do?/start
- btnside: button order changes pick -> pick: you/bram/fo token/bear token/what should i do?/start vs you/bram/bear token/fo token/what should i do?/start

### crown-city-smash (3)

- notes: play: "▶ Play now (recommended)"
- contrast: "▶ Let's smash" 2.95:1 (<4.5, 16px) div.intro>div.acts>button.btn
- btnside: "claw" changes screen side (left and right) between phases
- tut: lesson game: no pointer target at all (bubble points at nothing)

### kaiten-kitchen (3)

- notes: play: "Quick gameagainst the co"; then: "Start the mealYou agains"; no GXST lessons
- contrast: axe: .ri:nth-child(2) > .lt Element has insufficient color contrast of 2.3 (foreground color: #a1412e, background color: #3a231d, font size: 12.0pt 
- contrast: axe: .ri:nth-child(3) > .lt Element has insufficient color contrast of 2.3 (foreground color: #a1412e, background color: #3a231d, font size: 12.0pt 
- flow: stuck after 10 actions (no legal move for ~12 s)

### redline-rally (3)

- notes: play: "Play ▶"
- dead: title 1638x917: empty vertical band 36% of width at x=0px
- dead: title 2048x1146: empty vertical band 39% of width at x=0px
- flow: stuck after 1 actions (no legal move for ~12 s)

### cauldron-fair (2)

- notes: play: "Playagainst the computer"
- flow: stuck after 8 actions (no legal move for ~12 s)
- tut: lesson boom hint 2: card covers target fn
