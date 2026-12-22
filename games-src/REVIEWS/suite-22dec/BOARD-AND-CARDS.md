# Board and cards: published or ours? (22 Dec 2026, read only, rule 3.5d)

Question: does the board have the published places and links, do the cards do what the published ones do. Own names, words and pictures do not count against a game.
State of the source files at about 19:00 UTC; several games were changed the same day, so older audits (RULES-AUDIT-A / B) are out of date for them.

**How to read it**
- "Published" = same function and numbers as the published part. "Ours" = our own design. "?" = nobody has compared it, or no source was found.
- Checked: **DATA** = compared by script with a public data file (fan card databases, code repositories). **LIST** = read side by side with a public list. **MEM** = compared
  from memory of the game only. **NOTES** = only our own notes or `pub` flags say so; not proof.
- Size: small = under an hour, medium = one worker task or two, large = several tasks.
- "Public" = can the real values be read somewhere without buying the box.

## 1. A large part is our own design

| Game | Group | Published count | Published function | Our own design | How checked | Public | Size |
|---|---|---|---|---|---|---|---|
| ochre-horizon | project cards | 208 | 1 (about 0 %) | 207 | DATA, all 208: only 50 even share kind, price and tags with a real card, 1 of them also the effect | yes, complete | large |
| ochre-horizon | companies | 12 + beginner | beginner one | 12 | LIST, all; no power found that equals a real one | yes, complete | medium |
| ochre-horizon | map | 61 spaces | 61 (100 %) | place names only | DATA, all 61 | yes | none |
| wickdeep | hero cards | 4 heroes, 28 to 31 cards each | 0 | 116, plus 2 extra heroes | DATA: 10 first-level cards of one hero beside ours, 0 the same | yes, complete | large |
| wickdeep | scenarios with maps | 25 | 0 | 25 | NOTES (the data file says "all designs are original") | yes (text and layout data) | large |
| wickdeep | monsters and bosses | 13 + 3 | 0 | 16 + 4 | LIST of kinds; ours have own values and decks | yes, complete | medium |
| wickdeep | items / events / battle goals | 52 / 22 / 32 | 0 / 0 / 5 | 52 / 22 / 27 | NOTES + `pub` flags; the counts 22 and 32 confirmed by DATA | mostly (36 items in the list found) | medium |
| perch-and-plume | bird cards | 170 | 0 whole cards; 41 kinds of power, most of them real kinds | 170 (cost, points, nest, eggs, which power) | DATA, all: 9 share cost, points, nest and eggs with a real card, none also the power | yes, complete | large |
| perch-and-plume | bonus cards | 26 | 8 | 13 with the real condition but own numbers, 5 ours | DATA, all 26 | yes | small |
| perch-and-plume | round goals | 16 | 16 (100 %) | 0 | DATA, all | yes | none |
| vinegrave | items and artifacts | 40 + 35 | 0 confirmed | 75 | DATA for price, points and trip sign only (scale is close); NOTES for the effects | partly: numbers yes; effects of about 15 cards as text, the rest only on card pictures | large |
| vinegrave | places / guardians / idols / extras | 16 / 15 / 16 / 18 | 1 guardian | 64 | NOTES | pictures only | medium |
| vinegrave | board, both sides; 12 helpers | 2 sides; 12 | all, by our notes | 0 | NOTES (read from sharp pictures); not checked again | yes | none |
| doorkick-dungeon | expansion cards | several sets | about 16 kinds follow a published effect | about 330 kinds | NOTES + `pub` flags | names only, says our file | large; or label them as ours |
| doorkick-dungeon | base deck | 168 | 168 by our notes | 0 | LIST: 4 monsters beside a public list, all the same; the count by script could not be run | yes | see "Not verified" |

**Settled 22 Dec:** 3.5d wins. Published function and numbers, our own names, words and pictures; also for perch-and-plume, wickdeep and vinegrave. The note in
`ochre-horizon/rules-notes.md` that said the opposite is changed.

## 2. A clear part is still ours

