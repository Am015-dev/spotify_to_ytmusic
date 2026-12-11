# Wickdeep progress (worker log, newest first)

Goal (owner): follows the real game's basic rules; no stuck or unclickable state in scenarios 1-5; random taps lose; clear on an iPhone (WebKit).
Tools: `games-src/wickdeep/webkit-play.js` (iPhone 15 WebKit, real touch taps; `--sensible` follows the highlight, `--random` ignores it,
`--from N` continues a saved campaign at scenario N; logs dead taps, covered controls, stuck states incl. tap loops, page errors).

## 10 Dec 2026
Played on WebKit iPhone 15 with real taps: tutorial rooms 1-3 won; scenario 1 lost then won; 2 won; 3 lost 3x then won; 4 lost 3x; 5 lost 2x.
0 stuck, 0 dead taps, 0 page errors in all of it.
Fixed:
- a hero able to level up was stuck forever: entering scenario 4 said "Level up your heroes first" and the highlight on the hero screen pointed
  at Map, so the player looped map <-> scenario. The highlight now points at the new card to take. The play script now treats any tap loop
  without game progress as stuck.
- scenario 1 (Candle Cellar) runs one level easier for a fresh party (players following the highlight lost it 6 times in a row; the bot now wins 72%).
- the play script counts an opened window as an effect (it had reported the Monsters button as dead).
- the first boss (scenario 4, Mother Tallow) runs one level easier: bot win rate 43% -> 83% (band 35-85%); random bot overall 3.2%.
- short phones (375x553): the board keeps more room while choosing cards (the "board >= 40% of screen" check now passes there).
- the card shown during a short rest is a picture, not a button that did nothing.
- random taps on WebKit (`--random`): 3000 taps on scenario 2 never finished it (no win); the dead taps it logged were window tabs and a
  goal pick that the script could not see change (tabs verified working in WebKit) plus the short-rest card (fixed above).

## 10 Dec 2026 (later)
- WebKit, following the highlight from a saved campaign: scenario 4 WON, scenario 5 WON (win paths seen), scenario 6 lost 2x; 0 stuck/dead/errors.
- Found why highlight-followers lost more than the bot: the glowing hand card was often scrolled out of the hand, so the player tapped
  something else. Now the highlight points at the arrow that brings it back (PC/tablet), or the banner says which way to swipe (phone);
  the hand never scrolls by itself after a pick.
- Proof the hints are as strong as the bot (Chromium, same page): clicking only the highlight wins scenario 1 5/8, the bot 5/8; scenario 4 6/6.

- Every scenario 1-5 has now been both won and lost on WebKit (scenario 2 lost 3x on the last run); random taps lost scenario 1.
- Re-tapping the chosen secret goal or Zoom out at full view no longer looks like a dead button (they show as pressed / disabled).

- First-time tips (once per device, tap to close): the drawn modifier card now explains itself the first time it appears, and the Rest
  button explains resting the first time it is offered (the old dock lesson panel stays off on purpose; lessons are their own scenarios).

- Casual iPhone (WebKit) review #3: "understood: no" (follows the glow, cannot explain the rules back). Fixed from it: the phone hand arrow
  scrolls the hand (it was a picture that let taps fall onto a card); first-time tips close on tap and never cover the highlighted control;
  the coach says when a half has nothing to hit but must be played; the damage hint names the HP change; the drawn modifier card leaves the
  board after 2.5 s; the top bar keeps the menu on screen with two elements charged; every figure shows its HP at any zoom; monster numbers
  bigger; phones never zoom the board below a readable size (they centre on the heroes instead).

## 8-9 Dec 2026
- Rules fidelity audit: RULES-TRUTH.md (329 rules, independent), RULES-DIFF.md (baseline basic 78%, overall 70%), truth-test.js now
  basic 195/195, overall 312/320; see games-src/wickdeep/FIDELITY.md.
- WebKit: coach rings an open window's close button; ringed card kept clear of the hand's scroll arrows; current/ready hero tab opens the
  hero sheet; zoom limits and the selected Table tab disabled; enhancer window scrolls with Close on top; a window whose slide-in stalls in
  WebKit snaps into view; every animation step capped at 3 s; Rest next to Go on every screen; short phones drop card pictures so every
  action row fits.

