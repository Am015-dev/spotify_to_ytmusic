# Vinegrave rules notes (own words)

Deck-building + worker placement jungle expedition, 1-4 explorers, 5 rounds.
- Start: deck of 6 (2 Creeping Dread, 2 Patron Letter = 1 coin, 2 Trail Notes = 1 compass), draw 5. 2 explorers each.
  Start resources by turn order: 2 coins | 1 coin 1 compass | 2 coins 1 compass | 1 coin 2 compasses.
- Turn: one main action, then the next explorer; pass = out for the round. Round ends when all passed.
- Main actions: play a card (artifact from hand costs 1 tablet; Dread has no effect); dig at a free camp site or discovered ruin
  (pay travel icons by discarding cards: each card has one icon; Jeep pays Jeep or Boot, Boat pays Boat or Boot (rules-check WRONG 1), Plane pays anything,
  2 coins = a Plane); discover a hidden ruin (3 compasses level 1, 6 level 2, plus travel): reveal it, take an idol (instant gift),
  dig its loot, a guardian wakes there; overcome a guardian at a site where your explorer stands (pay its cost: 5 points + one
  free boon later); buy an item (coins, to the bottom of your deck) or artifact (compasses, its effect fires at once, free);
  research (magnifier climbs a row paying the row cost and taking the bonus; the notebook may follow but never pass it); at the
  temple (row 8) the research action buys temple tiles (11 / 6 / 2 points).
- Free actions: guardian boons (once each), one idol per turn into a shrine (instant boon; idols score 3 either way, each slot once).
- End of round: explorers return; one still sharing a site with an unbeaten guardian brings home a Dread card (to discard).
  Played cards to discard, unplayed cards stay in hand, draw up to 5. Market of 6: round r has 6-r items then artifacts; at round end
  the item and the artifact beside the divide leave (exiled) and the row refills with one more artifact slot.
- Research: magnifier first, notebook follows but never passes it and never enters the temple row; only the magnifier reaches the temple.
- Temple tiles: 6 points (2 tablets + 1 jewel, 8 tiles), 6 points (1 jewel + 2 arrowheads, 8), 11 points (all of it, 4).
- Score: notebook row points (0,1,2,4,6,9,12,15) + magnifier row points (0,0,1,2,3,4,6,8; in the temple 10/8/6/4 by order of arrival)
  + temple tiles + 3 per idol + 5 per guardian + card points - 1 per Dread. Tie: first into the temple, then the higher research score.
- Solo: rival deck of 8 cards per round (camp x2, raid market, loot relic, study x2, scout, hunt); one card after each of your
  main actions; its score = points taken + its research row (magnifier scale).

## Confirmed vs guessed
Confirmed (structure of the genre leader): 5 rounds, one main action per turn then pass, 2 explorers, travel icons boot/car/ship/
plane with coins buying planes, fear cards from guardians, idols with slots, research track with two markers and a temple, card row
of items/artifacts shifting each round, artifacts free when bought and costing a tablet from hand, item to the bottom of the deck.
Guessed / our own numbers: every card, site, guardian, idol and track value; starting resources; idol slot scoring (3 vs 1);
temple tile costs; the rival deck. Counts match the box roughly: 35 items, 35 artifacts, 15 guardians, 10 level-1 and 8 level-2 sites.
Left out: expansions, the alternate board side, assistants on the research track.

## Cross-check against the published rulebook (web, 7 Nov 2026)
Checked against a rulebook summary page found online (no rulebook text or art copied; numbers re-expressed). Fixed to match:
starting resources by turn order; idols always score 3 (shrine use is a free one-time boon, each slot once); the notebook may not
enter the temple row; magnifier temple points by order of arrival; three temple stacks (6 / 6 / 11, the 11 needs both 6-point costs);
at round end the item AND the artifact beside the moon-staff divide leave; tie-break = first into the temple, then research.
Confirmed as built: 5 rounds, one main action then pass, keep or discard hand cards (we keep all: the rulebook calls discarding rarely
useful), Dread for each explorer taken back from a guardian's site, guardians 5 points, bought items to the bottom of the deck, artifacts
to the play area with a free use, artifacts from hand cost their tablet, 2 Dread in each starting deck.
Now built: first-arrival research rewards (only the first magnifier on rows 2, 4, 6, 7; every arrival still gets the row bonus) and the
19-card Dread supply (exiled Dread returns to it; when empty, a fear tile worth -2). Still our own: exact travel/discover costs, empty-slot
values, the reward amounts, assistants (left out), and every card's numbers.
No open-source implementation of this game exists (searched GitHub and the web), so no code or data was ported; THIRD-PARTY.md is not needed.
Sources (facts only, nothing copied): rulespal.com rulebook summary (start resources, idols, temple, market, tie-break, Fear supply).
Card COUNTS kept at the box's scale (35 items / 35 artifacts / 15 guardians / 16 site tiles split 10+8 here vs the box's mix); our cards,
costs and effects are original, so print-and-play / workshop card lists were not needed for per-card numbers.

## Rules check fixes (W378, 7 Nov)
- WRONG 1: a Boat card now pays a Boot (engine CAN table). Test: "WRONG 1: a Boat card pays a Boot".
- MISSING 1: 4 shrine slots on each board (1, 1, 1, 2 points) score while empty; each set idol fills the next slot (V.IDOL_SLOT_VP, score().slots). Tests: "MISSING 1: ...". Everyone now starts at +3 (5 slot points, -2 Dread).
- SIMPLIFIED items are listed in the rules drawer under "Simplified on purpose".

## Compared once more with the public rulebook (22 Dec 2026, facts only; engine rules not changed in the redesign)
Same: 5 rounds; discover for 3 / 6 compasses plus travel; 10 / 6 site tiles; 40 items, 35 artifacts, 15 guardians, 16 idols, 19 fear cards; Boot / Jeep / Boat /
Plane and 2 coins = a Plane; idol 3 points; 4 slots, once each, no limit per turn; item under the deck, artifact works at once and costs a tablet later; fear -1
(tile -2); end-of-round order; two row cards leave; starting goods by seat; starting deck and hand; one explorer per camp with 2 players.
Differs (also listed on the game's rules page):
| Rule | Published | Ours |
|---|---|---|
| Places to discover | 8 level 1, 4 level 2 | 5 and 4 |
| Idols on a level 2 site | 2, gift of the face-up one only | 1 |
| Empty slot values | 1, 2, 3, 4 | 1, 1, 1, 2 |
| Slot gifts | coin into jewel, arrowhead, 2 tablets, coin + compass, draw | 3 coins, 3 compasses, 2 tablets, arrowhead + coin, drop a card |
| Research | branching spaces, random first-arrival tiles | one path, fixed first-arrival extras on 4 steps |
| Temple tiles | 11, 6, 6 and three stacks of 2 | 11, 6, 6 |
| Helpers | 12 | none |
| Hand at round end | keep or discard each card | always kept |
| Camps with 3 / 4 players | more spaces per camp | one space |
| Paying a trip | the player picks the cards | the game picks the cheapest |
Not verified: the exact temple costs, research costs and research points of the published game.
Older lines above that say "one idol per turn", "2 points tiles" or other tile counts are out of date; the engine and this section are right.
First game (22 Dec): G.gate hides the stall, ruins and the climb until rounds 2, 3 and 4 of ONE full 5-round game; nothing else changes.
