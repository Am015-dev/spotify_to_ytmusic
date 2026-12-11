# Eternal Decks: MISTAKES.md walk (updated 5 Dec 2026, full rules + teaching round)

Proof files: `proof/m1/eternal-decks-phone-sheet.jpg`, `proof/m1/eternal-decks-pc-sheet.jpg` (looked at, 0 flags), `node rules-test.js`, `node sim.js`, `node blind.js`, monkey 3 x 1000 taps.

| # | Item | Status | How checked |
|---|---|---|---|
| 1 | Overlaps | ok | hand is a grid (phone 2 rows of 3, PC one row) so no card covers another's text; scenario "text not topmost" audit passes |
| 2 | Clipped content | ok | contact-sheet clipped/offscreen = 0 phone and PC; hand height measured inside the viewport |
| 3 | Empty PC areas | ok, map weak | PC combat has left hero panel, right deck/log panel, big field, 160px cards. Map on PC still has empty sides (M4) |
| 4 | Text size | ok | contact-sheet tiny/small = 0 (13px phone, 16px PC floors); names wrap, no ellipsis |
| 5 | Art crops / blank frames | ok | 216 painted pictures, every id mapped (ART-MAP.md, rules-test "every id maps to a picture") |
| 6 | Placeholder look | ok | real node map with painted node icons and paths; no grey boxes |
| 7 | Emoji, X size, tap outside | ok | inline SVG icons only; window X is 48px; tap outside and Esc close |
| 8 | Cluttered main screen | ok | board + 4 top icons + one prompt + dock; deck, relics, rules, log, piles in windows |
| 9 | One next action | ok | lit playable cards, End turn lights when nothing is playable, targets glow after picking a card; blind tester finishes the first fight on lit taps only |
| 10 | Hints from the rules module | ok | preview numbers are `ED.preview` (the engine on a copy); rules-test "preview matches the real hit" |
| 11 | First screen mid-game | ok | starts at level 0, 0 Embers, 8-card deck |
| 12 | Jargon taught | ok | every rule (31) has a coach bubble beside its target the first time it matters; `node teach-walk.js` shows 31 of 31 taught in play; How to play lists every rule with a star once taught; tapping a status chip explains it |
| 13 | Tutorial anchoring / one Start | ok | one Start button; bubble sits beside the lit card, arrow touching it |
| 14 | Silent state changes | ok | floating numbers for damage, block, heal, statuses; prompt explains a refused tap |
| 15 | Board shrinks while choosing | ok | picking a card only lifts it 8px; field stays |
| 16 | Full rules / components | ok | RULES-CHECKLIST.md: 31 rules, each with engine function, test and where taught. 168 cards, 47 enemies, 39 relics (7 boss relics), 14 potions, 16 events, 8 blessings, card picks (discard/exhaust/upgrade), Innate/Retain/Ethereal |
| 17 | Story | ok | villain (the Archivist) + recurring cast (Morwen, Pip, Tansy, Wrenna, Hobb, Grub, Bodkin); intro, act scenes, 9 story chapters (campaign.json) |
| 18 | 40+ hours, progressive unlocks | ok | HOURS.md (sim, 3 profiles): completion 47.5 h average (46.5-48.9), first full win 1.4 h |
| 19 | Balance 35-85% | mostly | sim.js 24 runs, A0/A5/A10: Knight 75/88/54, Ranger 71/67/33, Mage 67/75/17, Cutpurse 79/58/79. Mage and Ranger A10 (top tier) under 35%; Knight A5 88% |
| 20 | Game feel | ok | card fly, hit flash, lunge, shake, floating numbers, synth sfx, music slots, mute and fast toggles; fx off under turbo |
| 21-22 | Commit/push each milestone | ok | pushed to alex/brave-carson-rbpmlk |
| 23 | Live md5 | after deploy | checked after push |
| 24 | Self-report | ok | done = sheets looked at + scenario gate + blind + monkey |
| 25 | Screenshots in repo | ok | only the two sheet jpgs are committed |
| 26 | Over-polling | ok | one worker |
| 27 | Original names | ok | all names original |
| 28 | Hollow scenarios | ok | every ?scn= opens its own screen or window (sheet cells differ) |
| 29 | Consistent fixtures | ok | scenarios build legal engine states |
| 30 | First-frame gaps | ok | background and table drawn by CSS on first frame |
| 31 | Stale docs | ok | this file, ART-MAP.md, HOURS.md written from scripts in the same commit |
| 32 | Hours from a sim | ok | hours.js plays the full meta |

## UI-BAR scores (1-10, orchestrator to re-score)
| Row | Score | Note |
|---|---|---|
| 1 Text | 8 | floors met, contrast high |
| 2 Inset | 7 | panels 16px; prompt row tight on phone |
| 3 Buttons | 8 | one primary per screen |
| 4 Top bar | 8 | max 4 icons, sound/music/fast in Menu |
| 5 Say it once | 8 | one prompt line, log in a window |
| 6 Panels fit | 7 | PC side panels a bit sparse |
| 7 Start screen | 8 | one big button, hero row only once unlocked |
| 8 Wide screens | 7 | combat good; map narrow on PC |
| 9 Nothing cut | 8 | 0 clipped flags |
| 10 Bubble next to target | 8 | beside the lit card / End turn |
| 11 No pointless taps | 8 | every tutorial tap plays a real card or ends a real turn |
