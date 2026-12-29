# Driving and arcade races
Games: mainhattan-overdrive
Read this page and nothing else before work on these games. The four laws and COST (6.16) of `PLAYBOOK-MISTAKES.md` hold for all.

## His words, and what they mean here
| He said | So, always | Checked by |
|---|---|---|
| "drivers drive like drunk", "stupid cars" | a rival holds a line, brakes before a bend, overtakes with a reason | `overdrive-film/next/drivers-check.cjs`, `rivals-check.cjs` |
| "The boost and driving on races is horrible" | the car answers in .1 s, leans, slides, catches itself | `drive-feel.cjs`, `feel-moments.cjs` |
| "races are not fun at all compared to similar games", "no variety" | a duel to the line, each circuit has a thing of its own | `feel-end.cjs`, `finish-check.cjs` |
| "boxes do not show what they include" | shown before taken, held until fired, says what it does | `boxes-check.cjs` |
| "build races is something different" | ONE driving, ONE set of rules in all modes | `built-check.cjs` |
| "enough with the wet roads everywhere" | dry is normal, wet is a place | own eyes |
| "Slopes impossible to drive out" | the car gets out from everywhere | `slopes-map.cjs` |
| "Lot of clutter" | three things beside the buttons at most | `hud-check.cjs` |
| "Very bad rendering" (iPhone) | pictures with the iPhone's own name, in play | `phone-check.cjs` |
| "nord too hard" | good robot first, middling in the middle, nothing and random last | `robots.cjs` |
## Order of work
1. My car. 2. Rivals. 3. The race: start, middle, last ten seconds. 4. Way and signs. 5. Garage and boxes. 6. City and light.
## Numbers
Good robot wins not less than the version online over at least 8 races a circuit (2 races a circuit lied to us on 29 Dec); at least one place between good and middling; no person or thing in the air (`qa/hunt-city.cjs`, ONLY=marks).
## Failed, do not repeat
Help for one rival, slower rivals for a slow player, ramps before a bend, several hunts at once on one machine (they time out).
## Open only these
`knowledge/3d-look/2-movement.md` (numbers of grip and brake), `overdrive-film/next/FILES.md`.