| Game | Group | Published count | Published function | Our own design | How checked | Public | Size |
|---|---|---|---|---|---|---|---|
| eternal-decks | number cards of the 12 sleepers | 12 decks of 8 in this stage | 11 power cards | 85 number cards, made by a formula (engine.js:54-68) | NOTES; code read | likely: online table files of the stages exist (not opened) | small once read |
| eternal-decks | stages | 6 | 2 | 4 missing, not invented | LIST (public translated rule book) | partly | large |
| eternal-decks | sleepers' curses and powers; row cards; gem recipes | 12; 12; 8 | all, by our notes | 0 | NOTES (two public summaries) | yes | none |
| emberclimb | blessings | 20 | 2 | 18 | `pub` flags; a public list has all 20 lines | yes | small |
| emberclimb | events | 50 | 13, and 9 with a number of ours | 28 | `pub` flags | yes (code repository) | medium |
| emberclimb | foes | 69 in ours | 19, and 35 with a move of ours | 15 | `pub` flags; 1 foe compared, same | yes (code repository) | medium |
| emberclimb | relics | 58 + 20 + starters = 83 | 48, and 29 with a number of ours | 6 | `pub` flags; all 83 read beside a public list: the marks look honest | yes | small |
| emberclimb | player cards, different ones | 285 (381 with copies) | 211 (74 %), and 63 with a number of ours | 11 | DATA for kind, cost, rarity (53 to 57 of about 60 per hero); effects of 9 warrior cards, all the same | yes | medium |
| emberclimb | boards | 3 acts | act 1 | acts 2 and 3, token mix | NOTES | not looked for | small |
| tidewake | leviathan tiles | 10 | the form (4 steps + 1 turn each) | the arrows of all 10 | searched again, only the form is described | no | small, needs a real box |
| tidewake | current tiles | 56 | 35 different ones (every possible one) | which 21 are doubled | proven by arithmetic; doubles not found | no | small, needs a real box |
| wildmark | land tiles | 85 | land kinds: 25 single, 6 per pair | animals on the tiles, all 85 | DATA: at most 52 of 85 agree, by chance | yes, complete | small |
| wildmark | starters | 5 | 0 | 5 | DATA | yes, complete | small |
| wildmark | scoring cards | 20 (A to D) | 5 (A) | 0 known; 15 "?" | A from MEM; B to D not checked | yes | small check |
| redline-rally | garage cards | 48 kinds | 41 by our notes | 7 (marked `pub:0`) | DATA against a second list: only 25 of 48 have the same function there. That list is a later printing, so this may be the edition | yes | small |
| redline-rally | season events | 10 | 5 | 5: e2 (rule half right), e5, e6, e8, e10; set-up numbers partly | DATA, all 10 | yes, complete | small |
| redline-rally | circuits | 4 | length, laps and limits of all 4 | corner spacing of 3 | DATA: the first is right to the space | yes, all 4 | small |
| redline-rally | rival cards | 10 | 2 | 8 | NOTES | not found | small |
| redline-rally | sponsors / weather / road signs | 5 / 6 / 12 | 5 / 6 / 6 kinds | copies per road sign | DATA for the sponsors, LIST for the kinds | yes | none |
| wildhaven | zoo maps | 10 | the abilities | the layout of all 10 (spaces, water, rock, bonuses) | NOTES; abilities read beside a public list | pictures only | medium |
| wildhaven | animals | 128 | 127, 1 "?" | 0 | DATA: size, needs, price, points, ability | yes | none |
| wildhaven | sponsors | 64 | 63 | s211 lacks its end bonus (1 for 5 filled size-1 enclosures) | LIST, all 64 texts | yes | small |
| wildhaven | shapes of the special buildings | 15 | 0 | 15 | NOTES | pictures only | small |
| wildhaven | projects / final cards | 32 / 11 | 32 / 10, 1 "?" | 0 | LIST; breeding values DATA for 1 of 5 | yes | none |

## 3. Published, with small leftovers

