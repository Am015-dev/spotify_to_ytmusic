# Rumpus Cup, 29 Dec: the judges' eight faults. NOT PASSED: 5 ticked, 3 open (OPEN.md)
**Page renewed:** `games/test/rumpus-lamp/`. Eight fresh judges, each shown pictures without the list. Marks (do / apart / world / play on): 5 4 2 4, 6 5 4 4, 5 5 2 4, 5 5 5 4, 5 5 4 3, 5 5 4 3, 5 4 2 3, 5 5 2 4. None reaches 7, and "play on" did not rise.

fault | ticked / open | proof
1 two geese by scarf only | ticked | rival's whole body is lilac with a dark scarf (`film/studio/tint.py`); no judge named it again, judges 1 to 7 told the sides by colour. A paler tint was tried for judge 8: two Cods were too alike again, so the page is back at the tint of judges 4 to 7. Price: judges 6 and 7 find the rival's figures too much alike
2 captain and pig merge at the edge | ticked | small helpers stand in front at the outer edge; share that covers the fighter: middle 0.11 to 0.00, worst 0.49 to 0.26 (`tools/lamp-check.js`, 12 matches). Pigs with Captain named by judges 1 and 3 to 5 (as "pigs merge"), judge 6 "into each other"; judge 8, after the last step, names only the foot of Triangle
3 rival's bench too small | ticked | figures about 1.7 times as high by calculation (0.56 to 0.86 of full size, and nearer), 79 points in the middle; never dimmed. Judge 6: "clear enough in size". The icons in the bar are still called tiny
4 water is painted cloth | ticked | new render: dark bed, strong mirror, waves, wet edge; it moves; splash of drops. Judges 2 to 6: "water"
5 "shares a place" explained | ticked | words gone from rounds 1 and 2, "you have one: no new seat" stands over the card. Judge 8: "a bench place for one name; an owned name takes no new seat". Still open: what a full bench does during a match
6 three numbers blur | open | total of fans and count of trophies are off the match; one number left, "hidden trophy: 2 or 3 fans". Judge 7: strength 3 beside x3; judge 8: strength beside fight total, "cards left" beside "seats free"
7 panels hide the world | open | the five stand on the raft, words only for the one touched. With a card touched, names of my shelf are hidden. Round 1 called bearable by judges 2 to 8, round 4 "too much" by all who saw it
8 "only watching?" | open | my pick's first knock and first hold are slow (half speed), near and in large letters; speed button shows three steps. Every judge still names it first: the match has no decision, as in the book

1. **Not judged:** the final mix (landing in open water and helpers in front as judge 8 saw them, tint as judges 4 to 7 saw it) was not judged as one. No strip against real recorded movement. No real game beside ours, so the look marks are without a reference.
2. **Rules, numbers, computer players:** engine.js, ai.js, teams.js untouched. Changed words also reach the normal game at its next build ("seat" instead of "place", "Without it you would have lost"), and so do two card texts.
3. **Tests on this page:** rules-test 138 ok; tale-test 0 failed in 1039 matches; first-test phone and laptop, play-test, journey-test no faults on the final code; the first four before the tint went back (pictures only), journey-test, rules-test and the page without the lamp look after it. `RC_LOOK=lamp` is new in four tests. look.js no longer counts hidden text as spilled.
4. **Stopped after 70 of 90 minutes:** the first open line needs the owner's word; the others were tried twice, next ways in OPEN.md.

## PICTURES
1-start.jpg | start of round 1 | upper half is empty, my team small above a dark strip
2-pick.jpg | first choice | names lie on a black strip, like a label under stickers
3-same-figure.jpg | same figure on both sides | helper at the right edge is tiny beside its fighter
4-blow.jpg | my pick's blow, eight steps | path from the water to the shelf is hard to follow; the raft does not dip
5-crowd.jpg | most crowded | Mole is one lump; first rival on the shelf is half behind the bar
6-won.jpg | won | dark empty band between raft and window
7-round4.jpg | round 4, eighth name | effect, bench line, rival line, twelve names: too much; sum "8, throw out 2" must be worked out
8-laptop.jpg | crowded, laptop | the sign behind Triangle is empty during a fight; my bench touches the left edge

## Rules
rule | yes / no / does not apply | proof
1 | yes | karpathy-guidelines, ponytail, i-have-adhd, fun-game-design read first
2 | yes | faults repaired in the order of the list, same phone 402x874
3 | no | the four laws were not measured again; every judge says the match has no decision
4 | yes | cover, edge and bench height measured before and after with tools/lamp-check.js
5 | yes | no rule changed; the pick's moment is what the match really does
6 | yes | 402x874 and 1366x768, touch, each run about a minute
7 | yes | water: smeared clay, then resin, then strong mirror; splash: clay, then drops
8 | yes | "NOT PASSED" in the title, open lines first in OPEN.md
9 | no | the owner's example is not in this container
10 | no | the example's picture was not beside ours
11 | no | passes judged on the finished picture only, not switched one by one
12 | yes | table rendered again with 64 light samples: grain of wood and rope visible
13 | does not apply | no reference of a real game used
14 | no | strip of 8 pictures judged six times: weight "partly"
15 | yes | first-test: 88 taps, every button answers

## Twelve passes (judge 6's words)
pass | seen / not seen | where
1 film curve and light | seen | laptop; weak on the phone
2 noise | seen | trophy, logs
3 bumps | seen | clay dents
4 rough and shiny | not seen | weak: all clay alike, only the water differs
5 dark corners | seen | too strong in a fight
6 soft shadow | not seen | weak: under the fighters only
7 light through thin things | not seen | missing: moth wings opaque
8 mirror | not seen | weak: no figure mirrored in the water
9 water light | not seen | weak: none cast on raft or figures
10 rim light | not seen | weak: my fighter hardly
11 fog in layers | not seen | weak: background only blurred
12 glow | seen | bulbs and lamp