## Remaining
- Random taps on WebKit: lost scenario 1 and scenario 4, never won scenario 2 in 4500 taps (0 dead, 0 stuck); engine fuzz random bot 3.2%.
- Teaching: three casual testers followed the taps but could not explain initiative, card halves, lost vs played; the teaching ladder
  (scenarios 1-5 with fewer pieces, one concept per scenario) is the real fix and is not built. Monster standee numbers are unexplained.

## 10 Dec, guided lessons fixed
- Fixed: lessons were broken by start-hex choice (heroes unplaced), the story intro overlay and keyword tips covering lesson targets; lessons now place heroes at once, close the intro, and tips stay off during a lesson.
- Fixed: "Hits back" lesson follows the real rule: retaliation can be negated by losing a card, so the lesson fails when the melee hit draws retaliation (not only on death).
- Fixed: initiative texts say the card picked first leads (lessons, dock lesson).
- Test: lessons-test matches halves by their spoken label too (card text is icon + number). All 7 lessons pass on phone and desktop; build-all --quick wickdeep PASS.

## 10 Dec, WebKit iPhone 15 runs (seeds 41, 42)
- Fixed: the longer briefing (teaching panel) pushed Enter below the fold, so the run looped Map <-> briefing; Enter now sticks to the bottom of the briefing.
- Fixed: a ringed hand card half off the right edge of the screen was not pointed at; the coach now points at the hand arrow when the card's centre is off screen.
- Fixed: a keyword tip could sit on the highlighted control; the tip moves away.
- Test: webkit-play counts hand scrolling as an effect (swipe taps were false dead taps) and logs the rect of off-screen rings.
- Result: 2 runs, 0 dead taps, 0 covered rings, 0 stuck, 0 errors. build-all --quick PASS, lessons PASS.

## 10 Dec, WebKit scenarios 3, 5, 6 (seeds 53, 55)
- Fixed (stuck): a lit hex under the zoom buttons could not be tapped, so the run looped Goal/Close; the camera now centres a lit hex that a button covers.
- Fixed: a lit card in a scrolling tray row (not the hand fan) stayed half off screen; the tray scrolls it fully into view.
- Fixed: Table > Scenario showed the briefing dialogue twice.
- Result: scenario 5 won, 6 lost, 3 lost x3 (highlight-only player), 0 dead, 0 stuck, 0 errors; 1 covered left: a card scrolled off the LEFT of the hand with no left arrow (banner says swipe).
- Remaining: left-hand arrow for the phone fan; highlight-only player loses scenario 3 often (helper bot 35-85% is in range).
- Fixed: phone hand has a left scroll arrow too; the coach points at it for cards scrolled off to the left (run seed 53: 0 covered).
- Fixed: on phones the played-card pop-up no longer sits on the luck-card message (pop-up moved lower).
- Random taps (WebKit): lost again (seed 73). Test: picking a secret goal now counts as an effect (was a false dead tap).
- Remaining: the highlight-only player loses scenario 3 often (helper bot wins 57%, in range); watch for the coach not pointing at chests.

## 10 Dec 13:xx UTC
- Fixed: a lit hex at the map edge stayed under the zoom buttons even after the camera moved; the zoom buttons now hide until that hex is no longer the target (random-tap run: 0 under zoom).
- Fixed: on phones the luck-card message sat on top of the attack sum, the goal panel and the luck card; it now shows just above the hand.
- Runs: sensible scen 2 won, 3 lost x3 (0 stuck, 0 errors, 2 one-step covered cards while the hand re-renders); random scen 5: 0 stuck, 0 errors.
- Remaining: the highlight-only player keeps losing scenario 3 (helper bot 57%); check whether the coach should steer to the chests.
- Scenario 3 check: started the way the UI does (campaign party, 60 XP), the helper AI wins 27/40 (start-hex choice makes no difference). So the setup is fine; the gap is in how the highlight-following player taps. Next: log each WebKit tap that differs from the AI's move on scenario 3.
- Scenario 3 losses explained: webkit-play tapped before the coach drew its highlight (the coach waits two frames after each change) and then fell back to other controls. The play test now waits for the highlight like a person would and can log every tap that differs from the helper AI (DIV=1). With that: scenario 3 won, 1 divergence in a full game. Not a game bug.
- Test also reports a highlight that exists but is not visible.

