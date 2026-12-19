# Hollowbough playthrough final
1. Played: Chromium phone 390x844 full Quick game by real taps (PASS, 60 taps, 52-49); WebKit iPhone 15 title, rules cards and board/tabs looked at (no layout problems); PC 1366x768 via ?scn= scenarios only, no full PC game this round.
2. Fixed and pushed: special-goal line "Needs A+B: ..." no longer runs over 8 words on PC (ui2.js); resource icons stay square on short phones (pv.css, 375x553 "stretched" fixed).
3. ?scn= scenarios: all 10 green at 390x763 and 375x553; at 1366x768 only a shared-shell "painted skin moves no box" (gx-ref-it list 532->524, scrollbar) remains, not touched because it is shell code; hb-tabs is phone-only by design.
4. phone-check hollowbough: still FAIL (off-screen input#netname, dead taps after the Learn panel opens), identical on the deployed build so not caused by these fixes; I could not find a real stuck state (netname is on screen and scrolls in DIV.art). Needs a look at how phone-check handles the Lessons panel.
5. Not run: WebKit landscape and a full WebKit tap game; no deploy, no visual approval, Mainhattan Overdrive untouched.
