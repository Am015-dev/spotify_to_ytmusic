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

## 8-9 Dec 2026
- Rules fidelity audit: RULES-TRUTH.md (329 rules, independent), RULES-DIFF.md (baseline basic 78%, overall 70%), truth-test.js now
  basic 195/195, overall 312/320; see games-src/wickdeep/FIDELITY.md.
- WebKit: coach rings an open window's close button; ringed card kept clear of the hand's scroll arrows; current/ready hero tab opens the
  hero sheet; zoom limits and the selected Table tab disabled; enhancer window scrolls with Close on top; a window whose slide-in stalls in
  WebKit snaps into view; every animation step capped at 3 s; Rest next to Go on every screen; short phones drop card pictures so every
  action row fits.

## Remaining
- Players who follow the highlight lose scenarios 3-5 more often than the gauntlet bot suggests (bot 35-85%); scenario 4 (boss) is the
  hardest at 35%. Check whether the hints play weaker than the bot, or ease 4 for a first campaign.
- Win path of scenarios 4 and 5 not yet seen on WebKit.
- Random taps: measuring with `webkit-play.js --random` (engine fuzz: random bot wins 2.3%).
- Teaching: casual testers follow the taps but do not understand initiative numbers, modifier cards and card loss (teaching ladder not built).
- Small phone (375x553): the board is squeezed during card choice (wd-picked "board >= 40%" fails at that size only).
