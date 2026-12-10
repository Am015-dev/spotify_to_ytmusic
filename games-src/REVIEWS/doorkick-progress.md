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
- Discard prompt said "drag extras to discard"; it now says "tap or drag".
- Earlier the same day: PC top bar 5 buttons, Kick and Sell one width, door deck no longer spins away on a boss clip, menu panel
  and story-map nodes keep one size before and after the painted frames load.

## Results
- Dead-element sweep, current build: PC board 0 dead of 64, PC fight 0 of 78.
- Losing run (PC) played to the end: a computer player won on turn 24, the human stayed at level 1 (losing play loses).
- Scenarios 63/63, readable-test all pass, logic-test 201/201.

## Remaining
- No full game yet confirmed on WebKit from start to finish by the driver (runs end on the time limit, not stuck).
- Text under 11.5px is seen for a moment in live games (card names at 6-8px), likely cards flying in the deal animation; not
  seen in any still state. To pin down.
- Rare on PC: the card-zoom panel's close button reported as doing nothing once in a long random run; not reproduced since.
- "You found: ... / It went into your hand" stays in the middle through the end-of-turn discard (informative, blocks nothing).
