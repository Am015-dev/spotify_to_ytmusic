# Wildhaven vs the real published game: rule by rule (11 Dec 2026)

Owner verdict: "Wildhaven is not like the real board game." Source: the publisher's English rulebook (2022 PDF, 20 pages, read in full
text for this check; quoted page numbers are the rulebook's). Every "same" core row is asserted in `node logic-test.js` (351 rules,
see RULES-CHECKLIST.md; the rule number is given). Names stay ours; the original names are never written in this repo.

Status: **same** = the engine does what the rulebook says; **fixed** = was different, changed in this pass; **approx** = the rulebook
text does not give it (printed art: map layouts, tile shapes), so ours is a close reading; **variant** = an optional mode that is not
the printed game and is labelled as such in the game.

## Setup (p. 4-5)
| Rule | Real | Ours | Status |
|---|---|---|---|
| Money | 25 | 25 | same |
| Appeal start | 0 / 1 / 2 / 3 by turn order | same | same |
| Reputation, conservation | 1, 0 | same | same |
| Workers | 1 active, 3 lying below the notepad | 1 active, up to 4 | same |
| Left edge of the zoo map | 7 player tokens on the bonus spaces | 7 tokens (`left[7]`) | same |
| Action cards | side I; Animals in slot 1, the other 4 random | same | same |
| Hand | draw 8, keep 4 | same | same |
| Final scoring cards | 2 each | same | same |
| Display | 6 cards, revealed after the hands are chosen | same | same |
| Base projects | 3 face up (4 with 4 players) | same | same |
| 2 players | 6 tokens block: left level of project 1, middle of project 2, right of project 3, and the 3 spaces of the left donation column | projects: same (R87); donations: 4 of the 8 lower spaces blocked (2, 5, 7, 10 then 12) | projects same; donation column approx (the column layout is art) |
| Zoo maps | Map A (beginner, a 3-space empty enclosure placed at start, same ability for all), Map 0, advanced Maps 1-8 each with an ability (take 2, choose 1) | A (with the empty 3-space enclosure), B (Map 0 role), C and D (2 advanced maps with abilities) | approx: layouts and bonus spaces are art; 2 of the 8 advanced maps |
| Map A extras | rulebook text names the 3-space enclosure | also a printed kiosk (FAQ reading) | approx |

## Turn and the five action cards (p. 8-17)
| Rule | Real | Ours | Status |
|---|---|---|---|
| No rounds | "does not play in formal rounds": turns until the end is triggered | full game: same. Quick game used to default to an 18-round short game won on points | **fixed**: Quick game now defaults to the full game; 18 rounds stays as a labelled "Short variant" |
| One action per turn | use one card at the strength of its slot (1-5), then it goes to slot 1, the others shift | same | same |
| X-tokens | +1 strength each, any number in one action, hold max 5; set strength before acting | same; Cards/Animals above 5 not offered (no effect) | same |
| X-token action | gain exactly 1 X-token instead; the chosen card still moves to slot 1 | same | same |
| Upgrades | flip to side II (conservation 2, reputation 5, some bonuses) | same | same |
| Cards I | draw from the deck per the card table; snap 1 display card at strength 5; break token +2 first | same table (rules-notes.md) | same |
| Cards II | draw from deck and/or display in reputation range; snap from strength 3; reputation may pass 9 | same | same |
| Build | 2 money per space; I one building size <= strength; II several different ones, total size <= strength, reptile house and aviary only on II; no rock/water; II-only spaces | same | same |
| Build placement | first building on a border space, later ones touching a building; not beyond the map | same | same |
| Kiosks | at least 3 spaces from every other kiosk | same | same |
| Pavilion | +1 appeal | same | same |
| Placement bonus | when a bonus space is covered | same | same |
| Whole map covered | +7 appeal | same | same |
| Animals I / II | I: 1 animal at 2-4, 2 at 5; II: 1 at 1-2, 2 at 3-5, display in range for +folder money, +1 reputation first at 5 | same | same |
| Animal cost | printed cost, -3 per continent icon per matching partner zoo; pay in full before any money effect | same | same |
| Animal homes | empty standard enclosure of size >= animal, touching the rock/water it needs; or the matching special enclosure (petting, reptile house, aviary) | same | same |
| Animal effects | appeal, conservation, reputation, ability; "after finishing" effects at the end | same | same |
| Association tasks | reputation 2, partner zoo 3, university 4, project 5; 1 or 2 workers per task | same | same |
| Association II | several different tasks, total value <= strength, plus exactly one donation after a task | same; side I has no donation (R88) | same |
| Donations | pay the smallest visible amount (2,2,5,5,7,7,10,10), 1 conservation; then 12 each | same | same |
| Projects | support a level whose condition you meet; play from hand or display in range (+folder money); take a token from the zoo map's left edge (bonus) | same | same |
| Sponsors I / II | I: one sponsor, level <= strength; II: several, display in range | same | same |
| Sponsors break option | move the break token X, take X money (II: 2X) | same | same |
| Reputation range | display folders reachable by reputation | same table (2 points from the rulebook figure, the rest read from the board) | approx (printed track) |

