# G3 vision critic, pass 2: gloamwar (staging build, not deployed)
Shots: title + mid-game (turn 10 reached with ~170-195 random legal moves via the ?dev=1 hook; event log has entries) at 2048x1146 and 390x763.
PNGs omitted (each over 200KB). Console: only dev-report fetches failing under file:// (not game errors).
Caveat: the hook skips the tutorial, so the mid shots still show the "Tap your relic" guide bubble and a "discard one card" prompt.

## First-critique defects
1. Empty right dock: PARTLY FIXED. Dock now shows turn chip, one-line prompt, "Last events" (3 lines). But below the dock there is still a ~450px dark empty block (x>1704, y>700) and the dice tray is an empty maroon slab.
2. Board cropped by dock/bottom edge: NOT FIXED. Map still runs under the dock and off the bottom/left; a tilted frame cuts the board at the top-right.
3. Blank dice tray, weak affordance: NOT FIXED. Tray is an empty maroon rectangle on desktop and phone; only the text line explains it.
4. Tiny step strip / 13px turn chip: PARTLY FIXED. Chip text now ~15px ("You . Embassy 2/6"), strip icons larger but still unlabelled.
5. Top meters flush to the edge, small: NOT FIXED on desktop (RELIC ROAD/CORRUPTION/GOAL hug the top edge at ~15px, no 16px inset).
6. Tap targets under 44px: not re-measured; meters still look ~28px tall (open).
7. Hero too small / unclear which is mine: FIXED. Hero is large (~35% of the board view) with glow, "?" marker and ring.
8. Phone: no whose-turn label: NOT FIXED (no "You" chip on phone; bottom line "Tap the relic to start this turn" helps).
9. Phone top bar cramped: PARTLY FIXED (4 round buttons plus step pill, still unlabelled icons); Bug tab is dev only.
10. Title desktop layout: UNCHANGED, acceptable (centered, one gold Start). Lower half art only.
11. Title phone art cut at right/left: NOT FIXED (volcano and blue flag clipped; Bug tab overlaps left edge, dev only).
12. No quick-game row: unchanged, by design.

## New defects
- N1 HIGH, hand cards (desktop): cards fan out of the dock and are clipped by the right screen edge ("Ambush at", "An Empire" cut); they also overlap the event list bottom. UI-BAR 9.
- N2 MED, desktop dock: dark empty rectangle below the tray; looks like a rendering gap.
- N3 MED, phone: tutorial bubble sits on top of the hero and the board, hiding the relic that it tells you to tap. UI-BAR 10.
- N4 LOW, desktop: "Too many cards: discard one glowing card" is 2 lines of about 18px text and wraps awkwardly; also the dice row says nothing about what is to roll.
- N5 LOW, both: red "Bug" tab over the board edge (dev only).

## Scores (1-10)
- layout 5
- legibility 6
- clarity of state 6
- feel 7
- phone 6

Top 3: (1) board cropped by dock/bottom plus dead dark block under the dock; (2) hand cards clipped at the right edge; (3) blank dice tray and unlabelled step strip with meters flush to the top edge.