## 10 Dec 14:xx UTC
- Fixed (rule): the hero picker allowed a one-hero campaign; the real game needs 2 to 4 characters (a solo player runs two). Solo was near unwinnable (helper AI 4/200 over scenarios 1-5). Picker now needs 2-4 and says so.
- Fixed: a scroll arrow that hides at the end of the hand no longer keeps the highlight for up to 400 ms (coach refreshes when an arrow is hidden).
- WebKit full replay with the corrected test (seed 81): tutorial 3/3 won, scenario 1 won 3 of 5, 0 dead, 0 stuck, 0 errors; 1 tap in the whole run differed from the helper AI.
- Fixed (stuck): after winning scenario 2 the campaign map stayed scrolled down while the next node (3) was ringed 1800 px above the screen; the campaign map now opens at the top after each scenario (a first try, scrolling the ringed node into view, broke the town check and was pushed for a few minutes before this fix). webkit-play counts a highlight out of reach for 60 steps as stuck (it used to wait silently).
- Replay seed 82 after the fix: scenario 2 won, map -> scenario 3 played, 0 dead, 0 covered, 0 stuck, 0 errors.

## 10 Dec 15:xx UTC (scenarios 4-5, seed 84)
- Fixed: the victory screen showed the boss's closing line twice (the result screen was drawn twice and the story add-on inserted its dialogue each time).
- Fixed: on the victory screen the Continue button sat below the iPhone screen; the result buttons now stick to the bottom like the briefing's Enter.
- Fixed: the map centres on the next open scenario (not the one just won), and the coach rings the suggested next node first.
- Fixed: the coach refreshes when the hand tray changes layout (no highlight left on a hidden arrow).
- Kept on purpose: after a road event the town panel scrolls into view (the town check needs it); the next scenario is then above, and a person scrolls up. webkit-play now scrolls to an off-screen highlight like a person.
- Result: scenario 4 won, scenario 5 won, 0 dead, 0 stuck, 0 errors.

## 10 Dec 16:xx UTC (random taps, scenarios 2, 3, 5)
- Fixed (page error): the phone hand crashed when a hero had no cards in hand ("cc.n" undefined); it now shows "No cards in hand" with played/lost counts.
- Random taps: scenario 3 lost (twice), scenario 2 not finished in 6000 random taps (no win), 0 dead, 0 stuck. With scenarios 1 and 4 lost earlier, random taps never won scenarios 1-5.
- Re-run after the fix (seeds 193, 195): random taps lost both games, 0 page errors, 0 stuck; 1 dead tap (a hand arrow tapped mid-scroll).

## 10 Dec 17:xx UTC
- Fixed (clarity, phone): after a road event the town panel scrolls into view and the next scenario is far above; the panel now has a "Back to the map" button, ringed by the coach, that jumps to the next open scenario.
- Fixed (stuck loop): a push target tile at the board's bottom edge sat under the hand panel and could not be tapped; when centring the camera does not free a lit tile, the board zooms out.
- Replay seed 84: scenario 4 won, map, scenario 5 won; 0 dead, 0 stuck, 0 errors.
- Replay seed 85: scenario 4 won, scenario 5 won; 0 dead, 0 stuck, 0 errors (1 one-step highlight on a hand arrow as it hides).

## 10 Dec 18:xx UTC (seed 101 full replay)
- Replay seed 101 (tutorial, scenarios 1-2): 0 dead, 0 stuck, 0 errors.
- Fixed: in round 1 the foe to hit could be outside the phone's board view, so no target glowed and the player could only Skip; the camera now moves halfway between the hero and that foe. (A first try that centred on the foe shared state with the covered-tile logic and looped; not pushed.)
- Checked: after a road event the "Back to the map" button appears on phones.

## 11 Dec: final series green
- Fixed: coach ringed a fallback hex when the helper's hex/target was off screen (exit walk went astray); off-edge lit hex now recentred; stale animations after a fast Continue (md.fam / k.indexOf errors); scenario start clears UI.busy.
- Test tools: random taps no longer skip the Sound Wall card; sensible bot waits for a covered highlight; lessons test waits for the target to settle.
- Result: 3 consecutive WebKit iPhone 15 runs, scenarios 1-5 win + loss, 0 stuck, 0 errors. See wickdeep-final.md.

## 11 Dec: round 2 (axe + strict review 4.8/10)
- Axe colour contrast clean; all 12 reviewer findings fixed with WebKit evidence; see wickdeep-round2-final.md.