## Break (p. 7, 18)
| Rule | Real | Ours | Status |
|---|---|---|---|
| Trigger | break token reaches the last space (track by player count); triggerer +1 X-token; after that turn | 9 / 12 / 15 for 2 / 3 / 4 | same |
| 1 Hand limit | 3 (5 with a specific university) | same | same |
| 2 Tokens | multiplier, venom, constriction tokens off the cards | same | same |
| 3 Association | workers return; one of each partner zoo and university available again | same | same |
| 4 Display | discard folders 1 and 2, slide, refill | same | same |
| 5 Income | appeal table; kiosks: 1 per adjacent unique building, special enclosure (even empty), occupied standard enclosure, pavilion; sponsor and uncovered left-edge income | same | same (R84, R86); Rules book line **fixed** (said "except empty enclosures") |
| 6 Reset | token back to the start | same | same |

## Tracks (p. 18)
| Rule | Real | Ours | Status |
|---|---|---|---|
| Conservation 2 | upgrade a card or activate a worker | same | same |
| Conservation 5 / 8 | 5 money or a bonus tile there | same | same |
| Conservation 10 | first time anyone reaches it, everyone discards one final card; if nobody did, discard one before scoring | same (the end keeps your better card) | same; Rules book line **fixed** (said "scores their best card" only) |
| Appeal income | money by appeal space | same table | same |

## End and scoring (p. 19)
| Rule | Real | Ours | Status |
|---|---|---|---|
| Trigger | your appeal and conservation counters in the same scoring area or passed, at the end of your turn or in a break | score >= 0 (same thing: scoring area = target number) | same |
| Last turns | end of your turn: everyone else once more; in a break: everyone once more | same | same |
| Final cards and end effects | kept final card (max 4 conservation), end-of-game card effects | same | same |
| Victory points | appeal - target number (lowest appeal value in your conservation marker's scoring area) | appeal + 2/cons up to 10 + 3/cons above - 114; the rulebook examples (16 cons: target 76, 72 appeal = -4; 18 cons: target 70, 79 appeal = +9) give the same numbers | same (R94 now tagged RB) |
| Tie | most supported projects; still tied = shared win | same | same; Rules book now says "shared" |

## Solo (p. 20)
| Rule | Real | Ours | Status |
|---|---|---|---|
| Solo | 3 base projects, no break token, 7 tokens on the solo tile, rounds of 7,6,5,4,3,2 turns, break after each of the first five (block the lowest donation), no X-token for breaks, appeal 20 (10 / 0 harder), win at >= 0 | same | same |

## Not the printed game (labelled variants)
| Mode | What differs | Status |
|---|---|---|
| Journey (45 scenarios) | story goals with round deadlines, set starting hands/slots/money, some cards locked early | variant: the base turn, actions and scoring inside each scenario are the rules above |
| Lessons | some action cards locked while they are taught | variant (teaching) |
| Quick game "Short variant: 18 rounds" | stops after 18 rounds, most points wins | variant, now opt-in |

## Unverifiable from text (approx)
Map layouts and bonus spaces, building tile shapes (sizes are right: 1/1/1-5/3/5/5), the 15 unique buildings, the exact reputation-range
breaks, the 2-player donation column, the hidden numbers on some cards (rules-notes.md HOUSE list). These are printed art, not rules text.

Core rules with status "missing" or "wrong": **0**.

Re-check 11 Dec 2026 (engine lane): every row above re-read against rules-notes.md and the engine; no core rule left wrong or missing,
so no engine change was needed. Evidence: `node logic-test.js` 351/351; random legal moves vs easy 0/40 and vs normal 0/20 wins (2 players,
maps A-D, none stuck); `node sim.js 12`: hard vs normal 7-5 (58%), normal vs easy 12-0; ?scn= phone run 32/33 pass, the one fail (menu) is
the shared font/text-size invariant only (UI lane).

## UI impact (for Lane B: re-check these screens at every resize size)
- Quick game window (title > Quick game): the Length row now lists "Full game: until the tracks meet" first (selected by default) and
  "Short variant: 18 rounds" second; both labels are longer than before (was "Full: ..." / "Short: 18 rounds").
- Full game is now the default quick game, so the result card shows the full-game score line ("N points - 114 finish line") instead of the
  short-game "appeal + conservation points" line, and the game runs until the tracks meet (longer games, more cards in hand/zoo by the end).
- Rules book window: "Game end and score" has one more paragraph (Short variant) and a longer first line; "Final scoring cards" and the
  kiosk line in "Break" are reworded (similar length, about one line longer each).
- No engine change adds or removes on-screen state: no new pieces, tokens or counters on the table.
