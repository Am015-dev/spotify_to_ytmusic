# Gloamwar campaign: The Long Night

60 chapters in 3 acts (20 per act), played on the full map. Each chapter is a normal game of Gloamwar with a changed start
(`ops` in campaign.json), a chapter goal and a turn limit. The normal rules and normal wins still apply: if your side
wins the war outright, the chapter is won; if the rival does, it is lost.

## Files
- `campaign.json`: cast, acts, chapters (built for the shared kit `shell/gx-campaign.js`; 60 chapters is above the kit's
  usual 9-16, every other kit rule holds; `camp-test.js` runs the kit validator minus that one count rule).
- `src/campaign.js`: CAMPX (node-safe: deal ops, goal check, goal text, metrics, profile, renown, awards) and the page
  part (`window.CAMP`, Camp panel, choices, the `showResult` wrapper for `UI.mode === 'camp'`).
- `engine.js` endActions: one hook line, `campCheck(G)`, only when `G.scn` is set.
- `camp-sim.js`: AI vs AI balance batches. `camp-test.js`: checks. `HOURS.md`: play-time estimate.

## Story
The Ashen King of the Pale Throne wants the Hollow Crown back. A small Company carries it in a lantern to the Kiln.
The cast speaks between chapters: Orrin (old lamplighter), Kestrel (ranger), Darian (captain of the white walls),
Sylwen (forest warden), Brokk (smith), Pell and Hobb (shire folk). On the Gloam side: Captain Murk (raider),
Skarn of the Hosts (steppe rider), Ashwife Grell (lantern hunter), and the villains: the Wraith-Marshal, the Voice of
the Throne, Vael the Brass Magus and the Ashen King. 16 chapters let you play the Gloam, voiced by its captains.

## Acts, theatres, bosses
| Act | Theatres | Rival level | Boss |
|---|---|---|---|
| 1 The Lantern Lit (c01-c15, c49-c52, c16) | Greenhold, Hearthlands, Deepforge | easy | c16 The Wraith-Marshal at Cragmaw |
| 2 The Long War (c17-c31, c53-c56, c32) | Aurelmont, Varrn, Corvel | normal | c32 Vael the Brass Magus in Corvel Tower |
| 3 Into the Ash (c33-c47, c57-c60, c48) | the Sundered South, the Pale Throne | hard | c48 The Ashen King (Marshal and Voice in play) |
c46 (the Voice of the Throne) is a rival chapter with a special rule. Every one of the 104 regions is listed in at least
one chapter (`regions`: the chapter's setup and goal regions, plus the rest of its theatre spread over its chapters).

## Goals (G.scn.goal.k)
walk (lantern steps in hiding), road (Ashen Road step), safe (taint stays below N until the limit), taint (Gloam: push
taint to N), take (settlements), hold (keep settlements until the limit), clear (no enemy army left in a region),
war (bring one or more nations to war), vp (enemy city/stronghold points), kill (Gloam: companions dead). Checked at the end of
every turn. Achieve goals win at once and lose at the limit; hold goals lose at once and win at the limit.

Chapter ids are stable save keys, so the 12 chapters added later (c49-c60) keep their ids and sit before each
act's boss in the list order.

## Progressive unlock
Chapters 1-3 teach three features: action dice, the Company, armies. Then cards (c04), nations (c05), mustering (c06),
heroes (c08), sieges (c09), the hunt (c11), lamps (c12), captains (c16), the Ashen Road (c24). The new feature is the
first intro line. `CAMP.unlocked()` lists what the player has met; `G.scn.feat` lists what this chapter uses, so the
UI can hide the rest of the dock.

## Persistent progress (localStorage `gw-camp-v1`, kit progress in `gns-campaign-gloamwar`)
- Renown: +10 per new star, +10 first win (+2 replays), +25 first boss win.
- Upgrades (Camp button on the map): Veteran guard (+1 elite at your home stronghold, 3 levels), War chest (+1 card, 2),
  Spare lamp (+1 lamp, Dawn), Hero rank (Dawn: lantern 1 step ahead, then 1 less taint; Gloam: +1 Gloamrider, 2).
  Upgrades are not in the balance sims; they make chapters easier than the table in HOURS.md.
- Choices (7): after c06 (Ferrystone or Citadel), c09 (blades or shields), c16 (spare or send back the herald),
  c24 (Pell or Hobb scouts), c29 (refugees to Varrn or the coast), c37 (truce or strike), c42 (Orrin or Kestrel at the
  end). Each sets a flag that adds troops, cards or less taint to a later chapter (`ifs`). The sims play both branches.
- Awards (18): see `CAMPX.ACH`; shown in the Camp panel, new ones on the result screen.

## Balance
`node camp-sim.js` plays each chapter AI vs AI (your side 'normal', the rival at the act's level) with the limit
lifted, so one batch gives the win rate for every limit; the tuner picks the longest limit with a 40-80% win rate.
Measured numbers per chapter live in campaign.json `bal` ({p, games, moves}); `camp-test.js` asserts 35-85%.
The "make it easier" offer (after 2 losses) drops the rival one level and gives 2 more turns (1 less to hold).
