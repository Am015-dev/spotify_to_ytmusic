# Part PEOPLE, round 2: Kai and one foe (knife man) as scans in the street, 29 Dec: NOT PASSED (one fresh hard judge: 3 of 10, needed 7)
1. **Faults first.** The judge saw ours at once. His order: Kai stands like a mannequin when he shoots (straight legs, no recoil); jacket and hood shone like moulded plastic; the bat man (old body) is a lump with a pale blob for a head; feet sit weakly on the ground; the muzzle flash hardly lights Kai. Only the second is repaired since (duller leather, broken shine, softer hood) and **no judge has seen that state**. Stance, recoil and blows belong to other workers.
2. **Not done:** faces do not move (no effort, hurt, calm); the hood never falls, so his hair shows only at the brow; fist and pistol grip are the fixed ones of round 1; the jacket has no movement of its own, only the lower end of the rucksack swings a little (14 % of a loose bone, not checked in a picture); bat man, gunman, shield man and passers-by are still the old bodies; no camouflage on the knife man: his sheet shows a plain green pullover, so the sheet was followed; his forearms are bare, the sheet has long sleeves.
3. **Now there:** Kai: body of one library man, face mixed from three others, leather jacket with lines of light, gloves, rucksack with webbing, holster, pads, laced boots, hair. Knife man: another body and face, green pullover, brow band, fair tufts, goggles, small pack. Gear is modelled and fitted by Blender (`wear-gear.py`), clothes and faces by `wear.py`; a new man = one entry in WHO. `skin-glsl.js` (it lies in `film/fit/skin/`) now draws skin and eyes. `?men=0` = only the old people.
4. **Counted.** RULE OF SEEING (25 asked), knife man +48 far, +32 with the bat man near, +29 close; bat man +46; **below it: one gunman +17, shield man +2** (his glass pane; measured before the lamp was raised close by). Only 6 moments were looked at, not every tenth picture of 90 s. Phone: 72 to 79 calls; **over the 260 000 triangles in three moments: 279 796 (three old gunmen), 266 143 and 263 256**; the first is 286 589 with the old people. Laptop 81 calls, 352 000. To load: 1.54 MB. No graphics card here: no speed known.
5. **Next:** shoot stance and recoil (movement worker), then the bat man and gunman through `wear.py`, each with fewer triangles than today's.

Checks: `film/scan/people-check.js` 4 of 4 (same dice gives the same street for 130 s with and without the scans; a missing file leaves the old Kai; no error, also with fit=1); `qa/people-same-rules.js` passed. The first ran again on the final state; the second before the last change of the leather (shader only).
Build: `BPY=<python with bpy> WEAR_TMP=<folder> python3 convert.py <library>/Male_Adult_18 kai`, the same with `Male_Adult_20 runner`; the neighbours named in WHO must lie beside it. For the orchestrator: one more file in `parts/build.py` (skin-glsl.js), already set. games/ not touched.

## PICTURES
people-2-pair.jpg | phone, 12 s, old people left, now right | Kai's legs are straight and stiff; the rucksack is darker and hides its webbing in the shade
people-2-crowd.jpg | phone, 41.7 s, run among three gunmen | gunmen melt into one red clump; Kai's back is murky
people-2-strip.jpg | seven pictures round my blow on the knife man, 79.4 to 80.0 s (before the leather change; the eighth ran out of time) | Kai's body covers the knife man in pictures 3 and 4; the camera jumps after the first
people-2-laptop.jpg | laptop, 9.3 s, bat man and knife man come | old bat man beside the scan: pale head without a face
people-2-bench.jpg | Blender, both men from four sides, not the game | pads too smooth, trousers of the knife man bulge under the boot shaft
people-kai-1.jpg | first step: before, then twice now | jacket like a raincoat (repaired since)

| source | page | licence | changed how |
|---|---|---|---|
| Rocketbox avatar library, Male_Adult_18 (Kai's body), 20 (knife man's body), 01, 10, 09 and 11, 20, 07 (faces mixed), 04 (sleeve folds) | github.com/microsoft/Microsoft-Rocketbox | MIT, (c) 2020 Microsoft; text in film/scan/data/LICENSE-people-library.txt | rest pose, 18 bones, faces mixed, clothes dyed, maps joined and made smaller |
| gear, hair, boots | own work, wear-gear.py | ours | made in Blender by script |

| rule | yes / no / does not apply | proof |
|---|---|---|
| 1 | no | karpathy-guidelines, ponytail, i-have-adhd read; fun-game-design not opened, no rule of play touched |
| 2 | yes | "blobs of clay": Kai and the knife man replaced, same place, same phone: people-2-pair.jpg |
| 3 | no | foes are easier to see (counted above); the other laws were not tested, nothing in the rules changed |
| 4 | yes | foes 3 below to 22 above the street before, +29 to +48 after; same moment with and without foes: film/scan/seen.js |
| 5 | yes | orange skin was a colour curve used twice: that was repaired, not the tint |
| 6 | no | by code, phone 402x874 with the iPhone's name; several picture runs took 60 to 110 s on this machine |
| 7 | yes | one judge, then one repair; no second try with numbers |
| 8 | yes | NOT PASSED in the title, faults in line 1 |
| 9 | no | 18-code-only.md not read again: people are scans since 02:05 |
| 10 | no | the reference stood beside ours only for the judge, not in every step |
| 11 | yes | table below, each pass off alone at 12 s |
| 12 | no | pads and trousers show little wear or seams |
| 13 | yes | reference pictures outside the repository, only for the judge |
| 14 | yes | recorded movement unchanged, people-2-strip.jpg; the judge calls the shooting stance stiff |
| 15 | does not apply | no button or pick-up touched |

Passes: mean change of 0 to 255 round Kai / in the whole picture, phone, 12 s, before the leather change.

| pass | seen / not seen | proof |
|---|---|---|
| 1 | seen | 34.4 / 32.3 |
| 2 | seen | 2.2 / 2.0 |
| 3 | seen | 4.1 / 1.8 |
| 4 | seen | 5.9 / 6.0 |
| 5 | seen | 5.3 / 2.3 |
| 6 | not seen | 0.4 / 0.2, no lamp shadow falls on him here |
| 7 | not seen | 0.1 / 0.0, his face is turned away |
| 8 | seen | 1.2 / 3.9, on the ground |
| 9 | not seen | 0.3 / 0.2 |
| 10 | not seen | 0.7 / 0.1, edge light too weak on him |
| 11 | seen | 4.5 / 14.0 |
| 12 | seen | 10.1 / 10.2 |
