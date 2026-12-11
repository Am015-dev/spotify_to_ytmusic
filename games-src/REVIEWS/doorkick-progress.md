# Doorkick Dungeon: play-through progress (iPhone WebKit + PC Chromium)

Goal (owner): plays like the card game on an iPhone, readable centre cards, no stuck or unclickable state, random taps lose,
every visible element does something.

How it is checked each round: a first-time-player driver plays 3 runs (random taps, sensible, losing) on WebKit iPhone 15 and
on Chromium 1366x768 (a tap that changes nothing 45 times in a row = stuck, with a screenshot and a state dump), plus a sweep
that taps every visible element in a state and lists the ones that change nothing. Scenario suite, readable-test and logic-test
run before each push. WebKit runs speed up game timers only (no CSS or animation-frame tricks: those broke WebKit's painting).

## Fixed (10 Dec)
- iPhone: tapping a plain target (glowing discard pile, the hero, a rival seat, the door deck) did nothing, because Safari sends
  no click for a tap on a plain element. Discard by tapping, playing onto the hero and kicking from the deck now work on WebKit
  (a short touch press-and-release on a game target that gets no click from the browser is turned into one; no double taps).
- Small iPhone (375x667): a squeezed monster card let its rules text cover the level badge. The picture now never shrinks below
  the badge, lines are tighter, font sizes unchanged; every stage card stays on the table.
- Setup: the glowing rival seat was the player who starts turn 1, even while you were setting up. It is now whoever is setting up.
- A card panel said "You can't use this card right now" for any card of yours shown in the plain zoom; it now says so only when
  the card truly has no move.
- The bottom line kept saying "Discard: tap the glow" after a picked card was put back (nothing glowing). It now returns to
  the turn's instruction as soon as the pick is cleared.
- Phone story map: the title broke mid-word ("GOLD / EN") between the buttons and act banners spilled their text over the
  path; the title now has its own line and banners show the act name. Chapter labels 15 px (were 13, locked ones faded to 65%).
- End-of-turn discard: one tap "Discard for me (N)" / "Give away for me (N)" is always offered (was only with hints on); on a
  phone this was 2 taps per extra card with no shortcut.
- PC: "choose a card" questions (lose an item, loot a body, ...) showed tiny cards with 7 px names; now named buttons at 17 px.
- Phone: the floating picked card no longer shows 5 px type and rules lines.
- PC: the rivals panel showed their race, class and gear as 7 px cards; now 14 px.
- A card a rival plays flew to the table at 64 px wide with 7 px text; it now flies at 140 px (PC) / 104 px (phone), name 16/13 px.
- Phone: the floating copy of a picked card lost the hand's text sizes (gold and treasure numbers 7 px); it keeps them now.
- End screen: Play again / Menu labels centred.
- Door and treasure decks did nothing when tapped. Doors now kicks the door when you may kick; otherwise both say how many
  cards are left and how many were thrown away.
- The greyed-out Sell button did nothing when tapped. It now says why you can't sell yet.
- Phone: the picked card grew inside the scrolling hand and was cropped. It now grows as a floating copy above the board.
- Phone: tapping the board outside an open panel (rivals, card zoom, diary) closes it, and that tap does nothing else.
- PC card menu: the bottom options were cut off (a click on 'Go up a level' missed). The panel is full height again (the
  earlier 'stop above the bottom bar' change is reverted; a tap outside closes it) and its card is 200 px, so every option shows.
- PC: a played card flying to the table keeps its hand size and a readable name (was 6-8px for half a second).
- Discard prompt says "tap or drag" (was "drag").
- Earlier the same day: PC top bar 5 buttons, Kick and Sell one width, door deck no longer spins away on a boss clip, menu panel
  and story-map nodes keep one size before and after the painted frames load.

- Phone, 3–4 monsters in one fight: the cards used to overlap each other and the decks. Now they sit side by side across the felt, compact (name, level, treasure; tap one for its full text), decks pinned in the corners, all inside the table.

- PC, 4 monsters in one fight: the cards stayed full width and pushed Run and Help off the right edge (unclickable). Four monster cards now shrink to 168px; Run and Help hit-test clickable at 1280, 1366 and 1920 wide with 3 and 4 monsters.
- Phone, 3–4 monsters: cards align at the top, four-monster names are smaller so they fit, and the discard labels hide instead of being half covered.

- Phone, two monsters with boost cards (e.g. +10 each): the second monster dropped below the table, hiding its text and boost chip. Boosted pairs now use the compact side-by-side row; both chips sit on the felt. Deck name tags hide when the row covers them.

- Fight score line now names the helper ("YOU + MORWEN") instead of a bare "+1"; fits on iPhone even with a long name.

- PC: a rival's waiting door was taller than the table (poked over the top, its "Grub's door" caption fell off the bottom). It now fits with its caption at 1024, 1280, 1366 and 1920 wide.

## Results
- ALL SIX RUN TYPES HAVE NOW FINISHED A FULL GAME with no stuck state: WebKit random (14:48, computer wins turn 33, human
  level 1), WebKit sensible (turns 46, 97, 101), WebKit losing (turns 21, 36, 60, 78, 81), PC random (turns 29, 47), PC sensible
  (turns 81, 96), PC losing (turns 24-110). Random play has lost every finished game on both engines.
- Pass-and-play (Friends on one device, 4 players) on WebKit: a full round with the pass screen ('I'm Tansy: show my cards')
  before every hand, Kick / Loot / End turn / Discard for me per player, and 'Let X go on' for rivals holding a curse.
- The 'How to win' card closed only on a finger press; its Got it button now also works by keyboard (Enter) or Escape.
- All 10 lessons open on WebKit with a one-line goal, no page error and no text under 11.5 px; lesson 8 (Charity) passes
  with three stars through the one-tap "Give away for me" (it keeps both level cards).
- Start screen sweep on WebKit: every button answers (the only no-change tap is re-choosing the already chosen mode).
- Lesson 4 "Run away" on WebKit: one tap on Run -> three stars and the rule explained.
- Run away in a losing fight works on PC and WebKit (Bad Stuff applied, turn moves on).
- Round 14:10: 4 of 6 runs finished with no stuck state: losing WebKit (turn 78) and PC (turn 72), sensible WebKit (turn 101)
  and sensible PC (turn 81, first finished sensible PC game since the morning). No text under 11.5 px in any run.
- Lessons: the lesson card now stays above the floating +1 numbers (they covered its stars).
- Lesson 1 "Gear up" on WebKit: tap item, tap the glowing hero, three items -> strength 7 -> three stars, Retry / Next lesson.
- Story mode on WebKit: map -> chapter 1 intro (Next, Next, Start) -> setup -> 10 turns played with Kick, Run, End turn and
  Discard for me, no stuck state, no page error.
- WebKit SENSIBLE game played to the end twice (turn 46, turn 97). Losing finished again on WebKit (turn 36) and PC (turn 58).
- WebKit SENSIBLE game played to the end with no stuck state (12:26): a computer won on turn 46, the human level 1.
- Full games played to the end with no stuck state: WebKit losing three times (also turn 21) (computer wins turn 60 and turn 81, human level 1),
  PC losing (turns 24, 25, 66, 104), PC random (turn 47 and turn 29, human level 1 and 3), PC sensible (turn 96).
  Random and losing play lose.
- No card text under 11.5 px in a live 60 s game on PC and WebKit, nor in the last PC runs (random 531 taps, sensible 259)
  and WebKit runs (sensible full game, random 356 taps).
- Dead-element sweep: PC board 0 dead of 64, fight 0 of 78, loot 0 of 80, helper fight 0 of 79; WebKit board 0 of 56,
  fight 0 of 61, loot 0 of 59.
- WebKit sensible and random runs play 800-1040 taps (13-16 min) each; their stops are the driver (card panels, picks).
- Cursing a rival by tapping in the window before their kick works on WebKit (pick curse, tap glowing seat).
- End screen sweep (PC): 0 dead of 79.
- End screen on WebKit (a rival wins): figure, 'Morwen wins', level, Play again / Menu / Details, all readable.
- Checked by hand on WebKit after driver stops: discard by tapping (hand 9 -> 8), ask a rival for help (tap Help, tap a seat),
  Loot the room, closing every panel (x, Escape, the seat again, tapping outside).
- Centre cards on WebKit 390x844 and 375x667: single monster 203-218 px wide, name 18, text 14; two monsters 118 px each.
- Scenarios 63/63, readable-test all pass, logic-test 201/201.

- 15:10 round 2: WebKit sensible 302 taps, no stuck state, no small text. PC random 418 taps; its two "stucks" were the random tapper never pressing Ready or End turn (the button was there). The "dead ×" on the card panel was checked by hand on WebKit in the main and window phases: it closes every time, so the driver had just re-opened the card.

- 16:10 round: WebKit losing finished (turn 102), PC sensible finished (turn 38). WebKit sensible (940 taps) and PC losing (881 taps) hit the time limit mid-game with no stuck state. Random runs on both engines: the flagged stops were the tapper not pressing a visible button; the dead × and the dead level-up card were checked by hand and work.

- 17:10 round: 4 of 6 finished (WebKit sensible turn 49, WebKit losing turn 78, PC sensible turn 82, PC losing turn 70). Random runs on both engines (driver now presses the main button after 12 idle taps): about 9 minutes each, no win, rivals ahead; no stuck state that a visible button could not clear.

- 18:10 round (25-minute runs): 4 of 6 finished (WebKit sensible turn 125, WebKit losing turn 134, PC sensible turn 45, PC losing turn 88). PC random ran 25 min (2064 taps) without a winner; a rerun reached turn 44 with everyone at level 2-3, so the game keeps moving, just slowly with random play. The "Empty room: loot" stall on WebKit random was checked: Loot is on screen and tappable. No small text, no script errors in any run.
- Tried hiding the "You found…" note during the end-of-turn discard: the base screen shows the same note, so it was reverted (it blocks nothing).

- Long mission, batch 1 (18:50): losing 6/6 finished, sensible 4/6 (both misses were the test driver re-using stale buttons after Escape; fixed), random PC finished (Tansy won turn 56, random player lost at level 6); random WebKit stopped on the same driver bug.

- Batch 2 (19:18, current build, fixed driver that also gears up like a sensible player): sensible 3/3 and losing 3/3 on WebKit iPhone 15 and on Chromium PC, all to a winner, zero stalls, zero small text, zero errors. Random 1/1 per engine to a winner (random player lost both). Phone-check clean (errors 0); scenarios 63/63.
- The remaining "dead tap" counts (hand cards, ×) were rechecked by hand on both engines: each tap lifts the card with its targets or opens its card view; the driver counted the second tap that puts a lifted card back.


## Round 2 (11 Dec, reviewer findings in doorkick-dungeon-latest.md)
- #1 phone hand: no inner scroll; every card visible above the bar (10 cards = 3 rows, 13 = 4); the table shrinks and the centre cards re-fit.
- #2 buttons: phone bar buttons sit at one height in every state (813 at 402x874, fight buttons matched); PC main prompts and questions share one line, fight-time bar buttons share another.
- #3 reveal: the seat area's grid ("mine" class) leaked onto the kick reveal; it is now one centred card, one caption; the phone reveal fits a short table.
- #4 glow: gear the hero can never wear no longer glows; the note says why in full ("Elves only").
- #5 hero: a story hero without a portrait gets a free face, never the narrator's.
- #6 bulb: names its card and pulses it.  #7 a tap right after "Got it" is swallowed for 350 ms.
- #8 "+1 Lv" is placed one frame later, over the hero who levelled.  #9 no 3D door over the phone hand.
- #10 item details drop "+0. 0 gold"; chapter briefs name every rival; discard prompt says "Keep 5: give 3 to …".
- #11 phone status line wraps to two lines; every worn item shows.
- Resize: PC 1280/1366/1920 text stays inside its boxes (GXS.audit after each resize: 0 failures).
- Left: phone landscape (874x402) fight is cramped (pre-existing; fewer clipped texts than before); #12 challenge is a design call (random seat already wins 0/100 on Normal).

## Remaining (worst first)
- Rules text vs engine: "Loot the Leftovers" says "only right after a fight (anyone's)", but the engine allows it only right after your own fight (its help line says so). Rules are frozen; flagged for the rules owner.
- A random-tap game played all the way to a winner has not been seen yet within 25 minutes (random play is slow, not stuck).
- Checked: the boss clip plays and closes after ~7 s on WebKit with Run/Help tappable throughout, so the 'nothing tappable'
  stop seen once is not the clip; not seen again in 4 WebKit runs since.
- Some runs still stop on driver loops (card panels, picks) before the end; every such stop checked by hand works.
- The empty-panel stops in earlier WebKit runs were the old test speed-up (it gave every element a 1 ms transition); at real
  timing they never happen.
- "You found: ... / It went into your hand" stays in the middle through the end-of-turn discard (informative, blocks nothing).
