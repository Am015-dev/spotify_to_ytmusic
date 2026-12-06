# Wildhaven: independent fun review, round 3

Reviewer: first-time player, $5 buyer, phone (402x874, touch, iPhone safe areas 59/34) and PC (1366x768).
Build: http://localhost:8792/wildhaven/?fx=1, localStorage cleared first, real taps at real speed, no turbo, no game JS calls.
Played: title, Journey L1, L2, L3, Scenario 1 to its result card (phone). Lessons L4 and L5 (phone, from the Lessons list).
Two Quick games with default settings (1 rival, Normal, Short 14 rounds), each through rival turns and breaks to the result
screen: one on PC (Juniper 26, me 18), one on phone (Juniper 11, me 9). Part of L1 also replayed on PC.
Sound not scored (muted under automation). Card art is placeholder and is not counted against any row except one finding.

Evidence folder (outside the repo): `/tmp/claude-0/s/754537509580/scratchpad/r3/`
Contact sheets: `contact-1-lessons-phone.jpg`, `contact-2-scenario1-phone.jpg`, `contact-3-quick-pc.jpg`, `contact-4-quick-phone.jpg`.
Console errors: none recorded in any finished run (every run that ended printed `ERRORS []`).

## Scores

| Row | Score | Reason | Evidence |
|---|---|---|---|
| FUN | 4 | Every lesson is 2 to 4 forced taps. Scenario 1 rewards filling the map with empty size-1 fences. Quick games end 11-9 or 26-18 after about 14 low-stakes turns, and the small payoffs get covered by the rival's turn. Nothing made me want one more turn. | contact-2, contact-4, q11-112-modal.png, qd-038-modal.png |
| CLARITY | 5 | Goals are stated clearly. But result cards contradict themselves on stars, game terms ("X-token", "Dash", "break") show up before they are explained, the game says "Nothing to house yet" while an enclosure stands on the map, and on phone the Animals action can be picked with nothing to place. | p11-009-end.png, p17-003-end.png, qp1-023-unknown.png |
| LESSONS | 5 | Lessons are short and the bubble sits next to its target (rule 10 met). But most steps are "tap the one glowing thing": only one legal hex is offered, and "Build it!" is a confirm tap that teaches nothing. L4 can be passed without doing what it teaches. Stars are shown wrongly. L4 and L5 result cards are labelled "Scenario n of 5". | p8-007-end.png, l4-001-s0.png, l4-003-result.png, p16 strip |
| GAME FEEL | 5 | There is some life: visitors walk the paths, animal tokens drop in, and "+4 appeal" floats up. The payoff gets hidden at once by the rival panel. On PC the action-card reshuffle sweeps across the stats panel as a squashed stack. Results are a plain stats sheet. | p25 strip, c5-003-riv2.png, q11-112-modal.png |
| THEME/STORY | 5 | There are named people with stakes (Warden Ada; Juniper: "If my zoo out-draws yours, the town gives me your land"; Pip). The story lives only on the intro and result cards: nothing in play reacts to it, the quick game has none, and the title art shows a castle with no animals. | p4-006-l15.png, c1-001-title.png |
| STRATEGY | 5 | The full game has real levers (slot strength, five actions, association tasks, sponsors, break timing). Lessons and Scenario 1 hide them: only Build and Animals are unlocked, so there is no choice. The engine is never explained, so a newcomer cannot plan. | contact-2, q8-019-repeat.png |
| AI TURN legibility | 4 | The rival's turn is drawn on a map that looks the same as mine (only a red border and a "JUNIPER'S ZOO" tip tell them apart). The same text appears three times: tooltip, panel and log. Lines like "Juniper +1 X-token, then takes the X-token action" are jargon. "Tap to continue" advances by itself after about 1 s on PC. | c5-001-riv0.png, p9-004-bd3.png, p21 strip |
| PHONE LAYOUT | 5 | Map takes 62-64% of the height (passes), there is one dock and one bubble. But the right edge cuts off the Menu button and the Zoo/hand chips (right edge at 406-413 px on a 402 px screen) in L1, L4 and Quick game. Each step shows 11 interactive elements (limit 6). A toast covers the lesson banner. Progress dots on the intro and result cards run off both edges. The title-screen gear sits under the status bar. | m1/m3 measure (overflowRight), p5-006-g5.png, l4-001-s0.png, p4-006-l15.png, p1-001-title.png |
| PC LAYOUT | 6 | A real wide layout with the map at 58% of the height. But the hand row shows only 2 cards and the rest sit under the right-hand panel (a break discard needs cards you cannot see). The left column and the right panel are mostly empty parchment. The Quick-game setup sheet is a tall empty panel. | q9-031-unknown.png, q10-052-modal.png, pl-001-pcl1.png, c1-003-end.png |
| TEXT READABILITY | 7 | Smallest text is 13 px on phone and 16 px on PC (measured), and contrast is fine. Lowered by the L4 toast printed on top of the lesson banner (unreadable), pale locked labels on the Journey map, and the info icon covering the "Discard" label. | l4-001-s0.png, p2-004-end.png, dd-002-c1.png |
| STABILITY | 8 | No console errors and no crash. Both quick games and the scenario ended properly. Defects: star display mismatch, toasts carried over from the previous lesson, wrong labels on lesson cards. | all runs `ERRORS []`, p13 text ("Yes! Appeal brings..." at L2 start) |

