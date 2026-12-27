# Lantern Dive: rules notes (own words)

Source material (rulebook PDF, the retailer's logbook page, community job-card tables) is kept only in
`/home/user/game-night-private/lantern-dive-research/` (including `tasks-ref.json`, which maps every job card to its source wording).
Nothing from it is copied here. The game follows the published rules; every name, every job text and all art are original.

## What the box really contains (corrects the brief)
* 40 big cards, 5 reminder cards, 96 small job cards, 5 sonar tokens, 1 distress token, 1 commander token and a logbook.
* The logbook has **32 dives** (missions) plus a "keep going" challenge. The **96** is the number of **job cards**, not of dives.
  Each dive draws job cards until their difficulty values add up to the dive's number, so the 96 cards give a huge variety of dives.
* Lantern Dive therefore ships: the 32 logbook dives, the open-ended Deep Dive challenge (difficulty 18 and up), a Free dive (any
  difficulty, any crew size, any signalling rule) and **Job practice**: all 96 job cards, one at a time.

## Cards and crews
* Suits: Coral, Tide, Kelp, Sunstar (values 1 to 9 each) and the four trump Lanterns (1 to 4). 40 cards.
* 3, 4 or 5 divers: all 40 cards are dealt out. With 3 divers one diver has 14 cards and one card is never played (13 tricks).
  4 divers play 10 tricks, 5 divers 8 tricks.
* The diver who holds Lantern 4 is the **Commander** for this attempt. He or she leads the first trick and starts picking jobs.
* 2 divers: see "Two divers and the drone" below.

## A trick
* The leader plays any card; everyone follows the suit of the first card if they can (Lanterns are a suit, too). If you cannot follow
  you may play anything.
* Lanterns beat every colour. The highest card of the led suit wins when no Lantern was played; with several Lanterns the highest Lantern wins.
  A colour that is not the led suit never wins. You are never forced to win.
* The winner collects the trick and leads the next one.

## Signalling (the ping)
* Once per attempt each diver may show one **colour** card face up (it stays in the hand). It must be the diver's highest card of that suit,
  or the lowest, or the only one. The token marks which: top = highest, middle = only, bottom = lowest. Lanterns can never be shown.
* Allowed only after the jobs are taken and only **between** tricks, never in the middle of one. The token stays where it was put.
* Our rule for a card that is the only one of its suit: the mark is "only" (the highest/lowest marks are for suits with 2+ cards). (Guess,
  see below.)
* Special signalling rules from the dives:
  * **Murky water**: show the card as usual, but the token is put beside it, spent side up, without a mark; the crew must work out whether it is the
    highest, lowest or only card.
  * **Deep narcosis**: there are two fewer tokens than crew members, in the middle. Anybody can take one at any time between tricks, silently,
    and signals at once. One diver may use several.
  * **Unknown waters**: draw a colour card first: 1-3 normal signalling, 4-6 murky, 7-9 narcosis.
  * **No signalling** (the no-clock version of the Leak dive).

## Job cards
* A job belongs to one diver (the one who took it) and is a condition on the tricks that diver wins. A job is done when it is met and can no
  longer fail; the dive is won when every job is done. One failed job loses the attempt at once.
* Each card has three difficulty numbers, for 3, 4 and 5 divers (only one counts). Jobs are drawn until the numbers add up exactly to the
  dive's difficulty; cards that would overshoot are skipped. Two jobs that two different divers could never both do (same trick, same card)
  are re-drawn.
* Taking the jobs: the Commander picks first, then clockwise, one job per turn, until all are taken. With fewer jobs than divers a diver may
  pass, but every job must be taken within one round. The three jobs that compare with the Commander may not be taken by the Commander.
* A failed attempt: reshuffle and deal again; keep the same jobs or draw new ones. An impossible deal (some Lantern jobs) is re-dealt without
  counting. An impossible job set is re-drawn.
* The kinds of job cards (all 96 are in `src/data.js`):
  trick counts compared with others or the Commander; win a trick whose cards are all low / high / even / odd / adding to a total; win with a
  given value, win a given value with another; win specific cards, win value or colour totals (exactly or at least); win none of a colour or value;
  win all of a colour, one of each colour; Lantern counts and Lanterns that win a given card; never lead some colours; none of the first
  N tricks; the first, the first two or three, the last, first and last, only the first, only the last trick; exactly N tricks, N in a row;
  predict your exact trick count (open or secret); equal numbers of two colours (overall or inside one trick); more of one colour than another.

## Distress flare
* Before any signalling the crew may light the flare: every diver passes one colour card (no Lanterns) to the neighbour on the left, or all to the right.
  All pass or none does. The flare stays lit until the dive is won; at the start of every later attempt the crew may pass again (or not).
* The dive then counts one extra attempt in the logbook.

## Dive rules (the 32 logbook dives)
* Commander's call (dives 10 and 13): the Commander takes every job or hands them all to a diver who agrees; if handed over, all signalling
  happens before the first trick.
* One diver takes all jobs (dive 6, by crew vote; dives 14 to 16 by volunteering in turn, answers are only yes or no; the Commander is the
  last resort). Two volunteers take them in dive 26 and share them, at least one each.
* Open briefing (dives 17, 28 to 31 and the Deep Dive): the crew may talk freely about who takes which job, never about cards.
* Dive 19: the Commander takes the hardest job first. Dive 25: the Commander never takes a job.
* Limits: dive 8 no diver may ever have won two more 9s than another diver; dive 21 the same for 1s; dive 12 no trick may be led
  with Coral or a Lantern; dive 23 the winner of the first trick must always have more tricks than everyone else and signalling waits until
  just before trick 2; dive 27 the Sunstar 5 must be the very last card played.
* Real-time dives (14, 15, 16, 26): with a clock (3:30 / 3:00 / 2:30 / 5:00 from the moment jobs are taken) or without a clock using murky
  water / narcosis / no signalling / difficulty 12.
* Dive 32 uses four fixed jobs. Deep Dive: difficulty 18 and +1 for every success, open briefing, only note whether the flare was used.

## Two divers and the drone
* Lantern 4 is set aside; 14 of the other 39 cards form the drone's double row (7 face-down, 7 face-up on top); Lantern 4 is shuffled back
  into the remaining 25 and each diver gets 13.
* The drone is a third crew member (3-diver numbers apply). The Commander (always a diver) takes jobs for it, plays its face-up cards for it
  and decides without discussion. The two divers choose its seat (setup screen: left or right of the first diver). A face-down card turns up only after the card on top of it was played and only after a trick.

## Confirmed vs guessed
Confirmed from the rulebook text: everything in sections Cards, A trick, Signalling (except the "only" detail), Job cards (rules of choosing,
drawing, failing, re-drawing, the three Commander-comparison cards), Distress flare, Two divers and the drone, the list of special dive rules,
the unknown waters mapping, the real-time alternatives, the 32 dives and the Deep Dive start of 18.
Confirmed (22 Dec): every dive number, the rule sentence of every dive, dive 32's four fixed jobs; see the table below.
Job cards: the **96 difficulty triples and the wording of each job were taken from two independent public community tables** that agree
entry by entry; they were not checked against a physical card. The rulebook confirms the categories, several example texts and thresholds.

Guessed (the sources do not say; chosen to be fair and to keep the real game's feel):
1. (settled 22 Dec, see the table) There were eight guessed dive numbers; none is left.
2. (settled 22 Dec) The limit on 1s belongs to dive 21 only; dive 20 has none.
3. A card that is the only one of its suit may only be shown with the "only" mark.
4. Following suit for the drone uses only its face-up cards.
5. The distress pass with two divers is a swap between the two divers (the drone does not take part).
6. In a 2-diver game narcosis has one token (3 seats minus 2): the audit keeps this (the drone counts as a crew member for jobs; with 0 tokens narcosis dives would allow no signalling).
7. Free briefing: the published text gives no order. First every computer diver says which job it would like and which it would rather not have; people
   then choose before the computer divers and may say what they would like or ask a partner. Talk binds nobody. In turn, each diver may take any number of jobs and then ends the turn; a full round of passes forces the next diver to take one.
8. The crew vote (dive 6): every diver votes, the computer votes for itself when the jobs fit its hand, ties go to the Commander's vote.
9. Jobs that compare with the Commander are never drawn in dives where one diver must take everything (the Commander could be forced to). The audit keeps this filter (stricter than the rules for dives 6, 10, 13, 26, but it keeps 14-16 playable).
10. Ruled by the audit (rulebook p.18): every job that looks at the total value of a trick (more than, less than AND exactly 22 or 23) allows no Lantern in the trick; so do the parity jobs. Job 49's text says so.
11. REVERSED (audit, rulebook p.10): the dive is won the moment every job is done. Dives 8, 12, 21, 23 and 27 have no jobs and are played to the last trick.
12. When a dive says "all communication before the first trick" (dives 10/13 after a hand-over) pings are blocked once the first trick is complete.
13. The first trick's signal round is played in turn from the Commander (each diver pings or passes) instead of free-form; later tricks allow a
    ping any time between tricks for any diver (hot-seat: only for the diver whose turn it is to lead).
14. A job counts as failed the moment it can no longer be met from public information (e.g. its card was won by someone else), so the dive stops at once.

## Rulings added after the independent audit (AUDIT-RULES.md)
- Job 49 allows no Lantern in the trick (row 1). Jobs 51/52 are done when the named Lantern is won, even if the card never played in a 3-diver dive is another Lantern (row 2).
- Dive 19: the Commander is offered the hardest job he or she may take, never a Commander-comparison job (row 3).
- Jobs 57/58 ("win card X using a Lantern"): re-deal, no attempt counted, if one diver holds all four Lanterns and card X (row 4, p.17).
- Impossible job pairs are replaced at draw time, as published: the later one goes back into the deck and another job of the same value is drawn (until 22 Dec the whole set was drawn again). Hard or unlucky pairs stay. Impossible are: two "most tricks" jobs, two "fewest tricks" jobs, any two jobs that together need more than four copies of one value or of the Lanterns (3+ nines with exactly two nines, exactly 2 with exactly 3 Lanterns), as well as the older shared-position / shared-card pairs. With fewer jobs than divers every job goes to a different diver, so no conflicting pair may be drawn at all (row 5).
- (gone 22 Dec) The dive with the limit on 9s has no jobs, so no job has to be kept out of it.
- The drone may not be given a Commander-comparison job (row 8).

## Descent mode (our own addition, not in the published game)
The owner asked for challenges that grow harder and end in a boss. The Descent is a campaign layered on top of the real rules:
* 4 zones (Sunlit Reef, Kelp Forest, Twilight Trench, The Abyss), each 3 dives and a boss dive. Crew: you + 3 computer divers (normal).
  Dives are Free dives of rising difficulty (2-4, 5-6, 6-7, 8-9; some in murky water), tuned with `game/desc-gauntlet.js`.
* 3 oxygen tanks per zone. A failed dive costs a tank and is played again with new jobs; with no tanks left the zone starts again.
  A dive won without a failure earns a star. Beating a boss refills the tanks and opens the next zone.
* Boss dives are normal dives with a boss curse on some tricks (trick 2, 4, 6, … ; the Leviathan curses every trick from trick 2).
  The schedule is drawn at the deal and is public. A curse only changes who wins that trick (following suit is unchanged):
  * Undertow (`low`): the lowest card of the led colour wins; Lanterns still win, highest Lantern first.
  * Lantern Sleep (`sleep`): a Lantern played on a colour lead wins nothing; a Lantern lead is played as usual.
  * Riptide (`any`): the highest number of any colour wins; Lanterns still win; ties go to the first card played.
* The boss's health bar is the number of jobs; every finished job is a hit. Mara (the instructor) and the bosses talk in pop-ups.
* Engine: `G.boss = { id, pool, every, sched }`, `G.trick.cu`, `trickWinner(plays, ls, cu)`; the trick record keeps `cu`.

## Log book against print (22 Dec 2026)
Source kind: a public one-page mission sheet (pictures of the printed symbols) and the text of the log book on the page of a retailer of accessible editions.
The two agree on every line below except dive 3.

| Dive | Published | Ours before | Ours now |
|---|---|---|---|
| 3 | 3 on the sheet, 4 at the retailer (which leaves dive 4 blank) | 4 | 3 |
| 4 | 4 (sheet only) | 4, a guess | 4 |
| 8 | no number, no jobs: only the limit on 9s | 6, a guess | no jobs |
| 12 | no number, no jobs: only the ban on leading Coral or a Lantern | 6, a guess | no jobs |
| 14 | 6 (sheet only) | 4, a guess | 6 |
| 15 | 6 (sheet only) | 5, a guess | 6 |
| 20 | 10, unknown waters, no limit on 1s in the challenge line | 10 and a limit on 1s | 10, no limit |
| 21 | no number, no jobs: unknown waters and the limit on 1s | 10, a guess | no jobs |
| 23 | no number, no jobs: unknown waters, first winner always ahead, first signal before trick 2 | 11, a guess | no jobs |
| 27 | no number, no jobs: unknown waters, Sunstar 5 is the last card | 12, a guess | no jobs |
| the other 22 | as in `src/data.js` | the same | the same |

Computer crews (normal), 30 or 40 dives each, no dive stuck: dive 8: 78 % with 4 divers, 98 % with 3; dive 12: 50 % with 4, 70 % with 5 and with 2;
dive 21: 73 % with 4, 80 % with 5; dive 23: 98 % with 4, 100 % with 2; dive 27: 68 % with 4, 78 % with 3, 83 % with 2.
Not checked: the wording and numbers of the 96 jobs against printed cards.

## Journey (own additions, 22 Dec)
* A stop is one logbook dive with a limited number of tries ("air"). The published game counts tries without a limit.
* Dives 8, 12, 21, 23 and 27 have only a rule in the logbook. In the journey (`mission.plus` in `engine.js`) 3 to 8 points of job cards come on top, and the rule must hold until the last job is done (dive 27: to the last trick).
* The Descent (above) is no longer offered on the title: one journey per game. Its code and saved dives still work.
