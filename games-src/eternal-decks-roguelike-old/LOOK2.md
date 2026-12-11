# Eternal Decks: look pass 2 (5 Dec 2026)

Sheets (looked at): `proof/look2/eternal-decks-phone-sheet.jpg` (402x874), `-pc-sheet.jpg` (1366x768), `-375x667-sheet.jpg`, `-430x932-sheet.jpg`, `-1920x1080-sheet.jpg`.
Contact-sheet flags: phone 0, PC 0. Tests: rules-test 957/0, blind tester phone + PC pass, teach-walk 31/31, sim.js unchanged (engine untouched), monkey 3 seeds x 1000 taps: 0 errors, 0 stuck.
Rules, tutorial and rules-book text were not touched (another worker owns them).

## What changed, before -> after
| Item | Before | After |
|---|---|---|
| 1 Card art | 153 unique of 168, one picture on 4 cards (Envenom, Plague Bloom, Purge, Old Injury); Guard showed a wooden door that read as a chest | 153 unique of 168, no picture on more than 2 cards; Guard shows a shield-bearer, Armaments a helmet, Purge clean water, Old Injury a man holding his head. Every other repo pool (Gloamwar, Emberclimb cards, Wickdeep) turned out to be the same painted set renamed, or a clashing style (neon monsters, museum photos), so the style stays one painted set |
| 2 PC battlefield | hero shown twice (left panel + field), portraits capped at 270px, small island at 1920 | left panel gone, one slim right column (potions, relics, Eternal cards, deck, last events); hero and foes sized from screen height (195px at 1366x768, 372px at 1920x1080), intents 22px, cards 168px (200px at 1920, never under 150px; a big hand overlaps and lifts on hover); measured: no intent or status leaves the field from 1280x720 to 1920x1080 |
| 3 Run map | small portrait discs, unlabelled row of Fight discs on dark stone | parchment sheet on a tavern table, act banner, one white icon per room type on its own colour (fight, elite, rest, shop, event, chest; boss = its portrait, 92-100px), nodes 56px phone / 60px PC, reachable rooms ringed gold, pulsing and labelled, current room pulses white with "You", phone scrolls to the next rooms, PC runs left to right with a room legend |
| 4 Start screen | bare title and one button | full-bleed tavern scene, hero carousel (arrows, 150-190px portrait, locked heroes grey with their unlock level), starting deck summary, the hero's Eternal cards (or what they are), Ascension picker once earned, one lit Start/Continue button, New run only with a save; settings stay in the Menu window |
| 5 Phone hand | hero 120px, cost gem 26px | hero 160px (4:5 portraits, height-capped so 375x667 fits), cost gem 30px; card text 13px |
| 6 Event screen | 260px picture, plain buttons | picture 460px (640px PC) with the title on it; each option shows its consequences in one line, green good / red bad, built from the same ops the engine runs ("Lose 6 HP · Gain a relic") |
| 7 One action / no emoji | ok | still ok: one primary per screen, inline SVG icons only, phone steps keep <= 6 controls (title: 2 arrows + Start + 2 top icons) |

## UI-BAR scores (1-10)
| Row | Score | Note |
|---|---|---|
| 1 Text | 8 | 13px phone / 16px PC floors, 0 tiny flags on both sheets |
| 2 Inset | 7 | panels 16px; phone prompt row still tight |
| 3 Buttons | 8 | one primary per screen, one style per role |
| 4 Top bar | 8 | max 4 icons |
| 5 Say it once | 8 | one prompt line; event consequences shown once on the button |
| 6 Panels fit | 7 | PC right column sparse early in a run (fills with relics/potions later) |
| 7 Start screen | 8 | scene + one hero at a time + one lit button |
| 8 Wide screens | 8 | battlefield and map fill 1366 and 1920 |
| 9 Nothing cut | 8 | 0 clipped flags; intents measured inside the field at 5 sizes |
| 10 Bubble next to target | 8 | unchanged (tutorial not touched) |
| 11 No pointless taps | 8 | unchanged |

## Still weak
- Card art: the painted pool is exhausted, so brown leather items (Shrug Off, Pommel) still look alike; new art would fix it.
