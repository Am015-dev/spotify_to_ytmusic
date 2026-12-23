# Stitchwise: laws 1 to 3 (23 Dec)

| | before | after | limit |
|---|---|---|---|
| One move only | 27.5 % | **0 %** of 3090 decisions | 25 |
| Random Normal / Easy | 1.5 / 4.5 % | 1.5 / 7 % | 10 / 20 |
| Always the hint | 56 % | 59.5 %; a second run of 200 games: 53.5 %; together 56.5 % | 60 |
| Laptop: far jumps / median | 0 / 289 px | not measured again, nothing was moved | 0 / 350 |
| Phone: far jumps / median | 0 / 171 px | not measured again, nothing was moved | 0 / 181 |
| Stranger | 10 of 10 | not asked again | 10 |

**One cause:** when I can afford no patch, or none fits, Advance is the only move, and I had to press it every time.

**What changed**
- The game makes that move by itself after 3 seconds. A tap is faster. The line says why: "Need 1 more button: tap Advance, or wait".
- It waits while a window or the rules are open. Not for two players at one device, nor in the first lesson; a tool from the bag that could be used counts as a choice.
- Fabric look, choice of looks, rules, rival and hint are unchanged.

**What the tool counts differently:** this forced step is no longer counted as a decision, because the game makes it. That is the whole difference between 27.5 % and 0 %.

**Checks:** a whole game by taps at both sizes, one stop of the journey, HUD at two sizes, rules 95 of 95, extras 76219 checks: pass. Scenarios 102 of 104.

**Still red:** scenario `sw-paper` on the phone (two name tags overlap on the time track) and `sw-zoom` at 1920 px (open track window over a button): both on parts not touched here, not compared with the old build. `first-launch-test` fails 2 of 9, in the live build too.

**For the owner to look at:** the token now moves without a tap when nothing can be bought. Nothing deployed.

![laptop](pics/stitchwise-lawsfix-laptop.jpg) ![phone](pics/stitchwise-lawsfix-phone.jpg)