**FUN: no**

PASS needs FUN >= 7, every row >= 7 and verdict yes. **Result: FAIL** (10 of 11 rows below 7).

Against the owner's earlier verdicts: "cannot play" and "badly made" are mostly fixed. It runs, it ends, and the phone board is far better
than `proof/owner/phone-iphone-lesson1.png`. "Lessons not fun", "no story/theme" and "not a phone/PC game" still apply in part.

## Findings (most severe first)

1. **Nothing to chase: the core loop has no payoff or tension (FUN).** Quick game on PC: 14 rounds took about 4 minutes and ended 26-18.
   On phone it ended 11-9 after about 2 minutes. Appeal sat at 5-10 for most of the game. No turn felt big, nothing combined, and no
   break felt like an event (income is one log line). Evidence: `q11-112-modal.png`, `qd-038-modal.png`, `contact-4-quick-phone.jpg`.
   Fix: make each break a staged event (visitors flood in, coins fly to the money counter, "+12 income" shown on the zoo, rival
   compared side by side). Give 2-3 mid-game moments that change your plans (first animal of a continent, first partner zoo, a sponsor
   chain). Show "you vs Juniper" as a race bar that moves every turn.

2. **Scenario 1 rewards spamming empty fences (STRATEGY, THEME).** Goal "Build 7 buildings and welcome 1 animal" with only Build and
   Animals unlocked. Best play is Enclosure 1 over and over at strength 1, which fills the map with empty cages. Appeal stayed at 6 all
   game. The result card then says "Unlocked: New: Animals and Build", two actions used since L1. Evidence:
   `contact-2-scenario1-phone.jpg`, `s1d-019-result.png`. Fix: change the goal to appeal or residents (for example "3 animals housed,
   10 appeal"), count only occupied enclosures, and make the unlock line name something actually new.

3. **Lessons are follow-the-glow, not decisions (LESSONS, UI-BAR rule 11).** L1: one legal hex lights up, then "Build it!" asks for a
   confirm tap that teaches nothing. L2 is 3 taps with one option each. L4 and L5 are 2 taps and end. L3 is the only one with a real
   choice (fox, wombat or llama), and even there each build offers a single glowing hex. L4 ("Snap a card from the display") can be passed by
   tapping "Draw from the deck", so the lesson is skipped and still counts as "done". Evidence: `p8-007-end.png`, `l4-001-s0.png`,
   `l4-003-result.png`, `p20-004-end.png`. Fix: in each lesson offer 2-3 legal hexes or choices with different results (one covers
   the bonus badge). Auto-confirm placement in lessons. Make L4 and L5 a two-turn puzzle where the taught move clearly wins.

4. **Lesson result cards show only the first star although the save records more (CLARITY, STABILITY).** L1 lights 1 of 3 stars
   while its node under the card reads "3★". L2 shows 1 star, node "3★". L3 shows 1 star, node "2★" (I finished in 4 turns, so
   "Within 6 turns" was earned). This was checked 8 s after the card appeared, so it is not an animation delay. Scenario and L5 cards
   show stars correctly. Evidence: `p11-009-end.png`, `p12` strip (6 s), `p16` strip, `p29` strip. Fix: the Journey lesson result card
   must light the stars it awarded. Also add a ?scn= check that card stars equal the saved stars.

5. **Phone right edge cuts off top-bar buttons and chips (PHONE LAYOUT, UI-BAR rule 9).** Menu button right edge at 408-413 px and Zoo chip
   at 406-411 px on a 402 px screen in L1, L4 and Quick game. In late game the Zoo chip shows as "Zoc". Evidence:
   `m1-001-measure.png`, `m3-001-measure.png` (overflowRight list), `dd-002-c1.png`. Fix: let the stats row shrink (flex-shrink, smaller
   chip gaps) or move the hand-count chip into the dock, then re-run `?scn=menu` at phone-s and phone sizes.

6. **Rival turns are hard to follow (AI TURN).** Juniper's turn is shown on a map that looks like mine (same terrain, same start), told apart
   only by a red border. Each event is printed three times (tooltip, side panel, log), which breaks rule 5. Lines are jargon ("+1
   X-token, then takes the X-token action"). On PC "Tap to continue" disappears by itself after about 1 s, and on phone after about
   2 s. The rival panel also covers my "+4 appeal" payoff the moment I act. Evidence: `c5-001-riv0.png`, `c5-003-riv2.png`,
   `p9-004-bd3.png`, `p25` strip. Fix: give the rival's zoo a clearly different look (tinted ground, Juniper's portrait and name on
   the board). Animate what she built, one plain sentence per turn ("Juniper built a big enclosure"), shown once. Wait for the tap
   (or 3 s minimum), and let my payoff finish before her turn starts.

7. **PC hand row hides cards under the right panel (PC LAYOUT).** At 1366x768 only 2 hand cards are visible. The rest sit under the dock
   with no scroll hint. A break "Discard 3 cards" therefore asks for cards you cannot see, and clicking where they should be opens a
   card's detail instead. The left column (under stats) and the right panel are large empty areas. Evidence: `q9-031-unknown.png`,
   `q10-052-modal.png`, `q8-019-repeat.png`. Fix: wrap the hand into the empty left column or a second row. During a discard, open
   the whole hand in a centred overlay.

8. **Messages carried over and overlapping (CLARITY, TEXT).** The previous lesson's toast appears at the start of the next one ("Yes! Appeal
   brings visitors and money." at L2 start, "Yes! Goal reached!" at Scenario 1 start). In L4 a toast prints on top of the lesson
   banner ("Great! Strength 5 Cards snaps..." over "Snap a card from the display"), which is unreadable. In L1 the "Great!" toast and
   the coach bubble show together, two bubbles at once. Evidence: `l4-001-s0.png`, `p6-001-b0.png`, p13/p30 text dumps. Fix: clear
   toasts on screen change, never stack a toast on the banner, and show one bubble at a time.

9. **Contradictory or confusing guidance (CLARITY).** L3 says "Nothing to house yet: Build a fence" while a size-3 enclosure is on the
   map. Coach text runs words together ("Tap a glowing space 7 turns left."). The turn counter drops mid-turn (8, 7, 6, 5 across 3
   turns). In a phone quick game the Animals action can be picked when no animal fits, leaving only "Back", while L3 blocks the same
   case with a message. The PC log reads "You Cards card to slot 1 (Golden Mane Tamarin)". Evidence: `p17-003-end.png`,
   `p20-004-end.png`, `qp1-023-unknown.png`, `q11-020-unknown.png`. Fix: point the coach at the right enclosure, punctuate ("...
   space. 7 turns left."), block or explain dead-end actions the same way everywhere, and fix the log template.

10. **Story is told on cards, not felt in play (THEME/STORY).** Intro cards are good (Ada, Juniper threatening your land, Pip). After
    that, no character reacts to anything in play. Quick game has no story at all. The result screen is a stats sheet with "Play
    again". The phone and PC title screens use different art (painting vs hex castle), and neither shows an animal. L1's
    card says "Opponent: Juniper" for a solo lesson. Evidence: `p4-006-l15.png`, `c1-001-title.png`, `p1-001-title.png`,
    `q11-112-modal.png`. Fix: one in-play line per milestone from Ada or Juniper (first animal, first break, falling behind), a story
    result card in Quick game ("Juniper keeps the land" or "Ribbon Day is yours"), and a title showing the zoo with animals.

11. **Too many controls per step on phone (PHONE LAYOUT).** 11 interactive elements on every lesson step (5 top-bar buttons, hand
    chip, Zoo, whole-map button, 5 action cards). The bar is 6 or fewer. Evidence: measure output (interactive: 11), `p5-006-g5.png`.
    Fix: during lessons hide locked action cards and the whole-map button, and merge Rules and Words into Menu.

12. **Card art does not match names (placeholder art, noted once).** Highland Llama shows goats, Burrow Wombat shows boars, Frillneck
    shows a green dragon, Whiteface Capuchin a hamster in a hat, Estuary Crocodile a green alien, Jungle Python ruins. Evidence:
    `p23-004-end.png`, `q9-031-unknown.png`, `q10-052-modal.png`, `q5-128-repeat.png`. Fix: owner art replaces these. Until then,
    use a neutral silhouette per animal class rather than the wrong animal.

13. **Card zoom on phone is clipped and covered (PHONE LAYOUT).** The card detail is rotated and cut at the right edge (cost badge cut), and
    the coach bubble sits on top of it. Evidence: `p23-004-end.png`. Fix: show the zoom unrotated, inset 16 px, and hide the coach
    bubble while a modal is open.

14. **Journey intro and result cards clip the progress dots (UI-BAR rule 9).** The "Lesson 1 of 10" dot row runs off both sides of the
    card. Evidence: `p4-006-l15.png`, `p11-009-end.png`. Fix: show at most 5 dots around the current one, or wrap them.

15. **Two screens repeat the same goal before play (rule 5, extra taps).** Journey map sheet (Goal, stars, Play), then a full intro card
    (Goal again, stars again, "Play lesson 1"). Evidence: `p3-004-l13.png`, `p4-006-l15.png`. Fix: merge them into one card.

16. **PC action-card animation glitch (GAME FEEL).** After a rival turn, the five action cards fly in as a squashed stack over the stats
    panel before settling. Evidence: `c5-003-riv2.png`. Fix: animate in place inside the action row only.

17. **Quick-game end needs an extra tap and can be dismissed into a dead board.** "The game is over" then "See the result" then a side
    sheet with a close × that leaves a frozen board. Evidence: `contact-4-quick-phone.jpg` (last frames), `q11-112-modal.png`.
    Fix: go straight to a full-screen result with the story line, Play again and Title. No ×.

18. **Small polish.** The title-screen settings gear (y=12 px) sits inside the iPhone status-bar area (top inset 59). The Rules sheet
    says the action-card rule twice in a row ("Pick one of your five action cards..." / "Use one of your five action cards...") and
    includes a strength table wall. Locked Journey labels are pale. Evidence: `p1-001-title.png`, `q3-004-repeat.png`,
    `p2-004-end.png`. Fix: respect safe-area-inset-top for the gear, delete the duplicate rules paragraph, darken locked labels.

## What works (keep)
- Phone board is a real game screen now: map at 62-64% of the height, one dock, the bubble next to its target with an arrow, 13 px minimum text.
- PC has a real wide layout with 16 px minimum text, the map at 58% of the height, and stats, actions and log in their own places.
- L3 offers a genuine choice. L5's "Partner zoo signed!" moment, with its new-ability card, is the right kind of payoff.
- Visitors walking the paths and animal tokens landing give the zoo some life.
- Both quick games and Scenario 1 ran to their result screens with no console errors.