| Game | Group | Published count | Published function | Our own design | How checked | Public | Size |
|---|---|---|---|---|---|---|---|
| sands-of-qamar | djinns, base box | 22 | 22 | 0 | MEM; values corrected 22 Dec | not looked for | none |
| sands-of-qamar | djinns, promos and expansions | 6 | powers | their points (`pub:0`) | flags | not found, say our notes | small |
| sands-of-qamar | tiles, goods, items | 30, 54, 18 | all | 0 | MEM (totals) | yes | none |
| vale-of-banners | estates | 9 | 9 | 0 | DATA, all 333 spaces | yes | none |
| vale-of-banners | lore tiles / market colours | 26 / 24 spaces | all | 0 | LIST, all | yes | none |
| vale-of-banners | black-backed tiles | 40 | 34 | which 6 lore tiles; which pasture tiles | DATA. Lore: k7, k12, k14, k15, k24, k25 (ours: k3, k9, k13, k19, k23, k26). Pasture: the 3 and the 4 (ours: the 2 and the 4). Our notes call this "not published": it is | yes | small |
| thornbound | basic cards / site cards | 14 / 20 | 14 / 20 | 0 | LIST (public card database), all | yes | none |
| thornbound | kingdom cards / tactics / favours | 51 / 16 / 4 | all, by our notes | 0 | NOTES (own transcription of the printed cards); no second source read | partly | none |
| thornbound | places / councils | 6 / 3 | all | 0 | NOTES, against the public rule book | yes | none |
| thornbound | solo cards | 24 | 0 | 24, not used by the game | NOTES | partly | large, only if solo is wanted |
| via-tessera | cards | 35 + 30 | 65 | 0 | NOTES (publisher's set-up sheet) | partly | none |
| via-tessera | two maps | 30 and 25 cities | all, by our notes | 0 | NOTES (read from pictures); the lines were not checked again | pictures | small check |
| via-tessera | city tokens | 4 letters | A, B, C | D is a guess | NOTES | no photo found | small |
| shipwreck-isle | island | 15 spaces | 15 | 0 | DATA, all spaces and borders | yes | none |
| shipwreck-isle | adventure cards | 90 | 84 designs plus doubles | 0 known | LIST: all 29 build cards pair up one to one; 6 effects read, the same | yes, most | none |
| shipwreck-isle | events / mystery / inventions / island tiles | 73 / 52 / 30 / 11 | all, by our notes | 0 known | NOTES; kinds LIST for events and inventions | yes, most | small check |
| shipwreck-isle | scenarios | 6 + 1 | 6 | 0; the bonus one is left out | NOTES | partly | none |
| lantern-dive | job cards | 96 | 96 | 0 | DATA, all: difficulty for 3, 4 and 5 divers; 12 texts read | yes | none |
| lantern-dive | dives | 32 | "?" | 5 without a job number rest on our own reading | NOTES | log book not found as text | small, needs a real box |
| cauldron-fair | ingredient books / fortune cards | 18 / 24 | all, by our notes | 0 | NOTES | yes | small check |
| cauldron-fair | bonus die / chip supply | 6 faces / 18 kinds | 5 faces | 1 face; copies follow an older print | NOTES | not found | small |
| crown-city-smash | power cards | 66 | all, as far as read | 0 | LIST: about 45 lasting cards side by side, no difference | yes | none |
| crown-city-smash | monster powers / add-on cards | 48 / 24 | "?" | 0 known | NOTES | probably | small check |
| short-fuse | jobs | 66 | 66, by our notes | 0; 2 loss rules added | NOTES (our audit against scans); not checked again, no public list found | no | none |
| short-fuse | equipment / crew / wires | 18 / 9 / 70 | all | 0 | NOTES; wires counted | partly | none |

## 4. Published, nothing to do

| Game | Group | Count | How checked |
|---|---|---|---|
| stitchwise | patches: shape, cost, time, income | 33 of 33 | DATA, all |
| twin-thrones | cards; wonders; progress tokens; layouts | 73 of 73; 12 of 12; 10; 3 | DATA for cards (kind, age, cost, points, shields) and wonder costs; MEM for wonder effects, tokens, layouts |
| onyx-atelier | jewel cards; royal cards | 67 of 67; 4 of 4 | DATA, all. The first step of the board spiral is a guess |
| meadowfold | animal cards; spirit cards | 32 of 32; 10 of 10 | DATA, all patterns, all animal points; spirit scoring not compared |
| final-approach | airport tracks; scenarios | 21 of 21; 21 of 21 | DATA: planes, traffic icons, turns, modules and ability count |
| nebula-aces | ships; pilots; upgrades | 12 of 12; 57 of 57; 57 of 57 | DATA: stats, whole dials, skill, points; about 11 pilot texts read. Damage deck MEM |
| hollowbough | cards; forest; basic; events | 48 of 48 kinds; 11; 8; 4 + 16 | DATA for the cards (cost, points, copies, kind; the Jester is right, the list leaves its points out), LIST for the rest |
| rampart-and-vine | tiles | 72 + 12 + 18 + 24 | counted; the 72 shapes against MEM |
| kaiten-kitchen | cards | 108 in 12 kinds | MEM |
| sunglaze | tiles, wall, floor, displays | all | MEM |

## 5. Share of the published parts that do the published thing (cards, tiles and boards of the base box)

| About | Games |
|---|---|
| 0 to 10 % | ochre-horizon cards, wickdeep content, perch-and-plume birds, vinegrave cards and places |
| 40 to 75 % | emberclimb as a whole (cards 74 %, relics 58 %, foes 28 %, events 26 %, blessings 10 %), redline-rally (advanced half) |
| all but one group | eternal-decks (deck contents), wildmark (animals on tiles), wildhaven (map layouts), tidewake (monster arrows) |
| 95 % and more | all others, as far as checked |

## 6. Order of work
1. Decide the conflict between 3.5d and the note in ochre-horizon. It fixes what happens to four games.
2. Small and public, so cheap: wildmark tiles and starters; vale black-backed tiles; redline events and corner spacing; perch bonus cards; emberclimb blessings; wildhaven s211.
3. Medium: emberclimb events, foes and open card numbers; wildhaven map layouts from pictures; eternal-decks deck contents.
4. Large: ochre cards and companies, perch birds, wickdeep heroes and scenarios, vinegrave cards.
5. Needs a real box: tidewake arrows and doubles, lantern-dive log book, cauldron die.

## 7. Not verified
- doorkick-dungeon and crown-city-smash: the card count by script was not run (the command was blocked); only what is written above was read.
- wickdeep scenarios, items and events were not compared one by one; the file itself calls them original.
- eternal-decks: the online table files with the real decks were found but not opened.
- Everything marked NOTES or MEM. The public data files are made by fans and can hold mistakes of their own.
- Not part of this list: hoardbreakers, gloamwar, deep-signal, iron-meridian, nightrun.
