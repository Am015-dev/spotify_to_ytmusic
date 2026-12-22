READY
First game, changed 22 Dec evening (2.3): the whole camp (shelter, roof, palisade, weapon, fire, signal pile, workshop, hunt, tidy, rest, cards, our things) is there and usable from day 1; before, most of it "opened tomorrow". First line = the aim; goal, fire and pile are ringed in gold; places explained later are a little quieter; days 1 to 3 only give tips; the hint may use everything.
That first game to its end: three times on the laptop (2048x1146), three times on the phone (402x724), by clicks and taps; one of each on the final version. The plans came from the game's own hint; pictures looked at in samples.
Played by taps: the first game to its end on the phone (402x724, won on day 10); Play, the book's game, to its end on the laptop (2048x1085, lost on day 8, the loss was fair and explained); story chapter 1 won at both sizes.
Those two full games were on the build before the fixes. After them: chapter 1 to its end on the laptop, day 1 at both sizes, all six islands started, all windows and buttons opened (online play not tried, it needs two people).
Fixed, planning: pawns no longer hide the odds or slip under the next place; the Camp tab lights up when a pawn can go there; the night forecast says "or more" when dice can make it worse, and warns when a second cloud would spoil the food; "someone rests" now names who.
Fixed, scenarios: "Which island" shows a picture, the days and where to start, the settings stand under Play, a chapter says "day 1 of 3" and shows its progress, story and rules speak of days, places and life like the table.
Fixed, rest: the laptop title fills the screen, the table behind the start card can not be reached by mistake, Moonshine no longer offers to stop rain when there is none.
Left: chapters 2 to 10 and islands 2 to 6 not played to an end. Islands 2 to 6 are very hard: the computer partner wins 0 to 1 % there. Long forecast lines are cut at 1366x768, a tap shows them in full.
Rival: none, all play together. By the book: careless play 2 %, always the hint 2 to 3 % (rules-notes.md, not measured again; only one pointless Moonshine choice was removed since).
Test changed with the new rule: the scenario si-first asserted "exactly three jobs"; it now asserts the whole camp, the lit aim and at least three kinds of jobs.
prepush-gate.sh: "GATE PASS shipwreck-isle" (gate-wide 39 before, 0 now; its robot: 40 games, none stuck, no rule broken, planned play beat random play in 18 of 20 pairs, 2 ties).
build-all without --deploy: PASS 1/1. With --quick: 7 of 10, the three red ones are the missing pictures of the picture check (title, menu, board).
Rules tests 28 of 28, logic 328 of 328, story 32 of 32, cards 2520 runs without a fault.
Scenario run (build-all --quick) after the change: 7 of 10; red are only the three missing pictures, as before.
