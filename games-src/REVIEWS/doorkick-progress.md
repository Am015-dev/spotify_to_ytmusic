# Doorkick Dungeon: play-through progress (iPhone WebKit + PC Chromium)

Goal (owner): plays like the card game on an iPhone, readable centre cards, no stuck or unclickable state, random taps lose,
every visible element does something.

How it is checked each round: a first-time-player driver plays 3 runs (random taps, sensible, losing) on WebKit iPhone 15 and
on Chromium 1366x768 (timers sped up; a tap that changes nothing 45 times in a row = stuck, with a screenshot), plus a sweep that
taps every visible element on the board and in a fight and lists the ones that change nothing. Scenario suite, readable-test and
logic-test run before each push.

## Fixed (10 Dec)
- iPhone: tapping a plain target (glowing discard pile, the hero, a rival seat, the door deck) did nothing, because Safari sends
  no click for a tap on a plain element. Discard by tapping, playing onto the hero and kicking from the deck now work on WebKit
  (a short touch press-and-release on a game target that gets no click from the browser is turned into one; no double taps).
- Door and treasure decks did nothing when tapped. Doors now kicks the door when you may kick; otherwise both say how many
  cards are left and how many were thrown away.
- The greyed-out Sell button did nothing when tapped. It now says why you can't sell yet (needs 1000 gold of items at once,
  how much yours add up to, or no selling at level 9).
- Phone: the picked card grew inside the scrolling hand and was cropped (name cut off, pushed against the screen edge). It now
  grows as a floating copy above the board, fully readable; the real card stays ringed in the hand and takes the taps.
- Phone: tapping the board outside an open panel (rivals, card zoom, diary) now closes it, and that tap does nothing else.
- PC: an open card panel now stops above the bottom bar, so a pending question and its buttons stay in view behind it.
- PC: a played card flying to the table keeps its hand size and a readable name (was 6-8px for half a second).
- Discard prompt said "drag extras to discard"; it now says "tap or drag".
- Earlier the same day: PC top bar 5 buttons, Kick and Sell one width, door deck no longer spins away on a boss clip, menu panel
  and story-map nodes keep one size before and after the painted frames load.

## Results
- Dead-element sweep, current build: PC board 0 dead of 64, fight 0 of 78, loot 0 of 80, helper fight 0 of 79; WebKit board 0 of 56,
  fight 0 of 61, loot 0 of 59.
- Random run (PC) played to the end: a computer player won on turn 47, the human at level 1 (random taps lose).
- Losing runs (PC) played to the end twice: a computer player won on turn 24 and on turn 25, the human stayed at level 1.
- Discard by tapping on WebKit: tap a card, tap the glowing pile, hand goes 9 -> 8 (was stuck before the fix).
- Scenarios 63/63, readable-test all pass, logic-test 201/201.

## Remaining (worst first)
- WebKit runs kept stopping on an empty card panel (no title, no close button) over the hand. Traced to the test harness:
  its speed-up gives every element a 1 ms transition, and WebKit then leaves random parts of an opening panel hidden (a
  different element each time, even inside visible parents). At real speed (3 WebKit runs, 10:03) it never happened.
- Real-speed WebKit runs (random 529 taps, sensible, losing) now all reach the end-of-turn discard and loop there: the driver
  keeps picking a card, opening its panel and closing it again instead of tapping the glowing pile or the panel's own
  "Discard" button. By hand on WebKit both ways discard (hand 9 -> 8). Next: teach the driver to use the panel's action
  button, then a WebKit game can run to the end.
- Losing runs on PC end correctly (computer wins, turn 24-25). Random and sensible runs on both engines still end on the
  time limit or on driver loops (they keep re-opening card zooms), so "random taps lose" and a full WebKit game are not yet
  proven by a finished run.
- Many "dead" taps on a panel's close button in the sped-up runs are taps landing while the panel slides shut (timers run 8x);
  the panel itself closes fine by hand on both engines.
- Rare on PC: the card-zoom panel's close button reported as doing nothing once in a long random run; not reproduced since.
- "You found: ... / It went into your hand" stays in the middle through the end-of-turn discard (informative, blocks nothing).
