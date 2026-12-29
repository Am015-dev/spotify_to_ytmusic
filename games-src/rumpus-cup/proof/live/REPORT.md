# Rumpus Cup, 29 Dec: fighters finished, start rebuilt. NOT PASSED (one judge, once, as ordered: 3 / 3 / 2 / 3, each needs 7)
**PAGE LEFT, not renewed: guard.py is red for a file of another game (`overdrive-film/last-live/index.html`, 3.4 MB).** The finished page with all figures lies ready on a branch `saved/rumpus-cup-...` (one commit, only `games/test/rumpus-lamp/`): merge it when guard is green. Online is only the first step of 02:10 UTC (new start, old figures); it was pushed before guard was run, guard was already red then.

1. **Faults the judge named and that are still there:** beside the real game ours was picked as the home made one at once. Two green geese differ by scarf and disc only. Captain and Pig merge at the right edge (phone). The rival's bench is small at the top. The water is painted cloth, nothing on it is wet. "Shares a place" is not explained before stage 3. Three numbers (trophies, my fans, this trophy) blur. While choosing, the panels hide the world. The judge asks "only watching?": the match has no touch in it, as in the book.
2. **Start:** the first window says "It fights by itself" and "you pick who joins your team and who leaves" (read by second 16 at 3.8 words a second, a calculation, no person was timed; first pick at about second 40 if every word is read). Each card without an effect says "Alone it knocks off 5 of their 6"; the line names whom. After every match one line names the pick, found by playing the same shuffle again without it, or with the card left lying: "Your pick Dumpling won it: in a replay without it, you lose." In 273 matches with random picks: 86 had a question to me (then the old line stays), 186 replays gave the real winner, 1 did not (no line is shown). In 89 of the 187 told matches no single pick decided, and the line says so.
3. **Fighters:** 30 figures from our own path tracer (before: 11), all of piles A and the start cards, new light, attacker leans in, holder leans back; signs no longer cover each other, a long figure stops at the other body, somersault onto the bench, speckle gone. 56 figures of piles B and C are still old stills: from round 3 on, two kinds of clay stand side by side. The pictures of the finished page grew to 8.6 MB, loaded per match.
4. **Rules, numbers, computer players:** untouched (engine.js, ai.js, teams.js not edited). The shuffles of stages 1 and 3 were prepared before and still are; now stage 1 takes one in which my pick decides, stage 3 one in which a kept name loses. rules-test 138 ok, referee 60 cups 0 differences, tale-test 0 failed, first-test phone and laptop, play-test, practise-test, journey-test: no faults (the last three before the final words and the somersault).
5. **Not done:** the judge saw the page before the last four repairs (somersault, replay sentence, "beat it alone", "Your first rival"); nobody judged them. No strip of movement was judged. The taxi and space example is not in this container; the comparison was one real handmade-look game. `?pass=N` was not made again for the new light.

## PICTURES
1-start.jpg | first rival | upper half is an empty dark table; four numbers in the bottom row nobody has explained yet
2-pick.jpg | first choice | three of five offers are the same Cod; rows of paper hide the raft
3-attack.jpg | attack, two geese | both green, only scarf and disc tell the side; sign poles float over the heads
4-hit.jpg | the blow | the crumbs lie on the victim's scarf and not at the point of contact
5-crowd-laptop.jpg | most crowded, laptop | Goose is hidden behind Captain on my bench; the somersault passes in front of the lamp
6-round2.jpg | round 2, both benches filling | Pool Pig on my bench hides the next one; the rival's bench touches the bar
7-lost.jpg | lost, stage 3 | the board behind the window repeats the result and shows through its lower edge
8-won.jpg | won, stage 1 | "ran out of cards" while the rival's bench says "full": a newcomer asks which of the two ended it

## Rules
rule | yes / no / does not apply | proof
1 | yes | karpathy-guidelines, ponytail, i-have-adhd, fun-game-design read first
2 | yes | start.jpg: the first 30 seconds, same screens, same phone
3 | no | the four laws were not measured again: the tool reads the published page
4 | yes | replay check tools/why-check.js; overlap of signs and bodies measured in play before and after (geese 92 to 71 px)
5 | yes | the pick line is a real replay, no made up praise; no rule changed
6 | yes | 402x874 and 1366x768, touch, runs under a minute
7 | yes | speckle: the strong filter wiped out the lamp's shade, so more light samples instead
8 | yes | faults first, "NOT PASSED" in the title
9 | no | the owner's example is not in this container; own path tracer film/studio as in 18-code-only
10 | no | light and pose before surfaces, but the example's picture was not beside ours
11 | no | passes judged on the finished picture only, not switched one by one
12 | yes | every surface has dents and two colours; the lamp has shade and stand (5-crowd-laptop.jpg)
13 | yes | one real game looked at outside the repo, nothing of it used
14 | no | no strip of 8 pictures judged
15 | yes | first-test: every button answers, 88 taps, no faults

## Twelve passes (the judge's words)
pass | seen / not seen | where
1 film curve and light | seen | warm lamp against blue night
2 noise | not seen | weak: blotches, no fine grain
3 bumps | seen | dents in bodies, rope
4 rough and shiny | not seen | weak: one clay sheen, only the eyes shine
5 dark corners | seen | gaps of the raft
6 soft shadow | not seen | weak: faint under the feet
7 light through thin things | not seen | weak: moth wings pale
8 mirror | not seen | missing: the water mirrors nothing
9 water light | not seen | weak: no lamp on the water
10 rim light | not seen | weak: green figures sink into green hills
11 fog in layers | not seen | weak: soft backdrop, no layers
12 glow | seen | large lamp and string of bulbs
